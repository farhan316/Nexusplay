import { RotateCcw, Star } from 'lucide-react';
import { GameItem } from '../types';
import { formatCount } from '../utils/security';
import { GameThumbnail } from './GameThumbnail';

interface BentoMosaicProps {
  games: GameItem[];
  playedIds: string[];
  isDefaultMosaic: boolean;
  onPlay: (game: GameItem) => void;
}

// Hand-tuned 7×3 packed Poki-style placement on lg+ (zero gaps!)
// Row 1: [Orbital 2x2] [Skyline] [Apex 2x2] [Amber] [Target]
// Row 2: [Orbital 2x2] [Minefield] [Apex 2x2] [Volt 2x2]
// Row 3: [Core3D] [Tactix] [Pong] [2048] [Memory] [Volt 2x2]
const MOSAIC_SLOTS: Record<string, string> = {
  'orbital-vanguard': 'lg:col-start-1 lg:col-span-2 lg:row-start-1 lg:row-span-2',
  'skyline-hopper': 'lg:col-start-3 lg:row-start-1',
  'apex-drift': 'lg:col-start-4 lg:col-span-2 lg:row-start-1 lg:row-span-2',
  'amber-breaker': 'lg:col-start-6 lg:row-start-1',
  'target-blitz': 'lg:col-start-7 lg:row-start-1',
  'minefield-ops': 'lg:col-start-3 lg:row-start-2',
  'volt-serpent': 'lg:col-start-6 lg:col-span-2 lg:row-start-2 lg:row-span-2',
  'core-vector-3d': 'lg:col-start-1 lg:row-start-3',
  'tactix-grid': 'lg:col-start-2 lg:row-start-3',
  'arena-pong': 'lg:col-start-3 lg:row-start-3',
  'core-2048': 'lg:col-start-4 lg:row-start-3',
  'memory-flip': 'lg:col-start-5 lg:row-start-3',
};

const FEATURED_BIG_IDS = new Set(['orbital-vanguard', 'apex-drift', 'volt-serpent']);

export function BentoMosaic({ games, playedIds, isDefaultMosaic, onPlay }: BentoMosaicProps) {
  const playedSet = new Set(playedIds);
  const canUseFlushPlacement = isDefaultMosaic && games.every((g) => !g.isUserSubmitted);

  return (
    <div
      className={`grid gap-3 sm:gap-3.5 lg:gap-4 grid-flow-dense ${
        canUseFlushPlacement
          ? 'grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 auto-rows-[140px] sm:auto-rows-[150px] md:auto-rows-[156px] lg:auto-rows-[168px] xl:auto-rows-[182px]'
          : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 auto-rows-[150px] sm:auto-rows-[165px] lg:auto-rows-[176px]'
      }`}
    >
      {games.map((game) => {
        const isBig = canUseFlushPlacement && FEATURED_BIG_IDS.has(game.id);
        const spanClass = canUseFlushPlacement
          ? MOSAIC_SLOTS[game.id] || ''
          : game.featured && isDefaultMosaic
          ? 'sm:col-span-2 sm:row-span-2'
          : '';
        const wasPlayed = playedSet.has(game.id);

        return (
          <button
            key={game.id}
            onClick={() => onPlay(game)}
            aria-label={`Play ${game.title}`}
            className={`group relative w-full h-full rounded-[20px] overflow-hidden bg-[#14181F] border border-[#232933] shadow-[0_8px_24px_rgba(0,0,0,0.35)] hover:shadow-[0_14px_30px_rgba(0,0,0,0.55)] hover:border-[#A3E635] hover:-translate-y-1 transition-all duration-200 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] ${
              isBig ? 'col-span-2 row-span-2' : ''
            } ${spanClass}`}
          >
            {/* Full-bleed crisp tile artwork */}
            <GameThumbnail
              src={game.thumbnail}
              alt={game.title}
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            />

            {/* Top-left Replay badge for recently played tiles (Poki touch) */}
            {wasPlayed && (
              <div
                title="Recently played"
                className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-[#F9FAFB] text-[#0B0D10] shadow-md flex items-center justify-center"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.8} />
              </div>
            )}

            {/* Community tag corner indicator only for user-uploaded games */}
            {game.isUserSubmitted && (
              <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#A3E635] text-[#0B0D10] text-[10px] font-extrabold shadow-md">
                NEW
              </span>
            )}

            {/* Slide-up Title Scrim strictly on Hover (clean visual resting mosaic!) */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 sm:p-3.5 bg-gradient-to-t from-[#0B0D10]/95 via-[#0B0D10]/70 to-transparent opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 text-left">
              <div className={`font-display font-extrabold text-[#F9FAFB] leading-tight truncate ${isBig ? 'text-lg sm:text-xl' : 'text-sm'}`}>
                {game.title}
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] font-mono tabular-nums text-[#D1D5DB]">
                <span className="inline-flex items-center gap-0.5 text-[#F59E0B]">
                  <Star className="w-3 h-3 fill-[#F59E0B]" />
                  {game.rating.toFixed(1)}
                </span>
                <span aria-hidden="true" className="text-[#4B5563]">·</span>
                <span>{formatCount(game.plays)} plays</span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
