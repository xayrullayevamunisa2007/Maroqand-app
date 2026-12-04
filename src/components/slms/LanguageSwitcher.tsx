import React from 'react';
import { LANG_LABELS, type SlmsLang } from '../../i18n/slmsTranslations';

interface LanguageSwitcherProps {
  lang: SlmsLang;
  onChange: (lang: SlmsLang) => void;
  variant?: 'light' | 'dark';
}

const LANGS: SlmsLang[] = ['uz', 'en', 'ru'];

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  lang,
  onChange,
  variant = 'light',
}) => {
  const containerClass =
    variant === 'dark'
      ? 'bg-white/10 border border-white/15'
      : 'bg-slate-100 border border-slate-200/80';

  return (
    <div
      role="group"
      aria-label="Tilni tanlash / Language / Язык"
      className={`inline-flex items-center gap-0.5 p-0.5 rounded-lg shrink-0 ${containerClass}`}
    >
      {LANGS.map((code) => {
        const active = lang === code;
        const btnClass =
          variant === 'dark'
            ? active
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-200 hover:text-white'
            : active
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-slate-600 hover:text-slate-900';

        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(code)}
            className={`px-2 py-1 text-[11px] font-semibold font-mono-tabular rounded-md transition-colors cursor-pointer whitespace-nowrap ${btnClass}`}
          >
            {LANG_LABELS[code]}
          </button>
        );
      })}
    </div>
  );
};
