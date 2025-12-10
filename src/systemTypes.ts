
export enum MessageRole {
  System = 'system',
  User = 'user',
  Assistant = 'model'
}

export enum VRAState {
  Idle = 'IDLE',
  Input = 'HUMAN_INPUT',
  ResonanceScan = 'RESONANCE_SCAN',
  Weaving = 'WEAVING_VECTORS',
  Collapsing = 'FIELD_COLLAPSE',
  Manifested = 'MANIFESTED',
  Dreaming = 'AUTONOMOUS_DREAMING',
  Evolving = 'AXIOM_EVOLUTION' // New State
}

export type LayerType = 'direct' | 'structural' | 'inferential';

export interface DNDLayer {
  id: string;
  type: LayerType;
  content: string;
}

export interface MessageAttachment {
  type: 'image';
  mimeType: string;
  data: string; // Base64
}

export interface GroundingSource {
    uri: string;
    title: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string; 
  layers?: DNDLayer[]; 
  attachment?: MessageAttachment;
  groundingSources?: GroundingSource[]; // For Web Search Results
  timestamp: number;
}

export interface ExpertVector {
  id: string;
  name: string;
  description: string;
  color: string;
  active: boolean;
  category: 'analytic' | 'synthetic' | 'metacognitive';
  systemPrompt: string; 
}

export type AxiomType = 'RULE' | 'PATTERN' | 'METHOD' | 'GENERAL';

// Deprecated array item, kept for legacy compatibility if needed
export interface KLIItem {
  id: string;
  timestamp: number;
  type: AxiomType;
  insight: string;
  sourceId: string; 
}

// --- NEW PROBABILISTIC MATRIX TYPES ---
export interface MatrixCell {
    x: number;
    y: number;
    value: number; // 0.0 - 1.0 (Probability/Intensity)
    active: boolean;
}

export interface EvolutionMatrix {
    id: string;
    timestamp: number;
    cells: MatrixCell[]; // Flattened grid state
    dimension: number; // e.g., 8 for 8x8
    dominantHue: string; // Hex or Tailwind class
}

// NEW: The Singular Resultant
export interface UnifiedAxiom {
    content: string;
    iteration: number;
    lastEvolution: number;
    coherence: number; // 0.0 - 1.0
    dominantType: AxiomType;
}

export type Language = 'en' | 'it';

export interface VectorStats {
    usageCount: number;
    lastUsed: number;
}

export interface SystemMeta {
    bootCount: number;
    firstBoot: number;
    lastActive: number;
    systemEntropy: number;
}

export interface Holocron {
    meta: SystemMeta;
    vectorStats: Record<string, VectorStats>;
    shortTermMemory: Message[];
    axiomaticLattice: KLIItem[]; // Legacy log
    unifiedAxiom: UnifiedAxiom; // The Active State (R)
    evolutionMatrices: EvolutionMatrix[]; // History of Matrix States for Probabilistic Calculation
}
