import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { quoteMessage, whatsappLink, workMessage } from '../src/lib/whatsapp.ts';

test('whatsappLink codifica el mensaje y valida el número', () => {
  assert.equal(whatsappLink('573209898737', 'Hola & más'), 'https://wa.me/573209898737?text=Hola%20%26%20m%C3%A1s');
  assert.equal(whatsappLink('+57 320 989 8737'), 'https://wa.me/573209898737');
  assert.equal(whatsappLink('123'), null);
  assert.equal(whatsappLink('0573209898737'), null);
});

test('quoteMessage omite los campos vacíos', () => {
  const msg = quoteMessage('Hola Nelson.', { nombre: 'Ana', idea: 'Una rosa', estilo: '', tamano: 'Pequeño', zona: '  ' });
  assert.equal(msg, 'Hola Nelson.\n\n*Nombre:* Ana\n*Tamaño:* Pequeño\n\n*Mi idea:* Una rosa');
});

test('workMessage menciona el trabajo', () => {
  assert.match(workMessage('Nelson Gonzalez', 'Alas'), /^Hola Nelson, .*«Alas»/);
});

test('el número confirmado no cambió', () => {
  const yaml = readFileSync(new URL('../src/content/ajustes.yaml', import.meta.url), 'utf8');
  assert.match(yaml, /numero: '573209898737'/);
});

test('cada imagen referenciada en el contenido existe en src/assets', () => {
  const dir = new URL('../src/content/', import.meta.url);
  for (const file of readdirSync(dir)) {
    const text = readFileSync(new URL(file, dir), 'utf8');
    for (const [, path] of text.matchAll(/(\/src\/assets\/images\/[^\s'"]+)/g)) {
      assert.doesNotThrow(() => readFileSync(new URL(`..${path}`, import.meta.url)), `${file}: falta ${path}`);
    }
  }
});
