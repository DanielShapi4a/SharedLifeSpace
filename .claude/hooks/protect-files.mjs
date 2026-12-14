#!/usr/bin/env node
// PreToolUse:Edit|Write|MultiEdit — block agent edits to secrets, lockfiles, git internals and
// installed dependencies. Case-insensitive: on Windows `.ENV` reaches the same file as `.env`.
// A repo with more generated files adds its own project-level hook beside this one.
import { readEvent, deny } from './lib/read-stdin.mjs';

const input = readEvent()?.tool_input || {};
const target = (input.file_path || input.path || '').replace(/\\/g, '/');

const ALLOWED = [/(^|\/)\.env\.(example|sample|template)$/i];

const PROTECTED = [
    /(^|\/)\.env(\.|$)/i,
    /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|poetry\.lock|Cargo\.lock)$/i,
    /(^|\/)\.git\//i,
    /(^|\/)node_modules\//i,
];

if (target && !ALLOWED.some((re) => re.test(target)) && PROTECTED.some((re) => re.test(target))) {
    deny(`Blocked: ${target} is protected (secret / lockfile / git internals / installed dependency). ` +
        'Ask the user to change it themselves, or adjust .claude/hooks/protect-files.mjs on purpose.');
}
process.exit(0);
