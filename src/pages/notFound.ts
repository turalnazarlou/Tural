export function notFoundHtml(): string {
  return `
    <section class="page page--notfound">
      <div class="notfound">
        <p class="eyebrow" data-reveal>Error — 404</p>
        <h1 class="notfound__title" data-reveal>This page drifted<br>off the grid.</h1>
        <p class="notfound__text" data-reveal>The address may have changed, or the signal never existed in the first place.</p>
        <a class="btn-line" href="/" data-reveal><span aria-hidden="true">←</span> Back to home</a>
      </div>
    </section>
  `;
}
