/** Стабильный слаг тега для фильтров: «AI и агенты» → «ai-и-агенты». */
export function tagSlug(tag: string): string {
  return tag
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}
