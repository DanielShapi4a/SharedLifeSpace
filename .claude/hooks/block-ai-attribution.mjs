#!/usr/bin/env node
// PreToolUse:Bash — no AI attribution in git metadata (org policy).
// It matches attribution CONSTRUCTS, not tool names: naming the tooling descriptively ("Add Claude
// Code hooks") is allowed, crediting it as an author is not.
// Known limit: `git commit -C|-c <sha>` reuses an existing message, which is not resolved here —
// such a message is already in history, and reviewers remain the backstop.
import { readEvent, deny } from './lib/read-stdin.mjs';
import { readFileSync } from 'node:fs';

const cmd = readEvent()?.tool_input?.command || '';
if (!/\b(git\s+commit|git\s+tag|gh\s+(pr|issue|release)|az\s+repos)\b/i.test(cmd)) process.exit(0);

let text = '';
const add = (s) => { if (s) text += ' ' + s; };

for (const m of cmd.matchAll(/-m\s+"([^"]*)"|-m\s+'([^']*)'|-m[= ]\s*([^\s"';|&]+)/g)) add(m[1] ?? m[2] ?? m[3]);
for (const m of cmd.matchAll(/--(?:body|title|description|message)[= ]\s*"([^"]*)"|--(?:body|title|description|message)[= ]\s*'([^']*)'|--(?:body|title|description|message)[= ]\s*([^\s"';|&]+)/g))
    add(m[1] ?? m[2] ?? m[3]);
for (const m of cmd.matchAll(/<<-?\s*['"]?(\w+)['"]?\s*\r?\n([\s\S]*?)\r?\n\1\b/g)) add(m[2]);
for (const m of cmd.matchAll(/(?:-F|--file|--body-file)[= ]\s*"?([^\s"';|&]+)"?/g)) {
    try { add(readFileSync(m[1], 'utf8')); } catch { /* unreadable → nothing to scan */ }
}

const AI = '(?:claude|anthropic|copilot|chatgpt|gpt-?[0-9]|gemini|codex|cursor)';
// Each entry is an attribution CONSTRUCT. "Co-authored-by" only counts as the trailer it is
// (line-start + colon), and "generated with" only when an AI follows — this repo legitimately
// generates configs "with build.ps1", and prose may name a trailer without being one.
const ATTRIBUTION = [
    /^\s*co-authored-by\s*:/im,
    new RegExp(`\\b(?:authored|written|created|generated|produced|assisted|co-?authored)\\s+(?:with|by)\\s+(?:the\\s+)?${AI}`, 'i'),
    new RegExp(`\\bgenerated\\s+with\\s+(?:an?\\s+)?ai\\b`, 'i'),
    new RegExp(`\\bwith\\s+(?:help|assistance)\\s+from\\s+(?:the\\s+)?${AI}`, 'i'),
    new RegExp(`${AI}\\s*<[^>]*@[^>]*>`, 'i'),
    new RegExp(`\\b${AI}[-\\s]?(?:generated|authored|assisted)\\b`, 'i'),
    new RegExp(`\\bcoauthoredby${AI}`, 'i'),
    /\bai[-\s]?(?:generated|assisted|authored)\b/i,
    /🤖/,
];

if (text && ATTRIBUTION.some((re) => re.test(text))) {
    deny('Blocked: git metadata must not ATTRIBUTE the work to an AI (Co-Authored-By trailers, ' +
        '"generated with…", "authored by <tool>", a tool as author-with-email, robot emoji) — ' +
        'Naming the tooling descriptively is fine ("Add Claude Code hooks"); ' +
        'crediting it as an author is not. Rewrite the message without the attribution.');
}
process.exit(0);
