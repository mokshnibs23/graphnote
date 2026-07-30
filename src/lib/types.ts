export type ColumnType = 'numeric' | 'categorical' | 'date';

export interface NumericStats {
  min: number;
  max: number;
  mean: number;
  median: number;
  missing: number;
}

export interface CategoricalStats {
  unique: number;
  missing: number;
}

export interface ColumnInfo {
  name: string;
  type: ColumnType;
  stats: NumericStats | CategoricalStats;
}

export type Row = Record<string, string | number | null | undefined>;

export interface GroupResult {
  groups: { group: string; value: number | null }[];
  chart_type: 'bar';
}

export interface FilterResult {
  matched_rows: number;
  sample: Row[];
}

export interface StatResult {
  column: string;
  stat: string;
  value: number;
}

export type ToolOutput = GroupResult | FilterResult | StatResult | { error: string };

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: unknown;
}

export interface DisplayMessage {
  role: 'user' | 'ai';
  text: string;
  toolName?: string;
  toolOutput?: ToolOutput;
}
