/**
 * Shared Grounded Indian Legal Assistant Knowledge Engine
 * Used by the Express backend (and as an offline-safe fallback if server is not started).
 */

const TOPIC_RULES = [
  {
    id: 'bail-criminal',
    keywords: [
      'bail', 'zamanat', 'anticipatory', 'arrest', 'fir', 'quash', 'police', 'remand',
      'criminal', 'bns', 'bnss', '482', '528', '438', '439', '498a', 'lockup', 'jail',
      'cyber', 'freeze', 'summon', 'warrant',
    ],
    title: 'Criminal Defence, Bail & High Court FIR Quashing',
    advocateIds: ['adv-deepak', 'adv-suraj', 'adv-hariom'],
    reply:
      'For urgent **Regular Bail**, **Anticipatory Bail**, or **FIR Quashing (Sec. 528 BNSS / formerly Sec. 482 CrPC)**:\n' +
      '• **Immediate Step:** Keep the FIR number/copy, arrest memo (if any), and supporting evidence ready—avoid giving unverified written statements without counsel.\n' +
      '• **Bail Strategy:** District & Sessions bail applications can be moved immediately near the Civil Court Lockup, while Anticipatory Bail and FIR Quashing petitions are filed before the **High Court, Lucknow Bench** (often within 24–48 hours).\n' +
      '• **Urgent Helpline:** Call **Adv. Deepak Kumar Singh** directly at **+91 70522 22205** or **+91 88583 28256**.',
    suggestions: ['How to file Anticipatory Bail?', 'What documents are needed for Bail?', 'Book Urgent Chamber Visit'],
  },
  {
    id: 'cheque-recovery',
    keywords: [
      'cheque', 'check', 'bounce', '138', 'ni act', 'dishonour', 'recovery', 'money',
      'debt', 'loan', 'payment', 'invoice', 'notice', 'legal notice', 'udhar', 'paise',
    ],
    title: 'Section 138 Cheque Bounce & Commercial Recovery',
    advocateIds: ['adv-dileep', 'adv-virendra', 'adv-suraj'],
    reply:
      'Under **Section 138 of the Negotiable Instruments Act**, timelines are strict:\n' +
      '• **Within 30 Days** of the bank return memo, a formal **Statutory Demand Notice** must be sent via Registered Post AD.\n' +
      '• **15-Day Cure Window** is given to the drawer to pay.\n' +
      '• **Within 30 Days** after those 15 days expire, a Magistrate complaint is filed (we also claim **20% interim compensation under Sec. 143A**).\n' +
      '• **Fixed-Fee Notice Package:** Statutory Legal Notice Drafting & Dispatch starts at **₹2,999** (48-hour turnaround).',
    suggestions: ['Draft a Sec. 138 Legal Notice', 'What if cheque was security?', 'Book Consult with Dileep Singh'],
  },
  {
    id: 'property-revenue',
    keywords: [
      'property', 'land', 'plot', 'house', 'flat', 'rera', 'builder', 'mutation',
      'dakhil', 'kharij', 'khatauni', 'tehsil', 'sdm', 'collectorate', 'registry',
      'title', 'ancestral', 'partition', 'stay', 'injunction', 'possession', 'zameen',
    ],
    title: 'Property Title, Collectorate Revenue & RERA Disputes',
    advocateIds: ['adv-dileep', 'adv-virendra', 'adv-deepak'],
    reply:
      'For **Property Disputes, Collectorate Mutation (Dakhil Kharij), or RERA Builder Delays**:\n' +
      '• **Revenue & Mutation:** Handled at **Collectorate Compound, Lucknow Bar Association** under the **UP Revenue Code, 2006** (Khatauni verification, boundary demarcation, SDM/Tehsildar revisions).\n' +
      '• **Title Due Diligence:** Always verify a 15–30 year chain of sale deeds, Khatauni, and encumbrance status before paying token money (Fixed-fee package: **₹7,500**).\n' +
      '• **Civil Injunction / Stay:** Urgent stay suits against illegal dispossession are moved before Civil Court / High Court Lucknow.',
    suggestions: ['Property Title Check Package', 'Documents for Dakhil Kharij', 'Consult Adv. Dileep Singh'],
  },
  {
    id: 'family-matrimonial',
    keywords: [
      'divorce', 'mutual', 'marriage', 'wife', 'husband', 'custody', 'child', 'alimony',
      'maintenance', '125', '144', 'domestic', 'dv act', 'stridhan', 'family', 'talaq', 'shaadi',
    ],
    title: 'Family, Mutual Divorce, Maintenance & Custody',
    advocateIds: ['adv-khushbu', 'adv-kamini'],
    reply:
      'For **Matrimonial, Divorce, Maintenance & Child Custody** matters:\n' +
      '• **Mutual Consent Divorce (Sec. 13B HMA):** Requires 1 year of separation. If you have already lived separately for 18+ months, we can apply to **waive the 6-month cooling-off period**.\n' +
      '• **Maintenance & DV Act:** Petitions under **Sec. 144 BNSS** (formerly Sec. 125 CrPC) and Domestic Violence Act are handled confidentially at Family Court Lucknow & Pan-India.\n' +
      '• **Transparent Package:** End-to-end Mutual Consent Divorce package is **₹24,999** in stage-wise milestones.',
    suggestions: ['Mutual Divorce timeline?', 'Maintenance & Child Custody advice', 'Consult Adv. Khushbu Singh'],
  },
  {
    id: 'high-court-writ',
    keywords: [
      'writ', '226', '227', 'high court', 'appeal', 'service', 'pension', 'termination',
      'suspension', 'govt', 'government', 'job', 'transfer', 'mandamus', 'certiorari',
      'commissioner', 'advocate commissioner',
    ],
    title: 'High Court Lucknow Writ Petitions & Service Matters',
    advocateIds: ['adv-deepak', 'adv-hariom', 'adv-divyansh'],
    reply:
      'Our **High Court Chamber (F-325, High Court, Lucknow)** regularly handles:\n' +
      '• **Article 226 / 227 Writ Petitions** against arbitrary government, police, municipal, or authority actions.\n' +
      '• **Service & Employment Writs** (wrongful termination, suspension, departmental inquiry, pension/promotion disputes).\n' +
      '• **Advocate Commissioner Commissions & Appellate Stays** handled by **Adv. Deepak Kumar Singh**, **Adv. Hari Om Rana**, and **Adv. Divyansh Singh**.',
    suggestions: ['File High Court Writ Petition', 'Consult Adv. Hari Om Rana', 'Consult Adv. Divyansh Singh'],
  },
  {
    id: 'office-contact',
    keywords: [
      'address', 'office', 'chamber', 'location', 'where', 'lucknow', 'phone', 'mobile',
      'number', 'call', 'contact', 'timing', 'hours', 'meet', 'visit', 'fee', 'fees', 'cost',
    ],
    title: 'DK Associated Chambers, Addresses & Direct Phone Numbers',
    advocateIds: ['adv-deepak', 'adv-dileep'],
    reply:
      '**DK Associated — Three Lucknow Court Chambers:**\n' +
      '1. **High Court Chamber:** Chamber F-325, High Court, Lucknow, Uttar Pradesh\n' +
      '2. **Collectorate Chamber:** Collectorate Compound, Lucknow Bar Association, Lucknow\n' +
      '3. **Civil Court Chamber:** Civil Court, Near Lockup, Central Bar Association, Lucknow\n\n' +
      '**Direct Contact Numbers:**\n' +
      '• **+91 70522 22205** — Adv. Deepak Kumar Singh (Advocate Commissioner, Central Bar Lucknow)\n' +
      '• **+91 88583 28256** — Chambers Helpline\n' +
      '• **Consultation Fees:** Starting from ₹1,000 – ₹1,500 (or fixed-fee packages from ₹2,999).',
    suggestions: ['Book In-Chamber Visit', 'Talk to Advocate on Phone', 'All-India Video Consult'],
  },
  {
    id: 'pan-india',
    keywords: [
      'india', 'delhi', 'mumbai', 'bangalore', 'bengaluru', 'varanasi', 'kanpur', 'noida',
      'prayagraj', 'allahabad', 'jaipur', 'patna', 'bhopal', 'state', 'outside', 'online', 'nri',
    ],
    title: 'All-India Legal Assistance & Video Tele-Consultation',
    advocateIds: ['adv-deepak', 'adv-dileep', 'adv-khushbu'],
    reply:
      '**Yes — DK Associated assists clients all over India!**\n' +
      '• **Video & Phone Counsel:** Consult in **Hindi or English** from Delhi-NCR, Mumbai, Bengaluru, Varanasi, Prayagraj, Kanpur, Jaipur, Patna, or anywhere abroad (NRI matters).\n' +
      '• **Drafting & Court Support:** We draft statutory legal notices, agreements, wills, High Court petitions, and coordinate on-ground representation wherever you need legal help.\n' +
      '• **Live Case Tracking:** Every engaged matter gets a `DK-2026-XXXX` ID to track milestones 24×7.',
    suggestions: ['Book Pan-India Video Consult', 'Send Legal Notice Anywhere in India', 'Share My Case Details'],
  },
];

export function matchAdvocatesByNameOrQuery(query, advocates) {
  const lower = query.toLowerCase();
  const directMatch = advocates.filter((adv) => {
    const cleanName = adv.name.toLowerCase().replace(/^adv\.\s*/, '');
    const first = cleanName.split(' ')[0];
    return lower.includes(cleanName) || (first.length > 3 && lower.includes(first));
  });
  return directMatch;
}

export function buildGroundedFallbackReply(message, advocates = []) {
  const text = (message || '').trim();
  const lower = text.toLowerCase();

  // Check if user asked about a specific advocate by name
  const namedAdvs = matchAdvocatesByNameOrQuery(lower, advocates);
  if (namedAdvs.length > 0) {
    const adv = namedAdvs[0];
    return {
      reply:
        `**${adv.name}** — *${adv.designation}*\n` +
        `• **Chamber / Courts:** ${adv.chamberAddress} (${adv.courts.slice(0, 3).join(', ')})\n` +
        `• **Core Expertise:** ${(adv.expertiseList || adv.practiceAreas).join(', ')}\n` +
        `• **Coverage:** ${adv.coverage || 'Lucknow Chambers + All-India Assistance'}\n` +
        `• **Direct Contact:** ${adv.phone || '+91 88583 28256'} • Consultation Fee: ₹${adv.consultationFee.toLocaleString('en-IN')}`,
      recommendedAdvocates: namedAdvs.slice(0, 2),
      suggestions: [`Book with ${adv.name.replace('Adv. ', '')}`, 'Other DK Associated Advocates', 'Chamber Addresses'],
      engine: 'dk-legal-engine',
    };
  }

  // Greeting check
  if (/^(hi|hello|hey|namaste|namaskar|good\s*(morning|afternoon|evening))\b/i.test(lower)) {
    return {
      reply:
        'Namaste! Welcome to **DK Associated (Advocates & Solicitors)**.\n' +
        'I can help you with Indian legal guidance (Bail, High Court Lucknow Writs, Collectorate Property/Mutation, Mutual Divorce, Sec. 138 Cheque Bounce), All-India consultation, or connecting you directly with **Adv. Deepak Kumar Singh (+91 70522 22205)** and our 8-advocate panel.\n\n' +
        'What legal information or help do you need today?',
      recommendedAdvocates: advocates.slice(0, 2),
      suggestions: ['Urgent Bail / FIR Quashing', 'Property / Revenue Mutation', 'Cheque Bounce (Sec. 138)', 'Chamber Address & Phones'],
      engine: 'dk-legal-engine',
    };
  }

  // Score topic rules
  let bestRule = null;
  let bestScore = 0;

  for (const rule of TOPIC_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (lower.includes(kw)) {
        score += kw.includes(' ') ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore > 0) {
    const recAdvs = bestRule.advocateIds
      .map((id) => advocates.find((a) => a._id === id))
      .filter(Boolean);
    return {
      reply: bestRule.reply,
      recommendedAdvocates: recAdvs,
      suggestions: bestRule.suggestions,
      engine: 'dk-legal-engine',
    };
  }

  // General intelligent legal triage fallback
  return {
    reply:
      'Thank you for reaching out to **DK Associated**.\n' +
      'Our 8-advocate panel practices at **High Court Lucknow (Chamber F-325)**, **Collectorate Compound (Lucknow Bar)**, and **Civil Court Near Lockup (Central Bar)**—and assists clients **all over India**.\n\n' +
      'To give you exact guidance, please share whether your matter relates to:\n' +
      '1. **Criminal Defence / Bail / FIR Quashing**\n' +
      '2. **Property, Collectorate Mutation, or RERA**\n' +
      '3. **Family, Divorce, or Maintenance**\n' +
      '4. **Sec. 138 Cheque Bounce / Recovery**\n\n' +
      'For immediate assistance, call **+91 70522 22205 (Adv. Deepak Kumar Singh)** or **+91 88583 28256**.',
    recommendedAdvocates: advocates.slice(0, 3),
    suggestions: ['Urgent Bail / FIR Quashing', 'Property / Revenue Mutation', 'Mutual Divorce / Family', 'Chamber Address & Phones'],
    engine: 'dk-legal-engine',
  };
}
