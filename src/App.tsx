import { useState } from 'react';
import { DetailModal } from './components/DetailModal';
import { Footer } from './components/Footer';
import { HeroBanner } from './components/HeroBanner';
import { MediaCard } from './components/MediaCard';
import { MediaRow } from './components/MediaRow';
import { Navbar } from './components/Navbar';
import { WatchPlayer } from './components/WatchPlayer';
import { useCatalog } from './hooks/useCatalog';
import { MediaItem, NavTab } from './types/media';

const TAB_TITLES: Record<NavTab, string> = {
  home: 'Browse All',
  tv: 'TV Shows',
  movie: 'Movies',
  new: 'New & Popular',
  mylist: 'My List',
};

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [playingItem, setPlayingItem] = useState<MediaItem | null>(null);

  const {
    rows,
    heroItem,
    filteredItems,
    isFilteredView,
    source,
    loading,
    myListIds,
    toggleMyList,
  } = useCatalog(activeTab, searchQuery);

  const handlePlay = (item: MediaItem) => {
    setSelectedItem(null);
    setPlayingItem(item);
  };

  return (
    <div className="app">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        source={source}
        myListCount={myListIds.length}
      />

      {loading ? (
        <main className="loading-screen">
          <div className="spinner" aria-label="Loading catalog" />
          <span>Loading StreamFlix catalog...</span>
        </main>
      ) : isFilteredView ? (
        <main className="grid-section">
          <div className="grid-section__header">
            <h1>{searchQuery.trim() ? `Results for "${searchQuery.trim()}"` : TAB_TITLES[activeTab]}</h1>
            <span>
              {filteredItems.length} {filteredItems.length === 1 ? 'title' : 'titles'}
            </span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="empty-state">
              <h2>No matching titles found</h2>
              <p>
                {activeTab === 'mylist'
                  ? 'Click the + button on any movie or show to save it to My List.'
                  : 'Try a different keyword or clear the search filter.'}
              </p>
            </div>
          ) : (
            <div className="media-grid">
              {filteredItems.map((item) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  isSaved={myListIds.includes(item.id)}
                  onPlay={handlePlay}
                  onMoreInfo={setSelectedItem}
                  onToggleSave={toggleMyList}
                />
              ))}
            </div>
          )}
        </main>
      ) : (
        <main>
          {heroItem && (
            <HeroBanner
              item={heroItem}
              isSaved={myListIds.includes(heroItem.id)}
              onPlay={handlePlay}
              onMoreInfo={setSelectedItem}
              onToggleSave={toggleMyList}
            />
          )}

          <div className="rows-container">
            {rows.map((row) => (
              <MediaRow
                key={row.id}
                title={row.title}
                items={row.items}
                myListIds={myListIds}
                onPlay={handlePlay}
                onMoreInfo={setSelectedItem}
                onToggleSave={toggleMyList}
              />
            ))}
          </div>
        </main>
      )}

      <Footer />

      {selectedItem && (
        <DetailModal
          item={selectedItem}
          isSaved={myListIds.includes(selectedItem.id)}
          onClose={() => setSelectedItem(null)}
          onPlay={handlePlay}
          onToggleSave={toggleMyList}
        />
      )}

      {playingItem && <WatchPlayer item={playingItem} onBack={() => setPlayingItem(null)} />}
    </div>
  );
}

export default App;
