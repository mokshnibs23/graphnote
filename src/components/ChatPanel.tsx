import { useState } from 'react';
import type { DisplayMessage } from '../lib/types';
import ResultBlock from './ResultBlock';

const EXAMPLES = [
  'Give me a summary of this dataset',
  "What's the average of the main numeric column, grouped by category?",
  'Are there any outliers or anomalies I should know about?',
];

interface Props {
  ready: boolean;
  messages: DisplayMessage[];
  thinking: boolean;
  onAsk: (question: string) => void;
}

export default function ChatPanel({ ready, messages, thinking, onAsk }: Props) {
  const [value, setValue] = useState('');

  function submit() {
    const q = value.trim();
    if (!q) return;
    setValue('');
    onAsk(q);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-4">
        {messages.length === 0 && (
          <div className="m-auto text-center text-textFaint max-w-[340px]">
            <div className="font-display text-base text-textMuted mb-1.5">
              {ready ? 'Ask something about your data' : 'No dataset loaded yet'}
            </div>
            <div>Try one of these:</div>
            <div className="flex flex-col gap-1.5 mt-3.5">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  disabled={!ready}
                  onClick={() => onAsk(ex)}
                  className="bg-surface border border-line text-textMuted font-mono text-[11.5px] px-2.5 py-1.5 rounded-sm text-left hover:border-teal hover:text-text disabled:opacity-40"
                >
                  "{ex}"
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`max-w-[82%] ${m.role === 'user' ? 'self-end' : 'self-start'}`}>
            <div
              className={`px-3.5 py-2.5 rounded text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                m.role === 'user' ? 'bg-tealDim text-[#EAFFFB]' : 'bg-surface border border-line'
              }`}
            >
              {m.text}
            </div>
            {m.toolName && m.toolOutput && <ResultBlock toolName={m.toolName} toolOutput={m.toolOutput} />}
          </div>
        ))}

        {thinking && (
          <div className="max-w-[82%] self-start">
            <div className="px-3.5 py-2.5 rounded text-[11.5px] font-mono text-textFaint bg-surface border border-line">
              thinking...
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2 px-4.5 py-3.5 border-t border-line">
        <input
          value={value}
          disabled={!ready}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="Ask about your data..."
          className="flex-1 bg-surface border border-line rounded-sm text-text px-3 py-2.5 text-[13.5px] focus:outline-none focus:border-teal disabled:opacity-50"
        />
        <button
          onClick={submit}
          disabled={!ready}
          className="bg-teal text-[#0A1614] font-semibold text-[13px] px-4.5 rounded-sm disabled:bg-line disabled:text-textFaint"
        >
          Ask
        </button>
      </div>
    </div>
  );
}
