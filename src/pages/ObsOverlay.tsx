import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface TipAlert {
  id: string;
  amountUsd: number;
  currency: string;
  body: string;
}

export function ObsOverlay() {
  const [alert, setAlert] = useState<TipAlert | null>(null);

  useEffect(() => {
    let timer: number | undefined;

    const channel = supabase
      .channel('vibeea-tip-alerts')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'wallet_transactions',
        },
        (payload: { new?: Record<string, unknown> }) => {
          const row = payload.new;
          if (!row || row.tx_type === 'platform_fee' || row.status !== 'completed') return;

          const amountUsd = Number(row.amount_usd ?? row.amount ?? 0);
          const currency = String(row.currency ?? 'USD');
          const meta = (row.metadata ?? {}) as Record<string, unknown>;
          const body = String(meta.message ?? meta.narrative ?? 'Thanks for supporting the stream!');

          setAlert({
            id: String(row.id ?? crypto.randomUUID()),
            amountUsd,
            currency,
            body,
          });

          window.clearTimeout(timer);
          timer = window.setTimeout(() => setAlert(null), 6000);
        }
      )
      .subscribe();

    return () => {
      window.clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, []);

  if (!alert) return null;

  return (
    <div className="w-screen h-screen bg-transparent flex items-center justify-center p-6">
      <div className="px-7 py-5 rounded-2xl bg-zinc-950/95 border-2 border-emerald-400 shadow-[0_0_50px_rgba(16,185,129,0.55)] text-center">
        <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-emerald-400">
          <Zap className="w-4 h-4" /> M-Pesa Tip Alert
        </div>
        <div className="text-2xl font-black text-white mt-1">
          +${alert.amountUsd.toFixed(2)} USD ({alert.currency})
        </div>
        <div className="text-sm text-emerald-200 mt-1">"{alert.body}"</div>
      </div>
    </div>
  );
}
