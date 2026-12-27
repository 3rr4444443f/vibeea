import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Watch } from './pages/Watch';
import { Clips } from './pages/Clips';
import { ObsOverlay } from './pages/ObsOverlay';

export function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-black text-zinc-100 font-sans">
        <Routes>
          <Route path="/overlay/:channelId" element={<ObsOverlay />} />
          <Route
            path="*"
            element={
              <>
                <Navbar />
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/clips" element={<Clips />} />
                  <Route path="/dashboard" element={<div className="p-8 text-zinc-400">Creator Stream Key & Payouts — Milestone 8</div>} />
                  <Route path="/:slug" element={<Watch />} />
                </Routes>
              </>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
