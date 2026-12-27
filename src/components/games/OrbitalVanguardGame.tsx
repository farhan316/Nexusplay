import { useEffect, useRef, useState } from 'react';
import { gameAudio } from '../../utils/audio';
import { GameLifecycleState } from '../../types';

interface BuiltInGameProps {
  restartKey: number;
  soundEnabled: boolean;
}

const W = 960;
const H = 540;

export function OrbitalVanguardGame({ restartKey, soundEnabled }: BuiltInGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const [lifecycle, setLifecycle] = useState<GameLifecycleState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem('np_hs_orbital') || 0);
    } catch {
      return 0;
    }
  });
  const [lives, setLives] = useState(3);
  const [wave, setWave] = useState(1);

  const stateRef = useRef({
    running: false,
    score: 0,
    lives: 3,
    wave: 1,
    px: W / 2,
    py: H - 72,
    cooldown: 0,
    invuln: 0,
    rapidTimer: 0,
    bullets: [] as { x: number; y: number; vy: number }[],
    enemies: [] as { x: number; y: number; vx: number; vy: number; r: number; hp: number; kind: 'scout' | 'rock' | 'heavy' }[],
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number; color: string; s: number }[],
    powerups: [] as { x: number; y: number; vy: number }[],
    stars: Array.from({ length: 85 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      s: 0.7 + Math.random() * 1.9,
      v: 0.6 + Math.random() * 2.4,
    })),
    spawnTimer: 40,
    keys: new Set<string>(),
    pointerX: null as number | null,
    pointerDown: false,
  });

  const resetAndStart = () => {
    const s = stateRef.current;
    s.running = true;
    s.score = 0;
    s.lives = 3;
    s.wave = 1;
    s.px = W / 2;
    s.py = H - 72;
    s.cooldown = 0;
    s.invuln = 60;
    s.rapidTimer = 0;
    s.bullets = [];
    s.enemies = [];
    s.particles = [];
    s.powerups = [];
    s.spawnTimer = 25;
    setScore(0);
    setLives(3);
    setWave(1);
    setLifecycle('PLAYING');
    gameAudio.click(soundRef.current);
  };

  useEffect(() => {
    if (restartKey > 0) resetAndStart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        if (stateRef.current.running) e.preventDefault();
      }
      stateRef.current.keys.add(e.key.toLowerCase());
    };
    const onKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let raf = 0;

    const spawnBurst = (x: number, y: number, color: string, count = 12) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1.5 + Math.random() * 4.5;
        stateRef.current.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 24 + Math.random() * 18,
          color,
          s: 2 + Math.random() * 3,
        });
      }
    };

    const tick = () => {
      const s = stateRef.current;
      // Background
      ctx.fillStyle = '#0B0D10';
      ctx.fillRect(0, 0, W, H);

      // Subtle horizon glow
      const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.25, 20, W * 0.5, H * 0.25, 560);
      bgGrad.addColorStop(0, 'rgba(245, 158, 11, 0.08)');
      bgGrad.addColorStop(1, 'rgba(11, 13, 16, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Starfield
      for (const st of s.stars) {
        st.y += st.v * (s.running ? 1.15 : 0.45);
        if (st.y > H) {
          st.y = -4;
          st.x = Math.random() * W;
        }
        ctx.fillStyle = st.s > 2 ? 'rgba(245,158,11,0.55)' : 'rgba(249,250,251,0.45)';
        ctx.fillRect(st.x, st.y, st.s, st.s);
      }

      if (s.running) {
        // Player movement
        const speed = 7.2;
        if (s.keys.has('arrowleft') || s.keys.has('a')) s.px -= speed;
        if (s.keys.has('arrowright') || s.keys.has('d')) s.px += speed;
        if (s.keys.has('arrowup') || s.keys.has('w')) s.py -= speed * 0.7;
        if (s.keys.has('arrowdown') || s.keys.has('s')) s.py += speed * 0.7;

        if (s.pointerX !== null) {
          s.px += (s.pointerX - s.px) * 0.2;
        }

        s.px = Math.max(36, Math.min(W - 36, s.px));
        s.py = Math.max(H * 0.48, Math.min(H - 42, s.py));

        if (s.invuln > 0) s.invuln--;
        if (s.rapidTimer > 0) s.rapidTimer--;
        if (s.cooldown > 0) s.cooldown--;

        // Auto-fire + spacebar
        const fire = s.keys.has(' ') || s.pointerDown || true;
        if (fire && s.cooldown <= 0) {
          if (s.rapidTimer > 0) {
            s.bullets.push({ x: s.px - 13, y: s.py - 20, vy: -13 });
            s.bullets.push({ x: s.px, y: s.py - 28, vy: -14 });
            s.bullets.push({ x: s.px + 13, y: s.py - 20, vy: -13 });
            s.cooldown = 8;
          } else {
            s.bullets.push({ x: s.px - 10, y: s.py - 18, vy: -12 });
            s.bullets.push({ x: s.px + 10, y: s.py - 18, vy: -12 });
            s.cooldown = 11;
          }
          gameAudio.shoot(soundRef.current);
        }

        // Spawn enemies
        s.spawnTimer--;
        if (s.spawnTimer <= 0) {
          const waveLevel = 1 + Math.floor(s.score / 250);
          if (waveLevel !== s.wave) {
            s.wave = waveLevel;
            setWave(waveLevel);
          }
          const roll = Math.random();
          if (roll < 0.22 && s.wave >= 2) {
            s.enemies.push({
              x: 60 + Math.random() * (W - 120),
              y: -40,
              vx: (Math.random() - 0.5) * 1.4,
              vy: 1.5 + Math.min(2.2, s.wave * 0.2),
              r: 28,
              hp: 4,
              kind: 'heavy',
            });
          } else if (roll < 0.55) {
            s.enemies.push({
              x: 50 + Math.random() * (W - 100),
              y: -30,
              vx: Math.sin(Date.now() * 0.002) * 1.8,
              vy: 2.3 + Math.min(3.5, s.wave * 0.28),
              r: 20,
              hp: 2,
              kind: 'scout',
            });
          } else {
            s.enemies.push({
              x: 40 + Math.random() * (W - 80),
              y: -30,
              vx: (Math.random() - 0.5) * 2.2,
              vy: 2.1 + Math.min(3.2, s.wave * 0.25),
              r: 18 + Math.random() * 14,
              hp: 2,
              kind: 'rock',
            });
          }
          s.spawnTimer = Math.max(18, 52 - s.wave * 4);
        }

        // Update bullets
        for (let i = s.bullets.length - 1; i >= 0; i--) {
          const b = s.bullets[i];
          b.y += b.vy;
          if (b.y < -20) s.bullets.splice(i, 1);
        }

        // Update powerups
        for (let i = s.powerups.length - 1; i >= 0; i--) {
          const p = s.powerups[i];
          p.y += p.vy;
          if (Math.hypot(p.x - s.px, p.y - s.py) < 34) {
            s.rapidTimer = 360;
            s.score += 25;
            setScore(s.score);
            spawnBurst(p.x, p.y, '#A3E635', 14);
            gameAudio.win(soundRef.current);
            s.powerups.splice(i, 1);
            continue;
          }
          if (p.y > H + 20) s.powerups.splice(i, 1);
        }

        // Update enemies & collisions
        for (let i = s.enemies.length - 1; i >= 0; i--) {
          const e = s.enemies[i];
          e.x += e.vx;
          e.y += e.vy;
          if (e.x < e.r + 12 || e.x > W - e.r - 12) e.vx *= -1;

          let destroyed = false;
          for (let j = s.bullets.length - 1; j >= 0; j--) {
            const b = s.bullets[j];
            if (Math.hypot(b.x - e.x, b.y - e.y) < e.r + 5) {
              s.bullets.splice(j, 1);
              e.hp--;
              spawnBurst(b.x, b.y, '#F59E0B', 4);
              if (e.hp <= 0) {
                destroyed = true;
                const pts = e.kind === 'heavy' ? 40 : e.kind === 'scout' ? 20 : 10;
                s.score += pts;
                setScore(s.score);
                spawnBurst(e.x, e.y, e.kind === 'heavy' ? '#F59E0B' : '#A3E635', 14);
                gameAudio.score(soundRef.current);
                if (Math.random() < 0.14) {
                  s.powerups.push({ x: e.x, y: e.y, vy: 2.2 });
                }
                break;
              }
            }
          }

          if (destroyed) {
            s.enemies.splice(i, 1);
            continue;
          }

          if (s.invuln <= 0 && Math.hypot(e.x - s.px, e.y - s.py) < e.r + 18) {
            s.enemies.splice(i, 1);
            s.lives--;
            s.invuln = 85;
            setLives(s.lives);
            spawnBurst(s.px, s.py, '#EF4444', 20);
            gameAudio.hit(soundRef.current);
            if (s.lives <= 0) {
              s.running = false;
              setLifecycle('GAME_OVER');
              gameAudio.gameOver(soundRef.current);
              setHighScore((prev) => {
                const next = Math.max(prev, s.score);
                try {
                  localStorage.setItem('np_hs_orbital', String(next));
                } catch {}
                return next;
              });
            }
            continue;
          }

          if (e.y > H + 60) {
            s.enemies.splice(i, 1);
          }
        }
      }

      // Draw bullets
      ctx.fillStyle = '#A3E635';
      for (const b of s.bullets) {
        ctx.fillRect(b.x - 2.5, b.y - 10, 5, 18);
      }

      // Draw powerups
      for (const p of s.powerups) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.fillStyle = '#A3E635';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0B0D10';
        ctx.font = 'bold 13px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', 0, 1);
        ctx.restore();
      }

      // Draw enemies
      for (const e of s.enemies) {
        ctx.save();
        ctx.translate(e.x, e.y);
        if (e.kind === 'rock') {
          ctx.fillStyle = '#2A313C';
          ctx.strokeStyle = '#6B7280';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let k = 0; k < 7; k++) {
            const a = (k / 7) * Math.PI * 2;
            const rad = e.r * (k % 2 === 0 ? 1 : 0.78);
            const px = Math.cos(a) * rad;
            const py = Math.sin(a) * rad;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (e.kind === 'scout') {
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.moveTo(0, e.r);
          ctx.lineTo(-e.r * 0.9, -e.r * 0.7);
          ctx.lineTo(0, -e.r * 0.3);
          ctx.lineTo(e.r * 0.9, -e.r * 0.7);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = '#1F2630';
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, e.r);
          ctx.lineTo(-e.r, 0);
          ctx.lineTo(-e.r * 0.65, -e.r * 0.8);
          ctx.lineTo(e.r * 0.65, -e.r * 0.8);
          ctx.lineTo(e.r, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(-10, -4, 20, 8);
        }
        ctx.restore();
      }

      // Draw player ship
      if (s.invuln % 8 < 5 || !s.running) {
        ctx.save();
        ctx.translate(s.px, s.py);
        // Thruster
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.moveTo(-7, 16);
        ctx.lineTo(7, 16);
        ctx.lineTo(0, 30 + Math.random() * 10);
        ctx.closePath();
        ctx.fill();
        // Hull
        ctx.fillStyle = '#F9FAFB';
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.lineTo(22, 16);
        ctx.lineTo(8, 12);
        ctx.lineTo(0, 18);
        ctx.lineTo(-8, 12);
        ctx.lineTo(-22, 16);
        ctx.closePath();
        ctx.fill();
        // Cockpit
        ctx.fillStyle = s.rapidTimer > 0 ? '#A3E635' : '#14181F';
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(6, 4);
        ctx.lineTo(-6, 4);
        ctx.closePath();
        ctx.fill();
        // Wingtips
        ctx.fillStyle = '#A3E635';
        ctx.fillRect(-22, 10, 5, 7);
        ctx.fillRect(17, 10, 5, 7);
        ctx.restore();
      }

      // Update & draw particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life--;
        ctx.globalAlpha = Math.max(0, pt.life / 35);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, pt.s, pt.s);
        if (pt.life <= 0) s.particles.splice(i, 1);
      }
      ctx.globalAlpha = 1;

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
    stateRef.current.pointerX = ((e.clientX - rect.left) / rect.width) * W;
  };

  return (
    <div className="relative w-full h-full bg-[#0B0D10] select-none overflow-hidden">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => (stateRef.current.pointerX = null)}
        onPointerDown={() => (stateRef.current.pointerDown = true)}
        onPointerUp={() => (stateRef.current.pointerDown = false)}
        className="w-full h-full block touch-none"
      />

      {/* Minimal HUD */}
      {lifecycle === 'PLAYING' && (
        <div className="pointer-events-none absolute top-3 inset-x-4 flex items-center justify-between font-mono text-xs sm:text-sm font-semibold tabular-nums">
          <div className="flex items-center gap-4 text-[#F9FAFB]">
            <span>SCORE <span className="text-[#A3E635]">{score}</span></span>
            <span className="text-[#9CA3AF]">WAVE {wave}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[#F59E0B]">HP {'█'.repeat(Math.max(0, lives))}{'░'.repeat(Math.max(0, 3 - lives))}</span>
            <span className="text-[#9CA3AF]">BEST {highScore}</span>
          </div>
        </div>
      )}

      {lifecycle === 'TITLE_MENU' && (
        <div className="absolute inset-0 bg-[#0B0D10]/75 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F9FAFB]">
            Orbital Vanguard
          </h3>
          <p className="text-sm text-[#9CA3AF] max-w-md">
            Move with Arrow keys, WASD, or mouse pointer. Auto-cannon engages enemy waves; collect lime capsules for tri-spread rapid fire.
          </p>
          <button
            onClick={resetAndStart}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            Start Mission
          </button>
        </div>
      )}

      {lifecycle === 'GAME_OVER' && (
        <div className="absolute inset-0 bg-[#0B0D10]/85 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <div className="text-xs font-mono text-[#F59E0B] tracking-wider uppercase">Mission Ended</div>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-[#F9FAFB] tabular-nums">
            Score {score}
          </h3>
          <p className="text-sm text-[#9CA3AF] tabular-nums">
            Wave {wave} reached · High score {highScore}
          </p>
          <button
            onClick={resetAndStart}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}
