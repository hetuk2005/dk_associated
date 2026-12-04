import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { readStore, writeStore } from './data/store.js';
import { generateAssistantResponse } from './services/legalAssistantEngine.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Health Check
app.get('/api/health', (_req, res) => {
  const liveProvider = process.env.GEMINI_API_KEY
    ? 'gemini-live'
    : process.env.OPENAI_API_KEY
      ? 'openai-live'
      : 'dk-legal-engine';
  res.json({
    success: true,
    status: 'ok',
    firm: 'DK Associated',
    aiEngine: liveProvider,
  });
});

// AI Legal Assistant Bot Endpoint
app.post('/api/assistant/chat', async (req, res) => {
  try {
    const message = String(req.body?.message || '').trim();
    const history = Array.isArray(req.body?.history) ? req.body.history : [];
    const userMeta = req.body?.userMeta || null;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a legal question or message.',
      });
    }

    const store = readStore();
    const result = await generateAssistantResponse({ message, history, store });

    // Persist chat log entry cleanly
    store.assistantChats = [
      {
        _id: `chat-${Date.now()}`,
        userName: userMeta?.clientName || 'Visitor',
        phone: userMeta?.phone || '',
        message,
        engine: result.engine,
        createdAt: new Date().toISOString(),
      },
      ...(store.assistantChats || []).slice(0, 99),
    ];
    writeStore(store);

    return res.json({
      success: true,
      data: {
        reply: result.reply,
        recommendedAdvocates: result.recommendedAdvocates.map((a) => ({
          _id: a._id,
          name: a.name,
          designation: a.designation,
          phone: a.phone,
          photo: a.photo,
          initials: a.initials,
          city: a.city,
          consultationFee: a.consultationFee,
          practiceAreas: a.practiceAreas,
          slots: a.slots,
        })),
        suggestions: result.suggestions,
        engine: result.engine,
      },
    });
  } catch (err) {
    console.error('Assistant chat error:', err);
    return res.status(500).json({
      success: false,
      message: 'Assistant is temporarily busy. Please call +91 70522 22205.',
    });
  }
});

// Practice Areas
app.get('/api/practice-areas', (_req, res) => {
  const store = readStore();
  res.json({ success: true, data: store.practiceAreas });
});

// Advocates Directory with filtering & sorting
app.get('/api/advocates', (req, res) => {
  const store = readStore();
  const { city, practiceArea, court, language, search, sortBy } = req.query;
  let list = [...store.advocates];

  if (city && city !== 'All' && city !== 'Pan-India') {
    list = list.filter((a) => a.city.toLowerCase() === String(city).toLowerCase());
  }
  if (practiceArea && practiceArea !== 'All') {
    const target = String(practiceArea).toLowerCase();
    list = list.filter(
      (a) =>
        a.practiceAreas.some((p) => p.toLowerCase().includes(target)) ||
        (a.expertiseList || []).some((e) => e.toLowerCase().includes(target))
    );
  }
  if (court && court !== 'All') {
    const target = String(court).toLowerCase();
    list = list.filter((a) => a.courts.some((c) => c.toLowerCase().includes(target)));
  }
  if (language && language !== 'All') {
    const target = String(language).toLowerCase();
    list = list.filter((a) => a.languages.some((l) => l.toLowerCase() === target));
  }
  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    list = list.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.designation.toLowerCase().includes(q) ||
        a.practiceAreas.some((p) => p.toLowerCase().includes(q)) ||
        (a.expertiseList || []).some((e) => e.toLowerCase().includes(q)) ||
        a.courts.some((c) => c.toLowerCase().includes(q))
    );
  }

  if (sortBy === 'experience') {
    list.sort((a, b) => b.experienceYears - a.experienceYears);
  } else if (sortBy === 'fee_asc') {
    list.sort((a, b) => a.consultationFee - b.consultationFee);
  } else {
    list.sort((a, b) => b.rating - a.rating);
  }

  res.json({ success: true, data: list });
});

// Fixed-Fee Packages
app.get('/api/packages', (req, res) => {
  const store = readStore();
  const { category } = req.query;
  const list =
    category && category !== 'All'
      ? store.packages.filter((p) => p.category === category)
      : store.packages;
  res.json({ success: true, data: list });
});

// Public Q&A Forum
app.get('/api/questions', (req, res) => {
  const store = readStore();
  const { category } = req.query;
  const list =
    category && category !== 'All'
      ? store.questions.filter((q) => q.category === category)
      : store.questions;
  res.json({ success: true, data: list });
});

app.post('/api/questions', (req, res) => {
  const payload = req.body || {};
  if (!String(payload.title || '').trim()) {
    return res.status(400).json({ success: false, message: 'Question text is required.' });
  }
  const store = readStore();
  const newQuestion = {
    _id: `q-${Date.now()}`,
    title: String(payload.title).trim(),
    category: payload.category || 'General Legal',
    city: payload.city || 'Lucknow',
    askedBy: payload.anonymous ? 'Anonymous Client' : payload.name || 'Client',
    createdAt: new Date().toISOString().slice(0, 10),
    status: 'Pending Advocate Review',
    answeredBy: null,
    answer:
      'Your query has been logged with the DK Associated Advocate Panel. Initial preliminary guidance will be posted shortly.',
  };
  store.questions = [newQuestion, ...store.questions];
  writeStore(store);
  res.status(201).json({ success: true, data: newQuestion, message: 'Question submitted successfully.' });
});

// Legal Guides
app.get('/api/guides', (req, res) => {
  const store = readStore();
  const q = String(req.query.search || '').trim().toLowerCase();
  const list = q
    ? store.guides.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.statuteTag.toLowerCase().includes(q)
      )
    : store.guides;
  res.json({ success: true, data: list });
});

// Consultation Bookings
app.post('/api/consultations', (req, res) => {
  const payload = req.body || {};
  if (!String(payload.clientName || '').trim() || !String(payload.phone || '').trim()) {
    return res.status(400).json({ success: false, message: 'Name and phone number are required.' });
  }
  const store = readStore();
  const referenceId = `CONS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const record = {
    _id: `cons-${Date.now()}`,
    referenceId,
    ...payload,
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
  };
  store.consultations = [record, ...store.consultations];
  writeStore(store);
  res.status(201).json({ success: true, data: record, message: 'Consultation slot confirmed.' });
});

// Visitor Inquiries (Name + Mobile + Legal Info Wanted)
app.get('/api/inquiries', (_req, res) => {
  const store = readStore();
  res.json({ success: true, data: store.inquiries || [] });
});

app.post('/api/inquiries', (req, res) => {
  const payload = req.body || {};
  if (!String(payload.clientName || '').trim() || !String(payload.phone || '').trim()) {
    return res.status(400).json({ success: false, message: 'Name and mobile number are required.' });
  }
  const store = readStore();
  const inquiryId = `INQ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const record = {
    _id: `inq-${Date.now()}`,
    inquiryId,
    clientName: String(payload.clientName).trim(),
    phone: String(payload.phone).trim(),
    location: payload.location || 'Pan-India',
    topic: payload.topic || 'General Legal Inquiry',
    informationNeeded: String(payload.informationNeeded || '').trim(),
    status: 'Callback Queued',
    createdAt: new Date().toISOString(),
  };
  store.inquiries = [record, ...(store.inquiries || [])];
  writeStore(store);
  res.status(201).json({ success: true, data: record, message: 'Inquiry saved.' });
});

// Case Tracking & Submission
app.get('/api/cases/recent-ids', (_req, res) => {
  const store = readStore();
  res.json({
    success: true,
    data: store.cases.slice(0, 4).map((c) => ({ caseId: c.caseId, title: c.title })),
  });
});

app.get('/api/cases/:caseId', (req, res) => {
  const store = readStore();
  const normalized = decodeURIComponent(req.params.caseId || '').trim().toUpperCase();
  const found = store.cases.find((c) => c.caseId.toUpperCase() === normalized);
  if (!found) {
    return res.status(404).json({
      success: false,
      message: `No case found with Reference ID "${normalized}". Try DK-2026-8412 or DK-2026-7904.`,
    });
  }
  res.json({ success: true, data: found });
});

app.post('/api/cases', (req, res) => {
  const payload = req.body || {};
  if (!String(payload.phone || '').trim() || !String(payload.summary || '').trim()) {
    return res.status(400).json({ success: false, message: 'Phone and matter summary are required.' });
  }
  const store = readStore();
  const caseId = `DK-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const today = new Date().toISOString().slice(0, 10);
  const newCase = {
    _id: `case-${Date.now()}`,
    caseId,
    title: `${payload.anonymous ? 'Confidential Matter' : payload.clientName} — ${payload.practiceArea}`,
    clientName: payload.anonymous ? 'Confidential Identity' : payload.clientName,
    practiceArea: payload.practiceArea || 'General Litigation',
    city: payload.city || 'Lucknow',
    court: payload.court || 'Jurisdiction Under Review',
    assignedAdvocate: 'Adv. Deepak Kumar Singh (Chambers Intake)',
    nextHearingDate: 'Assessment Call Within 24 Hrs',
    createdAt: today,
    currentStageIndex: 0,
    milestones: [
      {
        title: 'Confidential Case Intake Received',
        status: 'completed',
        date: today,
        note: `Urgency: ${payload.urgency || 'Standard'}. Summary logged securely.`,
      },
      {
        title: 'Conflict Check & Partner Assignment',
        status: 'active',
        date: 'In Progress',
        note: 'Matching specialist advocate in your jurisdiction.',
      },
      {
        title: 'Legal Strategy & Stage-Wise Fee Quote',
        status: 'pending',
        date: 'Upcoming',
        note: 'Transparent milestone proposal before formal engagement.',
      },
      {
        title: 'Drafting, Notice or Filing Execution',
        status: 'pending',
        date: 'Upcoming',
        note: 'Initiated upon client approval.',
      },
    ],
    documents: payload.hasDocuments ? ['Client_Attached_Brief_Summary.pdf'] : [],
  };
  store.cases = [newCase, ...store.cases];
  writeStore(store);
  res.status(201).json({ success: true, data: newCase, message: 'Confidential case registered.' });
});

// Safe global error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled API Error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`DK Associated Backend API running on http://localhost:${PORT}`);
});
