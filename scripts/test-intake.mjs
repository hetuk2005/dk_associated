import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

test('intake validation, authoritative fees, persistence and email retries', async (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'dk-intake-'));
  const dataFile = path.join(folder, 'db.json');
  const port = 15379;
  const child = spawn(process.execPath, ['server/index.js'], {
    windowsHide: true, stdio: 'pipe',
    env: { ...process.env, PORT: String(port), DATA_FILE: dataFile, RESEND_API_KEY: '', EMAIL_FROM: '', INTAKE_EMAIL: 'hetukp12@gmail.com' },
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) { child.kill(); await once(child, 'exit'); }
    fs.rmSync(folder, { recursive: true, force: true });
  });
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try { ready = (await fetch(`http://127.0.0.1:${port}/api/health`)).ok; } catch {}
    if (ready) break;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert.ok(ready, 'API starts');
  const post = async (route, data) => {
    const res = await fetch(`http://127.0.0.1:${port}/api${route}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return { status: res.status, ...(await res.json()) };
  };
  const lawyer = {
    clientName: 'Test Advocate', email: 'advocate@example.com', phone: '+91 98765 43210',
    city: 'Lucknow', practiceArea: 'Civil', barCouncil: 'Uttar Pradesh', enrollmentNumber: 'UP/123/2020',
    date: '2099-01-01', timeSlot: '10:30 AM', mode: 'Phone Call', serviceId: 'advice',
    brief: 'Please review the procedural strategy for this civil matter.', consent: true,
  };
  await t.test('lawyer rates are calculated on the server, with unique references', async () => {
    const references = new Set();
    for (const [serviceId, expected] of [['advice', 1500], ['strategy', 2500], ['review', 3500]]) {
      const res = await post('/lawyer-consultations', { ...lawyer, serviceId, fee: 1, status: 'Confirmed', to: 'attacker@example.com' });
      assert.equal(res.status, 201); assert.equal(res.data.fee, expected);
      assert.equal(res.data.paymentStatus, 'Not collected');
      assert.equal(res.data.notification.status, 'queued');
      assert.equal(res.data.status, 'Awaiting chambers review');
      references.add(res.data.referenceId);
    }
    assert.equal(references.size, 3);
  });
  await t.test('invalid lawyer requests create neither requests nor emails', async () => {
    const before = JSON.parse(fs.readFileSync(dataFile)).emailOutbox.length;
    for (const override of [
      { phone: '+' }, { email: 'bad' }, { enrollmentNumber: '' }, { consent: false },
      { serviceId: 'unknown' }, { brief: 'short' }, { date: '2000-01-01' },
      { date: '2099-02-30' }, { mode: 'invalid' }, { timeSlot: '99:99 AM' },
      { clientName: {} }, { brief: 'x'.repeat(5001) }, { city: '' },
    ]) assert.equal((await post('/lawyer-consultations', { ...lawyer, ...override })).status, 400);
    assert.equal(JSON.parse(fs.readFileSync(dataFile)).emailOutbox.length, before);
  });
  await t.test('customer booking uses roster fee and queues the complete details', async () => {
    const res = await post('/consultations', { ...lawyer, advocateId: 'adv-khushbu', fee: 1 });
    assert.equal(res.status, 201); assert.equal(res.data.fee, 1200);
    assert.equal(res.data.advocateName, 'Adv. Khushbu Singh');
    assert.equal((await post('/consultations', { ...lawyer, advocateId: 'invalid' })).status, 400);
  });
  await t.test('customer complaint and case both persist and enqueue notifications', async () => {
    const inquiry = await post('/inquiries', { clientName: 'Test Client', phone: '9876543210', topic: 'Complaint', informationNeeded: 'Please update me on my request.' });
    assert.equal(inquiry.status, 201); assert.ok(inquiry.data.inquiryId);
    const complaint = await post('/cases', { phone: '9876543210', summary: 'A confidential complaint for review.', anonymous: true, clientName: 'Private name', practiceArea: 'Civil' });
    assert.equal(complaint.status, 201); assert.equal(complaint.data.clientName, 'Confidential Identity');
    const lookup = await fetch(`http://127.0.0.1:${port}/api/cases/${complaint.data.caseId}`);
    assert.equal((await lookup.json()).data.caseId, complaint.data.caseId);
    const db = JSON.parse(fs.readFileSync(dataFile));
    assert.equal(db.emailOutbox.length, 6);
    for (const job of db.emailOutbox) {
      assert.deepEqual(job.message.to, ['hetukp12@gmail.com']);
      assert.match(job.message.text, /Deepak Kumar Singh/);
      assert.match(job.message.text, /9876543210/);
    }
  });
  child.kill(); await once(child, 'exit');
  process.env.DATA_FILE = dataFile;
  const { flushEmailOutbox, sendEmail } = await import('../server/services/emailNotifications.js');
  const { readStore, writeStore } = await import('../server/data/store.js');
  await t.test('a failed provider keeps the request and retries survive restart', async () => {
    const store = readStore();
    for (const job of store.emailOutbox) job.nextAttemptAt = null;
    writeStore(store);
    await flushEmailOutbox({ deliver: async () => { throw new Error('provider down'); } });
    const after = readStore();
    assert.equal(after.lawyerConsultations.length, 3);
    assert.ok(after.emailOutbox.every((job) => job.status === 'queued' && job.lastError === 'provider_unavailable'));
    for (const job of after.emailOutbox) job.nextAttemptAt = null;
    writeStore(after);
    let sent = 0;
    await flushEmailOutbox({ deliver: async () => { sent++; return { status: 'sent', providerId: 'test-id' }; } });
    assert.equal(sent, 6);
    await flushEmailOutbox({ deliver: async () => { throw new Error('Must not resend'); } });
    assert.ok(readStore().emailOutbox.every((job) => job.status === 'sent'));
  });
  await t.test('email adapter targets the configured recipient with idempotency and reply-to', async () => {
    const originalFetch = globalThis.fetch;
    const originalKey = process.env.RESEND_API_KEY;
    process.env.RESEND_API_KEY = 'test-key';
    const job = readStore().emailOutbox[0];
    job.message.from = 'EMAIL_FROM="Desk <desk@example.com>"';
    try {
      globalThis.fetch = async (url, options) => {
        assert.equal(url, 'https://api.resend.com/emails');
        assert.equal(options.headers['Idempotency-Key'], `intake/${job.id}`);
        const body = JSON.parse(options.body);
        assert.equal(body.from, 'Desk <desk@example.com>');
        assert.match(body.html, /<!doctype html>/);
        assert.match(body.text, /DK ASSOCIATED/);
        assert.equal(body.reply_to, 'advocate@example.com');
        assert.deepEqual(body.to, ['hetukp12@gmail.com']);
        return new Response(JSON.stringify({ id: 'mail-test' }), { status: 200 });
      };
      assert.deepEqual(await sendEmail(job), { status: 'sent', providerId: 'mail-test' });
      globalThis.fetch = async () => new Response('{}', { status: 503 });
      assert.equal((await sendEmail(job)).status, 'queued');
    } finally { globalThis.fetch = originalFetch; if (originalKey === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = originalKey; }
  });
});
