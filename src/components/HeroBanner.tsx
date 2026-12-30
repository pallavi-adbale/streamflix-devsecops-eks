import { Check, Info, Play, Plus } from 'lucide-react';
import { MediaItem } from '../types/media';

interface HeroBannerProps {
  item: MediaItem;
  isSaved: boolean;
  onPlay: (item: MediaItem) => void;
  onMoreInfo: (item: MediaItem) => void;
  onToggleSave: (id: number) => void;
}

export function HeroBanner({ item, isSaved, onPlay, onMoreInfo, onToggleSave }: HeroBannerProps) {
  const matchScore = Math.min(99, Math.max(76, Math.round(item.rating * 10 + 4)));

  return (
    <section
      className="hero"
      style={{ backgroundImage: `url("${item.backdropUrl}")` }}
      aria-label={`Featured title: ${item.title}`}
    >
      <div className="hero__overlay" />
      <div className="hero__content">
        <div className="hero__kicker">
          <span className="hero__badge">N</span>
          <span>{item.mediaType === 'tv' ? 'SERIES' : 'FILM'}</span>
        </div>

        <h1 className="hero__title">{item.title}</h1>

        <div className="hero__meta">
          <span className="meta-match">{matchScore}% Match</span>
          <span>{item.year}</span>
          <span className="meta-chip">{item.maturity}</span>
          <span>{item.runtime}</span>
          <span className="meta-chip">HD</span>
        </div>

        <p className="hero__overview">{item.overview}</p>

        <div className="hero__actions">
          <button type="button" className="btn btn--primary" onClick={() => onPlay(item)}>
            <Play size={18} fill="currentColor" />
            Play
          </button>
          <button type="button" className="btn btn--secondary" onClick={() => onMoreInfo(item)}>
            <Info size={18} />
            More Info
          </button>
          <button
            type="button"
            className="btn btn--icon"
            onClick={() => onToggleSave(item.id)}
            aria-label={isSaved ? 'Remove from My List' : 'Add to My List'}
            title={isSaved ? 'Remove from My List' : 'Add to My List'}
          >
            {isSaved ? <Check size={18} /> : <Plus size={18} />}
          </button>
        </div>
      </div>
    </section>
  );
}
