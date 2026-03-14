import React from 'react';
import { motion } from 'motion/react';
import { BOARD_DATA } from '../data/monopolyData';
import { Player } from '../types';
import { Landmark, Building2, Train, Zap, DollarSign, UserCheck } from 'lucide-react';

interface BankProps {
  players: Player[];
  bankCash: number;
}

export const Bank = ({ players, bankCash }: BankProps) => {
  const allProperties = BOARD_DATA.filter(s => s.type === 'PROPERTY' || s.type === 'RAILWAY' || s.type === 'UTILITY');
  
  const getOwner = (propId: string) => {
    return players.find(p => p.properties.includes(propId));
  };

  return (
    <div className="w-full max-w-4xl bg-white border-4 border-black p-8 shadow-2xl rounded-sm">
      <div className="flex items-center justify-between mb-8 border-b-4 border-black pb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-black text-white flex items-center justify-center rounded-sm">
            <Landmark size={40} />
          </div>
          <div>
            <h2 className="text-4xl font-serif italic font-black uppercase tracking-tighter">Banking Machine</h2>
            <p className="text-xs uppercase tracking-[0.3em] font-bold opacity-40">Tamil Nadu State Bank</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase font-bold opacity-40 mb-1">Total Reserve</p>
          <p className="text-4xl font-mono font-bold tracking-tighter">₹{bankCash.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Real Estate Ledger */}
        <div>
          <h3 className="flex items-center gap-2 font-serif italic text-xl mb-4 border-b border-black/10 pb-2">
            <Building2 size={20} />
            Property Ledger
          </h3>
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {allProperties.map(prop => {
              const owner = getOwner(prop.id);
              return (
                <div key={prop.id} className={`flex items-center gap-3 p-2 border rounded-sm transition-all ${owner ? 'bg-black/5 border-black/20' : 'border-black/5 hover:border-black/20'}`}>
                  <div className="w-3 h-8 rounded-sm" style={{ backgroundColor: prop.color || '#000' }} />
                  <div className="flex-1">
                    <p className="text-xs font-bold leading-none">{prop.name}</p>
                    <p className="text-[9px] opacity-50 uppercase mt-1">{prop.type}</p>
                  </div>
                  <div className="text-right">
                    {owner ? (
                      <div className="flex items-center gap-2 justify-end">
                        <span className="text-[9px] font-bold uppercase tracking-widest opacity-40">Owned by</span>
                        <div 
                          className="w-6 h-6 rounded-full border border-black flex items-center justify-center text-[10px]"
                          style={{ backgroundColor: owner.token.color }}
                          title={owner.name}
                        >
                          {owner.token.icon}
                        </div>
                      </div>
                    ) : (
                      <p className="text-[10px] font-mono font-bold text-emerald-600">₹{prop.price}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Player Summaries */}
        <div className="space-y-6">
          <h3 className="flex items-center gap-2 font-serif italic text-xl mb-4 border-b border-black/10 pb-2">
            <UserCheck size={20} />
            Account Holders
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {players.map(player => (
              <div key={player.id} className="border-2 border-black p-4 rounded-sm flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-full border-2 border-black flex items-center justify-center text-2xl shadow-md"
                    style={{ backgroundColor: player.token.color }}
                  >
                    {player.token.icon}
                  </div>
                  <div>
                    <p className="font-serif italic font-bold text-lg leading-none">{player.name}</p>
                    <p className="text-xs font-mono font-bold mt-1">₹{player.money.toLocaleString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[9px] uppercase font-bold opacity-40">Assets</p>
                  <p className="text-lg font-bold">{player.properties.length}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-6 bg-slate-50 border border-black/10 rounded-sm">
            <h4 className="text-[10px] uppercase font-bold tracking-widest mb-4 opacity-40">Bank Statistics</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-[9px] uppercase font-bold opacity-40">Sold Properties</p>
                <p className="text-xl font-bold">{players.reduce((acc, p) => acc + p.properties.length, 0)} / {allProperties.length}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[9px] uppercase font-bold opacity-40">Circulating Cash</p>
                <p className="text-xl font-bold">₹{players.reduce((acc, p) => acc + p.money, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
