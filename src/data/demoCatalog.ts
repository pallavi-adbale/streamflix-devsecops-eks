import { MediaItem, MediaRowData } from '../types/media';

interface ArtworkSpec {
  title: string;
  subtitle: string;
  from: string;
  via: string;
  to: string;
  accent: string;
  tag: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function makeArtworkSvg(spec: ArtworkSpec, width: number, height: number, isHero = false): string {
  const safeTitle = escapeXml(spec.title);
  const safeSubtitle = escapeXml(spec.subtitle);
  const safeTag = escapeXml(spec.tag);
  const fontSize = isHero ? 74 : 34;
  const subSize = isHero ? 26 : 15;
  const cx = Math.round(width * 0.72);
  const cy = Math.round(height * 0.34);
  const r1 = Math.round(Math.min(width, height) * 0.56);
  const r2 = Math.round(Math.min(width, height) * 0.3);

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${spec.from}"/>
      <stop offset="52%" stop-color="${spec.via}"/>
      <stop offset="100%" stop-color="${spec.to}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${spec.accent}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${spec.accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="vignette" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#0a0a0a" stop-opacity="0.92"/>
      <stop offset="55%" stop-color="#0a0a0a" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#0a0a0a" stop-opacity="0.1"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <circle cx="${cx}" cy="${cy}" r="${r1}" fill="url(#glow)"/>
  <circle cx="${Math.round(width * 0.18)}" cy="${Math.round(height * 0.72)}" r="${r2}" fill="${spec.accent}" fill-opacity="0.14"/>
  <path d="M0 ${Math.round(height * 0.78)} Q ${Math.round(width * 0.35)} ${Math.round(height * 0.6)} ${Math.round(width * 0.68)} ${Math.round(height * 0.76)} T ${width} ${Math.round(height * 0.68)} V ${height} H 0 Z" fill="#000000" fill-opacity="0.28"/>
  <rect width="${width}" height="${height}" fill="url(#vignette)"/>
  ${
    isHero
      ? ''
      : `<rect x="20" y="20" rx="4" width="108" height="24" fill="${spec.accent}" fill-opacity="0.9"/>
         <text x="74" y="37" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="1.4" text-anchor="middle">${safeTag}</text>
         <text x="22" y="${height - 54}" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="${fontSize}" font-weight="800" letter-spacing="-0.6">${safeTitle}</text>
         <text x="22" y="${height - 26}" fill="rgba(255,255,255,0.78)" font-family="Inter, Arial, sans-serif" font-size="${subSize}" font-weight="500">${safeSubtitle}</text>`
  }
</svg>`.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function createDemoItem(
  item: Omit<MediaItem, 'backdropUrl' | 'posterUrl'> & {
    palette: [string, string, string, string];
    tag: string;
    subtitle: string;
  },
): MediaItem {
  const spec: ArtworkSpec = {
    title: item.title,
    subtitle: item.subtitle,
    from: item.palette[0],
    via: item.palette[1],
    to: item.palette[2],
    accent: item.palette[3],
    tag: item.tag,
  };

  return {
    id: item.id,
    title: item.title,
    overview: item.overview,
    mediaType: item.mediaType,
    rating: item.rating,
    year: item.year,
    maturity: item.maturity,
    runtime: item.runtime,
    genres: item.genres,
    cast: item.cast,
    accentColor: item.palette[3],
    posterUrl: makeArtworkSvg(spec, 640, 360, false),
    backdropUrl: makeArtworkSvg(spec, 1600, 900, true),
  };
}

export const DEMO_ITEMS: MediaItem[] = [
  createDemoItem({
    id: 101,
    title: 'Zero Downtime',
    subtitle: 'Season 2 • 4K Ultra HD',
    overview:
      'When a global cloud outage threatens millions of connected hospitals, a principal SRE leads a sleepless 36-hour rescue across three Kubernetes regions before the clock hits zero.',
    mediaType: 'tv',
    rating: 9.1,
    year: '2026',
    maturity: 'TV-14',
    runtime: '2 Seasons',
    genres: ['Sci-Fi', 'Thriller', 'Tech Drama'],
    cast: ['Rhea Kulkarni', 'Marcus Chen', 'David Okafor'],
    palette: ['#0c1220', '#1e1b4b', '#31102a', '#e50914'],
    tag: 'ORIGINAL',
  }),
  createDemoItem({
    id: 102,
    title: 'Signal in the Static',
    subtitle: 'Film • Mystery',
    overview:
      'An acoustic engineer restoring abandoned radio towers in the Sahyadri hills uncovers a repeating encrypted broadcast from a weather satellite presumed lost since 1999.',
    mediaType: 'movie',
    rating: 8.6,
    year: '2026',
    maturity: 'PG-13',
    runtime: '2h 08m',
    genres: ['Mystery', 'Sci-Fi', 'Adventure'],
    cast: ['Aarav Deshmukh', 'Clara Lindqvist', 'Kabir Rao'],
    palette: ['#06202b', '#0f3d4c', '#101827', '#06b6d4'],
    tag: 'TRENDING',
  }),
  createDemoItem({
    id: 103,
    title: 'Monsoon Protocol',
    subtitle: 'Limited Series • Action',
    overview:
      'Under relentless Mumbai rains, a cyber-forensics team races to expose a rogue financial syndicate manipulating power grids through compromised container registries.',
    mediaType: 'tv',
    rating: 8.8,
    year: '2025',
    maturity: 'TV-MA',
    runtime: '8 Episodes',
    genres: ['Action', 'Crime', 'Thriller'],
    cast: ['Meera Joshi', 'Vikram Nair', 'Hannah Brooks'],
    palette: ['#1a1025', '#3b0764', '#0f172a', '#a855f7'],
    tag: 'TOP 10',
  }),
  createDemoItem({
    id: 104,
    title: 'Crimson Horizon',
    subtitle: 'Film • Sci-Fi',
    overview:
      'Stranded in low orbit after a solar storm damages their return capsule, two rival flight commanders must trust each other to salvage an experimental thruster.',
    mediaType: 'movie',
    rating: 8.4,
    year: '2025',
    maturity: 'PG-13',
    runtime: '2h 19m',
    genres: ['Sci-Fi', 'Drama', 'Action'],
    cast: ['Sofia Morales', 'Liam Gallagher', 'Kenji Takahashi'],
    palette: ['#2a0a0a', '#7c2d12', '#111827', '#f97316'],
    tag: '4K HDR',
  }),
  createDemoItem({
    id: 105,
    title: 'The Last Compiler',
    subtitle: 'Documentary • History',
    overview:
      'An intimate look at the engineers, mathematicians, and open-source maintainers whose quiet breakthroughs power modern distributed computing.',
    mediaType: 'movie',
    rating: 8.9,
    year: '2026',
    maturity: 'PG',
    runtime: '1h 42m',
    genres: ['Documentary', 'History'],
    cast: ['Dr. Anil Verma', 'Grace Park', 'Thomas Weber'],
    palette: ['#052e16', '#064e3b', '#0f172a', '#10b981'],
    tag: 'NEW',
  }),
  createDemoItem({
    id: 106,
    title: 'Glass Fortress',
    subtitle: 'Season 1 • Espionage',
    overview:
      'Inside a sleek glass consulate perched on a cliffside, a junior analyst notices duplicate audit logs that quietly point straight to the ambassador.',
    mediaType: 'tv',
    rating: 8.2,
    year: '2025',
    maturity: 'TV-14',
    runtime: '10 Episodes',
    genres: ['Thriller', 'Drama', 'Mystery'],
    cast: ['Elena Petrova', 'Rohan Patel', 'Samuel Adeyemi'],
    palette: ['#0f172a', '#1e3a8a', '#172554', '#3b82f6'],
    tag: 'ORIGINAL',
  }),
  createDemoItem({
    id: 107,
    title: 'Night Ferry',
    subtitle: 'Film • Neo-Noir',
    overview:
      'During the final midnight crossing across a fogbound harbor, six strangers realize their tickets were issued by the same missing journalist.',
    mediaType: 'movie',
    rating: 7.9,
    year: '2024',
    maturity: 'R',
    runtime: '1h 54m',
    genres: ['Mystery', 'Crime', 'Drama'],
    cast: ['Nadia Hassan', 'Owen Mercer', 'Priya Iyer'],
    palette: ['#18181b', '#27272a', '#3f1d2e', '#ec4899'],
    tag: 'CRITIC PICK',
  }),
  createDemoItem({
    id: 108,
    title: 'Orbit Kitchen',
    subtitle: 'Season 3 • Comedy',
    overview:
      'A chaotic crew of culinary misfits opens the first late-night spice bar inside an international space transit hub.',
    mediaType: 'tv',
    rating: 8.3,
    year: '2026',
    maturity: 'TV-PG',
    runtime: '3 Seasons',
    genres: ['Comedy', 'Sci-Fi'],
    cast: ['Devika Menon', 'Mateo Silva', 'Chloe Bennett'],
    palette: ['#2e1065', '#4c1d95', '#1c1917', '#eab308'],
    tag: 'COMEDY',
  }),
  createDemoItem({
    id: 109,
    title: 'Paper Planes Over Pune',
    subtitle: 'Film • Coming of Age',
    overview:
      'Three engineering roommates build a rooftop glider for a national competition and discover friendship matters more than first place.',
    mediaType: 'movie',
    rating: 8.5,
    year: '2025',
    maturity: 'PG',
    runtime: '2h 04m',
    genres: ['Drama', 'Comedy', 'Adventure'],
    cast: ['Siddharth Kale', 'Tanvi Sharma', 'Omkar Pawar'],
    palette: ['#082f49', '#0369a1', '#1e293b', '#38bdf8'],
    tag: 'TOP RATED',
  }),
  createDemoItem({
    id: 110,
    title: 'Redline Echo',
    subtitle: 'Film • Action',
    overview:
      'A retired test driver takes one last night shift transporting an autonomous prototype through desert checkpoints.',
    mediaType: 'movie',
    rating: 8.0,
    year: '2026',
    maturity: 'PG-13',
    runtime: '1h 58m',
    genres: ['Action', 'Thriller'],
    cast: ['Zara Khan', 'Daniel Reed', 'Victor Hugo'],
    palette: ['#450a0a', '#991b1b', '#09090b', '#ef4444'],
    tag: 'ACTION',
  }),
  createDemoItem({
    id: 111,
    title: 'Cloudburst',
    subtitle: 'Season 1 • Adventure',
    overview:
      'Storm chasers map high-altitude river systems above the clouds using solar drones and improvised gliders.',
    mediaType: 'tv',
    rating: 8.1,
    year: '2025',
    maturity: 'TV-PG',
    runtime: '6 Episodes',
    genres: ['Adventure', 'Documentary', 'Sci-Fi'],
    cast: ['Maya Rao', 'Jonah Wright', 'Sora Hayashi'],
    palette: ['#134e4a', '#0f766e', '#0c0a09', '#14b8a6'],
    tag: 'HD',
  }),
  createDemoItem({
    id: 112,
    title: 'Midnight Subnet',
    subtitle: 'Limited Series • Thriller',
    overview:
      'A small-town teacher discovers an underground mesh network humming beneath the library basement and gets pulled into an international heist.',
    mediaType: 'tv',
    rating: 8.7,
    year: '2026',
    maturity: 'TV-14',
    runtime: '7 Episodes',
    genres: ['Thriller', 'Mystery', 'Crime'],
    cast: ['Ananya Roy', 'Lucas Meyer', 'Ben Foster'],
    palette: ['#111827', '#312e81', '#18181b', '#6366f1'],
    tag: 'TRENDING',
  }),
];

export const DEMO_ROWS: MediaRowData[] = [
  {
    id: 'trending',
    title: 'Trending Now',
    items: [DEMO_ITEMS[0], DEMO_ITEMS[1], DEMO_ITEMS[2], DEMO_ITEMS[3], DEMO_ITEMS[11], DEMO_ITEMS[4]],
  },
  {
    id: 'originals',
    title: 'StreamFlix Originals',
    items: [DEMO_ITEMS[2], DEMO_ITEMS[5], DEMO_ITEMS[0], DEMO_ITEMS[7], DEMO_ITEMS[10], DEMO_ITEMS[11]],
  },
  {
    id: 'action-thriller',
    title: 'Action & Tech Thrillers',
    items: [DEMO_ITEMS[9], DEMO_ITEMS[3], DEMO_ITEMS[2], DEMO_ITEMS[5], DEMO_ITEMS[6], DEMO_ITEMS[1]],
  },
  {
    id: 'award-winners',
    title: 'Critically Acclaimed Picks',
    items: [DEMO_ITEMS[4], DEMO_ITEMS[8], DEMO_ITEMS[6], DEMO_ITEMS[1], DEMO_ITEMS[10], DEMO_ITEMS[7]],
  },
];
