/**
 * Форма быстрой заявки (главная, контакты).
 *
 * Единый обработчик для всех страниц: валидация, ленивое подключение
 * Cloudflare Turnstile, отправка в /api/sendMessage, UTM, аналитика и модалки.
 * Разметка должна содержать хуки: #contact-form, #contact-name, #contact-email,
 * #contact-message, #legal-consent, #consent-error, #message-error,
 * #char-counter, #submit-button, #form-spinner, .cf-turnstile.
 */

import { hideFormNotice, showFormNotice } from './formNotice';

const boundForms = new WeakSet<HTMLFormElement>();

function bindContactForm(form: HTMLFormElement): void {
  if (boundForms.has(form)) return;
  boundForms.add(form);

  const submitButton = form.querySelector<HTMLButtonElement>('#submit-button');
  const spinner = form.querySelector<HTMLElement>('#form-spinner');
  const consentCheckbox = form.querySelector<HTMLInputElement>('#legal-consent');
  const consentError = form.querySelector<HTMLElement>('#consent-error');
  const messageError = form.querySelector<HTMLElement>('#message-error');
  const messageInput = form.querySelector<HTMLTextAreaElement>('textarea[name="message"]');
  const charCounter = form.querySelector<HTMLElement>('#char-counter');

  let turnstileLoaded = false;
  const loadTurnstile = () => {
    if (turnstileLoaded) return;
    turnstileLoaded = true;

    if (!document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]')) {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      script.async = true;
      document.head.appendChild(script);
    }

    form.removeEventListener('focusin', loadTurnstile);
    form.removeEventListener('click', loadTurnstile);
    observer.disconnect();
  };

  form.addEventListener('focusin', loadTurnstile, { once: true });
  form.addEventListener('click', loadTurnstile, { once: true });

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) loadTurnstile();
    },
    { rootMargin: '300px' },
  );
  observer.observe(form);

  if (messageInput && charCounter) {
    messageInput.addEventListener('input', () => {
      charCounter.textContent = `${messageInput.value.length} / 2000`;
      charCounter.classList.toggle('is-warning', messageInput.value.length > 0 && messageInput.value.length < 10);
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    form.querySelectorAll('.error-field').forEach((field) => field.classList.remove('error-field'));
    consentError?.classList.add('hidden');
    messageError?.classList.add('hidden');
    hideFormNotice(form);

    const turnstileResponse = form.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]');
    if (!turnstileResponse?.value) {
      loadTurnstile();
      // Плашка с объяснением и кнопкой «Обновить страницу» вместо строки
      // «идёт проверка»: check может не загрузиться из-за блокировщика.
      showFormNotice(form);
      return;
    }

    let isValid = true;

    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required]').forEach((field) => {
      if (!field.value.trim()) {
        field.classList.add('error-field');
        isValid = false;
      }
    });

    if (messageInput && messageInput.value.trim().length < 10) {
      messageInput.classList.add('error-field');
      messageError?.classList.remove('hidden');
      isValid = false;
    }

    if (!consentCheckbox?.checked) {
      consentCheckbox?.classList.add('error-field');
      consentError?.classList.remove('hidden');
      isValid = false;
    }

    if (!isValid) return;

    if (submitButton) submitButton.disabled = true;
    if (spinner) spinner.hidden = false;

    const formData = new FormData(form);
    const data: Record<string, unknown> = Object.fromEntries(formData.entries());
    data.consent = formData.get('consent') === 'on';

    if (typeof window !== 'undefined' && typeof window.getUtmParams === 'function') {
      const utms = window.getUtmParams();
      if (utms) Object.assign(data, utms);
    }

    try {
      const response = await fetch('/api/sendMessage/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        window.gtag?.('event', 'generate_lead', { form_name: 'contact_form' });
        window.ym?.(107147089, 'reachGoal', 'form_submit');

        document.dispatchEvent(new CustomEvent('modal:open', { detail: { modalId: 'success-modal' } }));
        form.reset();
        if (charCounter) charCounter.textContent = '0 / 2000';
      } else {
        const errorData = await response.json();
        if (errorData?.errors?.message) {
          if (messageError) {
            messageError.textContent = errorData.errors.message[0];
            messageError.classList.remove('hidden');
          }
          throw new Error('Validation failed');
        }
        throw new Error('Submission failed');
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

export function initContactForm(): void {
  document.querySelectorAll<HTMLFormElement>('#contact-form').forEach(bindContactForm);
}

initContactForm();
document.addEventListener('astro:page-load', initContactForm);

export {};
