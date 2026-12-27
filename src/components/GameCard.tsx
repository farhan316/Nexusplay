import { Play, Star } from 'lucide-react';
import { GameItem } from '../types';
import { formatCount } from '../utils/security';
import { GameThumbnail } from './GameThumbnail';

interface GameCardProps {
  game: GameItem;
  onPlay: (game: GameItem) => void;
}

export function GameCard({ game, onPlay }: GameCardProps) {
  return (
    <button
      onClick={() => onPlay(game)}
      className="group text-left flex flex-col w-full rounded-xl overflow-hidden bg-[#14181F] border border-[#232933] hover:border-[#A3E635]/60 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635]"
    >
      {/* 16:9 Artwork */}
      <div className="relative w-full aspect-video overflow-hidden bg-[#0B0D10]">
        <GameThumbnail
          src={game.thumbnail}
          alt={game.title}
          className="transition-transform duration-300 ease-out group-hover:scale-105"
        />
        {/* Hover Play Affordance */}
        <div className="absolute inset-0 bg-[#0B0D10]/0 group-hover:bg-[#0B0D10]/35 transition-colors duration-200 flex items-center justify-center">
          <div className="w-11 h-11 rounded-full bg-[#A3E635] text-[#0B0D10] flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200">
            <Play className="w-5 h-5 fill-[#0B0D10] ml-0.5" />
          </div>
        </div>
      </div>

      {/* Card Body — Clean Unboxed Typography */}
      <div className="p-3.5 flex flex-col gap-1 flex-1 w-full">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-bold text-[15px] text-[#F9FAFB] group-hover:text-[#A3E635] transition-colors truncate">
            {game.title}
          </h3>
          <span className="inline-flex items-center gap-1 text-xs font-mono font-medium text-[#F59E0B] tabular-nums shrink-0 mt-0.5">
            <Star className="w-3 h-3 fill-[#F59E0B]" />
            {game.rating.toFixed(1)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs text-[#9CA3AF]">
          <span className="truncate">{game.developer}</span>
          <span className="font-mono tabular-nums shrink-0">{formatCount(game.plays)} plays</span>
        </div>

        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#6B7280] truncate">
          <span>{game.category}</span>
          {game.isUserSubmitted && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#A3E635]">Community</span>
            </>
          )}
        </div>
      </div>
    </button>
  );
}

export function GameCardSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden bg-[#14181F] border border-[#232933] skeleton-shimmer">
      <div className="w-full aspect-video bg-[#1B212B]" />
      <div className="p-3.5 space-y-2.5">
        <div className="h-4 w-2/3 rounded bg-[#1F2631]" />
        <div className="h-3 w-1/2 rounded bg-[#1B212B]" />
      </div>
    </div>
  );
}
