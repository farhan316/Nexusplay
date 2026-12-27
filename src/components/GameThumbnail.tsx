import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';
import { isSafeThumbnailUrl } from '../utils/security';

interface GameThumbnailProps {
  src: string;
  alt: string;
  className?: string;
}

function SvgPresetArt({ preset, title }: { preset: string; title: string }) {
  if (preset === 'minefield') {
    return (
      <svg viewBox="0 0 640 360" className="w-full h-full object-cover" aria-label={title}>
        <defs>
          <radialGradient id="mf-glow" cx="50%" cy="48%" r="55%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0B0D10" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="#10141A" />
        <rect width="640" height="360" fill="url(#mf-glow)" />
        {/* Tactical tile grid */}
        {Array.from({ length: 8 }).map((_, row) =>
          Array.from({ length: 14 }).map((__, col) => {
            const x = 66 + col * 37;
            const y = 32 + row * 37;
            const revealed = (row >= 2 && row <= 5 && col >= 4 && col <= 9);
            const isFlag = (row === 2 && col === 6) || (row === 4 && col === 8) || (row === 5 && col === 5);
            const isMine = row === 3 && col === 7;
            const num =
              row === 3 && col === 6 ? '2' :
              row === 3 && col === 8 ? '1' :
              row === 4 && col === 7 ? '3' :
              row === 2 && col === 7 ? '1' :
              row === 4 && col === 6 ? '2' : '';
            return (
              <g key={`${row}-${col}`}>
                <rect
                  x={x}
                  y={y}
                  width="32"
                  height="32"
                  rx="5"
                  fill={isMine ? '#7F1D1D' : revealed ? '#0F1318' : '#1B222C'}
                  stroke={isMine ? '#EF4444' : revealed ? '#232933' : '#2C3542'}
                  strokeWidth="1.5"
                />
                {isFlag && (
                  <g transform={`translate(${x + 9}, ${y + 7})`}>
                    <rect x="2" y="2" width="2.5" height="16" fill="#F9FAFB" rx="1" />
                    <path d="M4.5 2 L15 6.5 L4.5 11 Z" fill="#F59E0B" />
                  </g>
                )}
                {isMine && (
                  <g transform={`translate(${x + 16}, ${y + 16})`}>
                    <circle r="7" fill="#EF4444" />
                    <line x1="-10" y1="0" x2="10" y2="0" stroke="#FCA5A5" strokeWidth="2" />
                    <line x1="0" y1="-10" x2="0" y2="10" stroke="#FCA5A5" strokeWidth="2" />
                    <circle cx="-2.5" cy="-2.5" r="2" fill="#FEF2F2" />
                  </g>
                )}
                {num && (
                  <text
                    x={x + 16}
                    y={y + 22}
                    textAnchor="middle"
                    fill={num === '1' ? '#A3E635' : num === '2' ? '#F59E0B' : '#EF4444'}
                    fontSize="16"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {num}
                  </text>
                )}
              </g>
            );
          })
        )}
        <rect x="0" y="0" width="640" height="360" fill="none" stroke="#232933" strokeWidth="2" />
      </svg>
    );
  }

  if (preset === 'vector3d') {
    return (
      <svg viewBox="0 0 640 360" className="w-full h-full object-cover" aria-label={title}>
        <defs>
          <radialGradient id="v3d-bg" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#1E2B14" />
            <stop offset="55%" stopColor="#0E1217" />
            <stop offset="100%" stopColor="#0B0D10" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#v3d-bg)" />
        {/* Perspective tunnel rectangles */}
        {[1, 0.78, 0.6, 0.45, 0.33, 0.23, 0.15, 0.09].map((scale, i) => {
          const w = 620 * scale;
          const h = 340 * scale;
          const x = (640 - w) / 2;
          const y = (360 - h) / 2;
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={w}
              height={h}
              fill="none"
              stroke={i % 2 === 0 ? '#A3E635' : '#2C3644'}
              strokeOpacity={Math.max(0.2, 0.9 - i * 0.08)}
              strokeWidth={i < 2 ? 2.5 : 1.5}
              rx={4 * scale}
            />
          );
        })}
        {/* Corner vanishing rays */}
        <g stroke="#374151" strokeWidth="1.2" strokeOpacity="0.65">
          <line x1="0" y1="0" x2="292" y2="165" />
          <line x1="640" y1="0" x2="348" y2="165" />
          <line x1="0" y1="360" x2="292" y2="195" />
          <line x1="640" y1="360" x2="348" y2="195" />
        </g>
        {/* Amber hazard bar in perspective */}
        <rect x="200" y="218" width="240" height="22" rx="4" fill="#F59E0B" fillOpacity="0.92" />
        <rect x="200" y="218" width="240" height="22" rx="4" fill="none" stroke="#FEF3C7" strokeWidth="1.5" strokeOpacity="0.7" />
        {/* Floating lime target diamond */}
        <g transform="translate(320 145)">
          <polygon points="0,-32 32,0 0,32 -32,0" fill="#A3E635" fillOpacity="0.18" stroke="#A3E635" strokeWidth="3" />
          <circle r="6" fill="#F9FAFB" />
          <line x1="-44" y1="0" x2="-16" y2="0" stroke="#A3E635" strokeWidth="2" />
          <line x1="16" y1="0" x2="44" y2="0" stroke="#A3E635" strokeWidth="2" />
          <line x1="0" y1="-44" x2="0" y2="-16" stroke="#A3E635" strokeWidth="2" />
          <line x1="0" y1="16" x2="0" y2="44" stroke="#A3E635" strokeWidth="2" />
        </g>
      </svg>
    );
  }

  if (preset === 'pong') {
    return (
      <svg viewBox="0 0 640 360" className="w-full h-full object-cover" aria-label={title}>
        <rect width="640" height="360" fill="#0D1117" />
        {/* Center line */}
        <line x1="320" y1="24" x2="320" y2="336" stroke="#232933" strokeWidth="4" strokeDasharray="14 12" />
        <circle cx="320" cy="180" r="68" fill="none" stroke="#1F2733" strokeWidth="3" />
        {/* Score ghosts */}
        <text x="235" y="96" fill="#2A3340" fontSize="64" fontWeight="800" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
          05
        </text>
        <text x="405" y="96" fill="#2A3340" fontSize="64" fontWeight="800" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
          04
        </text>
        {/* Left lime paddle */}
        <rect x="44" y="108" width="16" height="104" rx="8" fill="#A3E635" />
        <rect x="40" y="104" width="24" height="112" rx="12" fill="none" stroke="#A3E635" strokeOpacity="0.25" strokeWidth="4" />
        {/* Right amber paddle */}
        <rect x="580" y="160" width="16" height="104" rx="8" fill="#F59E0B" />
        <rect x="576" y="156" width="24" height="112" rx="12" fill="none" stroke="#F59E0B" strokeOpacity="0.25" strokeWidth="4" />
        {/* Motion trail & ball */}
        <line x1="170" y1="226" x2="388" y2="152" stroke="#F9FAFB" strokeOpacity="0.2" strokeWidth="14" strokeLinecap="round" />
        <circle cx="388" cy="152" r="11" fill="#F9FAFB" />
        <circle cx="388" cy="152" r="20" fill="none" stroke="#A3E635" strokeOpacity="0.45" strokeWidth="2.5" />
      </svg>
    );
  }

  if (preset === 'core2048') {
    const tiles = [
      { v: '2048', x: 140, y: 40, bg: '#FACC15', fg: '#0B0D10' },
      { v: '128', x: 300, y: 40, bg: '#F59E0B', fg: '#0B0D10' },
      { v: '64', x: 140, y: 185, bg: '#A3E635', fg: '#0B0D10' },
      { v: '256', x: 300, y: 185, bg: '#EA580C', fg: '#F9FAFB' },
    ];
    return (
      <svg viewBox="0 0 600 360" className="w-full h-full object-cover" aria-label={title}>
        <rect width="600" height="360" fill="#10141A" />
        <rect x="118" y="18" width="364" height="324" rx="28" fill="#181E27" stroke="#2B3442" strokeWidth="3" />
        {tiles.map((t) => (
          <g key={t.v}>
            <rect x={t.x} y={t.y} width="145" height="132" rx="20" fill={t.bg} />
            <text
              x={t.x + 72.5}
              y={t.y + 82}
              textAnchor="middle"
              fill={t.fg}
              fontSize="44"
              fontWeight="800"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {t.v}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  if (preset === 'memoryflip') {
    return (
      <svg viewBox="0 0 600 360" className="w-full h-full object-cover" aria-label={title}>
        <rect width="600" height="360" fill="#0F141A" />
        <g transform="translate(150 56) rotate(-10)">
          <rect width="140" height="190" rx="20" fill="#1C2330" stroke="#374151" strokeWidth="4" />
          <polygon points="70,65 98,95 70,125 42,95" fill="#F59E0B" />
        </g>
        <g transform="translate(275 88) rotate(8)">
          <rect width="148" height="200" rx="20" fill="#182214" stroke="#A3E635" strokeWidth="5" />
          <polygon points="74,48 56,108 78,108 66,154 98,92 74,92" fill="#A3E635" />
        </g>
      </svg>
    );
  }

  if (preset === 'targetblitz') {
    return (
      <svg viewBox="0 0 600 360" className="w-full h-full object-cover" aria-label={title}>
        <rect width="600" height="360" fill="#0E1217" />
        <g stroke="#1E2530" strokeWidth="2">
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={`tv${i}`} x1={i * 55} y1="0" x2={i * 55} y2="360" />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`th${i}`} x1="0" y1={i * 55} x2="600" y2={i * 55} />
          ))}
        </g>
        <circle cx="300" cy="180" r="118" fill="#A3E635" />
        <circle cx="300" cy="180" r="82" fill="#0B0D10" />
        <circle cx="300" cy="180" r="52" fill="#F59E0B" />
        <circle cx="300" cy="180" r="22" fill="#F9FAFB" />
        <g stroke="#F9FAFB" strokeWidth="5" strokeLinecap="round">
          <line x1="150" y1="180" x2="210" y2="180" />
          <line x1="390" y1="180" x2="450" y2="180" />
          <line x1="300" y1="30" x2="300" y2="90" />
          <line x1="300" y1="270" x2="300" y2="330" />
        </g>
      </svg>
    );
  }

  // Generic crisp fallback preset for developer uploads
  return (
    <svg viewBox="0 0 640 360" className="w-full h-full object-cover" aria-label={title}>
      <rect width="640" height="360" fill="#12161D" />
      <g stroke="#232933" strokeWidth="1">
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 60} y1="0" x2={i * 60} y2="360" />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 50} x2="640" y2={i * 50} />
        ))}
      </g>
      <circle cx="320" cy="180" r="88" fill="#A3E635" fillOpacity="0.08" stroke="#A3E635" strokeWidth="2" />
      <polygon points="300,145 362,180 300,215" fill="#A3E635" />
    </svg>
  );
}

export function GameThumbnail({ src, alt, className = '' }: GameThumbnailProps) {
  const [failed, setFailed] = useState(false);

  if (src.startsWith('svg-preset:')) {
    const preset = src.replace('svg-preset:', '');
    return (
      <div className={`w-full h-full bg-[#10141A] ${className}`}>
        <SvgPresetArt preset={preset} title={alt} />
      </div>
    );
  }

  if (failed || !isSafeThumbnailUrl(src)) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#181E27] via-[#12161D] to-[#0B0D10] text-[#9CA3AF] ${className}`}
      >
        <Gamepad2 className="w-8 h-8 text-[#A3E635]" strokeWidth={1.75} />
        <span className="text-xs font-medium px-4 text-center truncate max-w-full text-[#F9FAFB]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
      loading="lazy"
    />
  );
}
