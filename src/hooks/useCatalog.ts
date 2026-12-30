import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadCatalog } from '../services/tmdb';
import { MediaItem, MediaRowData, NavTab } from '../types/media';

const STORAGE_KEY = 'streamflix_my_list_v1';

function readStoredIds(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((v): v is number => typeof v === 'number') : [];
  } catch {
    return [];
  }
}

export function useCatalog(activeTab: NavTab, searchQuery: string) {
  const [rows, setRows] = useState<MediaRowData[]>([]);
  const [allItems, setAllItems] = useState<MediaItem[]>([]);
  const [source, setSource] = useState<'tmdb' | 'demo'>('demo');
  const [loading, setLoading] = useState(true);
  const [myListIds, setMyListIds] = useState<number[]>(() => readStoredIds());

  useEffect(() => {
    let active = true;
    loadCatalog().then((result) => {
      if (!active) return;
      setRows(result.rows);
      setAllItems(result.allItems);
      setSource(result.source);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const toggleMyList = useCallback((id: number) => {
    setMyListIds((prev) => {
      const next = prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [id, ...prev];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const heroItem = useMemo(() => {
    if (allItems.length === 0) return null;
    if (activeTab === 'tv') return allItems.find((i) => i.mediaType === 'tv') ?? allItems[0];
    if (activeTab === 'movie') return allItems.find((i) => i.mediaType === 'movie') ?? allItems[0];
    return allItems[0];
  }, [allItems, activeTab]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let pool = allItems;
    if (activeTab === 'tv') pool = allItems.filter((i) => i.mediaType === 'tv');
    if (activeTab === 'movie') pool = allItems.filter((i) => i.mediaType === 'movie');
    if (activeTab === 'new') pool = [...allItems].sort((a, b) => Number(b.year) - Number(a.year));
    if (activeTab === 'mylist') pool = allItems.filter((i) => myListIds.includes(i.id));

    if (!q) return pool;
    return pool.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.overview.toLowerCase().includes(q) ||
        i.genres.some((g) => g.toLowerCase().includes(q)),
    );
  }, [allItems, activeTab, searchQuery, myListIds]);

  const isFilteredView = activeTab !== 'home' || searchQuery.trim().length > 0;

  return {
    rows,
    allItems,
    heroItem,
    filteredItems,
    isFilteredView,
    source,
    loading,
    myListIds,
    toggleMyList,
  };
}
