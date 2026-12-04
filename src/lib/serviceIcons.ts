/**
 * Сопоставление legacy FA-классов иконок услуг с иконками дизайн-системы.
 *
 * Данные услуг (`src/data/services.ts`) хранят иконки как классы FontAwesome.
 * Новый слой не использует иконочные шрифты, поэтому здесь единственное
 * место перевода: FA-класс → имя в `ui/Icon.astro`.
 */
import type { IconName } from '../components/ui/Icon.astro';

const FA_TO_ICON: Record<string, IconName> = {
  'fa-rocket': 'rocket',
  'fa-robot': 'terminal',
  'fa-gauge-high': 'bolt',
  'fa-cart-shopping': 'cart',
  'fa-users': 'users',
  'fa-user-tie': 'users',
  'fa-store': 'store',
  'fa-shield-halved': 'shield',
  'fa-server': 'server',
  'fa-pen-nib': 'document',
  'fa-newspaper': 'article',
  'fa-magnifying-glass-chart': 'search',
  'fa-laptop-code': 'code',
  'fa-headset': 'chat',
  'fa-gears': 'server',
  'fa-diagram-project': 'layers',
  'fa-database': 'database',
  'fa-credit-card': 'credit-card',
  'fa-building': 'building',
  'fa-brain': 'brain',
  'fa-box-open': 'box',
  'fa-bell': 'bell',
  'fa-telegram': 'telegram',
  'fa-ethereum': 'database',
  'fa-bolt': 'bolt',
  'fa-layer-group': 'layers',
  'fa-shopping-cart': 'cart',
  'fa-mobile-screen': 'code',
  'fa-code': 'code',
  'fa-wand-magic-sparkles': 'bolt',
};

/** Иконка дизайн-системы по legacy FA-классу (`fa-solid fa-rocket`). */
export function iconForFa(faClass: string | undefined, fallback: IconName = 'layers'): IconName {
  if (!faClass) return fallback;
  const key = faClass.trim().split(/\s+/).pop() ?? '';
  return FA_TO_ICON[key] ?? fallback;
}
