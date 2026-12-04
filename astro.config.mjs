import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import remarkHeadingId from 'remark-heading-id';

const site = 'https://avpdev.com';

const coreServices = new Set([
  '/en/services/',
  '/en/services/ai-integration/',
  '/en/services/website-development/',
  '/en/services/bot-and-scraper-development/',
  '/en/services/saas-mvp/',
  '/en/services/telegram-mini-apps/',
  '/en/services/ecommerce-development/',
  '/ru/uslugi/',
  '/ru/uslugi/razrabotka-saitov/',
  '/ru/uslugi/ai-integracii/',
  '/ru/uslugi/razrabotka-botov-i-parserov/',
  '/ru/uslugi/saas-mvp/',
  '/ru/uslugi/telegram-mini-apps/',
  '/ru/uslugi/internet-magaziny/',
]);

const serviceSlugPairs = {
  'razrabotka-saitov': 'website-development',
  'ai-integracii': 'ai-integration',
  'razrabotka-botov-i-parserov': 'bot-and-scraper-development',
  'saas-mvp': 'saas-mvp',
  'telegram-mini-apps': 'telegram-mini-apps',
  'internet-magaziny': 'ecommerce-development',
};

const crossLangBlogPairs = {
  'uroki-amsterdama': 'lessons-from-amsterdam',
};

// Оформление номеров разделов в юридических документах: «1. ПРЕДМЕТ»
// → «<span class="legal-h-number">1.</span> ПРЕДМЕТ» (акцентный цвет).
function rehypeHeadingNumbers() {
  const HEADINGS = new Set(['h2', 'h3']);
  return (tree) => {
    const visit = (node) => {
      if (node && node.type === 'element' && HEADINGS.has(node.tagName)) {
        const first = node.children?.[0];
        if (first && first.type === 'text') {
          const match = first.value.match(/^(\d+(?:\.\d+)*\.?)\s+(.+)$/s);
          if (match) {
            first.value = match[2];
            node.children.unshift(
              {
                type: 'element',
                tagName: 'span',
                properties: { className: ['legal-h-number'] },
                children: [{ type: 'text', value: match[1] }],
              },
              { type: 'text', value: ' ' },
            );
          }
        }
      }
      if (node && Array.isArray(node.children)) node.children.forEach(visit);
    };
    visit(tree);
  };
}

function rehypeExternalLinks() {
  return (tree) => {
    function visit(node) {
      if (node && node.type === 'element' && node.tagName === 'a') {
        const href = node.properties?.href;
        if (typeof href === 'string' && (href.startsWith('http://') || href.startsWith('https://'))) {
          if (!href.startsWith('https://avpdev.com') && !href.startsWith('http://avpdev.com')) {
            node.properties.target = '_blank';
            node.properties.rel = 'noopener noreferrer';
          }
        }
      }
      if (node && Array.isArray(node.children)) {
        node.children.forEach(visit);
      }
    }
    visit(tree);
  };
}

export default defineConfig({
  site: site,
  cacheDir: './node_modules/.astro',

  // 1. Поддержка кастомных ID в заголовках Markdown и открытие внешних ссылок в новой вкладке
  markdown: {
    processor: unified({
      remarkPlugins: [remarkHeadingId],
      rehypePlugins: [rehypeHeadingNumbers, rehypeExternalLinks],
    }),
    // Подсветка кода/схем на две темы: без этого Shiki жёстко вшивал
    // GitHub-dark (тёмный блок и светлые токены даже в светлой теме).
    shikiConfig: {
      themes: {
        dark: 'github-dark',
        light: 'github-light',
      },
      defaultColor: false,
    },
  },

  // 2. Настройка серверного рендеринга (Node.js)
  output: 'server',
  experimental: {
    incrementalBuild: true,
  },
  adapter: node({
    mode: 'standalone'
  }),

  integrations: [
    // 3. Интеграция Sitemap: i18n hreflang + lastmod + priority по типу страниц
    sitemap({
      // Фильтрация: убираем корень, 404, редиректы и всё, что не является
      // ядром сайта (защита от возврата авто-сетки тонких страниц).
      filter: (page) => {
        // Exclude root (307 redirect in index.astro)
        if (page === `${site}/` || page === `${site}`) return false;

        // Exclude any 404 pages
        if (page.includes('/404/') || page.endsWith('/404')) return false;

        // Exclude known redirect-only pages (handled in middleware)
        const redirectOnlyPaths = [
          '/ru/privacy-policy/',
          '/en/privacy-policy/',
          '/ru/terms-of-service/',
          '/en/terms-of-service/',
        ];
        if (redirectOnlyPaths.some(r => page.endsWith(r))) return false;

        // In sitemap only core service landings (see coreServices above).
        // Гео-лендинги городов удалены — /<lang>/locations/ единственная
        // страница географии и остаётся в индексе.
        if (page.includes('/services/') || page.includes('/uslugi/')) {
          try {
            const pathname = new URL(page).pathname;
            if (!coreServices.has(pathname)) return false;
          } catch (e) {
            return false;
          }
        }

        return true;
      },

      // i18n: автоматический hreflang для RU↔EN (xhtml:link alternate)
      i18n: {
        defaultLocale: 'ru',
        locales: {
          ru: 'ru',
          en: 'en',
        },
      },

      // Кастомизация каждого URL: lastmod + дифференцированный priority
      serialize(item) {
        const url = item.url;

        // lastmod: НЕ ставим фейковую дату билда всем URL.
        // SEO 09.2026 (Google binary trust): lastmod используется только если
        // «consistently and verifiably accurate». Массовый bump сегодняшней датой
        // приводит к потере доверия ко всему sitemap. lastmod проставляет только
        // @astrojs/sitemap по умолчанию (если есть данные) — вручную не трогаем.

        // Дифференцированный priority по типу страницы
        if (url.match(/\/(ru|en)\/$/)) {
          // Главные страницы
          item.priority = 1.0;
          item.changefreq = 'daily';
        } else if (url.includes('/blog/') && url.match(/\/(ru|en)\/blog\/$/)) {
          // Блог-листинг
          item.priority = 0.8;
          item.changefreq = 'daily';
        } else if (url.includes('/blog/')) {
          // Отдельные статьи блога
          item.priority = 0.7;
          item.changefreq = 'weekly';
        } else if (url.includes('/project/')) {
          // Проекты
          item.priority = 0.7;
          item.changefreq = 'monthly';
        } else if (coreServices.has(new URL(url).pathname)) {
          // Основные услуги
          item.priority = 0.9;
          item.changefreq = 'weekly';
        } else if (url.includes('/locations/')) {
          // География работы: одна страница вместо сетки городов
          item.priority = 0.6;
          item.changefreq = 'monthly';
        } else if (url.includes('/brief/')) {
          // Бриф
          item.priority = 0.8;
          item.changefreq = 'monthly';
        } else if (url.match(/\/(ru|en)\/(faq|reviews|contacts|guarantee|payment)\/$/)) {
          // Трастовые страницы (09.2026): отзывы, FAQ, контакты, гарантии, оплата
          item.priority = 0.7;
          item.changefreq = 'monthly';
        } else if (url.includes('/legal/')) {
          // Юридические страницы
          item.priority = 0.3;
          item.changefreq = 'yearly';
        } else {
          // Все остальные
          item.priority = 0.5;
          item.changefreq = 'monthly';
        }

        // Кастомные hreflang links для асимметричных URL (Услуги и кросс-языковые статьи)
        const parsedUrl = new URL(url);
        const pathname = parsedUrl.pathname;

        if (pathname === '/ru/uslugi/' || pathname === '/en/services/') {
          item.links = [
            { lang: 'ru', url: `${site}/ru/uslugi/` },
            { lang: 'en', url: `${site}/en/services/` },
          ];
        } else {
          for (const [ruSlug, enSlug] of Object.entries(serviceSlugPairs)) {
            const ruPath = `/ru/uslugi/${ruSlug}/`;
            const enPath = `/en/services/${enSlug}/`;
            if (pathname === ruPath || pathname === enPath) {
              item.links = [
                { lang: 'ru', url: `${site}${ruPath}` },
                { lang: 'en', url: `${site}${enPath}` },
              ];
              break;
            }
          }
          for (const [ruSlug, enSlug] of Object.entries(crossLangBlogPairs)) {
            const ruPath = `/ru/blog/${ruSlug}/`;
            const enPath = `/en/blog/${enSlug}/`;
            if (pathname === ruPath || pathname === enPath) {
              item.links = [
                { lang: 'ru', url: `${site}${ruPath}` },
                { lang: 'en', url: `${site}${enPath}` },
              ];
              break;
            }
          }
        }

        return item;
      },
    }),

    // 5. Поддержка React компонентов
    react()
  ],

  // 6. Настройки путей и сервера (trailingSlash: 'ignore' позволяет API-роутам работать без 301 редиректа, а страницы редиректит middleware)
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    // Кэшируемый CSS-файл вместо инлайна всего бандла (155+ KB) в каждую страницу
    inlineStylesheets: 'auto'
  },
  server: {
    host: '0.0.0.0',
    port: 3000
  },

  vite: {
    ssr: {
      external: ['bun:sqlite'],
    },
  },

  compressHTML: true,

  // 8. 301 редиректы: старые Russian-transliterated EN-slugs → правильные EN-slugs
  redirects: {
    '/en/blog/uroki-amsterdama/':  '/en/blog/lessons-from-amsterdam/',
  },

  // 7. Интернационализация (i18n)
  i18n: {
    defaultLocale: 'ru',
    locales: ['ru', 'en'],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
});