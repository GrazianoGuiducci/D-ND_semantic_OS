
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Message, MessageRole, VRAState, DNDLayer, Language } from '../systemTypes';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Layers, Box, User, Cpu, Image as ImageIcon, Volume2, Square, Sparkles, Activity, Globe, Maximize2, Minimize2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import { speak, stopSpeech } from '../services/audioService';
import { playSFX } from '../services/audioService';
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
  
  // ZEN MODE STATE
  const [zenContent, setZenContent] = useState<{ content: string; type: 'raw' | 'markdown' } | null>(null);

  const handleScroll = () => {
      if (!scrollRef.current) return;
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      const distanceToBottom = scrollHeight - scrollTop - clientHeight;
      isAutoScrollEnabled.current = distanceToBottom < 100;
  };

  const scrollToBottom = useCallback((instant = false) => {
    if (scrollRequestRef.current) return;

    scrollRequestRef.current = requestAnimationFrame(() => {
        if (scrollRef.current) {
            const { scrollHeight, clientHeight } = scrollRef.current;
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

  useEffect(() => {
    isAutoScrollEnabled.current = true; 
    scrollToBottom(false);
  }, [messages.length, vraState, scrollToBottom]);

  return (
    <div className="flex-1 relative flex flex-col overflow-hidden bg-slate-950/95 backdrop-blur-md">
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-[1] bg-[length:100%_2px,3px_100%] opacity-10"></div>

      <div className="h-10 border-b border-slate-700 flex items-center justify-between px-4 bg-slate-950 z-10 shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-neon-cyan" />
          <span className="text-xs font-mono text-white font-bold tracking-wide">{t.titles.cockpit}</span>
        </div>
        <div className="text-[10px] font-mono text-emerald-400 font-bold">
          {t.status.secure}
        </div>
      </div>

      <div 
        ref={scrollRef} 
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-8 z-10 scroll-smooth pb-32" 
      >
        {messages.map((msg, index) => (
          <motion.div 
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 md:gap-4 ${msg.role === MessageRole.User ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 md:w-9 md:h-9 rounded-lg border flex items-center justify-center shrink-0 mt-1 ${
              msg.role === MessageRole.User 
                ? 'border-slate-500 bg-slate-800 text-white shadow-lg' 
                : 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan shadow-[0_0_15px_rgba(34,211,238,0.3)]'
            }`}>
              {msg.role === MessageRole.User ? <User size={16} /> : <Cpu size={16} />}
            </div>

            <div className={`flex flex-col max-w-[85%] min-w-0 ${msg.role === MessageRole.User ? 'items-end' : 'items-start'}`}>
              
              {msg.attachment && (
                  <div className={`mb-2 p-1.5 rounded-lg border border-slate-600 bg-slate-900 shadow-xl overflow-hidden ${msg.role === MessageRole.User ? 'ml-auto' : ''}`}>
                      <img src={msg.attachment.data} alt="Visual Data" className="max-w-[200px] md:max-w-[250px] max-h-[250px] rounded-md object-cover" />
                      <div className="flex items-center gap-1 mt-1.5 px-1">
                          <ImageIcon size={12} className="text-neon-cyan" />
                          <span className="text-[10px] font-mono text-neon-cyan uppercase tracking-wider font-bold">Visual Data Shard</span>
                      </div>
                  </div>
              )}

              {msg.role === MessageRole.User ? (
                <div className="relative group bg-slate-800 border border-slate-600 rounded-xl p-3 md:p-4 text-sm text-white font-sans font-medium shadow-xl tracking-wide leading-relaxed break-all whitespace-pre-wrap">
                  {msg.content}
                  <button 
                    onClick={() => setZenContent({ content: msg.content, type: 'raw' })}
                    className="absolute -left-8 top-2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-slate-500 hover:text-white"
                    title="Expand View"
                  >
                      <Maximize2 size={14} />
                  </button>
                </div>
              ) : (
                <div className="w-full space-y-4">
                  {msg.layers && msg.layers.length > 0 ? (
                     msg.layers.map((layer, idx) => {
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
                          onContentUpdate={() => scrollToBottom(true)} 
                          lang={lang}
                          onExpand={(content) => setZenContent({ content, type: 'markdown' })}
                        />
                      );
                    })
                  ) : (
                    <div className="relative group bg-slate-900 border border-slate-700 rounded-lg p-4 md:p-5 text-slate-100 font-mono text-sm leading-relaxed shadow-lg break-all whitespace-pre-wrap">
                       {msg.content}
                       <button 
                        onClick={() => setZenContent({ content: msg.content, type: 'raw' })}
                        className="absolute -right-8 top-2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-slate-500 hover:text-white"
                        title="Expand View"
                      >
                          <Maximize2 size={14} />
                      </button>
                    </div>
                  )}

                  {/* GROUNDING */}
                  {msg.groundingSources && msg.groundingSources.length > 0 && (
                      <div className="mt-2 p-3 bg-slate-900/50 border border-slate-800 rounded-lg">
                          <div className="flex items-center gap-2 text-neon-cyan mb-2">
                              <Globe size={12} />
                              <span className="text-[10px] font-mono font-bold uppercase">Grounding Sources</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                              {msg.groundingSources.map((source, i) => (
                                  <a 
                                    key={i} 
                                    href={source.uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-[10px] font-mono text-slate-400 hover:text-white bg-slate-800 px-2 py-1 rounded border border-slate-700 hover:border-slate-500 transition-colors truncate max-w-[200px]"
                                  >
                                      {source.title}
                                  </a>
                              ))}
                          </div>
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
                 {(t.vra_states as any)[vraState]}...
               </span>
             </div>
          </motion.div>
        )}
      </div>

      {/* ZEN MODE */}
      <AnimatePresence>
        {zenContent && (
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="fixed inset-0 z-[10000] bg-slate-950/95 backdrop-blur-xl flex flex-col"
            >
                <div className="h-16 border-b border-slate-700 flex items-center justify-between px-6 shrink-0 bg-slate-900/50">
                    <div className="flex items-center gap-2 text-neon-cyan">
                        <Maximize2 size={20} />
                        <span className="font-mono font-bold tracking-widest">ZEN MODE :: EXPANDED VIEW</span>
                    </div>
                    <button 
                        onClick={() => setZenContent(null)}
                        className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors"
                    >
                        <Minimize2 size={24} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-8 md:p-12 max-w-5xl mx-auto w-full">
                    {zenContent.type === 'raw' ? (
                        <div className="font-sans text-base md:text-lg text-slate-200 leading-relaxed whitespace-pre-wrap break-all">
                            {zenContent.content}
                        </div>
                    ) : (
                        <div className="prose prose-invert prose-lg max-w-none prose-pre:bg-black prose-pre:border prose-pre:border-slate-800">
                             <ReactMarkdown
                                remarkPlugins={[remarkMath]}
                                rehypePlugins={[[rehypeKatex, { strict: 'ignore', throwOnError: false }], rehypeRaw]}
                                components={{
                                    pre({node, children, ...props}) {
                                        // Just render children (the code block) to avoid double wrapping
                                        return <>{children}</>;
                                    },
                                    code({node, className, children, ...props}) {
                                        const match = /language-(\w+)/.exec(className || '')
                                        const lang = match ? match[1] : ''
                                        if (lang === 'glitch') return <GlitchBlock>{children}</GlitchBlock>
                                        if (lang === 'axiom') return <AxiomBlock>{children}</AxiomBlock>
                                        if (lang === 'matrix') return <MatrixBlock>{children}</MatrixBlock>
                                        
                                        return match ? (
                                            <div className="relative group max-w-full my-6">
                                                <div className="absolute top-0 right-0 px-2 py-1 text-[9px] font-mono text-slate-500 uppercase bg-slate-900 rounded-bl border-l border-b border-slate-700 z-10">{lang}</div>
                                                <div className="bg-slate-950 rounded-lg border border-slate-700 overflow-x-auto shadow-inner">
                                                    <code className={`${className} block p-4 text-xs md:text-sm font-mono whitespace-pre`} {...props}>{children}</code>
                                                </div>
                                            </div>
                                        ) : (
                                            <code className="bg-slate-900 px-1.5 py-0.5 rounded text-neon-purple border border-slate-700/50 font-mono text-xs break-all" {...props}>{children}</code>
                                        )
                                    }
                                }}
                             >
                                 {zenContent.content}
                             </ReactMarkdown>
                        </div>
                    )}
                </div>
            </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

const GlitchBlock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="relative inline-block group break-words my-2">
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
    <div className="my-4 p-4 border-l-2 border-neon-purple bg-neon-purple/5 rounded-r-lg break-words relative overflow-hidden">
        <div className="flex items-center gap-2 mb-2 text-neon-purple text-xs font-bold tracking-widest uppercase">
            <Sparkles size={12} /> Proto-Axiom
        </div>
        <div className="text-sm font-mono text-slate-200 whitespace-pre-wrap relative z-10">{children}</div>
    </div>
);

const MatrixBlock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="my-4 p-4 bg-black border border-slate-800 rounded-lg font-mono text-xs shadow-inner shadow-black/50 max-w-full overflow-hidden">
        <div className="flex items-center gap-2 mb-2 text-slate-500 border-b border-slate-900 pb-1">
            <Activity size={10} /> SENSORY MATRIX
        </div>
        <pre className="text-neon-emerald leading-tight whitespace-pre overflow-x-auto">{children}</pre>
    </div>
);

const LayerBlock: React.FC<{ 
    layer: DNDLayer, 
    index: number, 
    isLastMessage: boolean, 
    onSpeakingStateChange?: (s: boolean) => void,
    onContentUpdate?: () => void,
    lang: Language,
    onExpand: (content: string) => void
}> = ({ layer, index, isLastMessage, onSpeakingStateChange, onContentUpdate, lang, onExpand }) => {
  const [expanded, setExpanded] = React.useState(layer.type === 'direct');
  const [displayedContent, setDisplayedContent] = React.useState("");
  const lastSpokenContent = useRef<string | null>(null); 
  const [isReadingLayer, setIsReadingLayer] = useState(false);
  const speakTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const TYPE_SPEED = 3; 

  useEffect(() => {
    if (layer.type === 'direct' && isLastMessage) {
        let currentText = "";
        let currentIndex = 0;
        
        // --- STABILITY DEBOUNCE FOR VOICE ---
        // Instead of triggering speech on every token update (which causes restarts),
        // we wait for the text to stabilize for 1 second.
        if (speakTimeoutRef.current) clearTimeout(speakTimeoutRef.current);
        
        speakTimeoutRef.current = setTimeout(() => {
             // Only speak if content has changed significantly and we aren't already reading it
             if (layer.content && layer.content !== lastSpokenContent.current) {
                lastSpokenContent.current = layer.content;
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
        }, 800); // 800ms debounce ensures we wait for a pause in generation

        // --- TYPEWRITER VISUAL EFFECT ---
        const interval = setInterval(() => {
            if (currentIndex < layer.content.length) {
                currentText += layer.content[currentIndex];
                setDisplayedContent(currentText);
                if (onContentUpdate && currentIndex % 3 === 0) onContentUpdate(); 
                currentIndex++;
            } else {
                clearInterval(interval);
                if (onContentUpdate) onContentUpdate();
            }
        }, TYPE_SPEED);

        return () => {
            clearInterval(interval);
            // Don't clear speak timeout on unmount, let it fire if stable? 
            // No, strictly clear it to prevent speaking dead components.
            if (speakTimeoutRef.current) clearTimeout(speakTimeoutRef.current);
        };
    } else {
        setDisplayedContent(layer.content);
    }
  }, [layer.content, layer.type, isLastMessage, onSpeakingStateChange, lang]);

  const handleSpeakToggle = (e: React.MouseEvent) => {
      e.stopPropagation(); 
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
        className={`border-l-[3px] ${style.color} ${style.bg} rounded-r-lg pl-5 pr-4 py-4 overflow-hidden shadow-sm group`}
    >
      <div className="flex items-center gap-2 w-full mb-2 select-none justify-between">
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

        <div className="flex items-center gap-1">
            <button 
                onClick={(e) => { e.stopPropagation(); onExpand(layer.content); }}
                className="p-1.5 rounded transition-all hover:bg-white/10 text-slate-500 hover:text-white opacity-0 group-hover:opacity-100"
                title="Zen Mode"
            >
                <Maximize2 size={14} />
            </button>
            <button 
                onClick={handleSpeakToggle}
                className={`p-1.5 rounded transition-all hover:bg-white/10 ${isReadingLayer ? 'text-neon-cyan animate-pulse' : 'text-slate-500 hover:text-white'}`}
                title={isReadingLayer ? "Stop Reading" : "Read Aloud"}
            >
                {isReadingLayer ? <Square size={14} fill="currentColor" /> : <Volume2 size={14} />}
            </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-2 text-sm text-slate-100 font-sans prose prose-invert prose-p:leading-relaxed prose-headings:text-white prose-headings:font-mono prose-headings:font-bold prose-code:text-neon-cyan prose-code:bg-slate-900 prose-code:border prose-code:border-slate-700 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded max-w-none prose-strong:text-white break-all"
          >
             <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[[rehypeKatex, { strict: 'ignore', throwOnError: false }], rehypeRaw]}
                components={{
                    pre({node, children, ...props}) {
                        // FIX: Pass through children directly to avoid double wrapping with code
                        return <>{children}</>;
                    },
                    code({node, className, children, ...props}) {
                        const match = /language-(\w+)/.exec(className || '')
                        const lang = match ? match[1] : ''
                        if (lang === 'glitch') return <GlitchBlock>{children}</GlitchBlock>
                        if (lang === 'axiom') return <AxiomBlock>{children}</AxiomBlock>
                        if (lang === 'matrix') return <MatrixBlock>{children}</MatrixBlock>
                        
                        return match ? (
                            <div className="relative group max-w-full my-4">
                                <div className="absolute top-0 right-0 px-2 py-1 text-[9px] font-mono text-slate-500 uppercase bg-slate-900 rounded-bl border-l border-b border-slate-700 z-10">{lang}</div>
                                <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-x-auto">
                                    <code className={`${className} block p-4 text-xs font-mono whitespace-pre`} {...props}>{children}</code>
                                </div>
                            </div>
                        ) : (
                            <code className="bg-slate-900 px-1.5 py-0.5 rounded text-neon-purple border border-slate-700/50 font-mono text-xs break-all" {...props}>{children}</code>
                        )
                    },
                    blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-neon-cyan/50 pl-4 py-1 my-4 bg-neon-cyan/5 italic text-slate-300" {...props} />,
                    a: ({node, ...props}) => <a className="text-neon-cyan hover:underline hover:text-neon-emerald transition-colors" {...props} />,
                    p: ({node, ...props}) => <p className="mb-4 whitespace-pre-wrap" {...props} />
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
