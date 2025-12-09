
import React from 'react';
import { motion } from 'framer-motion';
import { VRAState, Language } from '../systemTypes';
import { UI_TEXT } from '../data/locales';

interface VRAVisualizerProps {
  state: VRAState;
  className?: string;
  isSpeaking?: boolean;
  lang?: Language;
}

const VRAVisualizer: React.FC<VRAVisualizerProps> = ({ state, className = "w-full h-full", isSpeaking = false, lang = 'en' }) => {
  const isIdle = state === VRAState.Idle;
  const isInput = state === VRAState.Input;
  const isScanning = state === VRAState.ResonanceScan;
  const isWeaving = state === VRAState.Weaving;
  const isCollapsing = state === VRAState.Collapsing;
  const isManifested = state === VRAState.Manifested;

  const t = UI_TEXT[lang].vra_states;
  const stateLabel = t[state] || state.replace('_', ' ');

  // Colors based on state
  let coreColor = '#1e293b'; // Idle
  let glowColor = 'rgba(255,255,255,0)';

  if (isInput) {
      coreColor = '#fbbf24'; // Amber/Gold
      glowColor = 'rgba(251, 191, 36, 0.4)';
  } else if (isScanning) {
      coreColor = '#06b6d4'; // Cyan
      glowColor = 'rgba(6, 182, 212, 0.4)';
  } else if (isWeaving) {
      coreColor = '#8b5cf6'; // Purple
      glowColor = 'rgba(139, 92, 246, 0.4)';
  } else if (isManifested) {
      coreColor = '#10b981'; // Emerald
  }

  // Override color if speaking (White/Cyan pulse for Voice)
  if (isSpeaking) {
      coreColor = '#22d3ee';
      glowColor = 'rgba(34, 211, 238, 0.8)';
  }

  return (
    <div className={`relative flex items-center justify-center aspect-square ${className}`}>
      {/* Outer Ring - Static Framework */}
      <div className="absolute inset-0 border border-slate-800 rounded-full opacity-30" />
      
      {/* Speaking Ripple Effect */}
      {isSpeaking && (
          <>
            <motion.div 
                className="absolute inset-0 border-2 border-neon-cyan/50 rounded-full"
                animate={{ scale: [1, 1.5], opacity: [0.8, 0] }}
                transition={{ duration: 0.8, repeat: Infinity, ease: "easeOut" }}
            />
            <motion.div 
                className="absolute inset-0 border border-white/30 rounded-full"
                animate={{ scale: [1, 1.8], opacity: [0.5, 0] }}
                transition={{ duration: 0.8, repeat: Infinity, ease: "easeOut", delay: 0.2 }}
            />
          </>
      )}

      {/* Input Ring (Pulse when user is active) */}
      {isInput && !isSpeaking && (
        <motion.div 
            className="absolute inset-0 border border-amber-400/50 rounded-full"
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      {/* Scanning Ring */}
      {(isScanning || isWeaving) && !isSpeaking && (
        <motion.div 
          className="absolute inset-0 border-2 border-dashed border-neon-cyan rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />
      )}

      {/* Weaving Ring - Counter Rotate */}
      {isWeaving && !isSpeaking && (
        <motion.div 
          className="absolute inset-2 border border-neon-purple rounded-full opacity-60"
          animate={{ rotate: -360, scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {/* Core - The Singularity */}
      <motion.div 
        className="relative z-10 w-[40%] h-[40%] rounded-full blur-[1px] shadow-[0_0_20px_var(--glow-color)]"
        style={{ backgroundColor: coreColor, '--glow-color': glowColor } as any}
        animate={{ 
          scale: isSpeaking ? [1, 1.2, 0.9, 1.1, 1] : isCollapsing ? [1, 0.5, 1.5, 1] : isInput ? [1, 1.1, 1] : [1, 1.05, 1],
          opacity: isIdle && !isSpeaking ? 0.5 : 1
        }}
        transition={{ duration: isSpeaking ? 0.3 : isCollapsing ? 0.5 : isInput ? 1.5 : 2, repeat: Infinity }}
      >
        <div className="absolute inset-0 bg-white opacity-20 rounded-full blur-sm" />
      </motion.div>

      {/* Optional In-Component Label (Usually handled by parent, but good as fallback) */}
      {/* 
      <div className="absolute -bottom-6 w-full text-center whitespace-nowrap">
        <span className="text-[9px] uppercase tracking-widest font-mono text-slate-500">{stateLabel}</span>
      </div> 
      */}
    </div>
  );
};

export default VRAVisualizer;
