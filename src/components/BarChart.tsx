import { fmt } from '../lib/analysis';

interface Props {
  groups: { group: string; value: number | null }[];
}

export default function BarChart({ groups }: Props) {
  const w = 420;
  const h = 180;
  const pad = 30;
  const max = Math.max(...groups.map((g) => g.value || 0), 1);
  const barW = (w - pad * 2) / groups.length;

  return (
    <svg viewBox={`0 0 ${w} ${h + 34}`} width="100%" style={{ maxWidth: 440 }}>
      {groups.map((g, i) => {
        const barH = ((g.value || 0) / max) * (h - pad);
        const x = pad + i * barW;
        const y = h - barH;
        return (
          <g key={g.group}>
            <rect x={x + barW * 0.15} y={y} width={barW * 0.7} height={barH} fill="#4FD1C5" rx="1" />
            <text x={x + barW / 2} y={h + 14} textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#7C8E93">
              {String(g.group).slice(0, 10)}
            </text>
            <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#EAF0EF">
              {g.value !== null ? fmt(g.value) : ''}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
