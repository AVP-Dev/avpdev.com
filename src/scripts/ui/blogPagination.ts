/**
 * Пагинация списка статей в блоге.
 *
 * Работает поверх клиентских фильтров: элементы, отфильтрованные чипами
 * (`data-filtered-out`), исключаются из подсчёта страниц. Избранная статья
 * находится вне списка и всегда остаётся сверху — пагинируется только он.
 */
const PAGE_SIZE = 8;

function initPagination(): void {
  const root = document.querySelector<HTMLElement>('[data-blog-pagination]');
  const list = document.querySelector<HTMLElement>('[data-blog-list]');
  if (!root || !list) return;

  const items = Array.from(list.querySelectorAll<HTMLElement>('[data-blog-item]'));
  if (items.length === 0) return;

  const pagesHost = root.querySelector<HTMLElement>('[data-blog-pages]');
  const status = root.querySelector<HTMLElement>('[data-blog-status]');
  const prev = root.querySelector<HTMLButtonElement>('[data-blog-prev]');
  const next = root.querySelector<HTMLButtonElement>('[data-blog-next]');
  const pattern = root.dataset.statusPattern ?? 'Page {page} of {total}';
  const state = { page: 1 };

  const filtered = () => items.filter((item) => item.dataset.filteredOut !== 'true');

  const render = (): void => {
    const visible = filtered();
    const total = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
    state.page = Math.min(Math.max(1, state.page), total);
    const start = (state.page - 1) * PAGE_SIZE;
    const pageItems = new Set(visible.slice(start, start + PAGE_SIZE));

    items.forEach((item) => {
      const isFilteredOut = item.dataset.filteredOut === 'true';
      item.hidden = isFilteredOut || !pageItems.has(item);
    });

    root.hidden = visible.length <= PAGE_SIZE;

    if (pagesHost) {
      pagesHost.innerHTML = '';
      for (let page = 1; page <= total; page += 1) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'blog-pagination__page';
        button.textContent = String(page);
        button.dataset.page = String(page);
        if (page === state.page) {
          button.setAttribute('aria-current', 'page');
        }
        pagesHost.appendChild(button);
      }
    }

    if (status) {
      status.textContent = pattern
        .replace('{page}', String(state.page))
        .replace('{total}', String(total));
    }

    if (prev) prev.disabled = state.page <= 1;
    if (next) next.disabled = state.page >= total;
  };

  root.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    if (target.closest('[data-blog-prev]')) {
      state.page -= 1;
      render();
      list.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (target.closest('[data-blog-next]')) {
      state.page += 1;
      render();
      list.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const pageButton = target.closest<HTMLButtonElement>('[data-page]');
    if (pageButton?.dataset.page) {
      state.page = Number(pageButton.dataset.page);
      render();
      list.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  document.addEventListener('chips:change', () => {
    state.page = 1;
    render();
  });

  render();
}

initPagination();
document.addEventListener('astro:page-load', initPagination);

export {};
