import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Scissors, Trophy, Share2, Flame, Zap } from 'lucide-react';

interface ClipItem {
  id: string;
  title: string;
  creator: string;
  clipper: string;
  channelSlug: string;
  views: number;
  bountyKes: number;
  thumbnail: string;
}

const MOCK_CLIPS: ClipItem[] = [
  {
    id: 'c1',
    title: '90th Min Trivela Golazo in Nairobi Derby',
    creator: 'KevPlaysKE',
    clipper: 'NairobiClips',
    channelSlug: 'nairobi-fc',
    views: 14200,
    bountyKes: 1500,
    thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'c2',
    title: 'Arbantone Drop That Had Chat Losing It',
    creator: 'DJ_Rift',
    clipper: 'ShengCut',
    channelSlug: 'westlands-decks',
    views: 9850,
    bountyKes: 1000,
    thumbnail: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'c3',
    title: 'VAR Meltdown + Instant KES 500 Tip',
    creator: 'BabaChama',
    clipper: 'VibeHunter',
    channelSlug: 'epl-watchalong',
    views: 22400,
    bountyKes: 2500,
    thumbnail: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=600&q=80',
  },
];

const LEADERBOARD = [
  { rank: 1, handle: 'VibeHunter', earnedKes: 18400, clips: 42 },
  { rank: 2, handle: 'NairobiClips', earnedKes: 12900, clips: 31 },
  { rank: 3, handle: 'ShengCut', earnedKes: 8750, clips: 19 },
];

export function Clips() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const shareClip = (id: string) => {
    const url = `${window.location.origin}/clips?c=${id}&ref=clipper_demo`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
      <section className="lg:col-span-8 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400">
              <Flame className="w-3.5 h-3.5" /> 9:16 Clipper Economy
            </span>
            <h1 className="text-2xl font-black text-white mt-1">Trending Clips & Bounties</h1>
          </div>
          <span className="text-xs text-zinc-400 flex items-center gap-1">
            <Scissors className="w-4 h-4 text-emerald-400" /> Auto-watermarked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {MOCK_CLIPS.map((clip) => (
            <article
              key={clip.id}
              className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[9/14] bg-zinc-900">
                  <img
                    src={clip.thumbnail}
                    alt={clip.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-black bg-emerald-500 text-black rounded">
                    9:16
                  </span>
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 text-[11px] font-bold bg-black/80 text-emerald-300 rounded flex items-center gap-1">
                    <Zap className="w-3 h-3" /> KES {clip.bountyKes}
                  </span>
                </div>
                <div className="p-3">
                  <h2 className="text-sm font-bold text-white line-clamp-2">{clip.title}</h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    by <span className="text-emerald-400 font-semibold">{clip.clipper}</span> •{' '}
                    <Link to={`/${clip.channelSlug}`} className="hover:underline">
                      {clip.creator}
                    </Link>
                  </p>
                </div>
              </div>

              <div className="px-3 pb-3 flex items-center justify-between text-xs text-zinc-400">
                <span>{clip.views.toLocaleString()} views</span>
                <button
                  onClick={() => shareClip(clip.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-emerald-500 text-zinc-200 font-bold"
                >
                  <Share2 className="w-3 h-3" />
                  {copiedId === clip.id ? 'Copied' : 'Ref Link'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <aside className="lg:col-span-4 bg-zinc-950 border border-zinc-800 rounded-2xl p-5 h-fit">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-black text-white">Top Clippers (EA)</h2>
        </div>

        <div className="space-y-3">
          {LEADERBOARD.map((row) => (
            <div
              key={row.handle}
              className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/80 border border-zinc-800"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black flex items-center justify-center">
                  #{row.rank}
                </span>
                <div>
                  <div className="text-sm font-bold text-white">{row.handle}</div>
                  <div className="text-[11px] text-zinc-500">{row.clips} approved clips</div>
                </div>
              </div>
              <div className="text-sm font-black text-emerald-400">
                KES {row.earnedKes.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </main>
  );
}
