
import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Command, Zap, HelpCircle, Camera, Image as ImageIcon, X, Aperture, Disc, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, GitBranch, ArrowUpRight, RotateCw, Eraser } from 'lucide-react';
import { ExpertVector, Language, Message } from '../systemTypes';
import { motion, AnimatePresence } from 'framer-motion';
import { UI_TEXT } from '../data/locales';
import { playSFX } from '../services/audioService';
// Import the new predictive service
import { generatePredictiveIntents } from '../services/vraService';

interface InputMatrixProps {
  onSend: (text: string, overrideVector?: string, imageBase64?: string) => void;
  onRegenerate: () => void;
  onResetSession: () => void;
  disabled: boolean;
  vectors: ExpertVector[];
  onFocus: () => void;
  onBlur: () => void;
  onOpenDocs?: () => void;
  lang: Language;
  // We need history to generate predictions and check regenerability
  history?: Message[]; 
}

const InputMatrix: React.FC<InputMatrixProps> = ({ onSend, onRegenerate, onResetSession, disabled, vectors, onFocus, onBlur, onOpenDocs, lang, history = [] }) => {
  const [input, setInput] = useState('');
  const [selectedVectorId, setSelectedVectorId] = useState<string | null>(null);
  const [isVectorsOpen, setIsVectorsOpen] = useState(false);
  const vectorListRef = useRef<HTMLDivElement>(null);
  
  // --- PREDICTIVE LAYER STATE ---
  const [isFocused, setIsFocused] = useState(false);
  const [predictions, setPredictions] = useState<string[]>([]);
  const [loadingPredictions, setLoadingPredictions] = useState(false);
  const lastHistoryLengthRef = useRef(0);

  const text = UI_TEXT[lang].input;

  // --- VISUAL CORTEX STATES ---
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Check if we can regenerate (history > 1 means we have at least user + AI response, or just user input)
  const canRegenerate = history.length > 1;

  // --- PREDICTION LOGIC ---
  useEffect(() => {
      // Trigger prediction ONLY when focused AND history has changed (new context)
      if (isFocused && !disabled && !loadingPredictions) {
          
          // Check if we already have valid predictions for this state
          if (history.length === lastHistoryLengthRef.current && predictions.length > 0) {
              return; 
          }

          const fetchPredictions = async () => {
              setLoadingPredictions(true);
              try {
                  const intents = await generatePredictiveIntents(history);
                  setPredictions(intents);
                  lastHistoryLengthRef.current = history.length;
              } catch (e) {
                  console.error("Prediction failed", e);
              } finally {
                  setLoadingPredictions(false);
              }
          };

          // Debounce slightly to avoid flash on quick focus/blur
          const timer = setTimeout(fetchPredictions, 300);
          return () => clearTimeout(timer);
      }
  }, [isFocused, history, disabled]);

  const handlePredictionClick = (prediction: string) => {
      playSFX('click');
      setInput(prediction);
      // Optional: Auto-send? No, let user confirm.
      // But we hide the predictions after selection
      setIsFocused(false); // Temporarily blur to hide predictions or keep them? Better to hide.
  };

  // Toggle Camera Mode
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

  // Capture Frame (Lock Target)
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

  // Start Video Feed Effect
  useEffect(() => {
    let stream: MediaStream | null = null;

    const startStream = async () => {
        if (isCameraActive && videoRef.current && !capturedImage) {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ 
                    video: { facingMode: "user" }
                });
                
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

    return () => {
        if (stream) {
             stream.getTracks().forEach(track => track.stop());
        }
    };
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
      
      // Reset
      setInput('');
      setSelectedVectorId(null);
      setCapturedImage(null);
      stopCamera();
      onBlur(); 
      setIsVectorsOpen(false); 
      setPredictions([]); // Clear predictions on send
    } else {
        playSFX('error');
    }
  };

  // Scroll Helpers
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
      
      {/* --- PREDICTIVE LAYER (Floating) --- */}
      <AnimatePresence>
        {isFocused && (predictions.length > 0 || loadingPredictions) && (
            <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-[100%] left-0 right-0 px-4 pb-2 z-40 pointer-events-none flex justify-center"
            >
                <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-lg p-2 shadow-2xl flex gap-2 pointer-events-auto max-w-2xl flex-wrap justify-center items-center">
                    <div className="flex items-center gap-2 mr-2 border-r border-slate-700 pr-2">
                        <GitBranch size={14} className="text-neon-purple animate-pulse" />
                        <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider">Neural Path</span>
                    </div>
                    
                    {loadingPredictions ? (
                        <div className="text-[10px] font-mono text-slate-500 animate-pulse px-2">CALCULATING PROBABILITIES...</div>
                    ) : (
                        predictions.map((pred, i) => (
                            <motion.button
                                key={i}
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: i * 0.05 }}
                                onClick={() => handlePredictionClick(pred)}
                                className="text-[10px] font-mono font-bold px-3 py-1.5 rounded-md border border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:border-neon-purple hover:bg-neon-purple/10 transition-all flex items-center gap-1 group active:scale-95"
                            >
                                {pred}
                                <ArrowUpRight size={10} className="opacity-50 group-hover:opacity-100 transition-opacity" />
                            </motion.button>
                        ))
                    )}
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      {/* VISUAL CORTEX HUD */}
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
                            <video 
                                ref={videoRef} 
                                className="w-full h-auto object-cover" 
                                autoPlay 
                                playsInline 
                                muted 
                            />
                            <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/60 px-2 py-0.5 rounded text-[10px] font-mono text-neon-cyan border border-neon-cyan/30 animate-pulse z-20">
                                <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                                LIVE FEED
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

      {/* Vector Selector (Collapsible) & RESET BUTTON */}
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
                                className={`
                                    shrink-0 px-3 py-1.5 rounded-md text-[10px] font-mono border transition-all duration-200 font-bold uppercase whitespace-nowrap
                                    ${selectedVectorId === v.id 
                                        ? `border-${v.color.replace('text-', '')} bg-${v.color.replace('text-', '')}/20 text-white shadow-[0_0_10px_rgba(0,0,0,0.5)]` 
                                        : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-500 hover:text-white'}
                                `}
                            >
                                {v.name}
                            </button>
                        ))}
                    </div>

                    <button type="button" onClick={() => scrollVectors('right')} className="p-1 text-slate-500 hover:text-white hidden md:block"><ChevronRight size={16} /></button>
                    
                    {/* RESET SESSION BUTTON */}
                    <div className="w-[1px] h-6 bg-slate-700 mx-1"></div>
                    <button
                        type="button"
                        onClick={onResetSession}
                        className="p-1.5 px-3 rounded text-[10px] font-mono border border-slate-700 bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 hover:border-slate-500 flex items-center gap-1 transition-colors"
                        title={text.reset_chat}
                    >
                        <Eraser size={12} />
                        <span className="hidden sm:inline">RESET</span>
                    </button>
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      {/* Input Field */}
      <form onSubmit={handleSubmit} className="relative group">
        <div className={`absolute inset-0 bg-gradient-to-r from-neon-cyan/40 to-neon-purple/40 rounded-xl blur opacity-0 transition-opacity duration-500 ${!disabled ? 'group-hover:opacity-40 group-focus-within:opacity-50' : ''}`} />
        
        <div className={`relative flex items-center bg-slate-900 border rounded-xl overflow-hidden transition-all duration-300 ${!disabled ? 'focus-within:border-neon-cyan/80 focus-within:shadow-[0_0_20px_rgba(6,182,212,0.3)]' : 'border-slate-700 opacity-50'}`}>
          <div className="pl-3 text-slate-400">
            <Command size={16} />
          </div>
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => { 
                setIsFocused(true); 
                onFocus(); 
                playSFX('hover'); 
            }}
            onBlur={() => {
                // Delayed blur to allow clicks on prediction buttons
                setTimeout(() => {
                    setIsFocused(false);
                    onBlur();
                }, 200);
            }}
            disabled={disabled}
            placeholder={isCameraActive 
                ? text.placeholder_visual
                : capturedImage
                    ? text.placeholder_context
                    : selectedVectorId 
                        ? `${text.override_active}: ${vectors.find(v => v.id === selectedVectorId)?.name}` 
                        : text.placeholder_init}
            className="flex-1 bg-transparent border-none text-white px-3 py-3 focus:ring-0 font-mono text-xs md:text-sm font-bold placeholder:text-slate-500"
          />

          {/* Integrated Status Indicators (Replaces Footer) */}
          {capturedImage && (
             <div className="flex items-center gap-1 mr-2 px-2 py-1 bg-slate-800 rounded border border-neon-emerald/30 text-neon-emerald text-[9px] font-mono font-bold animate-pulse">
                 <Disc size={10} />
                 <span className="hidden sm:inline">IMG</span>
             </div>
          )}

          <div className="flex items-center pr-2 gap-1.5 border-l border-slate-700 pl-2">
            
            {/* Vector Toggle */}
            <button
                type="button"
                onClick={() => setIsVectorsOpen(!isVectorsOpen)}
                className={`p-2 rounded-lg transition-colors border flex items-center gap-1 ${isVectorsOpen || selectedVectorId ? 'text-neon-cyan border-neon-cyan/30 bg-neon-cyan/10' : 'text-slate-500 border-transparent hover:text-slate-300 hover:bg-slate-800'}`}
                title="Toggle Override Protocol"
            >
                <Zap size={16} />
                {selectedVectorId && <span className="hidden md:inline text-[9px] font-bold">ACTIVE</span>}
                {isVectorsOpen ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
            </button>

            {/* Camera Toggle */}
            <button
              type="button"
              onClick={toggleCamera}
              className={`p-2 transition-colors rounded-lg border ${
                  isCameraActive || capturedImage
                  ? 'bg-neon-cyan/20 text-neon-cyan border-neon-cyan/50' 
                  : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-800'
              }`}
              title="Toggle Visual Link"
            >
              {isCameraActive ? <Aperture size={18} className="animate-spin-slow" /> : <Camera size={18} />}
            </button>
            
            <label className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800 cursor-pointer hidden sm:block">
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                <ImageIcon size={18} />
            </label>

            {/* REGENERATE BUTTON (CONDITIONAL) */}
            {canRegenerate && !disabled && (
                <button
                    type="button"
                    onClick={() => { playSFX('click'); onRegenerate(); }}
                    className="p-2 text-slate-400 hover:text-neon-purple hover:bg-neon-purple/10 transition-colors rounded-lg border border-transparent hover:border-neon-purple/50"
                    title={text.regenerate}
                >
                    <RotateCw size={18} />
                </button>
            )}

            <button
              type="submit"
              disabled={(!input.trim() && !capturedImage) || disabled}
              className="p-2 text-slate-200 hover:text-white bg-slate-800 hover:bg-neon-cyan rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md border border-slate-700 ml-1"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default InputMatrix;
