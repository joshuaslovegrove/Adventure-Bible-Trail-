#!/usr/bin/env node
/* Standalone Trail encrypted-backup decryptor (no dependencies).
   Format: JSON {app, kind:"trail-backup-encrypted", exportedAt,
   kdf:"PBKDF2-SHA256-310000", cipher:"AES-GCM-256",
   salt: base64 16 bytes, iv: base64 12 bytes,
   data: base64 AES-256-GCM ciphertext with 16-byte tag appended}.
   Key: PBKDF2-HMAC-SHA256, 310000 rounds, password UTF-8 after
   cleaning (trim ends, curly quotes to straight, zero-width and
   non-breaking spaces normalized — same as the app).
   Usage: TRAIL_PW='...' node scripts/decrypt-backup.mjs backup.json
   Prints the decrypted backup JSON to stdout. */
import { readFileSync } from 'node:fs';
import { pbkdf2Sync, createDecipheriv } from 'node:crypto';
const file = process.argv[2];
const pwRaw = process.env.TRAIL_PW;
if (!file || !pwRaw) { console.error('usage: TRAIL_PW=... node scripts/decrypt-backup.mjs backup.json'); process.exit(2); }
const clean = s => String(s).replace(/[\u200B-\u200D\uFEFF]/g, '')
  .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
  .replace(/^[\s\u00A0]+|[\s\u00A0]+$/g, '');
const data = JSON.parse(readFileSync(file, 'utf8'));
if (data.kind !== 'trail-backup-encrypted') { console.error('not an encrypted Trail backup'); process.exit(1); }
const salt = Buffer.from(data.salt, 'base64');
const iv = Buffer.from(data.iv, 'base64');
const blob = Buffer.from(data.data, 'base64');
const tryPw = pw => {
  const key = pbkdf2Sync(pw, salt, 310000, 32, 'sha256');
  const dec = createDecipheriv('aes-256-gcm', key, iv);
  dec.setAuthTag(blob.subarray(blob.length - 16));
  return Buffer.concat([dec.update(blob.subarray(0, blob.length - 16)), dec.final()]).toString('utf8');
};
try { console.log(tryPw(clean(pwRaw))); }
catch (e) {
  try { console.log(tryPw(pwRaw)); }
  catch (e2) { console.error('password did not open this backup, or the file is damaged'); process.exit(1); }
}
