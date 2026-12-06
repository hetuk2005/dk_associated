import { randomUUID } from 'node:crypto';
import { readStore, writeStore } from '../data/store.js';
import { normalizeSender } from '../config.js';
import { buildIntakeEmail } from './intakeEmailTemplate.js';

export function createEmailJob(kind, record) {
  const content = buildIntakeEmail(kind, record);
  return {
    id: randomUUID(), status: 'queued', attempts: 0,
    createdAt: new Date().toISOString(),
    message: {
      from: process.env.EMAIL_FROM || '',
      to: [process.env.INTAKE_EMAIL || 'hetukp12@gmail.com'],
      ...(record.email ? { reply_to: record.email } : {}),
      ...content,
    },
  };
}

let processing = false;

// A persisted outbox keeps requests safe if the mail provider is unavailable.
export async function flushEmailOutbox({ deliver = sendEmail, jobId, retryConfiguration = false } = {}) {
  if (processing) return;
  processing = true;
  try {
    const jobs = (readStore().emailOutbox || []).filter((job) => (!jobId || job.id === jobId) && job.status === 'queued' &&
      (!job.nextAttemptAt || Date.parse(job.nextAttemptAt) <= Date.now() || (retryConfiguration && job.lastError === 'email_not_configured'))).slice(0, 10);
    for (const job of jobs) {
      let result;
      try { result = await deliver(job); }
      catch { result = { status: 'queued', error: 'provider_unavailable' }; }
      const store = readStore();
      const current = store.emailOutbox?.find((item) => item.id === job.id);
      if (!current) continue;
      current.status = result.status;
      current.attempts += 1;
      current.providerId = result.providerId || null;
      current.lastError = result.error || null;
      current.errorDetail = result.detail || null;
      if (result.error) console.warn(`Email ${job.id}: ${result.detail || result.error}`);
      current.nextAttemptAt = new Date(Date.now() + Math.min(3600000, 60000 * 2 ** Math.min(current.attempts, 6))).toISOString();
      if (result.status === 'sent') current.sentAt = new Date().toISOString();
      writeStore(store);
    }
  } finally { processing = false; }
}

export async function sendEmail(job) {
  const from = normalizeSender(job.message.from || process.env.EMAIL_FROM || '');
  if (!process.env.RESEND_API_KEY || !from) {
    return { status: 'queued', error: 'email_not_configured', detail: 'Email settings are missing. Put RESEND_API_KEY and EMAIL_FROM in server/.env, not server/.env.example, then restart the server.' };
  }
  let response;
  try { response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `intake/${job.id}`,
    },
    body: JSON.stringify({ ...job.message, from }),
    signal: AbortSignal.timeout(10000),
  }); } catch {
    return { status: 'queued', error: 'provider_unavailable', detail: 'Unable to reach the email service. Check the internet connection; the saved notification will retry.' };
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.id) {
    const detail = response.status === 401 ? 'Email API key was rejected. Check RESEND_API_KEY in server/.env.'
      : response.status === 403 ? 'Sender or recipient not permitted. The resend.dev test sender requires the recipient to match the Resend account email; otherwise verify your sender domain.'
      : response.status === 422 || response.status === 400 ? 'Email sender or message format is invalid. Check EMAIL_FROM in server/.env.'
      : response.status === 429 ? 'Email service limit reached. Notification saved for retry.'
      : `Email service returned HTTP ${response.status}. Notification saved for retry.`;
    return { status: 'queued', error: `provider_${response.status}`, detail };
  }
  return { status: 'sent', providerId: payload.id };
}

export function notificationFor(jobId) {
  const job = readStore().emailOutbox?.find((item) => item.id === jobId);
  return { status: job?.status || 'queued' };
}
