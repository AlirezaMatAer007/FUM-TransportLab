import Icon from '../Icon';
import type { Language, LanguageOption } from '../../types';

interface HeaderProps {
  title: string;
  language: Language;
  languages: readonly LanguageOption[];
  languageLabel: string;
  settingsLabel: string;
  onLanguageChange: (language: Language) => void;
}

export default function Header({
  title,
  language,
  languages,
  languageLabel,
  settingsLabel,
  onLanguageChange,
}: HeaderProps) {
  return (
    <header className="header">
      <span className="brand-mark header__brand">
        <Icon name="brand" size={22} />
      </span>
      <h1 className="header__title">{title}</h1>

      <div className="header__actions">
        <div className="lang-switch" role="group" aria-label={languageLabel}>
          {languages.map((option) => (
            <button
              key={option.code}
              type="button"
              lang={option.code}
              aria-label={option.name}
              aria-pressed={option.code === language}
              onClick={() => onLanguageChange(option.code)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="icon-button"
          disabled
          aria-label={settingsLabel}
          title={settingsLabel}
        >
          <Icon name="settings" />
        </button>
      </div>
    </header>
  );
}