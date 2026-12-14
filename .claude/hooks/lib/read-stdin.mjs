// Shared plumbing for PreToolUse hooks: parse the event from stdin; deny(msg) = block (exit 2).
import { readFileSync } from 'node:fs';

// Fail-open is deliberate — a broken hook must never wedge every git/edit operation — but EVERY
// fail-open path warns, so the hooks can't go quiet at once without saying so. A silent one
// looks exactly like a passing hook: the suite read stdin a way that returned nothing, and all of them
// appeared wide open while being perfectly correct.
const warn = (why) =>
    console.error(
        `[claude-hook] WARNING: ${why} — this hook is failing OPEN, so the action runs unchecked. ` +
        'If this recurs, the hook wiring is broken.',
    );

export const readEvent = () => {
    let raw;
    try {
        raw = readFileSync(0, 'utf8');
    } catch (e) {
        warn(`the PreToolUse event could not be read from stdin (${e.code})`);
        return null;
    }
    if (!raw.trim()) {
        warn('the PreToolUse event arrived empty');
        return null;
    }
    try {
        return JSON.parse(raw);
    } catch {
        warn('the PreToolUse event JSON did not parse');
        return null;
    }
};

export const deny = (message) => {
    console.error(message);
    process.exit(2);
};
