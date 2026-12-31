import { gsap } from 'gsap';
import { renderArt } from '../art';
import { projects } from '../data/projects';

export function workHtml(): string {
  const items = projects
    .map(
      (project) => `
        <li class="work-item" data-reveal>
          <a
            class="work-link"
            href="/work/${project.slug}"
            data-project="${project.slug}"
            data-cursor="view"
            aria-label="${project.title} — ${project.tagline}"
          >
            <span class="work-arrow" aria-hidden="true">→</span>
            <span class="work-index" aria-hidden="true">${project.index}</span>
            <span class="work-body">
              <h2 class="work-title">${project.title}</h2>
              <span class="work-meta">${project.year} &nbsp;·&nbsp; ${project.role}</span>
            </span>
          </a>
        </li>`,
    )
    .join('');

  return `
    <section class="page page--work">
      <h1 class="sr-only">Selected work</h1>
      <ol class="work-list">${items}</ol>
    </section>
  `;
}

export function mountWork(root: HTMLElement): void {
  const layer = document.getElementById('preview-layer');
  if (!layer) return;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduced) return;

  layer.innerHTML = `
    <div class="work-preview" data-work-preview>
      ${projects
        .map(
          (project) => `
            <div class="work-preview__card" data-card="${project.slug}">
              ${renderArt(project)}
              <div class="work-preview__tag">
                <span>${project.index}</span>
                <span>${project.title}</span>
                <span>${project.year}</span>
              </div>
            </div>`,
        )
        .join('')}
    </div>
  `;

  const preview = layer.querySelector<HTMLElement>('[data-work-preview]');
  const list = root.querySelector<HTMLElement>('.work-list');
  if (!preview || !list) return;

  const cards = new Map<string, HTMLElement>();
  preview.querySelectorAll<HTMLElement>('[data-card]').forEach((card) => {
    cards.set(card.dataset.card ?? '', card);
  });

  const xTo = gsap.quickTo(preview, 'x', { duration: 0.5, ease: 'power3.out' });
  const yTo = gsap.quickTo(preview, 'y', { duration: 0.5, ease: 'power3.out' });

  let activeSlug: string | null = null;
  let visible = false;

  const positionFor = (clientX: number, clientY: number) => {
    const width = preview.offsetWidth || 310;
    const height = preview.offsetHeight || 186;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let x = clientX - width - 48;
    if (x < 28) x = Math.min(viewportWidth - width - 28, clientX + 48);

    const y = Math.max(28, Math.min(viewportHeight - height - 28, clientY - height * 0.62));
    return { x, y };
  };

  const showCard = (slug: string) => {
    if (activeSlug === slug) return;
    activeSlug = slug;
    cards.forEach((card, key) => {
      gsap.to(card, {
        autoAlpha: key === slug ? 1 : 0,
        duration: key === slug ? 0.3 : 0.15,
        ease: 'power2.out',
        overwrite: true,
      });
    });
  };

  const hidePreview = () => {
    if (!visible) return;
    visible = false;
    activeSlug = null;
    gsap.to(preview, { autoAlpha: 0, scale: 0.95, duration: 0.25, ease: 'power2.in' });
  };

  list.addEventListener('pointerover', (event) => {
    const target = event.target as Element | null;
    const link = target?.closest<HTMLElement>('.work-link');
    if (!link) {
      // Each row spans the full list width, so leaving a link rarely leaves
      // the list itself; hide the card as soon as the pointer is off a link.
      hidePreview();
      return;
    }

    const slug = link.dataset.project ?? '';
    const { x, y } = positionFor(event.clientX, event.clientY);
    showCard(slug);

    if (!visible) {
      visible = true;
      gsap.killTweensOf(preview);
      gsap.set(preview, { x, y, scale: 0.92, autoAlpha: 0 });
      xTo(x);
      yTo(y);
      gsap.to(preview, { autoAlpha: 1, scale: 1, duration: 0.38, ease: 'power3.out' });
    } else {
      gsap.to(preview, { scale: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
    }
  });

  list.addEventListener('pointermove', (event) => {
    if (!visible) return;
    const { x, y } = positionFor(event.clientX, event.clientY);
    xTo(x);
    yTo(y);
  });

  list.addEventListener('pointerleave', hidePreview);
}
