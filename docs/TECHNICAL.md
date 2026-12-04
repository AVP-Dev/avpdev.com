# Technical Specifications

[🏠 Home](../README.md) | [🇷🇺 Russian Version](./TECHNICAL.ru.md)

---

> [!IMPORTANT]
> **Architectural Paradigm**: This project emphasizes extreme decoupling, built-in type-safety via Astro Content Collections, and stateless integrations. This completely removes the need for a database or backend administration panel, dramatically shrinking the attack surface while maintaining full interactivity and content dynamism.

## 🎨 Design System

Visual layer is token-driven: `src/styles/tokens.css` (semantic CSS variables, dark/light/retro),
`src/styles/design-system.css` (layout, typography roles, a11y), `src/components/ui/*` (primitives).
Navigation, contacts and payment metadata live in `src/lib/nav.ts`.

- Canon: `docs/DESIGN_SYSTEM.md`
- Migration order & acceptance: `docs/DESIGN_MANIFEST.md`

Do not add raw hex/px values or duplicate button/card markup in pages.

## 🧩 Architectural Topology

The data flow is strictly unilateral, securing environment variables and executing sensitive operations purely on the server side.

```mermaid
graph TD
    A["Client Browser"] -->|HTTP/HTTPS| B["Nginx / Reverse Proxy"]
    B --> C["Docker Container (Astro App)"]
    
    subgraph "Server-Side Infrastructure"
      C -->|Pre-rendered Pages| D["Astro SSG Engine"]
      C -->|Dynamic API Routes| E["Astro Bun SSR"]
      E -->|Data Validation| F["Zod Schema Validator"]
      F -->|Sanitization| G["HTML Sanitizer"]
    end
    
    G -->|Secure POST Request| H["Telegram API"]
    
    subgraph "Content Management"
      D -.-> I["Astro Content Collections (Markdown/MDX)"]
    end
```

## 🔐 Security Architecture

1. **XSS Protection**: All user inputs in forms are automatically sanitized via server-side logic (`sanitize-html`) running on the Astro Bun backend to prevent script injection.
2. **Environment Masking**: Internal keys (`BOT_TOKEN`, `CHAT_ID`) are rigorously masked. The client is completely unaware of these values.
3. **Container Isolation**: The multi-stage Dockerfile utilizes Bun Alpine, enforcing a root-less execution protocol at runtime for operational security.

## 🚀 CLI Commands

To replicate this environment locally, follow the standards below:

```bash
# Package manager standard
bun install

# Start development server
bun run dev

# Build for production
bun run build

# Run TypeScript/Astro type checks
bun run check
```

## ⚡ Build caching

The Dockerfile uses BuildKit cache mounts for Bun packages and `node_modules/.astro`. Astro incremental builds are enabled for `getStaticPaths()` routes with a `cacheKey`: unchanged pages can be copied from the previous build, while changed pages are rendered again. The first build after enabling the cache is a full build.

For this to persist, Coolify must reuse the same BuildKit builder/cache between deployments. If a new builder is created for every build, cache mounts start empty. Changes to shared components invalidate dependent pages; ordinary static routes without `getStaticPaths()` are still built every time.

**Watch out:** a change that only touches CSS does not invalidate the cached HTML, so a local build can keep linking the previous `_astro/*.css` hash and you will test stale styles. When verifying style-only changes locally, build clean (`rm -rf dist node_modules/.astro`). CI/Docker builds from a fresh checkout, so production is not affected.

## 🚢 CI/CD Deployment Flow

```mermaid
sequenceDiagram
    participant Dev as "Developer"
    participant GH as "GitHub (main)"
    participant Coolify as "Coolify CI/CD"
    participant Server as "Production Server"

    Dev->>GH: push commit
    GH->>Coolify: Webhook trigger
    Coolify->>Server: Pull code & build Docker image
    Server-->>Coolify: Build successful
    Coolify->>Server: Deploy new container (Zero-Downtime)
```

---

<br />
<p align="center">
  <a href="https://avpdev.com/en/"><b>Alexios Odos</b></a>
  &nbsp;|&nbsp;
  <a href="https://avpdev.com/ru/"><b>Aliaksei Patskevich</b></a>
  <br />
  <sub>
    <b>Software Engineer</b> • Code, Design & AI
    <br />
    <a href="https://github.com/AVP-Dev">GitHub</a> &bull; <a href="https://t.me/AVP_Dev">Telegram</a>
  </sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" />
  <br />
  <img src="https://img.shields.io/badge/Figma-F24E1E?style=flat-square&logo=figma&logoColor=white" />
  <img src="https://img.shields.io/badge/Autodesk_Fusion_360-0696D7?style=flat-square&logo=autodesk&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/Zod-3068B7?style=flat-square&logo=zod&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-336791?style=flat-square&logo=postgresql&logoColor=white" />
</p>

