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
