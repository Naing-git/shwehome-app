import { Link } from 'react-router-dom';
import { HouseLineIcon, MapPinIcon } from '@phosphor-icons/react';
import { useI18n } from '@/context/I18nContext';

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="mt-16 border-t border-border/80 bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <HouseLineIcon weight="fill" className="size-4" />
              </div>
              <span className="text-base font-semibold tracking-tight">ShweHome</span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">{t('footer.desc')}</p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              {t('footer.explore')}
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/buy" className="transition-colors hover:text-primary">
                  {t('footer.buyProperty')}
                </Link>
              </li>
              <li>
                <Link to="/rent" className="transition-colors hover:text-primary">
                  {t('footer.rentProperty')}
                </Link>
              </li>
              <li>
                <Link
                  to="/listings?propertyType=condo"
                  className="transition-colors hover:text-primary"
                >
                  {t('footer.condos')}
                </Link>
              </li>
              <li>
                <Link
                  to="/listings?propertyType=house"
                  className="transition-colors hover:text-primary"
                >
                  {t('footer.houses')}
                </Link>
              </li>
              <li>
                <Link
                  to="/listings?propertyType=land"
                  className="transition-colors hover:text-primary"
                >
                  {t('footer.land')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              {t('footer.cities')}
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  to="/listings?city=yangon"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
                >
                  <MapPinIcon className="size-3.5 text-primary" />
                  {t('footer.yangonProps')}
                </Link>
              </li>
              <li>
                <Link
                  to="/listings?city=mandalay"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
                >
                  <MapPinIcon className="size-3.5 text-primary" />
                  {t('footer.mandalayProps')}
                </Link>
              </li>
              <li>
                <Link
                  to="/listings?city=bago"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
                >
                  <MapPinIcon className="size-3.5 text-primary" />
                  {t('footer.bagoProps')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              {t('footer.ownersAgents')}
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/listings/new" className="transition-colors hover:text-primary">
                  {t('footer.postFree')}
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="transition-colors hover:text-primary">
                  {t('footer.manageListings')}
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-primary">
                  {t('footer.createAccount')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
          <p>{t('footer.lakhsNote')}</p>
        </div>
      </div>
    </footer>
  );
}
