import { useEffect, useRef, useState } from 'react';
import { gameAudio } from '../../utils/audio';
import { GameLifecycleState } from '../../types';

interface BuiltInGameProps {
  restartKey: number;
  soundEnabled: boolean;
}

const W = 960;
const H = 540;
const PADDLE_H = 104;
const WIN_SCORE = 7;

export function ArenaPongGame({ restartKey, soundEnabled }: BuiltInGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const [lifecycle, setLifecycle] = useState<GameLifecycleState>('TITLE_MENU');
  const [scores, setScores] = useState({ p1: 0, p2: 0 });
  const [winner, setWinner] = useState<string | null>(null);

  const sRef = useRef({
    running: false,
    p1y: H / 2,
    p2y: H / 2,
    bx: W / 2,
    by: H / 2,
    bvx: 6.8,
    bvy: 3.4,
    p1: 0,
    p2: 0,
    keys: new Set<string>(),
  });

  const resetBall = (dir: number) => {
    const s = sRef.current;
    s.bx = W / 2;
    s.by = H / 2;
    s.bvx = dir * 6.8;
    s.bvy = (Math.random() - 0.5) * 6.2;
  };

  const startGame = (selectedMode?: 'ai' | 'local') => {
    if (selectedMode) setMode(selectedMode);
    sRef.current = {
      running: true,
      p1y: H / 2,
      p2y: H / 2,
      bx: W / 2,
      by: H / 2,
      bvx: Math.random() > 0.5 ? 6.8 : -6.8,
      bvy: (Math.random() - 0.5) * 5.2,
      p1: 0,
      p2: 0,
      keys: sRef.current.keys,
    };
    setScores({ p1: 0, p2: 0 });
    setWinner(null);
    setLifecycle('PLAYING');
    gameAudio.click(soundRef.current);
  };

  useEffect(() => {
    if (restartKey > 0) startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'w', 's'].includes(e.key.toLowerCase()) && sRef.current.running) {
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

    let raf = 0;
    const tick = () => {
      const s = sRef.current;
      ctx.fillStyle = '#0D1117';
      ctx.fillRect(0, 0, W, H);

      // Court lines
      ctx.strokeStyle = '#232933';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 12]);
      ctx.beginPath();
      ctx.moveTo(W / 2, 20);
      ctx.lineTo(W / 2, H - 20);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 68, 0, Math.PI * 2);
      ctx.stroke();

      // Big subtle score backdrop
      ctx.fillStyle = '#1E2530';
      ctx.font = '800 84px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(s.p1).padStart(2, '0'), W * 0.34, 110);
      ctx.fillText(String(s.p2).padStart(2, '0'), W * 0.66, 110);

      if (s.running) {
        const pSpd = 8.4;
        if (s.keys.has('w')) s.p1y -= pSpd;
        if (s.keys.has('s')) s.p1y += pSpd;
        if (modeRef.current === 'local') {
          if (s.keys.has('arrowup')) s.p2y -= pSpd;
          if (s.keys.has('arrowdown')) s.p2y += pSpd;
        } else {
          // Allow arrows for P1 when vs AI too
          if (s.keys.has('arrowup')) s.p1y -= pSpd;
          if (s.keys.has('arrowdown')) s.p1y += pSpd;
          // Smart AI tracking with capped speed
          const delta = s.by - s.p2y;
          s.p2y += Math.sign(delta) * Math.min(Math.abs(delta), 5.9);
        }

        s.p1y = Math.max(PADDLE_H / 2 + 16, Math.min(H - PADDLE_H / 2 - 16, s.p1y));
        s.p2y = Math.max(PADDLE_H / 2 + 16, Math.min(H - PADDLE_H / 2 - 16, s.p2y));

        s.bx += s.bvx;
        s.by += s.bvy;

        if (s.by < 14 || s.by > H - 14) {
          s.bvy *= -1;
          s.by = Math.max(14, Math.min(H - 14, s.by));
          gameAudio.bounce(soundRef.current);
        }

        // Left paddle collision
        if (s.bvx < 0 && s.bx - 11 <= 54 && s.bx >= 30 && Math.abs(s.by - s.p1y) <= PADDLE_H / 2 + 8) {
          const hit = (s.by - s.p1y) / (PADDLE_H / 2);
          s.bvx = Math.min(13, Math.abs(s.bvx) * 1.06);
          s.bvy = hit * 7.8;
          s.bx = 55;
          gameAudio.bounce(soundRef.current);
        }

        // Right paddle collision
        if (s.bvx > 0 && s.bx + 11 >= W - 54 && s.bx <= W - 30 && Math.abs(s.by - s.p2y) <= PADDLE_H / 2 + 8) {
          const hit = (s.by - s.p2y) / (PADDLE_H / 2);
          s.bvx = -Math.min(13, Math.abs(s.bvx) * 1.06);
          s.bvy = hit * 7.8;
          s.bx = W - 55;
          gameAudio.bounce(soundRef.current);
        }

        // Score
        if (s.bx < 0) {
          s.p2++;
          setScores({ p1: s.p1, p2: s.p2 });
          gameAudio.score(soundRef.current);
          if (s.p2 >= WIN_SCORE) {
            s.running = false;
            setWinner(modeRef.current === 'ai' ? 'Bot Wins' : 'Player 2 Wins');
            setLifecycle('GAME_OVER');
            gameAudio.gameOver(soundRef.current);
          } else {
            resetBall(1);
          }
        } else if (s.bx > W) {
          s.p1++;
          setScores({ p1: s.p1, p2: s.p2 });
          gameAudio.score(soundRef.current);
          if (s.p1 >= WIN_SCORE) {
            s.running = false;
            setWinner(modeRef.current === 'ai' ? 'You Win' : 'Player 1 Wins');
            setLifecycle('GAME_OVER');
            gameAudio.win(soundRef.current);
          } else {
            resetBall(-1);
          }
        }
      }

      // Draw paddles
      ctx.fillStyle = '#A3E635';
      ctx.beginPath();
      ctx.roundRect(38, s.p1y - PADDLE_H / 2, 16, PADDLE_H, 8);
      ctx.fill();

      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.roundRect(W - 54, s.p2y - PADDLE_H / 2, 16, PADDLE_H, 8);
      ctx.fill();

      // Draw ball
      ctx.fillStyle = '#F9FAFB';
      ctx.beginPath();
      ctx.arc(s.bx, s.by, 11, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!sRef.current.running || modeRef.current !== 'ai') return;
    const rect = e.currentTarget.getBoundingClientRect();
    sRef.current.p1y = ((e.clientY - rect.top) / rect.height) * H;
  };

  return (
    <div className="relative w-full h-full bg-[#0B0D10] select-none overflow-hidden">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onPointerMove={handlePointerMove}
        className="w-full h-full block touch-none"
      />
      {lifecycle === 'TITLE_MENU' && (
        <div className="absolute inset-0 bg-[#0B0D10]/78 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <h3 className="text-2xl sm:text-4xl font-extrabold text-[#F9FAFB]">Arena Pong</h3>
          <p className="text-sm text-[#9CA3AF] max-w-md">
            First to 7 points. Solo mode uses W/S, Arrows, or mouse. Local 2P uses W/S vs Up/Down arrows.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => startGame('ai')}
              className="px-6 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
            >
              Play vs Bot
            </button>
            <button
              onClick={() => startGame('local')}
              className="px-6 py-3 rounded-lg bg-[#14181F] text-[#F9FAFB] border border-[#232933] font-bold text-sm hover:border-[#F59E0B] transition-colors cursor-pointer whitespace-nowrap"
            >
              Local 2 Players
            </button>
          </div>
        </div>
      )}
      {lifecycle === 'GAME_OVER' && (
        <div className="absolute inset-0 bg-[#0B0D10]/85 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <div className="text-xs font-mono text-[#F59E0B] uppercase tracking-wider">Match Complete</div>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-[#F9FAFB]">{winner}</h3>
          <p className="text-sm text-[#9CA3AF] font-mono tabular-nums">{scores.p1} — {scores.p2}</p>
          <button
            onClick={() => startGame(mode)}
            className="mt-2 px-7 py-3 rounded-lg bg-[#A3E635] text-[#0B0D10] font-bold text-sm hover:bg-[#BEF264] transition-colors cursor-pointer whitespace-nowrap"
          >
            Rematch
          </button>
        </div>
      )}
    </div>
  );
}
