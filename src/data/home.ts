/**
 * Контент главной страницы (дизайн-система).
 *
 * Здесь только данные, которые не приходят из CMS-коллекций: карточки
 * направлений, подборка проектов, инженерные принципы. Тексты интерфейса
 * (заголовки секций, CTA, формы) живут в src/i18n/ui.ts.
 */
import type { IconName } from '../components/ui/Icon.astro';
import type { Lang } from '../lib/nav';

export interface HomeServiceCard {
  id: string;
  icon: IconName;
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  /** Срок и стартовая цена (моно-метка). */
  meta: Record<Lang, string>;
  action: Record<Lang, string>;
  /** Маршрут услуги (без локали). */
  path: Record<Lang, string>;
}

export const HOME_SERVICE_CARDS: HomeServiceCard[] = [
  {
    id: 'ai',
    icon: 'brain',
    title: { ru: 'AI-интеграция и RAG', en: 'AI integration and RAG' },
    description: {
      ru: 'Ассистенты в Telegram и на сайте, поиск по корпоративным базам знаний и автоматизация обработки заявок.',
      en: 'Assistants in Telegram and on the website, enterprise knowledge search and automated request handling.',
    },
    meta: { ru: '7–14 дней • от $600', en: '7–14 days • from $600' },
    action: { ru: 'Обсудить внедрение', en: 'Discuss AI adoption' },
    path: { ru: '/ru/uslugi/ai-integracii/', en: '/en/services/ai-integration/' },
  },
  {
    id: 'saas',
    icon: 'layers',
    title: { ru: 'SaaS, ERP и MVP', en: 'SaaS, ERP and MVP' },
    description: {
      ru: 'Запуск рабочего продукта: масштабируемая архитектура, база данных, личные кабинеты и приём платежей.',
      en: 'Shipping a working product: scalable architecture, database, user accounts and payments.',
    },
    meta: { ru: '10–14 дней • от $1500', en: '10–14 days • from $1500' },
    action: { ru: 'Оценить MVP', en: 'Estimate an MVP' },
    path: { ru: '/ru/uslugi/saas-mvp/', en: '/en/services/saas-mvp/' },
  },
  {
    id: 'bots',
    icon: 'terminal',
    title: { ru: 'Боты, парсеры и Mini Apps', en: 'Bots, scrapers and Mini Apps' },
    description: {
      ru: 'Приём заказов, синхронизация с CRM, сбор данных с площадок и веб-приложения внутри Telegram.',
      en: 'Order intake, CRM sync, data collection from marketplaces and web apps inside Telegram.',
    },
    meta: { ru: '1–5 дней • от $150', en: '1–5 days • from $150' },
    action: { ru: 'Заказать бота', en: 'Order a bot' },
    path: { ru: '/ru/uslugi/razrabotka-botov-i-parserov/', en: '/en/services/bot-and-scraper-development/' },
  },
];

export interface HomeProjectCard {
  /** Слаг коллекции `projects` (без локали). */
  slug: string;
  name: Record<Lang, string>;
  summary: Record<Lang, string>;
}

export const HOME_FEATURED_PROJECT = {
  slug: 'project-pravia',
  name: 'Pravia',
  summary: {
    ru: 'AI-поиск по документам и базе знаний компании',
    en: 'AI search across company documents and knowledge base',
  } as Record<Lang, string>,
};

export const HOME_PROJECT_CARDS: HomeProjectCard[] = [
  {
    slug: 'project-nyx-system',
    name: { ru: 'NYX System', en: 'NYX System' },
    summary: {
      ru: 'Заказы, операции и учёт выпуска продукции в одной системе.',
      en: 'Orders, shop-floor operations and production records in one system.',
    },
  },
  {
    slug: 'project-lead-hunter-agent',
    name: { ru: 'Lead Hunter AI', en: 'Lead Hunter AI' },
    summary: {
      ru: 'Мультиканальный AI-агент поиска лидов, автоматического скоринга и передачи заявок в CRM.',
      en: 'Multichannel AI agent for lead discovery, scoring and CRM handoff.',
    },
  },
  {
    slug: 'project-nyx-auto',
    name: { ru: 'Управление автосервисом', en: 'Auto service management' },
    summary: {
      ru: 'Запись клиентов, загрузка постов, заказ-наряды и учёт запчастей в одном веб-интерфейсе.',
      en: 'Appointments, bay load, work orders and parts inventory in a single web interface.',
    },
  },
];

export interface HomePrinciple {
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  /** Статья, раскрывающая принцип (без локали). */
  article: string;
}

export const HOME_PRINCIPLES: HomePrinciple[] = [
  {
    title: { ru: 'Не усложнять без причины', en: 'No complexity without a reason' },
    description: {
      ru: 'Архитектура помогает решать задачу бизнеса, а не демонстрировать количество модных технологий.',
      en: 'Architecture should solve a business problem, not showcase fashionable technologies.',
    },
    article: '/blog/architecture-art-of-not-complicating/',
  },
  {
    title: { ru: 'Автоматизировать предсказуемо', en: 'Automate predictably' },
    description: {
      ru: 'Для точных повторяемых операций обычный детерминированный код надёжнее и дешевле языковой модели.',
      en: 'For exact, repeatable operations deterministic code is more reliable and cheaper than a language model.',
    },
    article: '/blog/ai-vs-scripts/',
  },
  {
    title: { ru: 'Отвечать за систему целиком', en: 'Own the whole system' },
    description: {
      ru: 'Важны постановка задачи, устройство базы, удобство интерфейса и проверка результата, а не только код.',
      en: 'The problem statement, data model, interface quality and verification matter — not just the code.',
    },
    article: '/blog/control-ideas-not-code/',
  },
];
