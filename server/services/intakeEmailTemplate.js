const COLORS = { paper: '#f5f0e7', ink: '#24231f', wine: '#762e38', muted: '#625b53', rule: '#dfd5c7' };
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const present = (value) => value !== undefined && value !== null && String(value).trim() !== '';

function receivedAt(value) {
  if (!value || !Number.isFinite(Date.parse(value))) return '';
  return `${new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'long', timeStyle: 'short' }).format(new Date(value))} IST`;
}

function appointmentDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return '';
  const date = new Date(`${value}T00:00:00+05:30`);
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'long' }).format(date) : '';
}

export function buildIntakeEmail(kind, record) {
  const isLawyer = kind === 'Lawyer consultation';
  const isBooking = isLawyer || kind === 'Customer booking';
  const title = isLawyer ? 'A fellow advocate needs your counsel.' : isBooking ? 'A new consultation request.' : kind.includes('case') || /complaint/i.test(record.topic || '') ? 'A new case needs your attention.' : 'A new enquiry for the chambers.';
  const category = isLawyer ? 'Lawyer consultation' : isBooking ? 'Client consultation' : kind.includes('case') ? 'Case / complaint' : /complaint/i.test(record.topic || '') ? 'Complaint / follow-up' : 'Client enquiry';
  const reference = record.referenceId || record.inquiryId || record.caseId || 'Not assigned';
  const status = record.status || 'Awaiting chambers review';
  const timestamp = receivedAt(record.createdAt);
  const client = record.anonymous ? 'Confidential client — name withheld' : record.clientName || 'Name not supplied';
  const summary = record.summary || record.informationNeeded || record.brief || '';
  const fee = typeof record.fee === 'number' && Number.isFinite(record.fee) ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(record.fee) : '';
  const contact = [['Name', client], ['Mobile', record.phone], ['Email', record.email]];
  const details = [
    ['Practice area', record.practiceArea], ['Location', record.city || record.location],
    ['Court / jurisdiction', record.court], ['Urgency', record.urgency], ['Topic', record.topic],
    ...(isBooking ? [
      ['Service', record.serviceTitle || record.packageTitle], ['Counsel', record.advocateName],
      ['Preferred date', appointmentDate(record.date)], ['Preferred time', record.timeSlot ? `${record.timeSlot} IST` : ''],
      ['Consultation mode', record.mode], ['Duration / scope', record.duration], ['Language', record.language],
      [record.provisionalFee ? 'Provisional charge' : 'Consultation charge', fee],
      ['Payment', record.paymentStatus || 'Not collected'],
    ] : []),
    ...(isLawyer ? [['State Bar Council', record.barCouncil], ['Enrollment number', record.enrollmentNumber]] : []),
  ].filter(([, value]) => present(value));
  const filteredContact = contact.filter(([, value]) => present(value));
  const section = (label) => `<h2 style="margin:28px 0 12px;font:600 11px Arial,Helvetica,sans-serif;letter-spacing:1.7px;text-transform:uppercase;color:${COLORS.wine}">${label}</h2>`;
  const rows = (items) => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;table-layout:fixed">${items.map(([label, value]) => `<tr><td width="36%" valign="top" style="padding:12px 12px 12px 0;border-bottom:1px solid ${COLORS.rule};font:13px/1.6 Arial,Helvetica,sans-serif;color:${COLORS.muted}">${escapeHTML(label)}</td><td valign="top" style="padding:12px 0;border-bottom:1px solid ${COLORS.rule};font:14px/1.6 Arial,Helvetica,sans-serif;color:${COLORS.ink};word-break:break-word;overflow-wrap:anywhere">${escapeHTML(value)}</td></tr>`).join('')}</table>`;
  const phone = String(record.phone || '').replace(/[^\d+]/g, '');
  const validPhone = /^\+?\d{10,15}$/.test(phone);
  const validEmail = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(record.email || '') && !/[\r\n]/.test(record.email);
  const button = (href, label, primary) => `<a href="${escapeHTML(href)}" style="display:inline-block;margin:0 10px 10px 0;padding:14px 20px;border:1px solid ${COLORS.wine};background:${primary ? COLORS.wine : '#fffdf8'};color:${primary ? '#fffaf3' : COLORS.wine};font:600 13px Arial,Helvetica,sans-serif;text-decoration:none;border-radius:2px;mso-padding-alt:14px 20px">${label}</a>`;
  const actions = (validPhone ? button(`tel:${phone}`, isLawyer ? 'Call the advocate' : 'Call the client', true) : '') +
    (validEmail ? button(`mailto:${encodeURIComponent(record.email)}?subject=${encodeURIComponent(`Re: ${reference}`)}`, 'Reply by email', !validPhone) : '');
  const guidance = isBooking
    ? 'Review the matter, complete the conflict check and contact the requester to confirm scope, availability and fees. The preferred appointment is not yet confirmed. No payment has been collected through the website.'
    : 'Review the matter, complete the conflict check and contact the requester about the next steps. This notification is an intake request, not a confirmed engagement.';
  const privacy = record.anonymous ? 'The requester chose to withhold their name. Contact information is provided only for chambers follow-up.' : 'This message contains client-submitted information. Keep it within the authorised chambers team.';
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHTML(category)} — DK Associated</title></head>
<body style="margin:0;padding:0;background:${COLORS.paper};color:${COLORS.ink};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;opacity:0">${escapeHTML(`${category} · ${reference} · ${record.practiceArea || status}`)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${COLORS.paper}"><tr><td align="center" style="padding:28px 12px">
<!--[if mso]><table role="presentation" width="640" cellspacing="0" cellpadding="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#fffdf8;border:1px solid ${COLORS.rule}">
<tr><td style="padding:28px 26px;background:${COLORS.wine};color:#fffaf3"><p style="margin:0 0 7px;font:600 25px Georgia,'Times New Roman',serif;letter-spacing:1px">DK ASSOCIATED</p><p style="margin:0;font:10px Arial,Helvetica,sans-serif;letter-spacing:2px;color:#f1ddbd">ADVOCATES &amp; SOLICITORS · LUCKNOW</p></td></tr>
<tr><td style="padding:30px 26px 0"><p style="margin:0 0 15px;font:600 10px Arial,Helvetica,sans-serif;letter-spacing:1.8px;color:${COLORS.wine};text-transform:uppercase">CHAMBERS INTAKE / ${escapeHTML(category)}</p><h1 style="margin:0 0 18px;font:normal 34px/1.15 Georgia,'Times New Roman',serif;letter-spacing:-.7px">${title}</h1><p style="margin:0 0 24px;font:14px/1.8 Arial,Helvetica,sans-serif;color:${COLORS.muted}">For the attention of <strong style="color:${COLORS.ink}">Adv. Deepak Kumar Singh</strong></p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${COLORS.paper};border-left:3px solid ${COLORS.wine}"><tr><td style="padding:17px 18px"><p style="margin:0 0 6px;font:10px Arial,Helvetica,sans-serif;letter-spacing:1px;color:${COLORS.muted}">REFERENCE NUMBER</p><p style="margin:0 0 10px;font:600 17px/1.4 'Courier New',monospace;color:${COLORS.wine};word-break:break-word">${escapeHTML(reference)}</p><p style="margin:0;font:12px/1.7 Arial,Helvetica,sans-serif;color:${COLORS.ink}">${escapeHTML(status)}</p>${timestamp ? `<p style="margin:5px 0 0;font:11px/1.7 Arial,Helvetica,sans-serif;color:${COLORS.muted}">Received ${escapeHTML(timestamp)}</p>` : ''}</td></tr></table>
${summary ? section(isLawyer ? 'Advice requested' : 'The matter in brief') + `<div style="border:1px solid ${COLORS.rule};padding:20px;background:#ffffff;font:15px/1.85 Arial,Helvetica,sans-serif;word-break:break-word;overflow-wrap:anywhere">${escapeHTML(summary).replace(/\r?\n/g, '<br>')}</div>` : ''}
${section(isLawyer ? 'Advocate contact' : 'Client contact')}${rows(filteredContact)}
${details.length ? section(isBooking ? 'Consultation details' : 'Matter details') + rows(details) : ''}
${record.provisionalFee && fee ? `<p style="margin:12px 0 0;font:12px/1.7 Arial,Helvetica,sans-serif;color:${COLORS.muted}">The charge is provisional and subject to chambers confirmation.</p>` : ''}
${section('Next step')}<p style="margin:0 0 20px;font:14px/1.85 Arial,Helvetica,sans-serif;color:${COLORS.muted}">${guidance}</p>${actions ? `<div style="padding-bottom:18px">${actions}</div>` : ''}
</td></tr>
<tr><td style="padding:22px 26px;background:${COLORS.paper};border-top:1px solid ${COLORS.rule}"><p style="margin:0 0 8px;font:600 11px Arial,Helvetica,sans-serif;color:${COLORS.wine}">PRIVATE CHAMBERS CORRESPONDENCE</p><p style="margin:0;font:11px/1.8 Arial,Helvetica,sans-serif;color:${COLORS.muted}">${privacy}</p><p style="margin:14px 0 0;font:10px/1.7 Arial,Helvetica,sans-serif;color:${COLORS.muted}">Submitted through the DK Associated website · Counsel. Connection. Community.</p></td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  const text = [
    'DK ASSOCIATED — ADVOCATES & SOLICITORS', category, '',
    'For the attention of Adv. Deepak Kumar Singh', '',
    `Reference: ${reference}`, `Status: ${status}`, timestamp && `Received: ${timestamp}`, '',
    summary && `${isLawyer ? 'ADVICE REQUESTED' : 'MATTER SUMMARY'}\n${summary}`, '',
    isLawyer ? 'ADVOCATE CONTACT' : 'CLIENT CONTACT', ...filteredContact.map(([key, value]) => `${key}: ${value}`), '',
    details.length && (isBooking ? 'CONSULTATION DETAILS' : 'MATTER DETAILS'), ...details.map(([key, value]) => `${key}: ${value}`), '',
    'NEXT STEP', guidance, '', 'PRIVATE CHAMBERS CORRESPONDENCE', privacy,
  ].filter((value) => value !== false && value !== undefined && value !== null).join('\n');
  return { subject: `DK Associated | ${category} | ${String(reference).replace(/[\r\n]/g, '')}`, html, text };
}
