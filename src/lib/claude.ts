import { TOOLS } from './analysis';
import type { ChatMessage } from './types';

export interface ClaudeResponse {
  content: Array<
    | { type: 'text'; text: string }
    | { type: 'tool_use'; id: string; name: string; input: Record<string, unknown> }
  >;
}

export async function askClaude(messages: ChatMessage[], schema: string): Promise<ClaudeResponse> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system: `You are a data analyst assistant embedded in a tool called graphnote. The user has loaded a CSV with this schema:\n${schema}\nUse the available tools to answer questions about the data rather than guessing. After a tool result comes back, give a short, direct, plain-English answer (2-4 sentences) referencing the actual numbers. If something looks like a genuine outlier or anomaly, flag it clearly. Do not restate the whole schema back to the user.`,
      messages,
      tools: TOOLS,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API error ${res.status}: ${body}`);
  }
  return res.json();
}
