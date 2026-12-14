import { spawnSync } from 'node:child_process';
const hook = process.argv[2];
const cases = [
    ['git status', 0],
    ['git commit -m "x"', 2],
    ['ALLOW_COMMIT=1 git commit -m "push later"', 0],
    ["$env:ALLOW_COMMIT='1'; git commit -q -F msg.txt", 0],
    ['ALLOW_COMMIT=1 git commit -m x && git push', 2],
    ["$env:ALLOW_COMMIT='1'; git commit -m x; git push", 2],
    ['ALLOW_PUSH=1 git push origin refs/heads/a:refs/heads/a', 0],
    ['git push origin main', 2],
    ['echo hi; ALLOW_PUSH=1 git push', 2],
    ['ALLOW_COMMIT=1 git commit -m a\ngit commit -m b', 2],
    ['git log --grep "git push"', 0],
];
let bad = 0;
for (const [command, want] of cases) {
    const env = { ...process.env }; delete env.ALLOW_COMMIT; delete env.ALLOW_PUSH;
    const r = spawnSync('node', [hook], { input: JSON.stringify({ tool_input: { command } }), env });
    if (r.status !== want) { bad++; console.log('FAIL', want, r.status, JSON.stringify(command)); }
}
console.log(bad ? `${bad} failed` : `all ${cases.length} passed`);
