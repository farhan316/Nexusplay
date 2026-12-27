import { useEffect, useState } from 'react';
import { gameAudio } from '../../utils/audio';
import { GameLifecycleState } from '../../types';

interface BuiltInGameProps {
  restartKey: number;
  soundEnabled: boolean;
}

interface Target {
  x: number; // %
  y: number; // %
  size: number;
  gold: boolean;
}

export function TargetBlitzGame({ restartKey, soundEnabled }: BuiltInGameProps) {
  const [lifecycle, setLifecycle] = useState<GameLifecycleState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [target, setTarget] = useState<Target>({ x: 50, y: 50, size: 64, gold: false });
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem('np_hs_blitz') || 0);
    } catch {
      return 0;
    }
  });

  const spawnTarget = () => {
    const gold = Math.random() < 0.22;
    setTarget({
      x: 12 + Math.random() * 76,
      y: 20 + Math.random() * 64,
      size: gold ? 46 : 56 + Math.random() * 20,
      gold,
    });
  };

  const start = () => {
    setScore(0);
    setCombo(0);
    setTimeLeft(30);
    spawnTarget();
    setLifecycle('PLAYING');
    gameAudio.click(soundEnabled);
  };

  useEffect(() => {
    if (restartKey > 0) start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey]);

  useEffect(() => {
    if (lifecycle !== 'PLAYING') return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setLifecycle('GAME_OVER');
          gameAudio.gameOver(soundEnabled);
          setScore((curr) => {
            setBest((b) => {
              const nb = Math.max(b, curr);
              try {
                localStorage.setItem('np_hs_blitz', String(nb));
              } catch {}
              return nb;
            });
            return curr;
          });
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [lifecycle, soundEnabled]);

  const handleHit = (e: React.PointerEvent) => {
    e.stopPropagation();
    const pts = target.gold ? 30 : 10;
    setCombo((c) => c + 1);
    setScore((s) => s + pts + Math.min(15, combo * 2));
    gameAudio.score(soundEnabled);
    spawnTarget();
  };

  return (
    <div
      onPointerDown={() => {
        if (lifecycle === 'PLAYING') setCombo(0);
      }}
      className="relative w-full h-full bg-[#0B0D10] select-none overflow-hidden cursor-crosshair"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(35,41,51,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(35,41,51,0.35) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }}
    >
      {lifecycle === 'PLAYING' && (
        <>
          <div className="pointer-events-none absolute top-3 inset-x-4 flex items-center justify-between font-mono text-xs sm:text-sm font-semibold tabular-nums">
            <div className="flex items-center gap-4">
              <span className="text-[#F9FAFB]">SCORE <span className="text-[#A3E635]">{score}</span></span>
              {combo >= 2 && <span className="text-[#F59E0B]">x{combo}</span>}
            </div>
            <span className={timeLeft <= 7 ? 'text-[#EF4444]' : 'text-[#F59E0B]'}>{timeLeft}s</span>
          </div>

          <button
            onPointerDown={handleHit}
            aria-label="Target"
            style={{
              left: `${target.x}%`,
              top: `${target.y}%`,
              width: `${target.size}px`,
              height: `${target.size}px`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-4 flex items-center justify-center cursor-pointer active:scale-75 transition-transform duration-75 ${
              target.gold
                ? 'bg-[#F59E0B] border-[#FEF3C7] shadow-[0_0_24px_rgba(245,158,11,0.5)]'
                : 'bg-[#A3E635] border-[#F9FAFB] shadow-[0_0_24px_rgba(163,230,53,0.45)]'
            }`}
          >
            <div className="w-1/3 h-1/3 rounded-full bg-[#0B0D10]" />
          </button>
        </>
      )}

      {lifecycle === 'TITLE_MENU' && (
        <div className="absolute inset-0 bg-[#0B0D10]/78 flex flex-col items-center justify-center gap-4 p-6 text-center cursor-default">
          <h3 className="text-2xl sm:text-4xl font-extrabold text-[#F9FAFB]">Target Blitz</h3>
          <p className="text-sm text-[#9CA3AF] max-w-md">
            Hit as many lime and gold targets as you can in 30 seconds. Chain consecutive hits for combo bonuses.
          </p>
          <button
            onClick={(e) => {
              e.stopPropagation();
              start();
            }}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] cursor-pointer"
          >
            Start Blitz
          </button>
        </div>
      )}

      {lifecycle === 'GAME_OVER' && (
        <div className="absolute inset-0 bg-[#0B0D10]/85 flex flex-col items-center justify-center gap-4 p-6 text-center cursor-default">
          <div className="text-xs font-mono text-[#F59E0B] uppercase tracking-wider">Time Up</div>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-[#F9FAFB] tabular-nums">Score {score}</h3>
          <p className="text-sm text-[#9CA3AF] tabular-nums">Best {best}</p>
          <button
            onClick={(e) => {
              e.stopPropagation();
              start();
            }}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] cursor-pointer"
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}
