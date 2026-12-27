import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Maximize2,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Share2,
  Star,
  ThumbsUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameItem } from '../types';
import { formatCount, formatRelativeDate } from '../utils/security';
import { GameRuntime } from './games/GameRuntime';
import { GameThumbnail } from './GameThumbnail';

interface GamePlayerViewProps {
  game: GameItem;
  allGames: GameItem[];
  isLiked: boolean;
  onBack: () => void;
  onPlayRelated: (game: GameItem) => void;
  onToggleLike: (gameId: string) => void;
  onAddComment: (gameId: string, author: string, rating: number, text: string) => void;
}

export function GamePlayerView({
  game,
  allGames,
  isLiked,
  onBack,
  onPlayRelated,
  onToggleLike,
  onAddComment,
}: GamePlayerViewProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [restartKey, setRestartKey] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [theaterMode, setTheaterMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Comment form state
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');

  const relatedGames = useMemo(() => {
    const others = allGames.filter((g) => g.id !== game.id);
    return others
      .sort((a, b) => {
        const aMatch = a.category === game.category ? 1 : 0;
        const bMatch = b.category === game.category ? 1 : 0;
        if (bMatch !== aMatch) return bMatch - aMatch;
        return b.plays - a.plays;
      })
      .slice(0, 6);
  }, [allGames, game.category, game.id]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    const el = viewportRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.()
        .then(() => setIsFullscreen(true))
        .catch(() => {});
    } else {
      document.exitFullscreen?.()
        .then(() => setIsFullscreen(false))
        .catch(() => {});
    }
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?game=${encodeURIComponent(game.id)}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) {
      setCommentError('Write a short comment before posting.');
      return;
    }
    setCommentError('');
    onAddComment(game.id, author.trim() || 'Anonymous Player', rating, commentText.trim());
    setCommentText('');
    setRating(5);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 sm:py-6">
      {/* Breadcrumb Back */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#9CA3AF] hover:text-[#F9FAFB] transition-colors mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Discover
      </button>

      <div
        className={`grid grid-cols-1 gap-6 items-start ${
          theaterMode ? 'lg:grid-cols-1' : 'lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px]'
        }`}
      >
        {/* Main Column */}
        <div className="flex flex-col min-w-0">
          {/* Widescreen 16:9 Game Viewport */}
          <div
            ref={viewportRef}
            className="w-full aspect-video rounded-xl overflow-hidden bg-[#0B0D10] border border-[#232933]"
          >
            <GameRuntime
              game={game}
              restartKey={restartKey}
              soundEnabled={soundEnabled}
            />
          </div>

          {/* Control Bar */}
          <div className="mt-3 px-4 py-3 rounded-xl bg-[#14181F] border border-[#232933] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <span className="font-display font-bold text-base text-[#F9FAFB] truncate">
                {game.title}
              </span>
              <span className="hidden sm:inline text-xs text-[#6B7280] font-mono tabular-nums whitespace-nowrap">
                · {formatCount(game.plays)} plays
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => onToggleLike(game.id)}
                className={`flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  isLiked
                    ? 'bg-[#A3E635] text-[#0B0D10] border-[#A3E635]'
                    : 'bg-[#0B0D10] text-[#F9FAFB] border-[#232933] hover:border-[#A3E635]'
                }`}
              >
                <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-[#0B0D10]' : ''}`} />
                <span className="font-mono tabular-nums">{formatCount(game.likes)}</span>
              </button>

              <button
                onClick={() => setRestartKey((k) => k + 1)}
                title="Restart Game"
                className="flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0B0D10] text-[#F9FAFB] border border-[#232933] hover:border-[#A3E635] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Restart</span>
              </button>

              {game.sourceType === 'builtin' && (
                <button
                  onClick={() => setSoundEnabled((s) => !s)}
                  title={soundEnabled ? 'Mute sound' : 'Unmute sound'}
                  aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
                  className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#0B0D10] text-[#F9FAFB] border border-[#232933] hover:border-[#A3E635] transition-colors cursor-pointer"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-[#9CA3AF]" />}
                </button>
              )}

              <button
                onClick={handleShare}
                title="Copy game link"
                className="flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0B0D10] text-[#F9FAFB] border border-[#232933] hover:border-[#A3E635] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#A3E635]" /> : <Share2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
              </button>

              <button
                onClick={() => setTheaterMode((t) => !t)}
                title="Toggle Theater Mode"
                className={`hidden lg:flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  theaterMode
                    ? 'bg-[#F59E0B] text-[#0B0D10] border-[#F59E0B]'
                    : 'bg-[#0B0D10] text-[#F9FAFB] border-[#232933] hover:border-[#F59E0B]'
                }`}
              >
                {theaterMode ? <PanelRightOpen className="w-3.5 h-3.5" /> : <PanelRightClose className="w-3.5 h-3.5" />}
                Theater
              </button>

              <button
                onClick={toggleFullscreen}
                title="Fullscreen"
                aria-label="Toggle fullscreen"
                className="flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0B0D10] text-[#F9FAFB] border border-[#232933] hover:border-[#A3E635] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">Fullscreen</span>
              </button>
            </div>
          </div>

          {/* Game Details Section */}
          <div className="mt-6 pt-6 border-t border-[#232933] space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F9FAFB]">
                  {game.title}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-[#9CA3AF]">
                  <span>
                    Developed by <strong className="text-[#F9FAFB] font-semibold">{game.developer}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{game.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#F59E0B] font-mono tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B]" />
                    {game.rating.toFixed(1)} ({game.ratingCount} ratings)
                  </span>
                </div>
              </div>
              {game.sourceType === 'html-code' && (
                <span className="text-xs font-mono text-[#A3E635]">Sandboxed HTML5 Game</span>
              )}
              {game.sourceType === 'embed-url' && (
                <span className="text-xs font-mono text-[#F59E0B]">External Embed</span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-sm font-semibold text-[#F9FAFB] mb-2">About</h2>
                <p className="text-sm leading-relaxed text-[#9CA3AF]">{game.description}</p>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#F9FAFB] mb-2">Controls</h2>
                <p className="text-sm leading-relaxed text-[#D1D5DB] font-mono bg-[#14181F] border border-[#232933] rounded-lg p-3.5">
                  {game.controls}
                </p>
              </div>
            </div>

            {/* Clean Inline Tags */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9CA3AF]">
              <span className="text-[#6B7280] font-medium">Tags:</span>
              {game.tags.map((tag, i) => (
                <span key={tag} className="inline-flex items-center gap-3">
                  <span className="text-[#D1D5DB]">{tag}</span>
                  {i < game.tags.length - 1 && <span aria-hidden="true" className="text-[#374151]">·</span>}
                </span>
              ))}
            </div>
          </div>

          {/* Comments & Star Rating */}
          <div className="mt-8 pt-6 border-t border-[#232933]">
            <h2 className="text-lg font-bold text-[#F9FAFB] mb-4">
              Player Reviews <span className="text-sm font-mono font-normal text-[#9CA3AF] tabular-nums">({game.comments.length})</span>
            </h2>

            <form
              onSubmit={handleCommentSubmit}
              className="p-4 sm:p-5 rounded-xl bg-[#14181F] border border-[#232933] space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Your display name (optional)"
                  maxLength={32}
                  className="flex-1 min-w-[200px] h-10 px-3.5 rounded-lg bg-[#0B0D10] border border-[#232933] text-sm text-[#F9FAFB] placeholder-[#6B7280] focus:outline-none focus:border-[#A3E635]"
                />
                <div className="flex items-center gap-1" role="group" aria-label="Star rating">
                  <span className="text-xs text-[#9CA3AF] mr-2">Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverRating || rating);
                    return (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            active ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#374151]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={3}
                maxLength={400}
                placeholder="Share a high score, tip, or review..."
                className="w-full p-3.5 rounded-lg bg-[#0B0D10] border border-[#232933] text-sm text-[#F9FAFB] placeholder-[#6B7280] focus:outline-none focus:border-[#A3E635] resize-none"
              />

              {commentError && <p className="text-xs text-[#EF4444]">{commentError}</p>}

              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#A3E635] text-[#0B0D10] text-sm font-bold hover:bg-[#BEF264] transition-colors cursor-pointer"
                >
                  Post Review
                </button>
              </div>
            </form>

            {/* Comment List */}
            <div className="mt-5 divide-y divide-[#232933]">
              {game.comments.length === 0 ? (
                <p className="py-6 text-sm text-[#6B7280]">
                  No reviews yet. Be the first to rate {game.title}.
                </p>
              ) : (
                game.comments.map((c) => (
                  <div key={c.id} className="py-4">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-[#F9FAFB]">{c.author}</span>
                        <span aria-hidden="true" className="text-[#374151]">·</span>
                        <span className="inline-flex items-center gap-0.5 text-[#F59E0B] font-mono text-xs tabular-nums">
                          <Star className="w-3 h-3 fill-[#F59E0B]" />
                          {c.rating}.0
                        </span>
                      </div>
                      <span className="text-xs text-[#6B7280]">{formatRelativeDate(c.createdAt)}</span>
                    </div>
                    <p className="text-sm text-[#D1D5DB] leading-relaxed">{c.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Related Games Sidebar */}
        <aside className={theaterMode ? 'w-full' : ''}>
          <h2 className="text-sm font-bold text-[#F9FAFB] uppercase tracking-wider mb-3">
            Related Games
          </h2>
          <div className={theaterMode ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'flex flex-col gap-3'}>
            {relatedGames.map((rg) => (
              <button
                key={rg.id}
                onClick={() => onPlayRelated(rg)}
                className="group flex items-center gap-3 p-2 rounded-xl bg-[#14181F] border border-[#232933] hover:border-[#A3E635]/60 transition-colors text-left cursor-pointer"
              >
                <div className="w-28 aspect-video rounded-lg overflow-hidden bg-[#0B0D10] shrink-0">
                  <GameThumbnail
                    src={rg.thumbnail}
                    alt={rg.title}
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display font-bold text-sm text-[#F9FAFB] group-hover:text-[#A3E635] truncate transition-colors">
                    {rg.title}
                  </div>
                  <div className="text-xs text-[#9CA3AF] truncate">{rg.developer}</div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] font-mono tabular-nums text-[#6B7280]">
                    <span className="inline-flex items-center gap-0.5 text-[#F59E0B]">
                      <Star className="w-3 h-3 fill-[#F59E0B]" />
                      {rg.rating.toFixed(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatCount(rg.plays)}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
