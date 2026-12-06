import '../server/config.js';
import { randomUUID } from 'node:crypto';
import { sendEmail } from '../server/services/emailNotifications.js';

const result = await sendEmail({ id: randomUUID(), message: {
  from: process.env.EMAIL_FROM || '', to: [process.env.INTAKE_EMAIL || 'hetukp12@gmail.com'],
  subject: 'DK Associated | Email setup test',
  text: 'This is a test from your DK Associated website. Email configuration is now connected. Please check that you received this message.',
} });
if (result.status === 'sent') console.log(`Email service accepted the test. Reference: ${result.providerId}. Check Inbox and Spam.`);
else { console.error(result.detail || 'Email is not configured. Run npm run email:setup and add the key to server/.env.'); process.exitCode = 1; }
