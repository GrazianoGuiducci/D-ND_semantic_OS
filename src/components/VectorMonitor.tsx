
import React, { useState, useEffect } from 'react';
import { ExpertVector, VRAState, Language } from '../systemTypes';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Cpu, Hexagon, HelpCircle, Microscope } from 'lucide-react';
import { UI_TEXT } from '../data/locales';
import { playSFX } from '../services/audioService';

interface VectorMonitorProps {
  vectors: ExpertVector[];
  vraState: VRAState;
  collapsed?: boolean;
  onOpenDocs?: () => void;
  onToggle?: () => void;
  onOpenLab?: (vector: ExpertVector) => void;
  lang: Language;
}

const VectorMonitor: React.FC<VectorMonitorProps> = ({ vectors, vraState, collapsed = false, onOpenDocs, onToggle, onOpenLab, lang }) => {
  const isProcessing = vraState === VRAState.Weaving || vraState === VRAState.ResonanceScan;
  const t = UI_TEXT[lang];

  const hideScrollbarStyle: React.CSSProperties = {
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
  };

  // --- COLLAPSED VIEW ---
  if (collapsed) {
    return (
      <div className="h-full w-full flex flex-col items-center py-6 gap-6 bg-slate-950 border-r border-slate-700">
         <button 
            onClick={onToggle}
            className="p-3 rounded-xl bg-slate-900 text-neon-cyan mb-2 border border-slate-700 shadow-lg shrink-0 hover:bg-slate-800 hover:border-neon-cyan transition-all group z-50 relative" 
            title={t.titles.expand_view}
         >
            <Hexagon size={22} className="group-hover:scale-110 transition-transform" />
         </button>
         
         <div 
            className="flex-1 w-full flex flex-col items-center gap-5 py-4 overflow-visible"
            style={hideScrollbarStyle}
         >
            <style>{`
              .no-scrollbar::-webkit-scrollbar {
                display: none;
              }
            `}</style>

            {vectors.map(v => (
                <div key={v.id} className="relative group shrink-0 w-10 h-10 flex items-center justify-center z-50">
                    <motion.button
                        layoutId={`vector-icon-${v.id}`}
                        onClick={() => onOpenLab && onOpenLab(v)}
                        className={`absolute inset-0 rounded-xl flex items-center justify-center border-2 transition-all duration-300 ${
                            v.active 
                            ? 'border-white bg-slate-800 opacity-100 shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
                            : 'border-slate-600 bg-slate-900 opacity-60 grayscale hover:opacity-100 hover:grayscale-0 hover:bg-slate-800 hover:border-slate-400'
                        }`}
                        animate={isProcessing && v.active ? { 
                            borderColor: ['rgba(255,255,255,1)', v.color.replace('text-', 'rgba(') + ',1)', 'rgba(255,255,255,1)'],
                            scale: [1, 1.1, 1],
                        } : {}}
                    >
                        {/* Mini Cortex Grid */}
                        <div className="grid grid-cols-2 gap-0.5">
                            <div className={`w-1 h-1 rounded-sm ${v.color.replace('text-', 'bg-')} ${isProcessing && v.active ? 'animate-pulse' : ''}`} />
                            <div className={`w-1 h-1 rounded-sm ${v.color.replace('text-', 'bg-')} opacity-50`} />
                            <div className={`w-1 h-1 rounded-sm ${v.color.replace('text-', 'bg-')} opacity-50`} />
                            <div className={`w-1 h-1 rounded-sm ${v.color.replace('text-', 'bg-')} ${isProcessing && v.active ? 'animate-pulse delay-75' : ''}`} />
                        </div>
                    </motion.button>
                    
                    {/* ENHANCED TOOLTIP (Left View) */}
                    <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-slate-950 border border-slate-700 p-2 rounded-lg text-left opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-[999] shadow-2xl w-48 flex flex-col gap-1 before:content-[''] before:absolute before:right-full before:top-1/2 before:-translate-y-1/2 before:border-8 before:border-transparent before:border-r-slate-700">
                        <span className={`text-[10px] font-bold font-mono uppercase ${v.color}`}>{v.name}</span>
                        <span className="text-[9px] text-slate-400 leading-tight">{v.description}</span>
                    </div>
                </div>
            ))}
         </div>

         {onOpenDocs && (
             <button 
                onClick={onOpenDocs}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg shrink-0 mb-2 z-50 relative group" 
             >
                 <HelpCircle size={20} />
                 {/* Tooltip */}
                 <div className="absolute left-full ml-3 top-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-[999]">
                     {t.titles.archives}
                 </div>
             </button>
         )}

         <div className="mt-auto text-slate-500 p-2 shrink-0 z-50">
             <Cpu size={20} />
         </div>
      </div>
    );
  }

  // --- EXPANDED VIEW (TENSOR BLADES) ---
  return (
    <div className="h-full w-full px-5 py-6 flex flex-col gap-5 overflow-hidden bg-slate-950 border-r border-slate-700">
      <div className="flex items-center gap-3 mb-2 border-b border-slate-700 pb-4 shrink-0 justify-between">
        <div className="flex items-center gap-3">
             <button 
                onClick={onToggle}
                className="p-2 bg-neon-cyan/10 rounded-lg hover:bg-neon-cyan/20 transition-colors cursor-pointer group border border-transparent hover:border-neon-cyan/30 relative"
             >
                <Hexagon className="w-5 h-5 text-neon-cyan group-hover:scale-90 transition-transform" />
                {/* TOOLTIP */}
                <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    {t.titles.collapse_view}
                </div>
            </button>
            <div>
                <h2 className="text-sm font-mono text-white font-bold uppercase tracking-widest whitespace-nowrap">{t.titles.active_vectors}</h2>
                <p className="text-[10px] text-slate-400 font-mono font-semibold tracking-wide">{t.status.online}</p>
            </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-4 overflow-y-auto overflow-x-hidden pr-3 scrollbar-thin scrollbar-thumb-slate-700 hover:scrollbar-thumb-slate-600 pb-10">
        <AnimatePresence>
        {vectors.map((vector) => {
          const isPulse = isProcessing && vector.active;
          
          return (
            <motion.button 
              key={vector.id}
              layout
              onClick={() => { playSFX('click'); onOpenLab && onOpenLab(vector); }}
              className={`relative w-full flex items-center gap-4 p-4 rounded-xl border-2 backdrop-blur-sm text-left transition-all group overflow-visible ${
                vector.active 
                ? 'border-white/50 bg-slate-800 shadow-lg' 
                : 'border-slate-700 bg-slate-900 opacity-80 hover:opacity-100 hover:bg-slate-800 hover:border-slate-500'
              }`}
              animate={isPulse ? { 
                  borderColor: ['rgba(100,116,139,1)', 'rgba(255,255,255,0.8)', 'rgba(100,116,139,1)'],
                  backgroundColor: ['rgba(30,41,59,1)', 'rgba(15,23,42,1)', 'rgba(30,41,59,1)']
              } : {}}
              transition={{ duration: 0.15 }}
            >
              {/* TENSOR BLADE / CORTEX GRID */}
              <div className={`w-12 h-12 shrink-0 rounded-lg bg-black/40 grid grid-cols-4 gap-0.5 p-1 border border-white/10 ${isPulse ? 'shadow-[0_0_10px_currentColor]' : ''} ${vector.color}`}>
                  {Array.from({ length: 16 }).map((_, i) => (
                      <div 
                        key={i} 
                        className={`rounded-sm transition-opacity duration-300 ${vector.color.replace('text-', 'bg-')} ${
                            vector.active 
                                ? (Math.random() > 0.5 ? 'opacity-100' : 'opacity-30') 
                                : 'opacity-20'
                        }`} 
                      />
                  ))}
              </div>

              <div className="flex-1 min-w-0 z-10">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-sm font-bold font-mono tracking-tight ${vector.color} group-hover:brightness-125`}>
                        {vector.name}
                    </span>
                    {vector.active && <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />}
                  </div>
                  
                  <p className="text-[10px] text-slate-400 leading-tight truncate group-hover:text-slate-200">
                    {vector.description}
                  </p>
              </div>

              {/* Lab Icon on Hover + TOOLTIP */}
              <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 z-20 flex flex-col items-end">
                  <Microscope size={16} />
                  <span className="text-[9px] font-mono mt-1 text-slate-400 whitespace-nowrap bg-black/80 px-1 rounded">{t.titles.open_lab}</span>
              </div>

              {/* Activity Bar - Absolute Positioned to prevent Layout Shift */}
              {vector.active && (
                <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-950/50">
                    <motion.div 
                        className={`h-full ${vector.color.replace('text-', 'bg-')}`}
                        animate={{ 
                            width: isProcessing ? ['0%', '100%', '0%'] : '100%',
                            x: isProcessing ? ['-100%', '0%', '100%'] : '0%'
                        }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    />
                </div>
              )}
              
              {/* Subtle Background Pulse when Active */}
              {vector.active && (
                  <div className={`absolute inset-0 ${vector.color.replace('text-', 'bg-')} opacity-5 pointer-events-none`} />
              )}

            </motion.button>
          );
        })}
        </AnimatePresence>
      </div>

      <div className="mt-auto pt-4 border-t border-slate-700 shrink-0 flex gap-2">
        <div className="flex-1 flex items-center gap-3 p-3 rounded-lg bg-slate-900 border border-slate-700">
          <Cpu className="w-5 h-5 text-slate-400" />
          <div className="flex flex-col">
              <span className="text-xs font-mono font-bold text-slate-300">KERNEL</span>
              <span className="text-[10px] font-mono text-slate-500 font-bold">SACS-PS v14.0</span>
          </div>
        </div>
        {onOpenDocs && (
             <button 
                onClick={onOpenDocs} 
                className="p-3 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-white hover:border-neon-cyan hover:bg-slate-800 transition-all shadow-sm group relative" 
             >
                 <HelpCircle size={22} />
                 {/* Tooltip */}
                 <div className="absolute left-2 bottom-full mb-2 w-32 bg-slate-950 border border-slate-700 p-2 rounded text-[9px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 text-center">
                     {t.titles.help}
                 </div>
             </button>
        )}
      </div>
    </div>
  );
};

export default VectorMonitor;
