#!/usr/bin/env node
// PreToolUse:Bash|PowerShell — on `git commit`, scan the staged diff for likely secrets.
// Dependency-free local guard; heavier scanners belong in CI. False positive? bypass once by
// starting the command with SECURITY_GATE_OFF=1 (or $env:SECURITY_GATE_OFF='1';).
import { readEvent, deny } from './lib/read-stdin.mjs';
import { execSync } from 'node:child_process';

const cmd = readEvent()?.tool_input?.command || '';
const bypassed = process.env.SECURITY_GATE_OFF === '1' || /SECURITY_GATE_OFF\s*=\s*['"]?1/.test(cmd);
if (!/\bgit\s+commit\b/.test(cmd) || bypassed) process.exit(0);

let diff = '';
try {
    diff = execSync('git diff --cached', { encoding: 'utf8', maxBuffer: 24 * 1024 * 1024 });
} catch {
    process.exit(0);
}

const PATTERNS = [
    [/AKIA[0-9A-Z]{16}/, 'AWS access key id'],
    [/-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/, 'private key block'],
    [/\b(sk-ant-api03|sk-[A-Za-z0-9]{20}|ghp_|gho_|github_pat_|xox[baprs]-)[A-Za-z0-9_\-]{10,}/, 'API token'],
    [/(?:password|secret|api[_-]?key|access[_-]?token)\s*[:=]\s*['"][^'"]{8,}['"]/i, 'hardcoded secret assignment'],
];

const hits = new Set();
for (const chunk of diff.split(/(?=^diff --git )/m)) {
    for (const [re, label] of PATTERNS) if (re.test(chunk)) hits.add(label);
}

if (hits.size) {
    deny(`Blocked commit: possible secret(s) in the staged diff — ${[...hits].join(', ')}. ` +
        'Move it to config/env. (False positive? ask the user, then bypass once with SECURITY_GATE_OFF=1.)');
}
process.exit(0);
