import { Link } from 'react-router-dom';
import { Radio, Scissors, Wallet, Search, LayoutDashboard } from 'lucide-react';

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 h-16 bg-zinc-950/90 backdrop-blur border-b border-zinc-800/80 px-4 md:px-6 flex items-center justify-between gap-4">
      <Link to="/" className="flex items-center gap-2 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.5)]">
          <Radio className="w-5 h-5 text-black" />
        </div>
        <span className="text-xl font-black tracking-tight text-white">
          Vibe<span className="text-emerald-400">EA</span>
        </span>
      </Link>

      <div className="hidden md:flex flex-1 max-w-md items-center bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 focus-within:border-emerald-500 transition">
        <Search className="w-4 h-4 text-zinc-500 mr-2" />
        <input
          type="text"
          placeholder="Search creators, FC25, DJ sets, watchalongs..."
          className="bg-transparent w-full text-sm text-white placeholder-zinc-500 focus:outline-none"
        />
      </div>

      <nav className="flex items-center gap-3">
        <Link
          to="/clips"
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-zinc-300 hover:text-emerald-400 transition"
        >
          <Scissors className="w-4 h-4" />
          <span className="hidden sm:inline">Clips</span>
        </Link>

        <Link
          to="/dashboard"
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-zinc-300 hover:text-emerald-400 transition"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span className="hidden sm:inline">Go Live</span>
        </Link>

        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/20 text-sm font-bold transition">
          <Wallet className="w-4 h-4" />
          <span>KES 0</span>
        </button>
      </nav>
    </header>
  );
}
