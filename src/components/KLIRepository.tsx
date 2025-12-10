
import React, { useMemo } from 'react';
import { UnifiedAxiom, Language, VRAState, AxiomType, EvolutionMatrix } from '../systemTypes';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Loader2, Network, Shield, Zap, Book, Box, Fingerprint, Activity, GitCommit, Search, Binary, Sigma, ArrowDown, HelpCircle } from 'lucide-react';
import { UI_TEXT } from '../data/locales';
import { playSFX } from '../services/audioService';

interface KLIRepositoryProps {
  unifiedAxiom: UnifiedAxiom; 
  matrixState?: EvolutionMatrix; 
  collapsed?: boolean;
  onToggle?: () => void;
  lang: Language;
  vraState: VRAState; 
  onItemClick?: (text: string) => void;
  onDeleteItem?: (id: string) => void;
}

// VISUAL CONFIG
const AXIOM_STYLES: Record<AxiomType | string, { color: string, icon: any, border: string, bg: string }> = {
    'RULE': {
        color: 'text-red-500',
        bg: 'bg-red-500',
        icon: Shield,
        border: 'border-red-900',
    },
    'PATTERN': {
        color: 'text-cyan-400',
        bg: 'bg-cyan-400',
        icon: Zap,
        border: 'border-cyan-900',
    },
    'METHOD': {
        color: 'text-purple-400',
        bg: 'bg-purple-400',
        icon: Book,
        border: 'border-purple-900',
    },
    'GENERAL': {
        color: 'text-emerald-400',
        bg: 'bg-emerald-400',
        icon: Box,
        border: 'border-emerald-900',
    }
};

const KLIRepository: React.FC<KLIRepositoryProps> = ({ unifiedAxiom, matrixState, collapsed = false, onToggle, lang, vraState, onItemClick }) => {
  const t = UI_TEXT[lang];
  const isEvolving = vraState === VRAState.Evolving;
  
  const style = AXIOM_STYLES[unifiedAxiom?.dominantType || 'GENERAL'];
  const Icon = style.icon;

  const handleReference = () => {
      if (unifiedAxiom.content && onItemClick) {
          playSFX('click');
          onItemClick(unifiedAxiom.content);
      }
  };

  // --- DYNAMIC FORMULA EVOLUTION ---
  const getEvolvingFormula = (axiom: UnifiedAxiom) => {
      const t = axiom.iteration;
      if (t === 0) return "Φ_0 = ∇ • E"; 
      
      const type = axiom.dominantType;
      switch (type) {
          case 'RULE': return `R_{${t}} = \\oint_{\\partial\\Sigma} \\mathbf{J} \\cdot d\\mathbf{S}`;
          case 'PATTERN': return `R_{${t}} = \\sum_{k=0}^{${t}} \\alpha_k \\Psi_k(x)`;
          case 'METHOD': return `R_{${t}} = \\mathcal{H} [ \\hat{f}(\\omega) ]_{${t}}`;
          default: return `R(t+${t}) = \\int \\Phi(x) dx`;
      }
  };

  const currentFormula = getEvolvingFormula(unifiedAxiom);

  // --- CLICK HANDLER FOR FORMULA EVOLUTION ---
  const handleFormulaClick = () => {
      playSFX('click');
      if (onItemClick) {
          // Inietta il comando di Conseguenzialità Esponenziale
          onItemClick(`>> EVOLUZIONE_MATEMATICA :: [ ${currentFormula} ] :: APPLICA CONSEGUENZIALITÀ ESPONENZIALE`);
      }
  };

  // --- COLLAPSED VIEW (RIGHT SIDEBAR) ---
  if (collapsed) {
    return (
        <div className="h-full w-full flex flex-col items-center py-6 overflow-hidden bg-slate-950 border-l border-slate-700 relative">
            <button 
                onClick={onToggle}
                className={`relative p-3 rounded-xl mb-4 border shadow-lg transition-all group z-10
                    ${isEvolving 
                        ? 'bg-slate-900 border-neon-cyan text-neon-cyan shadow-[0_0_25px_rgba(34,211,238,0.5)] animate-pulse' 
                        : `bg-slate-900 ${style.border} ${style.color}`}`}
            >
                {isEvolving ? <Loader2 size={22} className="animate-spin" /> : <Database size={22} className="group-hover:scale-110 transition-transform" />}
                
                {unifiedAxiom.iteration > 0 && !isEvolving && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-slate-800 text-white text-[9px] font-bold rounded-full flex items-center justify-center border border-slate-600">
                        {unifiedAxiom.iteration}
                    </span>
                )}

                {/* TOOLTIP: POINTING LEFT (INWARDS) */}
                <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-slate-950 border border-slate-700 p-2 rounded-lg text-right opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-[999] shadow-2xl w-40 flex flex-col gap-1 before:content-[''] before:absolute before:left-full before:top-1/2 before:-translate-y-1/2 before:border-8 before:border-transparent before:border-l-slate-700">
                    <span className={`text-[10px] font-bold font-mono uppercase ${style.color}`}>{t.titles.kli_repo}</span>
                    <span className="text-[9px] text-slate-400 leading-tight">Visualizing the probabilistic collapse of intent.</span>
                </div>
            </button>
            
            {/* Visual Indicator of the Singularity */}
            <div className="flex-1 flex flex-col items-center justify-center gap-1 opacity-20">
                {Array.from({length: 5}).map((_, i) => (
                    <div key={i} className={`w-1 h-1 rounded-full ${style.bg}`} style={{ opacity: 1 - (i * 0.2) }} />
                ))}
                <div className={`w-[1px] h-full ${style.bg} opacity-20`} />
            </div>
        </div>
    );
  }

  // --- MATRIX GENERATION ---
  const matrixCells = useMemo(() => {
      if (matrixState?.cells) return matrixState.cells;
      const cells = [];
      for(let i=0; i<64; i++) {
          const seed = (unifiedAxiom.iteration * i * 13) % 100;
          cells.push({ x: i%8, y: Math.floor(i/8), value: seed/100, active: seed > 50 });
      }
      return cells;
  }, [matrixState, unifiedAxiom.iteration]);

  // --- EXPANDED VIEW ---
  return (
    <div className="h-full w-full flex flex-col overflow-hidden bg-slate-950 border-l border-slate-700 relative font-mono">
      
      {/* HEADER */}
      <div className="flex flex-col border-b border-slate-800 bg-slate-900/80 z-20 shrink-0 backdrop-blur-md">
          <div className="h-16 flex items-center px-5 justify-between gap-3">
            <div className="flex items-center gap-3">
                <button 
                    onClick={onToggle}
                    className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer group border border-slate-700"
                    title="Collapse"
                >
                    <Network className={`w-5 h-5 ${style.color} group-hover:scale-90 transition-transform`} />
                </button>
                <div>
                    <h2 className="text-xs font-bold text-white uppercase tracking-widest whitespace-nowrap flex items-center gap-2">
                        {t.titles.kli_repo} <span className="text-[9px] px-1.5 py-0.5 bg-slate-800 rounded text-slate-400">v3.1</span>
                    </h2>
                    <div className="flex items-center gap-2">
                        <p className="text-[10px] text-slate-500 font-bold tracking-wide">PROBABILISTIC ENGINE</p>
                    </div>
                </div>
            </div>
            
            <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 rounded border border-slate-800" title="Axiom Iteration">
                <GitCommit size={12} className="text-slate-500" />
                <span className="text-xs font-bold text-white">{unifiedAxiom.iteration}</span>
            </div>
          </div>
      </div>

      {/* --- CONTENT LAYOUT --- */}
      <div className="relative flex-1 flex flex-col items-center overflow-y-auto overflow-x-hidden px-6 pt-8 pb-6">
          
          <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" 
               style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
          </div>

          {/* 1. TOP SECTION: THE MATRIX */}
          <div className="w-full flex flex-col items-center shrink-0 relative z-10">
                <div className="relative w-full aspect-square max-w-[260px] bg-slate-900/50 border border-slate-700 rounded-lg p-1.5 shadow-2xl group">
                    {/* HUD Elements */}
                    <div className="absolute -top-6 left-0 text-[9px] text-slate-500 flex gap-4 font-bold tracking-wider">
                        <span>DIM: 8x8</span>
                        <span>ENT: {(1 - unifiedAxiom.coherence).toFixed(3)}</span>
                    </div>
                    <div className="absolute -top-6 right-0 text-[9px] text-slate-500 font-mono">
                        t = {Date.now().toString().slice(-6)}
                    </div>

                    <div className="grid grid-cols-8 grid-rows-8 gap-px w-full h-full bg-slate-900 border border-black/50">
                        {matrixCells.slice(0, 64).map((cell, i) => (
                            <motion.div
                                key={i}
                                initial={false}
                                animate={{
                                    backgroundColor: isEvolving 
                                        ? ['#fff', '#000'] 
                                        : cell.value > 0.8 
                                            ? style.color.includes('cyan') ? '#22d3ee' : style.color.includes('purple') ? '#c084fc' : style.color.includes('red') ? '#f87171' : '#34d399'
                                            : cell.value > 0.4 
                                                ? '#1e293b' 
                                                : '#0f172a',
                                    opacity: cell.value
                                }}
                                transition={{ duration: isEvolving ? 0.2 : 1.5 }}
                                className="w-full h-full relative"
                            >
                                {cell.value > 0.9 && (
                                    <div className="absolute inset-0 bg-white/20 animate-pulse" />
                                )}
                            </motion.div>
                        ))}
                    </div>
                </div>
          </div>

          {/* 2. MIDDLE SECTION: CONNECTED PIPELINE */}
          <div className="flex flex-col items-center z-20 -mt-1">
                {/* Data Stream Line from Matrix */}
                <div className="h-6 w-[2px] bg-slate-800 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-slate-500 animate-matrix-scan" />
                </div>
                
                {/* The Formula Node (Connected & Clickable) */}
                <button 
                    onClick={handleFormulaClick}
                    className="bg-slate-950 border border-slate-700 px-4 py-2 rounded-full text-[10px] text-slate-300 font-mono shadow-xl flex items-center gap-2 hover:border-neon-cyan hover:text-neon-cyan transition-all cursor-pointer group/formula z-30 active:scale-95"
                >
                    <Sigma size={10} className="text-slate-500 group-hover/formula:text-neon-cyan transition-colors" />
                    <span className="tracking-wide font-bold">{currentFormula}</span>
                    
                    {/* Tooltip for Formula */}
                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 p-2 bg-black border border-slate-700 rounded text-[9px] text-slate-400 opacity-0 group-hover/formula:opacity-100 transition-opacity pointer-events-none text-center shadow-xl">
                        Click to Trigger Exponential Mathematical Evolution.
                    </div>
                </button>

                {/* Data Stream Line to Card */}
                <div className="h-6 w-[2px] bg-slate-800 relative overflow-hidden">
                     <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-slate-500 to-transparent opacity-50" />
                </div>
          </div>

          {/* 3. BOTTOM SECTION: AXIOM CARD (Physically Linked) */}
          <div className="w-full relative z-10 shrink-0 pb-6 flex-1 flex flex-col">
             <motion.div 
                layoutId="unified-core"
                className="w-full relative group cursor-pointer"
                onClick={handleReference}
             >
                <div className={`relative w-full rounded-xl bg-slate-900/90 border ${style.border} p-6 shadow-2xl backdrop-blur-md overflow-hidden transition-all duration-300 hover:border-opacity-100 hover:-translate-y-1`}>
                    
                    <div className={`absolute inset-0 ${style.bg} opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-500`} />
                    
                    {/* Card Header */}
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5 relative z-20">
                        <div className="flex items-center gap-2">
                            <Icon size={16} className={style.color} />
                            <span className={`text-[10px] font-bold tracking-widest uppercase ${style.color}`}>
                                {unifiedAxiom.iteration === 0 ? "PROTO-RULE" : `${unifiedAxiom.dominantType} NODE`}
                            </span>
                        </div>
                        <div className="flex items-center gap-1 text-[9px] text-slate-600">
                            <Binary size={10} /> {matrixState?.id.slice(-4) || 'NULL'}
                        </div>
                    </div>

                    {/* Card Text */}
                    <div className="relative z-20 min-h-[80px] flex items-center justify-center">
                        <p className="text-xs font-sans leading-loose text-slate-300 text-center font-medium drop-shadow-md">
                            "{unifiedAxiom.content}"
                        </p>
                    </div>

                    {/* Coherence Footer */}
                    <div className="mt-6 flex flex-col gap-1.5">
                        <div className="flex justify-between text-[8px] text-slate-500 font-bold tracking-wider uppercase">
                            <span>Logic Coherence</span>
                            <span>{(unifiedAxiom.coherence * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                            <motion.div 
                                className={`h-full ${style.bg}`} 
                                initial={{ width: 0 }}
                                animate={{ width: `${unifiedAxiom.coherence * 100}%` }}
                            />
                        </div>
                    </div>

                </div>
             </motion.div>
          </div>

      </div>
      
      {/* Footer Info */}
      <div className="p-3 border-t border-slate-800 text-center bg-slate-900/50 backdrop-blur-sm z-20 shrink-0">
          <p className="text-[9px] text-slate-500 font-medium tracking-tight">
              Axiomatic Nucleus Formalized.
          </p>
      </div>

    </div>
  );
};

export default KLIRepository;
