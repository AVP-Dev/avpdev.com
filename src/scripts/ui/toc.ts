/**
 * Дизайн-система: оглавление (статьи блога, юридические документы).
 *
 * Контракт (см. ui/Toc.astro):
 *  - корень:        [data-toc]
 *  - ссылка:        [data-toc-link="<sectionId>"]
 *  - подпись (mobile): [data-toc-current]
 *  - прогресс:      [data-toc-progress-fill], [data-toc-progress-label]
 *  - контент:       [data-reading-content] (иначе первый .ds-prose)
 *
 * Desktop: sticky-сайдбар, активный пункт и прогресс чтения по позиции.
 * Mobile:  sticky-плашка с текущим разделом, раскрывает быстрый переход,
 *          снизу — полоса прогресса с процентом.
 *
 * Якоря обрабатываются вручную: на мобильных клик закрывает <details>,
 * из-за чего контент поднимается и нативный скролл «перелетает» цель.
 * Поэтому сначала закрываем список, ждём пересчёт layout и только потом
 * скроллим с учётом высоты шапки и закреплённой плашки.
 */

const HEADER_FALLBACK = 64;

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getHeaderHeight(): number {
  const header = document.querySelector<HTMLElement>('.site-header');
  return header ? header.getBoundingClientRect().height : HEADER_FALLBACK;
}

function isVisible(element: Element | null): element is HTMLElement {
  if (!element) return false;
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && getComputedStyle(element).visibility !== 'hidden';
}

/** Отступ сверху: шапка + закреплённая мобильная плашка оглавления. */
function anchorOffset(root: HTMLElement): number {
  let offset = getHeaderHeight() + 12;
  const mobile = root.querySelector<HTMLElement>('.ds-toc__mobile');
  if (isVisible(mobile)) offset += mobile.getBoundingClientRect().height;
  return offset;
}

function setActive(root: HTMLElement, id: string): void {
  root.querySelectorAll<HTMLAnchorElement>('[data-toc-link]').forEach((link) => {
    if (link.dataset.tocLink === id) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  const current = root.querySelector<HTMLElement>('[data-toc-current]');
  const link = root.querySelector<HTMLElement>(`[data-toc-link="${CSS.escape(id)}"]`);
  if (current && link) {
    const label = link.querySelector<HTMLElement>('.ds-toc__label') ?? link;
    current.textContent = label.textContent?.trim() ?? '';
  }
}

function scrollToSection(root: HTMLElement, id: string, behavior: ScrollBehavior): void {
  const target = document.getElementById(id);
  if (!target) return;

  const top = window.scrollY + target.getBoundingClientRect().top - anchorOffset(root);
  window.scrollTo({ top: Math.max(0, top), behavior });

  if (window.location.hash !== `#${id}`) {
    history.pushState(null, '', `#${id}`);
  }
  setActive(root, id);

  // Фокус — для клавиатуры и скринридеров, без прыжка страницы.
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
}

/** Закрыть открытые списки, дать layout пересчитаться, затем прокрутить. */
function jumpTo(root: HTMLElement, id: string, behavior: ScrollBehavior): void {
  root.querySelectorAll<HTMLDetailsElement>('details[open]').forEach((details) => {
    details.open = false;
  });

  requestAnimationFrame(() => {
    requestAnimationFrame(() => scrollToSection(root, id, behavior));
  });
}

let progressTicking = false;

/**
 * Активный раздел = последний заголовок, который дошёл до линии чтения
 * (шапка + закреплённая плашка). Допуск 56px — чтобы только что выбранный
 * раздел, остановившийся чуть ниже линии, уже считался активным.
 */
function updateActive(root: HTMLElement): void {
  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'));
  const sections = links
    .map((link) => document.getElementById(link.dataset.tocLink ?? ''))
    .filter((section): section is HTMLElement => section !== null);

  if (!sections.length) return;

  const line = anchorOffset(root) + 56;
  let current = sections[0];

  for (const section of sections) {
    if (section.getBoundingClientRect().top <= line) {
      current = section;
    } else {
      break;
    }
  }

  setActive(root, current.id);
}

function updateProgress(): void {
  progressTicking = false;
  const root = document.querySelector<HTMLElement>('[data-toc]');
  if (!root) return;

  updateActive(root);

  const content =
    document.querySelector<HTMLElement>('[data-reading-content]') ??
    document.querySelector<HTMLElement>('.ds-prose');
  const blocks = root.querySelectorAll<HTMLElement>('[data-toc-progress]');
  const fills = root.querySelectorAll<HTMLElement>('[data-toc-progress-fill]');
  const labels = root.querySelectorAll<HTMLElement>('[data-toc-progress-label]');

  if (!content || content.getBoundingClientRect().height < 200) {
    root.dataset.hasProgress = 'false';
    blocks.forEach((block) => (block.hidden = true));
    return;
  }

  root.dataset.hasProgress = 'true';
  blocks.forEach((block) => (block.hidden = false));

  const rect = content.getBoundingClientRect();
  const contentTop = window.scrollY + rect.top;
  const read = window.scrollY + getHeaderHeight() + 16 - contentTop;
  const ratio = Math.min(1, Math.max(0, read / Math.max(1, rect.height)));
  const percent = Math.round(ratio * 100);

  fills.forEach((fill) => (fill.style.width = `${percent}%`));
  labels.forEach((label) => (label.textContent = `${percent}%`));
  root.querySelectorAll<HTMLElement>('[role="progressbar"]').forEach((bar) => {
    bar.setAttribute('aria-valuenow', String(percent));
  });
}

function requestProgress(): void {
  if (progressTicking) return;
  progressTicking = true;
  requestAnimationFrame(updateProgress);
}

function initToc(): void {
  const root = document.querySelector<HTMLElement>('[data-toc]');
  if (!root) return;

  // Активный пункт по умолчанию — первый раздел.
  const initial = root.querySelector<HTMLAnchorElement>('[data-toc-link][aria-current="true"]');
  if (initial?.dataset.tocLink) setActive(root, initial.dataset.tocLink);

  updateActive(root);

  // Прямая ссылка с якорем: поправляем позицию с учётом sticky-плашки.
  if (window.location.hash.length > 1) {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (root.querySelector(`[data-toc-link="${CSS.escape(id)}"]`)) {
      requestAnimationFrame(() => requestAnimationFrame(() => scrollToSection(root, id, 'auto')));
    }
  }

  updateProgress();
}

document.addEventListener('click', (event) => {
  const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('[data-toc-link]');
  if (!link) return;

  const root = link.closest<HTMLElement>('[data-toc]');
  const id = link.dataset.tocLink;
  if (!root || !id) return;

  // Перехватываем нативный переход: иначе на мобильных он считается по
  // позиции открытого списка, а после закрытия <details> уезжает вниз.
  event.preventDefault();
  jumpTo(root, id, prefersReducedMotion() ? 'auto' : 'smooth');

  // На мобильных после выбора пункта возвращаемся к тексту.
  const details = link.closest('details');
  if (details) details.open = false;
});

window.addEventListener('scroll', requestProgress, { passive: true });
window.addEventListener('resize', requestProgress);

initToc();
document.addEventListener('astro:page-load', initToc);

export {};
