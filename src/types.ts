export type GameCategory =
  | 'Action'
  | 'Racing'
  | 'Puzzle'
  | 'Arcade'
  | '3D'
  | 'Multiplayer'
  | 'Strategy'
  | 'Sports';

export type FilterCategory = 'All' | GameCategory;

export type BuiltInGameId =
  | 'orbital-vanguard'
  | 'apex-drift'
  | 'volt-serpent'
  | 'amber-breaker'
  | 'skyline-hopper'
  | 'tactix-grid'
  | 'minefield-ops'
  | 'core-vector-3d'
  | 'arena-pong'
  | 'core-2048'
  | 'memory-flip'
  | 'target-blitz';

export type GameSourceType = 'builtin' | 'embed-url' | 'html-code';

export interface GameComment {
  id: string;
  author: string;
  rating: number; // 1..5
  text: string;
  createdAt: string;
}

export interface GameItem {
  id: string;
  title: string;
  developer: string;
  category: GameCategory;
  tags: string[];
  description: string;
  controls: string;
  thumbnail: string;
  sourceType: GameSourceType;
  builtInId?: BuiltInGameId;
  embedUrl?: string;
  htmlCode?: string;
  plays: number;
  likes: number;
  rating: number;
  ratingCount: number;
  featured?: boolean;
  isTrending?: boolean;
  isUserSubmitted?: boolean;
  createdAt: string;
  comments: GameComment[];
}

export type AppView = 'home' | 'player' | 'dashboard';

export type GameLifecycleState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
