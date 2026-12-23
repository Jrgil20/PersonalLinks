# PersonalLinks

Minimalist personal landing page for **Jesús Gil**, built with [Astro](https://astro.build). It collects the main professional links in one fast, responsive, static page with animated background, accessible focus states and validated configuration data.

**Live site:** [https://jrgil20.github.io/PersonalLinks/](https://jrgil20.github.io/PersonalLinks/)

## Features

- **Modern, minimal design** with animated gradient background and floating particles
- **Responsive layout** for mobile, tablet and desktop
- **Single source of truth** for profile data, links, site metadata and theme in `src/config/personal.ts`
- **Hardened configuration** validated at build time (HTTPS/mailto only, email format, known icons, duplicate detection, required fields)
- **SEO and structured data** (canonical URL, Open Graph, Twitter cards, Schema.org `Person`)
- **Accessibility**: semantic landmarks, ARIA labels, visible focus states and `prefers-reduced-motion` support
- **Static output**: no client-side JavaScript, only HTML and CSS
- **Automated quality checks** in CI: lint, type-check, tests and production build

## Tech Stack

- [Astro 7](https://docs.astro.build)
- TypeScript
- Vitest
- ESLint + Prettier

## Requirements

- Node.js `>=22.23.4`
- npm

## Quick Start

```bash
git clone https://github.com/Jrgil20/PersonalLinks.git
cd PersonalLinks
npm ci
npm run dev
```

Open [http://localhost:4321/PersonalLinks/](http://localhost:4321/PersonalLinks/) to view the site.

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # CI: lint, type-check, tests, build and GitHub Pages deploy
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── AnimatedBackground.astro
│   │   ├── Footer.astro
│   │   ├── ProfileSection.astro
│   │   ├── SocialLinks.astro
│   │   └── icons.ts               # Local SVG icon catalogue and helpers
│   ├── config/
│   │   └── personal.ts            # Personal data, links, site metadata, theme and validation
│   ├── layouts/
│   │   └── Layout.astro           # HTML head, SEO, structured data and global styles
│   ├── pages/
│   │   └── index.astro
│   └── tests/
│       └── config.test.ts
├── astro.config.mjs
├── package.json
└── vitest.config.ts
```

## Configuration

All editable content lives in [`src/config/personal.ts`](src/config/personal.ts).

### Personal information

```ts
export const personalInfo: PersonalInfo = {
  name: 'JESUS GIL',
  title: 'Software Engineer · Backend & AI Systems',
  profileImage: 'https://avatars.githubusercontent.com/u/131034722?v=4',
  profileImageAlt: 'Portrait of Jesús Gil'
};
```

### Social links

```ts
export const socialLinks: SocialLink[] = [
  {
    name: 'GITHUB',
    description: 'Code and open source',
    url: 'https://github.com/Jrgil20',
    icon: 'github',
    external: true
  }
];
```

Supported icons live in `src/components/icons.ts` (`linkedin`, `portfolio`, `github`, `collaboration`, `telegram`). To add a new one:

1. Add its SVG entry to `socialIcons` in `src/components/icons.ts`.
2. Use that icon name in `socialLinks`.
3. Run `npm test` to confirm the configuration still validates.

### Site metadata and theme

- `siteConfig` controls `language`, `locale`, `author` and the optional `twitterHandle`.
- `themeConfig` defines the color palette and animation timing; values are applied as CSS custom properties in `Layout.astro`.
- Canonical URL, Open Graph metadata and JSON-LD structured data are derived from these values and `socialLinks` instead of being duplicated in the layout.

### Data validation

`validateConfig()` runs unit tests and `assertValidConfig()` runs during the Astro build, so invalid data fails the build instead of being published. It rejects, among other things:

- non-`https` URLs, `javascript:`/`data:` URLs and malformed `mailto:` addresses
- invalid email addresses
- unknown icon names
- empty required fields
- duplicate link names or URLs
- invalid language/locale tags or Twitter handles

The profile image and all social links must use `https://`; the contact link must be a valid `mailto:` address without query string or fragment.

## Development Commands

| Command                 | Action                                              |
| :---------------------- | :-------------------------------------------------- |
| `npm ci`                | Install locked dependencies                          |
| `npm run dev`           | Start local dev server at `localhost:4321`           |
| `npm run build`         | Build production site to `./dist/`                   |
| `npm run preview`       | Preview the production build locally                 |
| `npm test`              | Run unit tests once                                  |
| `npm run test:watch`    | Run tests in watch mode                              |
| `npm run test:coverage` | Run tests with V8 coverage                           |
| `npm run validate`      | Type-check TypeScript with `tsc --noEmit`            |
| `npm run lint`          | Run ESLint                                           |
| `npm run format`        | Format files with Prettier                           |

## Deployment

### GitHub Pages (default)

Pushing to `main` triggers `.github/workflows/deploy.yml`, which runs lint, type-check, tests and build before deploying `dist/` to GitHub Pages.

The default `site` and `base` values in `astro.config.mjs` target the project site:

- `site`: `https://jrgil20.github.io`
- `base`: `/PersonalLinks`

`Layout.astro` uses `import.meta.env.BASE_URL` for the favicon and `Astro.site` for canonical/SEO URLs, so assets and metadata work under the project subpath.

### Root domain (Netlify, Vercel, Cloudflare Pages)

Set these environment variables at build time to override the defaults:

```bash
SITE_URL=https://your-domain.example
BASE_PATH=/
```

Build command: `npm run build` — output directory: `dist`.

## License

Released under the [MIT License](LICENSE).
