import { useEffect, useRef, useState } from 'react';
import { gameAudio } from '../../utils/audio';
import { GameLifecycleState } from '../../types';

interface BuiltInGameProps {
  restartKey: number;
  soundEnabled: boolean;
}

const W = 960;
const H = 540;

interface Obstacle {
  x: number; // -1..1
  y: number; // -1..1
  z: number; // 1.0 (far) -> 0.0 (player)
  kind: 'wall' | 'ring';
}

export function CoreVector3DGame({ restartKey, soundEnabled }: BuiltInGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const [lifecycle, setLifecycle] = useState<GameLifecycleState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem('np_hs_vector3d') || 0);
    } catch {
      return 0;
    }
  });

  const sRef = useRef({
    running: false,
    px: 0,
    py: 0,
    depth: 0,
    score: 0,
    speed: 0.009,
    spawnTimer: 35,
    obstacles: [] as Obstacle[],
    keys: new Set<string>(),
    pointer: null as { x: number; y: number } | null,
  });

  const startGame = () => {
    sRef.current = {
      running: true,
      px: 0,
      py: 0,
      depth: 0,
      score: 0,
      speed: 0.0095,
      spawnTimer: 26,
      obstacles: [],
      keys: sRef.current.keys,
      pointer: null,
    };
    setScore(0);
    setLifecycle('PLAYING');
    gameAudio.click(soundRef.current);
  };

  useEffect(() => {
    if (restartKey > 0) startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) && sRef.current.running) {
        e.preventDefault();
      }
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

    const project = (x: number, y: number, z: number) => {
      const fov = 1 / Math.max(0.12, z + 0.14);
      const sx = W / 2 + x * (W * 0.42) * fov;
      const sy = H / 2 + y * (H * 0.42) * fov;
      return { sx, sy, fov };
    };

    let raf = 0;
    const tick = () => {
      const s = sRef.current;
      ctx.fillStyle = '#0B0D10';
      ctx.fillRect(0, 0, W, H);

      // Perspective 3D tunnel frames
      const frameCount = 10;
      s.depth = (s.depth + (s.running ? s.speed * 1.4 : 0.003)) % (1 / frameCount);
      for (let i = 0; i < frameCount; i++) {
        const z = i / frameCount + s.depth;
        const tl = project(-1, -1, z);
        const br = project(1, 1, z);
        const alpha = Math.max(0.1, 1 - z);
        ctx.strokeStyle = i % 2 === 0 ? `rgba(163, 230, 53, ${alpha * 0.55})` : `rgba(55, 65, 81, ${alpha})`;
        ctx.lineWidth = 2 * (1 - z * 0.5);
        ctx.strokeRect(tl.sx, tl.sy, br.sx - tl.sx, br.sy - tl.sy);
      }

      // Corner rails
      ctx.strokeStyle = 'rgba(75, 85, 99, 0.45)';
      ctx.lineWidth = 1.5;
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (const [cx, cy] of corners) {
        const near = project(cx, cy, 0);
        const far = project(cx, cy, 1.1);
        ctx.beginPath();
        ctx.moveTo(near.sx, near.sy);
        ctx.lineTo(far.sx, far.sy);
        ctx.stroke();
      }

      if (s.running) {
        const steer = 0.045;
        if (s.keys.has('arrowleft') || s.keys.has('a')) s.px -= steer;
        if (s.keys.has('arrowright') || s.keys.has('d')) s.px += steer;
        if (s.keys.has('arrowup') || s.keys.has('w')) s.py -= steer;
        if (s.keys.has('arrowdown') || s.keys.has('s')) s.py += steer;
        if (s.pointer) {
          s.px += (s.pointer.x - s.px) * 0.2;
          s.py += (s.pointer.y - s.py) * 0.2;
        }
        s.px = Math.max(-0.78, Math.min(0.78, s.px));
        s.py = Math.max(-0.75, Math.min(0.75, s.py));

        s.speed = Math.min(0.022, 0.0095 + s.score * 0.000018);
        s.score += 0.3;
        setScore(Math.floor(s.score));

        s.spawnTimer--;
        if (s.spawnTimer <= 0) {
          const isRing = Math.random() < 0.34;
          s.obstacles.push({
            x: (Math.random() - 0.5) * 1.25,
            y: (Math.random() - 0.5) * 1.15,
            z: 1.1,
            kind: isRing ? 'ring' : 'wall',
          });
          s.spawnTimer = Math.max(16, 36 - Math.floor(s.score / 70));
        }

        // Update & draw obstacles sorted far->near
        s.obstacles.sort((a, b) => b.z - a.z);
        for (let i = s.obstacles.length - 1; i >= 0; i--) {
          const o = s.obstacles[i];
          o.z -= s.speed;

          const p = project(o.x, o.y, Math.max(0.02, o.z));
          const sz = (o.kind === 'ring' ? 42 : 52) * p.fov * 0.55;

          if (o.kind === 'ring') {
            ctx.strokeStyle = '#A3E635';
            ctx.lineWidth = Math.max(2, 4 * p.fov * 0.5);
            ctx.beginPath();
            ctx.moveTo(p.sx, p.sy - sz);
            ctx.lineTo(p.sx + sz, p.sy);
            ctx.lineTo(p.sx, p.sy + sz);
            ctx.lineTo(p.sx - sz, p.sy);
            ctx.closePath();
            ctx.stroke();
          } else {
            ctx.fillStyle = `rgba(245, 158, 11, ${Math.min(0.95, 1.1 - o.z)})`;
            ctx.strokeStyle = '#FEF3C7';
            ctx.lineWidth = 1.5;
            ctx.fillRect(p.sx - sz * 1.25, p.sy - sz * 0.7, sz * 2.5, sz * 1.4);
            ctx.strokeRect(p.sx - sz * 1.25, p.sy - sz * 0.7, sz * 2.5, sz * 1.4);
          }

          if (o.z <= 0.14 && o.z >= 0.02) {
            const dx = Math.abs(o.x - s.px);
            const dy = Math.abs(o.y - s.py);
            if (o.kind === 'ring' && dx < 0.32 && dy < 0.32) {
              s.score += 40;
              gameAudio.score(soundRef.current);
              s.obstacles.splice(i, 1);
              continue;
            }
            if (o.kind === 'wall' && dx < 0.3 && dy < 0.24) {
              s.running = false;
              setLifecycle('GAME_OVER');
              gameAudio.gameOver(soundRef.current);
              const finalScore = Math.floor(s.score);
              setScore(finalScore);
              setHighScore((prev) => {
                const next = Math.max(prev, finalScore);
                try {
                  localStorage.setItem('np_hs_vector3d', String(next));
                } catch {}
                return next;
              });
            }
          }

          if (o.z < -0.08) s.obstacles.splice(i, 1);
        }
      }

      // Draw player craft / reticle
      const pp = project(s.px, s.py, 0.06);
      ctx.save();
      ctx.translate(pp.sx, pp.sy);
      ctx.strokeStyle = '#A3E635';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#F9FAFB';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(14, 10);
      ctx.lineTo(0, 5);
      ctx.lineTo(-14, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 1.8;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 1.65;
    sRef.current.pointer = { x: nx, y: ny };
  };

  return (
    <div className="relative w-full h-full bg-[#0B0D10] select-none overflow-hidden">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => (sRef.current.pointer = null)}
        className="w-full h-full block touch-none"
      />
      {lifecycle === 'PLAYING' && (
        <div className="pointer-events-none absolute top-3 inset-x-4 flex items-center justify-between font-mono text-xs sm:text-sm font-semibold tabular-nums">
          <span className="text-[#F9FAFB]">DIST <span className="text-[#A3E635]">{score}m</span></span>
          <span className="text-[#9CA3AF]">BEST {highScore}m</span>
        </div>
      )}
      {lifecycle === 'TITLE_MENU' && (
        <div className="absolute inset-0 bg-[#0B0D10]/76 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <h3 className="text-2xl sm:text-4xl font-extrabold text-[#F9FAFB]">Core Vector 3D</h3>
          <p className="text-sm text-[#9CA3AF] max-w-md">
            Pilot down the perspective corridor using Arrow keys, WASD, or mouse. Dodge amber barriers and thread lime diamonds for +40m.
          </p>
          <button
            onClick={startGame}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            Enter Tunnel
          </button>
        </div>
      )}
      {lifecycle === 'GAME_OVER' && (
        <div className="absolute inset-0 bg-[#0B0D10]/85 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <div className="text-xs font-mono text-[#F59E0B] uppercase tracking-wider">Impact</div>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-[#F9FAFB] tabular-nums">{score}m</h3>
          <p className="text-sm text-[#9CA3AF] tabular-nums">Best {highScore}m</p>
          <button
            onClick={startGame}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            Run Again
          </button>
        </div>
      )}
    </div>
  );
}
