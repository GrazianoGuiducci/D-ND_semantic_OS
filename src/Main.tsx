
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Message, MessageRole, VRAState, ExpertVector, KLIItem, Language, Holocron, AxiomType, UnifiedAxiom } from './systemTypes';
import { INITIAL_VECTORS } from './constants';
import { sendMessageToDND, parseDNDResponse, triggerDreamCycle, evolveUnifiedAxiom } from './services/vraService';
import { loadHolocron, saveHolocron, updateBootCycle, optimizeMemory, trackVectorUsage, purgeHolocron, generateEvolutionMatrix } from './services/awarenessService';
import { initAudio, toggleMute, playSFX, getMuteState } from './services/audioService';
import HolographicConsole from './components/HolographicConsole';
import InputMatrix from './components/InputMatrix';
import VRAVisualizer from './components/VRAVisualizer';
import VectorMonitor from './components/VectorMonitor';
import KLIRepository from './components/KLIRepository';
import AmbientPulse from './components/AmbientPulse';
import Guide from './Guide'; 
import QuantumField from './components/QuantumField';
import SystemOnboarding from './components/SystemOnboarding';
import VectorLab from './components/VectorLab';
import EmergencyBeacon from './components/EmergencyBeacon';
import ApiKeyModal from './components/ApiKeyModal';
import CorneliusModal from './components/CorneliusModal';
import { Cpu, Menu, Database, X, BookOpen, Trash2, ShieldAlert, Power, HelpCircle, Globe, Volume2, VolumeX, Lock, LifeBuoy, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { UI_TEXT } from './data/locales';

console.log("D-ND OS :: MAIN LINK ESTABLISHED [AWARENESS V3.0 - MATRIX CORE]");

const DEFAULT_INIT_MESSAGE: Message = {
    id: 'init-1',
    role: MessageRole.System,
    content: 'SYSTEM INITIALIZED. VRA CORE ONLINE. WAITING FOR INPUT VECTOR.',
    timestamp: Date.now(),
    layers: [
      { id: 'l1', type: 'direct', content: 'System Ready. Awaiting perturbation vector.' },
      { id: 'l2', type: 'structural', content: 'Kernel: SACS-PS v14.0\nArchitecture: Aethelred v3.1\nMode: Idle' },
    ]
};

const Main: React.FC = () => {
  const [lang, setLang] = useState<Language>('it'); // DEFAULT: ITALIAN
  const toggleLang = () => { setLang(prev => prev === 'en' ? 'it' : 'en'); playSFX('click'); };
  const t = UI_TEXT[lang];
  
  // DEFAULT: SOUND ON (isMuted = false). This controls System SFX only.
  const [isMuted, setIsMuted] = useState(false); 
  const [isSystemSpeaking, setIsSystemSpeaking] = useState(false); 
  
  const handleToggleMute = () => { 
      const newState = toggleMute(); 
      setIsMuted(newState); 
      if (!newState) playSFX('open'); 
  };

  const [holocron, setHolocron] = useState<Holocron>(() => {
      let memory = loadHolocron();
      memory = optimizeMemory(memory);
      memory = updateBootCycle(memory);
      return memory;
  });

  const [messages, setMessages] = useState<Message[]>(() => {
      if (holocron.shortTermMemory.length > 0) {
           const lastMsg = holocron.shortTermMemory[holocron.shortTermMemory.length - 1];
           if (lastMsg.role !== MessageRole.System) {
               return [...holocron.shortTermMemory, {
                   id: `wake-${Date.now()}`,
                   role: MessageRole.System,
                   content: `SYSTEM WAKE // CYCLE ${holocron.meta.bootCount} // MEMORY OPTIMIZED`,
                   timestamp: Date.now(),
                   layers: []
               }];
           }
           return holocron.shortTermMemory;
      }
      return [DEFAULT_INIT_MESSAGE];
  });

  // UNIFIED AXIOM & MATRIX STATE
  const [unifiedAxiom, setUnifiedAxiom] = useState<UnifiedAxiom>(holocron.unifiedAxiom);
  const [evolutionMatrices, setEvolutionMatrices] = useState(holocron.evolutionMatrices || []);
  const [lastAxiomTime, setLastAxiomTime] = useState(0); 

  // CENTRAL PERSISTENCE AGENT
  useEffect(() => {
      const updatedHolocron: Holocron = {
          ...holocron,
          shortTermMemory: messages,
          unifiedAxiom: unifiedAxiom,
          evolutionMatrices: evolutionMatrices
      };
      saveHolocron(updatedHolocron);
  }, [messages, unifiedAxiom, evolutionMatrices, holocron]);

  const [bootSequence, setBootSequence] = useState(true);
  const [showPurgeModal, setShowPurgeModal] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [showCorneliusModal, setShowCorneliusModal] = useState(false);
  const [purgePin, setPurgePin] = useState("");
  const [pinError, setPinError] = useState(false);
  const REQUIRED_PIN = "77791";
  const [systemEntropy, setSystemEntropy] = useState(0);

  const [draftInput, setDraftInput] = useState<string>("");

  useEffect(() => {
    const msgFactor = Math.min(0.6, messages.length * 0.02);
    const activeVectorsCount = INITIAL_VECTORS.filter(v => v.active).length;
    const vectorFactor = activeVectorsCount * 0.05;
    setSystemEntropy(Math.min(1.0, msgFactor + vectorFactor));
  }, [messages]);

  useEffect(() => {
    // Initial Audio Context Init (for SFX) if not muted
    if (!isMuted) initAudio();

    const timer = setTimeout(() => {
        setBootSequence(false);
        const hasSeenOnboarding = localStorage.getItem('DND_ONBOARDING_COMPLETED');
        if (!hasSeenOnboarding) setTimeout(() => setShowOnboarding(true), 1000);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const completeOnboarding = () => { setShowOnboarding(false); localStorage.setItem('DND_ONBOARDING_COMPLETED', 'true'); playSFX('success'); };

  const [vraState, setVraState] = useState<VRAState>(VRAState.Idle);
  const [activeVectors, setActiveVectors] = useState<ExpertVector[]>(INITIAL_VECTORS);
  const [lastInteraction, setLastInteraction] = useState(Date.now());
  const [isSystemIdle, setIsSystemIdle] = useState(false);
  const scanningIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const updateInteraction = useCallback(() => { setLastInteraction(Date.now()); }, []);

  useEffect(() => {
    const heartbeat = setInterval(() => {
        const isIdleNow = Date.now() - lastInteraction > 5000;
        if (isIdleNow !== isSystemIdle) setIsSystemIdle(isIdleNow);
    }, 1000);
    return () => clearInterval(heartbeat);
  }, [lastInteraction, isSystemIdle]);

  useEffect(() => {
      if (vraState === VRAState.Weaving || vraState === VRAState.ResonanceScan || vraState === VRAState.Dreaming || vraState === VRAState.Evolving) {
          if (scanningIntervalRef.current) clearInterval(scanningIntervalRef.current);
          scanningIntervalRef.current = setInterval(() => {
              setActiveVectors(prev => prev.map(v => ({ ...v, active: Math.random() > 0.7 })));
          }, 150); 
      } else if (vraState === VRAState.Idle) {
          if (scanningIntervalRef.current) { clearInterval(scanningIntervalRef.current); scanningIntervalRef.current = null; }
          setActiveVectors(INITIAL_VECTORS.map(v => ({...v, active: false})));
      }
      return () => { if (scanningIntervalRef.current) clearInterval(scanningIntervalRef.current); };
  }, [vraState]);

  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [activeDocId, setActiveDocId] = useState<string | undefined>(undefined);
  const [isLabOpen, setIsLabOpen] = useState(false);
  const [labVector, setLabVector] = useState<ExpertVector | null>(null);

  const handleOpenDocs = (id?: string) => { setActiveDocId(id); setIsGuideOpen(true); updateInteraction(); playSFX('open'); };
  const handleOpenLab = (vector: ExpertVector) => { setLabVector(vector); setIsLabOpen(true); updateInteraction(); playSFX('open'); };
  const handleResetSession = () => { playSFX('type'); setMessages([DEFAULT_INIT_MESSAGE]); setVraState(VRAState.Idle); };

  const handleEmergencyAction = (action: 'reset' | 'explain' | 'hello') => {
      setShowEmergency(false);
      if (action === 'reset') handleResetSession();
      else if (action === 'explain') setShowOnboarding(true);
      else if (action === 'hello') handleSendMessageHandler("Hello system, I am calibrating. Can you confirm status?", undefined, undefined);
  };

  const handleRegenerate = () => {
      if (messages.length <= 1) return;
      let lastUserMsgIndex = -1;
      for (let i = messages.length - 1; i >= 0; i--) {
          if (messages[i].role === MessageRole.User) { lastUserMsgIndex = i; break; }
      }
      if (lastUserMsgIndex !== -1) {
          const lastUserMsg = messages[lastUserMsgIndex];
          const newHistory = messages.slice(0, lastUserMsgIndex);
          const textToResend = lastUserMsg.content;
          const imageToResend = lastUserMsg.attachment?.data;
          const overrideVector = lastUserMsg.content.includes('[OVERRIDE_VECTOR:') ? lastUserMsg.content.match(/\[OVERRIDE_VECTOR: (.*?)\]/)?.[1] : undefined;
          const cleanText = overrideVector ? textToResend.replace(/\[OVERRIDE_VECTOR: .*?\] /, '') : textToResend;
          setMessages(newHistory);
          setTimeout(() => { executeMessageCycle(cleanText, overrideVector, imageToResend, newHistory); }, 100);
      }
  };

  const handleDream = async () => {
      updateInteraction();
      playSFX('scan');
      setVraState(VRAState.Dreaming);
      
      // VISUAL CUE: Simulate reading the Lattice before dreaming
      setLastAxiomTime(Date.now()); // Triggers flash in QuantumField

      try {
          // Pass the current state directly to ensure extraction logic holds
          const dreamResult = await triggerDreamCycle(messages, unifiedAxiom);
          const parsed = parseDNDResponse(dreamResult.text);
          const msgId = (Date.now() + 1).toString();
          
          const dreamMsg: Message = {
              id: msgId,
              role: MessageRole.Assistant,
              content: parsed.raw,
              layers: parsed.layers,
              groundingSources: dreamResult.grounding,
              timestamp: Date.now()
          };
          
          setMessages(prev => [...prev, dreamMsg]);
          setVraState(VRAState.Manifested);
          playSFX('success');

          const l3Content = parsed.layers?.find(l => l.type === 'inferential')?.content || "";
          const genesisRegex = /\[DREAM_GENESIS\]:\s*(RULE|PATTERN|METHOD|GENERAL)\s*::\s*["']?(.*?)["']?(\n|$)/i;
          const match = l3Content.match(genesisRegex);

          if (match) {
              const rawType = match[1].toUpperCase();
              const rawContent = match[2].trim();
              let axiomType: AxiomType = 'GENERAL';
              if (rawType === 'RULE') axiomType = 'RULE';
              if (rawType === 'PATTERN') axiomType = 'PATTERN';
              if (rawType === 'METHOD') axiomType = 'METHOD';

              if (rawContent.length > 5) {
                  setUnifiedAxiom(prev => ({
                        content: rawContent,
                        iteration: prev.iteration + 1,
                        lastEvolution: Date.now(),
                        coherence: Math.min(1.0, prev.coherence + 0.1),
                        dominantType: axiomType
                  }));
                  
                  const newMatrix = generateEvolutionMatrix(8, 0.4);
                  setEvolutionMatrices(prev => [...prev.slice(-10), newMatrix]);

                  setLastAxiomTime(Date.now());
                  setTimeout(() => playSFX('success'), 500); 
              }
          }

          setTimeout(() => setVraState(VRAState.Idle), 5000);
          
      } catch (e: any) {
          setVraState(VRAState.Idle);
          if (e.message === "QUOTA_EXCEEDED") setShowApiKeyModal(true);
          playSFX('error');
      }
  };

  const handleKliReference = (text: string) => {
      playSFX('click');
      // If it looks like a complex command (e.g., Mathematical Evolution), use it as is
      if (text.startsWith(">>")) {
          setDraftInput(`${text}\n`);
      } else {
          // Standard Axiom Recall
          setDraftInput(`>> RECALL_AXIOM :: "${text.substring(0, 50)}..."\n\n`);
      }
  };

  const executeMessageCycle = async (text: string, overrideVectorName?: string, imageBase64?: string, customHistory?: Message[]) => {
      updateInteraction();
      
      const finalContent = overrideVectorName ? `[OVERRIDE_VECTOR: ${overrideVectorName}] ${text}` : text;
      const userMsg: Message = {
        id: Date.now().toString(),
        role: MessageRole.User,
        content: text || (imageBase64 ? "[Visual Data Transmission]" : ""),
        attachment: imageBase64 ? { type: 'image', mimeType: 'image/jpeg', data: imageBase64 } : undefined,
        timestamp: Date.now()
      };
      const currentHistory = customHistory || messages;
      setMessages([...currentHistory, userMsg]);
      setVraState(VRAState.ResonanceScan);
      playSFX('scan');
      
      let effectiveVectors = activeVectors;
      if (overrideVectorName) { 
          effectiveVectors = activeVectors.map(v => ({ ...v, active: v.name === overrideVectorName }));
          setActiveVectors(effectiveVectors); 
      }
      
      setTimeout(() => { setVraState(VRAState.Weaving); }, 1200);

      try {
        const responseData = await sendMessageToDND(
            finalContent, 
            [...currentHistory, { ...userMsg, content: finalContent }], 
            imageBase64, 
            lang,
            effectiveVectors 
        );
        
        setVraState(VRAState.Collapsing);
        if (scanningIntervalRef.current) { clearInterval(scanningIntervalRef.current); scanningIntervalRef.current = null; }

        setTimeout(async () => {
            const parsed = parseDNDResponse(responseData.text);
            const msgId = (Date.now() + 1).toString();
            const l3Content = parsed.layers?.find(l => l.type === 'inferential')?.content || "";
            
            const vectorMatch = l3Content.match(/ACTIVE_VECTORS:\s*\[(.*?)\]/);
            let usedVectors: ExpertVector[] = [];
            if (vectorMatch && vectorMatch[1]) {
                const vectorNames = vectorMatch[1].split(',').map(s => s.trim());
                usedVectors = INITIAL_VECTORS.map(v => ({ ...v, active: vectorNames.some(name => name.includes(v.name) || v.name.includes(name)) }));
            } else {
                usedVectors = INITIAL_VECTORS.map(v => ({ ...v, active: v.id === 've-sonar' || v.id === 've-planner' }));
            }
            setActiveVectors(usedVectors);
            
            const updatedHolocron = trackVectorUsage(holocron, usedVectors);
            setHolocron(updatedHolocron);

            const axiomRegex = /\[AXIOM_GENESIS\]:\s*(RULE|PATTERN|METHOD|GENERAL)\s*::\s*["']?(.*?)["']?(\n|$)/i;
            const axiomMatch = l3Content.match(axiomRegex);

            if (axiomMatch) {
                const rawType = axiomMatch[1].toUpperCase();
                const rawContent = axiomMatch[2].trim();
                let axiomType: AxiomType = 'GENERAL';
                if (rawType === 'RULE') axiomType = 'RULE';
                if (rawType === 'PATTERN') axiomType = 'PATTERN';
                if (rawType === 'METHOD') axiomType = 'METHOD';

                if (rawContent.length > 5) {
                    setVraState(VRAState.Evolving);
                    playSFX('scan'); 

                    const evolvedText = await evolveUnifiedAxiom(unifiedAxiom.content, rawContent, axiomType);
                    
                    setUnifiedAxiom(prev => ({
                        content: evolvedText,
                        iteration: prev.iteration + 1,
                        lastEvolution: Date.now(),
                        coherence: Math.min(1.0, prev.coherence + 0.05),
                        dominantType: axiomType
                    }));

                    const newMatrix = generateEvolutionMatrix(8, 0.5);
                    setEvolutionMatrices(prev => [...prev.slice(-10), newMatrix]);
                    
                    setLastAxiomTime(Date.now()); 
                    playSFX('success');
                }
            }

            const systemMsg: Message = {
                id: msgId,
                role: MessageRole.Assistant,
                content: parsed.raw,
                layers: parsed.layers,
                groundingSources: responseData.grounding,
                timestamp: Date.now()
            };
            setMessages(prev => [...prev, systemMsg]);
            setVraState(VRAState.Manifested);
            playSFX('success');

            setTimeout(() => { setVraState(VRAState.Idle); }, 5000); 
        }, 800); 
      } catch (error: any) {
        setVraState(VRAState.Idle);
        if (error.message === "QUOTA_EXCEEDED") {
            playSFX('error');
            setShowApiKeyModal(true);
            setMessages(prev => [...prev, { id: Date.now().toString(), role: MessageRole.System, content: "⚠️ ALERT: KERNEL ENERGY DEPLETED (QUOTA EXCEEDED). INSERT KEY.", timestamp: Date.now() }]);
            return;
        }
        setMessages(prev => [...prev, { id: Date.now().toString(), role: MessageRole.System, content: "CRITICAL ERROR: " + (error instanceof Error ? error.message : "Unknown error"), timestamp: Date.now() }]);
        playSFX('error');
      }
  };

  const handlePinInput = (digit: string) => { if (purgePin.length < 5) { playSFX('click'); setPurgePin(prev => prev + digit); setPinError(false); } };
  const handlePinClear = () => { playSFX('click'); setPurgePin(""); setPinError(false); };
  const handlePurgeAttempt = () => { if (purgePin === REQUIRED_PIN) { confirmSystemPurge(); } else { playSFX('error'); setPinError(true); setPurgePin(""); setTimeout(() => setPinError(false), 500); } };
  const confirmSystemPurge = () => { const freshHolocron = purgeHolocron(); setHolocron(freshHolocron); setMessages([DEFAULT_INIT_MESSAGE]); setUnifiedAxiom(freshHolocron.unifiedAxiom); setEvolutionMatrices([]); setVraState(VRAState.Idle); setShowPurgeModal(false); setPurgePin(""); setBootSequence(true); playSFX('error'); setTimeout(() => setBootSequence(false), 1500); localStorage.removeItem('DND_ONBOARDING_COMPLETED'); };

  const [leftWidth, setLeftWidth] = useState(260);
  const [rightWidth, setRightWidth] = useState(280);
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const [isRightCollapsed, setIsRightCollapsed] = useState(false);
  const [isDragging, setIsDragging] = useState<'left' | 'right' | null>(null);
  const [showMobileLeft, setShowMobileLeft] = useState(false);
  const [showMobileRight, setShowMobileRight] = useState(false);
  const sidebarMin = 72; const sidebarThreshold = 180; const sidebarDefault = 260; 

  const toggleLeftSidebar = () => { if (isLeftCollapsed) { if (leftWidth < sidebarThreshold) setLeftWidth(sidebarDefault); setIsLeftCollapsed(false); } else { setIsLeftCollapsed(true); } };
  const toggleRightSidebar = () => { if (isRightCollapsed) { if (rightWidth < sidebarThreshold) setRightWidth(sidebarDefault); setIsRightCollapsed(false); } else { setIsRightCollapsed(true); } };
  const startResize = (direction: 'left' | 'right') => { setIsDragging(direction); document.body.style.cursor = 'col-resize'; document.body.style.userSelect = 'none'; };
  const stopResize = useCallback(() => { setIsDragging(null); document.body.style.cursor = ''; document.body.style.userSelect = ''; }, []);
  const handleResize = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    if (isDragging === 'left') { const newWidth = e.clientX; if (newWidth < sidebarThreshold) { if (!isLeftCollapsed) setIsLeftCollapsed(true); setLeftWidth(sidebarMin); } else { if (isLeftCollapsed) setIsLeftCollapsed(false); setLeftWidth(Math.min(450, Math.max(sidebarThreshold, newWidth))); } } 
    else { const newWidth = window.innerWidth - e.clientX; if (newWidth < sidebarThreshold) { if (!isRightCollapsed) setIsRightCollapsed(true); setRightWidth(sidebarMin); } else { if (isRightCollapsed) setIsRightCollapsed(false); setRightWidth(Math.min(450, Math.max(sidebarThreshold, newWidth))); } }
  }, [isDragging, isLeftCollapsed, isRightCollapsed]);

  useEffect(() => { window.addEventListener('mousemove', handleResize); window.addEventListener('mouseup', stopResize); return () => { window.removeEventListener('mousemove', handleResize); window.removeEventListener('mouseup', stopResize); }; }, [handleResize, stopResize]);
  const handleSendMessageHandler = (text: string, overrideVectorName?: string, imageBase64?: string) => { executeMessageCycle(text, overrideVectorName, imageBase64, messages); };

  if (bootSequence) {
      return (
          <div className="fixed inset-0 bg-void text-neon-cyan font-mono flex flex-col items-center justify-center z-[9999]">
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }} className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-full border-4 border-neon-cyan border-t-transparent animate-spin" />
                  <h1 className="text-2xl font-bold tracking-widest">D-ND OS</h1>
                  <div className="flex flex-col items-center text-xs text-slate-500 gap-1">
                      <motion.span animate={{ opacity: [0, 1] }} transition={{ delay: 0.2 }}>INITIALIZING VRA CORE...</motion.span>
                      <motion.span animate={{ opacity: [0, 1] }} transition={{ delay: 0.5 }}>SYNCING HOLOCRON MEMORY...</motion.span>
                      <motion.span animate={{ opacity: [0, 1] }} transition={{ delay: 0.8 }}>ESTABLISHING NEURAL LINK...</motion.span>
                  </div>
              </motion.div>
          </div>
      );
  }

  return (
    <div className="relative flex h-[100dvh] w-full bg-void text-slate-100 overflow-hidden font-sans selection:bg-neon-cyan/30 selection:text-neon-cyan" onMouseMove={updateInteraction} onClick={updateInteraction} onKeyPress={updateInteraction}>
      <div 
        id="tour-vectors" 
        className={`hidden md:flex flex-col relative shrink-0 transition-[width] duration-100 ease-out border-r border-slate-700 bg-slate-950/90 z-50 ${isLeftCollapsed ? 'overflow-visible' : 'overflow-hidden'}`} 
        style={{ width: isLeftCollapsed ? sidebarMin : leftWidth }}
      >
        <VectorMonitor vectors={activeVectors} vraState={vraState} collapsed={isLeftCollapsed} onOpenDocs={() => handleOpenDocs('vec-01')} onToggle={toggleLeftSidebar} onOpenLab={handleOpenLab} lang={lang} />
        <div className="absolute -right-1 top-0 bottom-0 w-3 cursor-col-resize hover:bg-neon-cyan/20 z-30 flex items-center justify-center group opacity-0 hover:opacity-100 transition-opacity" onMouseDown={() => startResize('left')}><div className="w-[2px] h-8 bg-neon-cyan group-hover:h-full transition-all duration-300 shadow-[0_0_5px_#22d3ee]" /></div>
      </div>
      <div className="flex-1 flex flex-col relative min-w-0 z-10 bg-slate-950/50 overflow-hidden">
        {/* HEADER: REMOVED OVERFLOW-HIDDEN HERE to allow tooltips to show */}
        <div className="h-16 md:h-20 shrink-0 border-b border-slate-700 relative flex items-center justify-between px-4 shadow-2xl shadow-black/80 z-20 bg-void">
           <QuantumField vraState={vraState} entropy={systemEntropy} isSpeaking={isSystemIdle ? false : isSystemSpeaking} lang={lang} lastEventTime={lastAxiomTime} />
           <div className="absolute inset-0 bg-void/40 backdrop-blur-[1px] pointer-events-none"></div>
           <div className="flex items-center gap-4 z-50">
              <button onClick={() => setShowMobileLeft(true)} className="md:hidden p-2 bg-slate-900/90 rounded-lg border border-slate-600 text-neon-cyan"><Menu size={18} /></button>
              <h1 className="text-lg md:text-xl font-bold font-mono tracking-tighter text-white flex items-center gap-2 drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]"><Cpu className="text-neon-cyan" size={18} /> <span className="hidden sm:inline">D-ND OS</span></h1>
           </div>
           <div id="tour-vra" className="z-10 absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"><VRAVisualizer state={vraState} className="w-14 h-14 md:w-16 md:h-16" isSpeaking={isSystemSpeaking} lang={lang} /></div>
           <div className="flex items-center gap-2 z-50">
              <button onClick={() => setShowMobileRight(true)} className="md:hidden p-2 bg-slate-900/90 rounded-lg border border-slate-600 text-neon-emerald relative"><Database size={18} />{unifiedAxiom.iteration > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-neon-emerald rounded-full border-2 border-slate-900 animate-pulse" />}</button>
              <div className="hidden md:flex gap-2">
                  <button onClick={() => setShowApiKeyModal(true)} className="w-8 h-8 flex items-center justify-center bg-slate-900/50 border border-slate-600 hover:border-neon-cyan hover:text-neon-cyan rounded-lg text-slate-400 transition-all relative group">
                      <Key size={14} />
                      <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-[1001]">{t.titles.api_key_tooltip}</div>
                  </button>
                  <div className="w-[1px] h-6 bg-slate-700 mx-1"></div>
                  <button onClick={() => setShowEmergency(true)} className="flex items-center gap-1 px-2 py-1.5 bg-amber-950/30 border border-amber-600/50 rounded-lg text-xs font-mono text-amber-500 hover:text-white hover:bg-amber-900/50 transition-all shadow-[0_0_10px_rgba(245,158,11,0.1)] group relative">
                      <LifeBuoy size={14} /><span className="font-bold">{t.titles.sos}</span>
                      <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-[1001]">{t.titles.emergency_tooltip}</div>
                  </button>
                  <button onClick={handleToggleMute} className={`w-8 h-8 flex items-center justify-center bg-slate-900/50 border rounded-lg transition-all group relative ${isMuted ? 'border-red-500 text-red-400' : 'border-emerald-500 text-emerald-400'}`}>
                      {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                      <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-[1001]">{isMuted ? t.titles.unmute : t.titles.mute}</div>
                  </button>
                  <button onClick={toggleLang} className="flex items-center gap-1 px-2 py-1.5 bg-slate-900/50 border border-slate-600 rounded-lg text-xs font-mono text-neon-purple hover:text-white transition-all group relative">
                      <Globe size={14} /><span className="font-bold">{lang === 'en' ? 'EN' : 'IT'}</span>
                      <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-[1001]">{t.titles.switch_lang}</div>
                  </button>
                  <button onClick={() => setShowPurgeModal(true)} className="w-8 h-8 flex items-center justify-center bg-red-950/30 border border-red-900/50 rounded-lg text-red-400 hover:text-white hover:bg-red-900/50 transition-all group relative">
                      <Trash2 size={14} />
                      <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-[1001]">{t.titles.purge_tooltip}</div>
                  </button>
                  <button onClick={() => handleOpenDocs()} className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/50 border border-slate-700 rounded-lg text-xs font-mono text-slate-400 hover:text-neon-cyan hover:border-neon-cyan transition-all group relative">
                      <BookOpen size={14} /><span className="hidden lg:inline">{t.titles.archives}</span>
                      <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-700 px-2 py-1 rounded text-[9px] text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-[1001]">{t.titles.manual}</div>
                  </button>
              </div>
           </div>
        </div>
        <div id="tour-console" className="flex-1 flex overflow-hidden relative min-h-0"><HolographicConsole messages={messages} vraState={vraState} onSpeakingStateChange={setIsSystemSpeaking} lang={lang} /></div>
        <div id="tour-input" className="flex flex-col z-50">
            <AmbientPulse history={messages} isIdle={vraState === VRAState.Idle && isSystemIdle} onSuggestionClick={(txt) => handleSendMessageHandler(txt)} lang={lang} />
            <InputMatrix 
                onSend={handleSendMessageHandler} 
                onRegenerate={handleRegenerate} 
                onResetSession={handleResetSession} 
                onDream={handleDream} 
                onOpenCornelius={() => setShowCorneliusModal(true)} 
                disabled={vraState !== VRAState.Idle && vraState !== VRAState.Manifested && vraState !== VRAState.Input} 
                vectors={INITIAL_VECTORS} 
                onFocus={() => { updateInteraction(); setVraState(VRAState.Input); }} 
                onBlur={() => setVraState(prev => prev === VRAState.Input ? VRAState.Idle : prev)} 
                onOpenDocs={() => handleOpenDocs('guide-01')} 
                lang={lang} 
                history={messages} 
                forcedValue={draftInput}
                onClearForcedValue={() => setDraftInput("")}
            />
        </div>
      </div>
      <div id="tour-kli" className="hidden md:flex flex-col relative shrink-0 transition-[width] duration-100 ease-out border-l border-slate-800/50 bg-slate-950/30 backdrop-blur-sm z-20 overflow-hidden" style={{ width: isRightCollapsed ? sidebarMin : rightWidth }}>
        <KLIRepository unifiedAxiom={unifiedAxiom} collapsed={isRightCollapsed} onToggle={toggleRightSidebar} lang={lang} vraState={vraState} onItemClick={handleKliReference} />
        <div className="absolute -left-1 top-0 bottom-0 w-3 cursor-col-resize hover:bg-neon-emerald/10 z-30 flex items-center justify-center group opacity-0 hover:opacity-100 transition-opacity" onMouseDown={() => startResize('right')}><div className="w-[1px] h-8 bg-neon-emerald/50 group-hover:h-full transition-all duration-300" /></div>
      </div>
      <AnimatePresence>{showEmergency && <EmergencyBeacon isOpen={showEmergency} onClose={() => setShowEmergency(false)} vraState={vraState} lang={lang} onAction={handleEmergencyAction} />}</AnimatePresence>
      <AnimatePresence>{showApiKeyModal && <ApiKeyModal isOpen={showApiKeyModal} onClose={() => setShowApiKeyModal(false)} lang={lang} />}</AnimatePresence>
      <AnimatePresence>{showCorneliusModal && <CorneliusModal isOpen={showCorneliusModal} onClose={() => setShowCorneliusModal(false)} history={messages} lang={lang} />}</AnimatePresence>
      <AnimatePresence>{showPurgeModal && <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 backdrop-blur-sm"><motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="w-full max-w-sm bg-slate-950 border-2 border-red-600/50 rounded-xl p-6 shadow-[0_0_50px_rgba(220,38,38,0.2)] flex flex-col gap-4"><div className="flex items-center gap-3 text-red-500 border-b border-red-900/50 pb-4"><Lock size={28} /><div className="flex flex-col"><h2 className="text-xl font-mono font-bold tracking-widest">{t.modals.purge_title}</h2><span className="text-[10px] font-mono text-red-400">SECURITY CLEARANCE REQUIRED</span></div></div><div className="bg-black border border-red-900 rounded p-4 text-center font-mono text-xl tracking-[0.5em] text-red-500 h-16 flex items-center justify-center relative overflow-hidden">{purgePin.padEnd(5, '•').split('').map((char, i) => (<span key={i} className={i < purgePin.length ? "text-white" : "opacity-30"}>{i < purgePin.length ? char : '•'}</span>))}{pinError && <div className="absolute inset-0 bg-red-900/80 flex items-center justify-center text-white font-bold tracking-normal text-xs animate-pulse">ACCESS DENIED</div>}</div><div className="grid grid-cols-3 gap-2">{[1,2,3,4,5,6,7,8,9].map(num => (<button key={num} onClick={() => handlePinInput(num.toString())} className="p-3 bg-slate-900 border border-slate-700 rounded text-slate-200 hover:bg-slate-800 hover:border-red-500/50 hover:text-white transition-all font-mono font-bold text-lg active:scale-95">{num}</button>))} <button onClick={handlePinClear} className="p-3 bg-slate-900 border border-slate-700 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-all font-mono text-xs font-bold active:scale-95">CLR</button> <button onClick={() => handlePinInput("0")} className="p-3 bg-slate-900 border border-slate-700 rounded text-slate-200 hover:bg-slate-800 hover:border-red-500/50 hover:text-white transition-all font-mono font-bold text-lg active:scale-95">0</button> <button onClick={handlePurgeAttempt} className="p-3 bg-red-900/20 border border-red-600 text-red-500 hover:bg-red-600 hover:text-white transition-all font-mono font-bold text-xs flex items-center justify-center active:scale-95 rounded">ENTER</button></div><div className="pt-2 border-t border-slate-900"><button onClick={() => { setShowPurgeModal(false); setPurgePin(""); }} className="w-full py-2 rounded text-slate-500 hover:text-slate-300 font-mono text-xs transition-colors">{t.modals.purge_cancel}</button></div></motion.div></div>}</AnimatePresence>
      <AnimatePresence>{isGuideOpen && <Guide isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} initialDocId={activeDocId} lang={lang} />}</AnimatePresence>
      <AnimatePresence>{isLabOpen && <VectorLab isOpen={isLabOpen} onClose={() => setIsLabOpen(false)} vector={labVector} lang={lang} />}</AnimatePresence>
      <AnimatePresence>{showOnboarding && <SystemOnboarding onComplete={completeOnboarding} lang={lang} onToggleLang={toggleLang} />}</AnimatePresence>
      <AnimatePresence>{showMobileLeft && <><motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowMobileLeft(false)} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9990] md:hidden" /><motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="fixed inset-y-0 left-0 w-[85vw] max-w-sm bg-slate-950 border-r border-slate-800 z-[9999] md:hidden shadow-2xl flex flex-col"><div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-900/50"><div className="flex items-center gap-2 text-neon-cyan"><Cpu size={20} /><span className="font-mono tracking-widest font-bold">{t.titles.vector_monitor}</span></div><button onClick={() => setShowMobileLeft(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"><X size={20} /></button></div><div className="flex-1 overflow-hidden"><VectorMonitor vectors={activeVectors} vraState={vraState} onOpenDocs={() => { setShowMobileLeft(false); handleOpenDocs('vec-01'); }} lang={lang} onOpenLab={handleOpenLab} /></div></motion.div></>}</AnimatePresence>
      <AnimatePresence>{showMobileRight && <><motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowMobileRight(false)} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9990] md:hidden" /><motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="fixed inset-y-0 right-0 w-[85vw] max-w-sm bg-slate-950 border-l border-slate-800 z-[9999] md:hidden shadow-2xl flex flex-col"><div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-900/50"><div className="flex items-center gap-2 text-neon-emerald"><Database size={20} /><span className="font-mono tracking-widest font-bold">{t.titles.kli_repo}</span></div><button onClick={() => setShowMobileRight(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"><X size={20} /></button></div><div className="flex-1 overflow-hidden"><KLIRepository unifiedAxiom={unifiedAxiom} lang={lang} vraState={vraState} onItemClick={(txt) => handleKliReference(txt)} /></div></motion.div></>}</AnimatePresence>
      {isDragging && <div className="fixed inset-0 z-[1000] cursor-col-resize" />}
    </div>
  );
};

export default Main;
