/**
 * «Обо мне»: данные страницы — год старта, принципы работы и технологический стек.
 *
 * Метрики (стаж, число проектов) вычисляются из этих данных и коллекции
 * `projects`, а не задаются вручную — цифры на сайте остаются правдивыми.
 */
import type { Lang } from '../lib/nav';

/** Инженерный путь начинается с 2007 года (см. about_p2 в i18n). */
export const ENGINEERING_START_YEAR = 2007;

export interface AboutPrinciple {
  label: Record<Lang, string>;
  title: Record<Lang, string>;
  description: Record<Lang, string>;
}

export const ABOUT_PRINCIPLES: AboutPrinciple[] = [
  {
    label: { ru: 'Архитектура', en: 'Architecture' },
    title: { ru: 'Не усложнять без причины', en: 'No complexity without a reason' },
    description: {
      ru: 'Выбираю проверенный стек под реальную нагрузку. Монолит, когда нужен быстрый старт, и отдельные сервисы там, где это действительно оправдано.',
      en: 'I pick a proven stack for the actual load: a monolith when speed matters, separate services only where they are truly justified.',
    },
  },
  {
    label: { ru: 'Прозрачность', en: 'Transparency' },
    title: { ru: 'Прямой контакт без посредников', en: 'Direct contact, no middlemen' },
    description: {
      ru: 'Вы общаетесь напрямую с инженером, который пишет код. Никаких потерянных деталей через аккаунт-менеджеров и долгих цепочек согласований.',
      en: 'You talk directly to the engineer who writes the code — no details lost through account managers and long approval chains.',
    },
  },
  {
    label: { ru: 'Владение', en: 'Ownership' },
    title: { ru: 'Чистый код и документация', en: 'Clean code and documentation' },
    description: {
      ru: 'Передаю готовый Git-репозиторий, Docker-конфиги и инструкции развёртывания — систему легко передавать и развивать дальше.',
      en: 'You get a ready Git repository, Docker configs and deployment instructions — the system is easy to hand over and grow.',
    },
  },
];

export interface AboutStackGroup {
  label: Record<Lang, string>;
  items: string[];
}

export const ABOUT_STACK: AboutStackGroup[] = [
  {
    label: { ru: 'Бэкенд и данные', en: 'Backend and data' },
    items: ['Go', 'Python (FastAPI)', 'Node.js / Bun', 'PostgreSQL', 'Redis', 'ClickHouse'],
  },
  {
    label: { ru: 'AI и автоматизация', en: 'AI and automation' },
    items: ['OpenAI / Claude', 'RAG (pgvector, Qdrant)', 'AI agents, tool calling', 'ONNX Runtime', 'Telegram API'],
  },
  {
    label: { ru: 'Фронтенд', en: 'Frontend' },
    items: ['TypeScript', 'React / Next.js', 'Astro', 'Tailwind CSS', 'Telegram Mini Apps'],
  },
  {
    label: { ru: 'Инфраструктура', en: 'Infrastructure' },
    items: ['Docker', 'Coolify / Dokploy', 'CI/CD', 'Linux / Nginx', 'Prometheus & Grafana'],
  },
];
