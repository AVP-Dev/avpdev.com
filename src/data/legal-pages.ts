/**
 * Визуальный слой юридических страниц «Гарантии» и «Оплата» (макеты
 * stitch_website_redesign_audit 2). Тексты — RU/EN, факты дублируют
 * trust-pages.ts и lib/nav.ts, но поданы карточками как в макете.
 */
import type { IconName } from '../components/ui/Icon.astro';
import type { Lang } from './services';

export interface KeyItem {
  icon: IconName;
  title: Record<Lang, string>;
  text: Record<Lang, string>;
}

export interface StepItem {
  eyebrow: Record<Lang, string>;
  title: Record<Lang, string>;
  text: Record<Lang, string>;
}

export const GUARANTEE_PAGE = {
  badge: {
    ru: 'Договор · Поэтапная оплата · 100% прав',
    en: 'Contract · Milestone payments · 100% ownership',
  },
  titleLead: {
    ru: 'Прозрачные условия, фиксация сметы и',
    en: 'Transparent terms, fixed estimates and',
  },
  titleAccent: {
    ru: 'гарантия на код',
    en: 'a warranty on code',
  },
  lead: {
    ru: 'Работаем по договору или оферте с поэтапной приёмкой. Вы платите за готовые этапы и получаете все доступы и исходный код сразу после запуска.',
    en: 'We work under a contract or a public offer with stage-by-stage acceptance. You pay for finished stages and get all credentials and source code right after launch.',
  },
  keysLabel: {
    ru: 'Ключевые гарантии',
    en: 'Key guarantees',
  },
  keys: [
    {
      icon: 'shield',
      title: { ru: 'От 30 дней поддержки', en: '30+ days of support' },
      text: {
        ru: 'Бесплатно устраняем баги и регрессии после релиза — срок зависит от масштаба проекта.',
        en: 'We fix bugs and regressions after release free of charge — the period depends on the project size.',
      },
    },
    {
      icon: 'code',
      title: { ru: '100% прав на код', en: '100% rights to the code' },
      text: {
        ru: 'Репозиторий, база данных и инфраструктура принадлежат вам.',
        en: 'The repository, database and infrastructure belong to you.',
      },
    },
    {
      icon: 'credit-card',
      title: { ru: '50/50 или спринты', en: '50/50 or sprints' },
      text: {
        ru: 'Фиксируем стоимость и этапы в смете до старта работ.',
        en: 'We fix the price and stages in the estimate before work starts.',
      },
    },
  ] as KeyItem[],
  warrantyTitle: {
    ru: 'Границы гарантии',
    en: 'What the warranty covers',
  },
  warrantyLead: {
    ru: 'Чёткое разделение между гарантийным обслуживанием и развитием продукта.',
    en: 'A clear line between warranty service and product development.',
  },
  includedTitle: { ru: 'Входит в гарантию', en: 'Covered by the warranty' },
  excludedTitle: { ru: 'Оценивается как новый этап', en: 'Quoted as a new stage' },
  included: {
    ru: [
      'Исправление любых ошибок логики и расчётов по согласованному ТЗ.',
      'Устранение сбоев вёрстки, адаптивности и интеграций с API.',
      'Консультации вашей команды по администрированию и деплою.',
    ],
    en: [
      'Fixing any logic or calculation bugs within the agreed specification.',
      'Resolving layout, responsiveness and API integration failures.',
      'Consulting your team on administration and deployment.',
    ],
  },
  excluded: {
    ru: [
      'Разработка новых разделов, ролей пользователей и интеграций сверх сметы.',
      'Изменение бизнес-логики после самостоятельных правок в коде третьими лицами.',
      'Долгосрочное SLA-сопровождение и регулярный мониторинг после гарантийного срока.',
    ],
    en: [
      'New sections, user roles and integrations beyond the agreed scope.',
      'Business-logic changes after third parties edited the code themselves.',
      'Long-term SLA support and regular monitoring after the warranty period.',
    ],
  },
};

export const PAYMENT_PAGE = {
  badge: {
    ru: 'Карты · СБП · ЕРИП · Крипта',
    en: 'Cards · SBP · ERIP · Crypto',
  },
  titleLead: {
    ru: 'Как устроена',
    en: 'How payment',
  },
  titleAccent: {
    ru: 'оплата',
    en: 'works',
  },
  lead: {
    ru: 'Понятный порядок расчётов без скрытых доплат и внезапных счетов. Схема фиксируется в договоре или оферте до старта.',
    en: 'A clear payment process with no hidden fees or surprise invoices. The schedule is fixed in the contract or offer before the start.',
  },
  stepsTitle: {
    ru: 'Этапы расчётов',
    en: 'Payment stages',
  },
  stepsLead: {
    ru: 'Понятный порядок расчётов без скрытых доплат и внезапных счетов.',
    en: 'A clear payment process with no hidden fees or surprise invoices.',
  },
  steps: [
    {
      eyebrow: { ru: '01 · Оценка', en: '01 · Estimate' },
      title: { ru: 'Фиксация сметы', en: 'Fixed estimate' },
      text: {
        ru: 'Согласуем состав работ, архитектуру, сроки и итоговую стоимость до начала разработки.',
        en: 'We agree on scope, architecture, timeline and final price before development starts.',
      },
    },
    {
      eyebrow: { ru: '02 · Старт', en: '02 · Start' },
      title: { ru: 'Предоплата 50%', en: '50% upfront' },
      text: {
        ru: 'Для небольших задач — 50% перед стартом. Для крупных систем — оплата по недельным спринтам.',
        en: 'Small tasks — 50% before the start. Large systems — payment per weekly sprint.',
      },
    },
    {
      eyebrow: { ru: '03 · Демо', en: '03 · Demo' },
      title: { ru: 'Приёмка на стенде', en: 'Acceptance on staging' },
      text: {
        ru: 'Разворачиваем рабочую версию на тестовом сервере. Вы проверяете каждый сценарий вживую.',
        en: 'We deploy a working version to a staging server. You test every scenario live.',
      },
    },
    {
      eyebrow: { ru: '04 · Релиз', en: '04 · Release' },
      title: { ru: 'Финал и передача', en: 'Final and handover' },
      text: {
        ru: 'После финальной оплаты переносим продукт на ваш сервер и передаём права на репозиторий.',
        en: 'After the final payment we move the product to your server and transfer the repository rights.',
      },
    },
  ] as StepItem[],
  methodsLabel: { ru: 'Способы оплаты', en: 'Payment methods' },
  methodsTitle: {
    ru: 'Удобные расчёты для физлиц и компаний',
    en: 'Convenient payments for individuals and companies',
  },
  methodsText: {
    ru: 'Принимаем оплату по безналичному расчёту (договор, счёт и акт выполненных работ), банковскими картами и в криптовалюте.',
    en: 'We accept bank transfers (contract, invoice and acceptance act), cards and cryptocurrency.',
  },
  methods: ['Visa', 'Mastercard', 'Мир', 'Белкарт', 'СБП', 'ЕРИП', 'USDT', 'Расчётный счёт'],
  methodsEn: ['Visa', 'Mastercard', 'Mir', 'Belkart', 'SBP', 'ERIP', 'USDT', 'Bank transfer'],
  geoLabel: { ru: 'География и документы', en: 'Geography and documents' },
  geoTitle: { ru: 'Работа с международными клиентами', en: 'Working with international clients' },
  geoText: {
    ru: 'Успешно запускаем проекты для заказчиков из Беларуси, России, Казахстана, стран Европы и США. Коммуникация на русском или английском в часовом поясе UTC+3.',
    en: 'We deliver projects for clients in Belarus, Russia, Kazakhstan, Europe and the USA. Communication in Russian or English, timezone UTC+3.',
  },
  regions: {
    ru: ['Беларусь', 'Россия', 'Казахстан', 'Европа', 'США'],
    en: ['Belarus', 'Russia', 'Kazakhstan', 'Europe', 'USA'],
  },
  currencies: {
    ru: 'Валюты: RUB, BYN, USD, EUR.',
    en: 'Currencies: RUB, BYN, USD, EUR.',
  },
};
