import { renderArt } from '../art';
import { getNextProject, projects, type Project } from '../data/projects';

export function projectHtml(project: Project): string {
  const next = getNextProject(project.slug);
  const total = String(projects.length).padStart(2, '0');

  const stats = project.stats
    .map(
      (stat) => `
        <div class="study__stat">
          <dt class="sr-only">${stat.label}</dt>
          <dd class="study__stat-value">${stat.value}</dd>
          <dd class="study__stat-label">${stat.label}</dd>
        </div>`,
    )
    .join('');

  return `
    <article class="study" aria-labelledby="study-title">
      <div class="study__inner">
        <header class="study__head">
          <div class="study__eyebrow" data-scroll-reveal>
            <a class="text-link study__back" href="/work"><span aria-hidden="true">←</span> All work</a>
            <span class="study__count">Case study — ${project.index} / ${total}</span>
          </div>
          <h1 class="study__title" id="study-title" data-scroll-reveal style="--d:60ms">${project.title}</h1>
          <p class="study__tagline" data-scroll-reveal style="--d:120ms">${project.tagline}</p>
        </header>

        <figure class="study__art" data-scroll-reveal style="--d:160ms">
          ${renderArt(project)}
        </figure>

        <dl class="study__meta" data-scroll-reveal>
          <div class="study__meta-item">
            <dt>Client</dt>
            <dd>${project.client}</dd>
          </div>
          <div class="study__meta-item">
            <dt>Role</dt>
            <dd>${project.role}</dd>
          </div>
          <div class="study__meta-item study__meta-item--year">
            <dt>Year</dt>
            <dd>${project.year}</dd>
          </div>
          <div class="study__meta-item">
            <dt>Services</dt>
            <dd>${project.services.join(', ')}</dd>
          </div>
        </dl>

        <section class="study__lede" data-scroll-reveal aria-label="Overview">
          <p>${project.summary}</p>
        </section>

        <div class="study__story">
          <section data-scroll-reveal style="--d:0ms">
            <h2>01 — Challenge</h2>
            <p>${project.challenge}</p>
          </section>
          <section data-scroll-reveal style="--d:80ms">
            <h2>02 — Approach</h2>
            <p>${project.approach}</p>
          </section>
          <section data-scroll-reveal style="--d:160ms">
            <h2>03 — Outcome</h2>
            <p>${project.outcome}</p>
          </section>
        </div>

        <dl class="study__stats" data-scroll-reveal>${stats}</dl>

        <footer class="study__next" data-scroll-reveal>
          <p class="study__next-label">Next project — ${next.index} / ${total}</p>
          <a class="study__next-link" href="/work/${next.slug}" data-cursor="view">
            <span>${next.title}</span>
            <span class="study__next-arrow" aria-hidden="true">→</span>
          </a>
          <p class="study__next-tagline">${next.tagline}</p>
        </footer>
      </div>
    </article>
  `;
}

export function mountProject(root: HTMLElement): (() => void) | void {
  const elements = Array.from(root.querySelectorAll<HTMLElement>('[data-scroll-reveal]'));
  if (!elements.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    elements.forEach((element) => element.classList.add('is-inview'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-inview');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -6% 0px' },
  );

  elements.forEach((element) => observer.observe(element));
  return () => observer.disconnect();
}
