import { useEffect, useState } from 'react';
import { ArrowCounterClockwiseIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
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
import { useI18n } from '@/context/I18nContext';
import {
  ALL_PROPERTY_TYPES,
  getCityLabel,
  getFurnishingLabel,
  getLocationName,
  getPropertyTypeLabel,
  getTownshipLabel,
  lakhsToMmk,
  mmkToLakhs,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import type {
  CitySlug,
  FurnishingOption,
  ListingSearchParams,
  ListingType,
  LocationInfo,
  PropertyType,
} from '@/types/api';

interface SearchFiltersProps {
  filters: ListingSearchParams;
  locations: LocationInfo[];
  onChange: (next: Partial<ListingSearchParams>) => void;
  onReset: () => void;
}

export function SearchFilters({
  filters,
  locations,
  onChange,
  onReset,
}: SearchFiltersProps) {
  const { lang, t } = useI18n();
  const [keyword, setKeyword] = useState(filters.q ?? '');
  const [minLakhsInput, setMinLakhsInput] = useState(
    filters.minPrice ? String(mmkToLakhs(filters.minPrice)) : '',
  );
  const [maxLakhsInput, setMaxLakhsInput] = useState(
    filters.maxPrice ? String(mmkToLakhs(filters.maxPrice)) : '',
  );

  useEffect(() => {
    setKeyword(filters.q ?? '');
  }, [filters.q]);

  useEffect(() => {
    setMinLakhsInput(filters.minPrice ? String(mmkToLakhs(filters.minPrice)) : '');
    setMaxLakhsInput(filters.maxPrice ? String(mmkToLakhs(filters.maxPrice)) : '');
  }, [filters.minPrice, filters.maxPrice]);

  const activeCity = locations.find((l) => l.slug === filters.city);
  const townships = activeCity?.townships ?? [];
  const selectedTypes = new Set(
    (filters.propertyType ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );

  const togglePropertyType = (type: PropertyType) => {
    const next = new Set(selectedTypes);
    if (next.has(type)) {
      next.delete(type);
    } else {
      next.add(type);
    }
    onChange({
      propertyType: next.size > 0 ? Array.from(next).join(',') : undefined,
      page: 1,
    });
  };

  const applyKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    onChange({ q: keyword.trim() || undefined, page: 1 });
  };

  const applyPriceRange = () => {
    const minVal = minLakhsInput.trim() ? Number(minLakhsInput) : undefined;
    const maxVal = maxLakhsInput.trim() ? Number(maxLakhsInput) : undefined;
    onChange({
      minPrice: minVal && !Number.isNaN(minVal) && minVal > 0 ? lakhsToMmk(minVal) : undefined,
      maxPrice: maxVal && !Number.isNaN(maxVal) && maxVal > 0 ? lakhsToMmk(maxVal) : undefined,
      page: 1,
    });
  };

  const salePresets = [
    { label: t('search.presetUnder', { amount: '2,500' }), minLakhs: undefined, maxLakhs: 2500 },
    {
      label: t('search.presetBetween', { min: '2,500', max: '5,000' }),
      minLakhs: 2500,
      maxLakhs: 5000,
    },
    { label: t('search.presetAbove', { amount: '5,000' }), minLakhs: 5000, maxLakhs: undefined },
  ];

  const rentPresets = [
    { label: t('search.presetUnder', { amount: '10' }), minLakhs: undefined, maxLakhs: 10 },
    { label: t('search.presetBetween', { min: '10', max: '25' }), minLakhs: 10, maxLakhs: 25 },
    { label: t('search.presetAbove', { amount: '25' }), minLakhs: 25, maxLakhs: undefined },
  ];

  const pricePresets = filters.listingType === 'rent' ? rentPresets : salePresets;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          {t('search.filterProperties')}
        </h2>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={onReset}
          className="gap-1 text-muted-foreground hover:text-foreground"
        >
          <ArrowCounterClockwiseIcon className="size-3.5" />
          {t('search.reset')}
        </Button>
      </div>

      {/* Transaction Type */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t('search.transaction')}
        </Label>
        <div className="grid grid-cols-3 gap-1 rounded-full bg-muted p-1">
          {(
            [
              { value: undefined, label: t('search.all') },
              { value: 'sale', label: t('nav.buy') },
              { value: 'rent', label: t('nav.rent') },
            ] as Array<{ value: ListingType | undefined; label: string }>
          ).map((tab) => {
            const active = filters.listingType === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() =>
                  onChange({
                    listingType: tab.value,
                    minPrice: undefined,
                    maxPrice: undefined,
                    page: 1,
                  })
                }
                className={cn(
                  'rounded-full py-1.5 text-xs font-semibold transition-all',
                  active
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Keyword */}
      <form onSubmit={applyKeyword} className="space-y-2">
        <Label
          htmlFor="filter-q"
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          {t('search.keyword')}
        </Label>
        <div className="flex gap-1.5">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="filter-q"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={t('search.keywordPlaceholder')}
              className="pl-9"
            />
          </div>
          <Button type="submit" size="sm" variant="secondary">
            {t('search.go')}
          </Button>
        </div>
      </form>

      <Separator />

      {/* City & Township */}
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t('search.cityRegion')}
          </Label>
          <Select
            value={filters.city ?? 'all'}
            onValueChange={(val) => {
              const nextCity = !val || val === 'all' ? undefined : (val as CitySlug);
              onChange({ city: nextCity, township: undefined, page: 1 });
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue>
                {filters.city ? getCityLabel(filters.city, lang) : t('search.allCitiesFull')}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('home.allCities')}</SelectItem>
              {locations.map((loc) => (
                <SelectItem key={loc.slug} value={loc.slug}>
                  {getLocationName(loc, lang)} ({loc.activeCount})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t('search.township')}
          </Label>
          <Select
            value={filters.township ?? 'all'}
            disabled={!filters.city}
            onValueChange={(val) => {
              onChange({
                township: !val || val === 'all' ? undefined : String(val),
                page: 1,
              });
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue>
                {filters.township
                  ? getTownshipLabel(filters.township, lang)
                  : filters.city
                    ? t('search.allCityTownships', { city: getCityLabel(filters.city, lang) })
                    : t('search.selectCityFirst')}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('search.allTownships')}</SelectItem>
              {townships.map((township) => (
                <SelectItem key={township} value={township}>
                  {getTownshipLabel(township, lang)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Separator />

      {/* Property Types */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t('search.propertyType')}
        </Label>
        <div className="flex flex-wrap gap-1.5">
          {ALL_PROPERTY_TYPES.map((type) => {
            const active = selectedTypes.has(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => togglePropertyType(type)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-foreground hover:bg-muted',
                )}
              >
                {getPropertyTypeLabel(type, lang)}
              </button>
            );
          })}
        </div>
      </div>

      <Separator />

      {/* Price Range (Lakhs MMK) */}
      <div className="space-y-2.5">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t('search.priceRange')}
        </Label>
        <div className="flex flex-wrap gap-1.5">
          {pricePresets.map((preset) => {
            const minTarget = preset.minLakhs ? lakhsToMmk(preset.minLakhs) : undefined;
            const maxTarget = preset.maxLakhs ? lakhsToMmk(preset.maxLakhs) : undefined;
            const active = filters.minPrice === minTarget && filters.maxPrice === maxTarget;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  onChange({
                    minPrice: active ? undefined : minTarget,
                    maxPrice: active ? undefined : maxTarget,
                    page: 1,
                  })
                }
                className={cn(
                  'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
                  active
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground',
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min={0}
            placeholder={t('search.minLakhs')}
            value={minLakhsInput}
            onChange={(e) => setMinLakhsInput(e.target.value)}
            onBlur={applyPriceRange}
          />
          <Input
            type="number"
            min={0}
            placeholder={t('search.maxLakhs')}
            value={maxLakhsInput}
            onChange={(e) => setMaxLakhsInput(e.target.value)}
            onBlur={applyPriceRange}
          />
        </div>
        <Button type="button" variant="outline" size="sm" className="w-full" onClick={applyPriceRange}>
          {t('search.applyPrice')}
        </Button>
      </div>

      <Separator />

      {/* Bedrooms */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t('search.bedrooms')}
        </Label>
        <div className="grid grid-cols-5 gap-1">
          {[undefined, 1, 2, 3, 4].map((count) => {
            const active = filters.minBedrooms === count;
            return (
              <button
                key={String(count)}
                type="button"
                onClick={() => onChange({ minBedrooms: count, page: 1 })}
                className={cn(
                  'rounded-xl border py-1.5 text-xs font-semibold transition-colors',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-foreground hover:bg-muted',
                )}
              >
                {count ? `${count}+` : t('search.any')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Furnishing */}
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t('search.furnishing')}
        </Label>
        <Select
          value={filters.furnishing ?? 'all'}
          onValueChange={(val) =>
            onChange({
              furnishing: !val || val === 'all' ? undefined : (val as FurnishingOption),
              page: 1,
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue>
              {filters.furnishing
                ? getFurnishingLabel(filters.furnishing, lang)
                : t('search.anyFurnishing')}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('search.anyFurnishing')}</SelectItem>
            <SelectItem value="fully_furnished">{getFurnishingLabel('fully_furnished', lang)}</SelectItem>
            <SelectItem value="partially_furnished">
              {getFurnishingLabel('partially_furnished', lang)}
            </SelectItem>
            <SelectItem value="unfurnished">{getFurnishingLabel('unfurnished', lang)}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
