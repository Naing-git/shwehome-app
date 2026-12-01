import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BuildingsIcon,
  CaretDownIcon,
  ChatCircleTextIcon,
  HeartIcon,
  HouseLineIcon,
  ListIcon,
  MapPinIcon,
  PlusCircleIcon,
  SignOutIcon,
  SquaresFourIcon,
  UserCircleIcon,
} from '@phosphor-icons/react';
import { LanguageSwitch } from '@/components/layout/LanguageSwitch';
import { ThemeSegmentedControl, ThemeToggle } from '@/components/layout/ThemeToggle';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { getCityLabel } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CitySlug } from '@/types/api';

const CITY_SLUGS: CitySlug[] = ['yangon', 'mandalay', 'bago'];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { lang, t } = useI18n();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-xs transition-transform group-hover:scale-[1.03]">
            <HouseLineIcon weight="fill" className="size-5" />
          </div>
          <div className="flex flex-col gap-0.5 leading-tight">
            <span className="text-base font-semibold tracking-tight text-foreground">
              ShweHome
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">
              {t('brand.tagline')}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          <NavLink
            to="/buy"
            className={({ isActive }) =>
              cn(
                'rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )
            }
          >
            {t('nav.buy')}
          </NavLink>
          <NavLink
            to="/rent"
            className={({ isActive }) =>
              cn(
                'rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )
            }
          >
            {t('nav.rent')}
          </NavLink>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  className="gap-1 rounded-full px-3.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                />
              }
            >
              {t('nav.locations')}
              <CaretDownIcon className="size-3.5 opacity-70" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>{t('nav.exploreCities')}</DropdownMenuLabel>
                {CITY_SLUGS.map((slug) => (
                  <DropdownMenuItem
                    key={slug}
                    onClick={() => navigate(`/listings?city=${slug}`)}
                    className="cursor-pointer"
                  >
                    <MapPinIcon className="size-4 text-primary" />
                    {getCityLabel(slug, lang)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => navigate('/listings')}
                className="cursor-pointer"
              >
                <BuildingsIcon className="size-4 text-muted-foreground" />
                {t('nav.allMyanmar')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitch />
          <ThemeToggle />

          <Link
            to="/listings/new"
            className={cn(
              buttonVariants({ variant: 'default', size: 'default' }),
              'gap-1.5 shadow-xs',
            )}
          >
            <PlusCircleIcon weight="bold" className="size-4" />
            {t('nav.postProperty')}
          </Link>

          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    className="h-9 gap-2 rounded-full pl-1.5 pr-3"
                  />
                }
              >
                <Avatar className="size-6">
                  <AvatarFallback className="bg-primary/15 text-[11px] font-semibold text-primary">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="max-w-28 truncate text-sm font-medium">{user.name}</span>
                <CaretDownIcon className="size-3.5 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
                    <span className="text-sm font-semibold text-foreground">{user.name}</span>
                    <span className="truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => navigate('/dashboard?tab=listings')}
                    className="cursor-pointer"
                  >
                    <SquaresFourIcon className="size-4" />
                    {t('nav.myListings')}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => navigate('/dashboard?tab=favorites')}
                    className="cursor-pointer"
                  >
                    <HeartIcon className="size-4" />
                    {t('nav.savedHomes')}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => navigate('/dashboard?tab=inquiries')}
                    className="cursor-pointer"
                  >
                    <ChatCircleTextIcon className="size-4" />
                    {t('nav.inquiriesReceived')}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => navigate('/dashboard?tab=profile')}
                    className="cursor-pointer"
                  >
                    <UserCircleIcon className="size-4" />
                    {t('nav.profileSettings')}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={handleLogout}
                  className="cursor-pointer"
                >
                  <SignOutIcon className="size-4" />
                  {t('nav.signOut')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                to="/login"
                className={buttonVariants({ variant: 'ghost', size: 'default' })}
              >
                {t('nav.signIn')}
              </Link>
              <Link
                to="/register"
                className={buttonVariants({ variant: 'outline', size: 'default' })}
              >
                {t('nav.register')}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile / Tablet Menu */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <LanguageSwitch compact />
          <ThemeToggle size="icon-sm" />
          <Link
            to="/listings/new"
            className={cn(buttonVariants({ variant: 'default', size: 'sm' }), 'gap-1')}
          >
            <PlusCircleIcon weight="bold" className="size-4" />
            {t('nav.post')}
          </Link>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={<Button variant="outline" size="icon-sm" aria-label="Open menu" />}
            >
              <ListIcon className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-76 overflow-y-auto p-0">
              <SheetHeader className="border-b border-border/80 px-5 py-4 text-left">
                <SheetTitle className="flex items-center gap-2">
                  <HouseLineIcon weight="fill" className="size-5 text-primary" />
                  ShweHome
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 p-4">
                <p className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('nav.browse')}
                </p>
                <Link
                  to="/buy"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  {t('nav.forSaleFull')}
                </Link>
                <Link
                  to="/rent"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  {t('nav.forRentFull')}
                </Link>
                <div className="my-2 border-t border-border/60" />
                <p className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('nav.locations')}
                </p>
                {CITY_SLUGS.map((slug) => (
                  <Link
                    key={slug}
                    to={`/listings?city=${slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium hover:bg-muted"
                  >
                    <MapPinIcon className="size-4 text-primary" />
                    {getCityLabel(slug, lang)}
                  </Link>
                ))}
                <div className="my-2 border-t border-border/60" />
                <p className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('nav.language')}
                </p>
                <div className="px-2 py-1">
                  <LanguageSwitch />
                </div>
                <p className="mt-1 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('nav.appearance')}
                </p>
                <div className="px-2 py-1">
                  <ThemeSegmentedControl />
                </div>
                <div className="my-2 border-t border-border/60" />
                {isAuthenticated && user ? (
                  <>
                    <div className="px-3 py-2">
                      <p className="text-sm font-semibold">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <Link
                      to="/dashboard?tab=listings"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      {t('nav.myListings')}
                    </Link>
                    <Link
                      to="/dashboard?tab=favorites"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      {t('nav.savedHomes')}
                    </Link>
                    <Link
                      to="/dashboard?tab=inquiries"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      {t('nav.inquiriesReceived')}
                    </Link>
                    <Button
                      variant="destructive"
                      className="mt-2 justify-start"
                      onClick={handleLogout}
                    >
                      <SignOutIcon className="size-4" />
                      {t('nav.signOut')}
                    </Button>
                  </>
                ) : (
                  <div className="flex flex-col gap-2 pt-2">
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({ variant: 'default', size: 'default' })}
                    >
                      {t('nav.signIn')}
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({ variant: 'outline', size: 'default' })}
                    >
                      {t('nav.createFreeAccount')}
                    </Link>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
