import { useEffect, useRef, useState } from 'react';
import { gameAudio } from '../../utils/audio';
import { GameLifecycleState } from '../../types';

interface BuiltInGameProps {
  restartKey: number;
  soundEnabled: boolean;
}

const W = 960;
const H = 540;

export function SkylineHopperGame({ restartKey, soundEnabled }: BuiltInGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const [lifecycle, setLifecycle] = useState<GameLifecycleState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem('np_hs_skyline') || 0);
    } catch {
      return 0;
    }
  });

  const sRef = useRef({
    running: false,
    y: H / 2,
    vy: 0,
    score: 0,
    scroll: 0,
    pipes: [] as { x: number; gapY: number; gapH: number; passed: boolean }[],
    spawnTimer: 80,
  });

  const startGame = () => {
    sRef.current = {
      running: true,
      y: H / 2 - 20,
      vy: -5.5,
      score: 0,
      scroll: 0,
      pipes: [],
      spawnTimer: 40,
    };
    setScore(0);
    setLifecycle('PLAYING');
    gameAudio.jump(soundRef.current);
  };

  const flap = () => {
    if (!sRef.current.running) return;
    sRef.current.vy = -8.4;
    gameAudio.jump(soundRef.current);
  };

  useEffect(() => {
    if (restartKey > 0) startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        if (sRef.current.running) {
          e.preventDefault();
          flap();
        }
      }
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
    const tick = () => {
      const s = sRef.current;

      // Sunset sky gradient (warm amber -> charcoal, zero purple)
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1C1917');
      sky.addColorStop(0.55, '#451A03');
      sky.addColorStop(1, '#B45309');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Sun disc
      ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
      ctx.beginPath();
      ctx.arc(W * 0.72, H * 0.65, 110, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.beginPath();
      ctx.arc(W * 0.72, H * 0.65, 68, 0, Math.PI * 2);
      ctx.fill();

      // Parallax skyline silhouettes
      s.scroll = (s.scroll + (s.running ? 1.4 : 0.4)) % 120;
      ctx.fillStyle = '#0F1318';
      for (let i = -1; i < 11; i++) {
        const bx = i * 120 - s.scroll;
        const bh = 120 + ((i * 53) % 130);
        ctx.fillRect(bx, H - bh, 86, bh);
      }

      if (s.running) {
        s.vy += 0.42;
        s.y += s.vy;

        s.spawnTimer--;
        if (s.spawnTimer <= 0) {
          const gapH = Math.max(138, 174 - s.score * 1.4);
          const gapY = 100 + Math.random() * (H - gapH - 180);
          s.pipes.push({ x: W + 40, gapY, gapH, passed: false });
          s.spawnTimer = 96;
        }

        const speed = 4.6 + Math.min(2.6, s.score * 0.08);
        for (let i = s.pipes.length - 1; i >= 0; i--) {
          const p = s.pipes[i];
          p.x -= speed;
          if (!p.passed && p.x + 68 < 220) {
            p.passed = true;
            s.score++;
            setScore(s.score);
            gameAudio.score(soundRef.current);
          }
          const hitX = 220 + 18 > p.x && 220 - 18 < p.x + 68;
          const hitY = s.y - 14 < p.gapY || s.y + 14 > p.gapY + p.gapH;
          if ((hitX && hitY) || s.y < 14 || s.y > H - 14) {
            s.running = false;
            setLifecycle('GAME_OVER');
            gameAudio.gameOver(soundRef.current);
            setHighScore((prev) => {
              const next = Math.max(prev, s.score);
              try {
                localStorage.setItem('np_hs_skyline', String(next));
              } catch {}
              return next;
            });
          }
          if (p.x < -100) s.pipes.splice(i, 1);
        }
      }

      // Draw steel girder pipes
      for (const p of s.pipes) {
        ctx.fillStyle = '#14181F';
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 2;
        ctx.fillRect(p.x, 0, 68, p.gapY);
        ctx.strokeRect(p.x, 0, 68, p.gapY);
        ctx.fillStyle = '#A3E635';
        ctx.fillRect(p.x - 4, p.gapY - 10, 76, 10);

        const bottomY = p.gapY + p.gapH;
        ctx.fillStyle = '#14181F';
        ctx.fillRect(p.x, bottomY, 68, H - bottomY);
        ctx.strokeRect(p.x, bottomY, 68, H - bottomY);
        ctx.fillStyle = '#A3E635';
        ctx.fillRect(p.x - 4, bottomY, 76, 10);
      }

      // Draw glider drone
      ctx.save();
      ctx.translate(220, s.y);
      ctx.rotate(Math.max(-0.45, Math.min(0.65, s.vy * 0.055)));
      // Thruster
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(-22, -4);
      ctx.lineTo(-22, 4);
      ctx.lineTo(-34 - Math.random() * 8, 0);
      ctx.closePath();
      ctx.fill();
      // Wing & fuselage
      ctx.fillStyle = '#F9FAFB';
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.lineTo(-14, -14);
      ctx.lineTo(-22, -10);
      ctx.lineTo(-16, 0);
      ctx.lineTo(-22, 10);
      ctx.lineTo(-14, 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#A3E635';
      ctx.fillRect(-6, -4, 16, 8);
      ctx.restore();

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className="relative w-full h-full bg-[#0B0D10] select-none overflow-hidden cursor-pointer"
      onPointerDown={() => {
        if (lifecycle === 'PLAYING') flap();
      }}
    >
      <canvas ref={canvasRef} width={W} height={H} className="w-full h-full block touch-none" />
      {lifecycle === 'PLAYING' && (
        <div className="pointer-events-none absolute top-3 inset-x-4 flex items-center justify-between font-mono text-xs sm:text-sm font-semibold tabular-nums">
          <span className="text-[#F9FAFB]">GATES <span className="text-[#A3E635]">{score}</span></span>
          <span className="text-[#FEF3C7]">BEST {highScore}</span>
        </div>
      )}
      {lifecycle === 'TITLE_MENU' && (
        <div className="absolute inset-0 bg-[#0B0D10]/72 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <h3 className="text-2xl sm:text-4xl font-extrabold text-[#F9FAFB]">Skyline Hopper</h3>
          <p className="text-sm text-[#D1D5DB] max-w-md">
            Tap, click, or press Space to pulse thrusters and thread the drone between dusk skyscraper girders.
          </p>
          <button
            onClick={(e) => {
              e.stopPropagation();
              startGame();
            }}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            Take Off
          </button>
        </div>
      )}
      {lifecycle === 'GAME_OVER' && (
        <div className="absolute inset-0 bg-[#0B0D10]/85 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <div className="text-xs font-mono text-[#F59E0B] uppercase tracking-wider">Downed</div>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-[#F9FAFB] tabular-nums">{score} Gates</h3>
          <p className="text-sm text-[#9CA3AF] tabular-nums">Best {highScore}</p>
          <button
            onClick={(e) => {
              e.stopPropagation();
              startGame();
            }}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            Fly Again
          </button>
        </div>
      )}
    </div>
  );
}
