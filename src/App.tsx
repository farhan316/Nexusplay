import { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  LayoutDashboard,
  Upload,
} from 'lucide-react';
import { AppView, FilterCategory, GameItem } from './types';
import { NewGamePayload, usePortalStore } from './store/usePortalStore';
import { FloatingDock } from './components/FloatingDock';
import { BentoMosaic } from './components/BentoMosaic';
import { GamePlayerView } from './components/GamePlayerView';
import { DeveloperDashboard } from './components/DeveloperDashboard';
import { UploadModal } from './components/UploadModal';
import { SeoContentHub } from './components/SeoContentHub';
import { applyRouteSeo } from './utils/seo';

const CATEGORY_LIST: { id: FilterCategory; label: string }[] = [
  { id: 'All', label: 'All Games' },
  { id: 'Action', label: 'Action' },
  { id: 'Racing', label: 'Racing' },
  { id: 'Puzzle', label: 'Puzzle' },
  { id: 'Arcade', label: 'Arcade' },
  { id: '3D', label: '3D' },
  { id: 'Multiplayer', label: 'Multiplayer' },
  { id: 'Strategy', label: 'Strategy' },
  { id: 'Sports', label: 'Sports' },
];

function ObsidianFacetBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#0B0D10]" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        {/* Low-poly geometric facets in Obsidian Slate + subtle Lime/Amber edges (strictly zero purple) */}
        <polygon points="0,0 320,0 180,260" fill="#10151C" />
        <polygon points="320,0 740,0 480,220" fill="#0E1218" />
        <polygon points="740,0 1120,0 960,240" fill="#121820" />
        <polygon points="1120,0 1440,0 1440,280 960,240" fill="#101816" />
        <polygon points="0,0 180,260 0,520" fill="#131914" />
        <polygon points="180,260 480,220 340,540" fill="#0C1015" />
        <polygon points="480,220 960,240 680,520" fill="#11161E" />
        <polygon points="960,240 1440,280 1200,600" fill="#141B16" />
        <polygon points="0,520 340,540 160,900 0,900" fill="#0E1418" />
        <polygon points="340,540 680,520 520,900 160,900" fill="#13171D" />
        <polygon points="680,520 1200,600 940,900 520,900" fill="#0C1014" />
        <polygon points="1200,600 1440,280 1440,900 940,900" fill="#161410" />
        {/* Crisp whisper-subtle accent shards */}
        <polygon points="0,0 140,0 40,240" fill="#A3E635" fillOpacity="0.06" />
        <polygon points="1440,0 1260,0 1440,340" fill="#A3E635" fillOpacity="0.07" />
        <polygon points="1440,900 1180,900 1440,620" fill="#F59E0B" fillOpacity="0.06" />
        <polygon points="0,900 220,900 0,680" fill="#F59E0B" fillOpacity="0.05" />
      </svg>
    </div>
  );
}

export default function App() {
  const {
    games,
    likedIds,
    playedIds,
    recordPlay,
    toggleLike,
    addComment,
    publishGame,
    updateGame,
    deleteGame,
  } = usePortalStore();

  const [view, setView] = useState<AppView>('home');
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<GameItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qGame = params.get('game');
    const qView = params.get('view');
    const qSearch = params.get('q');
    const hash = window.location.hash;

    if (qGame && games.some((g) => g.id === qGame)) {
      setActiveGameId(qGame);
      setView('player');
    } else if (qView === 'dashboard') {
      setView('dashboard');
    } else if (qSearch) {
      setSearchQuery(qSearch);
      setSearchOpen(true);
    } else if (hash.startsWith('#game=')) {
      const id = decodeURIComponent(hash.slice(6));
      if (games.some((g) => g.id === id)) {
        setActiveGameId(id);
        setView('player');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePlayGame = (game: GameItem) => {
    recordPlay(game.id);
    setActiveGameId(game.id);
    setSearchOpen(false);
    setCategoriesOpen(false);
    setView('player');
    window.history.replaceState(null, '', `${window.location.pathname}?game=${encodeURIComponent(game.id)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (next: AppView) => {
    setView(next);
    if (next !== 'player') setActiveGameId(null);
    if (next !== 'home') {
      setSearchOpen(false);
      setCategoriesOpen(false);
    }
    const nextUrl =
      next === 'dashboard' ? `${window.location.pathname}?view=dashboard` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveGame = (payload: NewGamePayload, editingId?: string) => {
    if (editingId) {
      updateGame(editingId, payload);
      showToast(`Updated "${payload.title}"`);
    } else {
      const created = publishGame(payload);
      setSelectedCategory('All');
      setSearchQuery('');
      setView('home');
      showToast(`Published "${created.title}" live to NexusPlay`);
    }
    setEditingGame(null);
  };

  const handleDeleteGame = (gameId: string) => {
    const target = games.find((g) => g.id === gameId);
    deleteGame(gameId);
    if (activeGameId === gameId) {
      setActiveGameId(null);
      setView('dashboard');
    }
    if (target) showToast(`Deleted "${target.title}"`);
  };

  const activeGame = useMemo(
    () => games.find((g) => g.id === activeGameId) || null,
    [games, activeGameId]
  );

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return games.filter((g) => {
      const matchCat = selectedCategory === 'All' || g.category === selectedCategory;
      const matchQuery =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.developer.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [games, selectedCategory, searchQuery]);

  const isDefaultMosaic = selectedCategory === 'All' && !searchQuery.trim();

  useEffect(() => {
    applyRouteSeo(view, activeGame, selectedCategory, searchQuery);
  }, [view, activeGame, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col text-[#F9FAFB] pb-20 md:pb-8 relative">
      <ObsidianFacetBackdrop />

      <FloatingDock
        view={view}
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
        searchOpen={searchOpen}
        categoriesOpen={categoriesOpen}
        onToggleSearch={() => {
          setSearchOpen((o) => !o);
          setCategoriesOpen(false);
        }}
        onToggleCategories={() => {
          setCategoriesOpen((o) => !o);
          setSearchOpen(false);
        }}
        onSearchChange={setSearchQuery}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setView('home');
        }}
        onNavigate={handleNavigate}
        onOpenUpload={() => {
          setEditingGame(null);
          setUploadOpen(true);
        }}
        categories={CATEGORY_LIST}
      />

      <main className="flex-1 w-full">
        {view === 'home' && (
          <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-5 sm:pt-6">
            {/* Active filter / search header only when filtered */}
            {!isDefaultMosaic && (
              <div className="flex items-center justify-between gap-4 mb-4 px-1">
                <div className="flex items-center gap-2.5">
                  <h1 className="text-lg sm:text-xl font-extrabold text-[#F9FAFB]">
                    {searchQuery.trim()
                      ? `Search: "${searchQuery.trim()}"`
                      : `${selectedCategory} Games`}
                  </h1>
                  <span className="text-xs font-mono text-[#9CA3AF] tabular-nums">
                    ({filteredGames.length})
                  </span>
                </div>
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                  className="text-xs font-semibold text-[#A3E635] hover:text-[#BEF264] cursor-pointer"
                >
                  Clear filter
                </button>
              </div>
            )}

            {filteredGames.length === 0 ? (
              <div className="mt-10 p-12 rounded-2xl bg-[#14181F]/90 border border-[#232933] text-center space-y-3 max-w-lg mx-auto">
                <p className="text-lg font-bold text-[#F9FAFB]">No games match</p>
                <p className="text-sm text-[#9CA3AF]">
                  Try another keyword or clear your category filter.
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                  className="mt-2 px-5 py-2.5 rounded-full bg-[#A3E635] text-[#0B0D10] text-sm font-bold hover:bg-[#BEF264] cursor-pointer"
                >
                  Show All Games
                </button>
              </div>
            ) : (
              <BentoMosaic
                games={filteredGames}
                playedIds={playedIds}
                isDefaultMosaic={isDefaultMosaic}
                onPlay={handlePlayGame}
              />
            )}

            {/* Rich Original Editorial SEO Hub & FAQ below the fold */}
            {isDefaultMosaic && (
              <SeoContentHub
                games={games}
                onPlayGame={handlePlayGame}
                onSelectCategory={(cat) => {
                  setSelectedCategory(cat);
                  setView('home');
                }}
                onOpenUpload={() => {
                  setEditingGame(null);
                  setUploadOpen(true);
                }}
              />
            )}
          </div>
        )}

        {view === 'player' && activeGame && (
          <GamePlayerView
            game={activeGame}
            allGames={games}
            isLiked={likedIds.includes(activeGame.id)}
            onBack={() => handleNavigate('home')}
            onPlayRelated={handlePlayGame}
            onToggleLike={toggleLike}
            onAddComment={addComment}
          />
        )}

        {view === 'dashboard' && (
          <DeveloperDashboard
            games={games}
            onPlay={handlePlayGame}
            onOpenUpload={() => {
              setEditingGame(null);
              setUploadOpen(true);
            }}
            onEdit={(game) => {
              setEditingGame(game);
              setUploadOpen(true);
            }}
            onDelete={handleDeleteGame}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="hidden md:block mt-12">
        <div className="max-w-[1440px] mx-auto px-6 py-5 flex items-center justify-between text-xs text-[#6B7280]">
          <span>© 2026 NexusPlay · Instant browser arcade</span>
          <div className="flex items-center gap-6">
            <button onClick={() => handleNavigate('home')} className="hover:text-[#F9FAFB] cursor-pointer">
              Discover
            </button>
            <button onClick={() => handleNavigate('dashboard')} className="hover:text-[#F9FAFB] cursor-pointer">
              Developer Dashboard
            </button>
            <button
              onClick={() => {
                setEditingGame(null);
                setUploadOpen(true);
              }}
              className="hover:text-[#A3E635] cursor-pointer"
            >
              Publish Game
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[#0B0D10]/95 backdrop-blur-md border-t border-[#232933] flex items-center justify-around px-2">
        <button
          onClick={() => handleNavigate('home')}
          className={`flex flex-col items-center justify-center gap-1 px-4 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
            view === 'home' || view === 'player' ? 'text-[#A3E635]' : 'text-[#9CA3AF]'
          }`}
        >
          <Compass className="w-5 h-5" />
          Games
        </button>
        <button
          onClick={() => {
            setEditingGame(null);
            setUploadOpen(true);
          }}
          className="flex flex-col items-center justify-center gap-1 px-4 py-1.5 rounded-lg text-[11px] font-semibold text-[#F9FAFB] cursor-pointer"
        >
          <Upload className="w-5 h-5 text-[#A3E635]" />
          Upload
        </button>
        <button
          onClick={() => handleNavigate('dashboard')}
          className={`flex flex-col items-center justify-center gap-1 px-4 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
            view === 'dashboard' ? 'text-[#A3E635]' : 'text-[#9CA3AF]'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          Dashboard
        </button>
      </nav>

      {/* Upload / Edit Modal */}
      <UploadModal
        open={uploadOpen}
        editingGame={editingGame}
        onClose={() => {
          setUploadOpen(false);
          setEditingGame(null);
        }}
        onSubmit={handleSaveGame}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 px-4 py-3 rounded-xl bg-[#14181F] border border-[#A3E635] text-sm font-medium text-[#F9FAFB] shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
