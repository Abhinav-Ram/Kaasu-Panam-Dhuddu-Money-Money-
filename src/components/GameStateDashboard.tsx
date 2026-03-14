import React, { useState } from 'react';
import { Player, PropertyState, GameNotification } from '../types';
import { BOARD_DATA, Card as CardData } from '../data/monopolyData';
import { User, Wallet, MapPin, ShieldAlert, Building2, Landmark, Clock, Code, Layout } from 'lucide-react';
import { convertToExportData } from '../utils/saveUtils';

interface GameStateDashboardProps {
  players: Player[];
  currentPlayerIndex: number;
  hasRolled: boolean;
  doublesCount: number;
  bankCash: number;
  propertyStates: Record<string, PropertyState>;
  notifications: Record<string, GameNotification[]>;
  chanceDeck: CardData[];
  communityChestDeck: CardData[];
  waitingForDraw: 'CHANCE' | 'COMMUNITY_CHEST' | null;
  onClose: () => void;
}

export const GameStateDashboard: React.FC<GameStateDashboardProps> = ({ 
  players, 
  currentPlayerIndex, 
  hasRolled,
  doublesCount,
  bankCash, 
  propertyStates, 
  notifications,
  chanceDeck,
  communityChestDeck,
  waitingForDraw,
  onClose 
}) => {
  const [viewMode, setViewMode] = useState<'visual' | 'json'>('visual');

  const generateExportJson = () => {
    const saveData = {
      players,
      status: 'playing' as const,
      currentPlayerIndex,
      hasRolled,
      doublesCount,
      bankCash,
      propertyStates,
      notifications,
      chanceDeck,
      communityChestDeck,
      waitingForDraw,
      timestamp: Date.now()
    };
    const exportData = convertToExportData(saveData);
    return JSON.stringify(exportData, null, 2);
  };

  return (
    <div className="w-full max-w-5xl bg-white border-4 border-black p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
      <div className="flex justify-between items-center mb-8 border-b-4 border-black pb-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <Landmark size={32} />
            <h2 className="text-3xl font-serif italic font-black">Game State</h2>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl border border-black/10">
            <button 
              onClick={() => setViewMode('visual')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${viewMode === 'visual' ? 'bg-black text-white shadow-md' : 'hover:bg-black/5'}`}
            >
              <Layout size={14} />
              Visual
            </button>
            <button 
              onClick={() => setViewMode('json')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${viewMode === 'json' ? 'bg-black text-white shadow-md' : 'hover:bg-black/5'}`}
            >
              <Code size={14} />
              JSON Export
            </button>
          </div>
        </div>
        <button 
          onClick={onClose} 
          className="px-6 py-2 bg-black text-white font-bold uppercase tracking-widest hover:scale-105 active:scale-95 transition-all"
        >
          Close
        </button>
      </div>

      {viewMode === 'json' ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs font-bold uppercase tracking-widest opacity-40">Copy this JSON to save your progress</p>
            <button 
              onClick={() => {
                navigator.clipboard.writeText(generateExportJson());
                alert("JSON copied to clipboard!");
              }}
              className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 border border-black hover:bg-black hover:text-white transition-all"
            >
              Copy JSON
            </button>
          </div>
          <pre className="bg-slate-900 text-emerald-400 p-6 rounded-3xl font-mono text-sm overflow-x-auto border-4 border-black shadow-inner max-h-[50vh] scrollbar-thin scrollbar-thumb-emerald-900">
            {generateExportJson()}
          </pre>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Game Summary & Bank */}
          <div className="space-y-6">
          <section className="bg-slate-50 p-6 rounded-3xl border-2 border-black/5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest opacity-40 flex items-center gap-2">
              <Clock size={14} />
              Session Info
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Current Turn:</span>
                <span className="font-bold px-3 py-1 bg-black text-white rounded-full text-xs">
                  {players[currentPlayerIndex]?.name}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Bank Cash:</span>
                <span className="font-mono font-bold text-emerald-600">₹{bankCash}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Active Players:</span>
                <span className="font-bold">{players.filter(p => !p.isBankrupt).length}</span>
              </div>
            </div>
          </section>

          <section className="bg-indigo-50 p-6 rounded-3xl border-2 border-indigo-100 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-400 flex items-center gap-2">
              <ShieldAlert size={14} />
              Jail Status
            </h3>
            <div className="space-y-2">
              {players.filter(p => p.isJailed).length === 0 ? (
                <p className="text-xs italic opacity-40">No one is currently in jail.</p>
              ) : (
                players.filter(p => p.isJailed).map(p => (
                  <div key={p.id} className="flex justify-between items-center text-xs">
                    <span className="font-bold">{p.name}</span>
                    <span className="opacity-60">{p.jailTurns} turns served</span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Middle/Right Columns: Player Details */}
        <div className="lg:col-span-2 space-y-8">
          <h3 className="text-xl font-serif italic font-bold flex items-center gap-2">
            <User size={24} />
            Player Assets & Positions
          </h3>

          <div className="grid grid-cols-1 gap-6">
            {players.map((player, idx) => (
              <div 
                key={player.id} 
                className={`border-2 p-6 rounded-3xl space-y-4 relative transition-all ${
                  player.isBankrupt ? 'border-red-200 bg-red-50/30 grayscale opacity-60' :
                  idx === currentPlayerIndex ? 'border-black bg-white shadow-lg' : 'border-black/10 bg-slate-50 opacity-80'
                }`}
              >
                {idx === currentPlayerIndex && !player.isBankrupt && (
                  <div className="absolute -top-3 left-6 bg-black text-white px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest animate-bounce">
                    Current Turn
                  </div>
                )}
                {player.status && player.status !== 'ACTIVE' && (
                  <div className={`absolute -top-3 right-6 text-white px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest ${
                    player.status === 'BANKRUPT' ? 'bg-red-600' :
                    player.status === 'DECLARED' ? 'bg-orange-500 animate-pulse' :
                    player.status === 'GOLD' ? 'bg-yellow-500' :
                    player.status === 'SILVER' ? 'bg-slate-400' :
                    player.status === 'BRONZE' ? 'bg-amber-600' : 'bg-slate-500'
                  }`}>
                    {player.status} {player.rank ? `(Rank #${player.rank})` : ''}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl border-2 border-black/10 shadow-sm"
                      style={{ backgroundColor: player.token.color }}
                    >
                      {player.token.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg leading-none">{player.name}</h4>
                      <p className="text-[10px] uppercase tracking-widest opacity-40">
                        {BOARD_DATA[player.position].name} (Square {player.position})
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-6">
                    <div className="text-right">
                      <p className="text-[8px] font-bold uppercase opacity-40">Balance</p>
                      <p className="text-xl font-mono font-bold text-emerald-600">₹{Math.max(0, player.money)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] font-bold uppercase opacity-40">Bail Cards</p>
                      <p className="text-xl font-bold">{player.getOutOfJailFreeCards.length}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 flex items-center gap-1">
                    <Building2 size={10} />
                    Properties ({player.properties.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {player.properties.length === 0 ? (
                      <span className="text-[10px] italic opacity-40">No properties owned.</span>
                    ) : (
                      player.properties.map(pid => {
                        const prop = BOARD_DATA.find(s => s.id === pid);
                        const state = propertyStates[pid];
                        if (!prop) return null;
                        return (
                          <div 
                            key={pid} 
                            className={`px-3 py-2 rounded-xl border flex flex-col gap-1 min-w-[100px] ${
                              state?.isMortgaged ? 'bg-red-50 border-red-200 opacity-60' : 'bg-white border-black/10'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: prop.color || '#ccc' }} />
                              <span className="text-[10px] font-bold truncate max-w-[80px]">{prop.name}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-[8px] opacity-40 uppercase">
                                {state?.isMortgaged ? 'Mortgaged' : `${state?.buildings || 0} BHK`}
                              </span>
                              {state && state.buildings > 0 && (
                                <div className="flex gap-0.5">
                                  {Array.from({ length: state.buildings }).map((_, i) => (
                                    <div key={i} className={`w-1 h-1 rounded-full ${state.buildings === 5 ? 'bg-red-500' : 'bg-emerald-500'}`} />
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      )}
    </div>
  );
};
