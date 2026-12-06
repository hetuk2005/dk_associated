import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildIntakeEmail } from '../server/services/intakeEmailTemplate.js';

const sample = buildIntakeEmail('Customer case / complaint', {
  clientName: 'Confidential Identity', anonymous: true, phone: '9000000000',
  city: 'Lucknow', practiceArea: 'Cheque Bounce & Recovery', urgency: 'Standard (Within 48 hrs)',
  summary: 'I would like advice about a cheque bounce matter.\n\nPlease contact me to discuss the required documents and the next steps.',
  referenceId: 'DK-2026-PREVIEW', status: 'Awaiting chambers review', createdAt: '2026-12-06T08:25:12.779Z',
});
const destination = fileURLToPath(new URL('../docs/email-preview.html', import.meta.url));
fs.writeFileSync(destination, sample.html);
console.log('Preview written to docs/email-preview.html. Sample data only; no email sent.');
