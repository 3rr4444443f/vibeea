import { Link } from 'react-router-dom';
import { Eye, Flame } from 'lucide-react';

const MOCK_STREAMS = [
  {
    slug: 'nairobi-fc',
    title: 'FC25 Weekend League — Nairobi Grinders Only!',
    creator: 'KevPlaysKE',
    category: 'Gaming',
    language: 'Sheng / EN',
    viewers: 342,
    thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
  },
  {
    slug: 'westlands-decks',
    title: 'Midnight Amapiano & Arbantone Live Mix',
    creator: 'DJ_Rift',
    category: 'DJ Sets',
    language: 'SW / EN',
    viewers: 618,
    thumbnail: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
  },
  {
    slug: 'epl-watchalong',
    title: 'Man Utd Watchalong + M-Pesa Bounties Active',
    creator: 'BabaChama',
    category: 'Watchalong',
    language: 'Sheng',
    viewers: 894,
    thumbnail: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=800&q=80',
  },
  {
    slug: 'kampala-dev',
    title: 'Building Live AI Apps from Scratch (Q&A)',
    creator: 'TendoCodes',
    category: 'Tech',
    language: 'EN / UG',
    viewers: 127,
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
  },
];

export function Home() {
  return (
    <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
      <section className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-950 to-emerald-950/40 border border-zinc-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-2">
            <Flame className="w-3.5 h-3.5" /> East Africa Live Now
          </span>
          <h1 className="text-2xl md:text-3xl font-black text-white">
            Stream, Clip & Tip Instantly via M-Pesa.
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Built for KE, UG, TZ & RW creators. 85% tip split. Data Saver built in.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm rounded-xl transition shrink-0"
        >
          Start Streaming
        </Link>
      </section>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-white">Live Channels</h2>
        <span className="text-xs text-zinc-500 uppercase tracking-wider">Sorted by EA Vibe Score</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {MOCK_STREAMS.map((stream) => (
          <Link
            key={stream.slug}
            to={`/${stream.slug}`}
            className="group bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden hover:border-emerald-500/60 transition"
          >
            <div className="relative aspect-video bg-zinc-900 overflow-hidden">
              <img
                src={stream.thumbnail}
                alt={stream.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-black uppercase bg-red-600 text-white rounded">
                Live
              </span>
              <span className="absolute bottom-2 left-2 px-2 py-0.5 text-[11px] font-semibold bg-black/75 text-zinc-200 rounded flex items-center gap-1">
                <Eye className="w-3 h-3 text-emerald-400" /> {stream.viewers}
              </span>
            </div>

            <div className="p-3">
              <h3 className="text-sm font-bold text-white line-clamp-1 group-hover:text-emerald-400 transition">
                {stream.title}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">{stream.creator}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-zinc-900 border border-zinc-800 text-zinc-300 rounded">
                  {stream.category}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-zinc-900 border border-zinc-800 text-emerald-400 rounded">
                  {stream.language}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
