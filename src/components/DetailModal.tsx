import { useEffect } from 'react';
import { Check, Play, Plus, Star, X } from 'lucide-react';
import { MediaItem } from '../types/media';

interface DetailModalProps {
  item: MediaItem;
  isSaved: boolean;
  onClose: () => void;
  onPlay: (item: MediaItem) => void;
  onToggleSave: (id: number) => void;
}

export function DetailModal({ item, isSaved, onClose, onPlay, onToggleSave }: DetailModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const matchScore = Math.min(99, Math.max(75, Math.round(item.rating * 10 + 4)));

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div
          className="modal__hero"
          style={{ backgroundImage: `url("${item.backdropUrl}")` }}
        >
          <div className="modal__hero-fade" />
          <button type="button" className="modal__close" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>

          <div className="modal__hero-content">
            <h2>{item.title}</h2>
            <div className="hero__actions">
              <button type="button" className="btn btn--primary" onClick={() => onPlay(item)}>
                <Play size={18} fill="currentColor" />
                Play
              </button>
              <button
                type="button"
                className="btn btn--icon"
                onClick={() => onToggleSave(item.id)}
                aria-label={isSaved ? 'Remove from My List' : 'Add to My List'}
              >
                {isSaved ? <Check size={18} /> : <Plus size={18} />}
              </button>
            </div>
          </div>
        </div>

        <div className="modal__body">
          <div className="modal__main">
            <div className="hero__meta">
              <span className="meta-match">{matchScore}% Match</span>
              <span>{item.year}</span>
              <span className="meta-chip">{item.maturity}</span>
              <span>{item.runtime}</span>
              <span className="meta-rating">
                <Star size={14} fill="currentColor" />
                {item.rating.toFixed(1)}
              </span>
            </div>
            <p className="modal__overview">{item.overview}</p>
          </div>

          <aside className="modal__side">
            <div>
              <span className="label">Genres: </span>
              <span>{item.genres.join(', ')}</span>
            </div>
            <div>
              <span className="label">Format: </span>
              <span>{item.mediaType === 'tv' ? 'TV Series' : 'Feature Film'}</span>
            </div>
            {item.cast.length > 0 && (
              <div>
                <span className="label">Cast: </span>
                <span>{item.cast.join(', ')}</span>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
