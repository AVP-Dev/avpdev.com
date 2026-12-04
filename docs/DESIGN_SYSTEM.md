# AVPdev · Дизайн-система (канон)

> **Версия:** 1.0 · **Обновлено:** 2026-12-04
> **Статус:** единственный источник истины по визуальному слою.
> Изменения визуальных правил вносятся здесь и в `src/styles/tokens.css`, затем
> применяются компонентами. Правка страниц «на месте» (hex-коды, px, локальные дубли
> кнопок/карточек) запрещена.

---

## 1. Иерархия источников

| Уровень | Где | Что задаёт |
|---|---|---|
| Макет (референс) | `stitch_website_redesign_audit/` (48 экранов + `avpdev_design_system.md`) | Внешний вид, состав блоков, состояния |
| **Токены** | `src/styles/tokens.css` | Цвета, типографика, отступы, радиусы, моция, слои |
| База | `src/styles/design-system.css` | Контейнер, ритм секций, текстовые роли, сетки, a11y |
| Примитивы | `src/components/ui/*.astro` | Кнопки, карточки, поля, бейджи, оглавление, аккордеон |
| Каркас | `Header.astro`, `MobileNav.astro`, `Footer.astro` | Шапка, bottom sheet, подвал |
| Данные | `src/lib/nav.ts`, `src/i18n/ui.ts`, `src/content/*` | Ссылки, подписи, тексты, кейсы, статьи |

Если макет и этот документ расходятся — прав этот документ (он фиксирует реализацию).
Если расходится требование манифеста и этот документ — правится манифест.

---

## 2. Файлы стилей и порядок загрузки

Порядок в `src/layouts/BaseLayout.astro` менять нельзя:

1. `styles/tokens.css` — переменные (без селекторов компонентов);
2. `styles/style.css`, `styles/trust.css`, `styles/case-study.css`, `styles/blog.css` — legacy-слой (уменьшается по мере переноса страниц);
3. `styles/design-system.css` — база дизайн-системы;
4. `styles/retro.css` — ретро-тема (переопределяет токены внутри `html.retro-mode`).

Стили компонентов живут внутри `.astro`-компонентов (scoped) и используют **только** токены.
Новые глобальные классы (`ds-*`) допускаются только в `design-system.css`.

---

## 3. Токены

Все значения — CSS-переменные с префиксом `--ds-`. Компонент не должен содержать
`#hex`, `rgb()` и «магические» px: только `var(--ds-…)`.

### 3.1 Цвета (семантика)

| Токен | Dark | Light | Назначение |
|---|---|---|---|
| `--ds-color-primary` | `#F97316` | `#FF8C00` | Главный акцент: CTA, активные состояния, акцентные слова |
| `--ds-color-primary-hover` | `#EA580C` | `#EA580C` | Hover основного акцента |
| `--ds-color-primary-soft` | `#FF8D4B` | `#F97316` | Мягкий акцент (градиенты legacy) |
| `--ds-color-on-primary` | `#1A0B00` | `#18181B` | Текст на акценте |
| `--ds-color-primary-container` | `#3B1805` | `#FFE8DC` | Подложка акцентного блока |
| `--ds-color-on-primary-container` | `#FFDCC7` | `#B83200` | Текст на подложке |
| `--ds-color-bg` / `--ds-color-surface` | `#090A0F` | `#FAFAFA` | Канва страницы |
| `--ds-color-surface-low` | `#101219` | `#F4F4F5` | Подложка секции/капсулы навигации |
| `--ds-color-surface-container` | `#151821` | `#FFFFFF` | Карточка, поле, кнопка-иконка |
| `--ds-color-surface-high` | `#1D212D` | `#E4E4E7` | Hover поверхности, превью-подложка |
| `--ds-color-on-surface` | `#F4F4F6` | `#18181B` | Основной текст |
| `--ds-color-on-surface-variant` | `#A3AAB8` | `#3F3F46` | Вторичный текст, подписи |
| `--ds-color-outline` | `#343B4D` | `#D4D4D8` | Границы полей и вторичных кнопок |
| `--ds-color-outline-variant` | `#232836` | `#E4E4E7` | Hairline-границы карточек и секций |
| `--ds-color-success/warning/error` | `#22C55E` / `#F59E0B` / `#EF4444` | те же | Статусы и ошибки форм |

Правила:

- акцент — **единственный** цвет-акцент; неоновые свечения, glow и цветные градиенты
  вокруг иконок запрещены (исключение — кнопка РЕТРО ▶, токены `--ds-retro-*`);
- глубина передаётся ступенькой поверхности + `1px` границей, не тенями;
- новых оттенков не добавлять: сначала токен здесь, потом использование.

### 3.2 Типографика

Шрифты (self-hosted через `@fontsource-variable`):

| Роль | Шрифт | Токен |
|---|---|---|
| Заголовки, названия | **Onest** | `--ds-font-display` / `--ds-font-headline` / `--ds-font-title` |
| Текст, подписи, кнопки | **Inter** | `--ds-font-body` / `--ds-font-label` |
| Теги, стек, счётчики, хлебные крошки | **JetBrains Mono** | `--ds-font-mono` |

Роли (классы из `design-system.css`) — единственный способ задать текстовый стиль:

| Класс | Размер / интерлиньяж / вес | Применение |
|---|---|---|
| `.ds-display-lg` | 32/38 → 48/54, 800 | H1 главной и лендингов |
| `.ds-headline-lg` | 28/34 → 36/42, 700 | H2 секций |
| `.ds-headline-md` | 22/28, 700 | H2 внутри карточек, документы |
| `.ds-title-md` | 18/24, 600 | H3 карточек, названия проектов |
| `.ds-body-lg` | 16/26, 400 | Лид-абзац |
| `.ds-body-md` | 14/22, 400 | Основной текст |
| `.ds-label-lg` | 14/20, 600 | Кнопки, названия полей |
| `.ds-label-sm` | 12/16, 500 + 0.25px | Моно-метки: стек, даты, крошки, бейджи |

Модификаторы: `.ds-accent` (акцентный цвет), `.ds-muted` (вторичный), `.ds-mono`.

Длинные тексты из Markdown (кейсы, статьи, документы) оборачиваются в `.ds-prose`:
внутри заданы h2/h3, абзацы, списки, ссылки, `pre/code`, таблицы и цитаты.
Таблицы на мобильных скроллятся внутри блока, страница горизонтальный скролл не получает.

### 3.3 Отступы и сетка

`--ds-gutter-xs|sm|md|lg|xl` = 4 / 8 / 16 / 24 / 32 px.
`--ds-section` = 72px (desktop), `--ds-section-mobile` = 48px.
`--ds-page-margin` = 24px, `--ds-container` = 1200px.

Классы: `.ds-container`, `.ds-section` (+ `--flush`), `.ds-stack` (+ `--xs…--xl`),
`.ds-row`, `.ds-baseline-row`, `.ds-grid--2`, `.ds-grid--3`.

### 3.4 Радиусы

`--ds-radius-sm` 6px · `--ds-radius` 10px · `--ds-radius-md` 12px · `--ds-radius-lg` 16px ·
`--ds-radius-xl` 24px · `--ds-radius-full` 9999px.

Назначение: `--ds-radius-control` (pill) — кнопки и фильтры, `--ds-radius-card` (16px) —
карточки и формы, `--ds-radius-input` (10px) — поля.

### 3.5 Моция

`--ds-transition-state` (150ms ease-out) — цвет, граница, прозрачность, transform;
`--ds-duration-surface` (240ms `cubic-bezier(0.2,0,0,1)`) — появление поверхностей
(bottom sheet, панели). При `prefers-reduced-motion` всё отключается глобально.

### 3.6 Слои

`--ds-z-header` 100 · `--ds-z-drawer` 200 · `--ds-z-modal` 300 · `--ds-z-toast` 400.

---

## 4. Компоненты

| Компонент | Варианты / props | Где используется |
|---|---|---|
| `ui/Icon.astro` | `name`, `size`, `stroke`, `label` | Все иконки интерфейса (inline SVG) |
| `ui/Logo.astro` | `href`, `size`, `label` | Шапка, bottom sheet, подвал |
| `ui/Button.astro` | `variant`: primary/secondary/ghost/retro/link · `size`: sm/md · `href`/`type` · `icon`, `iconPosition`, `full` | Все CTA и кнопки |
| `ui/IconButton.astro` | `icon` (или слот), `label`, `variant`: surface/ghost/primary, `size` | Утилиты шапки, соцсети, закрытие меню |
| `ui/Card.astro` | `variant`: elevated/action/interactive/plain · `padding` · `href` · слоты `media`, default, `footer` | Карточки проектов, услуг, статей, принципов |
| `ui/Badge.astro` | `variant`: outline/accent/solid/muted/status | Стек, платёжные методы, счётчики |
| `ui/SectionHeader.astro` | `title`, `accent`, `description`, `actionLabel`+`actionHref`, `as` | Заголовки секций (выравнивание влево) |
| `ui/Breadcrumbs.astro` | `items: {label, href?}[]` | Все внутренние страницы |
| `ui/Field.astro` | `name`, `label`, `type`/`as="textarea"`, `icon`, `hint`, `error`, `required` | Формы: контакты, бриф, быстрая заявка |
| `ui/Checkbox.astro` | `name`, `required`, слот подписи | Согласие с политикой |
| `ui/ChoiceGroup.astro` | `name`, `legend`, `type`: radio/checkbox, `options`, `other`, `columns` | Бриф: тип проекта, бюджет, сроки, поддержка |
| `ui/ChipGroup.astro` | `groupId`, `items`, `active`, `label` | Фильтры: проекты, услуги, блог, FAQ |
| `ui/Accordion.astro` | `items: {id, question, answer, tags?}[]`, `name`, `openId`, `filterGroup` | FAQ, раскрывающиеся блоки |
| `ui/Toc.astro` | `items`, `title`, `mobileTitle`, `progressLabel` | Статья блога, юридические документы |
| `ui/ThemeToggle.astro` | `label` | Шапка (desktop) |
| `sections/shared/ContactSection.astro` | — (CTA + форма) | Главная, услуги |
| `sections/shared/ContactForm.astro` | `class?` | Быстрое сообщение: главная, услуги, контакты |
| `blog/BlogCard.astro` | `post`, `lang`, `withMedia`, `showTags`, `filterGroup` | Лента блога, связанные статьи |
| `layouts/LegalDocLayout.astro` | `entry`, `lang`, `Content`, `headings` | Юридические документы |
| `layouts/ArticleLayout.astro` | `post`, `Content`, `headings`, `related`, `schema` | Страница статьи |
| `project/ProjectCard.astro` | `project`, `lang`, `name`/`summary` (переопределение), `withMedia`, `showCta`, `filterGroup` | Каталог проектов, главная, связанные кейсы |
| `Header.astro` | `translationSlug` | Все страницы |
| `MobileNav.astro` | `translationSlug` | Все страницы (bottom sheet) |
| `Footer.astro` | — | Все страницы |

### 4.1 Правила использования

1. Кнопки/карточки/поля **не размечаются вручную** на страницах — только примитивы.
2. Внутри карточки тексты размечаются ролями (`.ds-title-md`, `.ds-body-md`, `.ds-label-sm`).
   Заголовок, который подсвечивается при hover, получает класс `ds-card__title`.
3. Ссылка-действие («Все проекты →») — `Button variant="link"` или `.ds-link`.
4. Иконка внутри кнопки задаётся `icon`, а не отдельным `<svg>` в разметке.
5. Хлебные крошки есть на каждой внутренней странице (последний пункт — текущая страница).

---

## 5. Интерактивные состояния (динамика вместо «нажатого» макета)

В макетах часть элементов показана активной для демонстрации. В коде так нельзя.

| Элемент | Механика | Контракт |
|---|---|---|
| Пункты навигации / футера | `aria-current="page"` по текущему пути | `Header.astro` (`isActive()`) |
| Переключатель RU/EN | Подсвечивается текущая локаль | `LanguageSwitcher.astro` |
| Переключатель темы | `html.dark-theme` / `html.light-theme`, запоминается в `localStorage.theme` | `ThemeToggle.astro` + `scripts/main.ts` |
| РЕТРО ▶ | `html.retro-mode`, запоминается в `localStorage.theme_mode` | `scripts/main.ts` + `retro.css` |
| Фильтры-чипы | Клик переносит `aria-pressed`, список фильтруется | `ui/ChipGroup.astro` + `scripts/ui/chips.ts` |
| Аккордеон | Нативный `<details>`, закрыт по умолчанию | `ui/Accordion.astro` |
| Оглавление | Desktop sticky + активный пункт и прогресс чтения; Mobile sticky-плашка с процентом, полосой прогресса и быстрым переходом | `ui/Toc.astro` + `scripts/ui/toc.ts` |
| Выбор в брифе | radio/checkbox-группы, вариант «Свой» разворачивает поле | реализуется в `brief` по этому контракту |

### 5.1 Контракт фильтров

```html
<div data-chip-group="projects">
  <button data-chip="all" aria-pressed="true">Все</button>
  <button data-chip="ai" aria-pressed="false">AI и ML</button>
</div>

<article data-filter-group="projects" data-filter-tags="ai,erp">…</article>
```

`chips.ts` сам переключает `aria-pressed`, скрывает несовпадающие элементы
(ставит `hidden` + `aria-hidden`) и публикует `chips:change` с `{ groupId, value }`.
Странице не нужен собственный JS фильтрации.

---

## 6. Темы

- **Dark** — основная, по умолчанию (`html.dark-theme`, фон `#090A0F`).
- **Light** — `html.light-theme`, фон `#FAFAFA`.
- **Retro** — `html.retro-mode` (+ `dark-theme`), токены в `retro.css`; сохраняется
  полностью (аркады, терминал, музыка, CRT). Ретро не дублирует разметку страниц.

Добавление новой темы = блок переопределений токенов под новым классом на `html`.
Единственное исключение — ретро-глифы и шрифты (Orbitron / Press Start 2P), они
подключаются только в ретро-режиме.

**Правило загрузки темы.** Класс темы и цвет фона `html` выставляются inline-скриптом
в начале `<head>` (до CSS и первой отрисовки), иначе при сохранённой светлой теме
виден тёмный кадр. При навигации с view transitions классы/фон переносятся на новую
страницу в `astro:before-swap` — иначе новая страница приходит с серверным
`dark-theme` и происходит цветовое мерцание (в том числе при смене языка).

**Ретро — это тема, а не отдельный сайт.** Разметка общая. `retro.css` переопределяет
и legacy-переменные, и семантические токены `--ds-*` (цвет, радиусы, шрифты, тени),
поэтому любой новый компонент на `Button`/`Card`/`Field` автоматически получает
ретро-вид. Фичи ретро (аркады, терминал, музыка, CRT, ачивки, God Mode, аркадный HUD) живут
в том же слое отдельными блоками; HUD и synthwave-сетка вынесены в
`src/components/retro/*`, чтобы подключаться компонентом в любой hero.
Выносить ретро в отдельные страницы/сборку не нужно и запрещено.

---

## 7. Иконки

- Только `ui/Icon.astro` (inline SVG, `currentColor`, 24×24 сетка).
- Новая иконка = новый ключ в `Icon.astro` (одно место), затем использование по имени.
- FontAwesome (`src/components/Icon.astro`, CDN) — **legacy**, допустим только там, где
  ещё не перенесён слой (иконки стека в старых секциях) и в ретро-кнопке; новые страницы
  его не используют.

---

## 8. Контент, ссылки и локализация

- Пункты меню, контакты, реквизиты, платёжные методы, география — только `src/lib/nav.ts`.
- Подписи интерфейса — `src/i18n/ui.ts` (RU и EN обязательны).
- Кейсы, статьи, документы — `src/content/*` (коллекции Astro).
- В разметке нет «магических» строк: если строка нужна в двух местах — она в данных.
- Цифры и цены — «ознакомительные» до синхронизации с реальными данными (см. DESIGN_MANIFEST.md §4).

---

## 9. Доступность и качество

- Контраст текста ≥ 4.5:1 (вторичный текст — только для подписей).
- `:focus-visible` — акцентная обводка 2px (глобально в `design-system.css`).
- Все интерактивные элементы доступны с клавиатуры; мобильное меню удерживает фокус.
- Иконки-кнопки всегда с `aria-label`; декоративные иконки — `aria-hidden`.
- Нет горизонтального скролла на 390px и 1280px+.
- `prefers-reduced-motion` уважается.
- Тексты не обрезаются и не выходят за границы на 390px (проверять на реальном контенте).

---

## 10. Чек-лист ревью компонента/страницы

- [ ] Нет `#hex`, `rgb()`, произвольных px и локальных градиентов в разметке/стилях страницы.
- [ ] Использованы примитивы (`Button`, `Card`, `Field`, `Badge`, `Breadcrumbs`) вместо копий.
- [ ] Тексты размечены ролями (`.ds-display-lg`, `.ds-body-md`, …), а не «голыми» `<h1>`.
- [ ] Активные состояния вычисляются, а не захардкожены.
- [ ] Ссылки/подписи из `nav.ts` / `i18n/ui.ts`; RU и EN заполнены.
- [ ] Проверены Dark, Light, Retro; 390px и 1280px; клавиатура и `prefers-reduced-motion`.
- [ ] `bunx astro check` и `bunx astro build` проходят без ошибок.
