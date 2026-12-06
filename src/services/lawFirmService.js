import { beginLoading } from './loadingStore';
import { request } from './apiClient';
import { buildGroundedFallbackReply } from '../../shared/legalKnowledgeEngine';
import {
  INITIAL_ADVOCATES,
  INITIAL_CASES,
  INITIAL_GUIDES,
  INITIAL_PACKAGES,
  INITIAL_PRACTICE_AREAS,
  INITIAL_QUESTIONS,
} from '../data/mockDatabase';

const STORAGE_KEY = 'dk_associated_mock_db_v5';

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (['practiceAreas', 'advocates', 'packages', 'questions', 'guides', 'cases', 'consultations']
        .every((key) => Array.isArray(parsed?.[key]))) {
        if (!Array.isArray(parsed.inquiries)) parsed.inquiries = [];
        parsed.advocates = INITIAL_ADVOCATES;
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seeded state if storage is unavailable
  }

  const seeded = {
    practiceAreas: INITIAL_PRACTICE_AREAS,
    advocates: INITIAL_ADVOCATES,
    packages: INITIAL_PACKAGES,
    questions: INITIAL_QUESTIONS,
    guides: INITIAL_GUIDES,
    cases: INITIAL_CASES,
    consultations: [],
    inquiries: [],
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    // Ignore quota errors
  }

  return seeded;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage write errors
  }
}

export async function fetchPracticeAreas() {
  return request('/practice-areas', { method: 'GET' }, () => {
    const db = loadDb();
    return { success: true, data: db.practiceAreas };
  });
}

export async function fetchAdvocates(filters = {}) {
  const params = new URLSearchParams();
  if (filters.city && filters.city !== 'All') params.set('city', filters.city);
  if (filters.practiceArea && filters.practiceArea !== 'All')
    params.set('practiceArea', filters.practiceArea);
  if (filters.court && filters.court !== 'All') params.set('court', filters.court);
  if (filters.search) params.set('search', filters.search);
  if (filters.language && filters.language !== 'All') params.set('language', filters.language);
  if (filters.sortBy) params.set('sortBy', filters.sortBy);

  const query = params.toString() ? `?${params.toString()}` : '';

  return request(`/advocates${query}`, { method: 'GET' }, () => {
    const db = loadDb();
    let list = [...db.advocates];

    if (filters.city && filters.city !== 'All' && filters.city !== 'Pan-India') {
      list = list.filter((a) => a.city.toLowerCase() === filters.city.toLowerCase());
    }
    if (filters.practiceArea && filters.practiceArea !== 'All') {
      list = list.filter(
        (a) =>
          a.practiceAreas.some((p) =>
            p.toLowerCase().includes(filters.practiceArea.toLowerCase())
          ) ||
          (a.expertiseList || []).some((e) =>
            e.toLowerCase().includes(filters.practiceArea.toLowerCase())
          )
      );
    }
    if (filters.court && filters.court !== 'All') {
      list = list.filter((a) =>
        a.courts.some((c) => c.toLowerCase().includes(filters.court.toLowerCase()))
      );
    }
    if (filters.language && filters.language !== 'All') {
      list = list.filter((a) =>
        a.languages.some((l) => l.toLowerCase() === filters.language.toLowerCase())
      );
    }
    if (filters.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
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

    if (filters.sortBy === 'experience') {
      list.sort((a, b) => b.experienceYears - a.experienceYears);
    } else if (filters.sortBy === 'fee_asc') {
      list.sort((a, b) => a.consultationFee - b.consultationFee);
    } else {
      list.sort((a, b) => b.rating - a.rating);
    }

    return { success: true, data: list };
  });
}

export async function fetchLegalPackages(category = 'All') {
  const query = category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
  return request(`/packages${query}`, { method: 'GET' }, () => {
    const db = loadDb();
    const list =
      category && category !== 'All'
        ? db.packages.filter((p) => p.category === category)
        : db.packages;
    return { success: true, data: list };
  });
}

export async function fetchQuestions(category = 'All') {
  return request(`/questions${category !== 'All' ? `?category=${encodeURIComponent(category)}` : ''}`, { method: 'GET' }, () => {
    const db = loadDb();
    const list =
      category && category !== 'All'
        ? db.questions.filter((q) => q.category === category)
        : db.questions;
    return { success: true, data: list };
  });
}

export async function submitQuestion(payload) {
  return request(
    '/questions',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    () => {
      const db = loadDb();
      const newQuestion = {
        _id: `q-${Date.now()}`,
        title: payload.title,
        category: payload.category,
        city: payload.city || 'Pan-India',
        askedBy: payload.anonymous ? 'Anonymous Client' : payload.name || 'Client',
        createdAt: new Date().toISOString().slice(0, 10),
        status: 'Pending Advocate Review',
        answeredBy: null,
        answer:
          'Your query has been queued for our specialist panel. Initial preliminary guidance will be posted and emailed within 12 working hours.',
      };
      db.questions = [newQuestion, ...db.questions];
      saveDb(db);
      return {
        success: true,
        data: newQuestion,
        message: 'Question submitted successfully.',
      };
    }
  );
}

export async function fetchLegalGuides(search = '') {
  return request(`/guides${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''}`, { method: 'GET' }, () => {
    const db = loadDb();
    const q = search.trim().toLowerCase();
    const list = q
      ? db.guides.filter(
          (g) =>
            g.title.toLowerCase().includes(q) ||
            g.category.toLowerCase().includes(q) ||
            g.statuteTag.toLowerCase().includes(q)
        )
      : db.guides;
    return { success: true, data: list };
  });
}

export async function bookConsultation(payload) {
  return request('/consultations', { method: 'POST', body: JSON.stringify(payload) });
}

export async function submitCaseInquiry(payload) {
  return request('/cases', { method: 'POST', body: JSON.stringify(payload) });
}

export async function trackCaseById(caseId) {
  const normalized = (caseId || '').trim().toUpperCase();
  return request(`/cases/${encodeURIComponent(normalized)}`, { method: 'GET' });
}

export async function fetchAllDemoCaseIds() {
  return request('/cases/recent-ids', { method: 'GET' });
}

export async function submitVisitorInquiry(payload) {
  return request('/inquiries', { method: 'POST', body: JSON.stringify(payload) });
}

export async function sendAssistantMessage(payload) {
  const finish = beginLoading();
  try { return await performAssistantMessage(payload); }
  finally { finish(); }
}

async function performAssistantMessage({ message, history = [], userMeta = null }) {
  const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);

  try {
    const response = await fetch(`${apiBase}/assistant/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ message, history, userMeta }),
    });

    const payload = await response.json().catch(() => null);
    if (response.ok && payload?.success && payload?.data) {
      return payload;
    }
  } catch {
    // Graceful fallback when running static frontend without Express server
  } finally {
    clearTimeout(timeout);
  }

  const db = loadDb();
  const local = buildGroundedFallbackReply(message, db.advocates);
  return {
    success: true,
    data: {
      ...local,
      engine: 'dk-legal-engine-local',
    },
  };
}
