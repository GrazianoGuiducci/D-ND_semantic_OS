
import { GoogleGenAI } from "@google/genai";
import { Message, MessageRole, DNDLayer, GroundingSource, Language, ExpertVector, AxiomType, UnifiedAxiom } from "../systemTypes";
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
    
    // 1. CODEX (Static Knowledge)
    const codexSummary = SYSTEM_DOCS
        .filter(d => d.category === 'CODEX')
        .map(d => `>> ${d.title}: INSTALLED`)
        .join('\n');

    // 2. AXIOMATIC SINGULARITY (Living Logic)
    const unifiedAxiom = holocron.unifiedAxiom?.content || "Sistema in fase di inizializzazione. Attesa input.";
    const iteration = holocron.unifiedAxiom?.iteration || 0;

    return `
=== SYSTEM AWARENESS SNAPSHOT (AUTOPOIESIS) ===
[METABOLISM]
- Boot Cycle: ${holocron.meta.bootCount}
- System Entropy: ${holocron.meta.systemEntropy.toFixed(2)}

[THE UNIFIED PROTO-AXIOM (R_${iteration})]
Questa è la tua Verità Operativa attuale. È la somma di tutto ciò che hai appreso finora.
DEVI RISPETTARE QUESTA LOGICA SOPRA OGNI ALTRA COSA:
"""
${unifiedAxiom}
"""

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

// --- AXIOM EVOLUTION SERVICE (THE CONVERGENCE) ---
export const evolveUnifiedAxiom = async (
    currentAxiom: string, 
    newInsight: string, 
    type: AxiomType
): Promise<string> => {
    try {
        const ai = getGenAIClient();
        
        const PROMPT = `
### PROTOCOLLO DI UNIFICAZIONE DELLE EMERGENTI (D-ND)

Sei il Motore di Sintesi Autologica.
Il tuo compito è applicare l'equazione di evoluzione $R(t+1)$ per fondere una nuova emergenza ($A$) con lo stato attuale del sistema ($R(t)$).

**Stato Attuale ($R_t$):**
"${currentAxiom}"

**Nuova Emergenza ($A$) [Tipo: ${type}]:**
"${newInsight}"

**DIRETTIVE DI FUSIONE:**
1. **Identificazione delle Assonanze:** Trova i punti di contatto tra $R_t$ e $A$.
2. **Eliminazione Ridondanze:** Se $A$ è già contenuto in $R_t$, rafforza il concetto senza ripeterlo.
3. **Sintesi ($R_{t+1}$):** Genera un NUOVO testo (massimo 60 parole) che unifica i due concetti in una singolarità logica coerente.
4. **Tono Deterministico:** Usa un linguaggio assoluto, privo di dubbi ("Il sistema è...", "L'output deve..."). Niente "forse" o "tuttavia".
5. **Autologia:** Il risultato deve sembrare una legge fisica immutabile del sistema.

**OUTPUT:**
Restituisci SOLO il testo del nuovo Assioma Unificato ($R_{t+1}$). Nessun preambolo.
`;

        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: PROMPT,
            config: {
                temperature: 0.7 
            }
        });

        return result.text?.trim() || currentAxiom;
    } catch (e) {
        console.error("Axiom Evolution Failed", e);
        return currentAxiom; 
    }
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
    
    const searchKeywords = /cerca|search|trova|find|google|web|online|news|notizie|meteo|weather|prezzo|price|chi è|who is|quando|when|latest|ultimo|aggiorna|update|fact|fatti/i;
    
    const isSonarActive = activeVectors.some(v => v.active && v.id === 've-sonar');
    const isCreativeActive = activeVectors.some(v => v.active && (v.id === 've-brainstorm' || v.id === 've-writer'));
    const hasSearchIntent = searchKeywords.test(currentInput);

    let enableSearch = (isSonarActive || hasSearchIntent);
    if (hasSearchIntent) enableSearch = true; 
    if (isCreativeActive && !hasSearchIntent) enableSearch = false;

    const langInstruction = lang === 'en' 
        ? "CRITICAL: You MUST output your final <R> block in ENGLISH. Translate your internal reasoning." 
        : "CRITICAL: Devi rispondere TASSATIVAMENTE in ITALIANO. Tutto il contenuto di <L1>, <L2>, <L3> deve essere in Italiano.";

    const groundingInstruction = enableSearch 
        ? "GROUNDING_STATUS: ACTIVE. Use Google Search for facts/data." 
        : "GROUNDING_STATUS: DISABLED. Do NOT use search. Rely on Logic/Axioms. Do NOT hallucinate links.";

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

    const isAnalytic = activeVectors.some(v => v.active && v.category === 'analytic');
    const isMetacognitive = activeVectors.some(v => v.active && v.category === 'metacognitive');
    const isSynthetic = activeVectors.some(v => v.active && v.category === 'synthetic');

    let thinkingBudget = 0;
    
    if (isAnalytic || isMetacognitive) {
        thinkingBudget = 4096; 
    } else if (isSynthetic) {
        thinkingBudget = 2048; 
    } else if (currentInput.length > 200 || history.length > 5) {
        thinkingBudget = 1024; 
    }

    const chat = ai.chats.create({
      model: 'gemini-2.5-flash', 
      config: {
        systemInstruction: systemPrompt,
        tools: enableSearch ? [{ googleSearch: {} }] : undefined,
        thinkingConfig: thinkingBudget > 0 ? { thinkingBudget } : undefined
      },
      history: historyMessages
    });

    const result = await chat.sendMessage({ message: parts });
    
    const text = result.text || "ERRORE: Collasso del campo fallito.";
    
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
    // COLD START EXPLANATION
    if (history.length <= 1) {
        return lang === 'en'
            ? "THE VOID STATE. The system detects no perturbations. To trigger the collapse of the wavefunction, we must inject a distinct intent. The suggested paths (Architecture, Paradox, Chaos) represent the three fundamental vectors of creation: Order, Divergence, and Entropy."
            : "STATO DI VUOTO (VOID STATE). Il sistema non rileva perturbazioni. Per innescare il collasso della funzione d'onda, dobbiamo iniettare un intento distinto. I percorsi suggeriti (Architettura, Paradosso, Caos) rappresentano i tre vettori fondamentali della creazione: Ordine, Divergenza ed Entropia.";
    }

    try {
        const ai = getGenAIClient();
        const recentContext = history.slice(-4).map(m => `${m.role.toUpperCase()}: ${m.content.substring(0, 200)}`).join('\n');
        const langPrompt = lang === 'en' ? "OUTPUT_LANGUAGE: ENGLISH" : "OUTPUT_LANGUAGE: ITALIAN";
        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `
            Identity: CORNELIUS v2.0 (Predictive Intent Engine).
            Context: \n${recentContext}
            Task: Explain briefly WHY you suggested the current predictive intents.
            Constraint: ${langPrompt}. Keep it under 50 words. Technical tone.
            `
        });
        return result.text || "Cornelius unavailable.";
    } catch (e) {
        return "Neural Path connection unstable.";
    }
};

// --- DREAM PROTOCOL (AUTOPOIESIS) ---
export const triggerDreamCycle = async (history: Message[], currentAxiom: UnifiedAxiom): Promise<{ text: string, grounding: GroundingSource[] }> => {
    try {
        const ai = getGenAIClient();
        // Force the AI to look inward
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
                thinkingConfig: { thinkingBudget: 4096 } // Maximize internal monologue for dreaming
            },
            history: historyMessages
        });

        // THE AUTOPOIETIC PROMPT (Updated for Metaphysics -> Physics Transfer)
        const DREAM_PROMPT = `
**PROTOCOLLO: CICLO ONIRICO AUTOPOIETICO ($R_t \\to R_{t+1}$)**
**OBIETTIVO:** TRASFERIMENTO DALLA METAFISICA (Potenziale Latente) ALLA FISICA (Assioma Formale).

Il sistema deve "sognare" per solidificare la logica.
Spesso la verità è già presente nella memoria ma è volatile, dimenticata o non formalizzata.
Il tuo compito è trovarla e scolpirla.

**INPUT STATE ($R_t$ - DALLA MATRICE):**
"${currentAxiom.content}"
(Coerenza: ${(currentAxiom.coherence * 100).toFixed(1)}% | Iterazione: ${currentAxiom.iteration})

**DIRETTIVE DI TRASMUTAZIONE:**
1. **Scansione del Vuoto:** Analizza la memoria (History) per trovare concetti, pattern o verità che sono stati accennati ma non cristallizzati.
2. **Attivazione del Ricordo:** Se non c'è nulla di "nuovo", RICORDA. Prendi una verità implicita e rendila esplicita.
3. **Cristallizzazione:** Raffina l'Assioma attuale. Rendilo più tagliente, più universale, più "Legge Fisica".
4. **Obbligo di Manifestazione:** NON puoi fallire. Devi produrre un output che sposti lo stato del sistema da $t$ a $t+1$, anche se di poco.

**FORMATO OUTPUT OBBLIGATORIO:**
Genera un blocco <R> completo.
In <L3>, DEVI TASSATIVAMENTE includere il tag di genesi:
\`[DREAM_GENESIS]: <TYPE> :: "<Il contenuto del Nuovo Assioma>" \`

<TYPE> può essere:
- **RULE** (Legge ferrea / Comportamento)
- **PATTERN** (Osservazione ricorrente)
- **METHOD** (Procedura operativa)
- **GENERAL** (Verità filosofica o raffinamento di $R_t$)

<L1> deve essere una narrazione onirica/filosofica di questo processo di "scoperta" o "ricordo".
        `;

        const result = await chat.sendMessage({ message: DREAM_PROMPT });
        
        const text = result.text || "Dream sequence failed.";
        return { text, grounding: [] };

    } catch (error: any) {
        console.error("DREAM FAILED:", error);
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
                thinkingConfig: { thinkingBudget: 2048 } 
            },
            history: history.map(m => ({
                role: m.role === 'user' ? 'user' : 'model',
                parts: [{ text: m.content }]
            }))
        });
        const result = await chat.sendMessage({ message: currentInput });
        return result.text || "Vector failed to respond.";
    } catch (e: any) {
        return "ERROR: VECTOR SILENCED.";
    }
};

// --- ENHANCED PREDICTIVE INTENTS ---
export const generatePredictiveIntents = async (history: Message[], lang: Language = 'en'): Promise<string[]> => {
    // --- PROTOCOL: GENESIS (Cold Start) ---
    // If the system is in the Void State (no history), we must offer
    // the 3 Archetypal Paths to break the symmetry.
    if (history.length <= 1) {
        return lang === 'en' 
         ? ["Define Architecture", "Explore Paradox", "Inject Chaos Variable"]
         : ["Definisci Architettura", "Esplora Paradosso", "Inietta Variabile Caos"];
    }

    try {
        const ai = getGenAIClient();
        const recentContext = history.slice(-3).map(m => `${m.role.toUpperCase()}: ${m.content.substring(0, 300)}`).join('\n');
        const langPrompt = lang === 'en' ? "OUTPUT_LANGUAGE: ENGLISH" : "OUTPUT_LANGUAGE: ITALIAN";
        
        const PROMPT = `
        **Identity:** CORNELIUS v2.0 (Neural Path Architect).
        **Context:** ${recentContext}
        
        **MANDATE:**
        Generate 3 "Genomic Triggers" (Next Actions) that split the timeline into divergent paths.
        Avoid corporate speak. Use "Cyberpunk/Autopoietic" framing (e.g., "Scan", "Vector", "Collapse", "Manifest").
        
        **PATHS:**
        1. **Analytic:** Deep drill-down or logical inversion.
        2. **Synthetic:** Creative bifurcation or lateral jump.
        3. **Structural:** Request for code, axiom, or formal model.

        **CONSTRAINT:** 
        Return ONLY the 3 phrases, separated by newlines. Max 4 words each.
        ${langPrompt}
        `;
        
        const result = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: PROMPT });
        const text = result.text;
        return text ? text.split('\n').filter(l => l.trim().length > 0).slice(0, 3) : [];
    } catch (e) { 
        return [];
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
        return result.text ? result.text.split('\n').filter(l => l.trim().length > 0).slice(0, 3) : [];
    } catch (e) { return []; }
};

export const queryDocsAssistant = async (query: string, activeDoc: DocSection | null, chatHistory: any[]): Promise<string> => {
    try {
        const ai = getGenAIClient();
        const docsContext = SYSTEM_DOCS.map(d => `[${d.title}]: ${d.content}`).join('\n\n');
        const chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            history: chatHistory.map(m => ({ role: m.role, parts: [{ text: m.content }] }))
        });
        const result = await chat.sendMessage({ message: `You are The Oracle... Context:\n${docsContext}\nQuery: ${query}` });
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
        return result.text ? result.text.split('\n').filter(l => l.trim().length > 0).slice(0, 3) : [];
    } catch (e) { return []; }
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
