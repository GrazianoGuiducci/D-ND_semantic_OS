
import { Language } from '../systemTypes';
import { generateNeuralSpeech } from './vraService';

// --- STATE ---
let audioContext: AudioContext | null = null;
let isMuted = false; // Controls System SFX only. Defaults to Unmuted (Sound On).
const TYPE_SOUND_THROTTLE = 50; 
let lastTypeTime = 0;

// --- STREAM-BURST QUEUE ---
// activeSessionId ensures we strictly ignore any async operations 
// belonging to a previous speech request (preventing "ghost" audio).
let activeSessionId = 0;
let currentSource: AudioBufferSourceNode | null = null;

// --- INITIALIZATION ---
export const initAudio = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000}); 
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
};

export const toggleMute = () => {
  if (isMuted) {
      isMuted = false;
      initAudio();
  } else {
      isMuted = true;
      // Note: We do NOT stop active speech here anymore, 
      // because speech is now manual/user-initiated and separate from "System SFX".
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

// --- ROBUST TTS ENGINE ---

const playNextChunk = async (
    sessionId: number,
    queue: string[],
    onStartCallback?: () => void,
    onEndCallback?: () => void
) => {
    // 1. ZOMBIE CHECK: If session changed, die immediately.
    // Note: Removed check for !audioContext because we init it on demand if missing.
    // Removed isMuted check because TTS is now manual override.
    if (sessionId !== activeSessionId) {
        if (onEndCallback) onEndCallback();
        return;
    }

    // 2. END OF QUEUE
    if (queue.length === 0) {
        if (onEndCallback) onEndCallback();
        return;
    }

    const textChunk = queue.shift();
    if (!textChunk) {
        playNextChunk(sessionId, queue, onStartCallback, onEndCallback);
        return;
    }

    try {
        if (onStartCallback) onStartCallback();

        // 3. FETCH (Async)
        const audioBase64 = await generateNeuralSpeech(textChunk);

        // 4. ZOMBIE CHECK 2: Did session change while fetching?
        if (sessionId !== activeSessionId) return;

        if (audioBase64) {
            // Ensure context is ready
            if (!audioContext) initAudio();
            if (audioContext && audioContext.state === 'suspended') await audioContext.resume();
            
            if (audioContext) {
                const pcmData = base64ToUint8Array(audioBase64);
                const audioBuffer = createAudioBufferFromPCM(pcmData, audioContext);
                
                const source = audioContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(audioContext.destination);
                currentSource = source;

                source.onended = () => {
                    currentSource = null;
                    // Recursively play next, maintaining Session ID
                    playNextChunk(sessionId, queue, onStartCallback, onEndCallback);
                };
                
                source.start();
            }
        } else {
            // Skip bad chunk
            playNextChunk(sessionId, queue, onStartCallback, onEndCallback);
        }
    } catch (e) {
        console.warn("TTS Error", e);
        // Retry next chunk
        playNextChunk(sessionId, queue, onStartCallback, onEndCallback);
    }
};

export const speak = async (
    text: string, 
    lang: Language, 
    onStart?: () => void, 
    onEnd?: () => void
) => {
    // Clean up previous
    stopSpeech();

    // Removed the "if isMuted return" check. 
    // If the user clicks play, they want to hear it, even if system SFX are off.

    // START NEW SESSION
    activeSessionId++;
    const mySessionId = activeSessionId;

    // Smart Splitting (Logic Chunks)
    const rawSentences = text.match(/[^.!?\n]+[.!?\n]+/g) || [text];
    const speechQueue = rawSentences
        .map(s => s.trim())
        .filter(s => s.length > 1);

    if (speechQueue.length === 0) {
        if (onEnd) onEnd();
        return;
    }

    playNextChunk(mySessionId, speechQueue, onStart, onEnd);
};

export const stopSpeech = () => {
    // Incrementing ID effectively kills any pending async fetches from previous calls
    activeSessionId++; 
    
    if (currentSource) {
        try {
            currentSource.stop();
            currentSource.disconnect();
        } catch(e) {
            // Ignore errors if already stopped
        }
        currentSource = null;
    }
    
    window.speechSynthesis.cancel();
};
