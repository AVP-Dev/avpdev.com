/**
 * Дизайн-система: оглавление (статьи блога, юридические документы).
 *
 * Контракт (см. ui/Toc.astro):
 *  - корень:        [data-toc]
 *  - ссылка:        [data-toc-link="<sectionId>"]
 *  - подпись (mobile): [data-toc-current]
 *  - секции:        элементы с id, совпадающим со значением data-toc-link
 *
 * Desktop: sticky-сайдбар, активный пункт обновляется по позиции чтения.
 * Mobile:  плашка с текущим разделом, раскрывает быстрый переход.
 */

const HEADER_OFFSET = 96;

let observer: IntersectionObserver | null = null;

function setActive(root: HTMLElement, id: string): void {
  root.querySelectorAll<HTMLAnchorElement>('[data-toc-link]').forEach((link) => {
    const isActive = link.dataset.tocLink === id;
    if (isActive) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  const current = root.querySelector<HTMLElement>('[data-toc-current]');
  const label = root.querySelector<HTMLElement>(`[data-toc-link="${id}"] .ds-toc__label`);
  if (current && label) {
    current.textContent = label.textContent?.trim() ?? '';
  }
}

function initToc(): void {
  const root = document.querySelector<HTMLElement>('[data-toc]');
  if (!root) {
    observer?.disconnect();
    observer = null;
    return;
  }

  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'));
  const sections = links
    .map((link) => document.getElementById(link.dataset.tocLink ?? ''))
    .filter((section): section is HTMLElement => section !== null);

  observer?.disconnect();

  if (!sections.length) return;

  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

      if (visible.length > 0) {
        setActive(root, visible[0].target.id);
      }
    },
    {
      rootMargin: `-${HEADER_OFFSET}px 0px -65% 0px`,
      threshold: [0, 0.25, 1],
    },
  );

  sections.forEach((section) => observer?.observe(section));

  const deepLink = root.querySelector<HTMLAnchorElement>('[data-toc-link][aria-current="true"]');
  if (deepLink?.dataset.tocLink) {
    setActive(root, deepLink.dataset.tocLink);
  }
}

// Клик по пункту оглавления — мгновенная подсветка, до срабатывания observer.
document.addEventListener('click', (event) => {
  const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('[data-toc-link]');
  if (!link) return;
  const root = link.closest<HTMLElement>('[data-toc]');
  const id = link.dataset.tocLink;
  if (root && id) setActive(root, id);
  root?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach((details) => {
    details.open = false;
  });
});

initToc();
document.addEventListener('astro:page-load', initToc);

export {};
