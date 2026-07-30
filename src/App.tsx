import { useState } from 'react';
import Papa from 'papaparse';
import DropZone from './components/DropZone';
import SummaryPanel from './components/SummaryPanel';
import ChatPanel from './components/ChatPanel';
import { analyzeColumns, schemaDescription, executeTool } from './lib/analysis';
import { askClaude } from './lib/claude';
import type { ColumnInfo, Row, ChatMessage, DisplayMessage, ToolOutput } from './lib/types';

export default function App() {
  const [filename, setFilename] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [columns, setColumns] = useState<ColumnInfo[]>([]);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [thinking, setThinking] = useState(false);

  function handleFile(file: File) {
    Papa.parse<Row>(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (res) => {
        setRows(res.data);
        setColumns(analyzeColumns(res.data));
        setFilename(file.name);
        setHistory([]);
        setMessages([]);
      },
    });
  }

  async function handleAsk(question: string) {
    setMessages((m) => [...m, { role: 'user', text: question }]);
    setThinking(true);

    const schema = schemaDescription(columns, rows.length);
    let workingHistory: ChatMessage[] = [...history, { role: 'user', content: question }];

    try {
      let data = await askClaude(workingHistory, schema);
      let toolName: string | undefined;
      let toolOutput: ToolOutput | undefined;

      const toolUseBlock = data.content.find((b) => b.type === 'tool_use');
      if (toolUseBlock && toolUseBlock.type === 'tool_use') {
        toolOutput = executeTool(toolUseBlock.name, toolUseBlock.input, rows, columns);
        toolName = toolUseBlock.name;

        workingHistory = [
          ...workingHistory,
          { role: 'assistant', content: data.content },
          {
            role: 'user',
            content: [{ type: 'tool_result', tool_use_id: toolUseBlock.id, content: JSON.stringify(toolOutput) }],
          },
        ];
        data = await askClaude(workingHistory, schema);
      }

      const textBlock = data.content.find((b) => b.type === 'text');
      const finalText = textBlock && textBlock.type === 'text' ? textBlock.text : '(no response)';
      workingHistory = [...workingHistory, { role: 'assistant', content: data.content }];

      setHistory(workingHistory);
      setMessages((m) => [...m, { role: 'ai', text: finalText, toolName, toolOutput }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setMessages((m) => [...m, { role: 'ai', text: `Something went wrong reaching the model: ${msg}` }]);
    } finally {
      setThinking(false);
    }
  }

  const ready = rows.length > 0;

  return (
    <div className="min-h-screen flex flex-col font-body">
      <div className="flex items-baseline gap-2.5 px-5.5 py-4 border-b border-line">
        <div className="font-display font-bold text-[19px] tracking-tight">
          graph<span className="text-teal">note</span>
        </div>
        <div className="text-xs text-textFaint font-mono">// ai data analyst — upload a csv, ask it questions</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] flex-1 min-h-[560px]">
        <div className="p-4.5 border-r border-line flex flex-col gap-3.5 overflow-y-auto">
          <DropZone onFile={handleFile} />
          {ready && <SummaryPanel filename={filename} rowCount={rows.length} columns={columns} />}
        </div>

        <ChatPanel ready={ready} messages={messages} thinking={thinking} onAsk={handleAsk} />
      </div>
    </div>
  );
}
