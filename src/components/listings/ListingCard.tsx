import { useState, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BathtubIcon,
  BedIcon,
  CameraIcon,
  HeartIcon,
  MapPinIcon,
  RulerIcon,
  SparkleIcon,
} from '@phosphor-icons/react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { listingsApi } from '@/lib/api';
import {
  CITY_LABELS,
  formatLakhs,
  formatSqft,
  PROPERTY_TYPE_LABELS,
  resolvePhotoUrl,
  STATUS_LABELS,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ListingSummary } from '@/types/api';

interface ListingCardProps {
  listing: ListingSummary;
  showStatus?: boolean;
}

export function ListingCard({ listing, showStatus = false }: ListingCardProps) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [favorited, setFavorited] = useState(listing.isFavorited);
  const [toggling, setToggling] = useState(false);

  const handleToggleFavorite = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.info('Sign in to save your favorite properties');
      navigate(`/login?redirect=${encodeURIComponent(`/listings/${listing.slug}`)}`);
      return;
    }

    if (toggling) return;
    setToggling(true);
    const nextState = !favorited;
    setFavorited(nextState);

    try {
      if (nextState) {
        await listingsApi.favorite(listing.id);
        toast.success('Saved to your favorites');
      } else {
        await listingsApi.unfavorite(listing.id);
        toast.success('Removed from favorites');
      }
      await queryClient.invalidateQueries({ queryKey: ['listings'] });
      await queryClient.invalidateQueries({ queryKey: ['me', 'favorites'] });
    } catch {
      setFavorited(!nextState);
      toast.error('Could not update saved homes');
    } finally {
      setToggling(false);
    }
  };

  return (
    <Link
      to={`/listings/${listing.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-border/80 bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lg"
    >
      {/* Photo */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <img
          src={resolvePhotoUrl(listing.coverPhotoUrl)}
          alt={listing.title}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 via-black/15 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <Badge
            className={cn(
              'rounded-full border-0 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide shadow-xs',
              listing.listingType === 'sale'
                ? 'bg-primary text-primary-foreground'
                : 'bg-slate-900/90 text-white',
            )}
          >
            {listing.listingType === 'sale' ? 'For Sale' : 'For Rent'}
          </Badge>
          {listing.featured && (
            <Badge className="gap-1 rounded-full border-0 bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-slate-900 shadow-xs backdrop-blur-xs dark:bg-slate-900/90 dark:text-slate-100">
              <SparkleIcon weight="fill" className="size-3 text-amber-500" />
              Featured
            </Badge>
          )}
          {showStatus && listing.status !== 'active' && (
            <Badge
              variant="secondary"
              className="rounded-full bg-amber-500/95 px-2.5 py-0.5 text-[11px] font-semibold text-white"
            >
              {STATUS_LABELS[listing.status]}
            </Badge>
          )}
        </div>

        {/* Favorite button */}
        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={favorited ? 'Remove from saved homes' : 'Save property'}
          className={cn(
            'absolute top-3 right-3 flex size-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-xs backdrop-blur-xs transition-all hover:scale-105 hover:bg-white dark:bg-slate-900/85 dark:text-slate-200 dark:hover:bg-slate-900',
            favorited && 'text-rose-500 dark:text-rose-400',
          )}
        >
          <HeartIcon weight={favorited ? 'fill' : 'regular'} className="size-4" />
        </button>

        {/* Bottom meta */}
        <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between text-xs text-white">
          <span className="rounded-full bg-black/55 px-2.5 py-0.5 font-medium backdrop-blur-xs">
            {PROPERTY_TYPE_LABELS[listing.propertyType]}
          </span>
          {listing.photoCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 font-medium backdrop-blur-xs">
              <CameraIcon className="size-3.5" />
              {listing.photoCount}
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-lg font-bold tracking-tight text-foreground">
            {formatLakhs(listing.priceMmk, listing.rentPeriod)}
          </p>
        </div>

        <h3 className="line-clamp-2 text-[15px] leading-snug font-semibold text-foreground transition-colors group-hover:text-primary">
          {listing.title}
        </h3>

        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <MapPinIcon weight="fill" className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">
            {listing.township}, {CITY_LABELS[listing.city]}
          </span>
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border/70 pt-3 text-xs font-medium text-muted-foreground">
          {listing.propertyType !== 'land' && listing.bedrooms > 0 && (
            <span className="inline-flex items-center gap-1">
              <BedIcon className="size-4 text-foreground/70" />
              {listing.bedrooms} {listing.bedrooms === 1 ? 'Bed' : 'Beds'}
            </span>
          )}
          {listing.propertyType !== 'land' && listing.bathrooms > 0 && (
            <span className="inline-flex items-center gap-1">
              <BathtubIcon className="size-4 text-foreground/70" />
              {listing.bathrooms} {listing.bathrooms === 1 ? 'Bath' : 'Baths'}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <RulerIcon className="size-4 text-foreground/70" />
            {formatSqft(listing.areaSqft)}
          </span>
        </div>
      </div>
    </Link>
  );
}
