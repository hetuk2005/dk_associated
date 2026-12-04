import { buildGroundedFallbackReply } from '../../shared/legalKnowledgeEngine.js';
import { FIRM_CONTACT } from '../data/store.js';

function buildSystemPrompt(advocates, packages) {
  const rosterSummary = advocates
    .map(
      (a) =>
        `- ${a.name} (${a.designation}) | Chambers: ${a.chamberAddress} | Expertise: ${(a.expertiseList || a.practiceAreas).join(', ')} | Phone: ${a.phone}`
    )
    .join('\n');

  const pkgSummary = packages
    .map((p) => `- ${p.title}: ₹${p.price} (${p.turnaround})`)
    .join('\n');

  const officeSummary = FIRM_CONTACT.offices
    .map((o) => `- ${o.title}: ${o.address}`)
    .join('\n');

  return `You are the official AI Legal Assistant for "DK Associated" (Advocates & Solicitors), serving Lucknow and clients all over India.

Firm Leadership & Advocates:
${rosterSummary}

Chambers Addresses:
${officeSummary}

Helplines: +91 70522 22205 (Adv. Deepak Kumar Singh) and +91 88583 28256.

Fixed-Fee Packages:
${pkgSummary}

Instructions:
1. Give concise, helpful, India-specific legal information (reference BNS 2023, BNSS 2023, NI Act Sec. 138, Hindu Marriage Act, UP Revenue Code, Art. 226 where relevant).
2. Always recommend the most relevant DK Associated advocate(s) from the list above and mention that DK Associated serves Lucknow and Pan-India clients via Chamber Visit, Phone, or Video Consult.
3. Reply in the user's language (English or clear Hindi/Hinglish if they ask in Hindi/Hinglish).
4. Keep answers clear, structured with bullet points, and remind briefly that this is preliminary legal information, not formal solicitation.`;
}

async function callGemini({ message, history, systemPrompt }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [
    ...(history || []).slice(-6).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.text || '') }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 550 },
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text ? { text, provider: 'gemini-live' } : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function callOpenAI({ message, history, systemPrompt }) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 550,
        messages: [
          { role: 'system', content: systemPrompt },
          ...(history || []).slice(-6).map((m) => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            content: String(m.text || ''),
          })),
          { role: 'user', content: message },
        ],
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    return text ? { text, provider: 'openai-live' } : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateAssistantResponse({ message, history = [], store }) {
  const fallback = buildGroundedFallbackReply(message, store.advocates);

  // Use live LLM if configured; gracefully fall back to grounded engine on any error
  if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) {
    const systemPrompt = buildSystemPrompt(store.advocates, store.packages);
    const live =
      (await callGemini({ message, history, systemPrompt })) ||
      (await callOpenAI({ message, history, systemPrompt }));

    if (live?.text) {
      return {
        reply: live.text,
        recommendedAdvocates: fallback.recommendedAdvocates,
        suggestions: fallback.suggestions,
        engine: live.provider,
      };
    }
  }

  return fallback;
}
