import { useState, useEffect, ChangeEvent } from 'react';
import { BOARD_DATA, CHANCE_CARDS, COMMUNITY_CHEST_CARDS } from './data/monopolyData';
import Board from './components/Board';
import GameManager from './components/GameManager';
import { Phone } from './components/Phone';
import { Bank } from './components/Bank';
import { TOKENS } from './components/Tokens';
import { LayoutGrid, Sparkles, Smartphone, Landmark, RotateCcw, HelpCircle, ShieldAlert } from 'lucide-react';
import { Player, GameStatus, GameNotification, SaveData, PropertyState } from './types';
import { convertExportToSaveData } from './utils/saveUtils';
import { motion, AnimatePresence } from 'motion/react';
import { PropertyCard, RailwayCard, UtilityCard } from './components/GameCard';
import { CardListDashboard } from './components/CardListDashboard';
import { HowToPlay } from './components/HowToPlay';
import { AntiCrash } from './components/AntiCrash';

import { ManualLoadForm } from './components/ManualLoadForm';
import { PinResetForm } from './components/PinResetForm';

const MOCK_PLAYERS: Player[] = [
  {
    id: 'p1',
    name: 'Arun',
    pin: '9999',
    token: TOKENS[0],
    position: 0,
    money: 1250,
    properties: ['marina', 'boat_club'],
    getOutOfJailFreeCards: [],
    isJailed: false,
    jailTurns: 0,
    isBankrupt: false,
    rank: undefined,
  },
  {
    id: 'p2',
    name: 'Priya',
    pin: '9999',
    token: TOKENS[1],
    position: 5,
    money: 1800,
    properties: ['kancheepuram', 'thanjavur'],
    getOutOfJailFreeCards: [],
    isJailed: true,
    jailTurns: 1,
    isBankrupt: false,
    rank: undefined,
  }
];

const createScenario = (data: Partial<SaveData>): SaveData => {
  const propertyStates: Record<string, PropertyState> = {};
  BOARD_DATA.forEach(space => {
    if (space.type === 'PROPERTY' || space.type === 'RAILWAY' || space.type === 'UTILITY') {
      const owner = data.players?.find(p => p.properties.includes(space.id));
      propertyStates[space.id] = {
        id: space.id,
        ownerId: owner?.id || null,
        buildings: 0,
        isMortgaged: false
      };
    }
  });

  return {
    players: data.players || [],
    status: data.status || 'playing',
    currentPlayerIndex: data.currentPlayerIndex || 0,
    hasRolled: data.hasRolled || false,
    doublesCount: data.doublesCount || 0,
    bankCash: data.bankCash || 20580,
    propertyStates: data.propertyStates || propertyStates,
    notifications: data.notifications || {},
    chanceDeck: data.chanceDeck || CHANCE_CARDS,
    communityChestDeck: data.communityChestDeck || COMMUNITY_CHEST_CARDS,
    waitingForDraw: data.waitingForDraw || null,
    timestamp: Date.now()
  };
};

export default function App() {
  const [view, setView] = useState<'board' | 'game' | 'testlab' | 'help' | 'anticrash'>('board');
  const [activeScenario, setActiveScenario] = useState<SaveData | null>(null);
  const [showLoadOptions, setShowLoadOptions] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [pendingLoadData, setPendingLoadData] = useState<SaveData | null>(null);
  const [selectedSquareId, setSelectedSquareId] = useState<string | null>(null);
  const [showCardListDashboard, setShowCardListDashboard] = useState<{ title: string; cards: any[]; type: 'CHANCE' | 'COMMUNITY_CHEST' } | null>(null);
  const [isTestLabMode, setIsTestLabMode] = useState(false);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (view === 'game' && !activeScenario) {
        e.preventDefault();
        e.returnValue = 'Indha, vechikko! (Are you sure you want to leave? Progress will be lost.)';
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [view, activeScenario]);

  const scenarios: Record<string, SaveData> = {
    unowned: createScenario({
      players: [
        { ...MOCK_PLAYERS[0], position: 0, money: 1500, properties: [] },
        { ...MOCK_PLAYERS[1], position: 0, money: 1500, properties: [] }
      ],
      bankCash: 20580 - 3000,
      notifications: {
        'p1': [{
          id: 'test1',
          appId: 'assets',
          title: 'Real Estate Opportunity',
          message: 'Buy Marina Beach for ₹60?',
          type: 'payment',
          data: { amount: 60, recipientId: 'bank', propertyId: 'marina' },
          timestamp: Date.now()
        }]
      }
    }),
    rent: createScenario({
      players: [
        { ...MOCK_PLAYERS[0], position: 1, money: 1500, properties: ['marina'] },
        { ...MOCK_PLAYERS[1], position: 1, money: 1500, properties: [] }
      ],
      currentPlayerIndex: 1,
      bankCash: 20580 - 3000,
      notifications: {
        'p2': [{
          id: 'test2',
          appId: 'tnpay',
          title: 'PAY RENT NOW!',
          message: 'Rent for Marina Beach to Arun: ₹2',
          type: 'payment',
          data: { amount: 2, recipientId: 'p1' },
          timestamp: Date.now()
        }]
      }
    }),
    passGo: createScenario({
      players: [
        { ...MOCK_PLAYERS[0], position: 39, money: 1500, properties: [] },
        { ...MOCK_PLAYERS[1], position: 0, money: 1500, properties: [] }
      ],
      bankCash: 20580 - 3000
    }),
    taxes: createScenario({
      players: [
        { ...MOCK_PLAYERS[0], position: 4, money: 1500, properties: [] },
        { ...MOCK_PLAYERS[1], position: 0, money: 1500, properties: [] }
      ],
      bankCash: 20580 - 3000,
      notifications: {
        'p1': [{
          id: 'test3',
          appId: 'tnpay',
          title: 'GST Council',
          message: 'PAY GST: ₹200',
          type: 'payment',
          data: { amount: 200, recipientId: 'bank' },
          timestamp: Date.now()
        }]
      }
    }),
    nalla_naal: createScenario({
      players: [
        { ...MOCK_PLAYERS[0], position: 7, money: 1500, properties: [] },
        { ...MOCK_PLAYERS[1], position: 0, money: 1500, properties: [] }
      ],
      bankCash: 20580 - 3000,
      waitingForDraw: 'CHANCE'
    }),
    anjara_petti: createScenario({
      players: [
        { ...MOCK_PLAYERS[0], position: 2, money: 1500, properties: [] },
        { ...MOCK_PLAYERS[1], position: 0, money: 1500, properties: [] },
        { 
          id: 'p3', 
          name: 'Suresh', 
          pin: '9999', 
          token: TOKENS[2], 
          position: 0, 
          money: 1500, 
          properties: [], 
          getOutOfJailFreeCards: [], 
          isJailed: false, 
          jailTurns: 0, 
          isBankrupt: false 
        }
      ],
      bankCash: 20580 - 4500,
      waitingForDraw: 'COMMUNITY_CHEST',
      communityChestDeck: [
        COMMUNITY_CHEST_CARDS.find(c => c.action === 'COLLECT_FROM_PLAYERS(10)')!,
        ...COMMUNITY_CHEST_CARDS.filter(c => c.action !== 'COLLECT_FROM_PLAYERS(10)')
      ]
    }),
    buildings: createScenario({
      players: [
        { ...MOCK_PLAYERS[0], position: 0, money: 5000, properties: ['marina', 'boat_club'] },
        { ...MOCK_PLAYERS[1], position: 0, money: 1500, properties: [] },
        { 
          id: 'p3', 
          name: 'Suresh', 
          pin: '9999', 
          token: TOKENS[2], 
          position: 0, 
          money: 1500, 
          properties: [], 
          getOutOfJailFreeCards: [], 
          isJailed: false, 
          jailTurns: 0, 
          isBankrupt: false 
        }
      ],
      bankCash: 20580 - 8000
    }),
    jail_break: createScenario({
      players: [
        { ...MOCK_PLAYERS[0], position: 10, money: 1500, properties: [], isJailed: true, jailTurns: 2 },
        { ...MOCK_PLAYERS[1], position: 0, money: 1500, properties: [] }
      ],
      bankCash: 20580 - 3000
    }),
    bankruptcy: createScenario({
      players: [
        { ...MOCK_PLAYERS[0], id: 'p1', name: 'Arun', position: 4, money: 50, properties: [], isBankrupt: false, rank: undefined, getOutOfJailFreeCards: [] },
        { ...MOCK_PLAYERS[1], id: 'p2', name: 'Priya', position: 0, money: 1500, properties: [], isBankrupt: false, rank: undefined, getOutOfJailFreeCards: [] }
      ],
      bankCash: 20580 - 1550,
      notifications: {
        'p1': [{
          id: 'bankrupt_test',
          appId: 'tnpay',
          title: 'GST Council',
          message: 'PAY GST: ₹200 (Your net worth is only ₹50!)',
          type: 'payment',
          data: { amount: 200, recipientId: 'bank' },
          timestamp: Date.now()
        }]
      }
    }),
    jail_bail_card: createScenario({
      players: [
        { ...MOCK_PLAYERS[0], position: 10, money: 1500, properties: [], isJailed: true, jailTurns: 1, getOutOfJailFreeCards: ['CHANCE'] },
        { ...MOCK_PLAYERS[1], position: 0, money: 1500, properties: [] }
      ],
      bankCash: 20580 - 3000
    })
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const rawData = JSON.parse(event.target?.result as string);
        let data = rawData;
        
        // Check if it's the export format (has session and players as object)
        if (rawData.session && rawData.players && !Array.isArray(rawData.players)) {
          data = convertExportToSaveData(rawData);
        }
        
        setPendingLoadData(data);
        setShowLoadOptions(false);
      } catch (err) {
        alert("Invalid save file format! " + (err instanceof Error ? err.message : ''));
      }
    };
    reader.readAsText(file);
  };

  const handleManualLoad = (data: SaveData) => {
    setIsTestLabMode(false);
    setPendingLoadData(data);
    setShowManualForm(false);
    setShowLoadOptions(false);
  };

  const loadScenario = (key: string) => {
    setIsTestLabMode(true);
    setPendingLoadData(scenarios[key]);
  };

  const handlePinResetComplete = (updatedData: SaveData) => {
    setActiveScenario(updatedData);
    setPendingLoadData(null);
    setView('game');
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans p-8">
      <header className="max-w-7xl mx-auto mb-12 border-b border-[#141414] pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-5xl font-serif italic tracking-tighter mb-2 leading-none">Kaasu, Panam, Dhuddu, Money Money!</h1>
          <p className="text-sm uppercase tracking-widest opacity-60">Anjaan padathukku anju ticket-u irukku, variyaa?</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <button 
              onClick={() => setShowLoadOptions(!showLoadOptions)}
              className={`flex items-center gap-2 px-4 py-2 border border-black rounded-sm transition-colors ${view === 'game' && !activeScenario && !isTestLabMode ? 'bg-black text-white' : 'hover:bg-black/5'}`}
            >
              <Sparkles size={18} />
              <span>Play Game</span>
            </button>
            
            {showLoadOptions && (
              <div className="absolute top-full right-0 mt-2 w-64 bg-white border-2 border-black shadow-2xl z-[200] p-4 space-y-3">
                <button 
                  onClick={() => { 
                    setView('game'); 
                    setActiveScenario(null); 
                    setShowLoadOptions(false); 
                    setIsTestLabMode(false);
                  }}
                  className="w-full text-left p-2 hover:bg-black/5 font-bold text-xs uppercase tracking-widest border-b border-black/10"
                >
                  New Game
                </button>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold opacity-40 uppercase">Load from File</p>
                  <input 
                    type="file" 
                    accept=".json"
                    onChange={handleFileUpload}
                    className="text-[10px] w-full"
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold opacity-40 uppercase">Manual Setup</p>
                  <button 
                    onClick={() => { setShowManualForm(true); setShowLoadOptions(false); }}
                    className="w-full py-2 bg-black text-white text-[10px] font-bold uppercase tracking-widest"
                  >
                    Open Setup Form
                  </button>
                </div>
              </div>
            )}
          </div>
          <button 
            onClick={() => { setView('testlab'); setShowLoadOptions(false); }}
            className={`flex items-center gap-2 px-4 py-2 border border-black rounded-sm transition-colors ${view === 'testlab' ? 'bg-black text-white' : 'hover:bg-black/5'}`}
          >
            <LayoutGrid size={18} />
            <span>Test Lab</span>
          </button>
          <button 
            onClick={() => setView('board')}
            className={`flex items-center gap-2 px-4 py-2 border border-black rounded-sm transition-colors ${view === 'board' ? 'bg-black text-white' : 'hover:bg-black/5'}`}
          >
            <LayoutGrid size={18} />
            <span>Board</span>
          </button>
          <button 
            onClick={() => setView('help')}
            className={`flex items-center gap-2 px-4 py-2 border border-black rounded-sm transition-colors ${view === 'help' ? 'bg-black text-white' : 'hover:bg-black/5'}`}
          >
            <HelpCircle size={18} />
            <span>How to Play</span>
          </button>
          <button 
            onClick={() => setView('anticrash')}
            className={`flex items-center gap-2 px-4 py-2 border border-black rounded-sm transition-colors ${view === 'anticrash' ? 'bg-black text-white' : 'hover:bg-black/5'}`}
          >
            <ShieldAlert size={18} />
            <span>Anti-Crash</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto flex flex-col items-center">
        {showManualForm && (
          <div className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <ManualLoadForm 
              onLoad={handleManualLoad}
              onCancel={() => setShowManualForm(false)}
            />
          </div>
        )}
        {pendingLoadData && (
          <div className="fixed inset-0 z-[400] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <PinResetForm 
              saveData={pendingLoadData}
              onComplete={handlePinResetComplete}
              onCancel={() => setPendingLoadData(null)}
            />
          </div>
        )}
        {view === 'game' && (
          <GameManager 
            key={activeScenario ? `scenario-${activeScenario.players.length}-${activeScenario.status}-${activeScenario.currentPlayerIndex}-${Date.now()}` : 'new-game'} 
            initialState={activeScenario} 
            isTestLab={isTestLabMode}
            onReset={() => { setView('game'); setActiveScenario(null); setShowLoadOptions(false); setIsTestLabMode(false); }}
          />
        )}
        {view === 'board' && (
          <div className="w-full flex flex-col items-center gap-8">
            <Board 
              players={[]} 
              readOnly={true}
              onSquareClick={(id) => setSelectedSquareId(id)}
              onShowCardList={(type) => {
                const title = type === 'CHANCE' ? 'Nalla Naal Cards' : 'Anjara Petti Cards';
                const cards = type === 'CHANCE' ? CHANCE_CARDS : COMMUNITY_CHEST_CARDS;
                setShowCardListDashboard({ title, cards, type });
              }}
            />

            <AnimatePresence>
              {selectedSquareId && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                  onClick={() => setSelectedSquareId(null)}
                >
                  <motion.div 
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    className="relative"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button 
                      onClick={() => setSelectedSquareId(null)}
                      className="absolute -top-4 -right-4 w-10 h-10 bg-black text-white rounded-full flex items-center justify-center z-[130] shadow-xl hover:scale-110 transition-transform"
                    >
                      <RotateCcw size={20} className="rotate-45" />
                    </button>
                    
                    {(() => {
                      const space = BOARD_DATA.find(s => s.id === selectedSquareId);
                      if (!space) return null;
                      if (space.type === 'PROPERTY') return <PropertyCard property={space} />;
                      if (space.type === 'RAILWAY') return <RailwayCard property={space} />;
                      if (space.type === 'UTILITY') return <UtilityCard property={space} />;
                      return (
                        <div className="bg-white border-4 border-black p-8 max-w-sm w-full shadow-2xl">
                          <h2 className="text-3xl font-serif italic font-black mb-4">{space.name}</h2>
                          <p className="text-sm leading-relaxed opacity-70">{space.description || 'A special space on the board.'}</p>
                        </div>
                      );
                    })()}
                  </motion.div>
                </motion.div>
              )}

              {showCardListDashboard && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                  onClick={() => setShowCardListDashboard(null)}
                >
                  <motion.div 
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    className="relative"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <CardListDashboard 
                      title={showCardListDashboard.title}
                      cards={showCardListDashboard.cards}
                      type={showCardListDashboard.type}
                      onClose={() => setShowCardListDashboard(null)}
                    />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
        
        {view === 'help' && (
          <HowToPlay />
        )}
        
        {view === 'anticrash' && (
          <AntiCrash />
        )}
        
        {view === 'testlab' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="bg-white border-2 border-black p-8 shadow-xl">
              <h2 className="text-3xl font-serif italic mb-6">Test Lab: Digital Infrastructure</h2>
              <p className="text-sm opacity-60 mb-8">Test the notification system and player interactivity with preloaded scenarios.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 border border-black/10 bg-slate-50 space-y-4">
                  <h3 className="font-bold uppercase tracking-widest text-xs">Scenario 1: Property Purchase</h3>
                  <p className="text-xs opacity-60">Player lands on an unowned property. Bank sends a notification to buy.</p>
                  <button 
                    onClick={() => loadScenario('unowned')}
                    className="px-4 py-2 bg-black text-white text-[10px] font-bold uppercase tracking-widest"
                  >
                    Load Scenario
                  </button>
                </div>
                <div className="p-6 border border-black/10 bg-slate-50 space-y-4">
                  <h3 className="font-bold uppercase tracking-widest text-xs">Scenario 2: Rent Payment</h3>
                  <p className="text-xs opacity-60">Player lands on an owned property. Notification "PAY RENT NOW!" is sent.</p>
                  <button 
                    onClick={() => loadScenario('rent')}
                    className="px-4 py-2 bg-black text-white text-[10px] font-bold uppercase tracking-widest"
                  >
                    Load Scenario
                  </button>
                </div>
                <div className="p-6 border border-black/10 bg-slate-50 space-y-4">
                  <h3 className="font-bold uppercase tracking-widest text-xs">Scenario 3: Passing GO</h3>
                  <p className="text-xs opacity-60">Player passes GO. Bank autosends ₹200 to their account.</p>
                  <button 
                    onClick={() => loadScenario('passGo')}
                    className="px-4 py-2 bg-black text-white text-[10px] font-bold uppercase tracking-widest"
                  >
                    Load Scenario
                  </button>
                </div>
                <div className="p-6 border border-black/10 bg-slate-50 space-y-4">
                  <h3 className="font-bold uppercase tracking-widest text-xs">Scenario 4: Taxes & Tips</h3>
                  <p className="text-xs opacity-60">Player lands on Income Tax or Luxury Tax. Notification sent.</p>
                  <button 
                    onClick={() => loadScenario('taxes')}
                    className="px-4 py-2 bg-black text-white text-[10px] font-bold uppercase tracking-widest"
                  >
                    Load Scenario
                  </button>
                </div>
                <div className="p-6 border border-black/10 bg-slate-50 space-y-4">
                  <h3 className="font-bold uppercase tracking-widest text-xs">Scenario 5: Nalla Naal</h3>
                  <p className="text-xs opacity-60">Player lands on Chance square. Prompt to draw card.</p>
                  <button 
                    onClick={() => loadScenario('nalla_naal')}
                    className="px-4 py-2 bg-black text-white text-[10px] font-bold uppercase tracking-widest"
                  >
                    Load Scenario
                  </button>
                </div>
                <div className="p-6 border border-black/10 bg-slate-50 space-y-4">
                  <h3 className="font-bold uppercase tracking-widest text-xs">Scenario 6: Anjara Petti</h3>
                  <p className="text-xs opacity-60">Player lands on Community Chest square. Prompt to draw card.</p>
                  <button 
                    onClick={() => loadScenario('anjara_petti')}
                    className="px-4 py-2 bg-black text-white text-[10px] font-bold uppercase tracking-widest"
                  >
                    Load Scenario
                  </button>
                </div>
                <div className="p-6 border border-black/10 bg-slate-50 space-y-4">
                  <h3 className="font-bold uppercase tracking-widest text-xs">Scenario 7: Building Empire</h3>
                  <p className="text-xs opacity-60">Player has full set and cash. Open Assets app to build BHKs.</p>
                  <button 
                    onClick={() => loadScenario('buildings')}
                    className="px-4 py-2 bg-black text-white text-[10px] font-bold uppercase tracking-widest"
                  >
                    Load Scenario
                  </button>
                </div>
                <div className="p-6 border border-black/10 bg-slate-50 space-y-4">
                  <h3 className="font-bold uppercase tracking-widest text-xs">Scenario 8: Jail Break</h3>
                  <p className="text-xs opacity-60">Player is in jail for 2 turns. Open Jail app to pay bail or use card.</p>
                  <button 
                    onClick={() => loadScenario('jail_break')}
                    className="px-4 py-2 bg-black text-white text-[10px] font-bold uppercase tracking-widest"
                  >
                    Load Scenario
                  </button>
                </div>
                <div className="p-6 border border-black/10 bg-slate-50 space-y-4">
                  <h3 className="font-bold uppercase tracking-widest text-xs">Scenario 9: Bankruptcy</h3>
                  <p className="text-xs opacity-60">Player has ₹50 but must pay ₹200. Test bankruptcy exit.</p>
                  <button 
                    onClick={() => loadScenario('bankruptcy')}
                    className="px-4 py-2 bg-black text-white text-[10px] font-bold uppercase tracking-widest"
                  >
                    Load Scenario
                  </button>
                </div>
                <div className="p-6 border border-black/10 bg-slate-50 space-y-4">
                  <h3 className="font-bold uppercase tracking-widest text-xs">Scenario 10: Bail Card Usage</h3>
                  <p className="text-xs opacity-60">Player is in jail and has a Bail card. Test usage via Jail app.</p>
                  <button 
                    onClick={() => loadScenario('jail_bail_card')}
                    className="px-4 py-2 bg-black text-white text-[10px] font-bold uppercase tracking-widest"
                  >
                    Load Scenario
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-7xl mx-auto mt-24 pt-8 border-t border-[#141414] opacity-40 text-[10px] uppercase tracking-widest flex justify-between">
        <div>Tamil Nadu Edition</div>
        <div>Step 6: Digital Economy</div>
      </footer>
    </div>
  );
}
