
import React, { useRef, useEffect } from 'react';
import { KLIItem, Language, VRAState } from '../systemTypes';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Sparkles, Brain, Loader2, Copy, Network, Share2 } from 'lucide-react';
import { UI_TEXT } from '../data/locales';
import { playSFX } from '../services/audioService';

interface KLIRepositoryProps {
  items: KLIItem[];
  collapsed?: boolean;
  onToggle?: () => void;
  lang: Language;
  vraState: VRAState; 
  onItemClick?: (text: string) => void;
}

const KLIRepository: React.FC<KLIRepositoryProps> = ({ items, collapsed = false, onToggle, lang, vraState, onItemClick }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = UI_TEXT[lang];

  const isProcessing = vraState === VRAState.Weaving || vraState === VRAState.Collapsing;
  const isScanning = vraState === VRAState.ResonanceScan;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [items]);

  const handleCopy = (text: string) => {
      if (onItemClick) {
          onItemClick(text);
          playSFX('click');
      } else {
          navigator.clipboard.writeText(text);
          playSFX('success');
      }
  };

  // --- COLLAPSED VIEW ---
  if (collapsed) {
    return (
        <div className="h-full w-full flex flex-col items-center py-4 overflow-hidden bg-slate-950 border-l border-slate-700 relative">
            {(isProcessing || isScanning) && (
                <div className="absolute inset-0 bg-neon-emerald/5 animate-pulse pointer-events-none" />
            )}

            <button 
                onClick={onToggle}
                className={`relative p-3 rounded-xl mb-4 border shadow-lg transition-all group z-10
                    ${isProcessing 
                        ? 'bg-slate-900 border-neon-emerald text-neon-emerald shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-neon-emerald hover:border-neon-emerald'}`}
                title={t.titles.kli_repo}
            >
                {isProcessing ? <Loader2 size={22} className="animate-spin" /> : <Network size={22} className="group-hover:scale-110 transition-transform" />}
                
                {items.length > 0 && !isProcessing && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-neon-emerald text-slate-900 text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-slate-950">
                        {items.length}
                    </span>
                )}
            </button>
            
            <div className="flex-1 flex flex-col gap-3 items-center w-full px-2 overflow-y-auto scrollbar-hide py-2 z-10">
                {items.slice(-15).reverse().map((item, idx) => (
                    <div key={item.id} className="relative group">
                        {/* Connecting Line */}
                        {idx < items.length - 1 && <div className="absolute left-1/2 top-full h-3 w-[1px] bg-slate-800 -translate-x-1/2" />}
                        
                        <motion.div 
                            initial={{ scale: 0 }} animate={{ scale: 1 }}
                            onClick={() => handleCopy(item.insight)}
                            className={`w-3 h-3 rotate-45 rounded-sm transition-all cursor-pointer group relative ${idx === 0 ? 'bg-neon-emerald shadow-[0_0_8px_rgba(52,211,153,0.8)] border border-white' : 'bg-slate-900 border border-neon-emerald/50 hover:bg-neon-emerald'}`}
                        >
                        </motion.div>
                        <div className="absolute right-6 top-1/2 -translate-y-1/2 bg-slate-900 border border-slate-600 px-3 py-1.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-[200px] truncate text-white shadow-xl">
                            {item.insight}
                        </div>
                    </div>
                ))}
            </div>
            
             <div className="mt-auto text-slate-500 p-2 z-10">
                <Share2 size={20} className={isScanning ? "animate-pulse text-neon-emerald" : ""} />
             </div>
        </div>
    );
  }

  // --- EXPANDED VIEW (THE LATTICE) ---
  return (
    <div className="h-full w-full flex flex-col overflow-hidden bg-slate-950 border-l border-slate-700 relative">
      
      {/* Background Matrix */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.03)_0%,rgba(0,0,0,0)_70%)] pointer-events-none" />

      {/* Header */}
      <div className="h-14 border-b border-slate-700 flex items-center px-4 bg-slate-950 shrink-0 gap-3 justify-between z-10">
        <div className="flex items-center gap-3">
             <button 
                onClick={onToggle}
                className="p-2 bg-neon-emerald/10 rounded-lg hover:bg-neon-emerald/20 transition-colors cursor-pointer group border border-transparent hover:border-neon-emerald/30"
                title="Collapse Sidebar"
            >
                <Network className="w-4 h-4 text-neon-emerald group-hover:scale-90 transition-transform" />
            </button>
            <div>
                <h2 className="text-sm font-mono text-white font-bold uppercase tracking-widest whitespace-nowrap">{t.titles.kli_repo}</h2>
                <div className="flex items-center gap-2">
                    <p className="text-[10px] text-slate-400 font-mono font-bold">AXIOMATIC LATTICE</p>
                    {isProcessing && <span className="text-[9px] text-neon-emerald animate-pulse font-mono">:: CRYSTALLIZING</span>}
                </div>
            </div>
        </div>
        <div className={`border px-2.5 py-1 rounded transition-colors ${isProcessing ? 'bg-neon-emerald/20 border-neon-emerald text-neon-emerald' : 'bg-slate-900 border-slate-700 text-slate-400'}`}>
             <span className="text-xs font-mono font-bold">{items.length}</span>
        </div>
      </div>

      {/* Crystallization Animation */}
      <AnimatePresence>
        {(isProcessing || isScanning) && (
            <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-neon-emerald/5 border-b border-neon-emerald/20 overflow-hidden shrink-0"
            >
                <div className="p-3 flex items-center gap-3">
                    <Loader2 className="animate-spin text-neon-emerald" size={16} />
                    <span className="text-[10px] font-mono text-neon-emerald tracking-wider">EXTRACTING PROTO-AXIOM...</span>
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      {/* The Lattice Content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-0 relative scrollbar-thin scrollbar-thumb-slate-700 hover:scrollbar-thumb-slate-600 z-10">
         {items.length === 0 && !isProcessing && (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 p-8 text-center opacity-70">
                 <Network className="w-16 h-16 mb-4 opacity-30 text-neon-emerald" />
                 <span className="text-xs font-mono font-bold text-slate-500">LATTICE EMPTY</span>
                 <p className="text-[10px] text-slate-600 mt-2 max-w-[180px] leading-relaxed font-mono">
                     Proto-Axioms will emerge here. They represent the recursive logic before the source.
                 </p>
             </div>
         )}

         <div className="relative border-l border-slate-800 ml-3 py-2 space-y-6">
            <AnimatePresence mode='popLayout'>
                {items.map((item) => (
                    <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        layout
                        className="group relative pl-6"
                    >
                        {/* Connector Node */}
                        <div className="absolute -left-[5px] top-4 w-2.5 h-2.5 bg-slate-950 border border-neon-emerald rotate-45 z-10 shadow-[0_0_10px_rgba(52,211,153,0.3)] group-hover:bg-neon-emerald transition-colors" />
                        <div className="absolute -left-[1px] top-4 w-6 h-[1px] bg-slate-800 group-hover:bg-neon-emerald/50 transition-colors" />
                        
                        <div 
                            onClick={() => handleCopy(item.insight)}
                            className="bg-slate-900/80 border border-slate-700/60 rounded-sm p-3 hover:bg-slate-800 hover:border-neon-emerald/40 transition-all duration-300 cursor-pointer backdrop-blur-sm group-hover:translate-x-1 relative overflow-hidden"
                        >
                            <div className="flex justify-between items-center mb-2 pb-1 border-b border-slate-800/50">
                                <span className="text-[9px] font-mono text-neon-emerald/80 font-bold tracking-wider flex items-center gap-1">
                                    AXIOM::{item.id.slice(-4)}
                                </span>
                                <span className="text-[9px] font-mono text-slate-600">
                                    {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </span>
                            </div>
                            
                            {/* The Proto-Axiom Content */}
                            <p className="text-xs text-slate-200 font-mono leading-relaxed group-hover:text-white break-words">
                                {item.insight}
                            </p>
                            
                            <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 hover:text-neon-emerald">
                                <Copy size={12} />
                            </div>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
         </div>
      </div>
      
       {/* Footer */}
      <div className="p-3 border-t border-slate-700 bg-slate-900 shrink-0 z-10">
        <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 px-1 font-bold">
            <span className={isProcessing ? "text-neon-emerald animate-pulse" : ""}>
                STATE: {isProcessing ? 'CRYSTALLIZING' : 'STABLE'}
            </span>
            <span className="flex items-center gap-1.5 text-neon-emerald">
                <Network size={10} />
                LINKED
            </span>
        </div>
      </div>
    </div>
  );
};

export default KLIRepository;
