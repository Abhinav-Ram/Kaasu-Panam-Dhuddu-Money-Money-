import React from 'react';
import { Player, PropertyState } from '../types';
import { BOARD_DATA } from '../data/monopolyData';
import { Trophy, Wallet, Building2, Landmark, X, Trash2 } from 'lucide-react';

interface RankingDashboardProps {
  players: Player[];
  propertyStates: Record<string, PropertyState>;
  onClose: () => void;
  onConfirmBankruptcy?: (playerId: string) => void;
}

export const RankingDashboard: React.FC<RankingDashboardProps> = ({ players, propertyStates, onClose, onConfirmBankruptcy }) => {
  const calculateNetWorth = (player: Player) => {
    let cash = player.money;
    let propertyValue = 0;
    let buildingValue = 0;

    player.properties.forEach(pid => {
      const prop = BOARD_DATA.find(s => s.id === pid);
      const state = propertyStates[pid];
      if (prop && state) {
        if (state.isMortgaged) {
          propertyValue += prop.mortgage || 0;
        } else {
          propertyValue += prop.price || 0;
          buildingValue += state.buildings * (prop.housePrice || 0);
        }
      }
    });

    return {
      cash,
      propertyValue,
      buildingValue,
      total: cash + propertyValue + buildingValue
    };
  };

  const getMedal = (rank: number) => {
    if (rank === 0) return '🥇 GOLD';
    if (rank === 1) return '🥈 SILVER';
    if (rank === 2) return '🥉 BRONZE';
    return `#${rank + 1}`;
  };

  const rankings = players
    .map(p => ({
      player: p,
      stats: calculateNetWorth(p)
    }))
    .sort((a, b) => {
      if (a.player.isBankrupt && b.player.isBankrupt) {
        return (a.player.rank || 99) - (b.player.rank || 99);
      }
      if (a.player.isBankrupt) return 1;
      if (b.player.isBankrupt) return -1;
      return b.stats.total - a.stats.total;
    });

  return (
    <div className="w-full max-w-2xl bg-white border-4 border-black p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
      <div className="flex justify-between items-center mb-8 border-b-4 border-black pb-4">
        <div className="flex items-center gap-3">
          <Trophy size={32} className="text-yellow-500" />
          <h2 className="text-3xl font-serif italic font-black">Current Ranking</h2>
        </div>
        <button 
          onClick={onClose} 
          className="p-2 hover:bg-black/5 rounded-full transition-colors"
        >
          <X size={24} />
        </button>
      </div>

      <div className="space-y-4">
        {rankings.map((item, index) => (
          <div 
            key={item.player.id}
            className={`flex items-center gap-4 p-6 border-2 rounded-3xl transition-all ${
              item.player.isBankrupt ? 'bg-slate-100 border-black/5 opacity-60 grayscale' :
              index === 0 ? 'bg-yellow-50 border-yellow-400 scale-105 shadow-lg' : 'bg-slate-50 border-black/10'
            }`}
          >
            <div className="text-[10px] font-black w-16 text-center leading-tight">
              {item.player.isBankrupt && item.player.rank ? getMedal(item.player.rank - 1) : getMedal(index)}
            </div>
            
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border-2 border-black/10 shadow-sm"
              style={{ backgroundColor: item.player.token.color }}
            >
              {item.player.token.icon}
            </div>

            <div className="flex-1 relative">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg">{item.player.name}</h3>
                {item.player.status && item.player.status !== 'ACTIVE' && (
                  <span className={`text-[8px] text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-widest ${
                    item.player.status === 'BANKRUPT' ? 'bg-red-500' :
                    item.player.status === 'DECLARED' ? 'bg-orange-500 animate-pulse' :
                    item.player.status === 'GOLD' ? 'bg-yellow-500' :
                    item.player.status === 'SILVER' ? 'bg-slate-400' :
                    item.player.status === 'BRONZE' ? 'bg-amber-600' : 'bg-slate-500'
                  }`}>
                    {item.player.status}
                  </span>
                )}
              </div>
              {item.player.status === 'DECLARED' && onConfirmBankruptcy && (
                <button
                  onClick={() => onConfirmBankruptcy(item.player.id)}
                  className="absolute -top-2 -right-2 w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-700 transition-transform hover:scale-110 z-10"
                  title="Confirm Bankruptcy"
                >
                  <Trash2 size={16} />
                </button>
              )}
              <div className="flex gap-4 mt-1">
                <div className="flex items-center gap-1 text-[10px] uppercase font-bold opacity-40">
                  <Wallet size={10} />
                  ₹{Math.max(0, item.stats.cash)}
                </div>
                <div className="flex items-center gap-1 text-[10px] uppercase font-bold opacity-40">
                  <Landmark size={10} />
                  ₹{Math.max(0, item.stats.propertyValue)}
                </div>
                <div className="flex items-center gap-1 text-[10px] uppercase font-bold opacity-40">
                  <Building2 size={10} />
                  ₹{Math.max(0, item.stats.buildingValue)}
                </div>
              </div>
            </div>

            <div className="text-right">
              <p className="text-[10px] font-bold uppercase opacity-40">Net Worth</p>
              <p className="text-2xl font-mono font-bold text-emerald-600">₹{Math.max(0, item.stats.total)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-blue-50 border-2 border-blue-100 rounded-2xl">
        <p className="text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-2">Formula</p>
        <p className="text-xs text-blue-900 leading-relaxed">
          Net Worth = Cash + Property Value (Printed Price or Mortgage) + Building Value (Cost per BHK/Villa)
        </p>
      </div>
    </div>
  );
};
