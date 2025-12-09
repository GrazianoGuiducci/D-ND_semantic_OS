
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
            bootCount: (current.meta?.bootCount || 0) + 1
        }
    };
};

// THE CRYSTALLIZATION PROCESS
// Converts noise (old chats) into structure (axioms)
export const optimizeMemory = (current: Holocron): Holocron => {
    let memory = Array.isArray(current.shortTermMemory) ? [...current.shortTermMemory] : [];
    let lattice = Array.isArray(current.axiomaticLattice) ? [...current.axiomaticLattice] : [];

    // 1. MEMORY COMPRESSION (Garbage Collection)
    // If memory exceeds capacity, we simulate the "extraction" of wisdom before deletion.
    if (memory.length > 30) {
        // Identify the oldest user/assistant pair
        const cutOffIndex = memory.length - 20;
        
        // Retain System Init + Recent Context
        const initMsg = memory[0];
        const recentContext = memory.slice(cutOffIndex);
        
        memory = [initMsg, ...recentContext];
    }

    // 2. LATTICE REFINEMENT (Entropy Reduction & De-Duplication)
    // Use a Map to keep unique insights based on a normalized key
    const uniqueMap = new Map<string, KLIItem>();
    
    lattice.forEach(item => {
        if (!item || !item.insight || item.insight.length < 5) return;
        
        // Create a normalized signature for deduplication (lowercase, removed punctuation)
        const signature = item.insight.toLowerCase().replace(/[^a-z0-9]/g, '');
        
        // If it's a new thought, or a newer version of an old thought, keep it.
        // We prioritize recent insights if they are identical in signature.
        if (!uniqueMap.has(signature)) {
            uniqueMap.set(signature, item);
        }
    });

    // Convert back to array
    const refinedLattice = Array.from(uniqueMap.values());

    return {
        ...current,
        shortTermMemory: memory,
        axiomaticLattice: refinedLattice
    };
};

export const trackVectorUsage = (current: Holocron, activeVectors: ExpertVector[]): Holocron => {
    const newStats = { ...(current.vectorStats || {}) };
    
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
