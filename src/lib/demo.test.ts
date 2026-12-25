import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { emailDemo, isEmailDemo } from './demo';

test('hanya dua isi cookie yang dikenal sebagai demo', () => {
  assert.equal(emailDemo('admin'), 'admin@demo.invalid');
  for (const isi of [undefined, '', 'ADMIN', 'constructor', '__proto__']) assert.equal(emailDemo(isi), null);
  assert.equal(isEmailDemo('admin@demo.invalid.com'), false);
});

// Middleware bisa terlewati (Vercel mencocokkan /API/... tanpa peduli huruf besar),
// jadi handler yang mengubah data tidak boleh menerima sesi demo.
test('getViewSession hanya dipakai handler GET', () => {
  const api = join(process.cwd(), 'src/app/api');
  for (const file of readdirSync(api, { recursive: true, encoding: 'utf8' })) {
    if (!file.endsWith('route.ts')) continue;
    for (const handler of readFileSync(join(api, file), 'utf8').split('export async function ').slice(1)) {
      if (!handler.startsWith('GET')) assert.ok(!handler.includes('getViewSession'), `${file}: ${handler.slice(0, 6)}`);
    }
  }
});
