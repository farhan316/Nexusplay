import { useEffect, useRef, useState } from 'react';
import { gameAudio } from '../../utils/audio';
import { GameLifecycleState } from '../../types';

interface BuiltInGameProps {
  restartKey: number;
  soundEnabled: boolean;
}

const W = 960;
const H = 540;
const BRICK_COLORS = ['#EF4444', '#F59E0B', '#EAB308', '#A3E635', '#10B981'];

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  color: string;
}

export function AmberBreakerGame({ restartKey, soundEnabled }: BuiltInGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const [lifecycle, setLifecycle] = useState<GameLifecycleState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);

  const buildBricks = (lvl: number): Brick[] => {
    const rows = Math.min(6, 4 + lvl);
    const cols = 10;
    const gap = 8;
    const marginX = 72;
    const bw = (W - marginX * 2 - gap * (cols - 1)) / cols;
    const bh = 26;
    const bricks: Brick[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({
          x: marginX + c * (bw + gap),
          y: 66 + r * (bh + gap),
          w: bw,
          h: bh,
          hp: r === 0 && lvl >= 2 ? 2 : 1,
          color: BRICK_COLORS[r % BRICK_COLORS.length],
        });
      }
    }
    return bricks;
  };

  const sRef = useRef({
    running: false,
    px: W / 2,
    pw: 132,
    bx: W / 2,
    by: H - 80,
    bvx: 4.8,
    bvy: -5.4,
    score: 0,
    lives: 3,
    level: 1,
    bricks: buildBricks(1),
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number; c: string }[],
    keys: new Set<string>(),
    pointerX: null as number | null,
  });

  const startGame = () => {
    sRef.current = {
      running: true,
      px: W / 2,
      pw: 132,
      bx: W / 2,
      by: H - 86,
      bvx: (Math.random() > 0.5 ? 1 : -1) * 4.9,
      bvy: -5.8,
      score: 0,
      lives: 3,
      level: 1,
      bricks: buildBricks(1),
      particles: [],
      keys: sRef.current.keys,
      pointerX: null,
    };
    setScore(0);
    setLives(3);
    setLevel(1);
    setLifecycle('PLAYING');
    gameAudio.click(soundRef.current);
  };

  useEffect(() => {
    if (restartKey > 0) startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight'].includes(e.key) && sRef.current.running) e.preventDefault();
      sRef.current.keys.add(e.key.toLowerCase());
    };
    const onKeyUp = (e: KeyboardEvent) => sRef.current.keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const tick = () => {
      const s = sRef.current;
      ctx.fillStyle = '#0B0D10';
      ctx.fillRect(0, 0, W, H);

      if (s.running) {
        if (s.keys.has('arrowleft') || s.keys.has('a')) s.px -= 9.5;
        if (s.keys.has('arrowright') || s.keys.has('d')) s.px += 9.5;
        if (s.pointerX !== null) s.px += (s.pointerX - s.px) * 0.28;
        s.px = Math.max(s.pw / 2 + 12, Math.min(W - s.pw / 2 - 12, s.px));

        s.bx += s.bvx;
        s.by += s.bvy;

        if (s.bx < 12 || s.bx > W - 12) {
          s.bvx *= -1;
          s.bx = Math.max(12, Math.min(W - 12, s.bx));
          gameAudio.bounce(soundRef.current);
        }
        if (s.by < 12) {
          s.bvy *= -1;
          s.by = 12;
          gameAudio.bounce(soundRef.current);
        }

        // Paddle collision
        const py = H - 38;
        if (s.bvy > 0 && s.by + 10 >= py && s.by - 10 <= py + 16 && Math.abs(s.bx - s.px) <= s.pw / 2 + 8) {
          const hit = (s.bx - s.px) / (s.pw / 2);
          const spd = Math.min(9.5, Math.hypot(s.bvx, s.bvy) * 1.015);
          const angle = hit * (Math.PI * 0.36);
          s.bvx = Math.sin(angle) * spd;
          s.bvy = -Math.cos(angle) * spd;
          s.by = py - 10;
          gameAudio.bounce(soundRef.current);
        }

        // Brick collisions
        for (let i = s.bricks.length - 1; i >= 0; i--) {
          const b = s.bricks[i];
          if (s.bx + 9 > b.x && s.bx - 9 < b.x + b.w && s.by + 9 > b.y && s.by - 9 < b.y + b.h) {
            const overlapL = s.bx + 9 - b.x;
            const overlapR = b.x + b.w - (s.bx - 9);
            const overlapT = s.by + 9 - b.y;
            const overlapB = b.y + b.h - (s.by - 9);
            if (Math.min(overlapL, overlapR) < Math.min(overlapT, overlapB)) s.bvx *= -1;
            else s.bvy *= -1;

            b.hp--;
            for (let k = 0; k < 8; k++) {
              s.particles.push({
                x: s.bx,
                y: s.by,
                vx: (Math.random() - 0.5) * 6,
                vy: (Math.random() - 0.5) * 6,
                life: 20 + Math.random() * 12,
                c: b.color,
              });
            }
            if (b.hp <= 0) {
              s.bricks.splice(i, 1);
              s.score += 15;
              setScore(s.score);
              gameAudio.score(soundRef.current);
            } else {
              b.color = '#F9FAFB';
              gameAudio.bounce(soundRef.current);
            }
            break;
          }
        }

        if (s.bricks.length === 0) {
          s.level++;
          setLevel(s.level);
          s.bricks = buildBricks(s.level);
          s.bx = s.px;
          s.by = H - 80;
          s.bvx = 5.4;
          s.bvy = -6.2;
          gameAudio.win(soundRef.current);
        }

        if (s.by > H + 20) {
          s.lives--;
          setLives(s.lives);
          gameAudio.hit(soundRef.current);
          if (s.lives <= 0) {
            s.running = false;
            setLifecycle('GAME_OVER');
            gameAudio.gameOver(soundRef.current);
          } else {
            s.bx = s.px;
            s.by = H - 86;
            s.bvx = (Math.random() > 0.5 ? 1 : -1) * 5;
            s.bvy = -5.8;
          }
        }
      }

      // Draw bricks
      for (const b of s.bricks) {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 5);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(b.x + 4, b.y + 3, b.w - 8, 4);
      }

      // Draw particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life--;
        ctx.globalAlpha = Math.max(0, pt.life / 30);
        ctx.fillStyle = pt.c;
        ctx.fillRect(pt.x, pt.y, 4, 4);
        if (pt.life <= 0) s.particles.splice(i, 1);
      }
      ctx.globalAlpha = 1;

      // Draw paddle
      ctx.fillStyle = '#F9FAFB';
      ctx.beginPath();
      ctx.roundRect(s.px - s.pw / 2, H - 38, s.pw, 14, 7);
      ctx.fill();
      ctx.fillStyle = '#A3E635';
      ctx.fillRect(s.px - 22, H - 38, 44, 14);

      // Draw ball
      ctx.fillStyle = '#F9FAFB';
      ctx.beginPath();
      ctx.arc(s.bx, s.by, 9, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    sRef.current.pointerX = ((e.clientX - rect.left) / rect.width) * W;
  };

  return (
    <div className="relative w-full h-full bg-[#0B0D10] select-none overflow-hidden">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => (sRef.current.pointerX = null)}
        className="w-full h-full block touch-none"
      />
      {lifecycle === 'PLAYING' && (
        <div className="pointer-events-none absolute top-3 inset-x-4 flex items-center justify-between font-mono text-xs sm:text-sm font-semibold tabular-nums">
          <div className="flex items-center gap-4 text-[#F9FAFB]">
            <span>SCORE <span className="text-[#A3E635]">{score}</span></span>
            <span className="text-[#9CA3AF]">LVL {level}</span>
          </div>
          <span className="text-[#F59E0B]">BALLS {lives}</span>
        </div>
      )}
      {lifecycle === 'TITLE_MENU' && (
        <div className="absolute inset-0 bg-[#0B0D10]/78 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <h3 className="text-2xl sm:text-4xl font-extrabold text-[#F9FAFB]">Amber Breaker</h3>
          <p className="text-sm text-[#9CA3AF] max-w-md">
            Slide the paddle with your mouse or Left/Right arrow keys. Clear every row of beveled glass bricks to advance.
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
          <div className="text-xs font-mono text-[#F59E0B] uppercase tracking-wider">Out of Balls</div>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-[#F9FAFB] tabular-nums">Score {score}</h3>
          <p className="text-sm text-[#9CA3AF] tabular-nums">Level {level} reached</p>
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
