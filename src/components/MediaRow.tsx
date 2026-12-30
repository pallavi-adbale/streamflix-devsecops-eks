import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MediaItem } from '../types/media';
import { MediaCard } from './MediaCard';

interface MediaRowProps {
  title: string;
  items: MediaItem[];
  myListIds: number[];
  onPlay: (item: MediaItem) => void;
  onMoreInfo: (item: MediaItem) => void;
  onToggleSave: (id: number) => void;
}

export function MediaRow({
  title,
  items,
  myListIds,
  onPlay,
  onMoreInfo,
  onToggleSave,
}: MediaRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollRow = (direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.8);
    el.scrollBy({ left: direction === 'right' ? distance : -distance, behavior: 'smooth' });
  };

  return (
    <section className="media-row" aria-label={title}>
      <h2 className="media-row__title">{title}</h2>

      <div className="media-row__wrapper">
        <button
          type="button"
          className="row-arrow row-arrow--left"
          onClick={() => scrollRow('left')}
          aria-label={`Scroll ${title} left`}
        >
          <ChevronLeft size={26} />
        </button>

        <div className="media-row__scroller" ref={scrollerRef}>
          {items.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              isSaved={myListIds.includes(item.id)}
              onPlay={onPlay}
              onMoreInfo={onMoreInfo}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>

        <button
          type="button"
          className="row-arrow row-arrow--right"
          onClick={() => scrollRow('right')}
          aria-label={`Scroll ${title} right`}
        >
          <ChevronRight size={26} />
        </button>
      </div>
    </section>
  );
}
