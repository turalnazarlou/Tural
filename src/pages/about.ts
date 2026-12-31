import { about, site } from '../data/site';

export function aboutHtml(): string {
  const now = about.now
    .map((line, index) =>
      index === 1 ? `<p>${line} — <span data-clock>00:00:00</span></p>` : `<p>${line}</p>`,
    )
    .join('');

  const recognition = about.recognition
    .map(([award, count]) => `<li><span>${award}</span><span class="about-recognition__count">${count}</span></li>`)
    .join('');

  const beyond = [
    `<a class="text-link" href="mailto:${site.email}">Email <span aria-hidden="true">↗</span></a>`,
    ...site.socials.map(
      (social) =>
        `<a class="text-link" href="${social.href}" target="_blank" rel="noreferrer">${social.label} <span aria-hidden="true">↗</span></a>`,
    ),
  ].join('');

  const bio = about.bio
    .map((paragraph, index) => `<p${index === 0 ? ' class="about-bio__lead"' : ''}>${paragraph}</p>`)
    .join('');

  return `
    <section class="page page--about">
      <h1 class="sr-only">About Tural Nazarlou</h1>

      <div class="about-now" data-reveal>
        <p class="eyebrow">Now</p>
        <div class="about-now__lines">${now}</div>
        <p class="eyebrow about-now__second">Recognition</p>
        <ul class="about-recognition">${recognition}</ul>
      </div>

      <div class="about-links" data-reveal>
        <p class="eyebrow">Elsewhere</p>
        <div class="about-links__list">${beyond}</div>
      </div>

      <div class="about-bio" data-reveal>${bio}</div>
    </section>
  `;
}
