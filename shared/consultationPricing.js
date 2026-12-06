export const LAWYER_SERVICES = [
  { id: 'advice', title: 'Peer advice', duration: '30 minutes', fee: 1500, description: 'Discuss a focused legal question with counsel.' },
  { id: 'strategy', title: 'Case strategy', duration: '60 minutes', fee: 2500, description: 'Discuss procedure, next steps and litigation strategy.' },
  { id: 'review', title: 'Document review', duration: 'One document, up to 10 pages', fee: 3500, description: 'Request a review of a draft, pleading or legal document.' },
];

export const formatINR = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(amount);
