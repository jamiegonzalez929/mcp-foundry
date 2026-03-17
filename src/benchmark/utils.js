import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export function repoRoot() {
  return path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
}

export function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2) + '\n');
}

export function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function timestampId(date = new Date()) {
  return date.toISOString().replace(/[:.]/g, '-');
}

export function sha1(value) {
  return crypto.createHash('sha1').update(JSON.stringify(value)).digest('hex');
}

export function containsText(haystack, needle) {
  return String(haystack).toLowerCase().includes(String(needle).toLowerCase());
}

export function normalizeText(value) {
  return String(value).trim().replace(/\s+/g, ' ').toLowerCase();
}
