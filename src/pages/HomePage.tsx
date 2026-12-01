import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRightIcon,
  BuildingsIcon,
  CheckCircleIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  PlusCircleIcon,
  ShieldCheckIcon,
  SparkleIcon,
} from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { ListingCard } from '@/components/listings/ListingCard';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useI18n } from '@/context/I18nContext';
import { listingsApi, locationsApi } from '@/lib/api';
import {
  ALL_PROPERTY_TYPES,
  getCityLabel,
  getLocationName,
  getLocationTagline,
  getPropertyTypeLabel,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CitySlug, ListingType, PropertyType } from '@/types/api';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=80';

export function HomePage() {
  const { lang, t } = useI18n();
  const navigate = useNavigate();
  const [tab, setTab] = useState<ListingType>('sale');
  const [city, setCity] = useState<CitySlug | 'all'>('all');
  const [propertyType, setPropertyType] = useState<PropertyType | 'all'>('all');
  const [keyword, setKeyword] = useState('');

  const { data: locations = [], isLoading: locationsLoading } = useQuery({
    queryKey: ['locations'],
    queryFn: locationsApi.list,
  });

  const { data: featuredSale, isLoading: saleLoading } = useQuery({
    queryKey: ['listings', 'home', 'sale'],
    queryFn: () => listingsApi.search({ listingType: 'sale', limit: 4, sort: 'newest' }),
  });

  const { data: featuredRent, isLoading: rentLoading } = useQuery({
    queryKey: ['listings', 'home', 'rent'],
    queryFn: () => listingsApi.search({ listingType: 'rent', limit: 4, sort: 'newest' }),
  });

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('listingType', tab);
    if (city !== 'all') params.set('city', city);
    if (propertyType !== 'all') params.set('propertyType', propertyType);
    if (keyword.trim()) params.set('q', keyword.trim());
    navigate(`/listings?${params.toString()}`);
  };

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/70 bg-slate-950">
        <img
          src={HERO_IMAGE}
          alt="Modern residential architecture in Myanmar"
          className="absolute inset-0 size-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/55 to-slate-950/85" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge className="mb-4 gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
              <SparkleIcon weight="fill" className="size-3.5 text-emerald-300" />
              {t('home.citiesBadge')}
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {t('home.heroTitle')}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {t('home.heroSubtitle')}
            </p>
          </div>

          {/* Search Card */}
          <div className="mx-auto mt-8 max-w-4xl rounded-3xl border border-white/15 bg-background/97 p-3 shadow-2xl backdrop-blur-md dark:border-border/80 dark:bg-card/95 sm:p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="inline-flex rounded-full bg-muted p-1">
                <button
                  type="button"
                  onClick={() => setTab('sale')}
                  className={cn(
                    'rounded-full px-5 py-1.5 text-sm font-semibold transition-all',
                    tab === 'sale'
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {t('nav.buy')}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('rent')}
                  className={cn(
                    'rounded-full px-5 py-1.5 text-sm font-semibold transition-all',
                    tab === 'rent'
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {t('nav.rent')}
                </button>
              </div>
              <Link
                to="/listings/new"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                <PlusCircleIcon weight="bold" className="size-4" />
                {t('home.sellCtaInline')}
              </Link>
            </div>

            <form
              onSubmit={handleHeroSearch}
              className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.4fr_auto]"
            >
              <Select
                value={city}
                onValueChange={(val) => setCity((val as CitySlug | 'all') ?? 'all')}
              >
                <SelectTrigger className="h-11 w-full bg-muted/60">
                  <SelectValue>
                    {city === 'all' ? t('home.allCities') : getCityLabel(city, lang)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('home.allCities')}</SelectItem>
                  <SelectItem value="yangon">{getCityLabel('yangon', lang)}</SelectItem>
                  <SelectItem value="mandalay">{getCityLabel('mandalay', lang)}</SelectItem>
                  <SelectItem value="bago">{getCityLabel('bago', lang)}</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={propertyType}
                onValueChange={(val) =>
                  setPropertyType((val as PropertyType | 'all') ?? 'all')
                }
              >
                <SelectTrigger className="h-11 w-full bg-muted/60">
                  <SelectValue>
                    {propertyType === 'all'
                      ? t('home.allPropertyTypes')
                      : getPropertyTypeLabel(propertyType, lang)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('home.allPropertyTypes')}</SelectItem>
                  {ALL_PROPERTY_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {getPropertyTypeLabel(type, lang)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="relative sm:col-span-2 lg:col-span-1">
                <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder={t('home.searchPlaceholder')}
                  className="h-11 bg-muted/60 pl-10"
                />
              </div>

              <Button type="submit" size="lg" className="h-11 gap-2 px-6 sm:col-span-2 lg:col-span-1">
                <MagnifyingGlassIcon weight="bold" className="size-4" />
                {t('home.search')}
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* Explore by City */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {t('home.browseByLocation')}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t('home.exploreCitiesTitle')}
            </h2>
          </div>
          <Link
            to="/listings"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {t('home.viewAllProperties')}
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {locationsLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-3xl" />
              ))
            : locations.map((loc) => (
                <Link
                  key={loc.slug}
                  to={`/listings?city=${loc.slug}`}
                  className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-3xl border border-border/70 bg-slate-900 p-6 text-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <img
                    src={loc.imageUrl}
                    alt={`${getLocationName(loc, lang)}, Myanmar`}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/15" />

                  <div className="relative z-10 space-y-2">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                      <MapPinIcon weight="fill" className="size-3.5 text-emerald-300" />
                      {loc.activeCount === 1
                        ? t('home.activeListingSingle')
                        : t('home.activeListingsCount', { count: loc.activeCount })}
                    </div>
                    <h3 className="text-2xl font-bold tracking-tight">
                      {getLocationName(loc, lang)}
                    </h3>
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-200">
                      {getLocationTagline(loc, lang)}
                    </p>
                    <div className="flex items-center gap-3 pt-1 text-xs font-medium text-emerald-200">
                      <span>{t('home.saleCount', { count: loc.saleCount })}</span>
                      <span>·</span>
                      <span>{t('home.rentCount', { count: loc.rentCount })}</span>
                    </div>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      {/* Featured For Sale */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {t('home.featuredSaleEyebrow')}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t('home.featuredSaleTitle')}
            </h2>
          </div>
          <Link
            to="/buy"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {t('home.browseAllSale')}
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {saleLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-3xl" />
              ))
            : (featuredSale?.data ?? []).map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
        </div>
      </section>

      {/* Featured Rentals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {t('home.featuredRentEyebrow')}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t('home.featuredRentTitle')}
            </h2>
          </div>
          <Link
            to="/rent"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {t('home.browseAllRent')}
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {rentLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-3xl" />
              ))
            : (featuredRent?.data ?? []).map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
        </div>
      </section>

      {/* Open Publishing CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-4xl border border-primary/20 bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 p-8 text-white shadow-lg sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_auto]">
            <div className="space-y-4">
              <Badge className="gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-100">
                <BuildingsIcon className="size-3.5" />
                {t('home.ctaBadge')}
              </Badge>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {t('home.ctaTitle')}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
                {t('home.ctaSubtitle')}
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-xs font-medium text-emerald-200">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon weight="fill" className="size-4 text-emerald-400" />
                  {t('home.ctaPoint1')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheckIcon weight="fill" className="size-4 text-emerald-400" />
                  {t('home.ctaPoint2')}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/listings/new"
                className={cn(
                  buttonVariants({ variant: 'secondary', size: 'lg' }),
                  'gap-2 bg-white text-emerald-950 hover:bg-emerald-50',
                )}
              >
                <PlusCircleIcon weight="bold" className="size-5" />
                {t('home.postAListing')}
              </Link>
              <Link
                to="/register"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'lg' }),
                  'border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white',
                )}
              >
                {t('nav.createFreeAccount')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
