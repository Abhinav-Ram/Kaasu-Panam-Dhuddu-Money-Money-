import React from 'react';
import { Info, Target, UserCheck, Home, Landmark, Trash2 } from 'lucide-react';

export const HowToPlay: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto bg-white border-4 border-black p-8 shadow-2xl space-y-12">
      <div className="border-b-4 border-black pb-6">
        <h2 className="text-5xl font-serif italic font-black flex items-center gap-4">
          <Info size={48} />
          How to Play
        </h2>
        <p className="text-sm uppercase tracking-[0.3em] opacity-40 mt-2">Official Rules of Kaasu, Panam, Dhuddu, Money Money!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <section className="space-y-4">
          <div className="flex items-center gap-3 text-indigo-600">
            <Target size={24} />
            <h3 className="text-xl font-bold uppercase tracking-widest">The Goal</h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            Be the last player standing with liquid money! Force your opponents into bankruptcy by strategically buying properties, building BHKs, and charging high rent.
          </p>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-3 text-emerald-600">
            <UserCheck size={24} />
            <h3 className="text-xl font-bold uppercase tracking-widest">Your Turn</h3>
          </div>
          <ul className="text-sm leading-relaxed text-slate-600 space-y-2 list-disc ml-4">
            <li>Roll the dice (Uruttu!) to move your token around Chennai.</li>
            <li>Land on unowned property? Buy it to build your empire.</li>
            <li>Land on someone else's? Pay rent immediately via TNPay.</li>
            <li>Roll doubles? Move again! But 3 doubles in a row sends you to Jail.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-3 text-amber-600">
            <Home size={24} />
            <h3 className="text-xl font-bold uppercase tracking-widest">Building BHKs</h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            Once you own all properties of a color set (a Monopoly), you can build BHKs (Houses). 
            4 BHKs can be upgraded to a Villa (Hotel). Rent increases exponentially with each BHK!
          </p>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-3 text-red-600">
            <Landmark size={24} />
            <h3 className="text-xl font-bold uppercase tracking-widest">Liquidating Assets</h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            If you run out of cash (Liquid Money), you must sell BHKs or mortgage properties to pay debts. 
            <strong>You cannot make payments that would result in negative cash.</strong>
          </p>
        </section>

        <section className="space-y-4 md:col-span-2 bg-slate-50 p-6 border-2 border-black/5 rounded-3xl">
          <div className="flex items-center gap-3 text-red-800">
            <Trash2 size={24} />
            <h3 className="text-xl font-bold uppercase tracking-widest">Bankruptcy</h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            If you cannot pay your debts even after selling everything, you must declare <strong>Bankruptcy</strong>. 
            All your remaining assets and cash are surrendered to the creditor (the player you owe or the bank). 
            You are then removed from the game.
          </p>
        </section>
      </div>

      <div className="pt-8 border-t border-black/10 text-center">
        <p className="text-[10px] uppercase tracking-[0.5em] opacity-30">Tamil Nadu Edition &copy; 2026</p>
      </div>
    </div>
  );
};
