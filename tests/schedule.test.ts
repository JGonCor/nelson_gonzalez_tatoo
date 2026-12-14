import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colombiaDateTime, colombiaDay, isActive, remaining } from '../src/lib/schedule.ts';

test('colombiaDateTime interpreta la fecha del panel en hora de Colombia (UTC-5)', () => {
  assert.equal(colombiaDateTime('2026-12-31T23:59'), Date.parse('2027-01-01T04:59:00Z'));
  assert.equal(colombiaDateTime(''), null);
  assert.equal(colombiaDateTime(null), null);
  assert.equal(colombiaDateTime('31/12/2026'), null);
});

test('colombiaDay cubre el día completo', () => {
  assert.equal(colombiaDay('2026-12-20', 'start'), Date.parse('2026-12-20T05:00:00Z'));
  assert.equal(colombiaDay('2026-12-20', 'end'), Date.parse('2026-12-21T04:59:59.999Z'));
  assert.equal(colombiaDay(undefined, 'end'), null);
});

test('isActive respeta inicio y fin', () => {
  const start = colombiaDay('2026-12-20', 'start');
  const end = colombiaDay('2026-12-24', 'end');
  assert.equal(isActive({ start: null, end: null }, 0), true);
  assert.equal(isActive({ start, end }, Date.parse('2026-12-19T12:00:00-05:00')), false);
  assert.equal(isActive({ start, end }, Date.parse('2026-12-24T23:00:00-05:00')), true);
  assert.equal(isActive({ start, end }, Date.parse('2026-12-25T00:00:00-05:00')), false);
});

test('remaining divide el tiempo y nunca es negativo', () => {
  const now = Date.parse('2026-12-14T00:00:00Z');
  assert.deepEqual(remaining(now + 2 * 864e5 + 3 * 36e5 + 4 * 6e4 + 5e3, now), {
    total: 2 * 864e5 + 3 * 36e5 + 4 * 6e4 + 5e3,
    days: 2,
    hours: 3,
    minutes: 4,
    seconds: 5,
  });
  assert.equal(remaining(now - 1000, now).total, 0);
});

test('la sección «cotizar» sigue en el orden y la oferta va antes', async () => {
  const { readFileSync } = await import('node:fs');
  const yaml = readFileSync(new URL('../src/content/ajustes.yaml', import.meta.url), 'utf8');
  const order = [...yaml.matchAll(/^ {2}- (\w+)$/gm)].map((m) => m[1]);
  assert.ok(order.includes('cotizar'));
  assert.ok(order.indexOf('oferta') < order.indexOf('cotizar'));
});
