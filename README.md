# graphnote

An AI data analyst: upload a CSV, ask it questions in plain English, and it uses
real tool-calling (not just free-text chat) to filter, group, and compute stats
on your data, rendering the result as a table, number, or bar chart.

Stack: React, TypeScript, Vite, Tailwind CSS, PapaParse, plain SVG charts,
Anthropic API via a Vercel serverless function.

## How it works

1. CSV is parsed entirely in the browser with PapaParse — nothing is uploaded anywhere.
2. Your question + a description of the dataset's columns is sent to `/api/chat`.
3. Claude picks one of three tools (`filter_data`, `group_by`, `compute_stat`) and
   returns which one to run and with what arguments.
4. The frontend executes that tool locally against the parsed rows (your actual
   data never leaves the browser — only the question and the tool's output do).
5. The result is sent back to Claude, which writes a short plain-English answer,
   and the raw result renders as a chart/table/number alongside it.

## Local development

```bash
npm install
npm run dev
```

The dev server runs the frontend on Vite. The `/api/chat` function only runs
when deployed to Vercel (or via `vercel dev` locally) — see below.

## Setting up your Anthropic API key

1. Get a key from [console.anthropic.com](https://console.anthropic.com).
2. **Never put it in frontend code or commit it.** It belongs on the server only.
3. Locally with the Vercel CLI: `npm i -g vercel`, then `vercel dev` (it reads `.env`).
4. In production: add `ANTHROPIC_API_KEY` under your Vercel project's
   Settings → Environment Variables.

## Deploying to Vercel

```bash
npm i -g vercel
vercel
```

Set `ANTHROPIC_API_KEY` in the Vercel dashboard before your first real request —
the `/api/chat` function will return a clear error if it's missing.

## Extending it

- Add a `suggest_chart` tool so Claude can pick line/scatter charts, not just bar.
- Let the model loop through multiple tool calls per question instead of one.
- Persist datasets/chat with `localStorage` or a small backend so a refresh
  doesn't lose your session.
- This tool-calling pattern (model picks a function, you execute it locally,
  feed the result back) is the same one worth porting into Charted's AI panel.
