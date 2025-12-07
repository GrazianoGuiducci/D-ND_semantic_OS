
import React from 'react';
import { motion } from 'framer-motion';
import { LifeBuoy, X, Activity, ArrowRight, Layout, Brain, Database, MessageSquare } from 'lucide-react';
import { Language, VRAState } from '../systemTypes';
import { UI_TEXT } from '../data/locales';

interface EmergencyBeaconProps {
  isOpen: boolean;
  onClose: () => void;
  vraState: VRAState;
  lang: Language;
  onAction: (action: 'reset' | 'explain' | 'hello') => void;
}

const EmergencyBeacon: React.FC<EmergencyBeaconProps> = ({ isOpen, onClose, vraState, lang, onAction }) => {
  if (!isOpen) return null;

  const t = UI_TEXT[lang].emergency;

  // Determine dynamic status message
  let statusMessage = t.state_idle;
  if (vraState === VRAState.Weaving || vraState === VRAState.ResonanceScan || vraState === VRAState.Collapsing) {
      statusMessage = t.state_thinking;
  } else if (vraState === VRAState.Input) {
      statusMessage = t.state_input;
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-2xl bg-slate-900 border-2 border-amber-500/50 rounded-2xl shadow-[0_0_60px_rgba(245,158,11,0.2)] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="h-16 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-500/20 rounded-full border border-amber-500 text-amber-500 animate-pulse">
                    <LifeBuoy size={24} />
                </div>
                <div>
                    <h2 className="font-sans font-bold text-xl text-white tracking-wide">{t.title}</h2>
                    <p className="text-xs text-amber-400 font-medium">{t.subtitle}</p>
                </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
                <X size={24} />
            </button>
        </div>

        <div className="p-6 md:p-8 space-y-8 flex-1 overflow-y-auto">
            
            {/* 1. CURRENT STATUS CARD */}
            <div className="bg-amber-950/30 border border-amber-900/50 rounded-xl p-5 flex items-start gap-4">
                <Activity className="text-amber-500 shrink-0 mt-1" size={24} />
                <div>
                    <h3 className="text-amber-200 font-bold mb-1 uppercase tracking-wider text-xs">Current Status</h3>
                    <p className="text-lg text-white font-medium leading-relaxed">
                        {statusMessage}
                    </p>
                </div>
            </div>

            {/* 2. SIMPLIFIED MAP */}
            <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col items-center text-center gap-2">
                    <Brain className="text-neon-cyan mb-2" size={28} />
                    <h4 className="text-white font-bold text-sm">{t.area_left}</h4>
                    <p className="text-slate-400 text-xs">{t.area_left_desc}</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col items-center text-center gap-2">
                    <MessageSquare className="text-white mb-2" size={28} />
                    <h4 className="text-white font-bold text-sm">{t.area_center}</h4>
                    <p className="text-slate-400 text-xs">{t.area_center_desc}</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col items-center text-center gap-2">
                    <Database className="text-neon-emerald mb-2" size={28} />
                    <h4 className="text-white font-bold text-sm">{t.area_right}</h4>
                    <p className="text-slate-400 text-xs">{t.area_right_desc}</p>
                </div>
            </div>

            {/* 3. EMERGENCY ACTIONS */}
            <div>
                <h3 className="text-slate-500 font-bold mb-4 uppercase tracking-wider text-xs flex items-center gap-2">
                    <Layout size={14} /> Quick Actions
                </h3>
                <div className="flex flex-wrap gap-3">
                    <button 
                        onClick={() => onAction('hello')}
                        className="flex-1 min-w-[140px] py-3 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-white font-medium text-sm transition-all flex items-center justify-center gap-2"
                    >
                        👋 {t.action_hello}
                    </button>
                    <button 
                        onClick={() => onAction('explain')}
                        className="flex-1 min-w-[140px] py-3 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-white font-medium text-sm transition-all flex items-center justify-center gap-2"
                    >
                        ? {t.action_explain}
                    </button>
                    <button 
                        onClick={() => onAction('reset')}
                        className="flex-1 min-w-[140px] py-3 px-4 bg-slate-800 hover:bg-red-900/50 border border-slate-600 hover:border-red-500 rounded-lg text-white hover:text-red-200 font-medium text-sm transition-all flex items-center justify-center gap-2"
                    >
                        ⚠️ {t.action_reset}
                    </button>
                </div>
            </div>

        </div>
      </motion.div>
    </div>
  );
};

export default EmergencyBeacon;
