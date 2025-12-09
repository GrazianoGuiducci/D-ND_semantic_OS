
import React, { useRef, useEffect, useState } from 'react';
import { KLIItem, Language, VRAState } from '../systemTypes';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Loader2, Network, Share2, CornerDownRight, Search, Download, Trash2, X } from 'lucide-react';
import { UI_TEXT } from '../data/locales';
import { playSFX } from '../services/audioService';

interface KLIRepositoryProps {
  items: KLIItem[];
  collapsed?: boolean;
  onToggle?: () => void;
  lang: Language;
  vraState: VRAState; 
  onItemClick?: (text: string) => void;
  onDeleteItem?: (id: string) => void;
}

const KLIRepository: React.FC<KLIRepositoryProps> = ({ items, collapsed = false, onToggle, lang, vraState, onItemClick, onDeleteItem }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = UI_TEXT[lang];
  
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const isProcessing = vraState === VRAState.Weaving || vraState === VRAState.Collapsing;
  const isScanning = vraState === VRAState.ResonanceScan;

  useEffect(() => {
    if (scrollRef.current && !searchQuery) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [items, searchQuery]);

  const handleReference = (text: string) => {
      playSFX('click');
      if (onItemClick) {
          onItemClick(text);
      }
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      playSFX('error'); // Destructive sound
      if (onDeleteItem) {
          onDeleteItem(id);
      }
  };

  const handleExport = () => {
      playSFX('success');
      const dataStr = JSON.stringify(items, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `DND_AXIOMS_${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
  };

  const filteredItems = items.filter(item => 
      item.insight.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
                        
                        <motion.button 
                            initial={{ scale: 0 }} animate={{ scale: 1 }}
                            onClick={() => handleReference(item.insight)}
                            className={`w-3 h-3 rotate-45 rounded-sm transition-all cursor-pointer group relative ${idx === 0 ? 'bg-neon-emerald shadow-[0_0_8px_rgba(52,211,153,0.8)] border border-white' : 'bg-slate-900 border border-neon-emerald/50 hover:bg-neon-emerald'}`}
                        />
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
      <div className="flex flex-col border-b border-slate-700 bg-slate-950 z-10 shrink-0">
          <div className="h-14 flex items-center px-4 justify-between gap-3">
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
                        {isProcessing && <span className="text-[9px] text-neon-emerald animate-pulse font-mono">:: {t.kli.crystallizing}</span>}
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-1">
                <button onClick={handleExport} className="p-2 text-slate-400 hover:text-neon-emerald hover:bg-slate-900 rounded-lg transition-colors" title={t.kli.export}>
                    <Download size={16} />
                </button>
                <button onClick={() => setShowSearch(!showSearch)} className={`p-2 rounded-lg transition-colors ${showSearch ? 'text-neon-emerald bg-slate-900' : 'text-slate-400 hover:text-white'}`}>
                    <Search size={16} />
                </button>
            </div>
          </div>

          {/* Search Bar */}
          <AnimatePresence>
              {showSearch && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }} 
                    animate={{ height: 'auto', opacity: 1 }} 
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden px-4 pb-3"
                  >
                      <div className="relative">
                          <input 
                            type="text" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={t.kli.search_placeholder}
                            className="w-full bg-slate-900 border border-slate-700 rounded-md px-8 py-1.5 text-xs text-white focus:outline-none focus:border-neon-emerald/50"
                          />
                          <Search size={12} className="absolute left-2.5 top-2 text-slate-500" />
                          {searchQuery && (
                              <button onClick={() => setSearchQuery("")} className="absolute right-2 top-2 text-slate-500 hover:text-white">
                                  <X size={12} />
                              </button>
                          )}
                      </div>
                  </motion.div>
              )}
          </AnimatePresence>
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
                    <span className="text-[10px] font-mono text-neon-emerald tracking-wider">{t.kli.extracting}</span>
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      {/* The Lattice Content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-0 relative scrollbar-thin scrollbar-thumb-slate-700 hover:scrollbar-thumb-slate-600 z-10 pb-20">
         {items.length === 0 && !isProcessing && (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 p-8 text-center opacity-70">
                 <Network className="w-16 h-16 mb-4 opacity-30 text-neon-emerald" />
                 <span className="text-xs font-mono font-bold text-slate-500">{t.kli.empty_title}</span>
                 <p className="text-[10px] text-slate-600 mt-2 max-w-[180px] leading-relaxed font-mono">
                     {t.kli.empty_desc}
                 </p>
             </div>
         )}

         <div className="relative border-l border-slate-800 ml-3 py-2 space-y-6">
            <AnimatePresence mode='popLayout'>
                {filteredItems.map((item) => (
                    <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        layout
                        className="group relative pl-6"
                    >
                        {/* Connector Node */}
                        <div className="absolute -left-[5px] top-4 w-2.5 h-2.5 bg-slate-950 border border-neon-emerald rotate-45 z-10 shadow-[0_0_10px_rgba(52,211,153,0.3)] group-hover:bg-neon-emerald transition-colors" />
                        <div className="absolute -left-[1px] top-4 w-6 h-[1px] bg-slate-800 group-hover:bg-neon-emerald/50 transition-colors" />
                        
                        <div 
                            onClick={() => handleReference(item.insight)}
                            className="bg-slate-900/80 border border-slate-700/60 rounded-lg p-3 hover:bg-slate-800 hover:border-neon-emerald/40 transition-all duration-300 cursor-pointer backdrop-blur-sm group-hover:translate-x-1 relative overflow-hidden group/card shadow-sm hover:shadow-lg"
                        >
                            <div className="flex justify-between items-center mb-2 pb-1 border-b border-slate-800/50">
                                <span className="text-[9px] font-mono text-neon-emerald/80 font-bold tracking-wider flex items-center gap-1">
                                    AXIOM::{item.id.slice(-4)}
                                </span>
                                <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-mono text-slate-600">
                                        {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </span>
                                    {onDeleteItem && (
                                        <button 
                                            onClick={(e) => handleDelete(e, item.id)}
                                            className="opacity-0 group-hover/card:opacity-100 p-1 text-slate-600 hover:text-red-400 transition-opacity"
                                            title={t.kli.delete}
                                        >
                                            <Trash2 size={10} />
                                        </button>
                                    )}
                                </div>
                            </div>
                            
                            {/* The Proto-Axiom Content - Visually clamped but data is full */}
                            <p className="text-[10px] text-slate-300 font-mono leading-relaxed group-hover:text-white break-words line-clamp-6 group-hover:line-clamp-none transition-all">
                                {item.insight}
                            </p>
                            
                            <div className="mt-2 flex items-center gap-1 text-[9px] font-bold text-slate-500 opacity-0 group-hover/card:opacity-100 transition-opacity uppercase tracking-wider">
                                <CornerDownRight size={10} /> REFERENCE IN CHAT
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
                {t.kli.state_label} {isProcessing ? t.kli.crystallizing : t.kli.stable}
            </span>
            <span className="flex items-center gap-1.5 text-neon-emerald">
                <Network size={10} />
                {t.kli.linked}
            </span>
        </div>
      </div>
    </div>
  );
};

export default KLIRepository;
