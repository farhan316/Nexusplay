import { useEffect, useRef } from 'react';
import {
  Flame,
  LayoutDashboard,
  LayoutGrid,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { AppView, FilterCategory } from '../types';

interface FloatingDockProps {
  view: AppView;
  selectedCategory: FilterCategory;
  searchQuery: string;
  searchOpen: boolean;
  categoriesOpen: boolean;
  onToggleSearch: () => void;
  onToggleCategories: () => void;
  onSearchChange: (val: string) => void;
  onSelectCategory: (cat: FilterCategory) => void;
  onNavigate: (view: AppView) => void;
  onOpenUpload: () => void;
  categories: { id: FilterCategory; label: string }[];
}

export function FloatingDock({
  view,
  selectedCategory,
  searchQuery,
  searchOpen,
  categoriesOpen,
  onToggleSearch,
  onToggleCategories,
  onSearchChange,
  onSelectCategory,
  onNavigate,
  onOpenUpload,
  categories,
}: FloatingDockProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  return (
    <header className="sticky top-0 z-40 w-full flex flex-col items-center px-3 pt-0 pointer-events-none">
      {/* Centered Floating Poki-Style Dock */}
      <div className="pointer-events-auto flex items-center bg-[#F9FAFB] text-[#0B0D10] rounded-b-2xl shadow-[0_12px_32px_rgba(0,0,0,0.48)] border border-t-0 border-[#E5E7EB] h-14 px-2 sm:px-3 gap-0.5 sm:gap-1">
        {/* Brand Wordmark */}
        <button
          onClick={() => {
            onSelectCategory('All');
            onSearchChange('');
            onNavigate('home');
          }}
          aria-label="NexusPlay Home"
          className="flex items-center gap-1.5 px-2.5 sm:px-3.5 h-10 rounded-xl hover:bg-[#F3F4F6] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span className="font-display font-extrabold tracking-tight text-lg sm:text-xl leading-none text-[#0B0D10]">
            ne<span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#A3E635] text-[#0B0D10] text-xs font-black mx-0.5 align-middle">x</span>us
          </span>
        </button>

        {/* Subtle Divider */}
        <div className="w-px h-7 bg-[#E5E7EB] mx-1" aria-hidden="true" />

        {/* Trending / Home */}
        <button
          onClick={() => {
            onSelectCategory('All');
            onNavigate('home');
          }}
          title="Trending Games"
          aria-label="Trending Games"
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
            view === 'home' && selectedCategory === 'All' && !categoriesOpen
              ? 'bg-[#0B0D10] text-[#A3E635]'
              : 'text-[#1F2937] hover:bg-[#F3F4F6]'
          }`}
        >
          <Flame className="w-5 h-5" strokeWidth={2.3} />
        </button>

        {/* Categories Drawer Toggle */}
        <button
          onClick={onToggleCategories}
          title="Browse Categories"
          aria-label="Browse Categories"
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
            categoriesOpen || selectedCategory !== 'All'
              ? 'bg-[#0B0D10] text-[#A3E635]'
              : 'text-[#1F2937] hover:bg-[#F3F4F6]'
          }`}
        >
          <LayoutGrid className="w-5 h-5" strokeWidth={2.3} />
        </button>

        {/* Developer Dashboard */}
        <button
          onClick={() => onNavigate('dashboard')}
          title="Developer Dashboard"
          aria-label="Developer Dashboard"
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
            view === 'dashboard'
              ? 'bg-[#0B0D10] text-[#A3E635]'
              : 'text-[#1F2937] hover:bg-[#F3F4F6]'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" strokeWidth={2.3} />
        </button>

        {/* Search Toggle */}
        <button
          onClick={onToggleSearch}
          title="Search Games"
          aria-label="Search Games"
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
            searchOpen || searchQuery
              ? 'bg-[#0B0D10] text-[#A3E635]'
              : 'text-[#1F2937] hover:bg-[#F3F4F6]'
          }`}
        >
          <Search className="w-5 h-5" strokeWidth={2.4} />
        </button>

        {/* Publish / Upload Avatar Action Circle */}
        <button
          onClick={onOpenUpload}
          title="Upload / Publish Game"
          aria-label="Upload Game"
          className="ml-1 h-10 px-3 sm:px-3.5 rounded-full bg-[#A3E635] hover:bg-[#BEF264] text-[#0B0D10] font-bold text-xs flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
        >
          <Plus className="w-4 h-4" strokeWidth={3} />
          <span className="hidden sm:inline">Upload</span>
        </button>
      </div>

      {/* Expandable Floating Search Pill */}
      {searchOpen && (
        <div className="pointer-events-auto mt-2.5 w-full max-w-md relative">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (view !== 'home') onNavigate('home');
            }}
            placeholder="Search games, tags, or developers..."
            aria-label="Search games"
            className="w-full h-11 pl-11 pr-10 rounded-full bg-[#14181F]/95 backdrop-blur-md border border-[#A3E635]/60 text-sm text-[#F9FAFB] placeholder-[#6B7280] shadow-2xl focus:outline-none focus:border-[#A3E635]"
          />
          <button
            onClick={() => {
              onSearchChange('');
              onToggleSearch();
            }}
            aria-label="Close search"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#9CA3AF] hover:text-[#F9FAFB] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Expandable Floating Category Bar */}
      {categoriesOpen && (
        <div className="pointer-events-auto mt-2.5 max-w-3xl flex flex-wrap items-center justify-center gap-1.5 p-2 rounded-2xl bg-[#14181F]/95 backdrop-blur-md border border-[#232933] shadow-2xl">
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  onSelectCategory(cat.id);
                  if (view !== 'home') onNavigate('home');
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#A3E635] text-[#0B0D10]'
                    : 'bg-[#0B0D10] text-[#D1D5DB] hover:bg-[#1E2530] hover:text-[#F9FAFB]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
