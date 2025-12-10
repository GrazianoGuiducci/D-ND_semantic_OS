
import { Holocron, Message, KLIItem, ExpertVector, MessageRole, UnifiedAxiom, EvolutionMatrix } from '../systemTypes';
import { INITIAL_VECTORS } from '../constants';

const HOLOCRON_KEY = 'DND_HOLOCRON_V3'; // Bumped version for Matrix Support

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
    axiomaticLattice: [],
    unifiedAxiom: {
        content: "Il sistema osserva il potenziale latente e attende la prima perturbazione per collassare in una forma coerente.",
        iteration: 0,
        lastEvolution: Date.now(),
        coherence: 1.0,
        dominantType: 'GENERAL'
    },
    evolutionMatrices: [] // New Store
};

// --- CORE I/O ---

export const loadHolocron = (): Holocron => {
    try {
        const raw = localStorage.getItem(HOLOCRON_KEY);
        if (!raw) return initializeHolocron();
        
        const data = JSON.parse(raw) as Holocron;
        // Migration check for V2 -> V3
        if (!data.evolutionMatrices) {
            return { ...data, evolutionMatrices: [] };
        }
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

export const optimizeMemory = (current: Holocron): Holocron => {
    let memory = Array.isArray(current.shortTermMemory) ? [...current.shortTermMemory] : [];
    
    // MEMORY COMPRESSION (Garbage Collection)
    if (memory.length > 30) {
        const cutOffIndex = memory.length - 20;
        const initMsg = memory[0];
        const recentContext = memory.slice(cutOffIndex);
        memory = [initMsg, ...recentContext];
    }

    return {
        ...current,
        shortTermMemory: memory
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

// --- MATRIX GENERATOR (NUCLEUS CLUSTERING) ---
export const generateEvolutionMatrix = (dimension: number = 8, intensity: number = 0.5): EvolutionMatrix => {
    const cells = [];
    
    // Create organic clusters ("The Nucleus")
    // We pick 1-2 random centers and generate density around them
    const centers = [
        { x: Math.floor(Math.random() * dimension), y: Math.floor(Math.random() * dimension) },
        { x: Math.floor(Math.random() * dimension), y: Math.floor(Math.random() * dimension) }
    ];

    for (let y = 0; y < dimension; y++) {
        for (let x = 0; x < dimension; x++) {
            // Calculate distance to nearest center
            let minDst = Infinity;
            centers.forEach(c => {
                const dst = Math.sqrt(Math.pow(x - c.x, 2) + Math.pow(y - c.y, 2));
                if (dst < minDst) minDst = dst;
            });

            // Probability decreases with distance (Gaussian-ish)
            const probability = Math.max(0, 1 - (minDst / (dimension * 0.6)));
            // Add some noise
            const noise = (Math.random() - 0.5) * 0.2;
            const finalValue = Math.max(0, Math.min(1, probability + noise));

            cells.push({
                x,
                y,
                value: finalValue, // Represents probability/weight
                active: finalValue > (1 - intensity) // Active threshold
            });
        }
    }

    return {
        id: Date.now().toString(),
        timestamp: Date.now(),
        dimension,
        cells,
        dominantHue: '#10b981' // Default emerald, overwritten by UI logic
    };
};
