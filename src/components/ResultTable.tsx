import type { Row } from '../lib/types';

export default function ResultTable({ sample }: { sample: Row[] }) {
  if (!sample.length) return null;
  const cols = Object.keys(sample[0]);

  return (
    <table className="w-full border-collapse font-mono text-xs">
      <thead>
        <tr>
          {cols.map((c) => (
            <th key={c} className="text-left px-2 py-1 border-b border-line text-text font-medium">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sample.map((r, i) => (
          <tr key={i}>
            {cols.map((c) => (
              <td key={c} className="px-2 py-1 border-b border-line text-textMuted">
                {String(r[c] ?? '')}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
