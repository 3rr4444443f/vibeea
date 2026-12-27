import { useState } from 'react';
import { X, Smartphone, Zap } from 'lucide-react';

interface TipModalProps {
  creatorName: string;
  onClose: () => void;
  onSendTip: (amount: number, message: string, phone: string) => void;
}

const PRESET_AMOUNTS = [20, 50, 100, 250, 500, 1000];

export function TipModal({ creatorName, onClose, onSendTip }: TipModalProps) {
  const [amount, setAmount] = useState(50);
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setStatus('sending');
    setTimeout(() => {
      onSendTip(amount, message.trim() || 'Big vibes!', phone.trim());
      setStatus('sent');
      setTimeout(onClose, 1200);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-950 border border-emerald-500/40 rounded-2xl p-5 shadow-[0_0_40px_rgba(16,185,129,0.15)]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-black text-white">Tip {creatorName}</h3>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
              Select Amount (KES)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PRESET_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(val)}
                  className={`py-2 rounded-lg text-sm font-bold border transition ${
                    amount === val
                      ? 'bg-emerald-500 text-black border-emerald-400'
                      : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600'
                  }`}
                >
                  KES {val}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              M-Pesa Phone Number
            </label>
            <div className="flex items-center bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 focus-within:border-emerald-500">
              <Smartphone className="w-4 h-4 text-emerald-400 mr-2" />
              <input
                type="tel"
                required
                placeholder="0712 345 678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="bg-transparent w-full text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Alert Message (shows on stream)
            </label>
            <input
              type="text"
              maxLength={80}
              placeholder="Big up from Nairobi!"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={status !== 'idle'}
            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-black font-black text-sm transition"
          >
            {status === 'idle' && `Send KES ${amount} via M-Pesa STK Push`}
            {status === 'sending' && 'Waiting for M-Pesa PIN...'}
            {status === 'sent' && 'Tip Sent! Alert Live'}
          </button>
        </form>
      </div>
    </div>
  );
}
