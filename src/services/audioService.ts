
import { Language } from '../systemTypes';
import { generateNeuralSpeech } from './vraService';

// --- STATE ---
let audioContext: AudioContext | null = null;
let isMuted = false;
const TYPE_SOUND_THROTTLE = 50; 
let lastTypeTime = 0;
let currentSource: AudioBufferSourceNode | null = null;

// --- STREAM-BURST QUEUE ---
let speechQueue: string[] = [];
let isPlaying = false;
let abortController: AbortController | null = null;

// --- INITIALIZATION ---
export const initAudio = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000}); 
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  isMuted = false;
};

export const toggleMute = () => {
  if (isMuted) {
      initAudio();
  } else {
      isMuted = true;
      stopSpeech();
  }
  return isMuted;
};

export const getMuteState = () => isMuted;

// --- PCM DECODER HELPERS ---
function base64ToUint8Array(base64: string) {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function createAudioBufferFromPCM(data: Uint8Array, ctx: AudioContext): AudioBuffer {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length;
    const buffer = ctx.createBuffer(1, frameCount, 24000); 
    
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i] / 32768.0;
    }
    return buffer;
}

// --- PROCEDURAL SFX SYNTHESIZER ---
export const playSFX = (type: 'click' | 'hover' | 'type' | 'success' | 'error' | 'scan' | 'open') => {
  if (isMuted || !audioContext) return;

  const ctx = audioContext;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  const now = ctx.currentTime;

  switch (type) {
    case 'click':
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
      break;

    case 'hover':
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.linearRampToValueAtTime(600, now + 0.02);
      gain.gain.setValueAtTime(0.02, now); 
      gain.gain.linearRampToValueAtTime(0.001, now + 0.02);
      osc.start(now);
      osc.stop(now + 0.02);
      break;

    case 'type':
      if (Date.now() - lastTypeTime < TYPE_SOUND_THROTTLE) return;
      lastTypeTime = Date.now();
      
      osc.type = 'square';
      osc.frequency.setValueAtTime(600 + Math.random() * 200, now); 
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.start(now);
      osc.stop(now + 0.03);
      break;

    case 'success':
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554, now + 0.1); 
      osc.frequency.setValueAtTime(659, now + 0.2); 
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
      break;

    case 'error':
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.3);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.start(now);
      osc.stop(now + 0.3);
      break;
      
    case 'scan':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2000, now);
        osc.frequency.linearRampToValueAtTime(1000, now + 0.2);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
        
    case 'open':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.linearRampToValueAtTime(400, now + 0.1);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
  }
};

// --- STREAM-BURST TTS EXECUTION ---

const processQueue = async (
    onStartCallback?: () => void, 
    onEndCallback?: () => void
) => {
    if (speechQueue.length === 0 || !audioContext) {
        isPlaying = false;
        if (onEndCallback) onEndCallback();
        return;
    }

    isPlaying = true;
    const textChunk = speechQueue.shift(); // Get next sentence

    if (!textChunk) {
        processQueue(onStartCallback, onEndCallback);
        return;
    }

    try {
        if (onStartCallback) onStartCallback();
        
        // 1. Fetch Audio
        const audioBase64 = await generateNeuralSpeech(textChunk);
        
        if (audioBase64) {
            // Check cancellation before playing
            if (abortController?.signal.aborted) {
                isPlaying = false;
                if (onEndCallback) onEndCallback();
                return;
            }

            // 2. Decode & Play
            if (audioContext.state === 'suspended') await audioContext.resume();
            const pcmData = base64ToUint8Array(audioBase64);
            const audioBuffer = createAudioBufferFromPCM(pcmData, audioContext);
            
            const source = audioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(audioContext.destination);
            
            source.onended = () => {
                // Continue to next chunk
                processQueue(onStartCallback, onEndCallback);
            };
            
            source.start();
            currentSource = source;
        } else {
            // If fetch fails, skip to next
            processQueue(onStartCallback, onEndCallback);
        }
    } catch (e) {
        console.warn("TTS Stream Error", e);
        processQueue(onStartCallback, onEndCallback);
    }
};

export const speak = async (
    text: string, 
    lang: Language, 
    onStart?: () => void, 
    onEnd?: () => void
) => {
    if (isMuted) {
        if (onEnd) onEnd();
        return;
    }

    stopSpeech(); // Clear previous
    abortController = new AbortController();

    // 1. Split Text into Logic Chunks (Heuristic)
    // Matches periods, exclamation, question marks, newlines, AND commas/colons for shorter bursts.
    // This reduces the size of the first chunk to get audio playing faster (TTFB).
    const sentences = text.match(/[^.!?\n,:]+[.!?\n,:]+/g) || [text];
    
    // 2. Load Queue
    speechQueue = sentences.map(s => s.trim()).filter(s => s.length > 0);

    // 3. Start Processing
    processQueue(onStart, onEnd);
};

export const stopSpeech = () => {
    if (abortController) {
        abortController.abort();
        abortController = null;
    }
    speechQueue = [];
    isPlaying = false;
    if (currentSource) {
        currentSource.stop();
        currentSource = null;
    }
    window.speechSynthesis.cancel();
    // Suspend audio context to kill reverb instantly
    if(audioContext && audioContext.state === 'running') {
        audioContext.suspend();
    }
};
