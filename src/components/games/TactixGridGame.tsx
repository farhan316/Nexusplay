import { useEffect, useState } from 'react';
import { gameAudio } from '../../utils/audio';

interface BuiltInGameProps {
  restartKey: number;
  soundEnabled: boolean;
}

type Cell = 'X' | 'O' | null;
type Mode = 'ai' | 'local';

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkWinner(board: Cell[]): { winner: Cell; line: number[] | null } {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return { winner: null, line: null };
}

function minimax(board: Cell[], isMax: boolean): number {
  const { winner } = checkWinner(board);
  if (winner === 'O') return 10;
  if (winner === 'X') return -10;
  if (board.every(Boolean)) return 0;

  let best = isMax ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    board[i] = isMax ? 'O' : 'X';
    const score = minimax(board, !isMax);
    board[i] = null;
    best = isMax ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

function findBestMove(board: Cell[]): number {
  let bestScore = -Infinity;
  let move = -1;
  // Add slight randomness for variety while staying sharp
  const indices = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5);
  for (const i of indices) {
    if (board[i]) continue;
    board[i] = 'O';
    const score = minimax(board, false);
    board[i] = null;
    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }
  return move;
}

export function TactixGridGame({ restartKey, soundEnabled }: BuiltInGameProps) {
  const [mode, setMode] = useState<Mode>('ai');
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [scores, setScores] = useState({ X: 0, O: 0, D: 0 });
  const [thinking, setThinking] = useState(false);

  const { winner, line } = checkWinner(board);
  const isDraw = !winner && board.every(Boolean);

  const resetBoard = () => {
    setBoard(Array(9).fill(null));
    setTurn('X');
    setThinking(false);
    gameAudio.click(soundEnabled);
  };

  useEffect(() => {
    if (restartKey > 0) resetBoard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey]);

  useEffect(() => {
    if (mode !== 'ai' || turn !== 'O' || winner || isDraw) return;
    setThinking(true);
    const id = setTimeout(() => {
      const next = [...board];
      const aiIdx = findBestMove(next);
      if (aiIdx !== -1) {
        next[aiIdx] = 'O';
        setBoard(next);
        const res = checkWinner(next);
        if (res.winner === 'O') {
          setScores((p) => ({ ...p, O: p.O + 1 }));
          gameAudio.gameOver(soundEnabled);
        } else if (next.every(Boolean)) {
          setScores((p) => ({ ...p, D: p.D + 1 }));
          gameAudio.bounce(soundEnabled);
        } else {
          setTurn('X');
          gameAudio.click(soundEnabled);
        }
      }
      setThinking(false);
    }, 360);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, turn, mode, winner, isDraw]);

  const handleCell = (i: number) => {
    if (board[i] || winner || isDraw || thinking) return;
    const next = [...board];
    next[i] = turn;
    setBoard(next);
    const res = checkWinner(next);
    if (res.winner) {
      setScores((p) => ({ ...p, [res.winner!]: p[res.winner!] + 1 }));
      gameAudio.win(soundEnabled);
    } else if (next.every(Boolean)) {
      setScores((p) => ({ ...p, D: p.D + 1 }));
      gameAudio.bounce(soundEnabled);
    } else {
      setTurn(turn === 'X' ? 'O' : 'X');
      gameAudio.click(soundEnabled);
    }
  };

  return (
    <div className="w-full h-full bg-[#0B0D10] flex flex-col items-center justify-center p-4 sm:p-6 select-none">
      {/* Top mode & score bar */}
      <div className="w-full max-w-md flex items-center justify-between mb-4 sm:mb-6 gap-3">
        <div className="flex items-center bg-[#14181F] border border-[#232933] rounded-lg p-1">
          <button
            onClick={() => {
              setMode('ai');
              setBoard(Array(9).fill(null));
              setTurn('X');
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'ai' ? 'bg-[#A3E635] text-[#0B0D10]' : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
            }`}
          >
            vs Bot
          </button>
          <button
            onClick={() => {
              setMode('local');
              setBoard(Array(9).fill(null));
              setTurn('X');
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'local' ? 'bg-[#A3E635] text-[#0B0D10]' : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
            }`}
          >
            2 Players
          </button>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
          <span className="text-[#A3E635]">X {scores.X}</span>
          <span className="text-[#9CA3AF]">D {scores.D}</span>
          <span className="text-[#F59E0B]">O {scores.O}</span>
        </div>
      </div>

      {/* 3x3 Basalt Board */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full max-w-[280px] sm:max-w-[320px] aspect-square p-3 rounded-xl bg-[#14181F] border border-[#232933]">
        {board.map((cell, i) => {
          const isWinCell = line?.includes(i);
          return (
            <button
              key={i}
              onClick={() => handleCell(i)}
              disabled={Boolean(cell || winner || isDraw)}
              aria-label={`Square ${i + 1}`}
              className={`rounded-lg flex items-center justify-center font-display text-4xl sm:text-5xl font-extrabold transition-all duration-150 cursor-pointer border ${
                isWinCell
                  ? cell === 'X'
                    ? 'bg-[#A3E635]/20 border-[#A3E635] text-[#A3E635]'
                    : 'bg-[#F59E0B]/20 border-[#F59E0B] text-[#F59E0B]'
                  : 'bg-[#0B0D10] border-[#232933] hover:border-[#3A4454]'
              } ${cell === 'X' ? 'text-[#A3E635]' : cell === 'O' ? 'text-[#F59E0B]' : ''}`}
            >
              {cell}
            </button>
          );
        })}
      </div>

      {/* Status + Reset */}
      <div className="mt-4 sm:mt-6 flex items-center gap-4">
        <span className="text-sm font-medium text-[#F9FAFB]">
          {winner
            ? `${winner} wins the round`
            : isDraw
            ? 'Draw — stalemate'
            : thinking
            ? 'Bot thinking...'
            : `${turn === 'X' ? 'Player X' : mode === 'ai' ? 'Bot O' : 'Player O'} turn`}
        </span>
        {(winner || isDraw) && (
          <button
            onClick={resetBoard}
            className="px-4 py-1.5 rounded-lg bg-[#A3E635] text-[#0B0D10] text-xs font-bold hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            Next Round
          </button>
        )}
      </div>
    </div>
  );
}
