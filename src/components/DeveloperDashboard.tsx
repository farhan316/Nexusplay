import { useState } from 'react';
import { Pencil, Play, Plus, Star, Trash2 } from 'lucide-react';
import { GameItem } from '../types';
import { formatCount } from '../utils/security';
import { GameThumbnail } from './GameThumbnail';

interface DeveloperDashboardProps {
  games: GameItem[];
  onPlay: (game: GameItem) => void;
  onOpenUpload: () => void;
  onEdit: (game: GameItem) => void;
  onDelete: (gameId: string) => void;
}

export function DeveloperDashboard({
  games,
  onPlay,
  onOpenUpload,
  onEdit,
  onDelete,
}: DeveloperDashboardProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const userGames = games.filter((g) => g.isUserSubmitted);
  const totalPlays = games.reduce((sum, g) => sum + g.plays, 0);
  const totalLikes = games.reduce((sum, g) => sum + g.likes, 0);
  const avgRating =
    games.length > 0
      ? games.reduce((sum, g) => sum + g.rating, 0) / games.length
      : 0;

  const userPlays = userGames.reduce((sum, g) => sum + g.plays, 0);
  const userLikes = userGames.reduce((sum, g) => sum + g.likes, 0);
  const userAvgRating =
    userGames.length > 0
      ? userGames.reduce((sum, g) => sum + g.rating, 0) / userGames.length
      : 0;

  // Bar chart data — top 6 games by plays
  const topGames = [...games].sort((a, b) => b.plays - a.plays).slice(0, 6);
  const maxPlays = Math.max(1, ...topGames.map((g) => g.plays));

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#232933] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F9FAFB]">
            Developer Dashboard
          </h1>
          <p className="text-sm text-[#9CA3AF] mt-1">
            Track plays, likes, and ratings across your published games and the live NexusPlay catalog.
          </p>
        </div>
        <button
          onClick={onOpenUpload}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A3E635] text-[#0B0D10] text-sm font-bold hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Publish New Game
        </button>
      </div>

      {/* KPI Strip — Clean Single-Elevation Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#14181F] border border-[#232933]">
          <div className="text-xs font-medium text-[#9CA3AF]">Your Uploads</div>
          <div className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-[#F9FAFB] tabular-nums">
            {userGames.length}
          </div>
          <div className="mt-1 text-xs text-[#6B7280] tabular-nums">
            {games.length} total live
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#14181F] border border-[#232933]">
          <div className="text-xs font-medium text-[#9CA3AF]">Total Plays</div>
          <div className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-[#A3E635] tabular-nums">
            {formatCount(userGames.length > 0 ? userPlays : totalPlays)}
          </div>
          <div className="mt-1 text-xs text-[#6B7280] tabular-nums">
            {userGames.length > 0 ? `${formatCount(totalPlays)} platform-wide` : 'Across catalog'}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#14181F] border border-[#232933]">
          <div className="text-xs font-medium text-[#9CA3AF]">Total Likes</div>
          <div className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-[#F9FAFB] tabular-nums">
            {formatCount(userGames.length > 0 ? userLikes : totalLikes)}
          </div>
          <div className="mt-1 text-xs text-[#6B7280] tabular-nums">
            {userGames.length > 0 ? `${formatCount(totalLikes)} platform-wide` : 'Upvotes received'}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#14181F] border border-[#232933]">
          <div className="text-xs font-medium text-[#9CA3AF]">Average Rating</div>
          <div className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-[#F59E0B] tabular-nums flex items-center gap-2">
            {(userGames.length > 0 ? userAvgRating : avgRating).toFixed(1)}
            <Star className="w-5 h-5 fill-[#F59E0B]" />
          </div>
          <div className="mt-1 text-xs text-[#6B7280]">Out of 5.0</div>
        </div>
      </section>

      {/* Your Uploaded Games Table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#F9FAFB]">Your Submitted Games</h2>
          <span className="text-xs font-mono text-[#9CA3AF] tabular-nums">
            {userGames.length} {userGames.length === 1 ? 'listing' : 'listings'}
          </span>
        </div>

        {userGames.length === 0 ? (
          <div className="p-10 rounded-xl bg-[#14181F] border border-[#232933] text-center flex flex-col items-center gap-3">
            <h3 className="text-base font-bold text-[#F9FAFB]">No uploaded games yet</h3>
            <p className="text-sm text-[#9CA3AF] max-w-md">
              Upload an HTML5 embed URL or paste single-file HTML/JS game code. Published games appear immediately on the Discover feed.
            </p>
            <button
              onClick={onOpenUpload}
              className="mt-2 px-5 py-2.5 rounded-lg bg-[#A3E635] text-[#0B0D10] text-sm font-bold hover:bg-[#BEF264] transition-colors cursor-pointer"
            >
              Upload Your First Game
            </button>
          </div>
        ) : (
          <div className="rounded-xl bg-[#14181F] border border-[#232933] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[#232933] text-xs font-medium text-[#9CA3AF]">
                  <th className="py-3 px-4">Game</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4 text-right">Plays</th>
                  <th className="py-3 px-4 text-right">Likes</th>
                  <th className="py-3 px-4 text-right">Rating</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232933] text-sm">
                {userGames.map((g) => (
                  <tr key={g.id} className="hover:bg-[#191F28] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-16 aspect-video rounded overflow-hidden bg-[#0B0D10] shrink-0">
                          <GameThumbnail src={g.thumbnail} alt={g.title} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-[#F9FAFB] truncate">{g.title}</div>
                          <div className="text-xs text-[#9CA3AF] truncate">{g.developer}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#D1D5DB]">{g.category}</td>
                    <td className="py-3 px-4 font-mono text-xs text-[#9CA3AF]">
                      {g.sourceType === 'html-code' ? 'HTML/JS' : 'Embed URL'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F9FAFB]">
                      {g.plays.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F9FAFB]">
                      {g.likes.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F59E0B]">
                      {g.rating.toFixed(1)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onPlay(g)}
                          title="Play"
                          className="p-2 rounded-lg text-[#A3E635] hover:bg-[#0B0D10] transition-colors cursor-pointer"
                        >
                          <Play className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEdit(g)}
                          title="Edit"
                          className="p-2 rounded-lg text-[#D1D5DB] hover:text-[#F9FAFB] hover:bg-[#0B0D10] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === g.id ? (
                          <button
                            onClick={() => {
                              onDelete(g.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#EF4444] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(g.id)}
                            title="Delete"
                            className="p-2 rounded-lg text-[#9CA3AF] hover:text-[#EF4444] hover:bg-[#0B0D10] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Top Performing Games Bar Breakdown */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#F9FAFB]">Top Games by Play Volume</h2>
        <div className="p-5 rounded-xl bg-[#14181F] border border-[#232933] space-y-3.5">
          {topGames.map((g, idx) => {
            const pct = Math.max(4, Math.round((g.plays / maxPlays) * 100));
            return (
              <div key={g.id} className="grid grid-cols-[minmax(120px,220px)_1fr_72px] items-center gap-4">
                <button
                  onClick={() => onPlay(g)}
                  className="text-left text-sm font-medium text-[#F9FAFB] hover:text-[#A3E635] truncate cursor-pointer transition-colors"
                >
                  {g.title}
                </button>
                <div className="h-3 w-full rounded-full bg-[#0B0D10] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      idx === 0 ? 'bg-[#A3E635]' : idx === 1 ? 'bg-[#F59E0B]' : 'bg-[#374151]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-right font-mono text-xs text-[#9CA3AF] tabular-nums">
                  {formatCount(g.plays)}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
