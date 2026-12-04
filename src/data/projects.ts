/**
 * Каталог проектов: кураторская подборка собственных продуктов и группы фильтров.
 *
 * Классификация — единственное место, где решается, что считается «своим
 * продуктом» и к какой группе фильтра относится категория кейса.
 * Сами кейсы берутся из коллекции `projects`.
 */
import type { Lang } from '../lib/nav';

/** Собственные продукты и open-source (порядок карточек фиксирован). */
export const OWN_PRODUCT_SLUGS = ['project-pravia', 'project-nyx-vox', 'project-pair-mailbox'] as const;

export interface ProjectFilterGroup {
  value: string;
  label: Record<Lang, string>;
  /** Категории коллекции `projects`, попадающие в группу. */
  categories: string[];
}

export const PROJECT_FILTER_GROUPS: ProjectFilterGroup[] = [
  { value: 'ai', label: { ru: 'AI и ML', en: 'AI & ML' }, categories: ['ai'] },
  { value: 'erp', label: { ru: 'ERP и SaaS', en: 'ERP & SaaS' }, categories: ['crm-erp', 'app'] },
  { value: 'web', label: { ru: 'Веб и B2B', en: 'Web & B2B' }, categories: ['web-site', 'tg-mini-app'] },
];

/** Группы фильтра, к которым относится категория кейса. */
export function filterTagsForCategory(category: string): string[] {
  return PROJECT_FILTER_GROUPS.filter((group) => group.categories.includes(category)).map((group) => group.value);
}

/**
 * Короткое имя для карточек и хлебных крошек: SEO-заголовок кейса содержит
 * длинное пояснение («NYX System — Мультитенантная платформа…»). Берём часть
 * до тире и убираем префикс «Кейс:». Данные в i18n не меняются.
 */
export function shortTitle(title: string): string {
  const withoutPrefix = title.replace(/^(Кейс|Case Study|Case|Проект|Project)\s*:\s*/i, '');
  const dashIndex = withoutPrefix.search(/\s[—–]\s/);
  const short = dashIndex > 0 ? withoutPrefix.slice(0, dashIndex).trim() : withoutPrefix.trim();
  return short.length >= 3 ? short : title;
}

/** Стек для моно-метки карточки: первые три технологии. */
export function stackLabel(stack: string[] | undefined, limit = 3): string {
  return (stack ?? []).slice(0, limit).join(' • ');
}
