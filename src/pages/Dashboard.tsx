import { useEffect, useState } from 'react';
import { Copy, Check, Radio, Tv, Wallet, ShieldCheck } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

type PayoutMethod = 'intasend' | 'paypal';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export function Dashboard() {
  const [channelId] = useState('demo-channel');
  const [streamKey, setStreamKey] = useState('live_vibeea_98f4a21c7b3e');
  const [isLive, setIsLive] = useState(false);
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>('intasend');
  const [destination, setDestination] = useState('254712345678');
  const [withdrawUsd, setWithdrawUsd] = useState('50');
  const [copiedField, setCopiedField] = useState<'key' | 'url' | null>(null);
  const [payoutNotice, setPayoutNotice] = useState<string | null>(null);
  const [availableUsd, setAvailableUsd] = useState<number>(0);
  const [pendingUsd, setPendingUsd] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);

  const overlayUrl = `${window.location.origin}/overlay/${channelId}`;

  const loadWallet = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('wallet_balance_usd, pending_payout_usd, preferred_payout_method, payout_destination')
      .eq('id', user.id)
      .single();

    if (data) {
      setAvailableUsd(Number(data.wallet_balance_usd ?? 0));
      setPendingUsd(Number(data.pending_payout_usd ?? 0));
      if (data.preferred_payout_method === 'paypal' || data.preferred_payout_method === 'intasend') {
        setPayoutMethod(data.preferred_payout_method);
      }
      if (data.payout_destination) {
        setDestination(data.payout_destination);
      }
    }
  };

  useEffect(() => {
    loadWallet();
  }, []);

  const copyValue = (value: string, field: 'key' | 'url') => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const regenerateKey = () => {
    const rand = Array.from(crypto.getRandomValues(new Uint8Array(8)))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    setStreamKey(`live_vibeea_${rand}`);
  };

  const handleMethodChange = (method: PayoutMethod) => {
    setPayoutMethod(method);
    setDestination(method === 'intasend' ? '254712345678' : 'creator@example.com');
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(withdrawUsd);
    if (!amount || amount < 10 || amount > availableUsd || submitting) return;

    setSubmitting(true);
    setPayoutNotice(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        setPayoutNotice('Sign in first to request a withdrawal.');
        return;
      }

      const { data, error } = await supabase.functions.invoke('request-payout', {
        body: {
          amountUsd: amount,
          method: payoutMethod,
          destination,
          currency: 'USD',
        },
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) {
        setPayoutNotice(error.message || 'Withdrawal request failed.');
        return;
      }

      const statusLabel = data?.status === 'pending_review' ? 'queued for manual PayPal review' : 'processing via IntaSend';
      setPayoutNotice(`$${amount.toFixed(2)} USD ${statusLabel} to ${destination}.`);
      await loadWallet();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            VibeEA Creator Studio
          </span>
          <h1 className="text-2xl font-black text-white mt-1">Stream Keys, OBS &amp; USD Payouts</h1>
        </div>

        <button
          onClick={() => setIsLive((prev) => !prev)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border transition ${
            isLive
              ? 'bg-red-600/20 border-red-500 text-red-300'
              : 'bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-emerald-500'
          }`}
        >
          <Radio className="w-4 h-4" />
          {isLive ? 'Status: Live' : 'Status: Offline'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-white font-bold">
            <Tv className="w-5 h-5 text-emerald-400" />
            <h2>OBS / RTMP Broadcast Setup</h2>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-zinc-400 mb-1">Stream Key</label>
            <div className="flex gap-2">
              <input
                readOnly
                type="password"
                value={streamKey}
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 font-mono"
              />
              <button
                type="button"
                onClick={() => copyValue(streamKey, 'key')}
                className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-emerald-500 text-xs font-bold flex items-center gap-1"
              >
                {copiedField === 'key' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copiedField === 'key' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <button type="button" onClick={regenerateKey} className="mt-2 text-xs text-emerald-400 hover:underline">
              Rotate stream key
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-zinc-400 mb-1">
              OBS Browser Source Alert URL
            </label>
            <div className="flex gap-2">
              <input
                readOnly
                value={overlayUrl}
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-emerald-300 font-mono"
              />
              <button
                type="button"
                onClick={() => copyValue(overlayUrl, 'url')}
                className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-emerald-500 text-xs font-bold flex items-center gap-1"
              >
                {copiedField === 'url' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copiedField === 'url' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </section>

        <section className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white font-bold">
              <Wallet className="w-5 h-5 text-emerald-400" />
              <h2>Withdraw Balance (USD)</h2>
            </div>
            <div className="text-right">
              <span className="block text-xs font-black text-emerald-400">
                Available: ${availableUsd.toFixed(2)}
              </span>
              {pendingUsd > 0 && (
                <span className="block text-[11px] text-zinc-400">
                  Pending: ${pendingUsd.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          <form onSubmit={handleWithdraw} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleMethodChange('intasend')}
                className={`py-2 rounded-lg text-xs font-bold border transition ${
                  payoutMethod === 'intasend'
                    ? 'bg-emerald-500 text-black border-emerald-400'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                }`}
              >
                IntaSend
              </button>
              <button
                type="button"
                onClick={() => handleMethodChange('paypal')}
                className={`py-2 rounded-lg text-xs font-bold border transition ${
                  payoutMethod === 'paypal'
                    ? 'bg-emerald-500 text-black border-emerald-400'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                }`}
              >
                PayPal
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-zinc-400 mb-1">
                {payoutMethod === 'intasend' ? 'Mobile / Account Ref (e.g. 2547...)' : 'PayPal Email'}
              </label>
              <input
                type={payoutMethod === 'paypal' ? 'email' : 'text'}
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-zinc-400 mb-1">
                Amount (USD, min $10)
              </label>
              <input
                type="number"
                min={10}
                max={Math.max(10, availableUsd)}
                step="0.01"
                required
                value={withdrawUsd}
                onChange={(e) => setWithdrawUsd(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || availableUsd < 10}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-black text-sm transition"
            >
              {submitting
                ? 'Processing...'
                : `Withdraw $${Number(withdrawUsd || 0).toFixed(2)} via ${payoutMethod === 'intasend' ? 'IntaSend' : 'PayPal'}`}
            </button>
          </form>

          {payoutNotice && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{payoutNotice}</span>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
