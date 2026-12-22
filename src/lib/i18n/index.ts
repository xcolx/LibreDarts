import { en, type Messages } from './en';

/**
 * To add a language, copy en.ts, type it as `Messages` and list it here.
 * The browser language decides which one is shown, with English as fallback.
 */
const languages: Record<string, Messages> = { en };

export const language = navigator.languages.map((tag) => tag.split('-')[0]!).find((code) => code in languages) ?? 'en';

export const t: Messages = languages[language]!;
