export type MediaType = 'movie' | 'tv';

export type NavTab = 'home' | 'tv' | 'movie' | 'new' | 'mylist';

export interface MediaItem {
  id: number;
  title: string;
  overview: string;
  mediaType: MediaType;
  backdropUrl: string;
  posterUrl: string;
  rating: number;
  year: string;
  maturity: string;
  runtime: string;
  genres: string[];
  cast: string[];
  trailerKey?: string;
  accentColor?: string;
}

export interface MediaRowData {
  id: string;
  title: string;
  items: MediaItem[];
}
