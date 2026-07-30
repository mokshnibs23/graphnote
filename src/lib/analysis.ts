import type { ColumnInfo, Row, GroupResult, FilterResult, StatResult, ToolOutput } from './types';

export function analyzeColumns(rows: Row[]): ColumnInfo[] {
  if (!rows.length) return [];
  const names = Object.keys(rows[0]);

  return names.map((name) => {
    const vals = rows.map((r) => r[name]).filter((v) => v !== null && v !== undefined && v !== '');
    const numeric = vals.length > 0 && vals.every((v) => typeof v === 'number');
    let type: ColumnInfo['type'] = 'categorical';

    if (numeric) {
      type = 'numeric';
    } else if (vals.length && /^\d{4}-\d{2}-\d{2}/.test(String(vals[0]))) {
      type = 'date';
    }

    if (type === 'numeric') {
      const nums = vals as number[];
      const sum = nums.reduce((a, b) => a + b, 0);
      const mean = sum / nums.length;
      const sorted = [...nums].sort((a, b) => a - b);
      return {
        name,
        type,
        stats: {
          min: Math.min(...nums),
          max: Math.max(...nums),
          mean,
          median: sorted[Math.floor(sorted.length / 2)],
          missing: rows.length - vals.length,
        },
      };
    }

    const uniq = new Set(vals);
    return {
      name,
      type,
      stats: { unique: uniq.size, missing: rows.length - vals.length },
    };
  });
}

export function schemaDescription(columns: ColumnInfo[], rowCount: number): string {
  const lines = columns.map((c) => {
    if (c.type === 'numeric') {
      const s = c.stats as { min: number; max: number; mean: number; missing: number };
      return `- ${c.name} (numeric): min ${fmt(s.min)}, max ${fmt(s.max)}, mean ${fmt(s.mean)}, missing ${s.missing}`;
    }
    if (c.type === 'date') {
      const s = c.stats as { missing: number };
      return `- ${c.name} (date), missing ${s.missing}`;
    }
    const s = c.stats as { unique: number; missing: number };
    return `- ${c.name} (categorical): ${s.unique} unique values, missing ${s.missing}`;
  });
  return `${lines.join('\n')}\nTotal rows: ${rowCount}.`;
}

export function fmt(n: number): string {
  if (typeof n !== 'number' || Number.isNaN(n)) return String(n);
  return Math.abs(n) >= 1000
    ? n.toLocaleString(undefined, { maximumFractionDigits: 1 })
    : (Math.round(n * 100) / 100).toString();
}

// ---- Tool implementations executed locally against the parsed rows ----

function filterData(rows: Row[], args: { column: string; operator: string; value: unknown }): FilterResult {
  const { column, operator, value } = args;
  const filtered = rows.filter((r) => {
    const v = r[column];
    if (v === undefined || v === null) return false;
    switch (operator) {
      case '>': return (v as number) > (value as number);
      case '<': return (v as number) < (value as number);
      case '>=': return (v as number) >= (value as number);
      case '<=': return (v as number) <= (value as number);
      case '==': return String(v) === String(value);
      case '!=': return String(v) !== String(value);
      case 'contains': return String(v).toLowerCase().includes(String(value).toLowerCase());
      default: return true;
    }
  });
  return { matched_rows: filtered.length, sample: filtered.slice(0, 8) };
}

function groupBy(
  rows: Row[],
  args: { group_column: string; agg_column: string; agg_function: string }
): GroupResult {
  const { group_column, agg_column, agg_function } = args;
  const groups: Record<string, number[]> = {};

  rows.forEach((r) => {
    const raw = r[group_column];
    const key = raw === undefined || raw === null || raw === '' ? '(missing)' : String(raw);
    if (!groups[key]) groups[key] = [];
    const v = r[agg_column];
    if (typeof v === 'number') groups[key].push(v);
  });

  const result = Object.entries(groups)
    .map(([key, vals]) => {
      let value: number | null;
      if (agg_function === 'sum') value = vals.reduce((a, b) => a + b, 0);
      else if (agg_function === 'count') value = vals.length;
      else if (agg_function === 'min') value = vals.length ? Math.min(...vals) : null;
      else if (agg_function === 'max') value = vals.length ? Math.max(...vals) : null;
      else value = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
      return { group: key, value };
    })
    .sort((a, b) => (b.value || 0) - (a.value || 0));

  return { groups: result.slice(0, 20), chart_type: 'bar' };
}

function computeStat(
  rows: Row[],
  columns: ColumnInfo[],
  args: { column: string; stat: string }
): StatResult | { error: string } {
  const { column, stat } = args;
  const col = columns.find((c) => c.name === column);
  if (!col || col.type !== 'numeric') return { error: 'column not numeric or not found' };

  const vals = rows.map((r) => r[column]).filter((v): v is number => typeof v === 'number');
  let value: number;
  if (stat === 'sum') value = vals.reduce((a, b) => a + b, 0);
  else if (stat === 'min') value = Math.min(...vals);
  else if (stat === 'max') value = Math.max(...vals);
  else if (stat === 'median') {
    const s = [...vals].sort((a, b) => a - b);
    value = s[Math.floor(s.length / 2)];
  } else if (stat === 'std') {
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    value = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length);
  } else {
    value = vals.reduce((a, b) => a + b, 0) / vals.length;
  }
  return { column, stat, value };
}

export const TOOLS = [
  {
    name: 'filter_data',
    description: 'Filter dataset rows by a condition on one column. Returns match count and a sample of matching rows.',
    input_schema: {
      type: 'object',
      properties: {
        column: { type: 'string' },
        operator: { type: 'string', enum: ['>', '<', '>=', '<=', '==', '!=', 'contains'] },
        value: {},
      },
      required: ['column', 'operator', 'value'],
    },
  },
  {
    name: 'group_by',
    description:
      'Group rows by a categorical column and aggregate a numeric column. Use for "average X by Y" or "total X per Y" style questions. Returns data suitable for a bar chart.',
    input_schema: {
      type: 'object',
      properties: {
        group_column: { type: 'string' },
        agg_column: { type: 'string' },
        agg_function: { type: 'string', enum: ['mean', 'sum', 'count', 'min', 'max'] },
      },
      required: ['group_column', 'agg_column', 'agg_function'],
    },
  },
  {
    name: 'compute_stat',
    description: 'Compute a single summary statistic (mean, median, sum, min, max, std) for one numeric column.',
    input_schema: {
      type: 'object',
      properties: {
        column: { type: 'string' },
        stat: { type: 'string', enum: ['mean', 'median', 'sum', 'min', 'max', 'std'] },
      },
      required: ['column', 'stat'],
    },
  },
];

export function executeTool(
  name: string,
  input: Record<string, unknown>,
  rows: Row[],
  columns: ColumnInfo[]
): ToolOutput {
  if (name === 'filter_data') return filterData(rows, input as { column: string; operator: string; value: unknown });
  if (name === 'group_by') return groupBy(rows, input as { group_column: string; agg_column: string; agg_function: string });
  if (name === 'compute_stat') return computeStat(rows, columns, input as { column: string; stat: string });
  return { error: 'unknown tool' };
}
