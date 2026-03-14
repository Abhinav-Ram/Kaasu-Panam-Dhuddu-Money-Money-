import { BOARD_DATA, Property } from '../data/monopolyData';
import { motion, AnimatePresence } from 'motion/react';
import { Player, PropertyState } from '../types';
import { RotateCw, Info, Trophy } from 'lucide-react';
import { useState } from 'react';

const SpaceIcon = ({ space }: { space: Property }) => {
  if (space.id === 'go') return <span className="text-2xl" title="Vaanga">🙏</span>;
  if (space.id === 'income_tax') return <span className="text-2xl" title="GST">🛒</span>;
  if (space.id === 'luxury_tax') return <span className="text-2xl" title="TIPS">🍛</span>;
  if (space.type === 'COMMUNITY_CHEST') return <span className="text-2xl" title="Anjara Petti">🍱</span>;
  if (space.type === 'CHANCE') return <span className="text-2xl" title="Nalla Naal">📅</span>;
  if (space.id === 'jail' || space.id === 'go_to_jail') return <span className="text-2xl" title="Jail">⛓️</span>;
  if (space.id === 'utility_1') return <span className="text-2xl" title="TANGEDCO">⚡</span>;
  if (space.id === 'utility_2') return <span className="text-2xl" title="TWAD Board">💧</span>;
  if (space.id === 'free_parking') return <span className="text-2xl" title="Ooty Holiday">🏔️</span>;
  if (space.type === 'RAILWAY') return <span className="text-2xl" title="Railway">🚂</span>;
  return null;
};

const getGridPosition = (index: number) => {
  if (index >= 0 && index <= 10) return { row: 11, col: 11 - index };
  if (index >= 11 && index <= 20) return { row: 21 - index, col: 1 };
  if (index >= 21 && index <= 30) return { row: 1, col: index - 19 };
  if (index >= 31 && index <= 39) return { row: index - 29, col: 11 };
  return { row: 1, col: 1 };
};

interface BoardSpaceProps {
  space: Property;
  index: number;
  players: Player[];
  propertyState?: PropertyState;
  onSquareClick?: (squareId: string) => void;
}

function BoardSpace({ space, index, players, propertyState, onSquareClick }: BoardSpaceProps) {
  const pos = getGridPosition(index);
  const isCorner = index % 10 === 0;
  
  const isBottom = index > 0 && index < 10;
  const isLeft = index > 10 && index < 20;
  const isTop = index > 20 && index < 30;
  const isRight = index > 30 && index < 40;

  const playersHere = players.filter(p => p.position === index);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.005 }}
      onClick={() => onSquareClick?.(space.id)}
      style={{ 
        gridRow: pos.row, 
        gridColumn: pos.col,
      }}
      className={`border border-black flex flex-col items-center justify-between bg-white relative overflow-hidden group transition-colors cursor-pointer hover:bg-gray-50
        ${isCorner ? 'aspect-square' : ''}
        ${propertyState?.isMortgaged ? 'opacity-60' : ''}
      `}
    >
      {space.type === 'PROPERTY' && (
        <div 
          className={`absolute bg-black ${
            isBottom ? 'top-0 left-0 w-full h-1/4 border-b border-black' :
            isLeft ? 'top-0 right-0 h-full w-1/4 border-l border-black' :
            isTop ? 'bottom-0 left-0 w-full h-1/4 border-t border-black' :
            isRight ? 'top-0 left-0 h-full w-1/4 border-r border-black' : ''
          }`}
          style={{ backgroundColor: space.color }}
        >
          {/* Buildings Visualization */}
          {propertyState && propertyState.buildings > 0 && (
            <div className={`absolute inset-0 flex items-center justify-center gap-0.5 ${isLeft || isRight ? 'flex-col' : 'flex-row'}`}>
              {propertyState.buildings === 5 ? (
                <div className="w-3 h-3 bg-red-600 border border-white rounded-sm shadow-sm" title="Villa" />
              ) : (
                Array.from({ length: propertyState.buildings }).map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 bg-emerald-500 border border-white rounded-full shadow-sm" title="BHK" />
                ))
              )}
            </div>
          )}
        </div>
      )}

      {propertyState?.isMortgaged && (
        <div className="absolute inset-0 bg-black/10 flex items-center justify-center z-30 pointer-events-none">
          <div className="rotate-45 border-2 border-red-600 px-2 py-0.5 text-[8px] font-black text-red-600 uppercase bg-white/80">Mortgaged</div>
        </div>
      )}

      <div className={`flex flex-col items-center justify-center flex-1 w-full p-1 text-center relative z-10
        ${isLeft ? 'rotate-90' : isTop ? 'rotate-180' : isRight ? '-rotate-90' : ''}
      `}>
        <span className="text-[7px] leading-[1.1] font-bold uppercase tracking-tighter mb-1 block max-w-full truncate">
          {space.name}
        </span>
        
        {/* Card Deck Visual for Chance/CC */}
        <SpaceIcon space={space} />

        {space.price && (
          <span className="text-[7px] mt-1 font-mono font-bold">₹{space.price}</span>
        )}
      </div>

      {/* Players on this space */}
      <div className="absolute inset-0 flex flex-wrap items-center justify-center gap-0.5 p-1 pointer-events-none z-20">
        <AnimatePresence>
          {playersHere.map((player) => (
            <motion.div
              key={player.id}
              layoutId={player.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="w-4 h-4 rounded-full border border-black shadow-sm flex items-center justify-center text-[8px] font-bold"
              style={{ backgroundColor: player.token.color }}
              title={player.name}
            >
              {player.token.icon}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {isCorner && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="opacity-5 text-[40px] font-serif italic select-none">
            {space.name[0]}
          </div>
        </div>
      )}
    </motion.div>
  );
}

interface BoardProps {
  players?: Player[];
  propertyStates?: Record<string, PropertyState>;
  onSquareClick?: (squareId: string) => void;
  waitingForDraw?: 'CHANCE' | 'COMMUNITY_CHEST' | null;
  onDrawCard?: (type: 'CHANCE' | 'COMMUNITY_CHEST') => void;
  onShowState?: () => void;
  onShowRanking?: () => void;
  onShowCardList?: (type: 'CHANCE' | 'COMMUNITY_CHEST') => void;
  readOnly?: boolean;
}

export default function Board({ 
  players = [], 
  propertyStates = {}, 
  onSquareClick, 
  waitingForDraw, 
  onDrawCard, 
  onShowState,
  onShowRanking,
  onShowCardList,
  readOnly = false
}: BoardProps) {
  const [rotation, setRotation] = useState(0);

  const rotateBoard = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  return (
    <div className="w-full max-w-[800px] aspect-square bg-white shadow-2xl border-2 border-black p-1 relative overflow-hidden">
      <motion.div 
        animate={{ rotate: rotation }}
        transition={{ type: "spring", damping: 20, stiffness: 100 }}
        className="grid grid-cols-11 grid-rows-11 w-full h-full gap-0 border border-black"
      >
        <div className="col-start-2 col-end-11 row-start-2 row-end-11 bg-[#f5f5f0] flex flex-col items-center justify-center p-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none flex flex-wrap gap-8 p-4 rotate-12 scale-150">
            {Array.from({ length: 20 }).map((_, i) => (
              <span key={i} className="text-4xl font-serif italic">Kaasu Panam Dhuddu</span>
            ))}
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0, rotate: -rotation }}
            className="relative z-10 text-center"
          >
            <h1 className="text-5xl font-serif italic leading-[0.85] tracking-tighter mb-4">
              Kaasu, Panam,<br />
              <span className="text-6xl">Dhuddu,</span><br />
              <span className="text-4xl opacity-80">Money Money!</span>
            </h1>
            
            <div className="flex flex-wrap justify-center gap-2 mx-auto mb-4">
              <button 
                onClick={(e) => { e.stopPropagation(); rotateBoard(); }}
                className="group flex items-center gap-2 px-4 py-2 border border-black rounded-full hover:bg-black hover:text-white transition-all bg-white"
              >
                <RotateCw size={14} className="group-hover:rotate-180 transition-transform duration-500" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Rotate</span>
              </button>

              {onShowState && (
                <button 
                  onClick={(e) => { e.stopPropagation(); onShowState?.(); }}
                  className="group flex items-center gap-2 px-4 py-2 border border-black rounded-full hover:bg-black hover:text-white transition-all bg-white"
                >
                  <Info size={14} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">State</span>
                </button>
              )}

              {onShowRanking && (
                <button 
                  onClick={(e) => { e.stopPropagation(); onShowRanking?.(); }}
                  className="group flex items-center gap-2 px-4 py-2 border border-black rounded-full hover:bg-black hover:text-white transition-all bg-white"
                >
                  <Trophy size={14} className="text-yellow-500" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Ranking</span>
                </button>
              )}
            </div>

            <div className="h-px w-32 bg-black mx-auto my-4 opacity-20" />
            <p className="text-[10px] uppercase tracking-[0.3em] font-bold opacity-40">
              Anjaan padathukku anju ticket-u irukku, variyaa?
            </p>
          </motion.div>

          <div className="absolute bottom-12 flex gap-8 z-20">
            <motion.div 
              animate={waitingForDraw === 'CHANCE' ? { scale: [1, 1.05, 1], boxShadow: ["0 0 0px rgba(249,115,22,0)", "0 0 20px rgba(249,115,22,0.5)", "0 0 0px rgba(249,115,22,0)"] } : {}}
              style={{ rotate: -rotation - 5 }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              onClick={() => {
                if (waitingForDraw === 'CHANCE') onDrawCard?.('CHANCE');
                else if (readOnly) onShowCardList?.('CHANCE');
              }}
              className={`relative w-24 h-36 border-2 border-black rounded-sm bg-orange-50 shadow-md transition-all cursor-pointer hover:scale-110 ${waitingForDraw === 'CHANCE' ? 'border-orange-500' : 'opacity-80'}`}
            >
              {/* Deck Layers */}
              <div className="absolute inset-0 border border-black/10 translate-x-[2px] translate-y-[2px] bg-white rounded-sm" />
              <div className="absolute inset-0 border border-black/10 translate-x-[4px] translate-y-[4px] bg-white rounded-sm" />
              <div className={`absolute inset-0 border-2 border-black flex flex-col items-center justify-center ${waitingForDraw === 'CHANCE' ? 'bg-orange-100' : 'bg-orange-50'}`}>
                <div className="w-16 h-24 border border-black/20 rounded-sm flex flex-col items-center justify-center gap-2">
                  <span className="text-4xl font-serif italic font-black opacity-20">?</span>
                  <span className="text-[8px] uppercase tracking-widest font-bold opacity-20 text-center px-2">Nalla Naal</span>
                </div>
              </div>
            </motion.div>

            <motion.div 
              animate={waitingForDraw === 'COMMUNITY_CHEST' ? { scale: [1, 1.05, 1], boxShadow: ["0 0 0px rgba(59,130,246,0)", "0 0 20px rgba(59,130,246,0.5)", "0 0 0px rgba(59,130,246,0)"] } : {}}
              style={{ rotate: -rotation + 5 }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              onClick={() => {
                if (waitingForDraw === 'COMMUNITY_CHEST') onDrawCard?.('COMMUNITY_CHEST');
                else if (readOnly) onShowCardList?.('COMMUNITY_CHEST');
              }}
              className={`relative w-24 h-36 border-2 border-black rounded-sm bg-blue-50 shadow-md transition-all cursor-pointer hover:scale-110 ${waitingForDraw === 'COMMUNITY_CHEST' ? 'border-blue-500' : 'opacity-80'}`}
            >
              {/* Deck Layers */}
              <div className="absolute inset-0 border border-black/10 -translate-x-[2px] translate-y-[2px] bg-white rounded-sm" />
              <div className="absolute inset-0 border border-black/10 -translate-x-[4px] translate-y-[4px] bg-white rounded-sm" />
              <div className={`absolute inset-0 border-2 border-black flex flex-col items-center justify-center ${waitingForDraw === 'COMMUNITY_CHEST' ? 'bg-blue-100' : 'bg-blue-50'}`}>
                <div className="w-16 h-24 border border-black/20 rounded-sm flex flex-col items-center justify-center gap-2">
                  <span className="text-4xl font-serif italic font-black opacity-20">B</span>
                  <span className="text-[8px] uppercase tracking-widest font-bold opacity-20 text-center px-2">Anjara Petti</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {BOARD_DATA.map((space, index) => (
          <div key={space.id} className="contents">
            <BoardSpace 
              space={space} 
              index={index} 
              players={players} 
              propertyState={propertyStates[space.id]}
              onSquareClick={(id) => {
                if (readOnly && (space.type === 'CHANCE' || space.type === 'COMMUNITY_CHEST')) {
                  onShowCardList?.(space.type);
                } else if (readOnly || space.type === 'PROPERTY' || space.type === 'RAILWAY' || space.type === 'UTILITY') {
                  onSquareClick?.(id);
                }
              }} 
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
}
