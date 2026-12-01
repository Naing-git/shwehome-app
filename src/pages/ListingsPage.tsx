import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BuildingsIcon,
  CaretLeftIcon,
  CaretRightIcon,
  SlidersHorizontalIcon,
  XIcon,
} from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { ListingCard } from '@/components/listings/ListingCard';
import { SearchFilters } from '@/components/listings/SearchFilters';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { useI18n } from '@/context/I18nContext';
import { listingsApi, locationsApi } from '@/lib/api';
import {
  getCityLabel,
  getFurnishingLabel,
  getPropertyTypeLabel,
  getTownshipLabel,
  mmkToLakhs,
} from '@/lib/format';
import type {
  CitySlug,
  FurnishingOption,
  ListingSearchParams,
  ListingSort,
  ListingType,
  PropertyType,
} from '@/types/api';

interface ListingsPageProps {
  defaultListingType?: ListingType;
}

export function ListingsPage({ defaultListingType }: ListingsPageProps) {
  const { lang, t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const sortLabels: Record<ListingSort, string> = {
    newest: t('search.sortNewest'),
    price_asc: t('search.sortPriceAsc'),
    price_desc: t('search.sortPriceDesc'),
    area_desc: t('search.sortAreaDesc'),
  };

  const filters = useMemo<ListingSearchParams>(() => {
    const parseIntParam = (key: string): number | undefined => {
      const raw = searchParams.get(key);
      if (!raw) return undefined;
      const num = Number(raw);
      return Number.isFinite(num) && num >= 0 ? num : undefined;
    };

    const rawListingType = searchParams.get('listingType');
    const listingType =
      rawListingType === 'sale' || rawListingType === 'rent'
        ? rawListingType
        : defaultListingType;

    const rawCity = searchParams.get('city');
    const city =
      rawCity === 'yangon' || rawCity === 'mandalay' || rawCity === 'bago'
        ? (rawCity as CitySlug)
        : undefined;

    const rawFurnishing = searchParams.get('furnishing');
    const furnishing =
      rawFurnishing === 'unfurnished' ||
      rawFurnishing === 'partially_furnished' ||
      rawFurnishing === 'fully_furnished'
        ? (rawFurnishing as FurnishingOption)
        : undefined;

    const rawSort = searchParams.get('sort');
    const sort: ListingSort =
      rawSort === 'price_asc' ||
      rawSort === 'price_desc' ||
      rawSort === 'area_desc' ||
      rawSort === 'newest'
        ? rawSort
        : 'newest';

    return {
      q: searchParams.get('q') || undefined,
      listingType,
      city,
      township: searchParams.get('township') || undefined,
      propertyType: searchParams.get('propertyType') || undefined,
      minPrice: parseIntParam('minPrice'),
      maxPrice: parseIntParam('maxPrice'),
      minBedrooms: parseIntParam('minBedrooms'),
      minBathrooms: parseIntParam('minBathrooms'),
      furnishing,
      sort,
      page: parseIntParam('page') ?? 1,
      limit: 12,
    };
  }, [searchParams, defaultListingType]);

  const updateFilters = (patch: Partial<ListingSearchParams>) => {
    const next = new URLSearchParams(searchParams);
    if (defaultListingType && !next.has('listingType') && patch.listingType === undefined) {
      next.set('listingType', defaultListingType);
    }

    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined || value === null || value === '') {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    const next = new URLSearchParams();
    if (defaultListingType) {
      next.set('listingType', defaultListingType);
    }
    setSearchParams(next);
  };

  const { data: locations = [] } = useQuery({
    queryKey: ['locations'],
    queryFn: locationsApi.list,
  });

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['listings', filters],
    queryFn: () => listingsApi.search(filters),
    placeholderData: (prev) => prev,
  });

  const activeFilterChips = useMemo(() => {
    const chips: Array<{ label: string; onClear: () => void }> = [];
    if (filters.listingType) {
      chips.push({
        label: filters.listingType === 'sale' ? t('search.chipBuy') : t('search.chipRent'),
        onClear: () => updateFilters({ listingType: undefined, page: 1 }),
      });
    }
    if (filters.city) {
      chips.push({
        label: getCityLabel(filters.city, lang),
        onClear: () => updateFilters({ city: undefined, township: undefined, page: 1 }),
      });
    }
    if (filters.township) {
      chips.push({
        label: getTownshipLabel(filters.township, lang),
        onClear: () => updateFilters({ township: undefined, page: 1 }),
      });
    }
    if (filters.propertyType) {
      const types = filters.propertyType.split(',').filter(Boolean) as PropertyType[];
      chips.push({
        label: types.map((tp) => getPropertyTypeLabel(tp, lang)).join(', '),
        onClear: () => updateFilters({ propertyType: undefined, page: 1 }),
      });
    }
    if (filters.minPrice || filters.maxPrice) {
      const unit = lang === 'my' ? ' သိန်း' : 'L';
      const minL = filters.minPrice ? `${mmkToLakhs(filters.minPrice)}${unit}` : '0';
      const maxL = filters.maxPrice ? `${mmkToLakhs(filters.maxPrice)}${unit}` : t('search.any');
      chips.push({
        label: t('search.chipPrice', { min: minL, max: maxL }),
        onClear: () => updateFilters({ minPrice: undefined, maxPrice: undefined, page: 1 }),
      });
    }
    if (filters.minBedrooms) {
      chips.push({
        label: t('search.chipBeds', { count: filters.minBedrooms }),
        onClear: () => updateFilters({ minBedrooms: undefined, page: 1 }),
      });
    }
    if (filters.furnishing) {
      chips.push({
        label: getFurnishingLabel(filters.furnishing, lang),
        onClear: () => updateFilters({ furnishing: undefined, page: 1 }),
      });
    }
    if (filters.q) {
      chips.push({
        label: `"${filters.q}"`,
        onClear: () => updateFilters({ q: undefined, page: 1 }),
      });
    }
    return chips;
  }, [filters, lang, t]);

  const pageTitle = (() => {
    const cityPart = filters.city
      ? t('search.inCity', { city: getCityLabel(filters.city, lang) })
      : t('search.inMyanmar');
    if (filters.listingType === 'sale') return t('search.titleSale', { city: cityPart });
    if (filters.listingType === 'rent') return t('search.titleRent', { city: cityPart });
    return t('search.titleAll', { city: cityPart });
  })();

  const listings = data?.data ?? [];
  const meta = data?.meta ?? { page: 1, limit: 12, total: 0, totalPages: 1 };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/80 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {t('search.eyebrow')}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {pageTitle}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isLoading
              ? t('search.searching')
              : meta.total === 1
                ? t('search.countSingle')
                : t('search.count', { count: meta.total })}
            {isFetching && !isLoading ? t('search.updating') : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mobile Filter Trigger */}
          <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
            <SheetTrigger
              render={<Button variant="outline" className="gap-2 lg:hidden" />}
            >
              <SlidersHorizontalIcon className="size-4" />
              {t('search.filters')}
              {activeFilterChips.length > 0 && (
                <Badge className="ml-0.5 size-5 justify-center rounded-full p-0 text-[11px]">
                  {activeFilterChips.length}
                </Badge>
              )}
            </SheetTrigger>
            <SheetContent side="left" className="w-84 overflow-y-auto p-0">
              <SheetHeader className="border-b border-border/80 px-5 py-4 text-left">
                <SheetTitle>{t('search.searchFiltersTitle')}</SheetTitle>
              </SheetHeader>
              <div className="p-5">
                <SearchFilters
                  filters={filters}
                  locations={locations}
                  onChange={updateFilters}
                  onReset={resetFilters}
                />
              </div>
            </SheetContent>
          </Sheet>

          {/* Sort */}
          <Select
            value={filters.sort ?? 'newest'}
            onValueChange={(val) =>
              updateFilters({ sort: (val as ListingSort) ?? 'newest', page: 1 })
            }
          >
            <SelectTrigger className="w-52">
              <SelectValue>{sortLabels[filters.sort ?? 'newest']}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">{sortLabels.newest}</SelectItem>
              <SelectItem value="price_asc">{sortLabels.price_asc}</SelectItem>
              <SelectItem value="price_desc">{sortLabels.price_desc}</SelectItem>
              <SelectItem value="area_desc">{sortLabels.area_desc}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-3xl border border-border/80 bg-card p-5 shadow-xs">
            <SearchFilters
              filters={filters}
              locations={locations}
              onChange={updateFilters}
              onReset={resetFilters}
            />
          </div>
        </aside>

        {/* Results */}
        <div className="space-y-6">
          {/* Active Chips */}
          {activeFilterChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeFilterChips.map((chip) => (
                <Badge
                  key={chip.label}
                  variant="secondary"
                  className="gap-1.5 rounded-full py-1 pl-3 pr-2 text-xs font-medium"
                >
                  {chip.label}
                  <button
                    type="button"
                    onClick={chip.onClear}
                    aria-label={`Remove ${chip.label} filter`}
                    className="rounded-full p-0.5 hover:bg-foreground/10"
                  >
                    <XIcon className="size-3" />
                  </button>
                </Badge>
              ))}
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-primary hover:underline"
              >
                {t('search.clearAll')}
              </button>
            </div>
          )}

          {/* Grid */}
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-3xl" />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <BuildingsIcon className="size-7" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-foreground">
                {t('search.emptyTitle')}
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                {t('search.emptySubtitle')}
              </p>
              <Button type="button" className="mt-5" onClick={resetFilters}>
                {t('search.resetAll')}
              </Button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((item) => (
                  <ListingCard key={item.id} listing={item} />
                ))}
              </div>

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-border/80 pt-6">
                  <p className="text-xs font-medium text-muted-foreground">
                    {t('search.pageInfo', {
                      page: meta.page,
                      totalPages: meta.totalPages,
                      total: meta.total,
                    })}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={meta.page <= 1}
                      onClick={() => updateFilters({ page: meta.page - 1 })}
                    >
                      <CaretLeftIcon className="size-4" />
                      {t('search.prev')}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={meta.page >= meta.totalPages}
                      onClick={() => updateFilters({ page: meta.page + 1 })}
                    >
                      {t('search.next')}
                      <CaretRightIcon className="size-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
