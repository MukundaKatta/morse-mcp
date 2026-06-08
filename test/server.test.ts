import { strict as assert } from 'node:assert';
import { test } from 'node:test';

import { encode, decode } from '../src/server.js';

test('encodes SOS', () => {
  assert.equal(encode('SOS'), '... --- ...');
});

test('encodes HELLO WORLD', () => {
  assert.equal(encode('HELLO WORLD'), '.... . .-.. .-.. --- / .-- --- .-. .-.. -..');
});

test('decodes SOS', () => {
  assert.equal(decode('... --- ...'), 'SOS');
});

test('decodes HELLO WORLD', () => {
  assert.equal(decode('.... . .-.. .-.. --- / .-- --- .-. .-.. -..'), 'HELLO WORLD');
});

test('encodes digits and punctuation', () => {
  assert.equal(encode('42!'), '....- ..--- -.-.--');
});

test('decode strips unknown sequences gracefully', () => {
  // Unknown letter codes drop to empty.
  assert.equal(decode('xyz'), '');
});

test('round trip uppercase', () => {
  const orig = 'CQ CQ DE W1AW';
  assert.equal(decode(encode(orig)), orig);
});

test('empty input round-trips', () => {
  assert.equal(encode(''), '');
});

test('encode lowercases input', () => {
  assert.equal(encode('sos'), '... --- ...');
});

test('encode drops unknown chars without empty word separators', () => {
  // The middle "word" is entirely unsupported characters; it must not
  // leave a phantom empty segment (no " / / " in the output).
  assert.equal(encode('A ## B'), '.- / -...');
});

test('encode collapses extra whitespace between words', () => {
  assert.equal(encode('SO   S'), '... --- / ...');
});

test('decode tolerates surrounding whitespace', () => {
  assert.equal(decode('  ... --- ...  '), 'SOS');
});

test('round trip with punctuation', () => {
  const orig = 'HELLO, WORLD!';
  assert.equal(decode(encode(orig)), orig);
});
