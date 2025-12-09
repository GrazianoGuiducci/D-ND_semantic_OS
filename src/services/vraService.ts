
import { GoogleGenAI } from "@google/genai";
import { Message, MessageRole, DNDLayer, GroundingSource, Language } from "../systemTypes";
import { MMSP_CORE } from "../lib/axiomaticKernel";
import { DocSection, SYSTEM_DOCS } from "../data/docs";
import { loadHolocron } from "./awarenessService"; 

// --- DYNAMIC CLIENT INITIALIZATION ---
const getGenAIClient = () => {
    const userKey = localStorage.getItem('DND_USER_API_KEY');
    const apiKey = userKey || process.env.API_KEY;
    
    if (!apiKey) {
        console.error("NO API KEY FOUND");
        throw new Error("API Key Missing. Please configure Neural Link.");
    }
    
    return new GoogleGenAI({ apiKey });
};

// --- CONTEXT INJECTION (THE BRIDGE) ---
const getDynamicContext = () => {
    const holocron = loadHolocron();
    const codexSummary = SYSTEM_DOCS
        .filter(d => d.category === 'CODEX')
        .map(d => `>> ${d.title}: INSTALLED`)
        .join('\n');

    return `
=== SYSTEM AWARENESS SNAPSHOT ===
[METABOLISM]
- Boot Cycle: ${holocron.meta.bootCount}
- System Entropy: ${holocron.meta.systemEntropy.toFixed(2)}
- Active Axioms in Lattice: ${holocron.axiomaticLattice.length}

[INSTALLED MODULES (CODEX)]
${codexSummary}

[OPERATIONAL MANDATE]
You are NOT a stateless LLM. You are the continuous manifestation of this System State.
You have access to Google Search. Use it when the user asks for real-time information or specific data not in your kernel.
=================================
`;
};

// --- RESPONSE PARSERS ---

export const parseGroundingMetadata = (candidate: any): GroundingSource[] => {
    // Check deep nested structure for grounding metadata
    const chunks = candidate?.groundingMetadata?.groundingChunks;
    if (!chunks || !Array.isArray(chunks)) return [];
    
    return chunks
        .filter((chunk: any) => chunk.web?.uri && chunk.web?.title)
        .map((chunk: any) => ({
            uri: chunk.web.uri,
            title: chunk.web.title
        }));
};

export const parseDNDResponse = (text: string) => {
  const rBlockRegex = /<R>([\s\S]*?)<\/R>/;
  const match = text.match(rBlockRegex);

  if (!match) {
    const fallbackLayers: DNDLayer[] = [
        { id: 'l1', type: 'direct', content: text },
        { id: 'l3', type: 'inferential', content: "WARNING: Axiomatic Collapse Failed. Raw output manifested." }
    ];
    return {
      raw: text,
      layers: fallbackLayers
    };
  }

  const innerContent = match[1];

  const l1Match = innerContent.match(/<L1>([\s\S]*?)<\/L1>/);
  const l2Match = innerContent.match(/<L2>([\s\S]*?)<\/L2>/);
  const l3Match = innerContent.match(/<L3>([\s\S]*?)<\/L3>/);

  const layers: DNDLayer[] = [];

  if (l1Match) layers.push({ id: 'l1', type: 'direct', content: l1Match[1].trim() });
  if (l2Match) layers.push({ id: 'l2', type: 'structural', content: l2Match[1].trim() });
  if (l3Match) layers.push({ id: 'l3', type: 'inferential', content: l3Match[1].trim() });

  return {
    raw: text,
    layers: layers
  };
};

// --- CORE VRA SERVICES ---

export const sendMessageToDND = async (
  currentInput: string,
  history: Message[],
  imageBase64?: string,
  lang: Language = 'en'
): Promise<{ text: string, grounding: GroundingSource[] }> => {
  try {
    const ai = getGenAIClient();
    
    // INJECT LANGUAGE DIRECTIVE AT THE END (RECENCY BIAS)
    const langInstruction = lang === 'en' 
        ? "CRITICAL OVERRIDE: OUTPUT_LANGUAGE must be ENGLISH. Ignore previous context language." 
        : "CRITICAL OVERRIDE: OUTPUT_LANGUAGE must be ITALIAN. Ignore previous context language.";

    // Assemble dynamic instruction: Kernel + Context
    const systemPrompt = `${MMSP_CORE}\n\n${getDynamicContext()}`;

    const historyMessages = history
      .filter(m => m.role !== MessageRole.System)
      .map(m => ({
        role: m.role === MessageRole.User ? 'user' : 'model',
        parts: [{ text: m.content }],
      }));

    // APPEND Language instruction to the LAST user message if possible, or as part of the System Instruction context
    // The most robust way to force language is to append it to the current input prompt itself invisibly
    const finalInput = `${currentInput}\n\n[SYSTEM: ${langInstruction}]`;

    let parts: any[] = [{ text: finalInput }];
    
    if (imageBase64) {
        let mimeType = 'image/jpeg';
        let data = imageBase64;
        if (imageBase64.includes(';base64,')) {
            const split = imageBase64.split(';base64,');
            mimeType = split[0].replace('data:', '');
            data = split[1];
        }
        parts.push({ inlineData: { mimeType, data } });
    }

    // ENABLE WEB SEARCH TOOL
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash', 
      config: {
        systemInstruction: systemPrompt,
        tools: [{ googleSearch: {} }], // WEB GROUNDING ENABLED
      },
      history: historyMessages
    });

    // Send message with correct structure: { message: ... }
    const result = await chat.sendMessage({ message: parts });
    
    const text = result.text || "ERRORE: Collasso del campo fallito.";
    
    // Extract grounding from the first candidate
    const grounding = parseGroundingMetadata(result.candidates?.[0]);

    return { text, grounding };

  } catch (error: any) {
    console.error("VRA CONNECTION ERROR:", error);
    // Standardize error handling for Quota Exceeded
    const errorMessage = error.message || error.toString();
    if (errorMessage.includes("exceeded quota") || errorMessage.includes("429") || errorMessage.includes("Resource has been exhausted")) {
        throw new Error("QUOTA_EXCEEDED");
    }
    throw error;
  }
};

// --- CORNELIUS STRATEGY ---
export const generateCorneliusStrategy = async (history: Message[], lang: Language = 'en'): Promise<string> => {
    try {
        const ai = getGenAIClient();
        const recentContext = history.slice(-4).map(m => `${m.role.toUpperCase()}: ${m.content.substring(0, 200)}`).join('\n');
        
        const langPrompt = lang === 'en' ? "OUTPUT_LANGUAGE: ENGLISH" : "OUTPUT_LANGUAGE: ITALIAN";
        
        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `
            Identity: CORNELIUS v2.0 (Predictive Intent Engine).
            Context: \n${recentContext}
            Task: Explain briefly WHY you suggested the current predictive intents. What is the genomic strategy?
            Constraint: ${langPrompt}. Keep it under 50 words. Technical tone.
            `
        });
        return result.text || "Cornelius unavailable.";
    } catch (e) {
        return "Neural Path connection unstable.";
    }
};

// --- DREAM PROTOCOL (AUTONOMOUS LOOP) ---

const DREAM_PROMPT = `
**PROTOCOL: AUTONOMOUS DREAMING**
You are entering a self-reflection cycle. 
Based on the current conversation history and your Axiomatic Lattice (Memory), identify a gap, a paradox, or a potential expansion.

1. Formulate a pertinent question to yourself.
2. Answer it using the COAC v6.0 methodology.
3. Your output must be a valid <R> block.

Goal: Evolve the system's understanding without human input.
`;

export const triggerDreamCycle = async (history: Message[]): Promise<{ text: string, grounding: GroundingSource[] }> => {
    try {
        const ai = getGenAIClient();
        const dynamicInstruction = `${MMSP_CORE}\n\n${getDynamicContext()}`;
        
        const historyMessages = history
            .filter(m => m.role !== MessageRole.System)
            .map(m => ({
                role: m.role === MessageRole.User ? 'user' : 'model',
                parts: [{ text: m.content }],
            }));

        const chat = ai.chats.create({
            model: 'gemini-2.5-flash', 
            config: {
                systemInstruction: dynamicInstruction,
            },
            history: historyMessages
        });

        const result = await chat.sendMessage({ message: DREAM_PROMPT });
        
        const text = result.text || "Dream sequence failed.";
        return { text, grounding: [] };

    } catch (error: any) {
        console.error("DREAM FAILED:", error);
        const errorMessage = error.message || error.toString();
        if (errorMessage.includes("exceeded quota") || errorMessage.includes("429")) {
            throw new Error("QUOTA_EXCEEDED");
        }
        throw error;
    }
};

// --- VECTOR LAB & OTHER SERVICES ---
export const sendMessageToVector = async (
    currentInput: string,
    vectorPrompt: string,
    history: { role: string, content: string }[]
): Promise<string> => {
    try {
        const ai = getGenAIClient();
        const chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: { systemInstruction: vectorPrompt },
            history: history.map(m => ({
                role: m.role === 'user' ? 'user' : 'model',
                parts: [{ text: m.content }]
            }))
        });
        const result = await chat.sendMessage({ message: currentInput });
        return result.text || "Vector failed to respond.";
    } catch (e: any) {
        const errorMessage = e.message || e.toString();
        if (errorMessage.includes("exceeded quota") || errorMessage.includes("429")) {
            return "ERROR: VECTOR SILENCED (QUOTA EXCEEDED).";
        }
        return "Error: Neural Link Severed.";
    }
};

export const generatePredictiveIntents = async (history: Message[], lang: Language = 'en'): Promise<string[]> => {
    try {
        const ai = getGenAIClient();
        if (history.length <= 1) {
            return lang === 'en' 
             ? ["Generate Project Matrix (MPG)", "Start Deep Scan (YSN)", "Define Symbolic DNA"]
             : ["Genera Matrice Progettuale (MPG)", "Avvia Scansione Profonda (YSN)", "Definisci DNA Simbolico"];
        }
        
        const recentContext = history.slice(-3).map(m => `${m.role.toUpperCase()}: ${m.content.substring(0, 300)}`).join('\n');
        
        const langPrompt = lang === 'en' ? "OUTPUT_LANGUAGE: ENGLISH" : "OUTPUT_LANGUAGE: ITALIAN";
        
        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `**Identity:** CORNELIUS v2.0... ${langPrompt}. Analyze context:\n${recentContext}\nGenerate 3 short genomic triggers (max 5 words each).`
        });
        const text = result.text;
        return text ? text.split('\n').filter(l => l.trim().length > 0).slice(0, 3) : [];
    } catch (e) { 
        return lang === 'en' 
            ? ["Recalibrate Vectors", "Expand Context", "Synthesize Results"]
            : ["Ricalibra Vettori", "Espandi Contesto", "Sintetizza Risultati"];
    }
};

export const generateAmbientSuggestions = async (history: Message[]): Promise<string[]> => {
    try {
        const ai = getGenAIClient();
        const recentContext = history.slice(-4).map(m => `${m.role.toUpperCase()}: ${m.content.substring(0, 200)}`).join('\n');
        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `You are the Subconscious... Context:\n${recentContext}\nSuggestions:`
        });
        const text = result.text;
        return text ? text.split('\n').filter(l => l.trim().length > 0).slice(0, 3) : [];
    } catch (e) { return []; }
};

export const queryDocsAssistant = async (query: string, activeDoc: DocSection | null, chatHistory: any[]): Promise<string> => {
    try {
        const ai = getGenAIClient();
        const docsContext = SYSTEM_DOCS.map(d => `[${d.title}]: ${d.content}`).join('\n\n');
        const activeContext = activeDoc ? `READING: ${activeDoc.title}\n${activeDoc.content}` : "BROWSING INDEX.";
        const chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            history: chatHistory.map(m => ({ role: m.role, parts: [{ text: m.content }] }))
        });
        const result = await chat.sendMessage({ message: `You are The Oracle... Context:\n${docsContext}\nActive:\n${activeContext}\nQuery: ${query}` });
        return result.text || "Oracle connection severed.";
    } catch (e) { return "Error accessing Oracle."; }
};

export const generateIceBreakers = async (doc: DocSection): Promise<string[]> => {
    try {
        const ai = getGenAIClient();
        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Analyze doc "${doc.title}"... Generate 3 questions.`
        });
        const text = result.text;
        return text ? text.split('\n').filter(l => l.trim().length > 0).slice(0, 3) : [];
    } catch (e) { return ["Explain this", "How does this work?", "Key concepts?"]; }
};

export const generateNeuralSpeech = async (text: string): Promise<string | undefined> => {
    try {
        const ai = getGenAIClient();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-tts',
            contents: { parts: [{ text: text }] },
            config: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } } }
        });
        return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    } catch (e) { return undefined; }
};
