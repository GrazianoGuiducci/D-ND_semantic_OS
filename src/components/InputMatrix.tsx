
import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Command, Zap, HelpCircle, Camera, Image as ImageIcon, X, Aperture, Disc, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, GitBranch, ArrowUpRight, RotateCw, Eraser, Moon, BrainCircuit, Sparkles, Layers, Hammer } from 'lucide-react';
import { ExpertVector, Language, Message } from '../systemTypes';
import { motion, AnimatePresence } from 'framer-motion';
import { UI_TEXT } from '../data/locales';
import { playSFX } from '../services/audioService';
import { generatePredictiveIntents } from '../services/vraService';

interface InputMatrixProps {
  onSend: (text: string, overrideVector?: string, imageBase64?: string) => void;
  onRegenerate: () => void;
  onResetSession: () => void;
  onDream: () => void; 
  onOpenCornelius: () => void;
  disabled: boolean;
  vectors: ExpertVector[];
  onFocus: () => void;
  onBlur: () => void;
  onOpenDocs?: () => void;
  lang: Language;
  history?: Message[]; 
  forcedValue?: string; 
  onClearForcedValue?: () => void; 
}

const InputMatrix: React.FC<InputMatrixProps> = ({ onSend, onRegenerate, onResetSession, onDream, onOpenCornelius, disabled, vectors, onFocus, onBlur, onOpenDocs, lang, history = [], forcedValue, onClearForcedValue }) => {
  const [input, setInput] = useState('');
  const [selectedVectorId, setSelectedVectorId] = useState<string | null>(null);
  const [isVectorsOpen, setIsVectorsOpen] = useState(false);
  const vectorListRef = useRef<HTMLDivElement>(null);
  
  const [isFocused, setIsFocused] = useState(false);
  const [predictions, setPredictions] = useState<string[]>([]);
  const [loadingPredictions, setLoadingPredictions] = useState(false);
  const lastHistoryLengthRef = useRef(0);

  const text = UI_TEXT[lang].input;

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const canRegenerate = history.length > 1;
  
  // DREAM LOGIC
  const DREAM_THRESHOLD = 4;
  const dreamProgress = Math.min(100, (history.length / DREAM_THRESHOLD) * 100);
  const canDream = history.length >= DREAM_THRESHOLD;

  // Handle External Injection
  useEffect(() => {
    if (forcedValue) {
        setInput(prev => prev + forcedValue);
        if (onClearForcedValue) onClearForcedValue();
        const inputEl = document.querySelector('input[type="text"]') as HTMLInputElement;
        if (inputEl) inputEl.focus();
    }
  }, [forcedValue, onClearForcedValue]);

  useEffect(() => {
      if (isFocused && !disabled && !loadingPredictions) {
          if (history.length === lastHistoryLengthRef.current && predictions.length > 0) {
              return; 
          }
          const fetchPredictions = async () => {
              setLoadingPredictions(true);
              try {
                  const intents = await generatePredictiveIntents(history, lang);
                  setPredictions(intents);
                  lastHistoryLengthRef.current = history.length;
              } catch (e) {
                  console.error("Prediction failed", e);
              } finally {
                  setLoadingPredictions(false);
              }
          };
          const timer = setTimeout(fetchPredictions, 300);
          return () => clearTimeout(timer);
      }
  }, [isFocused, history, disabled, lang]);

  const handlePredictionClick = (prediction: string) => {
      playSFX('click');
      setInput(prediction);
      setIsFocused(false);
  };

  const toggleCamera = async () => {
    playSFX('open');
    if (isCameraActive) {
      stopCamera();
    } else {
      setIsCameraActive(true);
      setCapturedImage(null);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const captureFrame = () => {
      playSFX('scan');
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = canvas.toDataURL('image/jpeg');
            setCapturedImage(imageData);
            stopCamera(); 
        }
      }
  };

  const clearCapture = () => {
      playSFX('click');
      setCapturedImage(null);
      setIsCameraActive(true);
  };

  useEffect(() => {
    let stream: MediaStream | null = null;
    const startStream = async () => {
        if (isCameraActive && videoRef.current && !capturedImage) {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                }
            } catch (err) {
                console.error("Visual Link Failed:", err);
                setIsCameraActive(false);
                playSFX('error');
                alert(`Visual Link Failed: Check permissions.`);
            }
        }
    };
    startStream();
    return () => { if (stream) stream.getTracks().forEach(track => track.stop()); };
  }, [isCameraActive, capturedImage]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result as string);
        setIsCameraActive(false);
        playSFX('success');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((input.trim() || capturedImage) && !disabled) {
      playSFX('success');
      const vectorName = selectedVectorId ? vectors.find(v => v.id === selectedVectorId)?.name : undefined;
      onSend(input, vectorName, capturedImage || undefined);
      setInput('');
      setSelectedVectorId(null);
      setCapturedImage(null);
      stopCamera();
      onBlur(); 
      setIsVectorsOpen(false); 
      setPredictions([]);
    } else {
        playSFX('error');
    }
  };

  const scrollVectors = (direction: 'left' | 'right') => {
      if (vectorListRef.current) {
          const scrollAmount = 150;
          vectorListRef.current.scrollBy({
              left: direction === 'left' ? -scrollAmount : scrollAmount,
              behavior: 'smooth'
          });
      }
  };

  return (
    <div className="p-3 border-t border-slate-600 bg-slate-950/95 backdrop-blur-xl flex flex-col gap-2 z-50 shadow-[0_-5px_30px_rgba(0,0,0,0.7)] relative">
      
      {/* NEURAL PATH SUGGESTIONS */}
      <AnimatePresence>
        {isFocused && (predictions.length > 0 || loadingPredictions) && (
            <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-[100%] left-0 right-0 px-4 pb-2 z-40 pointer-events-none flex justify-center"
            >
                <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-lg p-2 shadow-2xl flex gap-2 pointer-events-auto max-w-3xl flex-wrap justify-center items-center">
                    <div className="flex items-center gap-2 mr-2 border-r border-slate-700 pr-2">
                        <GitBranch size={14} className="text-neon-purple animate-pulse" />
                        <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider">Neural Path</span>
                        <button 
                            type="button" 
                            onClick={(e) => { e.stopPropagation(); onOpenCornelius(); }}
                            className="p-1 hover:bg-slate-800 rounded text-neon-purple/50 hover:text-neon-purple transition-colors relative group/cornelius"
                        >
                            <BrainCircuit size={12} />
                            {/* CORNELIUS TOOLTIP */}
                            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-400 opacity-0 group-hover/cornelius:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-[1001] shadow-lg">
                                <span className="font-bold text-white block">CORNELIUS</span>
                                <span>Inspect Strategy</span>
                            </div>
                        </button>
                    </div>
                    {loadingPredictions ? (
                        <div className="text-[10px] font-mono text-slate-500 animate-pulse px-2">CALCULATING PROBABILITIES...</div>
                    ) : (
                        predictions.map((pred, i) => {
                            let Icon = ArrowUpRight;
                            let colorClass = "text-slate-300 border-slate-700 bg-slate-800";
                            let tooltipText = "Follow this trajectory";
                            
                            if (i === 0) { 
                                Icon = Layers; 
                                colorClass = "text-neon-cyan border-neon-cyan/30 bg-neon-cyan/5 hover:bg-neon-cyan/10";
                                tooltipText = "Analytic: Deep Logic Scan";
                            } 
                            if (i === 1) { 
                                Icon = Sparkles; 
                                colorClass = "text-neon-purple border-neon-purple/30 bg-neon-purple/5 hover:bg-neon-purple/10";
                                tooltipText = "Synthetic: Lateral Divergence";
                            } 
                            if (i === 2) { 
                                Icon = Hammer; 
                                colorClass = "text-neon-emerald border-neon-emerald/30 bg-neon-emerald/5 hover:bg-neon-emerald/10";
                                tooltipText = "Structural: Formalize Axiom";
                            } 

                            return (
                                <motion.button
                                    key={i}
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                    onClick={() => handlePredictionClick(pred)}
                                    className={`text-[10px] font-mono font-bold px-3 py-1.5 rounded-md border hover:brightness-125 transition-all flex items-center gap-1.5 group/pred active:scale-95 relative ${colorClass}`}
                                >
                                    <Icon size={10} className="opacity-70 group-hover/pred:opacity-100" />
                                    {pred}
                                    {/* MICRO-HUD TOOLTIP */}
                                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-300 opacity-0 group-hover/pred:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-[1001] shadow-xl">
                                        <span className="font-bold">{tooltipText}</span>
                                    </div>
                                </motion.button>
                            );
                        })
                    )}
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(isCameraActive || capturedImage) && (
            <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-2"
            >
                <div className="relative border-2 border-slate-500 rounded-lg bg-black max-w-[400px] mx-auto overflow-hidden shadow-2xl">
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] pointer-events-none z-10 opacity-30" />
                    
                    {isCameraActive && !capturedImage && (
                        <>
                            <video ref={videoRef} className="w-full h-auto object-cover" autoPlay playsInline muted />
                            <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/60 px-2 py-0.5 rounded text-[10px] font-mono text-neon-cyan border border-neon-cyan/30 animate-pulse z-20">
                                <div className="w-1.5 h-1.5 bg-red-500 rounded-full" /> LIVE FEED
                            </div>
                            <div className="absolute bottom-4 left-0 right-0 flex justify-center z-30">
                                <button onClick={captureFrame} className="w-12 h-12 rounded-full border-2 border-white bg-white/20 hover:bg-white/40 flex items-center justify-center transition-all active:scale-95 shadow-[0_0_20px_white]">
                                    <div className="w-10 h-10 rounded-full bg-white"></div>
                                </button>
                            </div>
                        </>
                    )}

                    {capturedImage && (
                        <div className="relative">
                            <img src={capturedImage} alt="Analysis Target" className="w-full h-auto max-h-[300px] object-contain bg-slate-900" />
                            <div className="absolute top-2 left-2 bg-black/70 px-2 py-1 rounded text-[10px] font-mono text-neon-emerald border border-neon-emerald/50 z-20 shadow-lg">TARGET LOCKED</div>
                            <button onClick={clearCapture} className="absolute top-2 right-2 p-1.5 bg-red-900/90 text-white rounded border border-red-500 hover:bg-red-700 transition-colors z-20 shadow-lg"><X size={14} /></button>
                        </div>
                    )}
                    <canvas ref={canvasRef} className="hidden" />
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isVectorsOpen && (
            <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
            >
                <div className="flex items-center gap-1 bg-slate-900/50 rounded-lg p-1 border border-slate-700 mb-2">
                    <button type="button" onClick={() => scrollVectors('left')} className="p-1 text-slate-500 hover:text-white hidden md:block"><ChevronLeft size={16} /></button>
                    <div ref={vectorListRef} className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide mask-fade-right flex-1 scroll-smooth px-1">
                        {vectors.map(v => (
                            <button
                                key={v.id}
                                type="button"
                                onClick={() => { setSelectedVectorId(selectedVectorId === v.id ? null : v.id); playSFX('click'); }}
                                className={`shrink-0 px-3 py-1.5 rounded-md text-[10px] font-mono border transition-all duration-200 font-bold uppercase whitespace-nowrap ${selectedVectorId === v.id ? `border-${v.color.replace('text-', '')} bg-${v.color.replace('text-', '')}/20 text-white shadow-[0_0_10px_rgba(0,0,0,0.5)]` : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-500 hover:text-white'}`}
                            >
                                {v.name}
                            </button>
                        ))}
                    </div>
                    <button type="button" onClick={() => scrollVectors('right')} className="p-1 text-slate-500 hover:text-white hidden md:block"><ChevronRight size={16} /></button>
                    <div className="w-[1px] h-6 bg-slate-700 mx-1"></div>
                    <button type="button" onClick={onResetSession} className="p-1.5 px-3 rounded text-[10px] font-mono border border-slate-700 bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 hover:border-slate-500 flex items-center gap-1 transition-colors group/reset relative" title={text.reset_chat}>
                        <Eraser size={12} /> <span className="hidden sm:inline">RESET</span>
                        {/* TOOLTIP */}
                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-400 opacity-0 group-hover/reset:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-[1001]">
                            <span className="font-bold text-white block">RESET</span>
                        </div>
                    </button>
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="relative group">
        <div className={`absolute inset-0 bg-gradient-to-r from-neon-cyan/40 to-neon-purple/40 rounded-xl blur opacity-0 transition-opacity duration-500 ${!disabled ? 'group-hover:opacity-40 group-focus-within:opacity-50' : ''}`} />
        
        <div className={`relative flex items-center bg-slate-900 border rounded-xl transition-all duration-300 ${!disabled ? 'focus-within:border-neon-cyan/80 focus-within:shadow-[0_0_20px_rgba(6,182,212,0.3)]' : 'border-slate-700 opacity-50'}`}>
          <div className="pl-3 text-slate-400">
            <Command size={16} />
          </div>
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => { setIsFocused(true); onFocus(); playSFX('hover'); }}
            onBlur={() => { setTimeout(() => { setIsFocused(false); onBlur(); }, 200); }}
            disabled={disabled}
            placeholder={isCameraActive ? text.placeholder_visual : capturedImage ? text.placeholder_context : selectedVectorId ? `${text.override_active}: ${vectors.find(v => v.id === selectedVectorId)?.name}` : text.placeholder_init}
            className="flex-1 bg-transparent border-none text-white px-3 py-3 focus:ring-0 font-mono text-xs md:text-sm font-bold placeholder:text-slate-500"
          />

          {capturedImage && (
             <div className="flex items-center gap-1 mr-2 px-2 py-1 bg-slate-800 rounded border border-neon-emerald/30 text-neon-emerald text-[9px] font-mono font-bold animate-pulse">
                 <Disc size={10} /> <span className="hidden sm:inline">IMG</span>
             </div>
          )}

          <div className="flex items-center pr-2 gap-1.5 border-l border-slate-700 pl-2">
            
            {/* VECTOR TOGGLE */}
            <button 
                type="button" 
                onClick={() => setIsVectorsOpen(!isVectorsOpen)} 
                className={`p-2 rounded-lg transition-colors border flex items-center gap-1 relative group/vector ${isVectorsOpen || selectedVectorId ? 'text-neon-cyan border-neon-cyan/30 bg-neon-cyan/10' : 'text-slate-500 border-transparent hover:text-slate-300 hover:bg-slate-800'}`}
            >
                <Zap size={16} /> {selectedVectorId && <span className="hidden md:inline text-[9px] font-bold">ACTIVE</span>} {isVectorsOpen ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
                
                {/* TOOLTIP */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-400 opacity-0 group-hover/vector:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-[1001]">
                    <span className="font-bold text-white block">{(text as any).tooltip_vector || "VECTOR OVERRIDE"}</span>
                    <span>{(text as any).tooltip_vector_desc || "Force a specific mindset"}</span>
                </div>
            </button>

            {/* CAMERA TOGGLE */}
            <button 
                type="button" 
                onClick={toggleCamera} 
                className={`p-2 transition-colors rounded-lg border relative group/camera ${isCameraActive || capturedImage ? 'bg-neon-cyan/20 text-neon-cyan border-neon-cyan/50' : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-800'}`}
            >
                {isCameraActive ? <Aperture size={18} className="animate-spin-slow" /> : <Camera size={18} />}
                
                {/* TOOLTIP */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-400 opacity-0 group-hover/camera:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-[1001]">
                    <span className="font-bold text-white block">{(text as any).tooltip_camera || "VISUAL CORTEX"}</span>
                    <span>{(text as any).tooltip_camera_desc || "Link camera feed"}</span>
                </div>
            </button>
            
            {/* FILE UPLOAD */}
            <label className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800 cursor-pointer hidden sm:block relative group/upload">
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                <ImageIcon size={18} />
                {/* TOOLTIP */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-400 opacity-0 group-hover/upload:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-[1001]">
                    <span className="font-bold text-white block">{(text as any).tooltip_upload || "UPLOAD DATA"}</span>
                    <span>{(text as any).tooltip_upload_desc || "Analyze existing image"}</span>
                </div>
            </label>

            {canRegenerate && !disabled && (
                <button type="button" onClick={() => { playSFX('click'); onRegenerate(); }} className="p-2 text-slate-400 hover:text-neon-purple hover:bg-neon-purple/10 transition-colors rounded-lg border border-transparent hover:border-neon-purple/50 relative group/regen" title={text.regenerate}>
                    <RotateCw size={18} />
                    {/* TOOLTIP */}
                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-400 opacity-0 group-hover/regen:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-[1001]">
                        <span className="font-bold text-white block">{(text as any).tooltip_regenerate || "REGENERATE"}</span>
                        <span>{(text as any).tooltip_regenerate_desc || "Try another probability"}</span>
                    </div>
                </button>
            )}

            {/* DREAM BUTTON (AUTOPOIETIC ENGINE) */}
            <div className="relative group/dream">
                <button 
                    type="button" 
                    onClick={onDream} 
                    disabled={!canDream || disabled}
                    className={`relative p-2 rounded-lg border transition-all overflow-hidden ${
                        canDream && !disabled
                        ? 'text-white border-white/40 hover:border-neon-purple hover:bg-slate-800 hover:shadow-[0_0_10px_rgba(167,139,250,0.5)]' 
                        : 'text-slate-500 border-slate-800 cursor-not-allowed bg-slate-900/50'
                    }`}
                >
                    {/* Radial Progress for Dream Readiness (NEON STYLE) */}
                    {!canDream && (
                        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none p-[2px]" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="16" fill="none" stroke="#1e293b" strokeWidth="3" />
                            <circle 
                                cx="18" cy="18" r="16" 
                                fill="none" 
                                stroke="#8b5cf6" 
                                strokeWidth="3" 
                                strokeDasharray="100" 
                                strokeDashoffset={100 - dreamProgress}
                                className="transition-all duration-500 ease-out opacity-60"
                            />
                        </svg>
                    )}
                    
                    {/* Active State Glow */}
                    {canDream && (
                        <div className="absolute inset-0 bg-gradient-to-tr from-neon-purple/20 to-cyan-400/20 opacity-0 group-hover/dream:opacity-100 transition-opacity" />
                    )}

                    <Moon size={18} className={`relative z-10 transition-all ${canDream ? 'group-hover/dream:scale-110 drop-shadow-[0_0_5px_rgba(167,139,250,0.8)]' : 'opacity-50 animate-pulse'}`} />
                </button>
                
                {/* TOOLTIP for Charging State */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] font-mono whitespace-nowrap opacity-0 group-hover/dream:opacity-100 transition-opacity pointer-events-none shadow-lg z-[1001] text-center">
                    <span className={`font-bold block ${canDream ? 'text-neon-purple' : 'text-slate-500'}`}>
                        {canDream ? ((text as any).tooltip_dream || "DREAM CYCLE READY") : "GATHERING ENTROPY..."}
                    </span>
                    {!canDream && <span className="text-slate-400">CHARGE: {Math.round(dreamProgress)}%</span>}
                </div>
            </div>

            <button type="submit" disabled={(!input.trim() && !capturedImage) || disabled} className="p-2 text-slate-200 hover:text-white bg-slate-800 hover:bg-neon-cyan rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md border border-slate-700 ml-1 relative group/send">
              <Send size={18} />
              {/* TOOLTIP */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-400 opacity-0 group-hover/send:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-[1001]">
                    <span className="font-bold text-white block">{(text as any).tooltip_send || "TRANSMIT"}</span>
                </div>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default InputMatrix;
