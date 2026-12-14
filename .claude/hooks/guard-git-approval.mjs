#!/usr/bin/env node
// PreToolUse:Bash|PowerShell — every `git commit` and every `git push` needs the user's explicit yes
// in that turn. The approval is a command prefix (hooks run in the harness's environment, where an
// inline shell assignment never arrives); it must be anchored, single and unchained, or an
// approved-looking fragment carries the rest of a chain. Verbs are counted in EXECUTABLE text only:
// heredoc bodies and quoted strings are data, so a message that mentions pushing doesn't trip it.
import { readEvent, deny } from './lib/read-stdin.mjs';

const cmd = (readEvent()?.tool_input?.command || '').trim();
const executable = cmd
    .replace(/<<-?\s*['"]?(\w+)['"]?\s*\r?\n[\s\S]*?\r?\n\1\b/g, ' ')
    .replace(/"[^"]*"|'[^']*'/g, ' ');

const INTEGRATION_BRANCH = /\b(master|main|develop|release[\w./-]*)\b/;

for (const [verb, token] of [['commit', 'ALLOW_COMMIT'], ['push', 'ALLOW_PUSH']]) {
    const count = (executable.match(new RegExp(`\\bgit\\s+${verb}\\b`, 'gi')) || []).length;
    if (count === 0) continue;

    // Bash: `ALLOW_COMMIT=1 git commit …` · PowerShell: `$env:ALLOW_COMMIT='1'; git commit …`
    const prefix = new RegExp(`^(?:${token}=1\\s+|\\$env:${token}\\s*=\\s*\\S*\\s*;\\s*)git\\s+${verb}\\b`);
    const approved = process.env[token] === '1' || prefix.test(executable);

    if (!approved) {
        const integration = verb === 'push' && INTEGRATION_BRANCH.test(cmd)
            ? ' This push names an integration branch.' : '';
        deny(`Blocked: every \`git ${verb}\` needs the user's explicit yes first.${integration} Show the ` +
            `user the ${verb === 'push' ? 'branch and the commits to push' : 'commit message'}, wait for ` +
            `approval in that turn, then run that single ${verb} with the exact prefix ` +
            `\`${token}=1 git ${verb} …\` (PowerShell: \`$env:${token}='1'; git ${verb} …\`), ` +
            'nothing before it and nothing chained after it. Approval covers one action.');
    }
    if (count > 1) {
        deny(`Blocked: the approval covers ONE ${verb}, but this command has ${count}. Run them one at a time.`);
    }
    // Not trimmed: trimming would eat the newline that marks a following command.
    const tail = executable.replace(prefix, '');
    if (/[;&|]/.test(tail) || /\n\s*\S/.test(tail)) {
        deny(`Blocked: an approved ${verb} must be a single command — this one chains more work. ` +
            `Run the ${verb} alone, then the rest separately.`);
    }
}
process.exit(0);
