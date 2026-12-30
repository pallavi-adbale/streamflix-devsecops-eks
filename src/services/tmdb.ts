import { DEMO_ITEMS, DEMO_ROWS } from '../data/demoCatalog';
import { MediaItem, MediaRowData, MediaType } from '../types/media';

const API_KEY = (import.meta.env.VITE_APP_TMDB_V3_API_KEY ?? '').trim();
const BASE_URL = (import.meta.env.VITE_APP_API_ENDPOINT_URL ?? 'https://api.themoviedb.org/3').replace(/\/+$/, '');
const IMG_W780 = 'https://image.tmdb.org/t/p/w780';
const IMG_ORIGINAL = 'https://image.tmdb.org/t/p/original';

interface TmdbResult {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  media_type?: string;
  backdrop_path?: string | null;
  poster_path?: string | null;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  adult?: boolean;
  genre_ids?: number[];
}

interface TmdbListResponse {
  results?: TmdbResult[];
}

interface TmdbVideoResponse {
  results?: Array<{ key: string; site: string; type: string }>;
}

const GENRE_MAP: Record<number, string> = {
  12: 'Adventure',
  14: 'Fantasy',
  16: 'Animation',
  18: 'Drama',
  27: 'Horror',
  28: 'Action',
  35: 'Comedy',
  36: 'History',
  53: 'Thriller',
  80: 'Crime',
  99: 'Documentary',
  878: 'Sci-Fi',
  9648: 'Mystery',
  10749: 'Romance',
  10759: 'Action & Adventure',
  10765: 'Sci-Fi & Fantasy',
};

export function hasTmdbApiKey(): boolean {
  return API_KEY.length > 0;
}

function mapTmdbItem(item: TmdbResult, fallbackType: MediaType): MediaItem | null {
  if (!item.backdrop_path && !item.poster_path) {
    return null;
  }
  const mediaType: MediaType = item.media_type === 'tv' || item.media_type === 'movie'
    ? item.media_type
    : fallbackType;
  const dateStr = item.release_date || item.first_air_date || '';
  const year = dateStr ? dateStr.slice(0, 4) : '2026';
  const genres = (item.genre_ids ?? [])
    .map((id) => GENRE_MAP[id])
    .filter((label): label is string => Boolean(label))
    .slice(0, 3);

  return {
    id: item.id,
    title: item.title || item.name || 'Untitled',
    overview: item.overview || 'No description available yet.',
    mediaType,
    backdropUrl: item.backdrop_path ? `${IMG_ORIGINAL}${item.backdrop_path}` : `${IMG_W780}${item.poster_path}`,
    posterUrl: item.backdrop_path ? `${IMG_W780}${item.backdrop_path}` : `${IMG_W780}${item.poster_path}`,
    rating: Number((item.vote_average ?? 7.8).toFixed(1)),
    year,
    maturity: item.adult ? 'R' : mediaType === 'tv' ? 'TV-14' : 'PG-13',
    runtime: mediaType === 'tv' ? 'Series' : 'Feature Film',
    genres: genres.length > 0 ? genres : [mediaType === 'tv' ? 'Series' : 'Movie'],
    cast: [],
    accentColor: '#e50914',
  };
}

async function fetchTmdbRow(path: string, fallbackType: MediaType): Promise<MediaItem[]> {
  const separator = path.includes('?') ? '&' : '?';
  const res = await fetch(`${BASE_URL}${path}${separator}api_key=${encodeURIComponent(API_KEY)}&language=en-US`);
  if (!res.ok) {
    throw new Error(`TMDB request failed (${res.status})`);
  }
  const data = (await res.json()) as TmdbListResponse;
  return (data.results ?? [])
    .map((raw) => mapTmdbItem(raw, fallbackType))
    .filter((item): item is MediaItem => item !== null)
    .slice(0, 14);
}

export async function loadCatalog(): Promise<{
  rows: MediaRowData[];
  allItems: MediaItem[];
  source: 'tmdb' | 'demo';
}> {
  if (!hasTmdbApiKey()) {
    return { rows: DEMO_ROWS, allItems: DEMO_ITEMS, source: 'demo' };
  }

  try {
    const [trending, tvPopular, actionMovies, sciFi] = await Promise.all([
      fetchTmdbRow('/trending/all/week', 'movie'),
      fetchTmdbRow('/tv/popular', 'tv'),
      fetchTmdbRow('/discover/movie?with_genres=28&sort_by=popularity.desc', 'movie'),
      fetchTmdbRow('/discover/movie?with_genres=878&sort_by=vote_average.desc&vote_count.gte=300', 'movie'),
    ]);

    const rows: MediaRowData[] = [
      { id: 'trending', title: 'Trending Now', items: trending },
      { id: 'tv-popular', title: 'Popular TV Shows', items: tvPopular },
      { id: 'action', title: 'High-Octane Action', items: actionMovies },
      { id: 'scifi', title: 'Top Rated Sci-Fi', items: sciFi },
    ].filter((r) => r.items.length > 0);

    const uniqueMap = new Map<number, MediaItem>();
    for (const row of rows) {
      for (const item of row.items) {
        uniqueMap.set(item.id, item);
      }
    }

    if (rows.length === 0) {
      return { rows: DEMO_ROWS, allItems: DEMO_ITEMS, source: 'demo' };
    }

    return { rows, allItems: Array.from(uniqueMap.values()), source: 'tmdb' };
  } catch {
    return { rows: DEMO_ROWS, allItems: DEMO_ITEMS, source: 'demo' };
  }
}

export async function fetchTrailerKey(item: MediaItem): Promise<string | undefined> {
  if (!hasTmdbApiKey()) {
    return undefined;
  }
  try {
    const res = await fetch(
      `${BASE_URL}/${item.mediaType}/${item.id}/videos?api_key=${encodeURIComponent(API_KEY)}&language=en-US`,
    );
    if (!res.ok) return undefined;
    const data = (await res.json()) as TmdbVideoResponse;
    const match = (data.results ?? []).find(
      (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'),
    );
    return match?.key;
  } catch {
    return undefined;
  }
}
