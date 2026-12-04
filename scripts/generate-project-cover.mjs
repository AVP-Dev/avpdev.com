/**
 * Генератор обложек проектов (hero) в стиле дизайн-системы AVPdev.
 *
 * Использование:
 *   node scripts/generate-project-cover.mjs [--slug=lead-hunter-agent] [--out=path]
 *
 * По умолчанию создаёт обложку Lead Hunter AI. Скрипт нужен, чтобы у кейса
 * была осмысленная обложка проекта (а не универсальная «AI AUTOMATION»),
 * пока нет реального скриншота интерфейса.
 */
import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, value] = arg.replace(/^--/, '').split('=');
    return [key, value ?? true];
  }),
);

const WIDTH = 1920;
const HEIGHT = 1200;

const palette = {
  bg: '#090A0F',
  surface: '#151821',
  surfaceLow: '#101219',
  outline: '#232836',
  outlineStrong: '#343B4D',
  text: '#F4F4F6',
  textMuted: '#A3AAB8',
  accent: '#F97316',
  accentSoft: '#FF8D4B',
};

const cover = {
  slug: 'lead-hunter-agent',
  eyebrow: 'PORTFOLIO · AI AUTOMATION',
  title: 'LEAD HUNTER AI',
  subtitle: 'Multichannel lead discovery, automatic scoring and CRM handoff',
  channels: ['Telegram', 'Web forms', 'Email', 'LinkedIn'],
  pipeline: [
    { label: 'Channels', value: '30+' },
    { label: 'Scoring', value: '0–100' },
    { label: 'Handoff', value: 'CRM' },
  ],
  footer: 'AVPdev · software engineering & automation',
};

const escape = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

const grid = Array.from({ length: 33 }, (_, i) => {
  const x = i * 60;
  return `<line x1="${x}" y1="0" x2="${x}" y2="${HEIGHT}" />`;
}).join('');

const gridRows = Array.from({ length: 21 }, (_, i) => {
  const y = i * 60;
  return `<line x1="0" y1="${y}" x2="${WIDTH}" y2="${y}" />`;
}).join('');

const channelCards = cover.channels
  .map((channel, index) => {
    const y = 640 + index * 92;
    return `
      <g transform="translate(120, ${y})">
        <rect width="520" height="70" rx="14" fill="${palette.surface}" stroke="${palette.outline}" />
        <circle cx="36" cy="35" r="10" fill="none" stroke="${palette.accent}" stroke-width="2" />
        <circle cx="36" cy="35" r="3.5" fill="${palette.accent}" />
        <text x="66" y="44" font-family="Helvetica Neue, Arial, sans-serif" font-size="24" fill="${palette.text}">${escape(channel)}</text>
        <text x="470" y="43" text-anchor="end" font-family="Courier New, monospace" font-size="18" fill="${palette.textMuted}">01–0${index + 1}</text>
      </g>`;
  })
  .join('');

const pipelineCards = cover.pipeline
  .map((step, index) => {
    const x = 880 + index * 340;
    return `
      <g transform="translate(${x}, 700)">
        <rect width="250" height="196" rx="16" fill="${palette.surface}" stroke="${index === 1 ? palette.accent : palette.outline}" />
        <text x="26" y="48" font-family="Courier New, monospace" font-size="18" fill="${palette.textMuted}">${escape(
          step.label.toUpperCase(),
        )}</text>
        <text x="26" y="118" font-family="Helvetica Neue, Arial, sans-serif" font-size="44" font-weight="700" fill="${
          index === 1 ? palette.accent : palette.text
        }">${escape(step.value)}</text>
        <text x="26" y="160" font-family="Courier New, monospace" font-size="16" fill="${palette.textMuted}">${
          index === 1 ? 'dedupe · enrich' : 'realtime stream'
        }</text>
      </g>`;
  })
  .join('');

const arrows = `
  <g stroke="${palette.outlineStrong}" stroke-width="2" fill="none">
    <path d="M660 800 H 848" />
    <path d="M1140 800 H 1208" />
    <path d="M1480 800 H 1548" />
  </g>
  <g fill="${palette.accent}">
    <path d="M848 794 L 864 800 L 848 806 Z" />
    <path d="M1208 794 L 1224 800 L 1208 806 Z" />
    <path d="M1548 794 L 1564 800 L 1548 806 Z" />
  </g>`;

const svg = `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(255,255,255,0.035)" stroke-width="1" />
    </pattern>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${palette.bg}" stop-opacity="0" />
      <stop offset="100%" stop-color="${palette.bg}" stop-opacity="0.9" />
    </linearGradient>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="${palette.bg}" />
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#grid)" />
  <rect width="${WIDTH}" height="260" fill="url(#fade)" opacity="0.5" />

  <g transform="translate(120, 150)">
    <rect width="8" height="34" rx="4" fill="${palette.accent}" />
    <text x="28" y="26" font-family="Courier New, monospace" font-size="22" letter-spacing="3" fill="${palette.textMuted}">${escape(
      cover.eyebrow,
    )}</text>
  </g>

  <text x="120" y="300" font-family="Helvetica Neue, Arial, sans-serif" font-size="128" font-weight="800" letter-spacing="-3" fill="${
    palette.text
  }">${escape(cover.title)}</text>

  <text x="120" y="376" font-family="Helvetica Neue, Arial, sans-serif" font-size="34" fill="${
    palette.textMuted
  }">${escape(cover.subtitle)}</text>

  <g>
    <rect x="120" y="450" width="168" height="44" rx="22" fill="${palette.surface}" stroke="${palette.outlineStrong}" />
    <text x="204" y="479" text-anchor="middle" font-family="Courier New, monospace" font-size="18" fill="${palette.text}">30+ channels</text>
    <rect x="304" y="450" width="230" height="44" rx="22" fill="${palette.surface}" stroke="${palette.outlineStrong}" />
    <text x="419" y="479" text-anchor="middle" font-family="Courier New, monospace" font-size="18" fill="${palette.text}">LLM scoring</text>
    <rect x="550" y="450" width="196" height="44" rx="22" fill="${palette.surface}" stroke="${palette.accent}" />
    <text x="648" y="479" text-anchor="middle" font-family="Courier New, monospace" font-size="18" fill="${
      palette.accent
    }">CRM ready</text>
  </g>

  ${channelCards}
  ${pipelineCards}
  ${arrows}

  <text x="120" y="1120" font-family="Courier New, monospace" font-size="20" letter-spacing="1" fill="${
    palette.textMuted
  }">${escape(cover.footer)}</text>
  <text x="1800" y="1120" text-anchor="end" font-family="Courier New, monospace" font-size="20" fill="${
    palette.accent
  }">avpdev.com</text>
</svg>`;

const outPath =
  args.out ??
  path.join(root, 'src/assets/images/projects', cover.slug, 'hero.webp');

await fs.mkdir(path.dirname(outPath), { recursive: true });
await sharp(Buffer.from(svg))
  .resize(WIDTH, HEIGHT)
  .webp({ quality: 88 })
  .toFile(outPath);

console.log(`cover written: ${path.relative(root, outPath)}`);
