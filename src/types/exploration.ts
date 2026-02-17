export interface ExplorationState {
  tree: ScriptNode[];
}

export interface ScriptNode {
  id: string; // UUID
  scriptId: string; // e.g., "A15", "B32"
  notes: string; // Optional notes, max 100 chars
  timestamp: number;
  parentId: string | null;
  children: string[]; // array of child node IDs
}

