import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIntakeEmail } from '../server/services/intakeEmailTemplate.js';

const complaint = {
  clientName: 'Private original name', anonymous: true, phone: '9000000000', email: '',
  referenceId: 'DK-2026-DEMO1234', status: 'Awaiting chambers review',
  practiceArea: 'Cheque Bounce & Recovery', city: 'Lucknow', urgency: 'Standard (Within 48 hrs)',
  summary: 'Please advise on the next steps for this matter.\nA follow-up call is requested.',
  createdAt: '2026-12-06T08:25:12.779Z', _id: 'internal-database-id', milestones: [{ secret: true }],
};

test('complaint email is curated, localised and protects a withheld identity', () => {
  const result = buildIntakeEmail('Customer case / complaint', complaint);
  assert.match(result.html, /<html lang="en">/);
  assert.match(result.html, /name withheld/);
  assert.match(result.text, /9000000000/);
  assert.match(result.text, /1:55 pm IST/i);
  assert.match(result.html, /Cheque Bounce &amp; Recovery/);
  assert.match(result.html, /<br>A follow-up/);
  assert.match(result.html, /href="tel:9000000000"/);
  assert.match(result.html, /DK-2026-DEMO1234/);
  for (const value of ['Private original name', 'internal-database-id', 'milestones', 'serviceId', 'advocateId', 'Reply by email', 'Payment']) {
    assert.ok(!result.html.includes(value), `HTML excludes ${value}`);
    assert.ok(!result.text.includes(value), `Text excludes ${value}`);
  }
  assert.ok(!result.html.includes('>Email</td>'), 'Empty email field omitted');
});

test('lawyer consultation shows appointment, fee and enrollment without irrelevant raw fields', () => {
  const result = buildIntakeEmail('Lawyer consultation', {
    clientName: 'Test Advocate', email: 'advocate@example.com', phone: '+91 90000 00000',
    referenceId: 'PEER-2026-TEST1234', date: '2026-12-10', timeSlot: '10:30 AM', mode: 'Phone Call',
    brief: 'Review the proposed strategy.', fee: 2500, provisionalFee: true, duration: '60 minutes',
    serviceTitle: 'Case strategy', barCouncil: 'Uttar Pradesh', enrollmentNumber: 'UP/123/2020',
  });
  assert.match(result.html, /Provisional charge/);
  assert.match(result.text, /₹2,500/);
  assert.match(result.text, /10 December 2026/);
  assert.match(result.text, /10:30 AM IST/);
  assert.match(result.text, /UP\/123\/2020/);
  assert.match(result.html, /mailto:advocate%40example.com/);
  assert.match(result.html, /not yet confirmed/);
  assert.match(result.text, /No payment has been collected/);
});

test('client-submitted markup and reference attributes are escaped', () => {
  const payload = '<img src=x onerror="alert(1)">';
  const result = buildIntakeEmail('Customer booking', {
    clientName: payload, brief: `${payload}\n<script>bad()</script>`,
    referenceId: '\"><script>bad()</script>\r\nInjected subject',
    email: 'bad@example.com\r\nBcc:someone@example.com', phone: 'javascript:alert(1)',
  });
  assert.ok(!result.html.includes('<script>'));
  assert.ok(!result.html.includes('<img src=x'));
  assert.match(result.html, /&lt;img/);
  assert.ok(!result.html.includes('href="javascript:'));
  assert.ok(!result.html.includes('mailto:'));
  assert.ok(!/[\r\n]/.test(result.subject));
});

test('general enquiries omit appointment and payment filler', () => {
  const result = buildIntakeEmail('Customer complaint / inquiry', {
    clientName: 'Test Client', topic: 'General Legal Inquiry', informationNeeded: 'Please call me.',
    referenceId: 'INQ-2026-TEST1234', phone: '9000000000', createdAt: 'invalid',
  });
  assert.match(result.subject, /Client enquiry/);
  assert.match(result.text, /Please call me/);
  assert.ok(!result.html.includes('Preferred date'));
  assert.ok(!result.html.includes('Provisional charge'));
  assert.ok(!result.html.includes('Received Invalid'));
});
