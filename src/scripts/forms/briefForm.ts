/**
 * Бриф: прогресс, автосохранение черновика, варианты «Свой», валидация,
 * Turnstile и отправка в /api/sendBrief.
 *
 * Отдельный модуль, чтобы разметка (BriefForm.astro) не содержала логики
 * и её можно было переиспользовать/тестировать.
 */

import { hideFormNotice, showFormNotice } from './formNotice';

const bound = new WeakSet<HTMLFormElement>();

const OTHER_INPUT_NAMES = new Set(['site_type_other', 'features_other', 'deadline_custom']);

function formBlocks(form: HTMLFormElement): HTMLElement[] {
  return Array.from(form.querySelectorAll<HTMLElement>('.form-block'));
}

function initOtherToggles(form: HTMLFormElement): void {
  const wrappers = Array.from(form.querySelectorAll<HTMLElement>('[data-other-for]'));

  const sync = () => {
    wrappers.forEach((wrapper) => {
      const name = wrapper.dataset.otherFor;
      const trigger = wrapper.dataset.otherValue ?? 'Other';
      if (!name) return;
      // Для чекбокс-групп значений может быть несколько: показываем «Свой»,
      // если среди отмеченных есть триггер.
      const checked = Array.from(form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`));
      wrapper.hidden = !checked.some((input) => input.value === trigger);
    });
  };

  form.addEventListener('change', (event) => {
    const target = event.target as HTMLInputElement | null;
    if (target?.name && wrappers.some((wrapper) => wrapper.dataset.otherFor === target.name)) {
      sync();
    }
  });

  sync();
}

function serialize(form: HTMLFormElement): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  const formData = new FormData(form);

  formData.forEach((value, key) => {
    if (key.endsWith('[]')) return;
    const existing = data[key];
    if (existing === undefined) {
      data[key] = value;
    } else if (Array.isArray(existing)) {
      existing.push(value);
    } else {
      data[key] = [existing, value];
    }
  });

  // Одиночный чекбокс приходит как "on" — храним булево для согласия
  if ('consent' in data) data.consent = true;

  return data;
}

function restore(form: HTMLFormElement, draft: Record<string, unknown>): void {
  Object.entries(draft).forEach(([key, value]) => {
    const fields = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(`[name="${key}"]`);
    if (!fields.length) return;

    fields.forEach((field) => {
      if (field instanceof HTMLInputElement && (field.type === 'checkbox' || field.type === 'radio')) {
        const values = Array.isArray(value) ? value : [value];
        if (field.type === 'checkbox' && field.name === 'consent') {
          field.checked = Boolean(value);
          return;
        }
        field.checked = values.includes(field.value);
      } else if (typeof value === 'string') {
        field.value = value;
      }
    });
  });
}

function bindBriefForm(form: HTMLFormElement): void {
  if (bound.has(form)) return;
  bound.add(form);

  const lang = form.dataset.lang === 'en' ? 'en' : 'ru';
  const draftKey = `brief-draft-${lang}`;
  const blocks = formBlocks(form);
  // Прогресс и структура брифа живут вне <form> (hero и сайдбар) — ищем по документу.
  // Прогресс есть в двух местах (мобильная sticky-полоса и сайдбар) —
  // обновляем все экземпляры сразу.
  const progressFills = Array.from(document.querySelectorAll<HTMLElement>('[data-brief-progress-fill]'));
  const progressTexts = Array.from(document.querySelectorAll<HTMLElement>('[data-brief-progress-text]'));
  const pattern = progressTexts[0]?.dataset.pattern ?? 'Step {n} of {total} — {pct}%';
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-brief-nav]'));
  const submitButton = form.querySelector<HTMLButtonElement>('#brief-submit');
  const spinner = form.querySelector<HTMLElement>('#brief-spinner');
  const consent = form.querySelector<HTMLInputElement>('#legal-consent');
  const consentError = form.querySelector<HTMLElement>('#consent-error');
  const siteTypeGroup = form.querySelector<HTMLElement>('[data-choice-group="site_type"]');

  let currentStep = 1;

  const setStep = (step: number, blockId?: string) => {
    const total = blocks.length || 10;
    currentStep = Math.min(Math.max(step, 1), total);
    const pct = Math.round((currentStep / total) * 100);

    progressFills.forEach((fill) => (fill.style.width = `${pct}%`));
    progressTexts.forEach((text) => {
      text.textContent = pattern
        .replace('{n}', String(currentStep))
        .replace('{total}', String(total))
        .replace('{pct}', String(pct));
    });

    navLinks.forEach((link) => {
      const isCurrent = link.dataset.target === blockId;
      if (isCurrent) {
        link.setAttribute('aria-current', 'step');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  // Прогресс по позиции скролла и фокусу
  if (blocks.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!visible) return;
        const step = Number((visible.target as HTMLElement).dataset.step ?? 1);
        setStep(step, (visible.target as HTMLElement).id);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.1 },
    );
    blocks.forEach((block) => observer.observe(block));

    form.addEventListener('focusin', (event) => {
      const block = (event.target as HTMLElement | null)?.closest<HTMLElement>('.form-block');
      if (block) setStep(Number(block.dataset.step ?? 1), block.id);
    });
  }

  // Плавный переход по структуре брифа
  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.getElementById(link.dataset.target ?? '');
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setStep(Number(target.dataset.step ?? 1), target.id);
    });
  });

  // Черновик
  let saveTimer: number | undefined;
  const save = () => {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(serialize(form)));
      } catch {
        /* приватный режим / переполнение — молча пропускаем */
      }
    }, 300);
  };

  try {
    const raw = localStorage.getItem(draftKey);
    if (raw) restore(form, JSON.parse(raw) as Record<string, unknown>);
  } catch {
    /* повреждённый черновик игнорируем */
  }

  form.addEventListener('input', save);
  form.addEventListener('change', save);

  initOtherToggles(form);
  setStep(1, blocks[0]?.id);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    form.querySelectorAll('.error-field').forEach((field) => field.classList.remove('error-field'));
    consentError?.classList.add('hidden');
    if (siteTypeGroup) siteTypeGroup.classList.remove('error-field');

    let isValid = true;

    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required]').forEach((field) => {
      if (field.type === 'radio') {
        const group = form.querySelectorAll(`input[name="${field.name}"]:checked`);
        if (!group.length) {
          field.closest<HTMLElement>('[data-choice-group]')?.classList.add('error-field');
          isValid = false;
        }
        return;
      }
      if (!field.value.trim()) {
        field.classList.add('error-field');
        isValid = false;
      }
    });

    const contacts = form.querySelector<HTMLInputElement>('#contacts');
    if (contacts && contacts.value.trim().length < 2) {
      contacts.classList.add('error-field');
      isValid = false;
    }

    const siteTypes = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="site_type"]:checked'));
    if (!siteTypes.length) {
      siteTypeGroup?.classList.add('error-field');
      isValid = false;
    }

    if (!consent?.checked) {
      consent?.classList.add('error-field');
      consentError?.classList.remove('hidden');
      isValid = false;
    }

    if (!isValid) {
      (form.querySelector('.error-field') as HTMLElement | null)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      return;
    }

    hideFormNotice(form);

    const turnstile = form.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]');
    if (!turnstile?.value) {
      // Плашка с объяснением и кнопкой «Обновить страницу» вместо alert().
      showFormNotice(form);
      return;
    }

    const base = serialize(form);
    const featureValues = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="features"]:checked')).map(
      (input) => input.value,
    );
    const supportValues = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="support"]:checked')).map(
      (input) => input.value,
    );

    // «Свой вариант» в типе проекта заменяет плейсхолдер на текст пользователя
    const siteTypeValues = siteTypes.map((input) => {
      if (input.value !== 'Other') return input.value;
      const custom = form.querySelector<HTMLInputElement>('input[name="site_type_other"]');
      return custom?.value.trim() || 'Other';
    });

    const deadline = base.deadline;
    let deadlineValue = typeof deadline === 'string' ? deadline : '';
    if (deadlineValue === 'Other') {
      const custom = form.querySelector<HTMLInputElement>('input[name="deadline_custom"]');
      deadlineValue = custom?.value.trim() || 'Other';
    }

    const data: Record<string, unknown> = {
      ...base,
      site_type: siteTypeValues.length === 1 ? siteTypeValues[0] : siteTypeValues,
      features: featureValues.length ? featureValues : undefined,
      support: supportValues.length ? supportValues : undefined,
      deadline: deadlineValue,
      consent: true,
    };

    delete data.site_type_other;
    delete data.deadline_custom;

    if (typeof window !== 'undefined' && typeof window.getUtmParams === 'function') {
      const utms = window.getUtmParams();
      if (utms) Object.assign(data, utms);
    }

    if (submitButton) submitButton.disabled = true;
    if (spinner) spinner.hidden = false;

    try {
      const response = await fetch('/api/sendBrief/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        window.gtag?.('event', 'generate_lead', { form_name: 'brief_form' });
        window.ym?.(107147089, 'reachGoal', 'form_submit');

        document.dispatchEvent(new CustomEvent('modal:open', { detail: { modalId: 'success-modal' } }));
        form.reset();
        try {
          localStorage.removeItem(draftKey);
        } catch {
          /* noop */
        }
        form.querySelectorAll<HTMLElement>('[data-other-for]').forEach((wrapper) => {
          wrapper.hidden = true;
        });
        setStep(1, blocks[0]?.id);
      } else if (response.status === 400) {
        const payload = await response.json();
        Object.keys(payload.errors ?? {}).forEach((key) => {
          form.querySelectorAll<HTMLElement>(`[name="${key}"]`).forEach((field) => field.classList.add('error-field'));
        });
        (form.querySelector('.error-field') as HTMLElement | null)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      } else {
        throw new Error('Brief request failed');
      }
    } catch {
      document.dispatchEvent(new CustomEvent('modal:open', { detail: { modalId: 'error-modal' } }));
    } finally {
      if (submitButton) submitButton.disabled = false;
      if (spinner) spinner.hidden = true;
      window.turnstile?.reset();
    }
  });
}

export function initBriefForm(): void {
  document.querySelectorAll<HTMLFormElement>('#brief-form').forEach(bindBriefForm);
}

initBriefForm();
document.addEventListener('astro:page-load', initBriefForm);

export {};
