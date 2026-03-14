import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search } from 'lucide-react';

interface MagnifierGlassProps {
  active: boolean;
  children: React.ReactNode;
}

export const MagnifierGlass: React.FC<MagnifierGlassProps> = ({ active, children }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!active) return;
      
      setMousePos({
        x: e.clientX,
        y: e.clientY
      });

      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const isInside = (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom
        );
        setIsHovering(isInside);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [active]);

  const zoom = 2;
  const size = 180;

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-full"
    >
      {/* Original Content */}
      <div className="w-full h-full">
        {children}
      </div>

      {/* Magnifier Glass */}
      <AnimatePresence>
        {active && isHovering && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            className="fixed pointer-events-none z-[9999] rounded-full border-4 border-white shadow-[0_0_20px_rgba(0,0,0,0.3)] overflow-hidden bg-white"
            style={{
              left: mousePos.x - size / 2,
              top: mousePos.y - size / 2,
              width: size,
              height: size,
            }}
          >
            <div 
              className="absolute"
              style={{
                width: containerRef.current?.clientWidth,
                height: containerRef.current?.clientHeight,
                transform: `scale(${zoom})`,
                transformOrigin: '0 0',
                left: -(mousePos.x - (containerRef.current?.getBoundingClientRect().left || 0)) * zoom + size / 2,
                top: -(mousePos.y - (containerRef.current?.getBoundingClientRect().top || 0)) * zoom + size / 2,
              }}
            >
              {children}
            </div>
            
            {/* Glass effect overlay */}
            <div className="absolute inset-0 rounded-full border-inner border-white/20 shadow-inner pointer-events-none" />
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
