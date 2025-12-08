
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Message, MessageRole, VRAState, DNDLayer, Language } from '../systemTypes';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Layers, Box, User, Cpu, Image as ImageIcon, Volume2, Square, Sparkles, Activity } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { playSFX, speak, stopSpeech } from '../services/audioService';
import { UI_TEXT } from '../data/locales';

interface HolographicConsoleProps {
  messages: Message[];
  vraState: VRAState;
  onSpeakingStateChange?: (isSpeaking: boolean) => void;
  lang: Language;
}

const HolographicConsole: React.FC<HolographicConsoleProps> = ({ messages, vraState, onSpeakingStateChange, lang }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollRequestRef = useRef<number | null>(null);
  const isAutoScrollEnabled = useRef(true);
  const t = UI_TEXT[lang];

  // Check if user has scrolled away from bottom
  const handleScroll = () => {
      if (!scrollRef.current) return;
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      const distanceToBottom = scrollHeight - scrollTop - clientHeight;
      // If user is within 100px of bottom, enable stickiness. Otherwise disable it.
      isAutoScrollEnabled.current = distanceToBottom < 100;
  };

  // Robust Scroll Function
  const scrollToBottom = useCallback((instant = false) => {
    if (scrollRequestRef.current) return;

    scrollRequestRef.current = requestAnimationFrame(() => {
        if (scrollRef.current) {
            const { scrollHeight, clientHeight } = scrollRef.current;
            // Only scroll if enabled OR if it's a new message (instant=false usually means new msg event)
            if (isAutoScrollEnabled.current || !instant) {
                scrollRef.current.scrollTo({
                    top: scrollHeight - clientHeight,
                    behavior: instant ? 'auto' : 'smooth'
                });
            }
        }
        scrollRequestRef.current = null;
    });
  }, []);

  // Force scroll on new message (Smooth)
  useEffect(() => {
    isAutoScrollEnabled.current = true; // Always snap to bottom on new message start
    scrollToBottom(false);
  }, [messages.length, vraState, scrollToBottom]);

  return (
    <div className="flex-1 relative flex flex-col overflow-hidden bg-slate-950/95 backdrop-blur-md">
      {/* Scanlines Effect */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-[1] bg-[length:100%_2px,3px_100%] opacity-10"></div>

      {/* Header */}
      <div className="h-10 border-b border-slate-700 flex items-center justify-between px-4 bg-slate-950 z-10 shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-neon-cyan" />
          <span className="text-xs font-mono text-white font-bold tracking-wide">{t.titles.cockpit}</span>
        </div>
        <div className="text-[10px] font-mono text-emerald-400 font-bold">
          {t.status.secure}
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef} 
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-6 space-y-8 z-10 scroll-smooth pb-32" // Added pb-32 for visual breathing room at bottom
      >
        {messages.map((msg, index) => (
          <motion.div 
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-4 ${msg.role === MessageRole.User ? 'flex-row-reverse' : ''}`}
          >
            {/* Avatar / Icon */}
            <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 mt-1 ${
              msg.role === MessageRole.User 
                ? 'border-slate-500 bg-slate-800 text-white shadow-lg' 
                : 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan shadow-[0_0_15px_rgba(34,211,238,0.3)]'
            }`}>
              {msg.role === MessageRole.User ? <User size={18} /> : <Cpu size={18} />}
            </div>

            {/* Content Bubble */}
            <div className={`flex flex-col max-w-[90%] md:max-w-[85%] min-w-0 ${msg.role === MessageRole.User ? 'items-end' : 'items-start'}`}>
              
              {/* IMAGE ATTACHMENT DISPLAY */}
              {msg.attachment && (
                  <div className={`mb-2 p-1.5 rounded-lg border border-slate-600 bg-slate-900 shadow-xl overflow-hidden ${msg.role === MessageRole.User ? 'ml-auto' : ''}`}>
                      <img src={msg.attachment.data} alt="Visual Data" className="max-w-[250px] max-h-[250px] rounded-md object-cover" />
                      <div className="flex items-center gap-1 mt-1.5 px-1">
                          <ImageIcon size={12} className="text-neon-cyan" />
                          <span className="text-[10px] font-mono text-neon-cyan uppercase tracking-wider font-bold">Visual Data Shard</span>
                      </div>
                  </div>
              )}

              {msg.role === MessageRole.User ? (
                // User Message
                <div className="bg-slate-800 border border-slate-600 rounded-xl p-4 text-sm text-white font-sans font-medium shadow-xl tracking-wide leading-relaxed break-words break-all whitespace-pre-wrap overflow-anywhere" style={{ overflowWrap: 'anywhere' }}>
                  {msg.content}
                </div>
              ) : (
                // System/Assistant Message (D-ND Output)
                <div className="w-full space-y-4">
                  
                  {/* If layers exist, render structured output */}
                  {msg.layers && msg.layers.length > 0 ? (
                     msg.layers.map((layer, idx) => {
                      // DYNAMIC TRANSLATION FOR INIT MESSAGE
                      let renderedContent = layer.content;
                      if (msg.id === 'init-1') {
                          if (layer.type === 'direct') renderedContent = t.status.system_ready;
                          if (layer.type === 'structural') renderedContent = t.status.kernel_info;
                      }

                      return (
                        <LayerBlock 
                          key={`${msg.id}-${layer.id}`} 
                          layer={{...layer, content: renderedContent}} 
                          index={idx} 
                          isLastMessage={index === messages.length - 1}
                          onSpeakingStateChange={onSpeakingStateChange}
                          onContentUpdate={() => scrollToBottom(true)} // Pass TRUE for instant scroll during typing
                          lang={lang}
                        />
                      );
                    })
                  ) : (
                    // Fallback or Raw content
                    <div className="bg-slate-900 border border-slate-700 rounded-lg p-5 text-slate-100 font-mono text-sm leading-relaxed shadow-lg break-words break-all whitespace-pre-wrap overflow-anywhere" style={{ overflowWrap: 'anywhere' }}>
                       {msg.content}
                    </div>
                  )}

                </div>
              )}
              
              <span className="text-[10px] text-slate-400 mt-1.5 font-mono font-bold flex items-center gap-2">
                {msg.role === MessageRole.Assistant && <span className="w-1.5 h-1.5 bg-neon-cyan rounded-full animate-pulse shadow-[0_0_5px_#22d3ee]"></span>}
                {new Date(msg.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </motion.div>
        ))}

        {/* Loading/Processing State Indicator */}
        {vraState !== VRAState.Idle && vraState !== VRAState.Manifested && vraState !== VRAState.Input && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-4 items-center"
          >
             <div className="w-9 h-9 rounded-lg border border-neon-cyan/40 bg-neon-cyan/10 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.2)]">
               <div className="w-2.5 h-2.5 bg-neon-cyan rounded-full animate-pulse"></div>
             </div>
             <div className="flex items-center gap-2 h-8">
               <span className="text-sm font-mono text-neon-cyan font-bold animate-pulse uppercase tracking-widest">
                 {vraState.replace('_', ' ')}...
               </span>
             </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

// --- CUSTOM RENDERERS FOR RICH MEDIA ---

const GlitchBlock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="relative inline-block group">
        <span className="relative z-10 text-neon-danger font-bold tracking-widest uppercase">{children}</span>
        <span className="absolute top-0 left-0 -z-10 w-full h-full text-neon-cyan opacity-50 animate-glitch translate-x-[1px] clip-path-inset-1">
            {children}
        </span>
        <span className="absolute top-0 left-0 -z-10 w-full h-full text-neon-purple opacity-50 animate-glitch animation-delay-200 -translate-x-[1px] clip-path-inset-2">
            {children}
        </span>
    </div>
);

const AxiomBlock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="my-4 p-4 border-l-2 border-neon-purple bg-neon-purple/5 rounded-r-lg">
        <div className="flex items-center gap-2 mb-2 text-neon-purple text-xs font-bold tracking-widest uppercase">
            <Sparkles size={12} /> Proto-Axiom
        </div>
        <div className="text-sm font-mono text-slate-200">{children}</div>
    </div>
);

const MatrixBlock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="my-4 p-4 bg-black border border-slate-800 rounded-lg font-mono text-xs overflow-x-auto shadow-inner shadow-black/50">
        <div className="flex items-center gap-2 mb-2 text-slate-500 border-b border-slate-900 pb-1">
            <Activity size={10} /> SENSORY MATRIX
        </div>
        <pre className="text-neon-emerald leading-tight">{children}</pre>
    </div>
);

// Sub-component for rendering a D-ND Layer with Progressive Disclosure
const LayerBlock: React.FC<{ 
    layer: DNDLayer, 
    index: number, 
    isLastMessage: boolean, 
    onSpeakingStateChange?: (s: boolean) => void,
    onContentUpdate?: () => void,
    lang: Language
}> = ({ layer, index, isLastMessage, onSpeakingStateChange, onContentUpdate, lang }) => {
  // Only expand L1 (Direct) by default. L2 and L3 start collapsed.
  const [expanded, setExpanded] = React.useState(layer.type === 'direct');
  const [displayedContent, setDisplayedContent] = React.useState("");
  const hasSpoken = useRef(false);
  const [isReadingLayer, setIsReadingLayer] = useState(false);
  
  const TYPE_SPEED = 3; 

  // Automatic Speech for L1 (last message only)
  useEffect(() => {
    if (layer.type === 'direct' && isLastMessage) {
        let currentText = "";
        let currentIndex = 0;
        
        // Trigger Speech ONLY once
        if (!hasSpoken.current) {
            hasSpoken.current = true;
            setIsReadingLayer(true);
            speak(
                layer.content, 
                lang, 
                () => { 
                    if (onSpeakingStateChange) onSpeakingStateChange(true);
                }, 
                () => { 
                    setIsReadingLayer(false);
                    if (onSpeakingStateChange) onSpeakingStateChange(false);
                }
            );
        }

        const interval = setInterval(() => {
            if (currentIndex < layer.content.length) {
                currentText += layer.content[currentIndex];
                setDisplayedContent(currentText);
                
                // Throttle scroll triggers (every 3 chars)
                if (onContentUpdate && currentIndex % 3 === 0) onContentUpdate(); 
                
                currentIndex++;
            } else {
                clearInterval(interval);
                if (onContentUpdate) onContentUpdate();
            }
        }, TYPE_SPEED);

        return () => clearInterval(interval);
    } else {
        setDisplayedContent(layer.content);
    }
  }, [layer.content, layer.type, isLastMessage, onSpeakingStateChange, lang]);

  // Manual Speech Toggle
  const handleSpeakToggle = (e: React.MouseEvent) => {
      e.stopPropagation(); // Don't collapse the accordion
      playSFX('click');
      
      if (isReadingLayer) {
          stopSpeech();
          setIsReadingLayer(false);
          if (onSpeakingStateChange) onSpeakingStateChange(false);
      } else {
          setIsReadingLayer(true);
          speak(
              layer.content, 
              lang,
              () => { if (onSpeakingStateChange) onSpeakingStateChange(true); },
              () => { 
                  setIsReadingLayer(false);
                  if (onSpeakingStateChange) onSpeakingStateChange(false);
              }
          );
      }
  };

  const config = {
    direct: {
      color: 'border-neon-cyan',
      bg: 'bg-neon-cyan/5',
      icon: <Terminal size={14} className="text-neon-cyan" />,
      label: 'L1: DIRECT MANIFESTATION'
    },
    structural: {
      color: 'border-neon-purple',
      bg: 'bg-neon-purple/5',
      icon: <Box size={14} className="text-neon-purple" />,
      label: 'L2: STRUCTURAL ABSTRACTION'
    },
    inferential: {
      color: 'border-neon-emerald',
      bg: 'bg-neon-emerald/5',
      icon: <Layers size={14} className="text-neon-emerald" />,
      label: 'L3: INFERENTIAL TRANSPARENCY'
    }
  };

  const style = config[layer.type];

  return (
    <motion.div 
        initial={{ opacity: 0, x: -5 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className={`border-l-[3px] ${style.color} ${style.bg} rounded-r-lg pl-5 pr-4 py-4 overflow-hidden shadow-sm`}
    >
      <div 
        className="flex items-center gap-2 w-full mb-2 select-none justify-between"
      >
        <button 
            onClick={() => { setExpanded(!expanded); playSFX('click'); }}
            className="flex items-center gap-2 hover:bg-white/5 p-1.5 rounded transition-colors"
        >
            <div className={`transition-transform duration-200 text-slate-300 ${expanded ? 'rotate-0' : '-rotate-90'}`}>
                <span className="text-[10px]">▼</span>
            </div>
            {style.icon}
            <span className="text-xs font-mono font-bold tracking-widest text-white uppercase shadow-black drop-shadow-md">
            {style.label}
            </span>
        </button>

        {/* TACTICAL SPEECH TOGGLE */}
        <button 
            onClick={handleSpeakToggle}
            className={`p-1.5 rounded transition-all hover:bg-white/10 ${isReadingLayer ? 'text-neon-cyan animate-pulse' : 'text-slate-500 hover:text-white'}`}
            title={isReadingLayer ? "Stop Reading" : "Read Aloud"}
        >
            {isReadingLayer ? <Square size={14} fill="currentColor" /> : <Volume2 size={14} />}
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-2 text-sm text-slate-100 font-sans prose prose-invert prose-p:leading-relaxed prose-headings:text-white prose-headings:font-mono prose-headings:font-bold prose-code:text-neon-cyan prose-code:bg-slate-900 prose-code:border prose-code:border-slate-700 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded max-w-none prose-strong:text-white"
          >
             <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[[rehypeKatex, { strict: 'ignore', throwOnError: false }]]}
                components={{
                    // Custom Code Block Renderer for Special Effects
                    code({node, className, children, ...props}) {
                        const match = /language-(\w+)/.exec(className || '')
                        const lang = match ? match[1] : ''
                        
                        if (lang === 'glitch') {
                            return <GlitchBlock>{children}</GlitchBlock>
                        }
                        if (lang === 'axiom') {
                            return <AxiomBlock>{children}</AxiomBlock>
                        }
                        if (lang === 'matrix') {
                            return <MatrixBlock>{children}</MatrixBlock>
                        }

                        return match ? (
                            <div className="relative group">
                                <div className="absolute top-0 right-0 px-2 py-1 text-[9px] font-mono text-slate-500 uppercase bg-slate-900 rounded-bl border-l border-b border-slate-700">
                                    {lang}
                                </div>
                                <code className={`${className} bg-slate-900 block p-4 rounded-lg border border-slate-700 my-4 text-xs font-mono overflow-x-auto`} {...props}>
                                    {children}
                                </code>
                            </div>
                        ) : (
                            <code className="bg-slate-900 px-1.5 py-0.5 rounded text-neon-purple border border-slate-700/50 font-mono text-xs" {...props}>
                                {children}
                            </code>
                        )
                    },
                    // Enhanced Quote
                    blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-neon-cyan/50 pl-4 py-1 my-4 bg-neon-cyan/5 italic text-slate-300" {...props} />,
                    // Enhanced Links
                    a: ({node, ...props}) => <a className="text-neon-cyan hover:underline hover:text-neon-emerald transition-colors" {...props} />
                }}
             >
                 {displayedContent}
             </ReactMarkdown>
             {layer.type === 'direct' && displayedContent.length < layer.content.length && (
                 <span className="inline-block w-2.5 h-5 bg-neon-cyan ml-1 animate-pulse align-middle shadow-[0_0_8px_#22d3ee]"></span>
             )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HolographicConsole;
