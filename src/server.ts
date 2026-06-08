#!/usr/bin/env node
/**
 * morse MCP server. Two tools: `encode`, `decode`.
 *
 * International Morse code per ITU-R M.1677-1. A-Z, 0-9, plus common
 * punctuation. Spaces between letters use ` `, words use ` / `.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const VERSION = '0.1.0';

const TABLE: Record<string, string> = {
  A: '.-',     B: '-...',   C: '-.-.',  D: '-..',
  E: '.',      F: '..-.',   G: '--.',   H: '....',
  I: '..',     J: '.---',   K: '-.-',   L: '.-..',
  M: '--',     N: '-.',     O: '---',   P: '.--.',
  Q: '--.-',   R: '.-.',    S: '...',   T: '-',
  U: '..-',    V: '...-',   W: '.--',   X: '-..-',
  Y: '-.--',   Z: '--..',
  '0': '-----',  '1': '.----', '2': '..---',
  '3': '...--',  '4': '....-', '5': '.....',
  '6': '-....',  '7': '--...', '8': '---..',
  '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..',
  "'": '.----.', '!': '-.-.--', '/': '-..-.',
  '(': '-.--.',  ')': '-.--.-',  '&': '.-...',
  ':': '---...', ';': '-.-.-.',  '=': '-...-',
  '+': '.-.-.',  '-': '-....-',  '_': '..--.-',
  '"': '.-..-.', '$': '...-..-', '@': '.--.-.',
};

const REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(TABLE).map(([k, v]) => [v, k]),
);

export function encode(text: string): string {
  return text
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      Array.from(word)
        .map((c) => TABLE[c] ?? '#')
        .filter((s) => s !== '#')
        .join(' '),
    )
    // Drop words that map to nothing (all characters unknown) so the output
    // never contains empty " / / " word separators.
    .filter(Boolean)
    .join(' / ');
}

export function decode(morse: string): string {
  return morse
    .trim()
    .split(/\s+\/\s+/)
    .map((word) =>
      word
        .split(/\s+/)
        .filter(Boolean)
        .map((c) => REVERSE[c] ?? '')
        .join(''),
    )
    .join(' ');
}

const server = new Server({ name: 'morse', version: VERSION }, { capabilities: { tools: {} } });

const TOOLS = [
  {
    name: 'encode',
    description: 'Encode text to International Morse. Letters separated by space, words by " / ".',
    inputSchema: {
      type: 'object',
      properties: { text: { type: 'string' } },
      required: ['text'],
    },
  },
  {
    name: 'decode',
    description: 'Decode Morse back to text. Expects " " between letters and " / " between words.',
    inputSchema: {
      type: 'object',
      properties: { morse: { type: 'string' } },
      required: ['morse'],
    },
  },
] as const;

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  try {
    if (name === 'encode') {
      const a = args as unknown as { text: string };
      return textResult(encode(a.text));
    }
    if (name === 'decode') {
      const a = args as unknown as { morse: string };
      return textResult(decode(a.morse));
    }
    return errorResult('unknown tool: ' + name);
  } catch (err) {
    return errorResult('morse failed: ' + (err as Error).message);
  }
});

function textResult(text: string) {
  return { content: [{ type: 'text', text }] };
}
function errorResult(message: string) {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write(`morse MCP server v${VERSION} ready on stdio\n`);
}
