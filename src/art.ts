import type { Project } from './data/projects';

const SANS = 'Manrope Variable, Manrope, sans-serif';
const MONO = 'Geist Mono Variable, Geist Mono, ui-monospace, monospace';
const INK = '#0c0c0c';
const PAPER = '#f1efe9';

function svg(alt: string, body: string): string {
  return `<svg class="art" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

function lumenArt(project: Project): string {
  const scanlines: string[] = [];
  for (let y = 53; y < 580; y += 9) {
    scanlines.push(`<line x1="600" y1="${y}" x2="1170" y2="${y}"/>`);
  }

  return svg(
    project.artAlt,
    `
    <defs>
      <radialGradient id="lumen-glow" cx="46%" cy="44%" r="58%">
        <stop offset="0%" stop-color="#f6f4ee" stop-opacity=".96"/>
        <stop offset="34%" stop-color="#b9b7b0" stop-opacity=".7"/>
        <stop offset="68%" stop-color="#63625e" stop-opacity=".28"/>
        <stop offset="100%" stop-color="${INK}" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="lumen-disc"><circle cx="885" cy="306" r="262"/></clipPath>
      <linearGradient id="lumen-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${INK}" stop-opacity="0"/>
        <stop offset="100%" stop-color="${INK}" stop-opacity=".78"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="720" fill="${INK}"/>
    <g fill="none" stroke="${PAPER}" stroke-width="1" opacity=".22">
      <circle cx="885" cy="306" r="300"/>
      <circle cx="885" cy="306" r="332" stroke-dasharray="2 9"/>
      <line x1="60" y1="118" x2="452" y2="118"/>
      <line x1="60" y1="118" x2="60" y2="156"/>
      <line x1="452" y1="118" x2="452" y2="156"/>
    </g>
    <circle cx="885" cy="306" r="262" fill="url(#lumen-glow)"/>
    <g clip-path="url(#lumen-disc)" stroke="${INK}" stroke-width="1" opacity=".24">
      ${scanlines.join('')}
    </g>
    <rect x="600" y="490" width="570" height="180" fill="url(#lumen-floor)"/>
    <g font-family="${MONO}" font-size="13" letter-spacing="2.2" fill="${PAPER}">
      <text x="60" y="58">LUMEN FOUNDATION</text>
      <text x="60" y="82" opacity=".55">ARCHIVE / 001—248</text>
      <text x="1140" y="58" text-anchor="end">A PHOTOGRAPHIC INDEX</text>
      <text x="1140" y="82" text-anchor="end" opacity=".55">VOL. 01 — 2026</text>
    </g>
    <g transform="translate(60 150)" fill="${PAPER}">
      <circle cx="0" cy="0" r="3.5"/>
      <text x="14" y="4.5" font-family="${MONO}" font-size="11" letter-spacing="1.8" opacity=".6">SELECTED WORKS / 248</text>
    </g>
    <text x="50" y="692" font-family="${SANS}" font-size="292" font-weight="200" letter-spacing="-13" fill="${PAPER}">LUMEN</text>
    <g transform="translate(1076 640)" fill="none" stroke="${PAPER}" stroke-width="1">
      <rect x="-26" y="-26" width="52" height="52"/>
      <path d="M-9 0 H9 M0 -9 V9"/>
    </g>
  `,
  );
}

function asterArt(project: Project): string {
  const bars: string[] = [];
  for (let i = 0; i < 46; i += 1) {
    const x = 620 + i * 11.2;
    const envelope = 0.35 + 0.65 * Math.sin((i / 45) * Math.PI);
    const h = 18 + Math.abs(Math.sin(i * 1.31) * Math.cos(i * 0.47)) * 152 * envelope;
    bars.push(`<rect x="${x.toFixed(1)}" y="${(604 - h).toFixed(1)}" width="3.4" height="${h.toFixed(1)}"/>`);
  }

  const ticks: string[] = [];
  for (let i = 0; i < 48; i += 1) {
    const angle = (i / 48) * Math.PI * 2;
    const inner = i % 4 === 0 ? 356 : 364;
    const x1 = 320 + Math.cos(angle) * inner;
    const y1 = 364 + Math.sin(angle) * inner;
    const x2 = 320 + Math.cos(angle) * 376;
    const y2 = 364 + Math.sin(angle) * 376;
    ticks.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`);
  }

  return svg(
    project.artAlt,
    `
    <defs>
      <radialGradient id="aster-core" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${PAPER}" stop-opacity=".95"/>
        <stop offset="60%" stop-color="${PAPER}" stop-opacity=".15"/>
        <stop offset="100%" stop-color="${PAPER}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="720" fill="#0d0d0d"/>
    <g fill="none" stroke="${PAPER}">
      <circle cx="320" cy="364" r="382" opacity=".05"/>
      <circle cx="320" cy="364" r="322" opacity=".1"/>
      <circle cx="320" cy="364" r="262" opacity=".16"/>
      <circle cx="320" cy="364" r="204" opacity=".24"/>
      <circle cx="320" cy="364" r="148" opacity=".34"/>
      <circle cx="320" cy="364" r="92" opacity=".5"/>
      <circle cx="320" cy="364" r="204" stroke-width="2" stroke-dasharray="270 1012" transform="rotate(-64 320 364)" opacity=".95"/>
      <circle cx="320" cy="364" r="322" stroke-width="1.5" stroke-dasharray="120 1903" transform="rotate(42 320 364)" opacity=".8"/>
      <g opacity=".35" stroke-width="1">${ticks.join('')}</g>
    </g>
    <circle cx="320" cy="364" r="120" fill="url(#aster-core)"/>
    <circle cx="320" cy="364" r="18" fill="${PAPER}"/>
    <circle cx="320" cy="364" r="46" fill="none" stroke="${PAPER}" opacity=".5"/>
    <g font-family="${MONO}" font-size="13" letter-spacing="2.2" fill="${PAPER}">
      <text x="44" y="56">ASTER COLLECTIVE — 88.4 FM</text>
      <text x="1156" y="56" text-anchor="end">LIVE / 24—7</text>
      <text x="44" y="686" opacity=".6">SHOWS / SCHEDULE / ARCHIVE</text>
      <text x="1156" y="686" text-anchor="end" opacity=".6">TRANSMITTING FROM CPH</text>
    </g>
    <text x="604" y="322" font-family="${SANS}" font-size="178" font-weight="200" letter-spacing="-6" fill="${PAPER}">ASTER</text>
    <text x="614" y="424" font-family="${SANS}" font-size="94" font-weight="650" letter-spacing="26" fill="${PAPER}">RADIO</text>
    <g fill="${PAPER}" opacity=".82">${bars.join('')}</g>
    <line x1="620" y1="628" x2="1156" y2="628" stroke="${PAPER}" opacity=".32"/>
  `,
  );
}

function sereinArt(project: Project): string {
  return svg(
    project.artAlt,
    `
    <defs>
      <linearGradient id="serein-disc" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f4f2ec"/>
        <stop offset="52%" stop-color="#dedcd4"/>
        <stop offset="100%" stop-color="#c4c2ba"/>
      </linearGradient>
      <linearGradient id="serein-bottle" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#f8f6f1"/>
        <stop offset="55%" stop-color="#eeece6"/>
        <stop offset="100%" stop-color="#d2d0c8"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="720" fill="#e8e6e0"/>
    <circle cx="886" cy="346" r="286" fill="none" stroke="#141414" opacity=".12"/>
    <circle cx="886" cy="346" r="255" fill="url(#serein-disc)"/>
    <circle cx="886" cy="346" r="255" fill="none" stroke="#141414" opacity=".08"/>
    <g font-family="${MONO}" font-size="13" letter-spacing="2.2" fill="#151514">
      <text x="60" y="58">SEREIN LABS</text>
      <text x="60" y="82" opacity=".55">FORMULA 01 — 30 ML</text>
      <text x="1140" y="58" text-anchor="end">SKINCARE, DISTILLED</text>
      <text x="1140" y="82" text-anchor="end" opacity=".55">COPENHAGEN — 2025</text>
    </g>
    <text x="54" y="438" font-family="${SANS}" font-size="252" font-weight="200" letter-spacing="-14" fill="#151514">serein</text>
    <g transform="translate(846 150)">
      <rect x="26" y="0" width="56" height="34" rx="3" fill="#151514"/>
      <rect x="0" y="34" width="108" height="362" rx="10" fill="url(#serein-bottle)" stroke="#151514" stroke-opacity=".24"/>
      <line x1="14" y1="166" x2="94" y2="166" stroke="#151514" stroke-opacity=".3"/>
      <line x1="14" y1="274" x2="94" y2="274" stroke="#151514" stroke-opacity=".3"/>
      <text x="54" y="224" text-anchor="middle" font-family="${SANS}" font-size="23" font-weight="500" letter-spacing="-1" fill="#151514">serein</text>
      <text x="54" y="250" text-anchor="middle" font-family="${MONO}" font-size="9" letter-spacing="2.4" fill="#151514" opacity=".6">01 / SERUM</text>
      <circle cx="54" cy="310" r="4" fill="#151514"/>
    </g>
    <g transform="translate(66 552)" fill="#151514">
      <circle cx="0" cy="-4" r="3.5"/>
      <text x="14" y="0" font-family="${MONO}" font-size="11" letter-spacing="1.8" opacity=".62">CLINICAL SIMPLICITY, FELT DAILY</text>
    </g>
    <line x1="60" y1="626" x2="1140" y2="626" stroke="#151514" opacity=".22"/>
    <g font-family="${MONO}" font-size="13" letter-spacing="2.2" fill="#151514">
      <text x="60" y="666">01 — CLEANSE / HYDRATE / RESTORE</text>
      <text x="1140" y="666" text-anchor="end">SERENE BY DESIGN</text>
    </g>
  `,
  );
}

function monoArt(project: Project): string {
  const x0 = 64;
  const y0 = 152;
  const tile = 140;
  const gap = 22;
  const cells: string[] = [];
  const clips: string[] = [];

  const cellPos = (i: number) => ({
    x: x0 + (i % 4) * (tile + gap),
    y: y0 + Math.floor(i / 4) * (tile + gap),
  });

  for (let i = 0; i < 8; i += 1) {
    const { x, y } = cellPos(i);
    const id = `mono-clip-${i}`;
    clips.push(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${tile}" height="${tile}"/></clipPath>`);
    let inner = '';

    if (i === 0) {
      inner = `<rect x="${x}" y="${y}" width="${tile}" height="${tile}" fill="none" stroke="${PAPER}"/><circle cx="${x + 70}" cy="${y + 70}" r="42" fill="${PAPER}"/>`;
    } else if (i === 1) {
      inner = `<rect x="${x}" y="${y}" width="${tile}" height="${tile}" fill="${PAPER}"/><rect x="${x + 38}" y="${y + 38}" width="64" height="64" fill="${INK}"/><circle cx="${x + 70}" cy="${y + 70}" r="13" fill="${PAPER}"/>`;
    } else if (i === 2) {
      const lines: string[] = [];
      for (let ly = y + 10; ly < y + tile; ly += 9) {
        lines.push(`<line x1="${x}" y1="${ly}" x2="${x + tile}" y2="${ly}"/>`);
      }
      inner = `<rect x="${x}" y="${y}" width="${tile}" height="${tile}" fill="none" stroke="${PAPER}"/><g clip-path="url(#${id})" stroke="${PAPER}" stroke-width="4">${lines.join('')}</g>`;
    } else if (i === 3) {
      inner = `<rect x="${x}" y="${y}" width="${tile}" height="${tile}" fill="none" stroke="${PAPER}"/><line x1="${x}" y1="${y + tile}" x2="${x + tile}" y2="${y}" stroke="${PAPER}"/><circle cx="${x + 104}" cy="${y + 38}" r="18" fill="${PAPER}"/>`;
    } else if (i === 4) {
      const squares: string[] = [];
      const unit = tile / 5;
      for (let r = 0; r < 5; r += 1) {
        for (let c = 0; c < 5; c += 1) {
          if ((r + c) % 2 === 0) {
            squares.push(`<rect x="${(x + c * unit).toFixed(1)}" y="${(y + r * unit).toFixed(1)}" width="${unit}" height="${unit}" fill="${PAPER}"/>`);
          }
        }
      }
      inner = `<rect x="${x}" y="${y}" width="${tile}" height="${tile}" fill="none" stroke="${PAPER}"/><g clip-path="url(#${id})">${squares.join('')}</g>`;
    } else if (i === 5) {
      inner = `<rect x="${x}" y="${y}" width="${tile}" height="${tile}" fill="none" stroke="${PAPER}"/><rect x="${x + 16}" y="${y + 16}" width="108" height="108" fill="none" stroke="${PAPER}"/><rect x="${x + 36}" y="${y + 36}" width="68" height="68" fill="none" stroke="${PAPER}"/><rect x="${x + 56}" y="${y + 56}" width="28" height="28" fill="${PAPER}"/>`;
    } else if (i === 6) {
      inner = `<rect x="${x}" y="${y}" width="${tile}" height="${tile}" fill="none" stroke="${PAPER}"/><g clip-path="url(#${id})"><circle cx="${x + 140}" cy="${y}" r="112" fill="${PAPER}"/><circle cx="${x + 16}" cy="${y + 140}" r="76" fill="${PAPER}"/><line x1="${x}" y1="${y + 140}" x2="${x + 140}" y2="${y}" stroke="${INK}" stroke-width="2"/></g>`;
    } else {
      const dots: string[] = [];
      for (let r = 0; r < 5; r += 1) {
        for (let c = 0; c < 5; c += 1) {
          const radius = 5 - (r + c) * 0.18;
          dots.push(`<circle cx="${x + 16 + c * 27}" cy="${y + 16 + r * 27}" r="${radius.toFixed(1)}" fill="${PAPER}"/>`);
        }
      }
      inner = `<rect x="${x}" y="${y}" width="${tile}" height="${tile}" fill="none" stroke="${PAPER}"/>${dots.join('')}`;
    }
    cells.push(inner);
  }

  return svg(
    project.artAlt,
    `
    <defs>${clips.join('')}</defs>
    <rect width="1200" height="720" fill="${INK}"/>
    <g font-family="${MONO}" font-size="13" letter-spacing="2.2" fill="${PAPER}">
      <text x="44" y="56">SELF-INITIATED — 2025</text>
      <text x="1156" y="56" text-anchor="end">TYPE / SOUND / PLAY</text>
      <text x="44" y="686" opacity=".6">MONO NO. 04 — SPECIMEN &amp; INSTRUMENT</text>
      <text x="1156" y="686" text-anchor="end" opacity=".6">PRESS ANY KEY</text>
    </g>
    <g>${cells.join('')}</g>
    <text x="1158" y="492" text-anchor="end" font-family="${SANS}" font-size="332" font-weight="200" letter-spacing="-16" fill="none" stroke="${PAPER}" stroke-width="1.6">04</text>
    <g transform="translate(736 152)" fill="${PAPER}">
      <circle cx="0" cy="-4" r="3.5"/>
      <text x="14" y="0" font-family="${MONO}" font-size="11" letter-spacing="1.8" opacity=".62">EIGHT PATTERNS / FOUR KEYS</text>
    </g>
    <text x="722" y="666" font-family="${SANS}" font-size="132" font-weight="200" letter-spacing="-6" fill="${PAPER}">Mono</text>
  `,
  );
}

function northboundArt(project: Project): string {
  const contours: string[] = [];
  for (let r = 28; r <= 480; r += 26) {
    const strong = r % 78 === 2 || Math.round((r - 28) / 26) % 3 === 0;
    contours.push(
      `<ellipse cx="962" cy="372" rx="${r}" ry="${(r * 0.7).toFixed(1)}" transform="rotate(-17 962 372)" opacity="${strong ? 0.42 : 0.2}" stroke-width="${strong ? 1.4 : 1}"/>`,
    );
  }

  return svg(
    project.artAlt,
    `
    <defs>
      <clipPath id="north-clip"><rect width="1200" height="720"/></clipPath>
      <radialGradient id="north-wash" cx="72%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#151514" stop-opacity=".08"/>
        <stop offset="100%" stop-color="#151514" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="720" fill="#e7e5df"/>
    <g clip-path="url(#north-clip)" fill="none" stroke="#151514">${contours.join('')}</g>
    <circle cx="962" cy="372" r="5" fill="#151514"/>
    <rect width="1200" height="720" fill="url(#north-wash)"/>
    <g font-family="${MONO}" font-size="13" letter-spacing="2.2" fill="#151514">
      <text x="58" y="58">NORTHBOUND CAPITAL — ANNUAL REPORT 2024</text>
      <text x="1140" y="58" text-anchor="end">63°24′N / 10°24′E</text>
      <text x="58" y="686" opacity=".62">CLIMATE / CAPITAL / COLLECTIVE</text>
      <text x="1140" y="686" text-anchor="end" opacity=".62">68 PORTFOLIO COMPANIES</text>
    </g>
    <line x1="58" y1="110" x2="330" y2="110" stroke="#151514" opacity=".35"/>
    <text x="58" y="132" font-family="${MONO}" font-size="11" letter-spacing="1.8" fill="#151514" opacity=".62">READING THE LANDSCAPE OF CLIMATE CAPITAL</text>
    <text x="50" y="378" font-family="${SANS}" font-size="198" font-weight="200" letter-spacing="-10" fill="#151514">North</text>
    <text x="54" y="548" font-family="${SANS}" font-size="198" font-weight="650" letter-spacing="-11" fill="#151514">bound</text>
    <g transform="translate(1118 648)" fill="none" stroke="#151514" stroke-width="1.4">
      <circle r="27"/>
      <path d="M-8 8 L8 -8 M-3 -8 H8 V3"/>
    </g>
  `,
  );
}

const renderers: Record<string, (project: Project) => string> = {
  'lumen-archive': lumenArt,
  'aster-radio': asterArt,
  serein: sereinArt,
  'mono-no-04': monoArt,
  northbound: northboundArt,
};

export function renderArt(project: Project): string {
  return (renderers[project.slug] ?? lumenArt)(project);
}
