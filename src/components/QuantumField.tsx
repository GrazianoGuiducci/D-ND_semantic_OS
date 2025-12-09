
import React, { useRef, useEffect } from 'react';
import { VRAState, Language } from '../systemTypes';
import { UI_TEXT } from '../data/locales';

interface QuantumFieldProps {
  vraState?: VRAState;
  entropy?: number; // 0.0 to 1.0
  isSpeaking?: boolean;
  lang?: Language;
  lastEventTime?: number; // Time of last major system event (like a new Axiom)
}

const QuantumField: React.FC<QuantumFieldProps> = ({ vraState = VRAState.Idle, entropy = 0, isSpeaking = false, lang = 'en', lastEventTime = 0 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const t = UI_TEXT[lang].hud;

  // PIXEL CONFIGURATION
  const PIXEL_SIZE = 14; // Size of the quantum pixels (bigger = more retro/readable)
  const GAP = 1; // Gap between pixels

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false }); // Optimize for no transparency on canvas itself
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let time = 0;
    let animationFrameId: number;

    const resize = () => {
        width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
        height = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      // 1. BASE COLORS & PHYSICS PARAMETERS based on VRA STATE
      let r=30, g=41, b=59; // Default Slate-900ish
      let timeSpeed = 0.02;
      let waveFreq = 0.05;
      
      // Entropy modulates the chaos
      timeSpeed += entropy * 0.05;
      waveFreq += entropy * 0.1;

      // Event Pulse Logic
      const timeSinceEvent = Date.now() - lastEventTime;
      const isEventPulse = timeSinceEvent < 1500; // 1.5 seconds flash
      let eventIntensity = 0;
      
      if (isEventPulse) {
          eventIntensity = 1 - (timeSinceEvent / 1500); // Fade out
          // Flash Emerald Green
          r = r + (16 - r) * eventIntensity;
          g = g + (185 - g) * eventIntensity;
          b = b + (129 - b) * eventIntensity;
          waveFreq += eventIntensity * 0.1; // Ripple
      }

      if (isSpeaking) {
          // Voice Mode: Bright Cyan/White
          r=34; g=211; b=238; 
          timeSpeed = 0.15; // Fast vibration
          waveFreq = 0.2;
      } else if (vraState === VRAState.Input) {
          r=251; g=191; b=36; // Amber (Input)
          timeSpeed *= 1.5;
      } else if (vraState === VRAState.ResonanceScan) {
          r=6; g=182; b=212; // Cyan (Scan)
          waveFreq *= 2;
      } else if (vraState === VRAState.Weaving) {
          r=168; g=85; b=247; // Purple (Weaving)
          timeSpeed *= 0.5; // Slower, deeper waves
          waveFreq *= 0.5;
      } else if (vraState === VRAState.Manifested) {
          r=16; g=185; b=129; // Emerald (Success)
          waveFreq = 0.02; // Very stable
      }

      // Background clear
      ctx.fillStyle = '#020617'; // Void color
      ctx.fillRect(0, 0, width, height);

      const cols = Math.ceil(width / (PIXEL_SIZE + GAP));
      const rows = Math.ceil(height / (PIXEL_SIZE + GAP));
      const centerX = width / 2;
      const centerY = height / 2;

      // 2. RENDER LOOP (The Matrix)
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
            const x = i * (PIXEL_SIZE + GAP);
            const y = j * (PIXEL_SIZE + GAP);

            // Calculate Distance from Mouse (Observer Effect)
            const dx = x - mouseRef.current.x;
            const dy = y - mouseRef.current.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            // Interaction Radius
            const interaction = Math.max(0, 1 - dist / 300); // 0 to 1 based on proximity

            // QUANTUM SPIN FUNCTION
            let spin = 0;
            let intensity = 0;

            if (isSpeaking) {
                // CYMATICS MODE: Radial Symmetry (Standing Wave)
                const distFromCenter = Math.sqrt((x - centerX)**2 + (y - centerY)**2);
                
                // Bessel-like function for cymatics
                const wave = Math.sin(distFromCenter * 0.05 - time * 2) * Math.cos(Math.atan2(y - centerY, x - centerX) * 4); // *4 for 4-fold symmetry
                
                // Add rapid noise for voice texture
                const jitter = Math.random() * 0.2;
                
                intensity = (Math.abs(wave) + jitter);
                if (intensity > 1) intensity = 1;

            } else {
                // STANDARD MODE: Cartesian Waves
                const phaseX = i * waveFreq + time;
                const phaseY = j * waveFreq + time;
                
                // The Spin Value (-1 to 1)
                spin = Math.sin(phaseX) * Math.cos(phaseY);
                
                // Add secondary wave for complexity based on entropy
                if (entropy > 0.2) {
                    spin += Math.sin(phaseX * 2 - time) * 0.5 * entropy;
                }

                // Observer collapses the wave function locally (distorts spin)
                if (interaction > 0) {
                    spin += Math.sin(interaction * 10 - time * 5) * interaction;
                }
                
                // Event Ripple (Axiom Born)
                if (isEventPulse) {
                    const distFromCenter = Math.sqrt((x - centerX)**2 + (y - centerY)**2);
                    const ripple = Math.sin(distFromCenter * 0.02 - time * 10);
                    spin += ripple * eventIntensity;
                }

                intensity = (spin + 1) / 2;
                
                // Thresholding for "Digital" look (Quantum Steps)
                if (entropy < 0.3 && !isEventPulse) {
                    intensity = Math.round(intensity * 4) / 4; 
                }
            }

            // Calculate Alpha
            const alpha = 0.05 + (intensity * (0.3 + entropy * 0.4 + (isSpeaking || isEventPulse ? 0.3 : 0)));

            // Draw Pixel
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            ctx.fillRect(x, y, PIXEL_SIZE, PIXEL_SIZE);
            
            // High Energy Highlight (Spin Up)
            if (intensity > 0.85) {
                ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.6})`;
                ctx.fillRect(x + 2, y + 2, PIXEL_SIZE - 4, PIXEL_SIZE - 4);
            }
        }
      }

      time += timeSpeed;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [vraState, entropy, isSpeaking, lastEventTime]);

  const handleMouseMove = (e: React.MouseEvent) => {
      const rect = e.currentTarget.getBoundingClientRect();
      mouseRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
      };
  };

  return (
    <div className="absolute inset-0 w-full h-full z-0" onMouseMove={handleMouseMove}>
        <canvas 
            ref={canvasRef} 
            className="w-full h-full block"
        />
        {/* Technical readout overlay */}
        <div className="absolute bottom-2 right-4 text-[9px] font-mono text-slate-500 tracking-widest pointer-events-none flex flex-col items-end opacity-60">
            <span>{t.matrix_label}</span>
            <span>{t.spin_label}: {(entropy * 100).toFixed(1)}% | {t.phase_label}: {isSpeaking ? t.voice_mode : vraState}</span>
        </div>
    </div>
  );
};

export default QuantumField;
