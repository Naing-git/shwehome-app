import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon,
  BathtubIcon,
  BedIcon,
  BuildingsIcon,
  CheckCircleIcon,
  CopyIcon,
  EyeIcon,
  HeartIcon,
  MapPinIcon,
  PaperPlaneRightIcon,
  PencilSimpleIcon,
  PhoneIcon,
  RulerIcon,
  SparkleIcon,
  StairsIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ListingCard } from '@/components/listings/ListingCard';
import { PhotoGallery } from '@/components/listings/PhotoGallery';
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/context/AuthContext';
import { ApiClientError, listingsApi } from '@/lib/api';
import {
  AMENITY_LABELS,
  CITY_LABELS,
  formatLakhs,
  formatMmk,
  formatRelativeDate,
  formatSqft,
  FURNISHING_LABELS,
  PROPERTY_TYPE_LABELS,
  STATUS_LABELS,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ListingStatus } from '@/types/api';

export function ListingDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();

  const { data: listing, isLoading, isError } = useQuery({
    queryKey: ['listing', slug],
    queryFn: () => listingsApi.getByIdOrSlug(slug!),
    enabled: Boolean(slug),
  });

  const [favorited, setFavorited] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (listing) {
      setFavorited(listing.isFavorited);
    }
  }, [listing]);

  useEffect(() => {
    if (user) {
      setSenderName((prev) => prev || user.name);
      setSenderPhone((prev) => prev || user.phone);
      setSenderEmail((prev) => prev || user.email);
    }
  }, [user]);

  const handleToggleFavorite = async () => {
    if (!listing) return;
    if (!isAuthenticated) {
      toast.info('Please sign in to save properties');
      navigate(`/login?redirect=${encodeURIComponent(`/listings/${listing.slug}`)}`);
      return;
    }

    const next = !favorited;
    setFavorited(next);
    try {
      if (next) {
        await listingsApi.favorite(listing.id);
        toast.success('Added to your saved homes');
      } else {
        await listingsApi.unfavorite(listing.id);
        toast.success('Removed from saved homes');
      }
      await queryClient.invalidateQueries({ queryKey: ['me', 'favorites'] });
    } catch {
      setFavorited(!next);
      toast.error('Failed to update saved status');
    }
  };

  const handleCopyPhone = async () => {
    if (!listing) return;
    try {
      await navigator.clipboard.writeText(listing.contactPhone);
      toast.success(`Copied ${listing.contactPhone}`);
    } catch {
      toast.info(listing.contactPhone);
    }
  };

  const handleSendInquiry = async (e: FormEvent) => {
    e.preventDefault();
    if (!listing) return;
    setSubmittingInquiry(true);
    try {
      await listingsApi.sendInquiry(listing.id, {
        senderName,
        senderPhone,
        senderEmail: senderEmail.trim() || undefined,
        message,
      });
      setInquirySent(true);
      setMessage('');
      toast.success('Inquiry sent to the property owner!');
    } catch (err) {
      const msg =
        err instanceof ApiClientError ? err.message : 'Failed to send inquiry. Check your fields.';
      toast.error(msg);
    } finally {
      setSubmittingInquiry(false);
    }
  };

  const handleStatusChange = async (nextStatus: ListingStatus) => {
    if (!listing) return;
    try {
      await listingsApi.update(listing.id, { status: nextStatus });
      toast.success(`Listing marked as ${STATUS_LABELS[nextStatus]}`);
      await queryClient.invalidateQueries({ queryKey: ['listing', slug] });
      await queryClient.invalidateQueries({ queryKey: ['listings'] });
      await queryClient.invalidateQueries({ queryKey: ['me', 'listings'] });
    } catch {
      toast.error('Could not update listing status');
    }
  };

  const handleDelete = async () => {
    if (!listing) return;
    setDeleting(true);
    try {
      await listingsApi.remove(listing.id);
      toast.success('Listing deleted');
      await queryClient.invalidateQueries({ queryKey: ['listings'] });
      await queryClient.invalidateQueries({ queryKey: ['me', 'listings'] });
      await queryClient.invalidateQueries({ queryKey: ['locations'] });
      navigate('/dashboard?tab=listings');
    } catch {
      toast.error('Failed to delete listing');
      setDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-[420px] w-full rounded-3xl" />
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-96 rounded-3xl" />
          <Skeleton className="h-96 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (isError || !listing) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Property Not Found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This listing may have been removed or archived by its owner.
        </p>
        <Link to="/listings" className={cn(buttonVariants({ variant: 'default' }), 'mt-6')}>
          Back to all listings
        </Link>
      </div>
    );
  }

  const isOwner = Boolean(user && user.id === listing.owner.id);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            Home
          </Link>
          <span>/</span>
          <Link to={`/listings?city=${listing.city}`} className="hover:text-primary">
            {CITY_LABELS[listing.city]}
          </Link>
          <span>/</span>
          <Link
            to={`/listings?city=${listing.city}&township=${encodeURIComponent(listing.township)}`}
            className="hover:text-primary"
          >
            {listing.township}
          </Link>
          <span>/</span>
          <span className="max-w-52 truncate text-foreground">{listing.title}</span>
        </nav>

        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-1.5">
          <ArrowLeftIcon className="size-4" />
          Back
        </Button>
      </div>

      {/* Owner Quick Actions */}
      {isOwner && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-primary/5 px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Badge className="rounded-full bg-primary text-primary-foreground">Your Listing</Badge>
            <span>Status: {STATUS_LABELS[listing.status]}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={listing.status}
              onValueChange={(val) => {
                if (val) void handleStatusChange(val as ListingStatus);
              }}
            >
              <SelectTrigger size="sm" className="w-36 bg-background">
                <SelectValue>{STATUS_LABELS[listing.status]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="sold">Sold</SelectItem>
                <SelectItem value="rented">Rented</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>

            <Link
              to={`/listings/${listing.id}/edit`}
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'gap-1.5')}
            >
              <PencilSimpleIcon className="size-4" />
              Edit
            </Link>

            <AlertDialog>
              <AlertDialogTrigger
                render={<Button variant="destructive" size="sm" className="gap-1.5" />}
              >
                <TrashIcon className="size-4" />
                Delete
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this property listing?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently deletes &ldquo;{listing.title}&rdquo; along with its photos
                    and inquiries. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    disabled={deleting}
                    onClick={handleDelete}
                  >
                    {deleting ? 'Deleting...' : 'Delete Listing'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}

      {/* Photo Gallery */}
      <PhotoGallery photos={listing.photos} title={listing.title} />

      {/* Detail Body + Contact Sidebar */}
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Left: Core Info */}
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-semibold',
                  listing.listingType === 'sale'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-slate-900 text-white dark:bg-slate-800 dark:text-slate-100',
                )}
              >
                {listing.listingType === 'sale' ? 'For Sale' : 'For Rent'}
              </Badge>
              <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs font-medium">
                {PROPERTY_TYPE_LABELS[listing.propertyType]}
              </Badge>
              {listing.status !== 'active' && (
                <Badge className="rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-white">
                  {STATUS_LABELS[listing.status]}
                </Badge>
              )}
              {listing.featured && (
                <Badge variant="outline" className="gap-1 rounded-full px-3 py-1 text-xs">
                  <SparkleIcon weight="fill" className="size-3.5 text-amber-500" />
                  Featured
                </Badge>
              )}
            </div>

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="space-y-1.5">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {listing.title}
                </h1>
                <p className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                  <MapPinIcon weight="fill" className="size-4 shrink-0 text-primary" />
                  {listing.address} · {listing.township}, {CITY_LABELS[listing.city]}
                </p>
              </div>

              <div className="shrink-0 sm:text-right">
                <p className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                  {formatLakhs(listing.priceMmk, listing.rentPeriod)}
                </p>
                <p className="text-xs font-medium text-muted-foreground">
                  {formatMmk(listing.priceMmk)}
                  {listing.rentPeriod === 'month'
                    ? ' / month'
                    : listing.rentPeriod === 'year'
                      ? ' / year'
                      : ''}
                </p>
              </div>
            </div>
          </div>

          {/* Key Specs Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {listing.propertyType !== 'land' && (
              <div className="rounded-2xl border border-border/80 bg-muted/35 p-3.5">
                <p className="text-xs font-medium text-muted-foreground">Bedrooms</p>
                <p className="mt-1 flex items-center gap-1.5 text-base font-semibold">
                  <BedIcon className="size-4 text-primary" />
                  {listing.bedrooms}
                </p>
              </div>
            )}
            {listing.propertyType !== 'land' && (
              <div className="rounded-2xl border border-border/80 bg-muted/35 p-3.5">
                <p className="text-xs font-medium text-muted-foreground">Bathrooms</p>
                <p className="mt-1 flex items-center gap-1.5 text-base font-semibold">
                  <BathtubIcon className="size-4 text-primary" />
                  {listing.bathrooms}
                </p>
              </div>
            )}
            <div className="rounded-2xl border border-border/80 bg-muted/35 p-3.5">
              <p className="text-xs font-medium text-muted-foreground">Floor Area</p>
              <p className="mt-1 flex items-center gap-1.5 text-base font-semibold">
                <RulerIcon className="size-4 text-primary" />
                {formatSqft(listing.areaSqft)}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-muted/35 p-3.5">
              <p className="text-xs font-medium text-muted-foreground">Furnishing</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                <BuildingsIcon className="size-4 text-primary" />
                {FURNISHING_LABELS[listing.furnishing]}
              </p>
            </div>
            {listing.floorLevel !== null && (
              <div className="rounded-2xl border border-border/80 bg-muted/35 p-3.5">
                <p className="text-xs font-medium text-muted-foreground">Floor / Storeys</p>
                <p className="mt-1 flex items-center gap-1.5 text-base font-semibold">
                  <StairsIcon className="size-4 text-primary" />
                  Level {listing.floorLevel}
                </p>
              </div>
            )}
            <div className="rounded-2xl border border-border/80 bg-muted/35 p-3.5">
              <p className="text-xs font-medium text-muted-foreground">Views</p>
              <p className="mt-1 flex items-center gap-1.5 text-base font-semibold">
                <EyeIcon className="size-4 text-primary" />
                {listing.viewsCount}
              </p>
            </div>
          </div>

          <Separator />

          {/* Description */}
          <div className="space-y-3">
            <h2 className="text-lg font-semibold tracking-tight">Property Overview</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {listing.description}
            </p>
            <p className="text-xs text-muted-foreground">
              Listed {formatRelativeDate(listing.createdAt)}
            </p>
          </div>

          {/* Amenities */}
          {listing.amenities.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h2 className="text-lg font-semibold tracking-tight">Amenities &amp; Features</h2>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {listing.amenities.map((slug) => (
                    <div
                      key={slug}
                      className="flex items-center gap-2 rounded-2xl border border-border/70 bg-card px-3.5 py-2.5 text-sm font-medium"
                    >
                      <CheckCircleIcon weight="fill" className="size-4 shrink-0 text-primary" />
                      <span>{AMENITY_LABELS[slug] ?? slug}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right: Sticky Contact & Inquiry Card */}
        <aside className="space-y-4">
          <Card className="sticky top-24 rounded-3xl border-border/80 shadow-sm">
            <CardHeader className="space-y-4 pb-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar className="size-11">
                    <AvatarFallback className="bg-primary/15 text-sm font-bold text-primary">
                      {listing.contactName.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-base">{listing.contactName}</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Posted by {listing.owner.name}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleToggleFavorite}
                  aria-label={favorited ? 'Unsave listing' : 'Save listing'}
                  className={cn(
                    favorited &&
                      'border-rose-200 bg-rose-50 text-rose-500 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400',
                  )}
                >
                  <HeartIcon weight={favorited ? 'fill' : 'regular'} className="size-5" />
                </Button>
              </div>

              <div className="flex gap-2">
                <a
                  href={`tel:${listing.contactPhone.replace(/\s+/g, '')}`}
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'default' }),
                    'flex-1 gap-2',
                  )}
                >
                  <PhoneIcon weight="fill" className="size-4" />
                  {listing.contactPhone}
                </a>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleCopyPhone}
                  aria-label="Copy phone number"
                >
                  <CopyIcon className="size-4" />
                </Button>
              </div>
            </CardHeader>

            <Separator />

            <CardContent className="pt-4">
              {inquirySent ? (
                <div className="space-y-2 rounded-2xl border border-primary/25 bg-primary/5 p-4 text-center">
                  <CheckCircleIcon weight="fill" className="mx-auto size-8 text-primary" />
                  <h3 className="text-sm font-semibold">Inquiry Delivered</h3>
                  <p className="text-xs text-muted-foreground">
                    {listing.contactName} has received your message and can contact you directly.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => setInquirySent(false)}
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSendInquiry} className="space-y-3">
                  <h3 className="text-sm font-semibold">Send an Inquiry</h3>
                  <div className="space-y-1.5">
                    <Label htmlFor="inq-name" className="text-xs">
                      Your Name *
                    </Label>
                    <Input
                      id="inq-name"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="e.g. Kyaw Zin"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="inq-phone" className="text-xs">
                      Phone Number *
                    </Label>
                    <Input
                      id="inq-phone"
                      required
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="+95 9 ..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="inq-email" className="text-xs">
                      Email (optional)
                    </Label>
                    <Input
                      id="inq-email"
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="inq-message" className="text-xs">
                      Message *
                    </Label>
                    <Textarea
                      id="inq-message"
                      required
                      minLength={10}
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="I'm interested in this property and would like to arrange a viewing..."
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full gap-2"
                    disabled={submittingInquiry}
                  >
                    <PaperPlaneRightIcon weight="fill" className="size-4" />
                    {submittingInquiry ? 'Sending...' : 'Send Inquiry'}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Similar Properties */}
      {listing.similarListings.length > 0 && (
        <section className="space-y-5 border-t border-border/80 pt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight">
              Similar Properties in {CITY_LABELS[listing.city]}
            </h2>
            <Link
              to={`/listings?city=${listing.city}&listingType=${listing.listingType}`}
              className="text-sm font-semibold text-primary hover:underline"
            >
              See more
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {listing.similarListings.map((sim) => (
              <ListingCard key={sim.id} listing={sim} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
