import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BuildingsIcon,
  ChatCircleTextIcon,
  EyeIcon,
  HeartIcon,
  MapPinIcon,
  PencilSimpleIcon,
  PhoneIcon,
  PlusCircleIcon,
  TrashIcon,
  UserCircleIcon,
} from '@phosphor-icons/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { LanguageSwitch } from '@/components/layout/LanguageSwitch';
import { ThemeSegmentedControl } from '@/components/layout/ThemeToggle';
import { ListingCard } from '@/components/listings/ListingCard';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { ApiClientError, authApi, listingsApi, meApi } from '@/lib/api';
import {
  formatLakhs,
  formatRelativeDate,
  getCityLabel,
  getListingTitle,
  getPropertyTypeLabel,
  getStatusLabel,
  getTownshipLabel,
  resolvePhotoUrl,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ListingStatus } from '@/types/api';

type DashboardTab = 'listings' | 'favorites' | 'inquiries' | 'profile';

export function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const { lang, t } = useI18n();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get('tab');
  const activeTab: DashboardTab =
    rawTab === 'favorites' || rawTab === 'inquiries' || rawTab === 'profile'
      ? rawTab
      : 'listings';

  const setActiveTab = (tab: DashboardTab) => {
    setSearchParams({ tab });
  };

  const { data: myListings = [], isLoading: loadingListings } = useQuery({
    queryKey: ['me', 'listings'],
    queryFn: meApi.listings,
  });

  const { data: myFavorites = [], isLoading: loadingFavorites } = useQuery({
    queryKey: ['me', 'favorites'],
    queryFn: meApi.favorites,
  });

  const { data: myInquiries = [], isLoading: loadingInquiries } = useQuery({
    queryKey: ['me', 'inquiries'],
    queryFn: meApi.inquiries,
  });

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
      setBio(user.bio ?? '');
    }
  }, [user]);

  const handleStatusChange = async (id: string, status: ListingStatus) => {
    try {
      await listingsApi.update(id, { status });
      toast.success(
        t('detail.statusUpdatedToast', { status: getStatusLabel(status, lang) }),
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['me', 'listings'] }),
        queryClient.invalidateQueries({ queryKey: ['listings'] }),
        queryClient.invalidateQueries({ queryKey: ['locations'] }),
      ]);
    } catch {
      toast.error(t('listing.saveError'));
    }
  };

  const handleDeleteListing = async (id: string) => {
    try {
      await listingsApi.remove(id);
      toast.success(t('detail.deletedToast'));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['me', 'listings'] }),
        queryClient.invalidateQueries({ queryKey: ['listings'] }),
        queryClient.invalidateQueries({ queryKey: ['locations'] }),
      ]);
    } catch {
      toast.error(t('listing.saveError'));
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await authApi.updateMe({
        name: name.trim(),
        phone: phone.trim(),
        bio: bio.trim() || null,
      });
      await refreshUser();
      toast.success(t('dash.profileUpdated'));
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : t('listing.saveError');
      toast.error(msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const activeListingsCount = myListings.filter((l) => l.status === 'active').length;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {t('dash.eyebrow')}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            {t('dash.welcome', { name: user?.name ?? '' })}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('dash.subtitle')}</p>
        </div>

        <Link
          to="/listings/new"
          className={cn(buttonVariants({ variant: 'default', size: 'default' }), 'gap-2 self-start')}
        >
          <PlusCircleIcon weight="bold" className="size-4" />
          {t('dash.postNew')}
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="rounded-3xl">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground">{t('nav.myListings')}</p>
            <p className="mt-1 text-2xl font-bold">{myListings.length}</p>
            <p className="text-xs text-primary">
              {t('dash.activePublicly', { count: activeListingsCount })}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-3xl">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground">{t('nav.savedHomes')}</p>
            <p className="mt-1 text-2xl font-bold">{myFavorites.length}</p>
            <p className="text-xs text-muted-foreground">{t('dash.bookmarkedDesc')}</p>
          </CardContent>
        </Card>
        <Card className="rounded-3xl">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground">
              {t('nav.inquiriesReceived')}
            </p>
            <p className="mt-1 text-2xl font-bold">{myInquiries.length}</p>
            <p className="text-xs text-muted-foreground">{t('dash.leadsDesc')}</p>
          </CardContent>
        </Card>
        <Card className="rounded-3xl">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground">{t('dash.totalViews')}</p>
            <p className="mt-1 text-2xl font-bold">
              {myListings.reduce((sum, l) => sum + l.viewsCount, 0)}
            </p>
            <p className="text-xs text-muted-foreground">{t('dash.acrossAll')}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as DashboardTab)}
        className="space-y-6"
      >
        <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
          <TabsTrigger value="listings" className="gap-1.5">
            <BuildingsIcon className="size-4" />
            {t('dash.tabListings', { count: myListings.length })}
          </TabsTrigger>
          <TabsTrigger value="favorites" className="gap-1.5">
            <HeartIcon className="size-4" />
            {t('dash.tabFavorites', { count: myFavorites.length })}
          </TabsTrigger>
          <TabsTrigger value="inquiries" className="gap-1.5">
            <ChatCircleTextIcon className="size-4" />
            {t('dash.tabInquiries', { count: myInquiries.length })}
          </TabsTrigger>
          <TabsTrigger value="profile" className="gap-1.5">
            <UserCircleIcon className="size-4" />
            {t('dash.tabProfile')}
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: My Listings */}
        <TabsContent value="listings" className="space-y-4">
          {loadingListings ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-3xl" />
              ))}
            </div>
          ) : myListings.length === 0 ? (
            <Card className="rounded-3xl border-dashed">
              <CardContent className="flex flex-col items-center py-14 text-center">
                <BuildingsIcon className="size-10 text-muted-foreground" />
                <h2 className="mt-3 text-base font-semibold">{t('dash.noListingsTitle')}</h2>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                  {t('dash.noListingsDesc')}
                </p>
                <Link to="/listings/new" className={cn(buttonVariants(), 'mt-4 gap-2')}>
                  <PlusCircleIcon weight="bold" className="size-4" />
                  {t('dash.postFirst')}
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {myListings.map((item) => {
                const displayTitle = getListingTitle(item, lang);
                return (
                  <Card key={item.id} className="overflow-hidden rounded-3xl">
                    <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                      <Link
                        to={`/listings/${item.slug}`}
                        className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl bg-muted sm:w-48"
                      >
                        <img
                          src={resolvePhotoUrl(item.coverPhotoUrl)}
                          alt={displayTitle}
                          className="size-full object-cover"
                        />
                      </Link>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge
                            className={cn(
                              'rounded-full text-[11px]',
                              item.listingType === 'sale'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-slate-900 text-white dark:bg-slate-800 dark:text-slate-100',
                            )}
                          >
                            {item.listingType === 'sale'
                              ? t('listing.forSale')
                              : t('listing.forRent')}
                          </Badge>
                          <Badge variant="secondary" className="rounded-full text-[11px]">
                            {getPropertyTypeLabel(item.propertyType, lang)}
                          </Badge>
                          <Badge
                            variant={item.status === 'active' ? 'outline' : 'secondary'}
                            className={cn(
                              'rounded-full text-[11px]',
                              item.status === 'active' && 'border-primary/30 text-primary',
                              item.status !== 'active' &&
                                'bg-amber-500/15 text-amber-700 dark:text-amber-300',
                            )}
                          >
                            {getStatusLabel(item.status, lang)}
                          </Badge>
                        </div>

                        <Link
                          to={`/listings/${item.slug}`}
                          className="block truncate text-base font-semibold hover:text-primary"
                        >
                          {displayTitle}
                        </Link>

                        <p className="text-sm font-bold text-primary">
                          {formatLakhs(item.priceMmk, item.rentPeriod, lang)}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <MapPinIcon className="size-3.5 text-primary" />
                            {getTownshipLabel(item.township, lang)}, {getCityLabel(item.city, lang)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <EyeIcon className="size-3.5" />
                            {t('listing.views', { count: item.viewsCount })}
                          </span>
                          <span>
                            {t('listing.posted', { time: formatRelativeDate(item.createdAt, lang) })}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                        <Select
                          value={item.status}
                          onValueChange={(val) => {
                            if (val) void handleStatusChange(item.id, val as ListingStatus);
                          }}
                        >
                          <SelectTrigger size="sm" className="w-36">
                            <SelectValue>{getStatusLabel(item.status, lang)}</SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">{getStatusLabel('active', lang)}</SelectItem>
                            <SelectItem value="sold">{getStatusLabel('sold', lang)}</SelectItem>
                            <SelectItem value="rented">{getStatusLabel('rented', lang)}</SelectItem>
                            <SelectItem value="archived">
                              {getStatusLabel('archived', lang)}
                            </SelectItem>
                          </SelectContent>
                        </Select>

                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/listings/${item.id}/edit`}
                            className={cn(
                              buttonVariants({ variant: 'outline', size: 'sm' }),
                              'gap-1',
                            )}
                          >
                            <PencilSimpleIcon className="size-3.5" />
                            {t('detail.edit')}
                          </Link>
                          <AlertDialog>
                            <AlertDialogTrigger
                              render={
                                <Button
                                  variant="destructive"
                                  size="icon-sm"
                                  aria-label={`Delete ${displayTitle}`}
                                />
                              }
                            >
                              <TrashIcon className="size-4" />
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>{t('dash.deleteTitle')}</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {t('dash.deleteDesc', { title: displayTitle })}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>{t('detail.cancel')}</AlertDialogCancel>
                                <AlertDialogAction
                                  variant="destructive"
                                  onClick={() => void handleDeleteListing(item.id)}
                                >
                                  {t('detail.delete')}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Tab 2: Saved Favorites */}
        <TabsContent value="favorites">
          {loadingFavorites ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-3xl" />
              ))}
            </div>
          ) : myFavorites.length === 0 ? (
            <Card className="rounded-3xl border-dashed">
              <CardContent className="flex flex-col items-center py-14 text-center">
                <HeartIcon className="size-10 text-muted-foreground" />
                <h2 className="mt-3 text-base font-semibold">{t('dash.noFavTitle')}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t('dash.noFavDesc')}</p>
                <Link to="/listings" className={cn(buttonVariants(), 'mt-4')}>
                  {t('dash.exploreProps')}
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {myFavorites.map((item) => (
                <ListingCard key={item.id} listing={item} showStatus />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Tab 3: Inquiries */}
        <TabsContent value="inquiries" className="space-y-4">
          {loadingInquiries ? (
            <Skeleton className="h-44 rounded-3xl" />
          ) : myInquiries.length === 0 ? (
            <Card className="rounded-3xl border-dashed">
              <CardContent className="flex flex-col items-center py-14 text-center">
                <ChatCircleTextIcon className="size-10 text-muted-foreground" />
                <h2 className="mt-3 text-base font-semibold">{t('dash.noInqTitle')}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t('dash.noInqDesc')}</p>
              </CardContent>
            </Card>
          ) : (
            myInquiries.map((inq) => {
              const titleText =
                lang === 'my' && inq.listingTitleMy ? inq.listingTitleMy : inq.listingTitle;
              return (
                <Card key={inq.id} className="rounded-3xl">
                  <CardContent className="space-y-3 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          {t('dash.inquiryFor')}{' '}
                          <Link
                            to={`/listings/${inq.listingSlug}`}
                            className="font-semibold text-primary hover:underline"
                          >
                            {titleText}
                          </Link>{' '}
                          ({getTownshipLabel(inq.listingTownship, lang)},{' '}
                          {getCityLabel(inq.listingCity, lang)})
                        </p>
                        <h3 className="mt-1 text-base font-semibold">{inq.senderName}</h3>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeDate(inq.createdAt, lang)}
                      </span>
                    </div>

                    <p className="rounded-2xl bg-muted/50 p-3.5 text-sm leading-relaxed text-foreground">
                      {inq.message}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                      <a
                        href={`tel:${inq.senderPhone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1.5 text-primary hover:underline"
                      >
                        <PhoneIcon weight="fill" className="size-3.5" />
                        {inq.senderPhone}
                      </a>
                      {inq.senderEmail && (
                        <a
                          href={`mailto:${inq.senderEmail}`}
                          className="text-muted-foreground hover:text-foreground hover:underline"
                        >
                          {inq.senderEmail}
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>

        {/* Tab 4: Profile */}
        <TabsContent value="profile" className="space-y-6">
          <Card className="max-w-xl rounded-3xl">
            <CardHeader>
              <CardTitle>{t('dash.appearanceTitle')}</CardTitle>
              <CardDescription>{t('dash.appearanceDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">{t('dash.languageLabel')}</Label>
                <div>
                  <LanguageSwitch />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">{t('dash.themeLabel')}</Label>
                <ThemeSegmentedControl className="max-w-xs" />
              </div>
            </CardContent>
          </Card>

          <Card className="max-w-xl rounded-3xl">
            <CardHeader>
              <CardTitle>{t('dash.profileTitle')}</CardTitle>
              <CardDescription>{t('dash.profileDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="prof-email">{t('auth.email')}</Label>
                  <Input id="prof-email" value={user?.email ?? ''} disabled />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-name">{t('auth.fullName')}</Label>
                  <Input
                    id="prof-name"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-phone">{t('auth.phoneViber')}</Label>
                  <Input
                    id="prof-phone"
                    required
                    minLength={6}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-bio">{t('dash.bioOptional')}</Label>
                  <Textarea
                    id="prof-bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder={t('dash.bioPlaceholder')}
                  />
                </div>
                <Button type="submit" disabled={savingProfile}>
                  {savingProfile ? t('dash.saving') : t('dash.saveProfile')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
