import { motion } from 'motion/react';

interface TokenProps {
  name: string;
  icon: string;
  color: string;
}

export const TokenPiece = ({ name, icon, color }: TokenProps) => {
  return (
    <div className="flex flex-col items-center gap-4 group">
      <div className="relative w-24 h-24 flex items-center justify-center">
        {/* Base/Shadow */}
        <div className="absolute bottom-0 w-16 h-4 bg-black/20 rounded-full blur-sm" />
        
        {/* The Piece */}
        <motion.div 
          whileHover={{ y: -10, scale: 1.1 }}
          className="relative z-10 flex flex-col items-center"
        >
          {/* Head/Icon Container */}
          <div 
            className="w-16 h-16 rounded-full border-4 border-black flex items-center justify-center text-3xl shadow-xl transition-transform group-hover:rotate-12"
            style={{ backgroundColor: color }}
          >
            {icon}
          </div>
          
          {/* Neck */}
          <div className="w-6 h-4 bg-black -mt-1" />
          
          {/* Base */}
          <div 
            className="w-20 h-6 border-4 border-black rounded-full -mt-1 shadow-lg"
            style={{ backgroundColor: color }}
          />
        </motion.div>
      </div>
      
      <div className="text-center">
        <span className="font-serif italic text-sm font-bold block">{name}</span>
        <span className="text-[10px] uppercase tracking-widest opacity-40">Moveable Token</span>
      </div>
    </div>
  );
};

export const TOKENS = [
  { name: "Filter Coffee Set", icon: "☕", color: "#8B4513" }, // Brown
  { name: "Cricket Bat", icon: "🏏", color: "#FFD700" }, // Gold
  { name: "Jallikattu Bull", icon: "🐂", color: "#A52A2A" }, // Brownish Red
  { name: "Mango", icon: "🥭", color: "#FF8C00" }, // Dark Orange
  { name: "Biriyani Bucket", icon: "🥘", color: "#DEB887" }, // BurlyWood
];
