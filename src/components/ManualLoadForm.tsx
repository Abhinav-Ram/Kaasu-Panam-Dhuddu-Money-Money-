import React, { useState } from 'react';
import { Player, GameStatus, PropertyState, SaveData } from '../types';
import { BOARD_DATA, CHANCE_CARDS, COMMUNITY_CHEST_CARDS } from '../data/monopolyData';
import { TOKENS } from './Tokens';
import { User, Wallet, MapPin, ShieldAlert, Building2, Save, FileCode } from 'lucide-react';
import { convertExportToSaveData } from '../utils/saveUtils';

interface ManualLoadFormProps {
  onLoad: (data: SaveData) => void;
  onCancel: () => void;
}

export const ManualLoadForm: React.FC<ManualLoadFormProps> = ({ onLoad, onCancel }) => {
  const [playerCount, setPlayerCount] = useState(2);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [bankCash, setBankCash] = useState(20580);
  const [players, setPlayers] = useState<Player[]>(
    Array.from({ length: 5 }).map((_, i) => ({
      id: `p${i + 1}`,
      name: `Player ${i + 1}`,
      pin: '1234',
      token: TOKENS[i % TOKENS.length],
      position: 0,
      money: 1500,
      properties: [],
      getOutOfJailFreeCards: [],
      isJailed: false,
      jailTurns: 0,
    }))
  );

  const [propertyBuildings, setPropertyBuildings] = useState<Record<string, number>>({});
  const [propertyMortgaged, setPropertyMortgaged] = useState<Record<string, boolean>>({});
  const [jsonInput, setJsonInput] = useState('');
  const [showJsonInput, setShowJsonInput] = useState(false);

  const handleJsonImport = () => {
    try {
      const rawData = JSON.parse(jsonInput);
      const data = convertExportToSaveData(rawData);

      setBankCash(data.bankCash);
      setPlayerCount(data.players.length);
      setCurrentPlayerIndex(data.currentPlayerIndex);

      // Extract property states
      const buildings: Record<string, number> = {};
      const mortgaged: Record<string, boolean> = {};
      
      Object.keys(data.propertyStates).forEach(id => {
        buildings[id] = data.propertyStates[id].buildings;
        mortgaged[id] = data.propertyStates[id].isMortgaged;
      });

      setPropertyBuildings(buildings);
      setPropertyMortgaged(mortgaged);
      setPlayers(prev => {
        const next = [...prev];
        data.players.forEach((p, i) => { next[i] = p; });
        return next;
      });

      setShowJsonInput(false);
      setJsonInput('');
      alert('JSON Imported Successfully!');
    } catch (e) {
      alert('Error importing JSON: ' + (e instanceof Error ? e.message : 'Unknown error'));
    }
  };

  const handlePlayerChange = (index: number, field: keyof Player, value: any) => {
    const next = [...players];
    next[index] = { ...next[index], [field]: value };
    setPlayers(next);
  };

  const toggleProperty = (playerIndex: number, propId: string) => {
    const next = [...players];
    const has = next[playerIndex].properties.includes(propId);
    
    // Remove from anyone else who might have it
    next.forEach((p, i) => {
      if (i !== playerIndex) {
        p.properties = p.properties.filter(id => id !== propId);
      }
    });

    if (has) {
      next[playerIndex].properties = next[playerIndex].properties.filter(id => id !== propId);
    } else {
      next[playerIndex].properties.push(propId);
    }
    setPlayers(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const activePlayers = players.slice(0, playerCount);
    const propertyStates: Record<string, PropertyState> = {};
    
    BOARD_DATA.forEach(space => {
      if (space.type === 'PROPERTY' || space.type === 'RAILWAY' || space.type === 'UTILITY') {
        const owner = activePlayers.find(p => p.properties.includes(space.id));
        propertyStates[space.id] = {
          id: space.id,
          ownerId: owner?.id || null,
          buildings: propertyBuildings[space.id] || 0,
          isMortgaged: propertyMortgaged[space.id] || false
        };
      }
    });

    const saveData: SaveData = {
      players: activePlayers,
      status: 'playing',
      currentPlayerIndex,
      hasRolled: false,
      doublesCount: 0,
      bankCash,
      propertyStates,
      notifications: {},
      chanceDeck: CHANCE_CARDS,
      communityChestDeck: COMMUNITY_CHEST_CARDS,
      waitingForDraw: null,
      timestamp: Date.now()
    };

    onLoad(saveData);
  };

  return (
    <div className="w-full max-w-4xl bg-white border-4 border-black p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
      <div className="flex justify-between items-center mb-8 border-b-4 border-black pb-4">
        <div className="flex items-center gap-4">
          <h2 className="text-3xl font-serif italic font-black">Manual Game Setup</h2>
          <button 
            type="button"
            onClick={() => setShowJsonInput(!showJsonInput)}
            className="flex items-center gap-2 px-4 py-2 border-2 border-black rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-black hover:text-white transition-all"
          >
            <FileCode size={14} />
            Import JSON
          </button>
        </div>
        <button onClick={onCancel} className="text-sm font-bold uppercase tracking-widest hover:text-red-600">Cancel</button>
      </div>

      {showJsonInput && (
        <div className="mb-8 p-6 bg-indigo-50 border-4 border-black rounded-3xl space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-indigo-900">Paste Exported JSON</h3>
          <textarea 
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='{ "session": { ... }, "players": { ... } }'
            className="w-full h-48 p-4 font-mono text-xs border-2 border-black rounded-xl focus:ring-0"
          />
          <div className="flex gap-2">
            <button 
              type="button"
              onClick={handleJsonImport}
              className="px-6 py-2 bg-black text-white font-bold uppercase tracking-widest rounded-xl hover:scale-105 transition-all"
            >
              Load Data
            </button>
            <button 
              type="button"
              onClick={() => setShowJsonInput(false)}
              className="px-6 py-2 border-2 border-black font-bold uppercase tracking-widest rounded-xl hover:bg-black/5 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-12">
        {/* Global Settings */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 p-6 rounded-2xl border-2 border-black/5">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Number of Players</label>
            <select 
              value={playerCount} 
              onChange={(e) => setPlayerCount(Number(e.target.value))}
              className="w-full p-3 border-2 border-black font-bold rounded-xl"
            >
              {[2, 3, 4, 5].map(n => <option key={n} value={n}>{n} Players</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Next Turn</label>
            <select 
              value={currentPlayerIndex} 
              onChange={(e) => setCurrentPlayerIndex(Number(e.target.value))}
              className="w-full p-3 border-2 border-black font-bold rounded-xl"
            >
              {players.slice(0, playerCount).map((p, i) => (
                <option key={i} value={i}>{p.name}'s Turn</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Bank Balance</label>
            <input 
              type="number" 
              value={bankCash} 
              onChange={(e) => setBankCash(Number(e.target.value))}
              className="w-full p-3 border-2 border-black font-mono font-bold rounded-xl"
            />
          </div>
        </section>

        {/* Player Details */}
        <div className="space-y-8">
          <h3 className="text-xl font-serif italic font-bold flex items-center gap-2">
            <User size={24} />
            Player Configuration
          </h3>
          
          <div className="grid grid-cols-1 gap-8">
            {players.slice(0, playerCount).map((player, idx) => (
              <div key={idx} className="border-2 border-black p-6 rounded-3xl space-y-6 relative">
                <div className="absolute -top-4 left-6 bg-black text-white px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                  Player {idx + 1}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase opacity-40">Name</label>
                    <input 
                      type="text" 
                      value={player.name}
                      onChange={(e) => handlePlayerChange(idx, 'name', e.target.value)}
                      className="w-full p-2 border border-black/20 rounded-lg font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase opacity-40">Cash</label>
                    <div className="relative">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 opacity-40">₹</span>
                      <input 
                        type="number" 
                        value={player.money}
                        onChange={(e) => handlePlayerChange(idx, 'money', Number(e.target.value))}
                        className="w-full p-2 pl-6 border border-black/20 rounded-lg font-mono font-bold"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase opacity-40">Position</label>
                    <select 
                      value={player.position}
                      onChange={(e) => handlePlayerChange(idx, 'position', Number(e.target.value))}
                      className="w-full p-2 border border-black/20 rounded-lg text-xs"
                    >
                      {BOARD_DATA.map((s, i) => (
                        <option key={i} value={i}>{i}: {s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase opacity-40">Bail Cards</label>
                    <input 
                      type="number" 
                      min="0"
                      max="2"
                      value={player.getOutOfJailFreeCards.length}
                      onChange={(e) => {
                        const count = Number(e.target.value);
                        const cards: ('CHANCE' | 'COMMUNITY_CHEST')[] = Array(count).fill('CHANCE');
                        handlePlayerChange(idx, 'getOutOfJailFreeCards', cards);
                      }}
                      className="w-full p-2 border border-black/20 rounded-lg font-bold"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 p-4 bg-slate-50 rounded-2xl border border-black/5">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={player.isJailed}
                      onChange={(e) => handlePlayerChange(idx, 'isJailed', e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label className="text-xs font-bold uppercase tracking-widest">In Jail?</label>
                  </div>
                  {player.isJailed && (
                    <div className="flex items-center gap-2">
                      <label className="text-[10px] font-bold uppercase opacity-40">Turns in Jail</label>
                      <input 
                        type="number" 
                        min="0"
                        max="3"
                        value={player.jailTurns}
                        onChange={(e) => handlePlayerChange(idx, 'jailTurns', Number(e.target.value))}
                        className="w-16 p-1 border border-black/20 rounded-lg text-center font-bold"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 flex items-center gap-2">
                    <Building2 size={12} />
                    Owned Properties
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                    {BOARD_DATA.filter(s => s.type === 'PROPERTY' || s.type === 'RAILWAY' || s.type === 'UTILITY').map(prop => {
                      const isOwnedByMe = player.properties.includes(prop.id);
                      const isOwnedByOther = players.slice(0, playerCount).some((p, i) => i !== idx && p.properties.includes(prop.id));
                      
                      return (
                        <button
                          key={prop.id}
                          type="button"
                          disabled={isOwnedByOther}
                          onClick={() => toggleProperty(idx, prop.id)}
                          className={`p-2 rounded-lg text-[9px] font-bold border transition-all text-left flex flex-col gap-1 ${
                            isOwnedByMe ? 'bg-black text-white border-black' : 
                            isOwnedByOther ? 'opacity-20 cursor-not-allowed border-transparent' : 
                            'bg-white border-black/10 hover:border-black'
                          }`}
                        >
                          <div className="flex items-center gap-1">
                            <div className="w-1.5 h-3 rounded-full" style={{ backgroundColor: prop.color || '#ccc' }} />
                            <span className="truncate">{prop.name}</span>
                          </div>
                          {isOwnedByMe && prop.type === 'PROPERTY' && (
                            <div className="flex items-center gap-2 mt-1" onClick={e => e.stopPropagation()}>
                              <select 
                                value={propertyBuildings[prop.id] || 0}
                                onChange={(e) => setPropertyBuildings(prev => ({ ...prev, [prop.id]: Number(e.target.value) }))}
                                className="bg-white text-black p-0.5 rounded text-[8px] w-full"
                              >
                                <option value="0">0 BHK</option>
                                <option value="1">1 BHK</option>
                                <option value="2">2 BHK</option>
                                <option value="3">3 BHK</option>
                                <option value="4">4 BHK</option>
                                <option value="5">Villa</option>
                              </select>
                            </div>
                          )}
                          {isOwnedByMe && (
                            <div className="flex items-center gap-1 mt-1" onClick={e => e.stopPropagation()}>
                              <input 
                                type="checkbox" 
                                checked={propertyMortgaged[prop.id] || false}
                                onChange={(e) => setPropertyMortgaged(prev => ({ ...prev, [prop.id]: e.target.checked }))}
                                className="w-2 h-2"
                              />
                              <span className="text-[7px] uppercase">Mortgaged</span>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button 
          type="submit"
          className="w-full py-6 bg-black text-white rounded-3xl font-black text-2xl uppercase tracking-[0.2em] hover:scale-[1.02] active:scale-95 transition-all shadow-2xl flex items-center justify-center gap-4"
        >
          <Save size={32} />
          Start Custom Game
        </button>
      </form>
    </div>
  );
};
