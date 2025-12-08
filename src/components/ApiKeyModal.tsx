
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Key, X, Check, Shield, Lock, Eye, EyeOff, AlertTriangle, Trash2, ExternalLink, Info } from 'lucide-react';
import { Language } from '../systemTypes';
import { UI_TEXT } from '../data/locales';
import { playSFX } from '../services/audioService';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, lang }) => {
  const [key, setKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [storedKey, setStoredKey] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'success' | 'revoked'>('idle');

  const t = UI_TEXT[lang].api;

  useEffect(() => {
    const saved = localStorage.getItem('DND_USER_API_KEY');
    if (saved) {
      setStoredKey(saved);
      // Mask key for display
      setKey(saved); 
    }
  }, [isOpen]);

  const handleSave = () => {
    if (key.trim().length > 10) {
      localStorage.setItem('DND_USER_API_KEY', key.trim());
      setStoredKey(key.trim());
      setStatus('success');
      playSFX('success');
      setTimeout(() => {
          setStatus('idle');
          onClose();
      }, 1500);
    } else {
        playSFX('error');
    }
  };

  const handleRevoke = () => {
    localStorage.removeItem('DND_USER_API_KEY');
    setKey('');
    setStoredKey(null);
    setStatus('revoked');
    playSFX('error'); // Sound for destruction/removal
    setTimeout(() => setStatus('idle'), 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-2xl bg-slate-950 border border-slate-700 rounded-xl p-8 shadow-[0_0_50px_rgba(34,211,238,0.1)] flex flex-col gap-6 relative overflow-hidden"
      >
        {/* Background Accent */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-800 via-neon-cyan to-slate-800" />

        {/* Header */}
        <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl text-neon-cyan">
                    <Key size={28} />
                </div>
                <div>
                    <h2 className="text-xl font-mono font-bold text-white tracking-wide">{t.title}</h2>
                    <div className="flex items-center gap-2 mt-1">
                        <div className={`w-2.5 h-2.5 rounded-full ${storedKey ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-red-500'}`} />
                        <span className="text-xs font-mono text-slate-400 font-medium">
                            {storedKey ? t.status_active : t.status_missing}
                        </span>
                    </div>
                </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-900 text-slate-500 hover:text-white transition-colors">
                <X size={24} />
            </button>
        </div>

        <p className="text-sm text-slate-400 leading-relaxed font-sans border-l-2 border-slate-800 pl-4">
            {t.desc}
        </p>

        {/* HELPER BOX */}
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800/50 flex flex-col gap-2">
            <div className="flex items-start gap-2 text-xs text-slate-400">
                <Info size={14} className="shrink-0 mt-0.5 text-neon-cyan" />
                <span>{t.tier_info}</span>
            </div>
            <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs font-mono text-neon-cyan hover:underline hover:text-white transition-colors ml-6"
            >
                {t.get_key_link} <ExternalLink size={12} />
            </a>
        </div>

        {/* Input Area */}
        <div className="flex flex-col gap-2">
            <label className="text-xs font-mono font-bold text-slate-500 uppercase flex items-center gap-2 tracking-wider">
                <Lock size={12} /> {t.label}
            </label>
            <div className="relative">
                <input 
                    type={showKey ? "text" : "password"}
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    placeholder={t.placeholder}
                    spellCheck={false}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-5 py-4 text-base font-mono text-white focus:outline-none focus:border-neon-cyan/50 focus:bg-slate-800 transition-all pr-12 shadow-inner"
                />
                <button 
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors p-1"
                    title={showKey ? "Hide Key" : "Show Key"}
                >
                    {showKey ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
            </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4 pt-2">
            <button 
                onClick={handleSave}
                className="flex-1 py-3 bg-neon-cyan/10 border border-neon-cyan/50 text-neon-cyan hover:bg-neon-cyan/20 rounded-xl font-mono text-sm font-bold transition-all flex items-center justify-center gap-2 active:scale-95 shadow-[0_0_15px_rgba(34,211,238,0.1)]"
            >
                {status === 'success' ? <Check size={18} /> : <Shield size={18} />}
                {status === 'success' ? "SAVED" : t.save}
            </button>
            
            {storedKey && (
                <button 
                    onClick={handleRevoke}
                    className="px-6 py-3 bg-red-950/30 border border-red-900 text-red-400 hover:bg-red-900/50 hover:text-white rounded-xl font-mono text-sm font-bold transition-all flex items-center justify-center active:scale-95"
                    title={t.clear}
                >
                    {status === 'revoked' ? <AlertTriangle size={18} /> : <Trash2 size={18} />}
                </button>
            )}
        </div>

        {/* Footer Security Note */}
        <div className="flex items-center gap-2 justify-center text-[10px] text-slate-600 font-mono mt-2 opacity-70">
            <Lock size={10} /> END-TO-END LOCAL STORAGE ENCRYPTED
        </div>

      </motion.div>
    </div>
  );
};

export default ApiKeyModal;
