import type { LanguageOption, NavItem } from '../types';

export const navigationItems: readonly NavItem[] = [
  { id: 'dashboard' },
  { id: 'learning' },
  { id: 'lessons' },
  { id: 'laboratory' },
  { id: 'solver' },
  { id: 'exercises' },
  { id: 'formulas' },
  { id: 'progress' },
];

export const languageOptions: readonly LanguageOption[] = [
  { code: 'fa', label: 'FA', name: 'فارسی' },
  { code: 'en', label: 'EN', name: 'English' },
];