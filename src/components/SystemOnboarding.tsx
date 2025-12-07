
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scan, ChevronRight, X, Circle, CheckCircle2, Globe } from 'lucide-react';
import { Language } from '../systemTypes';
import { UI_TEXT } from '../data/locales';

interface SystemOnboardingProps {
  onComplete: () => void;
  lang: Language;
  onToggleLang: () => void;
}

const SystemOnboarding: React.FC<SystemOnboardingProps> = ({ onComplete, lang, onToggleLang }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [coords, setCoords] = useState<{ x: number, y: number, width: number, height: number } | null>(null);

  const t = UI_TEXT[lang].onboarding;

  const steps = [
    {
      targetId: 'tour-vra',
      title: t.step_vra_title,
      description: t.step_vra_desc,
      position: 'bottom'
    },
    {
      targetId: 'tour-vectors',
      title: t.step_vec_title,
      description: t.step_vec_desc,
      position: 'right'
    },
    {
      targetId: 'tour-input',
      title: t.step_inp_title,
      description: t.step_inp_desc,
      position: 'top'
    },
    {
      targetId: 'tour-console',
      title: t.step_con_title,
      description: t.step_con_desc,
      position: 'top' // Changed from center to top to avoid covering the content
    },
    {
      targetId: 'tour-kli',
      title: t.step_kli_title,
      description: t.step_kli_desc,
      position: 'left'
    }
  ];

  useEffect(() => {
    const updatePosition = () => {
      const step = steps[currentStep];
      const element = document.getElementById(step.targetId);
      
      if (element) {
        const rect = element.getBoundingClientRect();
        const padding = 10;
        setCoords({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          width: rect.width + padding * 2,
          height: rect.height + padding * 2
        });
      } else {
          // Fallback if element not found or purely informational step
          setCoords({ 
              x: window.innerWidth / 2, 
              y: window.innerHeight / 2, 
              width: 0, 
              height: 0 
          });
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    // Double check position after render to ensure layout is settled
    const timer = setTimeout(updatePosition, 500);

    return () => {
        window.removeEventListener('resize', updatePosition);
        clearTimeout(timer);
    };
  }, [currentStep, lang]); 

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const stepData = steps[currentStep];

  return (
    <div className="fixed inset-0 z-[10000] overflow-hidden pointer-events-auto">
      
      {/* SVG MASK LAYER */}
      {coords && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none transition-all duration-500 ease-in-out">
            <defs>
              <mask id="spotlight-mask">
                <rect x="0" y="0" width="100%" height="100%" fill="white" />
                {coords.width > 0 && (
                    <motion.rect 
                        initial={false}
                        animate={{
                            x: coords.x - coords.width / 2,
                            y: coords.y - coords.height / 2,
                            width: coords.width,
                            height: coords.height,
                            rx: 12
                        }}
                        transition={{ type: "spring", stiffness: 100, damping: 25 }}
                        fill="black" 
                    />
                )}
              </mask>
            </defs>
            
            <rect 
                x="0" y="0" width="100%" height="100%" 
                fill="rgba(2, 6, 23, 0.85)" 
                mask="url(#spotlight-mask)" 
                className="backdrop-blur-sm"
            />
            
            {coords.width > 0 && (
                <motion.rect
                    initial={false}
                    animate={{
                        x: coords.x - coords.width / 2,
                        y: coords.y - coords.height / 2,
                        width: coords.width,
                        height: coords.height,
                        rx: 12
                    }}
                    transition={{ type: "spring", stiffness: 100, damping: 25 }}
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2"
                    strokeDasharray="10 5"
                    strokeOpacity="0.5"
                />
            )}
          </svg>
      )}

      {/* Info Card */}
      <div className={`absolute flex items-center justify-center w-full h-full pointer-events-none`}>
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className={`pointer-events-auto bg-slate-950/90 border border-slate-700 p-6 rounded-xl max-w-md shadow-[0_0_50px_rgba(0,0,0,0.8)] backdrop-blur-xl relative z-50
                ${
                    stepData.position === 'center' ? '' : 
                    stepData.position === 'bottom' ? 'mt-[350px]' : 
                    stepData.position === 'top' ? 'mb-[250px]' : 
                    stepData.position === 'right' ? 'ml-[450px]' : 'mr-[450px]'
                }
            `}
          >
             <div className="flex items-start justify-between mb-4">
                 <div className="flex items-center gap-3">
                     <div className="flex items-center gap-2 text-neon-cyan">
                        <Scan size={20} />
                        <span className="font-mono text-xs font-bold tracking-widest">{t.calibration} {currentStep + 1}/{steps.length}</span>
                     </div>
                     {/* LANGUAGE TOGGLE INSIDE ONBOARDING */}
                     <button 
                        onClick={onToggleLang}
                        className="flex items-center gap-1 px-2 py-0.5 bg-slate-900 border border-slate-700 rounded text-[10px] font-mono text-slate-400 hover:text-white hover:border-neon-purple transition-all"
                        title="Switch Language"
                     >
                        <Globe size={12} />
                        {lang === 'en' ? 'EN' : 'IT'}
                     </button>
                 </div>
                 <button onClick={onComplete} className="text-slate-500 hover:text-white transition-colors">
                     <X size={16} />
                 </button>
             </div>

             <h2 className="text-xl font-bold font-mono text-white mb-2">{stepData.title}</h2>
             <p className="text-sm text-slate-300 leading-relaxed font-sans mb-6">
                 {stepData.description}
             </p>

             <div className="flex items-center justify-between">
                 <div className="flex gap-1">
                     {steps.map((_, i) => (
                         <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i === currentStep ? 'bg-neon-cyan' : 'bg-slate-800'}`} />
                     ))}
                 </div>
                 <button 
                    onClick={handleNext}
                    className="flex items-center gap-2 px-4 py-2 bg-neon-cyan/10 border border-neon-cyan/50 text-neon-cyan rounded-lg hover:bg-neon-cyan/20 transition-all font-mono text-xs font-bold"
                 >
                     {currentStep === steps.length - 1 ? t.complete : t.next}
                     {currentStep === steps.length - 1 ? <CheckCircle2 size={14} /> : <ChevronRight size={14} />}
                 </button>
             </div>
          </motion.div>
      </div>
    </div>
  );
};

export default SystemOnboarding;
