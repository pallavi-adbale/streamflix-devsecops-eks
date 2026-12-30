import { useEffect, useState } from 'react';
import { ArrowLeft, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react';
import { fetchTrailerKey } from '../services/tmdb';
import { MediaItem } from '../types/media';

interface WatchPlayerProps {
  item: MediaItem;
  onBack: () => void;
}

const TOTAL_SECONDS = 165;

function formatTime(total: number): string {
  const mins = Math.floor(total / 60);
  const secs = Math.floor(total % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function WatchPlayer({ item, onBack }: WatchPlayerProps) {
  const [trailerKey, setTrailerKey] = useState<string | undefined>(item.trailerKey);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    let active = true;
    if (!item.trailerKey) {
      fetchTrailerKey(item).then((key) => {
        if (active && key) setTrailerKey(key);
      });
    }
    return () => {
      active = false;
    };
  }, [item]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  useEffect(() => {
    if (!playing || trailerKey) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= TOTAL_SECONDS ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, trailerKey]);

  const percent = (progress / TOTAL_SECONDS) * 100;

  return (
    <div className="player" role="region" aria-label={`Playing ${item.title}`}>
      <div className="player__top">
        <button type="button" className="player__back" onClick={onBack}>
          <ArrowLeft size={22} />
          <span>Back to Browse</span>
        </button>
        <div className="player__now">
          <span>Now Playing:</span> <strong>{item.title}</strong>
        </div>
      </div>

      {trailerKey ? (
        <iframe
          className="player__iframe"
          src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`}
          title={`${item.title} trailer`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <div
          className={`player__stage ${playing ? 'player__stage--playing' : ''}`}
          style={{ backgroundImage: `url("${item.backdropUrl}")` }}
        >
          <div className="player__stage-overlay">
            <div className="player__stage-pill">
              {playing ? 'PREVIEW PLAYING' : 'PAUSED'} • DEMO STREAM
            </div>
            <h1>{item.title}</h1>
            <p>{item.overview}</p>
          </div>

          <div className="player__controls">
            <input
              type="range"
              min={0}
              max={TOTAL_SECONDS}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              aria-label="Seek timeline"
              style={{
                background: `linear-gradient(to right, #e50914 ${percent}%, rgba(255,255,255,0.28) ${percent}%)`,
              }}
            />

            <div className="player__bar">
              <div className="player__bar-group">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause' : 'Play'}
                >
                  {playing ? <Pause size={22} /> : <Play size={22} fill="currentColor" />}
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setProgress((p) => Math.max(0, p - 10))}
                  aria-label="Rewind 10 seconds"
                >
                  <RotateCcw size={18} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setProgress((p) => Math.min(TOTAL_SECONDS, p + 10))}
                  aria-label="Skip forward 10 seconds"
                >
                  <RotateCw size={18} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute' : 'Mute'}
                >
                  {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
                </button>
                <span className="player__time">
                  {formatTime(progress)} / {formatTime(TOTAL_SECONDS)}
                </span>
              </div>

              <span className="player__hint">
                Add a TMDB v3 API key to stream live YouTube trailers
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
