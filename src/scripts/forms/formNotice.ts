/**
 * Плашка-предупреждение внутри формы (см. components/ui/FormNotice.astro).
 *
 * Единая точка вместо `window.alert()`: браузерное окно «avpdev.com says…»
 * не объясняет причину, не подсказывает действие и легко теряется на фоне.
 *
 * Разметку рендерит сервер, здесь только показ/скрытие и кнопка «Обновить
 * страницу» (делегирование — работает для любой формы на странице).
 */

function findNotice(root: ParentNode, kind: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-form-notice="${kind}"]`);
}

export function showFormNotice(form: HTMLFormElement, kind = 'turnstile'): void {
  const notice = findNotice(form, kind);
  if (!notice) return;
  notice.hidden = false;
  // Фокус — чтобы скринридер прочитал текст, а клавиатура попала на кнопку.
  notice.focus({ preventScroll: true });
  notice.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

export function hideFormNotice(form: HTMLFormElement, kind = 'turnstile'): void {
  const notice = findNotice(form, kind);
  if (notice) notice.hidden = true;
}

// Кнопка перезагрузки: без обработчиков на каждой форме.
document.addEventListener('click', (event) => {
  const trigger = (event.target as HTMLElement | null)?.closest('[data-notice-reload]');
  if (!trigger) return;
  event.preventDefault();
  window.location.reload();
});
