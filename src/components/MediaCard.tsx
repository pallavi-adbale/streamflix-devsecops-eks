import { Check, ChevronDown, Play, Plus } from 'lucide-react';
import { MediaItem } from '../types/media';

interface MediaCardProps {
  item: MediaItem;
  isSaved: boolean;
  onPlay: (item: MediaItem) => void;
  onMoreInfo: (item: MediaItem) => void;
  onToggleSave: (id: number) => void;
}

export function MediaCard({ item, isSaved, onPlay, onMoreInfo, onToggleSave }: MediaCardProps) {
  const matchScore = Math.min(99, Math.max(72, Math.round(item.rating * 10 + 3)));

  return (
    <article className="media-card">
      <button
        type="button"
        className="media-card__poster-btn"
        onClick={() => onMoreInfo(item)}
        aria-label={`View details for ${item.title}`}
      >
        <img src={item.posterUrl} alt={item.title} loading="lazy" />
      </button>

      <div className="media-card__panel">
        <div className="media-card__actions">
          <button
            type="button"
            className="circle-btn circle-btn--filled"
            onClick={() => onPlay(item)}
            aria-label={`Play ${item.title}`}
          >
            <Play size={14} fill="currentColor" />
          </button>
          <button
            type="button"
            className="circle-btn"
            onClick={() => onToggleSave(item.id)}
            aria-label={isSaved ? `Remove ${item.title} from My List` : `Add ${item.title} to My List`}
          >
            {isSaved ? <Check size={14} /> : <Plus size={14} />}
          </button>
          <button
            type="button"
            className="circle-btn circle-btn--right"
            onClick={() => onMoreInfo(item)}
            aria-label={`More info for ${item.title}`}
          >
            <ChevronDown size={15} />
          </button>
        </div>

        <h3 className="media-card__title">{item.title}</h3>
        <div className="media-card__meta">
          <span className="meta-match">{matchScore}%</span>
          <span className="meta-chip">{item.maturity}</span>
          <span>{item.year}</span>
        </div>
        <div className="media-card__genres">{item.genres.slice(0, 2).join(' • ')}</div>
      </div>
    </article>
  );
}
