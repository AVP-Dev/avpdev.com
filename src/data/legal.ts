/**
 * Юридические документы: резюме разделов для страницы /legal/.
 *
 * По макету страница — это 4 карточки с короткими описаниями, а полные тексты
 * лежат на отдельных страницах /legal/<slug>/ (и на /guarantee/, /payment/).
 */
import type { Lang } from '../lib/nav';

export interface LegalSection {
  id: string;
  eyebrow: Record<Lang, string>;
  title: Record<Lang, string>;
  /** Короткая подпись для мобильных вкладок. */
  short?: Record<Lang, string>;
  paragraphs: Record<Lang, string[]>;
  /** Полный документ, если он есть в коллекции `legal`. */
  slug?: string;
  /** Дополнительные ссылки (для раздела «Гарантии и оплата»). */
  links?: Array<{ path: string; label: Record<Lang, string> }>;
}

export const LEGAL_SECTIONS: LegalSection[] = [
  {
    id: 'legal-offer',
    eyebrow: { ru: '01 · Договор', en: '01 · Contract' },
    title: { ru: 'Публичная оферта', en: 'Public offer' },
    short: { ru: 'Оферта', en: 'Offer' },
    slug: 'public-offer',
    paragraphs: {
      ru: [
        'Настоящий документ определяет условия оказания услуг по разработке программного обеспечения, веб-сервисов, Telegram-ботов, интеграций и систем автоматизации между исполнителем (AVPdev) и заказчиком.',
        'Существенные условия (состав работ, сроки этапов, стоимость и критерии приёмки) фиксируются в согласованной смете или техническом задании перед стартом. Исключительные права на созданный код переходят заказчику после полной оплаты этапа.',
      ],
      en: [
        'This document defines the terms of software development services — web services, Telegram bots, integrations and automation systems — between the contractor (AVPdev) and the client.',
        'Material terms (scope, stage deadlines, price and acceptance criteria) are fixed in an agreed estimate or specification before the start. Exclusive rights to the delivered code transfer to the client after the stage is paid in full.',
      ],
    },
  },
  {
    id: 'legal-privacy',
    eyebrow: { ru: '02 · Данные', en: '02 · Data' },
    title: { ru: 'Политика конфиденциальности', en: 'Privacy policy' },
    short: { ru: 'Конфиденциальность', en: 'Privacy' },
    slug: 'privacy-policy',
    paragraphs: {
      ru: [
        'Персональные и контактные данные, переданные через бриф, форму обратной связи или мессенджеры (имя, email, телефон, ник в Telegram, описание задачи), используются исключительно для подготовки оценки и связи с заказчиком.',
        'Данные не передаются третьим лицам и не используются для рассылок. По запросу на contact@avpdev.com любая переданная информация удаляется в течение 24 часов.',
      ],
      en: [
        'Personal and contact data submitted through the brief, the contact form or messengers (name, email, phone, Telegram handle, task description) is used solely to prepare an estimate and stay in touch with the client.',
        'The data is not shared with third parties and is not used for marketing. On request to contact@avpdev.com any submitted information is deleted within 24 hours.',
      ],
    },
  },
  {
    id: 'legal-terms',
    eyebrow: { ru: '03 · Правила', en: '03 · Rules' },
    title: { ru: 'Условия использования', en: 'Terms of use' },
    short: { ru: 'Условия', en: 'Terms' },
    slug: 'terms-of-service',
    paragraphs: {
      ru: [
        'Все материалы, кейсы, статьи и технические заметки на сайте avpdev.com носят информационный характер. Ориентировочные сроки и бюджет на страницах услуг служат базовым ориентиром и уточняются после анализа вашей задачи.',
      ],
      en: [
        'All materials, case studies, articles and technical notes on avpdev.com are informational. Indicative timelines and budgets on service pages are a baseline and are refined after your task is analysed.',
      ],
    },
  },
  {
    id: 'legal-guarantee',
    eyebrow: { ru: '04 · Оплата и гарантии', en: '04 · Payment and guarantees' },
    title: { ru: 'Гарантии и оплата', en: 'Guarantees and payment' },
    paragraphs: {
      ru: [
        'Оплата производится по схеме 50/50 для небольших проектов или поэтапно по завершённым спринтам. Доступны переводы Visa, Mastercard, Мир, Белкарт, СБП, ЕРИП, безналичный расчёт для юрлиц и USDT.',
        'После приёмки каждого проекта действует 30 календарных дней бесплатной гарантийной поддержки: устранение ошибок в согласованном функционале выполняется в приоритетном порядке.',
      ],
      en: [
        'Small projects are paid 50/50; larger ones are paid stage by stage after each completed sprint. Accepted: Visa, Mastercard, Mir, Belkart, SBP, ERIP, bank transfer for legal entities and USDT.',
        'Every delivered project includes 30 calendar days of free warranty support: bugs in the agreed scope are fixed as a priority.',
      ],
    },
    links: [
      { path: '/guarantee/', label: { ru: 'Гарантии', en: 'Guarantees' } },
      { path: '/payment/', label: { ru: 'Способы оплаты', en: 'Payment methods' } },
    ],
  },
];
