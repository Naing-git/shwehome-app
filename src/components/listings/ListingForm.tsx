import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ImageIcon,
  LinkSimpleIcon,
  StarIcon,
  TrashIcon,
  UploadSimpleIcon,
} from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/context/AuthContext';
import { ApiClientError, locationsApi, uploadsApi } from '@/lib/api';
import {
  ALL_AMENITIES,
  ALL_PROPERTY_TYPES,
  AMENITY_LABELS,
  CITY_LABELS,
  formatMmk,
  FURNISHING_LABELS,
  lakhsToMmk,
  mmkToLakhs,
  PROPERTY_TYPE_LABELS,
  resolvePhotoUrl,
  STATUS_LABELS,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import type {
  AmenitySlug,
  CitySlug,
  FurnishingOption,
  ListingDetail,
  ListingStatus,
  ListingType,
  ListingWritePayload,
  PropertyType,
  RentPeriod,
} from '@/types/api';

interface PhotoDraft {
  url: string;
  caption: string;
  isCover: boolean;
}

interface ListingFormProps {
  mode: 'create' | 'edit';
  initialListing?: ListingDetail;
  onSubmit: (payload: ListingWritePayload) => Promise<void>;
  submitting: boolean;
}

export function ListingForm({
  mode,
  initialListing,
  onSubmit,
  submitting,
}: ListingFormProps) {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { data: locations = [] } = useQuery({
    queryKey: ['locations'],
    queryFn: locationsApi.list,
  });

  const [listingType, setListingType] = useState<ListingType>(
    initialListing?.listingType ?? 'sale',
  );
  const [propertyType, setPropertyType] = useState<PropertyType>(
    initialListing?.propertyType ?? 'condo',
  );
  const [status, setStatus] = useState<ListingStatus>(initialListing?.status ?? 'active');
  const [title, setTitle] = useState(initialListing?.title ?? '');
  const [description, setDescription] = useState(initialListing?.description ?? '');
  const [city, setCity] = useState<CitySlug>(initialListing?.city ?? 'yangon');
  const [township, setTownship] = useState(initialListing?.township ?? 'Bahan');
  const [address, setAddress] = useState(initialListing?.address ?? '');
  const [priceLakhs, setPriceLakhs] = useState(
    initialListing ? String(mmkToLakhs(initialListing.priceMmk)) : '',
  );
  const [rentPeriod, setRentPeriod] = useState<RentPeriod>(
    initialListing?.rentPeriod ?? 'month',
  );
  const [bedrooms, setBedrooms] = useState(String(initialListing?.bedrooms ?? 2));
  const [bathrooms, setBathrooms] = useState(String(initialListing?.bathrooms ?? 2));
  const [areaSqft, setAreaSqft] = useState(String(initialListing?.areaSqft ?? 1200));
  const [floorLevel, setFloorLevel] = useState(
    initialListing?.floorLevel != null ? String(initialListing.floorLevel) : '',
  );
  const [furnishing, setFurnishing] = useState<FurnishingOption>(
    initialListing?.furnishing ?? 'partially_furnished',
  );
  const [amenities, setAmenities] = useState<AmenitySlug[]>(
    initialListing?.amenities ?? ['car_parking', 'air_conditioning'],
  );
  const [contactName, setContactName] = useState(
    initialListing?.contactName ?? user?.name ?? '',
  );
  const [contactPhone, setContactPhone] = useState(
    initialListing?.contactPhone ?? user?.phone ?? '',
  );
  const [photos, setPhotos] = useState<PhotoDraft[]>(
    initialListing?.photos.map((p) => ({
      url: p.url,
      caption: p.caption ?? '',
      isCover: p.isCover,
    })) ?? [],
  );
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedCityInfo = locations.find((l) => l.slug === city);
  const townships = selectedCityInfo?.townships ?? [];

  const handleCityChange = (nextCity: CitySlug) => {
    setCity(nextCity);
    const nextLocation = locations.find((l) => l.slug === nextCity);
    if (nextLocation && nextLocation.townships.length > 0) {
      setTownship(nextLocation.townships[0]!);
    }
  };

  const toggleAmenity = (slug: AmenitySlug, checked: boolean) => {
    setAmenities((prev) =>
      checked ? Array.from(new Set([...prev, slug])) : prev.filter((item) => item !== slug),
    );
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    if (photos.length + files.length > 10) {
      toast.error('You can add up to 10 photos per listing');
      return;
    }

    setUploading(true);
    try {
      const urls = await uploadsApi.uploadPhotos(files);
      setPhotos((prev) => [
        ...prev,
        ...urls.map((url, idx) => ({
          url,
          caption: '',
          isCover: prev.length === 0 && idx === 0,
        })),
      ]);
      toast.success(`Uploaded ${urls.length} ${urls.length === 1 ? 'photo' : 'photos'}`);
    } catch (err) {
      const message = err instanceof ApiClientError ? err.message : 'Photo upload failed';
      toast.error(message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddPhotoUrl = () => {
    const trimmed = photoUrlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      toast.error('Please enter a valid http(s) image URL');
      return;
    }
    if (photos.length >= 10) {
      toast.error('Maximum 10 photos per listing');
      return;
    }
    setPhotos((prev) => [
      ...prev,
      { url: trimmed, caption: '', isCover: prev.length === 0 },
    ]);
    setPhotoUrlInput('');
  };

  const setCoverPhoto = (index: number) => {
    setPhotos((prev) => prev.map((p, i) => ({ ...p, isCover: i === index })));
  };

  const movePhoto = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= photos.length) return;
    setPhotos((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      if (item) copy.splice(target, 0, item);
      return copy;
    });
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => {
      const remaining = prev.filter((_, i) => i !== index);
      if (remaining.length > 0 && !remaining.some((p) => p.isCover)) {
        remaining[0] = { ...remaining[0]!, isCover: true };
      }
      return remaining;
    });
  };

  const parsedLakhs = Number(priceLakhs);
  const computedMmk =
    Number.isFinite(parsedLakhs) && parsedLakhs > 0 ? lakhsToMmk(parsedLakhs) : 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (title.trim().length < 8) {
      setFormError('Title must be at least 8 characters long.');
      return;
    }
    if (description.trim().length < 20) {
      setFormError('Description must be at least 20 characters long.');
      return;
    }
    if (!computedMmk) {
      setFormError('Please enter a valid positive price in Lakhs.');
      return;
    }
    if (photos.length === 0) {
      setFormError('Please upload or add at least 1 property photo.');
      return;
    }

    const payload: ListingWritePayload = {
      title: title.trim(),
      description: description.trim(),
      listingType,
      propertyType,
      priceMmk: computedMmk,
      rentPeriod: listingType === 'rent' ? rentPeriod : null,
      city,
      township,
      address: address.trim(),
      bedrooms: propertyType === 'land' ? 0 : Math.max(0, Number(bedrooms) || 0),
      bathrooms: propertyType === 'land' ? 0 : Math.max(0, Number(bathrooms) || 0),
      areaSqft: Math.max(1, Number(areaSqft) || 1),
      floorLevel: floorLevel.trim() === '' ? null : Number(floorLevel),
      furnishing,
      amenities,
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      photos: photos.map((p) => ({
        url: p.url,
        caption: p.caption.trim() || null,
        isCover: p.isCover,
      })),
      ...(mode === 'edit' ? { status } : {}),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      const msg =
        err instanceof ApiClientError ? err.message : 'Failed to save listing. Please try again.';
      setFormError(msg);
      toast.error(msg);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {formError && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {formError}
        </div>
      )}

      {/* 1. Basics */}
      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>1. Property Basics</CardTitle>
          <CardDescription>
            Choose whether you are selling or renting out your property.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Listing Type *</Label>
              <div className="grid grid-cols-2 gap-2">
                {(['sale', 'rent'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setListingType(type)}
                    className={cn(
                      'rounded-2xl border px-4 py-3 text-sm font-semibold transition-all',
                      listingType === type
                        ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                        : 'border-border bg-background hover:bg-muted',
                    )}
                  >
                    {type === 'sale' ? 'For Sale (Sell)' : 'For Rent'}
                  </button>
                ))}
              </div>
            </div>

            {mode === 'edit' && (
              <div className="space-y-2">
                <Label>Listing Status</Label>
                <Select
                  value={status}
                  onValueChange={(val) => val && setStatus(val as ListingStatus)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue>{STATUS_LABELS[status]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active (Visible publicly)</SelectItem>
                    <SelectItem value="sold">Sold</SelectItem>
                    <SelectItem value="rented">Rented</SelectItem>
                    <SelectItem value="archived">Archived (Hidden)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label>Property Category *</Label>
            <div className="flex flex-wrap gap-2">
              {ALL_PROPERTY_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setPropertyType(type)}
                  className={cn(
                    'rounded-full border px-4 py-2 text-xs font-semibold transition-colors',
                    propertyType === type
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground',
                  )}
                >
                  {PROPERTY_TYPE_LABELS[type]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="listing-title">Listing Title *</Label>
            <Input
              id="listing-title"
              required
              minLength={8}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Modern 3BR Condo with Balcony in Bahan Township"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="listing-desc">Detailed Description *</Label>
            <Textarea
              id="listing-desc"
              required
              minLength={20}
              maxLength={5000}
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the layout, neighborhood highlights, backup power/water, nearby landmarks, and viewing availability..."
            />
          </div>
        </CardContent>
      </Card>

      {/* 2. Location & Price */}
      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>2. Location &amp; Pricing</CardTitle>
          <CardDescription>
            Enter prices in Lakhs MMK (1 Lakh = 100,000 MMK).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>City / Region *</Label>
              <Select
                value={city}
                onValueChange={(val) => val && handleCityChange(val as CitySlug)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>{CITY_LABELS[city]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yangon">Yangon</SelectItem>
                  <SelectItem value="mandalay">Mandalay</SelectItem>
                  <SelectItem value="bago">Bago</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Township *</Label>
              <Select
                value={township}
                onValueChange={(val) => val && setTownship(String(val))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>{township || 'Select township'}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {townships.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="listing-address">Street / Ward / Estate Address *</Label>
            <Input
              id="listing-address"
              required
              minLength={5}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Golden Valley Road, Bahan Township"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="listing-price">
                Price in Lakhs MMK * {listingType === 'rent' ? '(Rent)' : '(Sale)'}
              </Label>
              <Input
                id="listing-price"
                type="number"
                step="0.5"
                min="0.5"
                required
                value={priceLakhs}
                onChange={(e) => setPriceLakhs(e.target.value)}
                placeholder={listingType === 'sale' ? 'e.g. 3500' : 'e.g. 15'}
              />
              {computedMmk > 0 && (
                <p className="text-xs font-medium text-primary">
                  = {formatMmk(computedMmk)}
                </p>
              )}
            </div>

            {listingType === 'rent' && (
              <div className="space-y-2">
                <Label>Rent Period</Label>
                <Select
                  value={rentPeriod}
                  onValueChange={(val) => val && setRentPeriod(val as RentPeriod)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue>
                      {rentPeriod === 'month' ? 'Per Month' : 'Per Year'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="month">Per Month</SelectItem>
                    <SelectItem value="year">Per Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 3. Specs & Amenities */}
      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>3. Specifications &amp; Amenities</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {propertyType !== 'land' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="spec-beds">Bedrooms</Label>
                  <Input
                    id="spec-beds"
                    type="number"
                    min={0}
                    max={30}
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="spec-baths">Bathrooms</Label>
                  <Input
                    id="spec-baths"
                    type="number"
                    min={0}
                    max={30}
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="spec-area">Area (sqft) *</Label>
              <Input
                id="spec-area"
                type="number"
                min={50}
                required
                value={areaSqft}
                onChange={(e) => setAreaSqft(e.target.value)}
              />
            </div>

            {propertyType !== 'land' && (
              <div className="space-y-2">
                <Label htmlFor="spec-floor">Floor / Storeys (optional)</Label>
                <Input
                  id="spec-floor"
                  type="number"
                  min={0}
                  max={100}
                  value={floorLevel}
                  onChange={(e) => setFloorLevel(e.target.value)}
                  placeholder="e.g. 5"
                />
              </div>
            )}
          </div>

          <div className="max-w-xs space-y-2">
            <Label>Furnishing</Label>
            <Select
              value={furnishing}
              onValueChange={(val) => val && setFurnishing(val as FurnishingOption)}
            >
              <SelectTrigger className="w-full">
                <SelectValue>{FURNISHING_LABELS[furnishing]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unfurnished">Unfurnished</SelectItem>
                <SelectItem value="partially_furnished">Partially Furnished</SelectItem>
                <SelectItem value="fully_furnished">Fully Furnished</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2.5">
            <Label>Amenities</Label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              {ALL_AMENITIES.map((slug) => {
                const checked = amenities.includes(slug);
                return (
                  <label
                    key={slug}
                    className={cn(
                      'flex cursor-pointer items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-xs font-medium transition-colors',
                      checked
                        ? 'border-primary/40 bg-primary/5 text-foreground'
                        : 'border-border/80 bg-background text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(val) => toggleAmenity(slug, Boolean(val))}
                    />
                    <span>{AMENITY_LABELS[slug]}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4. Photos */}
      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>4. Property Photos *</CardTitle>
          <CardDescription>
            Upload 1–10 clear photos (JPEG, PNG, or WebP, max 5 MB each) or add direct image URLs.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              disabled={uploading || photos.length >= 10}
              onClick={() => fileInputRef.current?.click()}
              className="gap-2"
            >
              <UploadSimpleIcon weight="bold" className="size-4" />
              {uploading ? 'Uploading...' : 'Upload Photos from Device'}
            </Button>

            <div className="flex flex-1 gap-2">
              <div className="relative flex-1">
                <LinkSimpleIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  placeholder="Or paste an https:// image URL..."
                  className="pl-9"
                />
              </div>
              <Button type="button" variant="secondary" onClick={handleAddPhotoUrl}>
                Add URL
              </Button>
            </div>
          </div>

          {photos.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 py-10 text-center">
              <ImageIcon className="size-8 text-muted-foreground" />
              <p className="mt-2 text-sm font-medium text-foreground">No photos added yet</p>
              <p className="text-xs text-muted-foreground">
                Add at least 1 photo to showcase your property.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((photo, idx) => (
                <div
                  key={`${photo.url}-${idx}`}
                  className="overflow-hidden rounded-2xl border border-border/80 bg-card"
                >
                  <div className="relative aspect-[16/10] bg-muted">
                    <img
                      src={resolvePhotoUrl(photo.url)}
                      alt={photo.caption || `Property photo ${idx + 1}`}
                      className="size-full object-cover"
                    />
                    {photo.isCover && (
                      <Badge className="absolute top-2 left-2 gap-1 rounded-full bg-primary text-[11px] text-primary-foreground">
                        <StarIcon weight="fill" className="size-3" />
                        Cover
                      </Badge>
                    )}
                  </div>
                  <div className="space-y-2 p-2.5">
                    <Input
                      value={photo.caption}
                      onChange={(e) =>
                        setPhotos((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, caption: e.target.value } : item,
                          ),
                        )
                      }
                      placeholder="Optional caption (e.g. Living room)"
                      className="h-8 text-xs"
                    />
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          disabled={idx === 0}
                          onClick={() => movePhoto(idx, -1)}
                          aria-label="Move photo left"
                        >
                          <ArrowLeftIcon className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          disabled={idx === photos.length - 1}
                          onClick={() => movePhoto(idx, 1)}
                          aria-label="Move photo right"
                        >
                          <ArrowRightIcon className="size-3.5" />
                        </Button>
                        {!photo.isCover && (
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => setCoverPhoto(idx)}
                          >
                            Set Cover
                          </Button>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon-xs"
                        onClick={() => removePhoto(idx)}
                        aria-label="Remove photo"
                      >
                        <TrashIcon className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 5. Contact */}
      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>5. Contact Details</CardTitle>
          <CardDescription>
            Buyers and tenants will use these details to reach you.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="contact-name">Contact Name *</Label>
            <Input
              id="contact-name"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-phone">Phone / Viber Number *</Label>
            <Input
              id="contact-phone"
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+95 9 ..."
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        <Button type="submit" size="lg" disabled={submitting || uploading} className="min-w-44">
          {submitting
            ? mode === 'create'
              ? 'Publishing...'
              : 'Saving changes...'
            : mode === 'create'
              ? 'Publish Property Listing'
              : 'Save Listing Changes'}
        </Button>
      </div>
    </form>
  );
}
