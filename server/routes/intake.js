import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { LAWYER_SERVICES } from '../../shared/consultationPricing.js';
import { readStore, writeStore } from '../data/store.js';
import { createEmailJob, flushEmailOutbox, notificationFor } from '../services/emailNotifications.js';

export const intakeRouter = Router();
const modes = ['Chamber Visit', 'Phone Call', 'Video Call'];
const fields = ['clientName', 'phone', 'email', 'city', 'location', 'practiceArea', 'court', 'urgency', 'summary', 'topic', 'informationNeeded', 'brief', 'date', 'timeSlot', 'mode', 'language', 'advocateId', 'packageTitle', 'barCouncil', 'enrollmentNumber', 'serviceId'];

function cleanPayload(body) {
  const result = {};
  for (const key of fields) {
    if (body[key] != null && typeof body[key] !== 'string') throw new Error(`Invalid ${key}.`);
    const value = (body[key] || '').trim();
    if (value.length > (['brief', 'summary', 'informationNeeded'].includes(key) ? 5000 : 200)) throw new Error(`${key} is too long.`);
    result[key] = value;
  }
  result.phone = result.phone.replace(/[\s()+-]/g, '');
  if (!/^\d{10,15}$/.test(result.phone)) throw new Error('Please enter a valid mobile number (10–15 digits).');
  if (result.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email)) throw new Error('Please enter a valid email address.');
  result.anonymous = body.anonymous === true;
  result.confidential = body.confidential === true;
  return result;
}

function validateSchedule(p) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date) || !Number.isFinite(Date.parse(p.date)) ||
    new Date(p.date).toISOString().slice(0, 10) !== p.date || p.date < today) throw new Error('Choose today or a future date.');
  if (!/^(0?[1-9]|1[0-2]):[0-5]\d (AM|PM)$/.test(p.timeSlot)) throw new Error('Select a preferred time.');
  if (!modes.includes(p.mode)) throw new Error('Select a valid consultation mode.');
}

const types = {
  '/lawyer-consultations': { collection: 'lawyerConsultations', prefix: 'PEER', kind: 'Lawyer consultation' },
  '/consultations': { collection: 'consultations', prefix: 'CONS', kind: 'Customer booking' },
  '/inquiries': { collection: 'inquiries', prefix: 'INQ', kind: 'Customer complaint / inquiry' },
  '/cases': { collection: 'cases', prefix: 'DK', kind: 'Customer case / complaint' },
};

for (const [route, config] of Object.entries(types)) {
  intakeRouter.post(route, async (req, res, next) => {
    let p;
    try {
      p = cleanPayload(req.body || {});
      if (!p.clientName && !(route === '/cases' && p.anonymous)) throw new Error('Your name is required.');
      if (route.includes('consultations')) validateSchedule(p);
      if (route === '/lawyer-consultations') {
        if (!p.email || !p.city || !p.practiceArea || !p.barCouncil || !p.enrollmentNumber || p.brief.length < 20) throw new Error('Enter your email, city, practice area, Bar Council, enrollment number and a matter summary of at least 20 characters.');
        if (req.body.consent !== true) throw new Error('Please consent to sending this request to the chambers desk.');
        if (!LAWYER_SERVICES.some((service) => service.id === p.serviceId)) throw new Error('Select a consultation service.');
      }
      if (route === '/inquiries' && !p.informationNeeded) throw new Error('Describe the information or help you need.');
      if (route === '/cases' && !p.summary) throw new Error('A matter summary is required.');
    } catch (error) { return res.status(400).json({ success: false, message: error.message }); }
    try {
      const store = readStore();
      const reference = `${config.prefix}-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`;
      const record = {
        ...p, _id: randomUUID(), referenceId: reference,
        status: 'Awaiting chambers review', createdAt: new Date().toISOString(),
      };
      if (route === '/lawyer-consultations') {
        const service = LAWYER_SERVICES.find((item) => item.id === p.serviceId);
        Object.assign(record, { serviceTitle: service.title, duration: service.duration, fee: service.fee, currency: 'INR', provisionalFee: true, paymentStatus: 'Not collected', consent: true });
      } else if (route === '/consultations') {
        const advocate = store.advocates.find((item) => item._id === p.advocateId);
        const pkg = p.packageTitle && store.packages.find((item) => item.title === p.packageTitle);
        if (p.advocateId && !advocate) return res.status(400).json({ success: false, message: 'Please select a current advocate.' });
        if (p.packageTitle && !pkg) return res.status(400).json({ success: false, message: 'Please select a current package.' });
        Object.assign(record, { advocateName: advocate?.name || 'Chambers desk — assignment pending', fee: pkg?.price ?? advocate?.consultationFee ?? 1500, currency: 'INR', paymentStatus: 'Not collected' });
      } else if (route === '/inquiries') record.inquiryId = reference;
      else {
        const today = new Date().toISOString().slice(0, 10);
        Object.assign(record, {
          caseId: reference, title: `${p.anonymous ? 'Confidential Matter' : p.clientName} — ${p.practiceArea || 'Legal inquiry'}`,
          clientName: p.anonymous ? 'Confidential Identity' : p.clientName,
          assignedAdvocate: 'Adv. Deepak Kumar Singh (Chambers Intake)',
          nextHearingDate: 'Chambers review pending', currentStageIndex: 0, documents: [],
          milestones: [{ title: 'Case inquiry received', status: 'completed', date: today, note: 'Awaiting conflict check and chambers review.' }],
        });
      }
      const job = createEmailJob(config.kind, record);
      store[config.collection] = [record, ...(store[config.collection] || [])];
      store.emailOutbox = [...(store.emailOutbox || []), job];
      writeStore(store);
      await flushEmailOutbox({ jobId: job.id });
      return res.status(201).json({ success: true, data: { ...record, notification: notificationFor(job.id) }, message: 'Request saved for chambers review.' });
    } catch (error) { next(error); }
  });
}
