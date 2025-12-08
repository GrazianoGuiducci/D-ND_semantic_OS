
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
  Dreaming = 'AUTONOMOUS_DREAMING'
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

export interface KLIItem {
  id: string;
  timestamp: number;
  insight: string;
  sourceId: string; 
}

export type Language = 'en' | 'it';

// --- NEW AWARENESS TYPES ---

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
    axiomaticLattice: KLIItem[];
}
