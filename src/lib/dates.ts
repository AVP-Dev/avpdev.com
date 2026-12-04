/**
 * Даты в дизайн-системе: без суффикса «г.» и без лишних точек.
 * RU: «2 нояб. 2026» / «26 ноября 2026». EN: «2 Nov 2026» / «26 November 2026».
 */
import type { Lang } from './nav';

export function formatDate(date: Date, lang: Lang, style: 'short' | 'long' = 'short'): string {
  const locale = lang === 'ru' ? 'ru-RU' : 'en-GB';
  // День и месяц форматируем вместе: в русском это даёт правильный падеж
  // («26 ноября», а не «26 ноябрь»).
  const dayMonth = date.toLocaleDateString(locale, { day: 'numeric', month: style, timeZone: 'UTC' });
  const year = date.toLocaleDateString(locale, { year: 'numeric', timeZone: 'UTC' });
  return `${dayMonth} ${year}`;
}

export function formatMonthYear(date: Date, lang: Lang): string {
  const locale = lang === 'ru' ? 'ru-RU' : 'en-GB';
  const month = date.toLocaleDateString(locale, { month: 'short', timeZone: 'UTC' });
  const year = date.toLocaleDateString(locale, { year: 'numeric', timeZone: 'UTC' });
  return `${month} ${year}`;
}
