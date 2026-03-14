import React, { useState, useEffect } from 'react';
import { SaveData } from '../types';
import { ShieldAlert, Copy, Check, Trash2, RefreshCw } from 'lucide-react';

export const AntiCrash: React.FC = () => {
  const [latestGame, setLatestGame] = useState<SaveData | null>(null);
  const [copied, setCopied] = useState(false);

  const loadFromStorage = () => {
    const data = localStorage.getItem('kpdmm_latest_game');
    if (data) {
      try {
        setLatestGame(JSON.parse(data));
      } catch (e) {
        console.error('Failed to parse anti-crash data', e);
      }
    } else {
      setLatestGame(null);
    }
  };

  useEffect(() => {
    loadFromStorage();
    // Listen for storage changes (in case of multiple tabs, though unlikely here)
    window.addEventListener('storage', loadFromStorage);
    return () => window.removeEventListener('storage', loadFromStorage);
  }, []);

  const handleCopy = () => {
    if (latestGame) {
      navigator.clipboard.writeText(JSON.stringify(latestGame, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear the Anti-Crash cache? This cannot be undone.')) {
      localStorage.removeItem('kpdmm_latest_game');
      setLatestGame(null);
    }
  };

  // Helper to get session info from either format
  const getSessionInfo = () => {
    if (!latestGame) return null;
    const isOgFormat = !!(latestGame as any).session;
    
    if (isOgFormat) {
      const og = latestGame as any;
      return {
        status: og.session.status || 'playing',
        playerCount: Object.keys(og.players).length,
        currentPlayer: og.session.turn,
        timestamp: og.timestamp
      };
    } else {
      const sd = latestGame as any;
      return {
        status: sd.status,
        playerCount: sd.players.length,
        currentPlayer: sd.players[sd.currentPlayerIndex]?.name || 'N/A',
        timestamp: sd.timestamp
      };
    }
  };

  const info = getSessionInfo();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white border-2 border-black p-8 shadow-xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-red-600 text-white flex items-center justify-center rounded-sm">
            <ShieldAlert size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-serif italic">Anti-Crash Infrastructure</h2>
            <p className="text-sm opacity-60">Automatic state recovery for "Play Game" sessions.</p>
          </div>
        </div>

        <div className="p-6 border border-black/10 bg-slate-50 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-bold uppercase tracking-widest text-xs">Latest Game Cache</h3>
            <div className="flex gap-2">
              <button 
                onClick={loadFromStorage}
                className="p-2 hover:bg-black/5 rounded-sm transition-colors"
                title="Refresh Cache"
              >
                <RefreshCw size={16} />
              </button>
              {latestGame && (
                <button 
                  onClick={handleClear}
                  className="p-2 hover:bg-red-50 text-red-600 rounded-sm transition-colors"
                  title="Clear Cache"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>

          {latestGame && info ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-3 border border-black/5 rounded-sm">
                  <p className="text-[10px] opacity-40 uppercase font-bold">Status</p>
                  <p className="text-xs font-bold uppercase">{info.status}</p>
                </div>
                <div className="bg-white p-3 border border-black/5 rounded-sm">
                  <p className="text-[10px] opacity-40 uppercase font-bold">Players</p>
                  <p className="text-xs font-bold">{info.playerCount}</p>
                </div>
                <div className="bg-white p-3 border border-black/5 rounded-sm">
                  <p className="text-[10px] opacity-40 uppercase font-bold">Current Player</p>
                  <p className="text-xs font-bold">{info.currentPlayer}</p>
                </div>
                <div className="bg-white p-3 border border-black/5 rounded-sm">
                  <p className="text-[10px] opacity-40 uppercase font-bold">Last Saved</p>
                  <p className="text-xs font-bold">{new Date(info.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>

              <div className="relative">
                <div className="absolute top-4 right-4 flex gap-2">
                  <button 
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-3 py-1.5 bg-black text-white text-[10px] font-bold uppercase tracking-widest hover:bg-black/80 transition-colors"
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                    {copied ? 'Copied!' : 'Copy JSON'}
                  </button>
                </div>
                <pre className="bg-slate-900 text-emerald-400 p-6 rounded-sm text-[10px] font-mono overflow-auto max-h-[400px] border-4 border-black shadow-inner">
                  {JSON.stringify(latestGame, null, 2)}
                </pre>
              </div>

              <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 text-xs italic">
                Tip: You can copy this JSON and use the "Load Game" option in the "Play Game" tab to restore this session if the app crashes.
              </div>
            </div>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-center opacity-40">
              <RefreshCw size={48} className="mb-4 animate-spin-slow" />
              <p className="text-sm font-bold uppercase tracking-widest">No active game cache found</p>
              <p className="text-xs mt-2">Start a "Play Game" session to enable auto-save.</p>
            </div>
          ) }
        </div>
      </div>
    </div>
  );
};
