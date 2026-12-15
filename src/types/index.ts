export type Language = 'fa' | 'en';
export type TextDirection = 'rtl' | 'ltr';

export type PageId =
  | 'dashboard'
  | 'learning'
  | 'lessons'
  | 'laboratory'
  | 'solver'
  | 'exercises'
  | 'formulas'
  | 'progress';

export type IconName = PageId | 'brand' | 'settings' | 'heat' | 'mass' | 'arrow';

export interface NavItem {
  id: PageId;
}

export interface LanguageOption {
  code: Language;
  label: string;
  name: string;
}

export interface Messages {
  appSubtitle: string;
  skipToContent: string;
  primaryNavigation: string;
  languageSwitcher: string;
  settings: string;
  nav: Record<PageId, string>;
  welcomeEyebrow: string;
  welcomeTitle: string;
  welcomeText: string;
  statusLabel: string;
  statusText: string;
  heatTitle: string;
  heatDescription: string;
  massTitle: string;
  massDescription: string;
  labTitle: string;
  labDescription: string;
  openAction: string;
  openLaboratory: string;
  comingSoonTitle: string;
  comingSoonText: string;
}