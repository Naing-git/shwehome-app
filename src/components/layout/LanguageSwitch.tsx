import { TranslateIcon } from '@phosphor-icons/react';
import { useI18n } from '@/context/I18nContext';
import { cn } from '@/lib/utils';

interface LanguageSwitchProps {
  className?: string;
  compact?: boolean;
}

export function LanguageSwitch({ className, compact = false }: LanguageSwitchProps) {
  const { lang, setLang } = useI18n();

  return (
    <div
      role="group"
      aria-label="Language switch"
      className={cn(
        'inline-flex items-center rounded-full border border-border bg-muted/60 p-0.5',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={cn(
          'inline-flex items-center gap-1 rounded-full font-semibold transition-all',
          compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs',
          lang === 'en'
            ? 'bg-background text-foreground shadow-xs'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {!compact && <TranslateIcon className="size-3.5 text-primary" />}
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('my')}
        aria-pressed={lang === 'my'}
        className={cn(
          'rounded-full font-semibold transition-all',
          compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs',
          lang === 'my'
            ? 'bg-background text-foreground shadow-xs'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        မြန်မာ
      </button>
    </div>
  );
}
