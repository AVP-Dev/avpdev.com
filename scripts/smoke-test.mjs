#!/usr/bin/env node
/**
 * Smoke-test собранного сайта: поднимает `dist/server/entry.mjs` на отдельном
 * порту и проверяет, что ключевые страницы RU/EN отвечают 200 и содержат
 * ожидаемую разметку (единый CTA, оглавление, вкладки документов, форма брифа).
 *
 * Запуск: bun run test  (нужен предварительный `bunx astro build`).
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import process from 'node:process';

const PORT = process.env.SMOKE_PORT || '4399';
const BASE = `http://127.0.0.1:${PORT}`;
const ENTRY = 'dist/server/entry.mjs';

const ROUTES = [
  { path: '/ru/', marker: 'id="contact"' },
  { path: '/en/', marker: 'id="contact"' },
  { path: '/ru/uslugi/', marker: 'id="contact"' },
  { path: '/en/services/', marker: 'id="contact"' },
  { path: '/ru/project/', marker: 'ds-card' },
  { path: '/en/project/', marker: 'ds-card' },
  { path: '/ru/blog/', marker: 'blog' },
  { path: '/ru/about/', marker: 'id="contact"' },
  { path: '/ru/contacts/', marker: 'contact-form-card' },
  { path: '/ru/brief/', marker: 'data-brief-progress-text' },
  { path: '/ru/faq/', marker: 'accordion' },
  { path: '/ru/legal/', marker: 'legal-card' },
  { path: '/en/legal/', marker: 'legal-card' },
  { path: '/ru/legal/public-offer/', marker: 'legal-tabs' },
  { path: '/en/legal/privacy-policy/', marker: 'legal-tabs' },
  { path: '/ru/guarantee/', marker: 'id="contact"' },
  { path: '/en/guarantee/', marker: 'id="contact"' },
  { path: '/ru/payment/', marker: 'payment-steps' },
  { path: '/en/payment/', marker: 'payment-steps' },
  { path: '/ru/locations/', marker: 'Как устроена удалённая работа' },
  { path: '/en/locations/', marker: 'How remote work is organised' },
];

// Удалённые гео-лендинги городов должны отдавать 301 на страницу географии
// (проверяем без follow, иначе тест прошёл бы на любой странице).
const REDIRECTS = [
  { path: '/ru/uslugi/minsk/', location: '/ru/locations/' },
  { path: '/en/services/amsterdam/', location: '/en/locations/' },
  { path: '/ru/uslugi/kazan', location: '/ru/locations/' },
];

if (!existsSync(ENTRY)) {
  console.error(`✗ ${ENTRY} не найден — сначала выполните: bunx astro build`);
  process.exit(1);
}

const server = spawn(process.execPath, [ENTRY], {
  env: { ...process.env, HOST: '127.0.0.1', PORT },
  stdio: 'ignore',
});

let finished = false;
const stop = () => {
  if (finished) return;
  finished = true;
  server.kill('SIGTERM');
};
process.on('exit', stop);
process.on('SIGINT', () => {
  stop();
  process.exit(130);
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`${BASE}/ru/`);
      if (response.ok) return;
    } catch {
      // сервер ещё поднимается
    }
    await sleep(250);
  }
  throw new Error(`сервер не ответил на ${BASE}/ru/ за 15 секунд`);
}

function check(condition, message) {
  if (!condition) throw new Error(message);
}

try {
  await waitForServer();

  const failures = [];
  for (const route of ROUTES) {
    try {
      const response = await fetch(BASE + route.path, { redirect: 'follow' });
      check(response.status === 200, `статус ${response.status}`);
      check(
        (response.headers.get('content-type') || '').includes('text/html'),
        'не HTML',
      );
      const html = await response.text();
      check(html.includes('<html'), 'нет <html>');
      check(html.includes(route.marker), `нет маркера ${route.marker}`);
      console.log(`✓ ${route.path}`);
    } catch (error) {
      failures.push(`${route.path}: ${error.message}`);
      console.error(`✗ ${route.path}: ${error.message}`);
    }
  }

  if (failures.length) {
    console.error(`\nПровалено ${failures.length} из ${ROUTES.length} маршрутов.`);
    stop();
    process.exit(1);
  }

  for (const rule of REDIRECTS) {
    try {
      const response = await fetch(BASE + rule.path, { redirect: 'manual' });
      check(response.status === 301, `ожидался 301, получен ${response.status}`);
      const location = response.headers.get('location') || '';
      check(
        location.endsWith(rule.location),
        `редирект на ${location}, ожидался *${rule.location}`,
      );
      console.log(`✓ ${rule.path} → ${rule.location}`);
    } catch (error) {
      failures.push(`${rule.path}: ${error.message}`);
      console.error(`✗ ${rule.path}: ${error.message}`);
    }
  }

  // Услуги не должны попадать под правило редиректа городов.
  try {
    const response = await fetch(`${BASE}/ru/uslugi/razrabotka-saitov/`, { redirect: 'manual' });
    check(response.status === 200, `страница услуги отдала ${response.status}`);
    console.log('✓ /ru/uslugi/razrabotka-saitov/ не затронута редиректом');
  } catch (error) {
    failures.push(`/ru/uslugi/razrabotka-saitov/: ${error.message}`);
    console.error(`✗ /ru/uslugi/razrabotka-saitov/: ${error.message}`);
  }

  // Сохранение выбранного языка: корень учитывает cookie lang раньше
  // Accept-Language, иначе перезаход сбрасывал выбор на язык системы.
  try {
    const byHeader = await fetch(`${BASE}/`, {
      redirect: 'manual',
      headers: { 'accept-language': 'en-US,en;q=0.9' },
    });
    check(byHeader.status === 307, `ожидался 307, получен ${byHeader.status}`);
    check(
      (byHeader.headers.get('location') || '') === '/en/',
      `без cookie ожидался /en/, получен ${byHeader.headers.get('location')}`,
    );

    const byCookie = await fetch(`${BASE}/`, {
      redirect: 'manual',
      headers: { 'accept-language': 'en-US,en;q=0.9', cookie: 'lang=ru' },
    });
    check(
      (byCookie.headers.get('location') || '') === '/ru/',
      `cookie lang=ru должна победить Accept-Language, получено ${byCookie.headers.get('location')}`,
    );
    console.log('✓ / уважает cookie lang раньше Accept-Language');
  } catch (error) {
    failures.push(`/: ${error.message}`);
    console.error(`✗ /: ${error.message}`);
  }

  if (failures.length) {
    console.error(`\nПровалено проверок: ${failures.length}.`);
    stop();
    process.exit(1);
  }

  console.log(
    `\n✓ Smoke-test пройден: ${ROUTES.length} маршрутов, ${REDIRECTS.length} редиректа, 1 услуга, язык из cookie.`,
  );
  stop();
  process.exit(0);
} catch (error) {
  console.error(`✗ ${error.message}`);
  stop();
  process.exit(1);
}
