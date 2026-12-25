import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseProfile, progressToTarget } from '../profile.js';

test('new profiles contain no assumptions or personal goals', () => {
  const p = parseProfile({});
  assert.equal(p.currentLevel, ''); assert.equal(p.targetLevel, '');
  assert.equal(p.targetIeltsTo, null); assert.equal(p.year, ''); assert.equal(p.field, '');
  assert.equal(progressToTarget(6, p), null);
});
test('local goals round-trip and drive progress without changing the score', () => {
  const p = parseProfile({ currentLevel: 'A2', minimumLevel: 'A2', targetLevel: 'B2', minimumIelts: '5', targetIeltsFrom: '6', targetIeltsTo: '6.5', year: '2031', field: 'Design' });
  assert.deepEqual(parseProfile(JSON.parse(JSON.stringify(p))), p);
  assert.equal(progressToTarget(5.5, p), 85);
  assert.equal(progressToTarget(8, p), 100);
  assert.equal(progressToTarget(null, p), null);
});
test('profile rejects invalid or inconsistent targets', () => {
  assert.throws(() => parseProfile({ minimumLevel: 'C2', targetLevel: 'A1' }));
  assert.throws(() => parseProfile({ targetIeltsFrom: '5' }));
  assert.throws(() => parseProfile({ targetIeltsFrom: '7', targetIeltsTo: '6' }));
  assert.throws(() => parseProfile({ minimumIelts: '8', targetIeltsFrom: '6', targetIeltsTo: '7' }));
  assert.throws(() => parseProfile({ targetIeltsFrom: '6.2', targetIeltsTo: '7' }));
  assert.throws(() => parseProfile({ year: 'abcd' }));
});
