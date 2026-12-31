import { homeStatement } from '../data/site';

export function homeHtml(): string {
  const lines = homeStatement.map((line) => `<span data-line>${line}</span>`).join('');
  return `
    <section class="page page--home">
      <h1 class="sr-only">Tural Nazarlou — Designer &amp; Creative Developer</h1>
      <p class="home-statement">${lines}</p>
    </section>
  `;
}
