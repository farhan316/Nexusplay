import { Play, Star } from 'lucide-react';
import { GameItem } from '../types';
import { formatCount } from '../utils/security';
import { GameThumbnail } from './GameThumbnail';

interface HeroBannerProps {
  game: GameItem;
  onPlay: (game: GameItem) => void;
}

export function HeroBanner({ game, onPlay }: HeroBannerProps) {
  return (
    <section
      aria-label="Featured Game of the Week"
      className="relative w-full aspect-[16/10] sm:aspect-[21/9] lg:aspect-[16/6] max-h-[440px] rounded-xl overflow-hidden bg-[#14181F] border border-[#232933] group"
    >
      <GameThumbnail
        src={game.thumbnail}
        alt={game.title}
        className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />

      {/* Measured contrast scrim for WCAG text legibility */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D10]/95 via-[#0B0D10]/65 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D10]/85 via-transparent to-transparent" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-end sm:justify-center p-5 sm:p-8 lg:p-12 max-w-2xl">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#A3E635] mb-2">
          <span>Game of the Week</span>
          <span aria-hidden="true" className="text-[#4B5563]">·</span>
          <span className="text-[#D1D5DB]">{game.category}</span>
          <span aria-hidden="true" className="text-[#4B5563]">·</span>
          <span className="text-[#D1D5DB] font-mono tabular-nums">{formatCount(game.plays)} plays</span>
          <span aria-hidden="true" className="text-[#4B5563]">·</span>
          <span className="inline-flex items-center gap-1 text-[#F59E0B] font-mono tabular-nums">
            <Star className="w-3.5 h-3.5 fill-[#F59E0B]" />
            {game.rating.toFixed(1)}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#F9FAFB] leading-[1.08]">
          {game.title}
        </h1>

        <p className="mt-2.5 text-sm sm:text-base text-[#D1D5DB] line-clamp-2 max-w-lg">
          {game.description}
        </p>

        <div className="mt-5 flex items-center gap-4">
          <button
            onClick={() => onPlay(game)}
            className="flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-[#0B0D10]" />
            Play Now
          </button>
          <span className="text-xs sm:text-sm text-[#9CA3AF] truncate">
            by {game.developer}
          </span>
        </div>
      </div>
    </section>
  );
}
