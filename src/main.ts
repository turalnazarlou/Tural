import '@fontsource-variable/manrope';
import '@fontsource-variable/geist-mono';
import 'lenis/dist/lenis.css';
import './styles/index.css';

import { gsap } from 'gsap';
import Lenis from 'lenis';

import { GrainField } from './lib/background';
import { initCursor } from './lib/cursor';
import type { PageContext } from './lib/types';
import { getProject, projects } from './data/projects';
import { aboutHtml } from './pages/about';
import { contactHtml, mountContact } from './pages/contact';
import { homeHtml } from './pages/home';
import { labHtml, mountLab } from './pages/lab';
import { notFoundHtml } from './pages/notFound';
import { mountProject, projectHtml } from './pages/project';
import { mountWork, workHtml } from './pages/work';

interface ResolvedRoute {
  page: 'home' | 'work' | 'project' | 'about' | 'lab' | 'contact' | 'notfound';
  navPath: string | null;
  mood: string;
  metaIndex: string;
  title: string;
  html: string;
  mount?: (root: HTMLElement, ctx: PageContext) => void | (() => void);
}

const rootEl = document.documentElement;
const app = document.getElementById('app');
if (!app) throw new Error('Missing #app container.');

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const backgroundEl = document.getElementById('background');
if (!backgroundEl) throw new Error('Missing #background container.');

const background = new GrainField(backgroundEl);
const previewLayer = document.getElementById('preview-layer');
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.site-nav a'));
const metaIndexEl = document.querySelector<HTMLElement>('[data-meta-index]');
const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
const themeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-theme-set]'));
const monoButton = document.querySelector<HTMLButtonElement>('[data-mono-toggle]');

/* -------------------------------------------------------------------------- */
/*  Smooth scrolling                                                          */
/* -------------------------------------------------------------------------- */

let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.4,
    autoRaf: false,
  });
  gsap.ticker.add((time) => {
    lenis?.raf(time * 1000);
  });
}

function resetScroll(): void {
  window.scrollTo(0, 0);
  lenis?.scrollTo(0, { immediate: true, force: true });
  requestAnimationFrame(() => lenis?.resize());
}

/* -------------------------------------------------------------------------- */
/*  Theme, typography, clock                                                  */
/* -------------------------------------------------------------------------- */

let mono = rootEl.classList.contains('is-mono');

function applyTheme(theme: 'light' | 'dark', persist = true): void {
  rootEl.dataset.theme = theme;
  themeButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.themeSet === theme));
  });
  themeMeta?.setAttribute('content', theme === 'dark' ? '#0a0a0a' : '#e9e8e4');
  if (persist) {
    try {
      localStorage.setItem('mv-theme', theme);
    } catch {
      /* Storage can be blocked; the in-memory theme still applies. */
    }
  }
}

function applyMono(next: boolean, persist = true): void {
  mono = next;
  rootEl.classList.toggle('is-mono', mono);
  monoButton?.setAttribute('aria-pressed', String(mono));
  background.setMono(mono);
  if (persist) {
    try {
      localStorage.setItem('mv-mono', mono ? '1' : '0');
    } catch {
      /* Ignore blocked storage. */
    }
  }
  requestAnimationFrame(() => lenis?.resize());
}

applyTheme(rootEl.dataset.theme === 'light' ? 'light' : 'dark', false);
applyMono(mono, false);

themeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const value = button.dataset.themeSet;
    if (value === 'light' || value === 'dark') applyTheme(value);
  });
});

monoButton?.addEventListener('click', () => applyMono(!mono));

const clockFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Copenhagen',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function updateClock(): void {
  const text = clockFormatter.format(new Date());
  document.querySelectorAll<HTMLElement>('[data-clock]').forEach((element) => {
    if (element.textContent !== text) element.textContent = text;
  });
}

window.setInterval(updateClock, 1000);
updateClock();

/* -------------------------------------------------------------------------- */
/*  Routing                                                                   */
/* -------------------------------------------------------------------------- */

function normalizePath(raw: string): string {
  let path = raw.split('?')[0]?.split('#')[0] || '/';
  try {
    path = decodeURIComponent(path);
  } catch {
    /* Keep the raw path when it is not valid percent-encoding. */
  }
  if (!path.startsWith('/')) path = `/${path}`;
  path = path.replace(/\/{2,}/g, '/');
  if (path.length > 1) path = path.replace(/\/+$/, '');
  if (path === '/index.html') path = '/';
  return path || '/';
}

function resolveRoute(rawPath: string): ResolvedRoute {
  const path = normalizePath(rawPath);

  if (path === '/') {
    return {
      page: 'home',
      navPath: '/',
      mood: 'home',
      metaIndex: '01 / 05',
      title: 'Tural Nazarlou — Designer & Creative Developer',
      html: homeHtml(),
    };
  }

  if (path === '/work') {
    return {
      page: 'work',
      navPath: '/work',
      mood: 'work',
      metaIndex: '02 / 05',
      title: 'Selected Work — Tural Nazarlou',
      html: workHtml(),
      mount: mountWork,
    };
  }

  const projectMatch = path.match(/^\/work\/([^/]+)$/);
  if (projectMatch) {
    const project = getProject(projectMatch[1] ?? '');
    if (project) {
      return {
        page: 'project',
        navPath: '/work',
        mood: 'project',
        metaIndex: `02 / 05 · ${project.index} / 0${projects.length}`,
        title: `${project.title} — Tural Nazarlou`,
        html: projectHtml(project),
        mount: mountProject,
      };
    }
  }

  if (path === '/about') {
    return {
      page: 'about',
      navPath: '/about',
      mood: 'about',
      metaIndex: '03 / 05',
      title: 'About — Tural Nazarlou',
      html: aboutHtml(),
    };
  }

  if (path === '/lab') {
    return {
      page: 'lab',
      navPath: '/lab',
      mood: 'lab',
      metaIndex: '04 / 05',
      title: 'Signal Lab — Tural Nazarlou',
      html: labHtml(),
      mount: mountLab,
    };
  }

  if (path === '/contact') {
    return {
      page: 'contact',
      navPath: '/contact',
      mood: 'contact',
      metaIndex: '05 / 05',
      title: 'Contact — Tural Nazarlou',
      html: contactHtml(),
      mount: mountContact,
    };
  }

  return {
    page: 'notfound',
    navPath: null,
    mood: 'notfound',
    metaIndex: '— / 05',
    title: 'Page not found — Tural Nazarlou',
    html: notFoundHtml(),
  };
}

let currentCleanup: void | (() => void);
let transitioning = false;
let queuedNavigation: { href: string; options: NavigateOptions } | null = null;

interface NavigateOptions {
  push?: boolean;
  initial?: boolean;
  force?: boolean;
}

function clearPreview(): void {
  if (!previewLayer) return;
  previewLayer.innerHTML = '';
}

function updateShell(route: ResolvedRoute): void {
  navLinks.forEach((link) => {
    const item = link.parentElement;
    if (!item) return;
    const selected = route.navPath !== null && link.getAttribute('href') === route.navPath;
    item.classList.toggle('is-selected', selected);
    if (selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  if (metaIndexEl) metaIndexEl.textContent = route.metaIndex;
  document.title = route.title;
}

function renderRoute(route: ResolvedRoute): void {
  if (typeof currentCleanup === 'function') currentCleanup();
  currentCleanup = undefined;

  clearPreview();
  app!.innerHTML = route.html;
  currentCleanup = route.mount?.(app!, { background, reduced });

  updateShell(route);
  resetScroll();
  updateClock();
}

function animateIn(): void {
  const items = Array.from(app!.querySelectorAll<HTMLElement>('[data-reveal], [data-line]'));
  if (!items.length || reduced) return;

  gsap.fromTo(
    items,
    { y: 18, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.85,
      stagger: 0.045,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    },
  );
}

/* -------------------------------------------------------------------------- */
/*  Loader                                                                    */
/* -------------------------------------------------------------------------- */

const loaderEl = document.getElementById('loader');
const loaderBar = document.getElementById('loader-bar');
const loaderCount = document.getElementById('loader-count');

let loaderDone = reduced || !loaderEl;
let pendingReveal = false;
let loaderTimeline: gsap.core.Timeline | null = null;

function revealPending(): void {
  if (!pendingReveal) return;
  pendingReveal = false;
  animateIn();
}

function resetFocusStart(): void {
  // Browser tab order otherwise resumes after the dismissed loader overlay;
  // focusing and blurring the root element restarts it at the skip link.
  document.body.tabIndex = -1;
  document.body.focus({ preventScroll: true });
  document.body.removeAttribute('tabindex');
  document.body.blur();
}

function finishLoader(): void {
  if (loaderDone) return;
  loaderDone = true;
  loaderTimeline?.kill();
  loaderTimeline = null;
  loaderEl?.remove();
  document.body.classList.add('is-ready');
  revealPending();
  resetFocusStart();
}

function runLoader(): void {
  if (!loaderEl || !loaderBar || !loaderCount) {
    loaderDone = true;
    document.body.classList.add('is-ready');
    revealPending();
    return;
  }

  loaderEl.addEventListener('click', finishLoader);
  window.addEventListener('keydown', (event) => {
    if (loaderDone || event.metaKey || event.ctrlKey || event.altKey) return;
    finishLoader();
  });

  const progress = { value: 0 };
  const drawProgress = () => {
    const value = Math.max(0, Math.min(100, progress.value));
    loaderCount.textContent = String(Math.round(value)).padStart(2, '0');
    loaderBar.style.transform = `scaleX(${Math.max(0.001, value / 100)})`;
  };

  gsap.set(loaderBar, { transformOrigin: 'left center' });
  loaderTimeline = gsap.timeline({ onComplete: finishLoader });
  loaderTimeline.to(progress, { value: 100, duration: 1.05, ease: 'power2.inOut', onUpdate: drawProgress }, 0);
  loaderTimeline.to('.loader__name', { opacity: 0, y: -6, duration: 0.42, ease: 'power2.out' }, 1.02);
  loaderTimeline.to('.loader__label', { opacity: 0, y: -6, duration: 0.42, ease: 'power2.out' }, 1.09);
  loaderTimeline.to(['.loader__track', '.loader__foot'], { opacity: 0, duration: 0.32, ease: 'power2.out' }, 1.0);
  loaderTimeline.add(revealPending, 1.34);
  loaderTimeline.set(loaderEl, { pointerEvents: 'none' }, 1.34);
  loaderTimeline.to(loaderEl, { opacity: 0, duration: 0.7, ease: 'power2.inOut' }, 1.34);
}

/* -------------------------------------------------------------------------- */
/*  Navigation                                                                */
/* -------------------------------------------------------------------------- */

async function navigate(rawHref: string, options: NavigateOptions = {}): Promise<void> {
  const { push = true, initial = false, force = false } = options;
  const url = new URL(rawHref, window.location.origin);

  if (url.origin !== window.location.origin) {
    window.location.href = url.href;
    return;
  }

  const route = resolveRoute(url.pathname);

  if (initial) {
    if (push && url.pathname !== window.location.pathname) {
      history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
    background.setMood(route.mood, 0);
    renderRoute(route);
    if (!loaderDone) pendingReveal = true;
    else animateIn();
    return;
  }

  if (transitioning) {
    queuedNavigation = { href: rawHref, options };
    return;
  }

  const samePage =
    normalizePath(url.pathname) === normalizePath(window.location.pathname) &&
    url.search === window.location.search;
  if (!force && samePage) return;

  transitioning = true;
  clearPreview();

  const outgoing = app!.firstElementChild as HTMLElement | null;
  if (outgoing && !reduced) {
    await gsap.to(outgoing, { opacity: 0, y: -10, duration: 0.26, ease: 'power2.in' });
  }

  history[push ? 'pushState' : 'replaceState']({}, '', url.pathname + url.search + url.hash);
  background.setMood(route.mood, reduced ? 0 : 1.45);
  renderRoute(route);

  if (!reduced) {
    gsap.fromTo(
      app!,
      { opacity: 0 },
      { opacity: 1, duration: 0.45, ease: 'power2.out', clearProps: 'opacity' },
    );
    animateIn();
  }

  app!.focus({ preventScroll: true });
  transitioning = false;

  if (queuedNavigation) {
    const next = queuedNavigation;
    queuedNavigation = null;
    void navigate(next.href, next.options);
  }
}

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const target = event.target instanceof Element ? event.target : null;
  const anchor = target?.closest<HTMLAnchorElement>('a[href]');
  if (!anchor) return;
  if (anchor.target && anchor.target !== '_self') return;
  if (anchor.hasAttribute('download')) return;

  const rawHref = anchor.getAttribute('href') ?? '';
  if (!rawHref || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return;

  const samePage =
    normalizePath(url.pathname) === normalizePath(window.location.pathname) &&
    url.search === window.location.search;

  if (samePage) {
    if (url.hash) return;
    event.preventDefault();
    if (lenis) lenis.scrollTo(0, { duration: 0.9 });
    else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    return;
  }

  event.preventDefault();
  void navigate(url.pathname + url.search + url.hash);
});

window.addEventListener('popstate', () => {
  void navigate(window.location.pathname + window.location.search + window.location.hash, {
    push: false,
    force: true,
  });
});

window.addEventListener('keydown', (event) => {
  if (!loaderDone) return;
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;

  const target = event.target as HTMLElement | null;
  if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;

  const key = event.key.toLowerCase();
  if (key === 't') applyTheme(rootEl.dataset.theme === 'dark' ? 'light' : 'dark');
  else if (key === 'm') applyMono(!mono);
});

// Clicking anywhere on the backdrop sends a pulse through the grain field,
// originating from the exact spot that was pressed.
window.addEventListener(
  'pointerdown',
  (event) => {
    if (!loaderDone || event.button !== 0) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('a, button, input, select, textarea, label, [role="button"]')) return;
    background.pulseAt(event.clientX, event.clientY);
  },
  { passive: true },
);

/* -------------------------------------------------------------------------- */
/*  Boot                                                                      */
/* -------------------------------------------------------------------------- */

initCursor();

const initialTarget = window.location.pathname + window.location.search + window.location.hash;

if (reduced) {
  loaderEl?.remove();
  loaderDone = true;
  document.body.classList.add('is-ready');
  void navigate(initialTarget, { initial: true });
} else {
  void navigate(initialTarget, { initial: true });
  runLoader();
}
