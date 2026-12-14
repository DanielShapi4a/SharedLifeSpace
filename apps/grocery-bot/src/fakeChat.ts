// Try the bot on the laptop: type messages, read the replies. No WhatsApp involved. Run with `npm run chat`.
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createInterface } from 'node:readline';
import { handleMessage } from './app/handleMessage.ts';
import { openDatabase } from './storage/database.ts';

const DATABASE_PATH = process.env['BOT_DB_PATH'] ?? './data/fake-chat.sqlite';
const FAKE_CHAT_ID = 'fake-chat';
const IGNORED_MESSAGE_NOTE = '(not a command, the bot stays quiet)';

mkdirSync(dirname(DATABASE_PATH), { recursive: true });
const database = openDatabase(DATABASE_PATH);
const terminal = createInterface({ input: process.stdin, output: process.stdout, prompt: '> ' });

const replyToLine = (messageText: string): void => {
  // Boundary (style guide §1.3): one bad message prints its error and the chat keeps running.
  try {
    console.log(handleMessage(database, FAKE_CHAT_ID, messageText) ?? IGNORED_MESSAGE_NOTE);
  } catch (error) {
    console.error(`⚠️ ${error instanceof Error ? error.message : String(error)}`);
  }
  terminal.prompt();
};

console.log(`Fake chat on ${DATABASE_PATH}. Type a message, Ctrl+C to quit.`);
terminal.on('line', replyToLine);
terminal.on('close', () => database.close());
terminal.prompt();
