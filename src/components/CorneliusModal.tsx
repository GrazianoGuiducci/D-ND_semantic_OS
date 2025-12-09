
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GitBranch, X, BrainCircuit, Activity } from 'lucide-react';
import { Message, Language } from '../systemTypes';
import { generateCorneliusStrategy } from '../services/vraService';
import { UI_TEXT } from '../data/locales';

interface CorneliusModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: Message[];
  lang: Language;
}

const CorneliusModal: React.FC<CorneliusModalProps> = ({ isOpen, onClose, history, lang }) => {
  const [strategy, setStrategy] = useState<string>("");
  const [loading, setLoading] = useState(false);
  
  const t = UI_TEXT[lang].cornelius;

  useEffect(() => {
    if (isOpen) {
        setLoading(true);
        generateCorneliusStrategy(history, lang).then(res => {
            setStrategy(res);
            setLoading(false);
        });
    }
  }, [isOpen, history, lang]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop with Blur */}
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-md"
      />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-lg bg-white/5 border border-white/20 rounded-2xl shadow-[0_0_40px_rgba(255,255,255,0.1)] overflow-hidden text-white backdrop-blur-xl"
      >
        {/* Glass Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-white/5">
            <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-neon-purple to-blue-500 shadow-lg">
                    <BrainCircuit size={20} className="text-white" />
                </div>
                <div>
                    <h2 className="font-mono font-bold text-sm tracking-widest">{t.title}</h2>
                    <p className="text-[10px] text-white/50 font-mono">{t.subtitle}</p>
                </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 transition-colors text-white/70 hover:text-white">
                <X size={18} />
            </button>
        </div>

        {/* Content Area */}
        <div className="p-6 min-h-[150px]">
            <div className="flex items-center gap-2 mb-4 text-[10px] font-mono font-bold text-neon-purple uppercase">
                <Activity size={12} /> {t.query}
            </div>
            
            {loading ? (
                <div className="flex flex-col items-center justify-center py-8 gap-3 opacity-70">
                    <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    <span className="text-xs font-mono tracking-widest animate-pulse">{t.analyzing}</span>
                </div>
            ) : (
                <p className="text-sm font-sans leading-relaxed text-white/90 drop-shadow-md">
                    "{strategy}"
                </p>
            )}
        </div>

        {/* Glass Footer */}
        <div className="p-4 bg-white/5 border-t border-white/10">
            <button 
                onClick={onClose}
                className="w-full py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 transition-all text-xs font-mono font-bold tracking-wider"
            >
                {t.close}
            </button>
        </div>

      </motion.div>
    </div>
  );
};

export default CorneliusModal;
