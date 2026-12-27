import { useEffect, useState } from 'react';
import { Bomb, Flag } from 'lucide-react';
import { gameAudio } from '../../utils/audio';

interface BuiltInGameProps {
  restartKey: number;
  soundEnabled: boolean;
}

const ROWS = 8;
const COLS = 12;
const MINES = 15;

interface Tile {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adj: number;
}

function createEmptyGrid(): Tile[][] {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ mine: false, revealed: false, flagged: false, adj: 0 }))
  );
}

function populateMines(grid: Tile[][], safeR: number, safeC: number): Tile[][] {
  const next = grid.map((row) => row.map((c) => ({ ...c })));
  let placed = 0;
  while (placed < MINES) {
    const r = Math.floor(Math.random() * ROWS);
    const c = Math.floor(Math.random() * COLS);
    if (next[r][c].mine || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) continue;
    next[r][c].mine = true;
    placed++;
  }
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (next[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && next[nr][nc].mine) count++;
        }
      }
      next[r][c].adj = count;
    }
  }
  return next;
}

function revealFlood(grid: Tile[][], r: number, c: number) {
  const stack: [number, number][] = [[r, c]];
  while (stack.length) {
    const [cr, cc] = stack.pop()!;
    const tile = grid[cr][cc];
    if (tile.revealed || tile.flagged) continue;
    tile.revealed = true;
    if (tile.adj === 0 && !tile.mine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !grid[nr][nc].revealed) {
            stack.push([nr, nc]);
          }
        }
      }
    }
  }
}

const NUM_COLORS: Record<number, string> = {
  1: 'text-[#A3E635]',
  2: 'text-[#F59E0B]',
  3: 'text-[#EF4444]',
  4: 'text-[#38BDF8]',
  5: 'text-[#FB923C]',
  6: 'text-[#14B8A6]',
  7: 'text-[#F9FAFB]',
  8: 'text-[#9CA3AF]',
};

export function MinefieldOpsGame({ restartKey, soundEnabled }: BuiltInGameProps) {
  const [grid, setGrid] = useState<Tile[][]>(() => createEmptyGrid());
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [flagMode, setFlagMode] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const flagsUsed = grid.flat().filter((t) => t.flagged).length;

  const reset = () => {
    setGrid(createEmptyGrid());
    setStarted(false);
    setStatus('playing');
    setElapsed(0);
    setFlagMode(false);
    gameAudio.click(soundEnabled);
  };

  useEffect(() => {
    if (restartKey > 0) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey]);

  useEffect(() => {
    if (!started || status !== 'playing') return;
    const id = setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [started, status]);

  const checkWin = (g: Tile[][]) => {
    const unrevealed = g.flat().filter((t) => !t.revealed).length;
    return unrevealed === MINES;
  };

  const toggleFlag = (r: number, c: number) => {
    if (status !== 'playing' || grid[r][c].revealed) return;
    const next = grid.map((row) => row.map((t) => ({ ...t })));
    next[r][c].flagged = !next[r][c].flagged;
    setGrid(next);
    gameAudio.click(soundEnabled);
  };

  const handleTile = (r: number, c: number) => {
    if (status !== 'playing') return;
    if (flagMode) {
      toggleFlag(r, c);
      return;
    }
    if (grid[r][c].flagged || grid[r][c].revealed) return;

    let next = started ? grid.map((row) => row.map((t) => ({ ...t }))) : populateMines(grid, r, c);
    if (!started) setStarted(true);

    if (next[r][c].mine) {
      next = next.map((row) => row.map((t) => (t.mine ? { ...t, revealed: true } : t)));
      setGrid(next);
      setStatus('lost');
      gameAudio.gameOver(soundEnabled);
      return;
    }

    revealFlood(next, r, c);
    setGrid(next);
    if (checkWin(next)) {
      setStatus('won');
      gameAudio.win(soundEnabled);
    } else {
      gameAudio.bounce(soundEnabled);
    }
  };

  return (
    <div className="w-full h-full bg-[#0B0D10] flex flex-col items-center justify-center p-3 sm:p-6 select-none">
      {/* Compact HUD */}
      <div className="w-full max-w-[600px] flex items-center justify-between mb-3 gap-2">
        <div className="flex items-center gap-4 font-mono text-xs sm:text-sm tabular-nums">
          <span className="text-[#F59E0B]">MINES {Math.max(0, MINES - flagsUsed)}</span>
          <span className="text-[#9CA3AF]">TIME {elapsed}s</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setFlagMode((f) => !f)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              flagMode
                ? 'bg-[#F59E0B] text-[#0B0D10] border-[#F59E0B]'
                : 'bg-[#14181F] text-[#9CA3AF] border-[#232933] hover:text-[#F9FAFB]'
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            Flag Mode
          </button>
          <button
            onClick={reset}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#14181F] text-[#F9FAFB] border border-[#232933] hover:border-[#A3E635] transition-colors cursor-pointer whitespace-nowrap"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-12 gap-1 sm:gap-1.5 p-2 sm:p-3 rounded-xl bg-[#14181F] border border-[#232933] w-full max-w-[600px]">
        {grid.map((row, r) =>
          row.map((tile, c) => (
            <button
              key={`${r}-${c}`}
              onClick={() => handleTile(r, c)}
              onContextMenu={(e) => {
                e.preventDefault();
                toggleFlag(r, c);
              }}
              aria-label={`Row ${r + 1} Col ${c + 1}`}
              className={`aspect-square rounded flex items-center justify-center font-mono text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                tile.revealed
                  ? tile.mine
                    ? 'bg-[#7F1D1D] text-[#FCA5A5] border border-[#EF4444]'
                    : 'bg-[#0B0D10] border border-[#1B212B]'
                  : 'bg-[#1E2530] border border-[#2E3847] hover:bg-[#27303E]'
              }`}
            >
              {tile.revealed ? (
                tile.mine ? (
                  <Bomb className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                ) : tile.adj > 0 ? (
                  <span className={NUM_COLORS[tile.adj]}>{tile.adj}</span>
                ) : null
              ) : tile.flagged ? (
                <Flag className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
              ) : null}
            </button>
          ))
        )}
      </div>

      <div className="mt-3 text-xs sm:text-sm text-[#9CA3AF]">
        {status === 'won' && <span className="text-[#A3E635] font-semibold">Sector cleared in {elapsed}s!</span>}
        {status === 'lost' && <span className="text-[#EF4444] font-semibold">Mine detonated — hit Reset to retry.</span>}
        {status === 'playing' && <span>Click to sweep · Right-click or Flag Mode to mark mines</span>}
      </div>
    </div>
  );
}
