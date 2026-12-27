import { useEffect, useRef, useState } from 'react';
import { gameAudio } from '../../utils/audio';
import { GameLifecycleState } from '../../types';

interface BuiltInGameProps {
  restartKey: number;
  soundEnabled: boolean;
}

const W = 960;
const H = 540;
const ROAD_X = 240;
const ROAD_W = 480;
const LANES = [ROAD_X + 60, ROAD_X + 180, ROAD_X + 300, ROAD_X + 420];

export function ApexDriftGame({ restartKey, soundEnabled }: BuiltInGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const [lifecycle, setLifecycle] = useState<GameLifecycleState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(140);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem('np_hs_apex') || 0);
    } catch {
      return 0;
    }
  });

  const sRef = useRef({
    running: false,
    px: LANES[1],
    py: H - 108,
    vx: 0,
    speed: 6.5,
    scroll: 0,
    score: 0,
    spawnTimer: 45,
    traffic: [] as { x: number; y: number; w: number; h: number; spd: number; color: string }[],
    orbs: [] as { x: number; y: number }[],
    keys: new Set<string>(),
    pointerX: null as number | null,
  });

  const startGame = () => {
    const s = sRef.current;
    s.running = true;
    s.px = LANES[1];
    s.py = H - 108;
    s.speed = 6.5;
    s.score = 0;
    s.spawnTimer = 35;
    s.traffic = [];
    s.orbs = [];
    setScore(0);
    setSpeedKmh(140);
    setLifecycle('PLAYING');
    gameAudio.click(soundRef.current);
  };

  useEffect(() => {
    if (restartKey > 0) startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(e.key.toLowerCase()) && sRef.current.running) {
        e.preventDefault();
      }
      sRef.current.keys.add(e.key.toLowerCase());
    };
    const onKeyUp = (e: KeyboardEvent) => sRef.current.keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const drawCar = (x: number, y: number, w: number, h: number, body: string, isPlayer: boolean) => {
      ctx.save();
      ctx.translate(x, y);
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(-w / 2 + 5, -h / 2 + 8, w, h);
      // Wheels
      ctx.fillStyle = '#0B0D10';
      ctx.fillRect(-w / 2 - 4, -h / 2 + 12, 6, 18);
      ctx.fillRect(w / 2 - 2, -h / 2 + 12, 6, 18);
      ctx.fillRect(-w / 2 - 4, h / 2 - 30, 6, 18);
      ctx.fillRect(w / 2 - 2, h / 2 - 30, 6, 18);
      // Body
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 10);
      ctx.fill();
      // Windshield
      ctx.fillStyle = '#0F141B';
      ctx.beginPath();
      ctx.roundRect(-w / 2 + 7, -h / 2 + 16, w - 14, 22, 5);
      ctx.fill();
      // Lights
      if (isPlayer) {
        ctx.fillStyle = '#A3E635';
        ctx.fillRect(-w / 2 + 6, -h / 2 + 2, 10, 5);
        ctx.fillRect(w / 2 - 16, -h / 2 + 2, 10, 5);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(-w / 2 + 6, h / 2 - 6, 11, 5);
        ctx.fillRect(w / 2 - 17, h / 2 - 6, 11, 5);
      } else {
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-w / 2 + 6, h / 2 - 6, 10, 4);
        ctx.fillRect(w / 2 - 16, h / 2 - 6, 10, 4);
      }
      ctx.restore();
    };

    let raf = 0;
    const tick = () => {
      const s = sRef.current;

      // Shoulders
      ctx.fillStyle = '#0E1116';
      ctx.fillRect(0, 0, W, H);
      // Road
      ctx.fillStyle = '#181D25';
      ctx.fillRect(ROAD_X, 0, ROAD_W, H);

      // Guardrails
      ctx.fillStyle = '#2C3440';
      ctx.fillRect(ROAD_X - 8, 0, 8, H);
      ctx.fillRect(ROAD_X + ROAD_W, 0, 8, H);

      // Animated roadside markers
      s.scroll = (s.scroll + s.speed * (s.running ? 1.5 : 0.6)) % 80;
      for (let y = s.scroll - 80; y < H + 80; y += 80) {
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(ROAD_X - 18, y, 6, 26);
        ctx.fillRect(ROAD_X + ROAD_W + 12, y, 6, 26);
        // Lane dividers
        ctx.fillStyle = '#36404F';
        for (let l = 1; l <= 3; l++) {
          ctx.fillRect(ROAD_X + l * 120 - 2, y, 4, 38);
        }
      }

      if (s.running) {
        const steer = 8.4;
        if (s.keys.has('arrowleft') || s.keys.has('a')) s.px -= steer;
        if (s.keys.has('arrowright') || s.keys.has('d')) s.px += steer;
        if (s.pointerX !== null) {
          s.px += (s.pointerX - s.px) * 0.22;
        }
        s.px = Math.max(ROAD_X + 34, Math.min(ROAD_X + ROAD_W - 34, s.px));

        s.speed = Math.min(13.5, 6.5 + s.score * 0.004);
        s.score += 0.35;
        setScore(Math.floor(s.score));
        setSpeedKmh(Math.floor(140 + (s.speed - 6.5) * 28));

        s.spawnTimer--;
        if (s.spawnTimer <= 0) {
          const laneIdx = Math.floor(Math.random() * 4);
          const x = LANES[laneIdx];
          const colors = ['#334155', '#475569', '#D97706', '#0F766E', '#78350F'];
          const conflict = s.traffic.some((t) => Math.abs(t.x - x) < 50 && t.y < 140);
          if (!conflict) {
            s.traffic.push({
              x,
              y: -85,
              w: 48,
              h: 82,
              spd: 2.2 + Math.random() * 2.1,
              color: colors[Math.floor(Math.random() * colors.length)],
            });
          }
          if (Math.random() < 0.28) {
            const oLane = (laneIdx + 2) % 4;
            s.orbs.push({ x: LANES[oLane], y: -50 });
          }
          s.spawnTimer = Math.max(18, 46 - Math.floor(s.score / 80));
        }

        for (let i = s.orbs.length - 1; i >= 0; i--) {
          const o = s.orbs[i];
          o.y += s.speed;
          if (Math.hypot(o.x - s.px, o.y - s.py) < 42) {
            s.score += 35;
            gameAudio.score(soundRef.current);
            s.orbs.splice(i, 1);
            continue;
          }
          if (o.y > H + 30) s.orbs.splice(i, 1);
        }

        for (let i = s.traffic.length - 1; i >= 0; i--) {
          const t = s.traffic[i];
          t.y += s.speed - t.spd + 2.2;
          if (
            Math.abs(t.x - s.px) < 41 &&
            Math.abs(t.y - s.py) < 70
          ) {
            s.running = false;
            setLifecycle('GAME_OVER');
            gameAudio.gameOver(soundRef.current);
            const finalScore = Math.floor(s.score);
            setScore(finalScore);
            setHighScore((prev) => {
              const next = Math.max(prev, finalScore);
              try {
                localStorage.setItem('np_hs_apex', String(next));
              } catch {}
              return next;
            });
          }
          if (t.y > H + 110) s.traffic.splice(i, 1);
        }
      }

      // Draw orbs
      for (const o of s.orbs) {
        ctx.fillStyle = '#A3E635';
        ctx.beginPath();
        ctx.arc(o.x, o.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0B0D10';
        ctx.beginPath();
        ctx.arc(o.x, o.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw traffic
      for (const t of s.traffic) {
        drawCar(t.x, t.y, t.w, t.h, t.color, false);
      }

      // Draw player
      drawCar(s.px, s.py, 50, 86, '#F9FAFB', true);

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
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
            <span className="text-[#F59E0B]">{speedKmh} KM/H</span>
          </div>
          <span className="text-[#9CA3AF]">BEST {highScore}</span>
        </div>
      )}
      {lifecycle === 'TITLE_MENU' && (
        <div className="absolute inset-0 bg-[#0B0D10]/78 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <h3 className="text-2xl sm:text-4xl font-extrabold text-[#F9FAFB]">Apex Drift</h3>
          <p className="text-sm text-[#9CA3AF] max-w-md">
            Steer across four wet highway lanes using Left/Right arrows, A/D, or pointer drag. Grab lime fuel cells for bonus points.
          </p>
          <button
            onClick={startGame}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            Start Race
          </button>
        </div>
      )}
      {lifecycle === 'GAME_OVER' && (
        <div className="absolute inset-0 bg-[#0B0D10]/85 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <div className="text-xs font-mono text-[#F59E0B] uppercase tracking-wider">Crash</div>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-[#F9FAFB] tabular-nums">Score {score}</h3>
          <p className="text-sm text-[#9CA3AF] tabular-nums">Top speed {speedKmh} km/h · Best {highScore}</p>
          <button
            onClick={startGame}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            Race Again
          </button>
        </div>
      )}
    </div>
  );
}
