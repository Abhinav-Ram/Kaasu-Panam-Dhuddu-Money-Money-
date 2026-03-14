import React, { useState } from 'react';
import { Player, SaveData } from '../types';
import { ShieldCheck, ArrowRight } from 'lucide-react';

interface PinResetFormProps {
  saveData: SaveData;
  onComplete: (updatedData: SaveData) => void;
  onCancel: () => void;
}

export const PinResetForm: React.FC<PinResetFormProps> = ({ saveData, onComplete, onCancel }) => {
  const [updatedPlayers, setUpdatedPlayers] = useState<Player[]>(
    saveData.players.map(p => ({ ...p, pin: p.isBankrupt ? p.pin : '9999' }))
  );

  const handlePinChange = (index: number, newPin: string) => {
    const next = [...updatedPlayers];
    next[index] = { ...next[index], pin: newPin.replace(/\D/g, '') };
    setUpdatedPlayers(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasInvalidPin = updatedPlayers.some(p => !p.isBankrupt && p.pin.length !== 4);
    if (hasInvalidPin) {
      alert("Each active player must have a 4-digit PIN!");
      return;
    }
    onComplete({ ...saveData, players: updatedPlayers });
  };

  return (
    <div className="w-full max-w-md bg-white border-4 border-black p-8 shadow-2xl">
      <div className="flex items-center gap-3 mb-6 border-b-2 border-black pb-4">
        <ShieldCheck size={24} />
        <h2 className="text-2xl font-serif italic font-black">Security Check</h2>
      </div>
      
      <p className="text-xs opacity-60 mb-8 leading-relaxed">
        Game loaded successfully! For security, please re-enter or set a new 4-digit PIN for each active player to continue.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
          {updatedPlayers.map((player, idx) => (
            !player.isBankrupt && (
              <div key={player.id} className="flex items-center justify-between p-4 bg-slate-50 border border-black/10 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-sm border border-black/10"
                    style={{ backgroundColor: player.token.color }}
                  >
                    {player.token.icon}
                  </div>
                  <span className="font-bold text-sm">{player.name}</span>
                </div>
                <input 
                  type="password"
                  maxLength={4}
                  value={player.pin}
                  onChange={(e) => handlePinChange(idx, e.target.value)}
                  className="w-20 p-2 border-2 border-black rounded-lg text-center font-mono tracking-widest focus:ring-0"
                  placeholder="PIN"
                  required
                />
              </div>
            )
          ))}
        </div>

        <div className="flex gap-3 pt-4">
          <button 
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 border-2 border-black font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-black/5 transition-all"
          >
            Cancel
          </button>
          <button 
            type="submit"
            className="flex-1 py-3 bg-black text-white font-bold uppercase tracking-widest text-xs rounded-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            Start Game
            <ArrowRight size={14} />
          </button>
        </div>
      </form>
    </div>
  );
};
