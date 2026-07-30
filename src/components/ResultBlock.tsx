import type { ToolOutput } from '../lib/types';
import { fmt } from '../lib/analysis';
import BarChart from './BarChart';
import ResultTable from './ResultTable';

interface Props {
  toolName: string;
  toolOutput: ToolOutput;
}

export default function ResultBlock({ toolName, toolOutput }: Props) {
  return (
    <div className="mt-2 bg-surface border border-line border-l-2 border-l-teal rounded-sm px-3.5 py-3">
      <div className="font-mono text-[10px] uppercase tracking-wider text-teal mb-2">
        {toolName.replace('_', ' ')}
      </div>

      {toolName === 'group_by' && 'groups' in toolOutput && <BarChart groups={toolOutput.groups} />}

      {toolName === 'filter_data' && 'sample' in toolOutput && (
        <>
          <ResultTable sample={toolOutput.sample} />
          <div className="font-mono text-[11px] text-textFaint mt-1.5">{toolOutput.matched_rows} rows matched</div>
        </>
      )}

      {toolName === 'compute_stat' && 'value' in toolOutput && (
        <div className="font-display text-2xl text-teal">{fmt(toolOutput.value)}</div>
      )}

      {'error' in toolOutput && <div className="text-redpen text-xs font-mono">{toolOutput.error}</div>}
    </div>
  );
}
