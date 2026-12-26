import test from 'node:test';
import assert from 'node:assert/strict';
import { oyuncuMesaji } from '../public/sohbet/mesaj.js';
const m = (text, ek = {}) => oyuncuMesaji({ userId: 7, name: 'Ali', text, badges: [], ...ek }, '99');
test('tank seçimi ve sıradan mesaj', () => {
  assert.deepEqual(m('3'), { id: '7', ad: 'Ali', tur: 3 });
  assert.equal(m('!5').tur, 5); assert.equal(m('10').tur, 10); assert.equal(m('9 geldim').tur, 9); assert.equal(m('2 geliyorum').tur, 2);
  for (const x of ['selam', '12', '0', '100', '[emote:1:a]']) assert.equal(m(x).tur, null);
});
test('yayıncı ve botlar tank olmaz', () => {
  assert.equal(m('1', { userId: 99 }), null); assert.equal(m('1', { name: 'BotRix' }), null); assert.equal(m('1', { badges: ['broadcaster'] }), null);
});
test('Xdestrys kendi kanalında yayıncıyken de drift arabasıyla gelir', () => {
  assert.deepEqual(m('selam', { userId: 99, name: 'Xdestrys', badges: ['broadcaster'] }), { id: '99', ad: 'Xdestrys', tur: null });
});
