import { useEffect, useState } from 'react';
import { Anchor, Bolt, Compass, Crown, Flame, Shield, Star, Zap } from 'lucide-react';
import { gameAudio } from '../../utils/audio';

interface BuiltInGameProps {
  restartKey: number;
  soundEnabled: boolean;
}

const ICONS = [
  { id: 'bolt', Icon: Bolt, color: 'text-[#A3E635]' },
  { id: 'flame', Icon: Flame, color: 'text-[#F59E0B]' },
  { id: 'shield', Icon: Shield, color: 'text-[#14B8A6]' },
  { id: 'star', Icon: Star, color: 'text-[#FACC15]' },
  { id: 'crown', Icon: Crown, color: 'text-[#FB923C]' },
  { id: 'compass', Icon: Compass, color: 'text-[#38BDF8]' },
  { id: 'anchor', Icon: Anchor, color: 'text-[#F9FAFB]' },
  { id: 'zap', Icon: Zap, color: 'text-[#EF4444]' },
];

interface CardItem {
  uid: number;
  pairId: string;
  flipped: boolean;
  matched: boolean;
}

function buildDeck(): CardItem[] {
  const raw = [...ICONS, ...ICONS]
    .sort(() => Math.random() - 0.5)
    .map((item, idx) => ({ uid: idx, pairId: item.id, flipped: false, matched: false }));
  return raw;
}

export function MemoryFlipGame({ restartKey, soundEnabled }: BuiltInGameProps) {
  const [deck, setDeck] = useState<CardItem[]>(buildDeck);
  const [picked, setPicked] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const won = deck.every((c) => c.matched);

  const reset = () => {
    setDeck(buildDeck());
    setPicked([]);
    setMoves(0);
    setLocked(false);
    gameAudio.click(soundEnabled);
  };

  useEffect(() => {
    if (restartKey > 0) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey]);

  const handleFlip = (idx: number) => {
    if (locked || deck[idx].flipped || deck[idx].matched) return;
    const nextDeck = deck.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextPicked = [...picked, idx];
    setDeck(nextDeck);
    setPicked(nextPicked);
    gameAudio.click(soundEnabled);

    if (nextPicked.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextPicked;
      if (nextDeck[a].pairId === nextDeck[b].pairId) {
        const matchedDeck = nextDeck.map((c, i) =>
          i === a || i === b ? { ...c, matched: true } : c
        );
        setDeck(matchedDeck);
        setPicked([]);
        if (matchedDeck.every((c) => c.matched)) gameAudio.win(soundEnabled);
        else gameAudio.score(soundEnabled);
      } else {
        setLocked(true);
        setTimeout(() => {
          setDeck((curr) =>
            curr.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c))
          );
          setPicked([]);
          setLocked(false);
        }, 620);
      }
    }
  };

  return (
    <div className="w-full h-full bg-[#0B0D10] flex flex-col items-center justify-center p-4 sm:p-6 select-none">
      <div className="w-full max-w-[360px] flex items-center justify-between mb-3">
        <span className="font-mono text-xs sm:text-sm text-[#F9FAFB] tabular-nums">
          MOVES <span className="text-[#A3E635] font-bold">{moves}</span>
        </span>
        <button
          onClick={reset}
          className="px-3 py-1 rounded-lg text-xs font-semibold bg-[#14181F] border border-[#232933] text-[#F9FAFB] hover:border-[#A3E635] cursor-pointer"
        >
          Shuffle
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:gap-2.5 w-full max-w-[360px] aspect-square relative">
        {deck.map((card, i) => {
          const def = ICONS.find((ic) => ic.id === card.pairId)!;
          const IconComp = def.Icon;
          const show = card.flipped || card.matched;
          return (
            <button
              key={card.uid}
              onClick={() => handleFlip(i)}
              aria-label={show ? def.id : 'Hidden card'}
              className={`rounded-xl border flex items-center justify-center transition-all duration-150 cursor-pointer ${
                card.matched
                  ? 'bg-[#A3E635]/15 border-[#A3E635]/70'
                  : show
                  ? 'bg-[#1C2330] border-[#F59E0B]'
                  : 'bg-[#14181F] border-[#232933] hover:border-[#3A4454]'
              }`}
            >
              {show ? (
                <IconComp className={`w-7 h-7 sm:w-8 sm:h-8 ${def.color}`} />
              ) : (
                <div className="w-3 h-3 rounded-sm rotate-45 bg-[#262E3A]" />
              )}
            </button>
          );
        })}

        {won && (
          <div className="absolute inset-0 rounded-xl bg-[#0B0D10]/85 flex flex-col items-center justify-center gap-3 p-4 text-center">
            <h3 className="text-2xl font-extrabold text-[#A3E635]">Cleared!</h3>
            <p className="text-sm text-[#D1D5DB] tabular-nums">Finished in {moves} moves</p>
            <button
              onClick={reset}
              className="px-6 py-2.5 rounded-lg bg-[#A3E635] text-[#0B0D10] text-sm font-bold cursor-pointer"
            >
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
