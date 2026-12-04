/**
 * Дизайн-система: фильтры-чипы.
 *
 * Один обработчик на весь сайт (делегирование на document), поэтому страницы
 * не содержат собственного JS фильтрации. Контракт см. ui/ChipGroup.astro.
 */

export interface ChipChangeDetail {
  groupId: string;
  value: string;
}

function splitTags(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function applyFilter(groupId: string, value: string): void {
  const targets = document.querySelectorAll<HTMLElement>(`[data-filter-group="${groupId}"]`);
  targets.forEach((target) => {
    const tags = splitTags(target.dataset.filterTags);
    const visible = value === 'all' || tags.includes(value);
    target.toggleAttribute('hidden', !visible);
    if (visible) {
      target.removeAttribute('aria-hidden');
      delete target.dataset.filteredOut;
    } else {
      target.setAttribute('aria-hidden', 'true');
      target.dataset.filteredOut = 'true';
    }
  });
}

function syncGroup(group: HTMLElement, value: string): void {
  group.querySelectorAll<HTMLButtonElement>('[data-chip]').forEach((chip) => {
    chip.setAttribute('aria-pressed', chip.dataset.chip === value ? 'true' : 'false');
  });
}

function restoreGroups(): void {
  document.querySelectorAll<HTMLElement>('[data-chip-group]').forEach((group) => {
    const groupId = group.dataset.chipGroup;
    if (!groupId) return;
    const active = group.querySelector<HTMLButtonElement>('[data-chip][aria-pressed="true"]');
    applyFilter(groupId, active?.dataset.chip ?? 'all');
  });
}

function initChips(): void {
  const globalWindow = window as Window & { __avpChipsBound?: boolean };
  if (!globalWindow.__avpChipsBound) {
    globalWindow.__avpChipsBound = true;

    document.addEventListener('click', (event) => {
      const chip = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-chip]');
      if (!chip) return;

      const group = chip.closest<HTMLElement>('[data-chip-group]');
      const groupId = group?.dataset.chipGroup;
      if (!group || !groupId) return;

      const value = chip.dataset.chip ?? 'all';
      syncGroup(group, value);
      applyFilter(groupId, value);

      document.dispatchEvent(
        new CustomEvent<ChipChangeDetail>('chips:change', { detail: { groupId, value } }),
      );
    });
  }

  restoreGroups();
}

initChips();
document.addEventListener('astro:page-load', initChips);
