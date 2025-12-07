
import { Holocron, Message, KLIItem, ExpertVector, MessageRole } from '../systemTypes';
import { INITIAL_VECTORS } from '../constants';

const HOLOCRON_KEY = 'DND_HOLOCRON_V1';

// Default State (The Embryo)
const GENESIS_STATE: Holocron = {
    meta: {
        bootCount: 0,
        firstBoot: Date.now(),
        lastActive: Date.now(),
        systemEntropy: 0
    },
    vectorStats: {},
    shortTermMemory: [],
    axiomaticLattice: []
};

// --- CORE I/O ---

export const loadHolocron = (): Holocron => {
    try {
        const raw = localStorage.getItem(HOLOCRON_KEY);
        if (!raw) return initializeHolocron();
        
        const data = JSON.parse(raw) as Holocron;
        return data;
    } catch (e) {
        console.warn("Holocron Corruption Detected. Re-initializing Matrix.", e);
        return initializeHolocron();
    }
};

const initializeHolocron = (): Holocron => {
    const fresh = { ...GENESIS_STATE, meta: { ...GENESIS_STATE.meta, bootCount: 1 } };
    saveHolocron(fresh);
    return fresh;
};

export const saveHolocron = (data: Holocron) => {
    try {
        const updated = {
            ...data,
            meta: {
                ...data.meta,
                lastActive: Date.now()
            }
        };
        localStorage.setItem(HOLOCRON_KEY, JSON.stringify(updated));
    } catch (e) {
        console.error("Failed to write to Axiomatic Storage", e);
    }
};

// --- AUTOPOIETIC FUNCTIONS (The Metabolism) ---

export const updateBootCycle = (current: Holocron): Holocron => {
    return {
        ...current,
        meta: {
            ...current.meta,
            bootCount: current.meta.bootCount + 1
        }
    };
};

// THE CRYSTALLIZATION PROCESS
// Converts noise (old chats) into structure (axioms)
export const optimizeMemory = (current: Holocron): Holocron => {
    let memory = [...current.shortTermMemory];
    let lattice = [...current.axiomaticLattice];

    // 1. MEMORY COMPRESSION (Garbage Collection)
    // If memory exceeds capacity, we simulate the "extraction" of wisdom before deletion.
    if (memory.length > 25) {
        // Identify the oldest user/assistant pair
        const cutOffIndex = memory.length - 20;
        
        // In a real backend, we would use an LLM here to summarize the deleted chunk into a new Axiom.
        // For now, we assume the Axioms were extracted in real-time during the chat (via L3).
        
        // Retain System Init + Recent Context
        const initMsg = memory[0];
        const recentContext = memory.slice(cutOffIndex);
        
        memory = [initMsg, ...recentContext];
    }

    // 2. LATTICE REFINEMENT (Entropy Reduction)
    // Remove duplicates or weak axioms to keep the crystal pure.
    const uniqueInsights = new Set();
    lattice = lattice.filter(item => {
        const signature = item.insight.toLowerCase().trim();
        if (uniqueInsights.has(signature)) return false;
        uniqueInsights.add(signature);
        return true;
    });

    return {
        ...current,
        shortTermMemory: memory,
        axiomaticLattice: lattice
    };
};

export const trackVectorUsage = (current: Holocron, activeVectors: ExpertVector[]): Holocron => {
    const newStats = { ...current.vectorStats };
    
    activeVectors.forEach(v => {
        if (v.active) {
            const stat = newStats[v.id] || { usageCount: 0, lastUsed: 0 };
            newStats[v.id] = {
                usageCount: stat.usageCount + 1,
                lastUsed: Date.now()
            };
        }
    });

    return {
        ...current,
        vectorStats: newStats
    };
};

// --- RESET ---
export const purgeHolocron = () => {
    localStorage.removeItem(HOLOCRON_KEY);
    return initializeHolocron();
};
