/**
 * Единый источник навигации и контактов (RU/EN).
 *
 * Правило дизайн-системы: Header, MobileNav, Footer и страницы берут пункты
 * меню и контактные данные ТОЛЬКО отсюда. Никаких захардкоженных ссылок и
 * подписей в разметке.
 */

export type Lang = 'ru' | 'en';

export interface NavItem {
  /** Стабильный идентификатор (aria/analytics). */
  id: string;
  label: Record<Lang, string>;
  /** Пояснение для мобильного bottom sheet. */
  hint?: Record<Lang, string>;
  /** Абсолютный путь без локали, с завершающим слешем. */
  path: string;
  external?: boolean;
}

/** Маршруты, у которых в RU и EN разные слаги. */
const LOCALIZED_PREFIX: Record<Lang, string> = {
  ru: '/ru',
  en: '/en',
};

const SERVICES_PREFIX: Record<Lang, string> = {
  ru: '/uslugi',
  en: '/services',
};

export function localePath(lang: Lang, path: string): string {
  return `${LOCALIZED_PREFIX[lang]}${path}`;
}

export function servicesPath(lang: Lang): string {
  return `${LOCALIZED_PREFIX[lang]}${SERVICES_PREFIX[lang]}/`;
}

/* -------------------------------------------------------------------------- */
/*  Реквизиты и контакты                                                       */
/* -------------------------------------------------------------------------- */
export const CONTACTS = {
  email: 'contact@avpdev.com',
  phone: '+375291217371',
  phoneDisplay: '+375 29 121-73-71',
  telegram: '@AVP_Dev',
  telegramUrl: 'https://t.me/AVP_Dev',
  whatsappUrl: 'https://wa.me/375291217371',
  githubUrl: 'https://github.com/AVP-Dev',
  linkedinUrl: 'https://www.linkedin.com/in/avp-dev/',
  appsUrl: 'https://apps.avpdev.com/',
  timezone: 'UTC+3',
  hours: {
    ru: 'Пн–Пт: 10:00 – 19:00 (UTC+3) · Срочные задачи в Telegram — ежедневно',
    en: 'Mon–Fri: 10:00 – 19:00 (UTC+3) · Urgent tasks via Telegram — daily',
  },
} as const;

/* -------------------------------------------------------------------------- */
/*  Основная навигация (шапка, bottom sheet, футер)                            */
/* -------------------------------------------------------------------------- */
export const MAIN_NAV: NavItem[] = [
  {
    id: 'projects',
    label: { ru: 'Проекты', en: 'Projects' },
    hint: { ru: 'Кейсы и системы', en: 'Cases and systems' },
    path: '/project/',
  },
  {
    id: 'services',
    label: { ru: 'Услуги', en: 'Services' },
    hint: { ru: 'AI, боты, ERP и MVP', en: 'AI, bots, ERP and MVPs' },
    path: SERVICES_PREFIX.ru + '/',
  },
  {
    id: 'blog',
    label: { ru: 'Блог', en: 'Blog' },
    hint: { ru: 'Статьи об архитектуре', en: 'Notes on architecture' },
    path: '/blog/',
  },
  {
    id: 'brief',
    label: { ru: 'Бриф', en: 'Brief' },
    hint: { ru: 'Оценка за 24 часа', en: 'Estimate within 24 hours' },
    path: '/brief/',
  },
];

/** Дополнительные разделы (bottom sheet, футер). */
export const SECONDARY_NAV: NavItem[] = [
  {
    id: 'about',
    label: { ru: 'Обо мне', en: 'About' },
    hint: { ru: 'Инженерный подход', en: 'Engineering approach' },
    path: '/about/',
  },
  {
    id: 'faq',
    label: { ru: 'FAQ', en: 'FAQ' },
    hint: { ru: 'Частые вопросы', en: 'Common questions' },
    path: '/faq/',
  },
  {
    id: 'contacts',
    label: { ru: 'Контакты', en: 'Contacts' },
    hint: { ru: 'Связаться напрямую', en: 'Get in touch' },
    path: '/contacts/',
  },
];

/** Пункты меню для конкретной локали: RU-слаг услуг отличается от EN. */
export function navForLang(lang: Lang, items: NavItem[]): Array<NavItem & { href: string }> {
  return items.map((item) => ({
    ...item,
    href: localePath(lang, item.id === 'services' ? SERVICES_PREFIX[lang] + '/' : item.path),
  }));
}

/* -------------------------------------------------------------------------- */
/*  Футер                                                                      */
/* -------------------------------------------------------------------------- */
export const FOOTER_NAV_IDS = ['projects', 'about', 'services', 'faq', 'blog', 'contacts', 'brief'] as const;

/** Внешние ярлыки (Приложения / GitHub). */
export const UTILITY_LINKS = {
  apps: {
    id: 'apps',
    label: { ru: 'Приложения', en: 'Apps' },
    hint: { ru: 'apps.avpdev', en: 'apps.avpdev' },
    url: CONTACTS.appsUrl,
  },
  github: {
    id: 'github',
    label: { ru: 'GitHub', en: 'GitHub' },
    hint: { ru: 'AVP-Dev', en: 'AVP-Dev' },
    url: CONTACTS.githubUrl,
  },
} as const;

export interface FooterLink {
  id: string;
  label: Record<Lang, string>;
  /** Абсолютный путь без локали (добавляется автоматически) либо внешний URL. */
  path?: string;
  url?: string;
}

export const FOOTER_NAVIGATION: FooterLink[] = [
  { id: 'projects', label: { ru: 'Проекты', en: 'Projects' }, path: '/project/' },
  { id: 'about', label: { ru: 'Обо мне', en: 'About' }, path: '/about/' },
  { id: 'services', label: { ru: 'Услуги', en: 'Services' }, path: '/services/' },
  { id: 'faq', label: { ru: 'FAQ', en: 'FAQ' }, path: '/faq/' },
  { id: 'blog', label: { ru: 'Блог', en: 'Blog' }, path: '/blog/' },
  { id: 'contacts', label: { ru: 'Контакты', en: 'Contacts' }, path: '/contacts/' },
  { id: 'brief', label: { ru: 'Бриф', en: 'Brief' }, path: '/brief/' },
  { id: 'apps', label: { ru: 'Приложения', en: 'Apps' }, url: CONTACTS.appsUrl },
];

/** Резолвер ссылок футера: учитывает локализованные слаги (услуги) и внешние URL. */
export function footerHref(lang: Lang, link: FooterLink): string {
  if (link.url) return link.url;
  if (link.id === 'services') return servicesPath(lang);
  return localePath(lang, link.path ?? '/');
}

export const FOOTER_INFORMATION: FooterLink[] = [
  { id: 'privacy', label: { ru: 'Политика конфиденциальности', en: 'Privacy policy' }, path: '/legal/privacy-policy/' },
  { id: 'terms', label: { ru: 'Условия использования', en: 'Terms of service' }, path: '/legal/terms-of-service/' },
  { id: 'offer', label: { ru: 'Публичная оферта', en: 'Public offer' }, path: '/legal/public-offer/' },
  { id: 'guarantee', label: { ru: 'Гарантии и оплата', en: 'Guarantees and payment' }, path: '/guarantee/' },
];

/** География работы (футер, блок «География и оплата»). */
export const GEO_REGIONS = {
  label: { ru: 'География и оплата', en: 'Geography and payment' },
  value: {
    ru: 'Беларусь · Россия · Казахстан · Европа · США',
    en: 'Belarus · Russia · Kazakhstan · Europe · USA',
  },
  link: {
    ru: 'География услуг →',
    en: 'Service geography →',
  },
  path: '/locations/',
} as const;

/** Платёжные методы (текстовые бейджи в футере). */
export const PAYMENT_METHODS = ['Visa', 'Mastercard', 'Мир', 'Белкарт', 'СБП', 'ЕРИП', 'USDT'] as const;

/** Подпись в нижней строке футера. */
export const FOOTER_SIGNATURE = {
  copyright: '© {year} AVPdev.com. Все права защищены.',
  tagline: 'AVPdev · Software Development & Automation · avpdev.com',
  slogan: {
    ru: 'Автоматизация, на которую можно положиться.',
    en: 'Automation you can rely on.',
  },
} as const;
