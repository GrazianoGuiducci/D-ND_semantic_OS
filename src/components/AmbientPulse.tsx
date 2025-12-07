import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Terminal, Activity, Zap } from 'lucide-react';
import { Message, Language } from '../systemTypes';
import { generateAmbientSuggestions } from '../services/vraService';
import { UI_TEXT } from '../data/locales';

interface AmbientPulseProps {
  history: Message[];
  onSuggestionClick: (text: string) => void;
  isIdle: boolean;
  lang: Language;
}

const AmbientPulse: React.FC<AmbientPulseProps> = ({ history, onSuggestionClick, isIdle, lang }) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'INIT' | 'CONTEXT'>('INIT');

  const t = UI_TEXT[lang].ambient;

  // Effect 1: Handle Zero State (Immediate)
  useEffect(() => {
    if (history.length <= 1) {
        setSuggestions(t.zero_state);
        setMode('INIT');
    }
  }, [history, lang]);

  // Effect 2: Handle Contextual State
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    let active = true;

    if (history.length > 1 && isIdle && !loading) {
      setMode('CONTEXT');
      
      timeout = setTimeout(async () => {
        if (!active) return;
        setLoading(true);
        try {
           const newSuggestions = await generateAmbientSuggestions(history);
           if (active && newSuggestions.length > 0) {
               setSuggestions(newSuggestions);
           }
        } catch (e) {
          console.error("Tactical Pulse failed", e);
        } finally {
          if (active) setLoading(false);
        }
      }, 4000); 
    } else if (history.length > 1 && !isIdle) {
       setSuggestions([]);
    }

    return () => {
        active = false;
        clearTimeout(timeout);
    };
  }, [isIdle, history, loading]);

  if (suggestions.length === 0) return null;

  return (
    <div className="w-full flex justify-center pb-2 px-4 z-30 pointer-events-none absolute bottom-[100%] left-0">
      <div className="flex gap-2 flex-wrap justify-center max-w-4xl pointer-events-auto">
        <AnimatePresence mode='wait'>
          {suggestions.map((sugg, i) => (
            <motion.button
              key={`${mode}-${i}-${sugg}`}
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.9 }}
              transition={{ delay: i * 0.05, duration: 0.2 }}
              onClick={() => onSuggestionClick(sugg)}
              className={`
                flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-mono font-bold border transition-all shadow-lg active:scale-95 uppercase tracking-tight backdrop-blur-md
                ${mode === 'INIT' 
                    ? 'bg-neon-cyan/5 border-neon-cyan/30 text-neon-cyan hover:bg-neon-cyan/10 hover:border-neon-cyan' 
                    : 'bg-neon-purple/5 border-neon-purple/30 text-neon-purple hover:bg-neon-purple/10 hover:border-neon-purple'}
              `}
            >
              {mode === 'INIT' ? <Terminal size={10} /> : <Zap size={10} />}
              {sugg}
            </motion.button>
          ))}
        </AnimatePresence>
        
        {loading && (
             <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex items-center gap-1 px-3 py-1 text-[9px] font-mono text-slate-500 bg-slate-900/50 rounded backdrop-blur-md"
             >
                 <Activity size={10} className="animate-spin" />
                 {t.calculating}
             </motion.div>
        )}
      </div>
    </div>
  );
};

export default AmbientPulse;