import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

// Resolve configuration from the project, regardless of the terminal's directory.
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });
dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

export function normalizeSender(value = '') {
  return value.trim().replace(/^(?:EMAIL_FROM\s*=\s*)+/i, '').replace(/^(["'])(.*)\1$/, '$2').trim();
}

if (process.env.EMAIL_FROM) process.env.EMAIL_FROM = normalizeSender(process.env.EMAIL_FROM);
