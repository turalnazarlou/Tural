export interface ProjectStat {
  value: string;
  label: string;
}

export interface Project {
  slug: string;
  index: string;
  title: string;
  year: string;
  tagline: string;
  client: string;
  role: string;
  services: string[];
  summary: string;
  challenge: string;
  approach: string;
  outcome: string;
  stats: ProjectStat[];
  artAlt: string;
}

export const projects: Project[] = [
  {
    slug: 'lumen-archive',
    index: '01',
    title: 'Lumen Archive',
    year: '2026',
    tagline: 'A living index for image-makers.',
    client: 'Lumen Foundation',
    role: 'Art direction, WebGL, Development',
    services: ['Art direction', 'Interaction design', 'WebGL', 'Front-end development'],
    summary:
      'A digital archive that treats 248 photographs as a living constellation, not a filing cabinet.',
    challenge:
      'Lumen Foundation had spent a decade amassing a remarkable photographic collection, but its old database flattened every image into a thumbnail and a date. Visitors arrived with curiosity and left within seconds.',
    approach:
      'We built the archive around browsing by association: tone, tension, and colour temperature pull neighbouring works into view. A custom WebGL canvas lets the collection breathe in the background, while every image stays one click away.',
    outcome:
      'Session length tripled and the foundation secured a touring gallery partnership. The archive now grows by a hundred works a year without losing its calm.',
    stats: [
      { value: '248', label: 'Works indexed' },
      { value: '3.2×', label: 'Longer sessions' },
      { value: '100', label: 'Lighthouse score' },
    ],
    artAlt:
      'Monochrome poster with a soft glowing orb, fine scanlines, and the word LUMEN set in oversized light type.',
  },
  {
    slug: 'aster-radio',
    index: '02',
    title: 'Aster Radio',
    year: '2026',
    tagline: 'A radio station you can almost touch.',
    client: 'Aster Collective',
    role: 'Identity, Product Design, Motion',
    services: ['Brand identity', 'UX / UI', 'Motion system', 'Prototyping'],
    summary:
      'An internet radio platform for independent music, built around one idea: tuning in should feel like a ritual.',
    challenge:
      'Independent radio is intimate, late-night, and a little rough around the edges. Aster’s first product felt like a spreadsheet with a play button—efficient, forgettable, and disconnected from the culture it hosted.',
    approach:
      'We created a visual identity in constant motion: a tuning dial that responds to the music, sleeve artwork generated live for every show, and a schedule that reads like a night out. One monochrome palette lets the programming supply all the colour.',
    outcome:
      'Aster launched with 120 shows and a waiting list of 9,000 listeners. Four in ten first-time visitors now return within the week, and the station has become a template for two sister channels.',
    stats: [
      { value: '24/7', label: 'Live programming' },
      { value: '120+', label: 'Shows at launch' },
      { value: '41%', label: 'Returning listeners' },
    ],
    artAlt:
      'Dark poster with concentric radio-wave rings on the left, the words ASTER RADIO in large type, and an equaliser of thin vertical bars.',
  },
  {
    slug: 'serein',
    index: '03',
    title: 'Serein',
    year: '2025',
    tagline: 'Quiet skincare for a loud world.',
    client: 'Serein Labs',
    role: 'Art Direction, E-commerce, Development',
    services: ['Art direction', 'E-commerce', 'Editorial design', 'Front-end development'],
    summary:
      'A restrained flagship for a clinical skincare label—calm, tactile, and unafraid of empty space.',
    challenge:
      'Serein’s formulas were backed by serious dermatology, but the store looked like every other shelf in the category: bright claims, stacked badges, no room to breathe. The brand needed to feel trustworthy without turning clinical.',
    approach:
      'We stripped the store back to essentials: one editorial image per product, a typographic system that whispers instead of shouts, and ingredient notes written like short essays. The build is hand-coded for speed, with considered motion that never interrupts the read.',
    outcome:
      'Conversion rose 38% within the first quarter and median load time dropped to 2.4 seconds. The site now ships to 12 markets with one shared design system.',
    stats: [
      { value: '+38%', label: 'Conversion rate' },
      { value: '2.4s', label: 'Median load time' },
      { value: '12', label: 'Markets shipped' },
    ],
    artAlt:
      'Light editorial poster with a lowercase serein wordmark, a soft circular backdrop, and a minimal skincare bottle silhouette.',
  },
  {
    slug: 'mono-no-04',
    index: '04',
    title: 'Mono No. 04',
    year: '2025',
    tagline: 'A type specimen that plays back.',
    client: 'Self-initiated',
    role: 'Concept, Sound, Creative Coding',
    services: ['Concept', 'Typography', 'Creative coding', 'Sound design'],
    summary:
      'A browser-based toy that turns keystrokes into monospaced posters and low-frequency hums.',
    challenge:
      'Type specimens are usually static PDFs—beautiful, but silent. For the fourth release of our monospaced display family, we wanted a launch piece that behaved less like a catalogue and more like an instrument.',
    approach:
      'Every key press draws a glyph, shifts the grid, and nudges the synth. Users can shape density, rhythm, and scale, then export a poster or record the sound. The entire piece runs on vanilla WebGL and the Web Audio API, with no framework and nothing to install.',
    outcome:
      'Mono No. 04 generated more than 9,000 posters in its first month and was featured in three design annuals. The licence sold out its first run in eleven days.',
    stats: [
      { value: '04', label: 'Editions released' },
      { value: '9k+', label: 'Posters generated' },
      { value: '0', label: 'Framework dependencies' },
    ],
    artAlt:
      'Dark type-specimen poster with eight geometric pattern tiles, a huge outlined 04, and the word Mono in light type.',
  },
  {
    slug: 'northbound',
    index: '05',
    title: 'Northbound',
    year: '2024',
    tagline: 'Making climate data feel like landscape.',
    client: 'Northbound Capital',
    role: 'Editorial Design, Data Visualisation, Development',
    services: ['Editorial direction', 'Data visualisation', 'Design systems', 'Front-end development'],
    summary:
      'An annual report for a climate-focused fund, designed to be read like a field journal—not a spreadsheet.',
    challenge:
      'Northbound’s annual report was rich in substance and impossible to finish. Investors downloaded the PDF, skimmed the first chart, and missed the story entirely. The team wanted a digital edition people would actually read from top to bottom.',
    approach:
      'We organised the report as a journey north: each chapter opens with a full-bleed data landscape, followed by plain-language notes and portfolio portraits. A responsive type system and subtle scroll-driven reveals carry the reader forward without gimmicks.',
    outcome:
      'The report drew 18,000 readers—more than four times the previous edition—and was shared by limited partners across the industry. Printed copies became a collector’s item.',
    stats: [
      { value: '68', label: 'Portfolio companies' },
      { value: '18k', label: 'Report readers' },
      { value: '4.1×', label: 'Share rate' },
    ],
    artAlt:
      'Light report cover with fine topographic contour rings and the word Northbound stacked in oversized type.',
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getNextProject(slug: string): Project {
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index + 1) % projects.length];
}
