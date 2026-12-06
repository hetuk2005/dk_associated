import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import path from 'node:path';
import { normalizeSender } from '../server/config.js';

export function configureEmailDirectory(directory) {
const target = path.join(directory, '.env');
const example = path.join(directory, '.env.example');
const current = fs.existsSync(target) ? dotenv.parse(fs.readFileSync(target)) : {};
const legacy = fs.existsSync(example) ? dotenv.parse(fs.readFileSync(example)) : {};
const values = {
  INTAKE_EMAIL: current.INTAKE_EMAIL || legacy.INTAKE_EMAIL || 'hetukp12@gmail.com',
  RESEND_API_KEY: current.RESEND_API_KEY || legacy.RESEND_API_KEY || '',
  EMAIL_FROM: normalizeSender(current.EMAIL_FROM || legacy.EMAIL_FROM || 'DK Associated <onboarding@resend.dev>'),
};
let content = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '# Private email configuration. Do not share or commit.\n';
for (const [key, value] of Object.entries(values)) {
  const line = `${key}=${JSON.stringify(value)}`;
  const pattern = new RegExp(`^${key}=.*$`, 'm');
  content = pattern.test(content) ? content.replace(pattern, () => line) : `${content.trimEnd()}\n${line}\n`;
}
fs.writeFileSync(target, content, { mode: 0o600 });
// Credentials belong in the ignored .env, never in a distributable template.
if (legacy.RESEND_API_KEY) {
  const cleaned = fs.readFileSync(example, 'utf8').replace(/^RESEND_API_KEY=.*$/m, 'RESEND_API_KEY=').replace(/^EMAIL_FROM=.*$/m, 'EMAIL_FROM="DK Associated <onboarding@resend.dev>"');
  fs.writeFileSync(example, cleaned);
}
return { configured: Boolean(values.RESEND_API_KEY) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = configureEmailDirectory(fileURLToPath(new URL('../server/', import.meta.url)));
  console.log('Email settings saved in server/.env. Sender formatting corrected.');
  console.log(result.configured ? 'API key found. Restart npm run dev, or run npm run email:check.' : 'Add your actual RESEND_API_KEY in server/.env, then restart npm run dev.');
}
