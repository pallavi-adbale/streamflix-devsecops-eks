import { useEffect, useState } from 'react';
import { Bell, Search, X } from 'lucide-react';
import { NavTab } from '../types/media';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  source: 'tmdb' | 'demo';
  myListCount: number;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'tv', label: 'TV Shows' },
  { id: 'movie', label: 'Movies' },
  { id: 'new', label: 'New & Popular' },
  { id: 'mylist', label: 'My List' },
];

export function Navbar({
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  source,
  myListCount,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__left">
        <button
          type="button"
          className="brand"
          onClick={() => {
            onSelectTab('home');
            onSearchChange('');
          }}
          aria-label="StreamFlix Home"
        >
          STREAM<span>FLIX</span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-link ${activeTab === item.id ? 'nav-link--active' : ''}`}
              onClick={() => onSelectTab(item.id)}
            >
              {item.label}
              {item.id === 'mylist' && myListCount > 0 && (
                <span className="nav-count">{myListCount}</span>
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="navbar__right">
        <span
          className={`source-badge ${source === 'tmdb' ? 'source-badge--live' : 'source-badge--demo'}`}
          title={
            source === 'tmdb'
              ? 'Connected to live TMDB v3 API'
              : 'Running with built-in demo catalog (set VITE_APP_TMDB_V3_API_KEY for live TMDB data)'
          }
        >
          <span className="source-dot" />
          {source === 'tmdb' ? 'TMDB LIVE' : 'DEMO MODE'}
        </span>

        <div className={`search-box ${searchOpen || searchQuery ? 'search-box--open' : ''}`}>
          <button
            type="button"
            className="icon-btn"
            aria-label="Search titles"
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            <Search size={18} />
          </button>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Titles, genres..."
            aria-label="Search movies and shows"
          />
          {searchQuery && (
            <button
              type="button"
              className="icon-btn"
              aria-label="Clear search"
              onClick={() => onSearchChange('')}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button type="button" className="icon-btn hide-mobile" aria-label="Notifications">
          <Bell size={18} />
        </button>

        <div className="avatar" aria-label="User profile">
          SF
        </div>
      </div>
    </header>
  );
}
