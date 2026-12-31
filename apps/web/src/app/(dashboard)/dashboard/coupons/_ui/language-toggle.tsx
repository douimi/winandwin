import { cn } from '@winandwin/ui'
import { type Lang, UI_TEXT } from './text'

export function LanguageToggle({
  lang,
  onChange,
}: { lang: Lang; onChange: (lang: Lang) => void }) {
  return (
    <div role="group" aria-label={UI_TEXT[lang].language} className="inline-flex rounded-lg bg-secondary p-1">
      {(['fr', 'en'] as const).map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-label={option === 'fr' ? 'Français' : 'English'}
          aria-pressed={lang === option}
          onClick={() => onChange(option)}
          className={cn(
            'h-9 min-w-10 rounded-md px-2 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring',
            lang === option ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
