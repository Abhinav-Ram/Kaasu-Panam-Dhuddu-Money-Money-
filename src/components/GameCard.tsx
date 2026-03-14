import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Property, Card as CardData } from '../data/monopolyData';
import { Train, Zap, Sparkles, Box } from 'lucide-react';

interface FlippableCardProps {
  children: [React.ReactNode, React.ReactNode];
  className?: string;
}

const FlippableCard = ({ children, className = "" }: FlippableCardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className={`relative w-64 h-80 cursor-pointer perspective-1000 ${className}`}
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        className="relative w-full h-full preserve-3d"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ 
          type: "spring", 
          stiffness: 400, 
          damping: 30,
          duration: 0.2 
        }}
      >
        {/* Front */}
        <div className="absolute inset-0 w-full h-full backface-hidden">
          {children[0]}
        </div>
        {/* Back */}
        <div 
          className="absolute inset-0 w-full h-full backface-hidden"
          style={{ transform: 'rotateY(180deg)' }}
        >
          {children[1]}
        </div>
      </motion.div>
    </div>
  );
};

export const PropertyCard = ({ property }: { property: Property }) => {
  return (
    <FlippableCard>
      {/* Front */}
      <div className="w-full h-full bg-white border-2 border-black p-2 flex flex-col shadow-lg">
        <div 
          className="h-16 border-2 border-black flex items-center justify-center mb-4"
          style={{ backgroundColor: property.color }}
        >
          <span className="font-serif italic font-bold text-lg uppercase tracking-tight text-white drop-shadow-md">
            {property.name}
          </span>
        </div>
        <div className="flex-1 flex flex-col gap-1 text-[11px] font-mono leading-tight">
          <div className="flex justify-between border-b border-black/10 pb-1 mb-1">
            <span>RENT</span>
            <span>₹{property.rent}</span>
          </div>
          {property.rentWithHouse?.map((rent, i) => (
            <div key={i} className="flex justify-between">
              <span>{i === 4 ? 'With VILLA' : `With ${i + 1} BHK`}</span>
              <span>₹{rent}</span>
            </div>
          ))}
          <div className="mt-auto pt-2 border-t-2 border-black text-center">
            <div className="flex justify-between text-[10px] font-bold mb-1">
              <span>PURCHASE PRICE</span>
              <span>₹{property.price}</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span>BHK COST</span>
              <span>₹{property.housePrice} each</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span>VILLA COST</span>
              <span>₹{property.housePrice} + 4 BHKs</span>
            </div>
          </div>
        </div>
      </div>
      {/* Back (Mortgage) */}
      <div className="w-full h-full bg-[#f5f5f0] border-2 border-black p-4 flex flex-col items-center justify-center shadow-lg text-center">
        <div className="text-red-600 font-serif italic text-2xl mb-4 uppercase tracking-widest font-bold opacity-80">
          Mortgaged
        </div>
        <div className="font-serif italic text-xl mb-2">{property.name}</div>
        <div className="h-px w-full bg-black/20 my-4" />
        <div className="text-sm font-mono">
          MORTGAGE VALUE: ₹{property.mortgage}
        </div>
        <p className="text-[9px] mt-4 opacity-60 uppercase tracking-tighter">
          Card must be turned this side up if property is mortgaged
        </p>
      </div>
    </FlippableCard>
  );
};

export const RailwayCard = ({ property }: { property: Property }) => {
  return (
    <FlippableCard>
      {/* Front */}
      <div className="w-full h-full bg-white border-2 border-black p-4 flex flex-col shadow-lg">
        <div className="flex flex-col items-center mb-6">
          <Train size={48} className="mb-2" />
          <h3 className="font-serif italic font-bold text-xl text-center uppercase">{property.name}</h3>
        </div>
        <div className="flex-1 flex flex-col gap-2 text-xs font-mono">
          <div className="flex justify-between"><span>Rent</span><span>₹25</span></div>
          <div className="flex justify-between"><span>If 2 R.R. owned</span><span>₹50</span></div>
          <div className="flex justify-between"><span>If 3 R.R. owned</span><span>₹100</span></div>
          <div className="flex justify-between"><span>If 4 R.R. owned</span><span>₹200</span></div>
        </div>
        <div className="mt-auto pt-4 border-t border-black text-center text-[10px] font-mono font-bold">
          PURCHASE PRICE: ₹{property.price}
        </div>
      </div>
      {/* Back */}
      <div className="w-full h-full bg-[#f5f5f0] border-2 border-black p-4 flex flex-col items-center justify-center shadow-lg text-center">
        <div className="text-red-600 font-serif italic text-2xl mb-4 uppercase tracking-widest font-bold opacity-80">
          Mortgaged
        </div>
        <div className="font-serif italic text-xl mb-2">{property.name}</div>
        <div className="text-sm font-mono">MORTGAGE VALUE: ₹{property.mortgage}</div>
      </div>
    </FlippableCard>
  );
};

export const UtilityCard = ({ property }: { property: Property }) => {
  return (
    <FlippableCard>
      {/* Front */}
      <div className="w-full h-full bg-white border-2 border-black p-4 flex flex-col shadow-lg">
        <div className="flex flex-col items-center mb-6">
          <Zap size={48} className="mb-2" />
          <h3 className="font-serif italic font-bold text-xl text-center uppercase">{property.name}</h3>
        </div>
        <div className="flex-1 text-[11px] leading-relaxed opacity-80">
          <p>If one "Utility" is owned, rent is 4 times amount shown on dice.</p>
          <p className="mt-2">If both "Utilities" are owned, rent is 10 times amount shown on dice.</p>
        </div>
        <div className="mt-auto pt-4 border-t border-black text-center text-[10px] font-mono font-bold">
          PURCHASE PRICE: ₹{property.price}
        </div>
      </div>
      {/* Back */}
      <div className="w-full h-full bg-[#f5f5f0] border-2 border-black p-4 flex flex-col items-center justify-center shadow-lg text-center">
        <div className="text-red-600 font-serif italic text-2xl mb-4 uppercase tracking-widest font-bold opacity-80">
          Mortgaged
        </div>
        <div className="font-serif italic text-xl mb-2">{property.name}</div>
        <div className="text-sm font-mono">MORTGAGE VALUE: ₹{property.mortgage}</div>
      </div>
    </FlippableCard>
  );
};

export const EventCard = ({ card, type }: { card: CardData; type: 'CHANCE' | 'COMMUNITY_CHEST' }) => {
  const isChance = type === 'CHANCE';
  return (
    <FlippableCard>
      {/* Front (Logo side) */}
      <div className={`w-full h-full border-4 border-black flex flex-col items-center justify-center shadow-lg ${isChance ? 'bg-orange-100' : 'bg-blue-100'}`}>
        {isChance ? <Sparkles size={80} className="text-orange-500 mb-4" /> : <Box size={80} className="text-blue-500 mb-4" />}
        <h3 className="font-serif italic font-black text-3xl uppercase tracking-tighter text-center px-4">
          {isChance ? 'Nalla Naal' : 'Anjara Petti'}
        </h3>
      </div>
      {/* Back (Text side) */}
      <div className="w-full h-full bg-white border-2 border-black p-6 flex flex-col items-center justify-center shadow-lg text-center">
        <div className="mb-4">
          {isChance ? <Sparkles size={24} className="text-orange-500" /> : <Box size={24} className="text-blue-500" />}
        </div>
        <p className="font-serif italic text-lg leading-snug">
          "{card.text}"
        </p>
        <div className="mt-8 text-[10px] font-mono uppercase tracking-widest opacity-30">
          {isChance ? 'Nalla Naal' : 'Anjara Petti'}
        </div>
      </div>
    </FlippableCard>
  );
};
