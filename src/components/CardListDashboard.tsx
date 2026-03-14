import React from 'react';
import { Card as CardData } from '../data/monopolyData';
import { X, Sparkles, Landmark } from 'lucide-react';

interface CardListDashboardProps {
  title: string;
  cards: CardData[];
  type: 'CHANCE' | 'COMMUNITY_CHEST';
  onClose: () => void;
}

export const CardListDashboard: React.FC<CardListDashboardProps> = ({ title, cards, type, onClose }) => {
  return (
    <div className="w-full max-w-2xl bg-white border-4 border-black p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
      <div className="flex justify-between items-center mb-8 border-b-4 border-black pb-4">
        <div className="flex items-center gap-3">
          {type === 'CHANCE' ? <Sparkles size={32} className="text-orange-500" /> : <Landmark size={32} className="text-blue-500" />}
          <h2 className="text-3xl font-serif italic font-black">{title}</h2>
        </div>
        <button 
          onClick={onClose} 
          className="p-2 hover:bg-black/5 rounded-full transition-colors"
        >
          <X size={24} />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((card, index) => (
          <div 
            key={index}
            className={`p-4 border-2 rounded-2xl flex flex-col gap-2 ${
              type === 'CHANCE' ? 'bg-orange-50 border-orange-100' : 'bg-blue-50 border-blue-100'
            }`}
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">Card #{index + 1}</span>
              <span className="text-xl">{type === 'CHANCE' ? '📅' : '🍱'}</span>
            </div>
            <p className="font-bold text-sm leading-tight">{card.text}</p>
            {card.description && (
              <p className="text-[10px] opacity-60 italic">{card.description}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
