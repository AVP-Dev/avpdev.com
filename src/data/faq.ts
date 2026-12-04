/**
 * FAQ: единый источник вопросов и ответов (RU/EN) с категориями.
 *
 * Категории используются фильтрами-чипами на странице /faq.
 * Вопросы по конкретным услугам живут в src/data/services.ts.
 */
import type { Lang } from '../lib/nav';

export type FaqCategory = 'process' | 'payment' | 'tech';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: Record<Lang, string>;
  answer: Record<Lang, string>;
}

export const FAQ_CATEGORIES: Array<{ value: FaqCategory; label: Record<Lang, string> }> = [
  { value: 'process', label: { ru: 'Сроки и этапы', en: 'Timelines and stages' } },
  { value: 'payment', label: { ru: 'Оплата и договор', en: 'Payment and contract' } },
  { value: 'tech', label: { ru: 'Технологии', en: 'Technology' } },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'timeline',
    category: 'process',
    question: {
      ru: 'Сколько времени занимает запуск проекта от заявки до релиза?',
      en: 'How long does it take from request to launch?',
    },
    answer: {
      ru: 'Экспресс-лендинг — 24–48 часов. Telegram-боты и парсеры — 1–3 дня. Корпоративный сайт — 5–7 дней. MVP сервиса, Telegram Mini App или RAG-ассистент — 10–14 дней. Крупные ERP/CRM-системы делятся на спринты по 1–2 недели с демонстрацией результата после каждого этапа. Точные сроки фиксируются в смете до старта.',
      en: 'Express landing page: 24–48 hours. Telegram bots and scrapers: 1–3 days. Corporate website: 5–7 days. Product MVP, Telegram Mini App or RAG assistant: 10–14 days. Large ERP/CRM systems are split into 1–2 week sprints with a demo after each stage. The exact timeline is fixed in the estimate before we start.',
    },
  },
  {
    id: 'brief',
    category: 'process',
    question: {
      ru: 'Нужно ли готовить подробное ТЗ и макеты?',
      en: 'Do I need a detailed specification and mockups?',
    },
    answer: {
      ru: 'Нет. Достаточно описать задачу своими словами в брифе — архитектуру, пользовательские сценарии и интерфейс спроектирую сам, согласуем прототип и только потом перейдём к разработке. Оценка сроков и бюджета — в течение 24 часов.',
      en: 'No. Describe the task in your own words in the brief — I will design the architecture, user flows and interface, we agree on a prototype and only then start development. Timeline and budget estimate within 24 hours.',
    },
  },
  {
    id: 'after-launch',
    category: 'process',
    question: {
      ru: 'Что происходит после запуска проекта?',
      en: 'What happens after the project launch?',
    },
    answer: {
      ru: 'Передаю исходный код, доступы к репозиторию и документацию по развёртыванию. На весь разработанный функционал действует гарантия на исправление багов, далее — поддержка по SLA или доработки по мере роста продукта.',
      en: 'You receive the source code, repository access and deployment documentation. Every delivered feature is covered by a bug-fix warranty; afterwards you can pick up SLA support or order further development as the product grows.',
    },
  },
  {
    id: 'international',
    category: 'process',
    question: {
      ru: 'Работаете ли вы с международными клиентами?',
      en: 'Do you work with international clients?',
    },
    answer: {
      ru: 'Да — с компаниями из Беларуси, России, Казахстана, Европы и США. Коммуникация асинхронная, с регулярными синхронизациями по прогрессу; часовой пояс — UTC+3.',
      en: 'Yes — with companies in Belarus, Russia, Kazakhstan, Europe and the USA. Communication is async-first with regular progress syncs; timezone UTC+3.',
    },
  },
  {
    id: 'price',
    category: 'payment',
    question: {
      ru: 'Сколько это стоит и какие способы оплаты доступны?',
      en: 'How much does it cost and which payment methods do you accept?',
    },
    answer: {
      ru: 'Экспресс-боты от $150, быстрые лендинги от $350–400, сайты от $600, MVP продуктов от $1 500, AI-интеграции от $600. Для небольших задач — предоплата 50% и 50% после приёмки, для крупных проектов — поэтапная оплата по спринтам. Принимаю Visa, Mastercard, Мир, Белкарт, СБП, ЕРИП, расчётный счёт и USDT.',
      en: 'Express bots from $150, fast landing pages from $350–400, websites from $600, product MVPs from $1 500, AI integrations from $600. Small scopes use 50% upfront and 50% on acceptance; larger projects are paid per sprint. Accepted: Visa, Mastercard, Mir, Belkart, SBP, ERIP, bank transfer and USDT.',
    },
  },
  {
    id: 'ownership',
    category: 'payment',
    question: {
      ru: 'Кому принадлежат исходный код и инфраструктура после запуска?',
      en: 'Who owns the source code and infrastructure after launch?',
    },
    answer: {
      ru: 'Все права на исходный код, дизайн, базы данных и репозитории переходят заказчику в полном объёме. Серверы и домены регистрируются на ваши аккаунты, код передаётся с чистым Git-репозиторием, Docker-конфигами и документацией для развёртывания.',
      en: 'All rights to the source code, design, databases and repositories transfer fully to the client. Servers and domains are registered to your accounts; the code is handed over as a clean Git repository with Docker configs and deployment documentation.',
    },
  },
  {
    id: 'warranty',
    category: 'payment',
    question: {
      ru: 'Есть ли гарантия и сопровождение после сдачи проекта?',
      en: 'Is there a warranty and support after delivery?',
    },
    answer: {
      ru: 'На разработанный функционал действует гарантия: выявленные баги исправляются приоритетно. Дальше доступны два формата — поддержка по SLA или отдельные доработки по мере роста продукта.',
      en: 'Delivered features come with a warranty: reported bugs are fixed as a priority. After that you can choose SLA support or order separate improvements as the product grows.',
    },
  },
  {
    id: 'ai-integrations',
    category: 'tech',
    question: {
      ru: 'Можно ли подключить AI к нашим документам, 1С и CRM?',
      en: 'Can AI be connected to our documents, 1C and CRM?',
    },
    answer: {
      ru: 'Да. Внедряю RAG-поиск по регламентам, PDF, Notion и базам знаний, а также связываю модели с amoCRM, Bitrix24, 1С и внешними API. При необходимости система разворачивается на вашем закрытом сервере — без передачи данных во внешние облака.',
      en: 'Yes. I build RAG search over policies, PDFs, Notion and knowledge bases, and connect models to amoCRM, Bitrix24, 1C and external APIs. If needed, the system runs on your private server without sending data to external clouds.',
    },
  },
  {
    id: 'stack-hosting',
    category: 'tech',
    question: {
      ru: 'Какой стек используется и где будет размещён проект?',
      en: 'Which stack do you use and where will the project be hosted?',
    },
    answer: {
      ru: 'Веб — Astro и Next.js, бэкенд — Node.js/TypeScript или Go, базы — PostgreSQL, для AI — Python и локальные модели. Размещение: ваш VPS или облако (Coolify, Docker), CI/CD настраиваю при передаче проекта.',
      en: 'Web: Astro and Next.js; backend: Node.js/TypeScript or Go; databases: PostgreSQL; AI: Python and local models. Hosting: your VPS or cloud (Coolify, Docker); CI/CD is configured as part of the handover.',
    },
  },
];

/** Вопросы для фильтра и schema.org по выбранным категориям. */
export function faqForLang(lang: Lang) {
  return FAQ_ITEMS.map((item) => ({
    id: item.id,
    category: item.category,
    question: item.question[lang],
    answer: item.answer[lang],
  }));
}
