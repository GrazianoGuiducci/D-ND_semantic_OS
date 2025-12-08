
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Microscope, Send, Terminal, Zap, Code } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ExpertVector, Language } from '../systemTypes';
import { sendMessageToVector } from '../services/vraService';
import { playSFX } from '../services/audioService';
import { UI_TEXT } from '../data/locales';

interface VectorLabProps {
  isOpen: boolean;
  onClose: () => void;
  vector: ExpertVector | null;
  lang: Language;
}

interface LabMessage {
    role: 'user' | 'vector';
    content: string;
}

const VectorLab: React.FC<VectorLabProps> = ({ isOpen, onClose, vector, lang }) => {
  const [chatHistory, setChatHistory] = useState<LabMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const t = UI_TEXT[lang].vector_lab;

  // Reset chat when vector changes
  useEffect(() => {
      setChatHistory([]);
      setInput("");
  }, [vector]);

  const handleSend = async () => {
      if (!input.trim() || !vector) return;
      playSFX('click');
      
      const userMsg: LabMessage = { role: 'user', content: input };
      setChatHistory(prev => [...prev, userMsg]);
      const currentInput = input;
      setInput("");
      setIsTyping(true);

      setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }), 100);

      // Call Isolated Vector Service
      const response = await sendMessageToVector(
          currentInput,
          vector.systemPrompt,
          chatHistory.map(m => ({ role: m.role, content: m.content }))
      );
      
      setIsTyping(false);
      setChatHistory(prev => [...prev, { role: 'vector', content: response }]);
      playSFX('success');
      setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }), 100);
  };

  if (!isOpen || !vector) return null;

  const borderColor = vector.color.replace('text-', 'border-');
  const textColor = vector.color;
  const bgColor = vector.color.replace('text-', 'bg-');

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 md:p-10">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`w-full h-full max-w-6xl bg-slate-950 border-2 ${borderColor} rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col`}
      >
        {/* Header */}
        <div className={`h-16 border-b ${borderColor} bg-slate-900/50 flex items-center justify-between px-6 shrink-0`}>
            <div className="flex items-center gap-4">
                <div className={`p-2 rounded-lg ${bgColor}/20 border ${borderColor}`}>
                    <Microscope size={24} className={textColor} />
                </div>
                <div>
                    <h2 className={`font-mono font-bold text-xl tracking-widest ${textColor}`}>{t.title} :: {vector.name}</h2>
                    <span className="text-xs font-mono text-slate-400 uppercase">{vector.category} {t.inspection}</span>
                </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
                <X size={24} />
            </button>
        </div>

        {/* Main Body */}
        <div className="flex-1 flex overflow-hidden">
            
            {/* LEFT PANE: DNA / PROMPT VIEWER */}
            <div className="w-1/2 border-r border-slate-800 flex flex-col bg-slate-950/50 hidden md:flex">
                <div className="p-4 border-b border-slate-800 bg-slate-900/30 flex items-center gap-2">
                    <Code size={16} className="text-slate-500" />
                    <span className="text-xs font-mono font-bold text-slate-400">{t.genetics}</span>
                </div>
                <div className="flex-1 overflow-y-auto p-6 font-mono text-xs leading-relaxed text-slate-300 whitespace-pre-wrap selection:bg-white/20">
                    {vector.systemPrompt}
                </div>
            </div>

            {/* RIGHT PANE: ISOLATED CHAT */}
            <div className="flex-1 flex flex-col bg-slate-900/20">
                <div className="p-4 border-b border-slate-800 bg-slate-900/30 flex items-center gap-2">
                    <Terminal size={16} className="text-slate-500" />
                    <span className="text-xs font-mono font-bold text-slate-400">{t.environment}</span>
                </div>

                <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
                    {chatHistory.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                            <Zap size={48} className={textColor + " mb-4"} />
                            <p className="text-sm font-mono text-slate-400">{t.empty_state.replace('...', ` ${vector.name}...`)}</p>
                        </div>
                    )}
                    
                    {chatHistory.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] rounded-lg p-4 text-sm font-mono ${
                                msg.role === 'user' 
                                ? 'bg-slate-800 text-slate-200 border border-slate-700' 
                                : `bg-slate-900 text-slate-300 border ${borderColor} shadow-lg`
                            }`}>
                                <ReactMarkdown>{msg.content}</ReactMarkdown>
                            </div>
                        </div>
                    ))}
                    
                    {isTyping && (
                        <div className="flex justify-start">
                            <div className={`border ${borderColor} bg-slate-900 rounded-lg p-4`}>
                                <span className={`flex gap-1 ${textColor}`}>
                                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce delay-100" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce delay-200" />
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-slate-800 bg-slate-950">
                    <form 
                        onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                        className="flex gap-3"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={t.placeholder}
                            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-white/50 placeholder:text-slate-600 font-mono"
                        />
                        <button 
                            type="submit"
                            disabled={!input.trim() || isTyping}
                            className={`p-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-400 hover:text-white hover:border-white transition-all disabled:opacity-50`}
                        >
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            </div>

        </div>
      </motion.div>
    </div>
  );
};

export default VectorLab;
