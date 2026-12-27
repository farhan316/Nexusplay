import { Search, Upload, X } from 'lucide-react';
import { AppView } from '../types';

interface NavbarProps {
  view: AppView;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onNavigate: (view: AppView) => void;
  onOpenUpload: () => void;
}

export function NexusLogo() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="2" width="28" height="28" rx="8" fill="#14181F" stroke="#2C3442" strokeWidth="1.5" />
      <path d="M9 22V10L23 22V10" stroke="#A3E635" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="23" cy="10" r="2.2" fill="#F59E0B" />
    </svg>
  );
}

export function Navbar({
  view,
  searchQuery,
  onSearchChange,
  onNavigate,
  onOpenUpload,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 h-16 bg-[#0B0D10]/95 backdrop-blur-md border-b border-[#232933]">
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] rounded-lg"
          aria-label="NexusPlay Home"
        >
          <NexusLogo />
          <span className="font-display font-extrabold tracking-tight text-lg text-[#F9FAFB]">
            NEXUS<span className="text-[#A3E635]">PLAY</span>
          </span>
        </button>

        {/* Live Search */}
        <div className="relative flex-1 max-w-md hidden sm:block">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (view !== 'home') onNavigate('home');
            }}
            placeholder="Search games, tags, or developers..."
            aria-label="Search games"
            className="w-full h-10 pl-10 pr-9 rounded-lg bg-[#14181F] border border-[#232933] text-sm text-[#F9FAFB] placeholder-[#6B7280] focus:outline-none focus:border-[#A3E635] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#9CA3AF] hover:text-[#F9FAFB] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Navigation + Primary CTA */}
        <div className="flex items-center gap-3 sm:gap-6 shrink-0">
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              onClick={() => onNavigate('home')}
              className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                view === 'home' || view === 'player'
                  ? 'text-[#F9FAFB] border-[#A3E635]'
                  : 'text-[#9CA3AF] border-transparent hover:text-[#F9FAFB]'
              }`}
            >
              Discover
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                view === 'dashboard'
                  ? 'text-[#F9FAFB] border-[#A3E635]'
                  : 'text-[#9CA3AF] border-transparent hover:text-[#F9FAFB]'
              }`}
            >
              Developer Dashboard
            </button>
          </nav>

          <button
            onClick={onOpenUpload}
            className="flex items-center gap-2 h-10 px-3.5 sm:px-4 rounded-lg bg-[#A3E635] text-[#0B0D10] text-xs sm:text-sm font-bold hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9FAFB]"
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Upload Game</span>
            <span className="sm:hidden">Upload</span>
          </button>
        </div>
      </div>
    </header>
  );
}
