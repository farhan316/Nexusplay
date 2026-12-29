import { useCallback, useEffect, useState } from 'react';
import { GameComment, GameItem } from '../types';
import { SEED_GAMES } from '../data/seedGames';

const STORAGE_GAMES_KEY = 'nova_games_v1';
const STORAGE_LIKES_KEY = 'nova_liked_ids_v1';
const STORAGE_PLAYED_KEY = 'nova_played_ids_v1';

const LEGACY_KEYS: Record<string, string> = {
  [STORAGE_GAMES_KEY]: 'nexusplay_games_v1',
  [STORAGE_LIKES_KEY]: 'nexusplay_liked_ids_v1',
  [STORAGE_PLAYED_KEY]: 'nexusplay_played_ids_v1',
};

function readWithLegacyFallback(key: string): string | null {
  const current = localStorage.getItem(key);
  if (current) return current;
  const legacyKey = LEGACY_KEYS[key];
  return legacyKey ? localStorage.getItem(legacyKey) : null;
}

function loadInitialGames(): GameItem[] {
  try {
    const raw = readWithLegacyFallback(STORAGE_GAMES_KEY);
    if (!raw) return SEED_GAMES;
    const parsed = JSON.parse(raw) as GameItem[];
    if (!Array.isArray(parsed) || parsed.length === 0) return SEED_GAMES;
    // Merge newly shipped built-in games and refresh built-in copy/SEO tags while preserving user stats & uploads
    const seedMap = new Map(SEED_GAMES.map((s) => [s.id, s]));
    const updated = parsed.map((g) => {
      if (g.isUserSubmitted) return g;
      const latest = seedMap.get(g.id);
      if (!latest) return g;
      return {
        ...g,
        description: latest.description,
        tags: latest.tags,
        controls: latest.controls,
      };
    });
    const existingIds = new Set(updated.map((g) => g.id));
    const missingSeeds = SEED_GAMES.filter((s) => !existingIds.has(s.id));
    return missingSeeds.length > 0 ? [...updated, ...missingSeeds] : updated;
  } catch {
    return SEED_GAMES;
  }
}

function loadInitialIdList(key: string): string[] {
  try {
    const raw = readWithLegacyFallback(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export interface NewGamePayload {
  title: string;
  developer: string;
  category: GameItem['category'];
  tags: string[];
  thumbnail: string;
  sourceType: 'embed-url' | 'html-code';
  embedUrl?: string;
  htmlCode?: string;
  description: string;
  controls: string;
}

export function usePortalStore() {
  const [games, setGames] = useState<GameItem[]>(loadInitialGames);
  const [likedIds, setLikedIds] = useState<string[]>(() => loadInitialIdList(STORAGE_LIKES_KEY));
  const [playedIds, setPlayedIds] = useState<string[]>(() => loadInitialIdList(STORAGE_PLAYED_KEY));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_GAMES_KEY, JSON.stringify(games));
    } catch {
      // Handle storage quota gracefully
    }
  }, [games]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LIKES_KEY, JSON.stringify(likedIds));
    } catch {
      // Ignore storage errors
    }
  }, [likedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PLAYED_KEY, JSON.stringify(playedIds));
    } catch {
      // Ignore storage errors
    }
  }, [playedIds]);

  const recordPlay = useCallback((gameId: string) => {
    setGames((prev) =>
      prev.map((g) => (g.id === gameId ? { ...g, plays: g.plays + 1 } : g))
    );
    setPlayedIds((prev) => [gameId, ...prev.filter((id) => id !== gameId)].slice(0, 12));
  }, []);

  const toggleLike = useCallback((gameId: string) => {
    setLikedIds((prev) => {
      const already = prev.includes(gameId);
      setGames((curr) =>
        curr.map((g) =>
          g.id === gameId
            ? { ...g, likes: Math.max(0, g.likes + (already ? -1 : 1)) }
            : g
        )
      );
      return already ? prev.filter((id) => id !== gameId) : [...prev, gameId];
    });
  }, []);

  const addComment = useCallback(
    (gameId: string, author: string, rating: number, text: string) => {
      const comment: GameComment = {
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        author: author.trim() || 'Player',
        rating: Math.max(1, Math.min(5, Math.round(rating))),
        text: text.trim(),
        createdAt: new Date().toISOString(),
      };
      setGames((prev) =>
        prev.map((g) => {
          if (g.id !== gameId) return g;
          const totalScore = g.rating * g.ratingCount + comment.rating;
          const nextCount = g.ratingCount + 1;
          return {
            ...g,
            rating: Number((totalScore / nextCount).toFixed(1)),
            ratingCount: nextCount,
            comments: [comment, ...g.comments],
          };
        })
      );
    },
    []
  );

  const publishGame = useCallback((payload: NewGamePayload): GameItem => {
    const newGame: GameItem = {
      id: `dev-${Date.now()}`,
      title: payload.title.trim(),
      developer: payload.developer.trim(),
      category: payload.category,
      tags: payload.tags.length > 0 ? payload.tags : [payload.category],
      thumbnail: payload.thumbnail,
      sourceType: payload.sourceType,
      embedUrl: payload.sourceType === 'embed-url' ? payload.embedUrl?.trim() : undefined,
      htmlCode: payload.sourceType === 'html-code' ? payload.htmlCode : undefined,
      description: payload.description.trim(),
      controls: payload.controls.trim() || 'Mouse or Keyboard',
      plays: 1,
      likes: 0,
      rating: 5.0,
      ratingCount: 1,
      isUserSubmitted: true,
      isTrending: true,
      createdAt: new Date().toISOString(),
      comments: [],
    };
    setGames((prev) => [newGame, ...prev]);
    return newGame;
  }, []);

  const updateGame = useCallback((gameId: string, payload: NewGamePayload) => {
    setGames((prev) =>
      prev.map((g) =>
        g.id === gameId
          ? {
              ...g,
              title: payload.title.trim(),
              developer: payload.developer.trim(),
              category: payload.category,
              tags: payload.tags.length > 0 ? payload.tags : [payload.category],
              thumbnail: payload.thumbnail,
              sourceType: payload.sourceType,
              embedUrl: payload.sourceType === 'embed-url' ? payload.embedUrl?.trim() : undefined,
              htmlCode: payload.sourceType === 'html-code' ? payload.htmlCode : undefined,
              description: payload.description.trim(),
              controls: payload.controls.trim() || 'Mouse or Keyboard',
            }
          : g
      )
    );
  }, []);

  const deleteGame = useCallback((gameId: string) => {
    setGames((prev) => prev.filter((g) => g.id !== gameId));
    setLikedIds((prev) => prev.filter((id) => id !== gameId));
  }, []);

  return {
    games,
    likedIds,
    playedIds,
    recordPlay,
    toggleLike,
    addComment,
    publishGame,
    updateGame,
    deleteGame,
  };
}
