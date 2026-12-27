import { useEffect, useState } from 'react';
import { gameAudio } from '../../utils/audio';

interface BuiltInGameProps {
  restartKey: number;
  soundEnabled: boolean;
}

type Grid = number[][];

function emptyGrid(): Grid {
  return Array.from({ length: 4 }, () => Array(4).fill(0));
}

function addRandom(grid: Grid): Grid {
  const next = grid.map((r) => [...r]);
  const empty: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (next[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return next;
  const [rr, cc] = empty[Math.floor(Math.random() * empty.length)];
  next[rr][cc] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function slideRow(row: number[]): { next: number[]; gained: number } {
  const filtered = row.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < filtered.length; i++) {
    if (filtered[i] === filtered[i + 1]) {
      const merged = filtered[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(filtered[i]);
    }
  }
  while (out.length < 4) out.push(0);
  return { next: out, gained };
}

function rotateGrid(g: Grid): Grid {
  const out = emptyGrid();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      out[c][3 - r] = g[r][c];
    }
  }
  return out;
}

function moveGrid(grid: Grid, dir: 'left' | 'right' | 'up' | 'down'): { grid: Grid; gained: number; changed: boolean } {
  let g = grid.map((r) => [...r]);
  const rotMap = { left: 0, down: 1, right: 2, up: 3 };
  const rots = rotMap[dir];
  for (let i = 0; i < rots; i++) g = rotateGrid(g);

  let gained = 0;
  const slid = g.map((row) => {
    const res = slideRow(row);
    gained += res.gained;
    return res.next;
  });

  let out = slid;
  for (let i = 0; i < (4 - rots) % 4; i++) out = rotateGrid(out);
  const changed = JSON.stringify(out) !== JSON.stringify(grid);
  return { grid: out, gained, changed };
}

function canMove(g: Grid): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (g[r][c] === 0) return true;
      if (c < 3 && g[r][c] === g[r][c + 1]) return true;
      if (r < 3 && g[r][c] === g[r + 1][c]) return true;
    }
  }
  return false;
}

const TILE_STYLE: Record<number, string> = {
  0: 'bg-[#14181F] text-transparent border-[#1D242E]',
  2: 'bg-[#1F2937] text-[#F9FAFB] border-[#374151]',
  4: 'bg-[#293548] text-[#F9FAFB] border-[#475569]',
  8: 'bg-[#4D7C0F] text-[#F9FAFB] border-[#65A30D]',
  16: 'bg-[#65A30D] text-[#0B0D10] border-[#84CC16]',
  32: 'bg-[#A3E635] text-[#0B0D10] border-[#BEF264]',
  64: 'bg-[#D97706] text-[#0B0D10] border-[#F59E0B]',
  128: 'bg-[#F59E0B] text-[#0B0D10] border-[#FBBF24]',
  256: 'bg-[#EA580C] text-[#F9FAFB] border-[#FB923C]',
  512: 'bg-[#DC2626] text-[#F9FAFB] border-[#EF4444]',
  1024: 'bg-[#0F766E] text-[#F9FAFB] border-[#14B8A6]',
  2048: 'bg-[#FACC15] text-[#0B0D10] border-[#FEF08A]',
};

export function Core2048Game({ restartKey, soundEnabled }: BuiltInGameProps) {
  const [grid, setGrid] = useState<Grid>(() => addRandom(addRandom(emptyGrid())));
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem('np_hs_2048') || 0);
    } catch {
      return 0;
    }
  });
  const [gameOver, setGameOver] = useState(false);

  const reset = () => {
    setGrid(addRandom(addRandom(emptyGrid())));
    setScore(0);
    setGameOver(false);
    gameAudio.click(soundEnabled);
  };

  useEffect(() => {
    if (restartKey > 0) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey]);

  const applyMove = (dir: 'left' | 'right' | 'up' | 'down') => {
    if (gameOver) return;
    setGrid((prev) => {
      const res = moveGrid(prev, dir);
      if (!res.changed) return prev;
      const next = addRandom(res.grid);
      if (res.gained > 0) {
        gameAudio.score(soundEnabled);
        setScore((s) => {
          const ns = s + res.gained;
          setBest((b) => {
            const nb = Math.max(b, ns);
            try {
              localStorage.setItem('np_hs_2048', String(nb));
            } catch {}
            return nb;
          });
          return ns;
        });
      } else {
        gameAudio.click(soundEnabled);
      }
      if (!canMove(next)) {
        setGameOver(true);
        gameAudio.gameOver(soundEnabled);
      }
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
      }
      if (k === 'arrowleft' || k === 'a') applyMove('left');
      if (k === 'arrowright' || k === 'd') applyMove('right');
      if (k === 'arrowup' || k === 'w') applyMove('up');
      if (k === 'arrowdown' || k === 's') applyMove('down');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver, soundEnabled]);

  return (
    <div className="w-full h-full bg-[#0B0D10] flex flex-col items-center justify-center p-4 sm:p-6 select-none">
      <div className="w-full max-w-[330px] flex items-center justify-between mb-3 gap-2">
        <div className="flex items-center gap-4 font-mono text-xs sm:text-sm tabular-nums">
          <span className="text-[#F9FAFB]">SCORE <span className="text-[#A3E635] font-bold">{score}</span></span>
          <span className="text-[#9CA3AF]">BEST {best}</span>
        </div>
        <button
          onClick={reset}
          className="px-3 py-1 rounded-lg text-xs font-semibold bg-[#14181F] border border-[#232933] text-[#F9FAFB] hover:border-[#A3E635] cursor-pointer"
        >
          New
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 p-2.5 rounded-2xl bg-[#10141A] border border-[#232933] w-full max-w-[330px] aspect-square relative">
        {grid.map((row, r) =>
          row.map((val, c) => (
            <div
              key={`${r}-${c}`}
              className={`rounded-xl border flex items-center justify-center font-display font-extrabold text-xl sm:text-2xl tabular-nums transition-colors ${
                TILE_STYLE[val] || 'bg-[#F59E0B] text-[#0B0D10] border-[#FBBF24]'
              }`}
            >
              {val > 0 ? val : ''}
            </div>
          ))
        )}

        {gameOver && (
          <div className="absolute inset-0 rounded-2xl bg-[#0B0D10]/85 flex flex-col items-center justify-center gap-3 p-4 text-center">
            <h3 className="text-2xl font-extrabold text-[#F9FAFB]">Board Full</h3>
            <p className="text-sm text-[#9CA3AF] font-mono tabular-nums">Score {score}</p>
            <button
              onClick={reset}
              className="px-5 py-2 rounded-lg bg-[#A3E635] text-[#0B0D10] text-xs font-bold cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2 sm:hidden">
        {(['left', 'up', 'down', 'right'] as const).map((d) => (
          <button
            key={d}
            onClick={() => applyMove(d)}
            className="w-10 h-10 rounded-lg bg-[#14181F] border border-[#232933] text-[#F9FAFB] text-sm font-bold"
          >
            {d === 'left' ? '◄' : d === 'right' ? '►' : d === 'up' ? '▲' : '▼'}
          </button>
        ))}
      </div>
      <p className="hidden sm:block mt-3 text-xs text-[#6B7280]">Use Arrow keys or WASD to merge matching tiles.</p>
    </div>
  );
}
