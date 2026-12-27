import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Eye, Zap, Heart } from 'lucide-react';
import { VideoPlayer } from '../components/VideoPlayer';
import { LiveChat } from '../components/LiveChat';
import { TipModal } from '../components/TipModal';
import { ClipButton } from '../components/ClipButton';

export function Watch() {
  const { slug } = useParams<{ slug: string }>();
  const [showTip, setShowTip] = useState(false);
  const [followed, setFollowed] = useState(false);
  const [lastTipAlert, setLastTipAlert] = useState<string | null>(null);

  const creatorName = slug ? slug.replace(/-/g, ' ').toUpperCase() : 'CREATOR';

  const handleSendTip = (amount: number, message: string) => {
    setLastTipAlert(`KES ${amount} Tip: "${message}"`);
    setTimeout(() => setLastTipAlert(null), 5000);
  };

  return (
    <main className="max-w-[1600px] mx-auto px-4 py-4">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-emerald-400 mb-3"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Live Channels
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          <div className="relative">
            <VideoPlayer
              playbackUrl="https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"
              isLive={true}
            />
            {lastTipAlert && (
              <div className="absolute top-14 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-xl bg-emerald-500 text-black font-black text-sm shadow-[0_0_30px_rgba(16,185,129,0.7)] animate-bounce">
                {lastTipAlert}
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-lg font-black text-white">
                {creatorName} — Live on VibeEA
              </h1>
              <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                <span className="flex items-center gap-1 text-emerald-400 font-bold">
                  <Eye className="w-3.5 h-3.5" /> 342 watching
                </span>
                <span>•</span>
                <span>Clip Bounty Active</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setFollowed((f) => !f)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                  followed
                    ? 'bg-zinc-800 border-zinc-600 text-white'
                    : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:border-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${followed ? 'fill-emerald-400 text-emerald-400' : ''}`} />
                {followed ? 'Following' : 'Follow'}
              </button>

              <ClipButton />

              <button
                onClick={() => setShowTip(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs transition shadow-[0_0_15px_rgba(16,185,129,0.35)]"
              >
                <Zap className="w-4 h-4" />
                Tip M-Pesa
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 xl:col-span-3 h-[560px]">
          <LiveChat channelId={slug || 'demo-channel'} />
        </div>
      </div>

      {showTip && (
        <TipModal
          creatorName={creatorName}
          onClose={() => setShowTip(false)}
          onSendTip={handleSendTip}
        />
      )}
    </main>
  );
}
