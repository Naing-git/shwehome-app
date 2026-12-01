import { Link } from 'react-router-dom';
import { HouseLineIcon, MapPinIcon } from '@phosphor-icons/react';

export function Footer() {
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
            <p className="text-sm leading-relaxed text-muted-foreground">
              Open-access Myanmar real estate portal connecting buyers, tenants, and property
              owners across Yangon, Mandalay, and Bago.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/buy" className="transition-colors hover:text-primary">
                  Buy Property
                </Link>
              </li>
              <li>
                <Link to="/rent" className="transition-colors hover:text-primary">
                  Rent Property
                </Link>
              </li>
              <li>
                <Link
                  to="/listings?propertyType=condo"
                  className="transition-colors hover:text-primary"
                >
                  Condominiums
                </Link>
              </li>
              <li>
                <Link
                  to="/listings?propertyType=house"
                  className="transition-colors hover:text-primary"
                >
                  Houses &amp; Villas
                </Link>
              </li>
              <li>
                <Link
                  to="/listings?propertyType=land"
                  className="transition-colors hover:text-primary"
                >
                  Land Plots
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Cities
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  to="/listings?city=yangon"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
                >
                  <MapPinIcon className="size-3.5 text-primary" />
                  Yangon Properties
                </Link>
              </li>
              <li>
                <Link
                  to="/listings?city=mandalay"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
                >
                  <MapPinIcon className="size-3.5 text-primary" />
                  Mandalay Properties
                </Link>
              </li>
              <li>
                <Link
                  to="/listings?city=bago"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
                >
                  <MapPinIcon className="size-3.5 text-primary" />
                  Bago Properties
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Owners &amp; Agents
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/listings/new" className="transition-colors hover:text-primary">
                  Post a Listing for Free
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="transition-colors hover:text-primary">
                  Manage My Listings
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-primary">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} ShweHome Myanmar Property Portal. All rights reserved.</p>
          <p>Prices quoted in Lakhs MMK (1 Lakh = 100,000 MMK).</p>
        </div>
      </div>
    </footer>
  );
}
