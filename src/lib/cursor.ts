import { gsap } from 'gsap';

export function initCursor(): void {
  const cursor = document.getElementById('cursor');
  if (!cursor) return;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduced) return;

  // The native cursor is hidden via CSS only while this class is present.
  document.documentElement.classList.add('has-custom-cursor');
  cursor.classList.add('is-enabled');

  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.42, ease: 'power3.out' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.42, ease: 'power3.out' });
  let shown = false;

  const hide = () => {
    if (!shown) return;
    shown = false;
    gsap.to(cursor, { autoAlpha: 0, duration: 0.2, ease: 'power2.out' });
  };

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;

      if (!shown) {
        shown = true;
        gsap.set(cursor, { x: event.clientX, y: event.clientY });
        gsap.to(cursor, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
        xTo(event.clientX);
        yTo(event.clientY);
      } else {
        xTo(event.clientX);
        yTo(event.clientY);
      }

      const target = event.target instanceof Element ? event.target : null;
      const view = target?.closest('[data-cursor="view"]');
      const interactive = target?.closest('a, button, input, select, textarea, label, [role="button"]');

      cursor.classList.toggle('is-view', Boolean(view));
      cursor.classList.toggle('is-hover', !view && Boolean(interactive));
    },
    { passive: true },
  );

  window.addEventListener('pointerdown', () => cursor.classList.add('is-down'), { passive: true });
  window.addEventListener('pointerup', () => cursor.classList.remove('is-down'), { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
}
