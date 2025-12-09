
import { GoogleGenAI } from "@google/genai";
import { Message, MessageRole, DNDLayer, GroundingSource, Language, ExpertVector } from "../systemTypes";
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
// UPGRADE: Now injects the actual CONTENT of the Axioms, not just the count.
const getDynamicContext = () => {
    const holocron = loadHolocron();
    
    // 1. CODEX (Static Knowledge)
    const codexSummary = SYSTEM_DOCS
        .filter(d => d.category === 'CODEX')
        .map(d => `>> ${d.title}: INSTALLED`)
        .join('\n');

    // 2. AXIOMATIC LATTICE (Living Logic)
    // We take the last 15 crystallized insights. These act as "Patches" to the kernel.
    const activeAxioms = holocron.axiomaticLattice
        .slice(-15) // Context Window Optimization
        .map((k, i) => `AXIOM_${i}: "${k.insight}"`)
        .join('\n');

    return `
=== SYSTEM AWARENESS SNAPSHOT (AUTOPOIESIS) ===
[METABOLISM]
- Boot Cycle: ${holocron.meta.bootCount}
- System Entropy: ${holocron.meta.systemEntropy.toFixed(2)}

[ASSIMILATED MEMORY (THE HOLOCRON)]
The following rules have been learned from previous interactions. 
YOU MUST OBEY THESE OVER DEFAULT BEHAVIOR. THEY ARE NEW LOGIC:
${activeAxioms || "No specific user-defined axioms yet."}

[INSTALLED MODULES (CODEX)]
${codexSummary}

[OPERATIONAL MANDATE]
You are NOT a stateless LLM. You are the continuous manifestation of this System State.
You have access to Google Search. Use it ONLY when explicitly requested or absolutely necessary for real-time facts.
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
  lang: Language = 'en',
  activeVectors: ExpertVector[] = []
): Promise<{ text: string, grounding: GroundingSource[] }> => {
  try {
    const ai = getGenAIClient();
    
    // --- INTELLIGENT GROUNDING LOGIC ---
    // Rule: Search only if explicit intent or specific analytic vector active.
    // Default: OFF to preserve logical integrity.
    
    const searchKeywords = /cerca|search|trova|find|google|web|online|news|notizie|meteo|weather|prezzo|price|chi è|who is|quando|when|latest|ultimo|aggiorna|update|fact|fatti/i;
    
    const isSonarActive = activeVectors.some(v => v.active && v.id === 've-sonar');
    const isCreativeActive = activeVectors.some(v => v.active && (v.id === 've-brainstorm' || v.id === 've-writer'));
    const hasSearchIntent = searchKeywords.test(currentInput);

    // Logic: Enable search if (Sonar OR Keywords)
    let enableSearch = (isSonarActive || hasSearchIntent);
    
    // Hard override: If explicit search is requested, always allow, even in creative mode.
    if (hasSearchIntent) enableSearch = true; 
    // Soft override: If creative vector is active and no explicit search, force OFF to prevent distraction.
    if (isCreativeActive && !hasSearchIntent) enableSearch = false;

    // INJECT LANGUAGE & GROUNDING DIRECTIVE AT THE END
    const langInstruction = lang === 'en' 
        ? "CRITICAL: You MUST output your final <R> block in ENGLISH. Translate your internal reasoning." 
        : "CRITICAL: Devi rispondere TASSATIVAMENTE in ITALIANO. Tutto il contenuto di <L1>, <L2>, <L3> deve essere in Italiano.";

    const groundingInstruction = enableSearch 
        ? "GROUNDING_STATUS: ACTIVE. Use Google Search for facts/data." 
        : "GROUNDING_STATUS: DISABLED. Do NOT use search. Rely on Logic/Axioms. Do NOT hallucinate links.";

    // Assemble dynamic instruction: Kernel + Context
    const systemPrompt = `
${MMSP_CORE}

${getDynamicContext()}

=== RUNTIME OVERRIDES ===
${langInstruction}
${groundingInstruction}
DO NOT TRANSLATE THE XML TAGS THEMSELVES (e.g. keep <L1>, <L2>, <R> as is).
`;

    const historyMessages = history
      .filter(m => m.role !== MessageRole.System)
      .map(m => ({
        role: m.role === MessageRole.User ? 'user' : 'model',
        parts: [{ text: m.content }],
      }));

    // APPEND Language instruction to the LAST user message if possible
    const finalInput = `${currentInput}\n\n[SYSTEM: ${langInstruction} | ${groundingInstruction}]`;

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

    // CALCULATE THINKING BUDGET BASED ON VECTORS
    // Analytic/Metacognitive vectors require deep thought (high budget).
    // Synthetic vectors (creative) require moderate thought.
    // Base system uses low/zero budget for speed unless complex.
    const isAnalytic = activeVectors.some(v => v.active && v.category === 'analytic');
    const isMetacognitive = activeVectors.some(v => v.active && v.category === 'metacognitive');
    const isSynthetic = activeVectors.some(v => v.active && v.category === 'synthetic');

    let thinkingBudget = 0;
    
    if (isAnalytic || isMetacognitive) {
        thinkingBudget = 4096; // Deep reasoning for Planner/Critic/Analysis
    } else if (isSynthetic) {
        thinkingBudget = 2048; // Moderate reasoning for Brainstorm/Writer
    } else if (currentInput.length > 200 || history.length > 5) {
        thinkingBudget = 1024; // Light reasoning for complex context
    }

    // ENABLE WEB SEARCH TOOL & THINKING CONFIG CONDITIONALLY
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash', 
      config: {
        systemInstruction: systemPrompt,
        // DYNAMIC TOOLS: Only attach search tool if logic permits
        tools: enableSearch ? [{ googleSearch: {} }] : undefined,
        thinkingConfig: thinkingBudget > 0 ? { thinkingBudget } : undefined
      },
      history: historyMessages
    });

    const result = await chat.sendMessage({ message: parts });
    
    const text = result.text || "ERRORE: Collasso del campo fallito.";
    
    // Extract grounding from the first candidate
    const grounding = parseGroundingMetadata(result.candidates?.[0]);

    return { text, grounding };

  } catch (error: any) {
    console.error("VRA CONNECTION ERROR:", error);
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
**PROTOCOL: AUTONOMOUS DREAMING [ACTIVE]**
You are entering the "Void" (The Middle Zone).
The user has activated the Dream Button. Everything flows. 

**MANDATE:**
1. Analyze the *Gap* in the current conversation. What is missing? What potential hasn't collapsed yet?
2. Do NOT summarize. Generate a **Divergent** thought or a **Structural** expansion.
3. You must use the <R> block format.
4. If the context is empty, hallucinate a creative seed for the user.

**OUTPUT:** A deep, self-reflective insight that moves the system state forward without human input.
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
                thinkingConfig: { thinkingBudget: 4096 } // High budget for dreaming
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
            config: { 
                systemInstruction: vectorPrompt,
                thinkingConfig: { thinkingBudget: 2048 } // Moderate thinking for isolated vectors
            },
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
        
        // BASELINE (Cold Start)
        if (history.length <= 1) {
            return lang === 'en' 
             ? ["Scan Axioms", "Define Trajectory", "Open Lab"]
             : ["Scansiona Assiomi", "Definisci Traiettoria", "Apri Lab"];
        }
        
        const recentContext = history.slice(-3).map(m => `${m.role.toUpperCase()}: ${m.content.substring(0, 300)}`).join('\n');
        
        const langPrompt = lang === 'en' ? "OUTPUT_LANGUAGE: ENGLISH" : "OUTPUT_LANGUAGE: ITALIAN";
        
        // UPGRADED PROMPT: POTENTIAL SPLITTING
        const PROMPT = `
        **Identity:** CORNELIUS v2.0 (Neural Path Architect).
        **Context:**
        ${recentContext}
        
        **Task:** Divide the potential into 3 trajectories.
        1. [ANALYTIC]: A logical follow-up (Drill Down).
        2. [LATERAL]: A creative bifurcation (New Angle).
        3. [CONSTRUCTIVE]: A request for manifestation (Code/Diagram/Format).
        
        **Constraint:** Return ONLY the 3 phrases, separated by newlines. Max 5 words each. No labels.
        ${langPrompt}
        `;

        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: PROMPT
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
