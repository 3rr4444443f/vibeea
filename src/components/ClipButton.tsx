import { useState } from 'react';
import { Scissors, Check } from 'lucide-react';

export function ClipButton({ onClip }: { onClip?: () => void }) {
  const [clipped, setClipped] = useState(false);

  const handleClip = () => {
    setClipped(true);
    onClip?.();
    setTimeout(() => setClipped(false), 2500);
  };

  return (
    <button
      onClick={handleClip}
      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
        clipped
          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
          : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:border-emerald-500 hover:text-emerald-300'
      }`}
    >
      {clipped ? <Check className="w-4 h-4" /> : <Scissors className="w-4 h-4" />}
      <span>{clipped ? 'Clipped last 30s (9:16 ready)' : 'Clip Last 30s'}</span>
    </button>
  );
}
