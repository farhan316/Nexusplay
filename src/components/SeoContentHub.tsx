import { useState } from 'react';
import { ChevronDown, Upload } from 'lucide-react';
import { FilterCategory, GameItem } from '../types';

interface SeoContentHubProps {
  games: GameItem[];
  onPlayGame: (game: GameItem) => void;
  onSelectCategory: (cat: FilterCategory) => void;
  onOpenUpload: () => void;
}

const GENRE_GUIDES: {
  category: FilterCategory;
  title: string;
  summary: string;
}[] = [
  {
    category: 'Action',
    title: 'Action & Aim Reflex Games',
    summary:
      'Dodge incoming waves in Orbital Vanguard or sharpen cursor speed in Target Blitz. Every shot and hit registers at 60fps straight in your browser.',
  },
  {
    category: 'Racing',
    title: 'Highway Racing & Drift',
    summary:
      'Push past 300 km/h across four slick night lanes in Apex Drift. Pick clean overtaking gaps and chain fuel bonuses with keyboard or touch drag.',
  },
  {
    category: 'Arcade',
    title: 'Modern Retro Arcade',
    summary:
      'Fast sessions that take seconds to learn: chase longer coils in Volt Serpent, shatter tempered rows in Amber Breaker, and thread steel girders in Skyline Hopper.',
  },
  {
    category: '3D',
    title: '3D Tunnel & Perspective',
    summary:
      'Drop down accelerating vector corridors in Core Vector 3D, weaving past amber bulkheads and diving through glowing lime diamond checkpoints.',
  },
  {
    category: 'Puzzle',
    title: 'Logic, Memory & 2048 Puzzles',
    summary:
      'Unwind with sharp thinking across 2048 Core, tactical Minesweeper in Minefield Ops, and unhurried pair-matching rounds in Memory Flip.',
  },
  {
    category: 'Multiplayer',
    title: 'Local 2-Player & AI Duels',
    summary:
      'Share one keyboard for fast head-to-head Arena Pong matches or challenge an optimal minimax opponent in Tactix Grid.',
  },
];

const FAQS = [
  {
    q: 'Are all games on NexusPlay free to play without downloads?',
    a: 'Yes. Every built-in game launches directly inside your browser in seconds with no installers, plugins, account sign-ups, or fees required.',
  },
  {
    q: 'Can I play NexusPlay games on mobile phones, tablets, and Chromebooks?',
    a: 'Yes. Our lightweight HTML5 Canvas and React games adapt smoothly to desktop screens, Chromebooks, Android phones, and iOS tablets with touch controls where needed.',
  },
  {
    q: 'How do indie developers upload and run their own HTML5 games?',
    a: 'Click Upload in the top dock to import a single-file .html game, paste raw HTML5/Canvas/JS source code, or link an embeddable HTTPS game URL. Click Test Game Live inside the modal to playtest before publishing.',
  },
  {
    q: 'Are uploaded games safe to play inside the browser?',
    a: 'Yes. Custom single-file HTML/JS submissions execute inside an isolated sandboxed iframe that blocks parent-page access while letting gameplay run smoothly in a 16:9 viewport.',
  },
  {
    q: 'Which titles support local 2-player mode on one keyboard?',
    a: 'Arena Pong (W/S vs Up/Down Arrows) and Tactix Grid both support local two-player play alongside solo AI bot modes.',
  },
  {
    q: 'Do high scores, likes, and game reviews stay saved?',
    a: 'Yes. Personal best scores, recently played replay badges, likes, star ratings, player comments, and published games are stored automatically in your browser.',
  },
];

export function SeoContentHub({
  games,
  onPlayGame,
  onSelectCategory,
  onOpenUpload,
}: SeoContentHubProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section
      aria-label="About NexusPlay Free Online Arcade"
      className="mt-14 pt-12 border-t border-[#232933] space-y-14"
    >
      {/* Editorial Intro */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8 items-start">
        <div className="space-y-3">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#F9FAFB] leading-tight">
            Play Free Unblocked HTML5 Games — Built for Instant Speed
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#9CA3AF] max-w-2xl">
            NexusPlay brings together twelve handcrafted browser games spanning space shooters, highway drift racing, modern snake, brick breakers, 3D perspective runners, logic puzzles, and local two-player duels. No heavy downloads, no sign-up walls, and crisp dark-mode contrast tuned for long play sessions on desktop, Chromebook, or mobile.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#14181F] border border-[#232933] space-y-3">
          <h2 className="font-display text-base font-bold text-[#F9FAFB]">
            Built an HTML5 Game? Publish It Live
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed text-[#9CA3AF]">
            Upload single-file Canvas/JavaScript games or link an HTTPS embed URL. Preview live inside our sandboxed 16:9 viewport and manage plays, likes, and ratings from the Developer Dashboard.
          </p>
          <button
            onClick={onOpenUpload}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] text-[#0B0D10] text-xs font-bold hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload Your Game
          </button>
        </div>
      </div>

      {/* Category Guides */}
      <div className="space-y-5">
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#F9FAFB]">
          Explore Free Browser Game Genres
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
          {GENRE_GUIDES.map((guide) => (
            <button
              key={guide.category}
              onClick={() => {
                onSelectCategory(guide.category);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group text-left space-y-1.5 border-t border-[#232933] pt-4 cursor-pointer"
            >
              <h3 className="font-display text-sm font-bold text-[#F9FAFB] group-hover:text-[#A3E635] transition-colors">
                {guide.title}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-[#9CA3AF]">
                {guide.summary}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Crawlable Full Game Directory */}
      <div className="space-y-4">
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#F9FAFB]">
          Complete NexusPlay Game Directory
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3">
          {games.map((g) => (
            <a
              key={g.id}
              href={`?game=${encodeURIComponent(g.id)}`}
              onClick={(e) => {
                e.preventDefault();
                onPlayGame(g);
              }}
              className="group flex items-baseline justify-between gap-3 py-2 border-b border-[#1D232C] hover:border-[#A3E635]/60 transition-colors"
            >
              <span className="text-sm font-semibold text-[#F9FAFB] group-hover:text-[#A3E635] transition-colors truncate">
                {g.title}
              </span>
              <span className="text-xs text-[#6B7280] shrink-0">
                {g.category} · {g.rating.toFixed(1)}★
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Interactive FAQ Accordion (Synced with FAQPage JSON-LD) */}
      <div className="space-y-4 max-w-3xl">
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#F9FAFB]">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-[#232933] border-t border-b border-[#232933]">
          {FAQS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  aria-expanded={expanded}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <span className="text-sm font-semibold text-[#F9FAFB] group-hover:text-[#A3E635] transition-colors">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#9CA3AF] shrink-0 transition-transform duration-200 ${
                      expanded ? 'rotate-180 text-[#A3E635]' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <p className="pb-4 text-sm leading-relaxed text-[#9CA3AF]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
