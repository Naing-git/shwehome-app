import { DesktopIcon, MoonIcon, SunIcon } from '@phosphor-icons/react';
import { useTheme } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  size?: 'icon' | 'icon-sm';
  className?: string;
}

export function ThemeToggle({ size = 'icon', className }: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode (D)' : 'Switch to dark mode (D)'}
      className={cn('relative overflow-hidden rounded-full', className)}
    >
      <SunIcon
        weight="bold"
        className={cn(
          'size-4 transition-all duration-200',
          isDark ? 'scale-100 rotate-0 opacity-100' : 'scale-0 -rotate-90 opacity-0',
        )}
      />
      <MoonIcon
        weight="bold"
        className={cn(
          'absolute size-4 transition-all duration-200',
          isDark ? 'scale-0 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100',
        )}
      />
    </Button>
  );
}

export function ThemeSegmentedControl({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  const options = [
    { value: 'light' as const, label: 'Light', Icon: SunIcon },
    { value: 'dark' as const, label: 'Dark', Icon: MoonIcon },
    { value: 'system' as const, label: 'System', Icon: DesktopIcon },
  ];

  return (
    <div className={cn('grid grid-cols-3 gap-1 rounded-full bg-muted p-1', className)}>
      {options.map(({ value, label, Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition-all',
              active
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon weight={active ? 'fill' : 'regular'} className="size-3.5" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
