import type { ColumnInfo } from '../lib/types';

interface Props {
  filename: string;
  rowCount: number;
  columns: ColumnInfo[];
}

const badgeClass: Record<ColumnInfo['type'], string> = {
  numeric: 'bg-teal/15 text-teal',
  categorical: 'bg-redpen/15 text-redpen',
  date: 'bg-textMuted/20 text-textMuted',
};

export default function SummaryPanel({ filename, rowCount, columns }: Props) {
  return (
    <>
      <div className="bg-surface border border-line rounded-sm p-3">
        <div className="font-mono text-[10px] uppercase tracking-wider text-teal mb-2">Dataset</div>
        <Row label="File" value={filename} />
        <Row label="Rows" value={String(rowCount)} />
        <Row label="Columns" value={String(columns.length)} />
      </div>
      <div className="bg-surface border border-line rounded-sm p-3 mt-3.5">
        <div className="font-mono text-[10px] uppercase tracking-wider text-teal mb-2">Columns</div>
        <div className="flex flex-col gap-1.5">
          {columns.map((c) => (
            <div key={c.name} className="flex justify-between items-center px-2 py-1.5 bg-surfaceAlt rounded-sm text-xs">
              <span className="font-mono text-text">{c.name}</span>
              <span className={`text-[9.5px] px-1.5 py-0.5 rounded-full font-mono ${badgeClass[c.type]}`}>{c.type}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-xs text-textMuted py-0.5">
      <span>{label}</span>
      <b className="text-text font-mono font-medium">{value}</b>
    </div>
  );
}
