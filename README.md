# Tural Nazarlou — Portfolio

Personal portfolio of Tural Nazarlou, designer and creative developer based in Copenhagen. A fast, framework-free single-page site built around a live WebGL grain field, editorial typography, and restrained motion.

## Highlights

- **Live WebGL background** — a fragment-shader orb and grain field that shifts its mood on every page and reacts to clicks and pointer movement.
- **Signal Lab** — an interactive page for tuning the field in real time (presets, sliders, reseeding).
- **Smooth, considered motion** — GSAP transitions, Lenis smooth scrolling, and staggered reveals, all disabled under `prefers-reduced-motion`.
- **Dark / light themes and a monospaced type mode** — persisted in `localStorage`.
- **Custom cursor**, keyboard shortcuts (`T` for theme, `M` for monospace), and a skip link for keyboard users.
- **Client-side routing** — history API navigation with animated page transitions and a styled not-found page.
- **Self-hosted fonts** via Fontsource (Manrope and Geist Mono), so there are no third-party font requests at runtime.
- **Full-viewport, responsive layout** with no images to load: all project artwork is generated as inline SVG.

## Tech stack

| Layer | Choice |
| --- | --- |
| Build tool | [Vite](https://vite.dev) 8 |
| Language | TypeScript (strict) |
| Animation | [GSAP](https://gsap.com) |
| Scrolling | [Lenis](https://github.com/darkroomengineering/lenis) |
| Fonts | `@fontsource-variable/manrope`, `@fontsource-variable/geist-mono` |
| UI | Vanilla DOM + CSS (no framework) |
| Graphics | WebGL2 fragment shaders, inline SVG |

## Getting started

Requires Node.js 24 (declared in `package.json` under `engines`).

```bash
npm install
npm run dev      # http://127.0.0.1:5173
```

Other scripts:

```bash
npm run build    # type-check with tsc, then build to dist/
npm run preview  # serve the production build at http://127.0.0.1:4173
```

## Routes

The app is a single-page application; every route is rendered on the client and served from `index.html`.

| Path | Page |
| --- | --- |
| `/` | Home |
| `/work` | Selected work list |
| `/work/:slug` | Project case study |
| `/about` | About and recognition |
| `/lab` | Signal Lab |
| `/contact` | Contact details |
| `*` | Not found |

Current case studies: `lumen-archive`, `aster-radio`, `serein`, `mono-no-04`, `northbound`.

## Project structure

```
.
├── index.html              # Shell: header, nav, theme controls, loader, #app mount
├── vercel.json             # Vercel build settings, SPA rewrites, asset caching
├── vite.config.ts
├── public/
│   └── favicon.svg
└── src/
    ├── main.ts             # Boot, router, navigation, theme, loader
    ├── art.ts              # Inline SVG artwork for each project
    ├── data/
    │   ├── site.ts         # Name, role, email, socials, bio, nav items
    │   └── projects.ts     # Case study content and stats
    ├── lib/
    │   ├── background.ts   # GrainField: WebGL renderer, moods, lab presets
    │   ├── shader.ts       # Vertex and fragment shaders
    │   ├── cursor.ts       # Custom pointer
    │   └── types.ts
    ├── pages/              # HTML templates + mount logic per page
    └── styles/             # base, shell, pages, work, lab, responsive
```

## Editing content

- **Site details, socials, bio, awards** — `src/data/site.ts`. Social links currently point to the platform home pages; replace them with real profile URLs before launch.
- **Projects and case studies** — `src/data/projects.ts`. Each entry defines a `slug`, copy, stats, and `artAlt`; the route `/work/:slug` is generated from it.
- **Project artwork** — `src/art.ts`, one SVG composition per slug.
- **Background moods and lab presets** — `MOODS` and `LAB_PRESETS` in `src/lib/background.ts`.

## Deployment

The repository is ready for [Vercel](https://vercel.com):

1. Push the repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected settings (Vite, build command `npm run build`, output directory `dist`) and deploy. No environment variables are needed.

`vercel.json` configures the framework preset, build command, and output directory, rewrites every non-asset path to `/index.html` so deep links such as `/work/lumen-archive` work on refresh, and sets long-lived immutable caching on the hashed files in `/assets`.

Any static host that supports SPA fallback works too: build with `npm run build` and serve `dist/` with all unknown paths routed to `index.html`.

## Accessibility notes

- Semantic landmarks, a skip link, visible focus styles, and `aria-current` on the active nav item.
- Decorative background, cursor, and loader elements are hidden from assistive technology.
- Motion is skipped when `prefers-reduced-motion: reduce` is set; the loader is bypassed entirely.
- `<noscript>` provides an email contact when JavaScript is unavailable.

---

© 2026 Tural Nazarlou. All project names and case study details are illustrative portfolio content.
