import { useEffect, useState } from 'react';
import { CaretLeftIcon, CaretRightIcon, ImagesIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useI18n } from '@/context/I18nContext';
import { resolvePhotoUrl } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ListingPhoto } from '@/types/api';

interface PhotoGalleryProps {
  photos: ListingPhoto[];
  title: string;
}

export function PhotoGallery({ photos, title }: PhotoGalleryProps) {
  const { t } = useI18n();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const safePhotos =
    photos.length > 0
      ? photos
      : [
          {
            id: 'fallback',
            url: resolvePhotoUrl(null),
            caption: title,
            sortOrder: 0,
            isCover: true,
          },
        ];

  const openAt = (index: number) => {
    setActiveIndex(index);
    setLightboxOpen(true);
  };

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + safePhotos.length) % safePhotos.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % safePhotos.length);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, safePhotos.length]);

  const sidePhotos = safePhotos.slice(1, 5);
  const current = safePhotos[activeIndex] ?? safePhotos[0]!;

  return (
    <>
      <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-muted">
        {sidePhotos.length > 0 ? (
          <div className="grid gap-1.5 md:grid-cols-4 md:grid-rows-2 md:h-[440px]">
            {/* Hero image */}
            <button
              type="button"
              onClick={() => openAt(0)}
              className="group relative aspect-[16/10] overflow-hidden md:col-span-2 md:row-span-2 md:aspect-auto"
            >
              <img
                src={resolvePhotoUrl(safePhotos[0]!.url)}
                alt={safePhotos[0]!.caption ?? title}
                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>

            {/* Up to 4 side images */}
            {sidePhotos.map((photo, idx) => {
              const actualIndex = idx + 1;
              const isLastVisible = idx === sidePhotos.length - 1;
              const hiddenCount = safePhotos.length - 5;
              const singleSide = sidePhotos.length === 1;
              const twoSides = sidePhotos.length === 2;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => openAt(actualIndex)}
                  className={cn(
                    'group relative hidden overflow-hidden md:block',
                    singleSide && 'md:col-span-2 md:row-span-2',
                    twoSides && 'md:col-span-2',
                    sidePhotos.length === 3 && idx === 0 && 'md:col-span-2',
                  )}
                >
                  <img
                    src={resolvePhotoUrl(photo.url)}
                    alt={photo.caption ?? `${title} photo ${actualIndex + 1}`}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {isLastVisible && hiddenCount > 0 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/45 text-lg font-semibold text-white">
                      +{hiddenCount} more
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openAt(0)}
            className="group relative block aspect-[16/9] max-h-[440px] w-full overflow-hidden"
          >
            <img
              src={resolvePhotoUrl(safePhotos[0]!.url)}
              alt={safePhotos[0]!.caption ?? title}
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        )}

        {/* View all photos button */}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => openAt(0)}
          className="absolute right-4 bottom-4 gap-1.5 bg-white/95 text-slate-900 shadow-md backdrop-blur-xs hover:bg-white dark:bg-slate-900/90 dark:text-slate-100 dark:hover:bg-slate-900"
        >
          <ImagesIcon className="size-4" />
          {safePhotos.length === 1
            ? t('detail.viewAllPhotoSingle')
            : t('detail.viewAllPhotos', { count: safePhotos.length })}
        </Button>
      </div>

      {/* Lightbox Dialog */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-4xl gap-4 p-4 sm:max-w-4xl sm:p-6">
          <DialogTitle className="pr-10 text-sm font-semibold text-muted-foreground">
            {t('detail.photoOf', { current: activeIndex + 1, total: safePhotos.length })}
            {current.caption ? ` — ${current.caption}` : ''}
          </DialogTitle>

          <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-2xl bg-slate-950">
            <img
              src={resolvePhotoUrl(current.url)}
              alt={current.caption ?? title}
              className="max-h-full max-w-full object-contain"
            />
            {safePhotos.length > 1 && (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute top-1/2 left-3 -translate-y-1/2 bg-white/90 text-slate-900 shadow-md hover:bg-white dark:bg-slate-900/85 dark:text-white dark:hover:bg-slate-900"
                >
                  <CaretLeftIcon weight="bold" className="size-5" />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute top-1/2 right-3 -translate-y-1/2 bg-white/90 text-slate-900 shadow-md hover:bg-white dark:bg-slate-900/85 dark:text-white dark:hover:bg-slate-900"
                >
                  <CaretRightIcon weight="bold" className="size-5" />
                </Button>
              </>
            )}
          </div>

          {safePhotos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {safePhotos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    'relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all',
                    idx === activeIndex
                      ? 'border-primary ring-2 ring-primary/25'
                      : 'border-transparent opacity-65 hover:opacity-100',
                  )}
                >
                  <img
                    src={resolvePhotoUrl(photo.url)}
                    alt={photo.caption ?? `Thumbnail ${idx + 1}`}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
