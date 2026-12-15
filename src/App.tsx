import { useLayoutEffect, useState } from 'react';
import AppShell from './components/layout/AppShell';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import ComingSoon from './components/pages/ComingSoon';
import DashboardPlaceholder from './components/pages/DashboardPlaceholder';
import { languageOptions, navigationItems } from './data/navigation';
import { translations } from './i18n/translations';
import type { Language, PageId, TextDirection } from './types';

const STORAGE_KEY = 'fum-transportlab:language';

const DIRECTIONS: Record<Language, TextDirection> = { fa: 'rtl', en: 'ltr' };

function readStoredLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'en' || stored === 'fa' ? stored : 'fa';
  } catch {
    return 'fa';
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(readStoredLanguage);
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const t = translations[language];

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = DIRECTIONS[language];
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Storage may be unavailable (private mode); the preference simply won't persist.
    }
  }, [language]);

  useLayoutEffect(() => {
  document.title = `${t.nav[activePage]} · FUM TransportLab`;
}, [t, activePage]);

return (
    <AppShell
      skipLabel={t.skipToContent}
      sidebar={
        <Sidebar
          items={navigationItems}
          activePage={activePage}
          labels={t.nav}
          navLabel={t.primaryNavigation}
          subtitle={t.appSubtitle}
          onNavigate={setActivePage}
        />
      }
      header={
        <Header
          title={t.nav[activePage]}
          language={language}
          languages={languageOptions}
          languageLabel={t.languageSwitcher}
          settingsLabel={t.settings}
          onLanguageChange={setLanguage}
        />
      }
    >
      {activePage === 'dashboard' ? (
        <DashboardPlaceholder t={t} onNavigate={setActivePage} />
      ) : (
        <ComingSoon title={t.comingSoonTitle} text={t.comingSoonText} />
      )}
    </AppShell>
  );
}