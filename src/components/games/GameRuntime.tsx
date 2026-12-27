import { GameItem } from '../../types';
import { isSafeHttpUrl } from '../../utils/security';
import { OrbitalVanguardGame } from './OrbitalVanguardGame';
import { ApexDriftGame } from './ApexDriftGame';
import { VoltSerpentGame } from './VoltSerpentGame';
import { AmberBreakerGame } from './AmberBreakerGame';
import { SkylineHopperGame } from './SkylineHopperGame';
import { TactixGridGame } from './TactixGridGame';
import { MinefieldOpsGame } from './MinefieldOpsGame';
import { CoreVector3DGame } from './CoreVector3DGame';
import { ArenaPongGame } from './ArenaPongGame';
import { Core2048Game } from './Core2048Game';
import { MemoryFlipGame } from './MemoryFlipGame';
import { TargetBlitzGame } from './TargetBlitzGame';

interface GameRuntimeProps {
  game: GameItem;
  restartKey: number;
  soundEnabled: boolean;
}

export function GameRuntime({ game, restartKey, soundEnabled }: GameRuntimeProps) {
  if (game.sourceType === 'builtin' && game.builtInId) {
    switch (game.builtInId) {
      case 'orbital-vanguard':
        return <OrbitalVanguardGame restartKey={restartKey} soundEnabled={soundEnabled} />;
      case 'apex-drift':
        return <ApexDriftGame restartKey={restartKey} soundEnabled={soundEnabled} />;
      case 'volt-serpent':
        return <VoltSerpentGame restartKey={restartKey} soundEnabled={soundEnabled} />;
      case 'amber-breaker':
        return <AmberBreakerGame restartKey={restartKey} soundEnabled={soundEnabled} />;
      case 'skyline-hopper':
        return <SkylineHopperGame restartKey={restartKey} soundEnabled={soundEnabled} />;
      case 'tactix-grid':
        return <TactixGridGame restartKey={restartKey} soundEnabled={soundEnabled} />;
      case 'minefield-ops':
        return <MinefieldOpsGame restartKey={restartKey} soundEnabled={soundEnabled} />;
      case 'core-vector-3d':
        return <CoreVector3DGame restartKey={restartKey} soundEnabled={soundEnabled} />;
      case 'arena-pong':
        return <ArenaPongGame restartKey={restartKey} soundEnabled={soundEnabled} />;
      case 'core-2048':
        return <Core2048Game restartKey={restartKey} soundEnabled={soundEnabled} />;
      case 'memory-flip':
        return <MemoryFlipGame restartKey={restartKey} soundEnabled={soundEnabled} />;
      case 'target-blitz':
        return <TargetBlitzGame restartKey={restartKey} soundEnabled={soundEnabled} />;
    }
  }

  // Raw single-file HTML/JS game code runs in an opaque-origin sandboxed iframe
  // (intentionally omits allow-same-origin so pasted scripts cannot access parent DOM/storage)
  if (game.sourceType === 'html-code' && game.htmlCode) {
    return (
      <iframe
        key={`html-${game.id}-${restartKey}`}
        title={game.title}
        srcDoc={game.htmlCode}
        sandbox="allow-scripts allow-pointer-lock"
        referrerPolicy="no-referrer"
        className="w-full h-full border-0 bg-[#0B0D10]"
      />
    );
  }

  // External HTML5 embed URL validated strictly to http/https
  if (game.sourceType === 'embed-url' && game.embedUrl && isSafeHttpUrl(game.embedUrl)) {
    return (
      <iframe
        key={`embed-${game.id}-${restartKey}`}
        title={game.title}
        src={game.embedUrl}
        sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms"
        referrerPolicy="no-referrer"
        allow="fullscreen; gamepad"
        className="w-full h-full border-0 bg-[#0B0D10]"
      />
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#0B0D10] text-center p-6">
      <p className="text-base font-semibold text-[#F9FAFB]">Unable to launch game</p>
      <p className="text-sm text-[#9CA3AF] mt-1">
        The game source URL is invalid or missing. Edit the listing in the Developer Dashboard.
      </p>
    </div>
  );
}
