import { useEffect, useRef, useState } from 'react';
import { gameAudio } from '../../utils/audio';
import { GameLifecycleState } from '../../types';

interface BuiltInGameProps {
  restartKey: number;
  soundEnabled: boolean;
}

const COLS = 32;
const ROWS = 18;
const CELL = 30;
const W = COLS * CELL; // 960
const H = ROWS * CELL; // 540

type Pt = { x: number; y: number };

export function VoltSerpentGame({ restartKey, soundEnabled }: BuiltInGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const [lifecycle, setLifecycle] = useState<GameLifecycleState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem('np_hs_snake') || 0);
    } catch {
      return 0;
    }
  });

  const sRef = useRef({
    running: false,
    snake: [{ x: 10, y: 9 }, { x: 9, y: 9 }, { x: 8, y: 9 }] as Pt[],
    dir: { x: 1, y: 0 },
    nextDir: { x: 1, y: 0 },
    food: { x: 20, y: 9 } as Pt,
    bonus: null as (Pt & { ttl: number }) | null,
    score: 0,
    lastStep: 0,
  });

  const placeFood = (snake: Pt[]): Pt => {
    let pt = { x: 0, y: 0 };
    for (let i = 0; i < 100; i++) {
      pt = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
      if (!snake.some((s) => s.x === pt.x && s.y === pt.y)) break;
    }
    return pt;
  };

  const startGame = () => {
    const snake = [{ x: 10, y: 9 }, { x: 9, y: 9 }, { x: 8, y: 9 }];
    sRef.current = {
      running: true,
      snake,
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      food: placeFood(snake),
      bonus: null,
      score: 0,
      lastStep: performance.now(),
    };
    setScore(0);
    setLifecycle('PLAYING');
    gameAudio.click(soundRef.current);
  };

  useEffect(() => {
    if (restartKey > 0) startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey]);

  const setDirection = (dx: number, dy: number) => {
    const s = sRef.current;
    if (!s.running) return;
    if (s.dir.x === -dx && s.dir.y === -dy) return;
    s.nextDir = { x: dx, y: dy };
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k) && sRef.current.running) {
        e.preventDefault();
      }
      if (k === 'arrowup' || k === 'w') setDirection(0, -1);
      if (k === 'arrowdown' || k === 's') setDirection(0, 1);
      if (k === 'arrowleft' || k === 'a') setDirection(-1, 0);
      if (k === 'arrowright' || k === 'd') setDirection(1, 0);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const tick = (now: number) => {
      const s = sRef.current;

      // Grid background
      ctx.fillStyle = '#0B0D10';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#161B23';
      ctx.lineWidth = 1;
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL, 0);
        ctx.lineTo(x * CELL, H);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL);
        ctx.lineTo(W, y * CELL);
        ctx.stroke();
      }

      const stepMs = Math.max(62, 118 - Math.floor(s.score / 50) * 6);
      if (s.running && now - s.lastStep >= stepMs) {
        s.lastStep = now;
        s.dir = { ...s.nextDir };
        const head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y };

        const hitWall = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
        const hitSelf = s.snake.some((seg) => seg.x === head.x && seg.y === head.y);

        if (hitWall || hitSelf) {
          s.running = false;
          setLifecycle('GAME_OVER');
          gameAudio.gameOver(soundRef.current);
          setHighScore((prev) => {
            const next = Math.max(prev, s.score);
            try {
              localStorage.setItem('np_hs_snake', String(next));
            } catch {}
            return next;
          });
        } else {
          s.snake.unshift(head);
          if (head.x === s.food.x && head.y === s.food.y) {
            s.score += 10;
            setScore(s.score);
            gameAudio.score(soundRef.current);
            s.food = placeFood(s.snake);
            if (!s.bonus && Math.random() < 0.25) {
              const bp = placeFood(s.snake);
              s.bonus = { ...bp, ttl: 55 };
            }
          } else if (s.bonus && head.x === s.bonus.x && head.y === s.bonus.y) {
            s.score += 30;
            setScore(s.score);
            gameAudio.win(soundRef.current);
            s.bonus = null;
          } else {
            s.snake.pop();
          }

          if (s.bonus) {
            s.bonus.ttl--;
            if (s.bonus.ttl <= 0) s.bonus = null;
          }
        }
      }

      // Draw food (amber diamond)
      const fx = s.food.x * CELL + CELL / 2;
      const fy = s.food.y * CELL + CELL / 2;
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(fx, fy - 11);
      ctx.lineTo(fx + 11, fy);
      ctx.lineTo(fx, fy + 11);
      ctx.lineTo(fx - 11, fy);
      ctx.closePath();
      ctx.fill();

      // Draw bonus orb
      if (s.bonus) {
        const bx = s.bonus.x * CELL + CELL / 2;
        const by = s.bonus.y * CELL + CELL / 2;
        ctx.strokeStyle = '#F9FAFB';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(bx, by, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(bx, by, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw snake
      s.snake.forEach((seg, i) => {
        const pad = i === 0 ? 2 : 3.5;
        const alpha = Math.max(0.45, 1 - i * 0.025);
        ctx.fillStyle = i === 0 ? '#BEF264' : `rgba(163, 230, 53, ${alpha})`;
        ctx.beginPath();
        ctx.roundRect(seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, i === 0 ? 7 : 5);
        ctx.fill();
        if (i === 0) {
          ctx.fillStyle = '#0B0D10';
          ctx.beginPath();
          ctx.arc(seg.x * CELL + CELL / 2 + s.dir.x * 5 - s.dir.y * 4, seg.y * CELL + CELL / 2 + s.dir.y * 5 - s.dir.x * 4, 2.5, 0, Math.PI * 2);
          ctx.arc(seg.x * CELL + CELL / 2 + s.dir.x * 5 + s.dir.y * 4, seg.y * CELL + CELL / 2 + s.dir.y * 5 + s.dir.x * 4, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative w-full h-full bg-[#0B0D10] select-none overflow-hidden">
      <canvas ref={canvasRef} width={W} height={H} className="w-full h-full block" />
      {lifecycle === 'PLAYING' && (
        <>
          <div className="pointer-events-none absolute top-3 inset-x-4 flex items-center justify-between font-mono text-xs sm:text-sm font-semibold tabular-nums">
            <span className="text-[#F9FAFB]">SCORE <span className="text-[#A3E635]">{score}</span></span>
            <span className="text-[#9CA3AF]">BEST {highScore}</span>
          </div>
          {/* Touch D-Pad for mobile */}
          <div className="sm:hidden absolute bottom-3 right-3 grid grid-cols-3 gap-1.5 opacity-80">
            <div />
            <button onClick={() => setDirection(0, -1)} className="w-10 h-10 rounded bg-[#14181F] border border-[#232933] text-[#F9FAFB] text-xs font-bold">▲</button>
            <div />
            <button onClick={() => setDirection(-1, 0)} className="w-10 h-10 rounded bg-[#14181F] border border-[#232933] text-[#F9FAFB] text-xs font-bold">◄</button>
            <button onClick={() => setDirection(0, 1)} className="w-10 h-10 rounded bg-[#14181F] border border-[#232933] text-[#F9FAFB] text-xs font-bold">▼</button>
            <button onClick={() => setDirection(1, 0)} className="w-10 h-10 rounded bg-[#14181F] border border-[#232933] text-[#F9FAFB] text-xs font-bold">►</button>
          </div>
        </>
      )}
      {lifecycle === 'TITLE_MENU' && (
        <div className="absolute inset-0 bg-[#0B0D10]/78 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <h3 className="text-2xl sm:text-4xl font-extrabold text-[#F9FAFB]">Volt Serpent</h3>
          <p className="text-sm text-[#9CA3AF] max-w-md">
            Use Arrow keys or WASD to guide the serpent. Collect amber crystals to grow and grab pulsing red cores for +30 points.
          </p>
          <button
            onClick={startGame}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            Start Game
          </button>
        </div>
      )}
      {lifecycle === 'GAME_OVER' && (
        <div className="absolute inset-0 bg-[#0B0D10]/85 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <div className="text-xs font-mono text-[#F59E0B] uppercase tracking-wider">Game Over</div>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-[#F9FAFB] tabular-nums">Score {score}</h3>
          <p className="text-sm text-[#9CA3AF] tabular-nums">Best {highScore}</p>
          <button
            onClick={startGame}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}
