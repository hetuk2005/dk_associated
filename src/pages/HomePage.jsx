import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Scale,
  Search,
  ShieldCheck,
  ArrowRight,
  Users,
  Building2,
  ShieldAlert,
  Briefcase,
  FileCheck2,
  Award,
  Landmark,
  CheckCircle2,
  Video,
  Layers,
  MessageSquareText,
  BookOpen,
  Quote,
  PhoneCall,
  MapPin,
  Clock,
  ChevronDown,
  Globe2,
  Send,
  BadgeCheck,
} from 'lucide-react';
import {
  fetchAdvocates,
  fetchLegalGuides,
  fetchLegalPackages,
  fetchPracticeAreas,
  fetchQuestions,
  submitVisitorInquiry,
} from '../services/lawFirmService';
import { FIRM_CONTACT } from '../data/mockDatabase';
import AdvocateCard from '../components/AdvocateCard';
import './HomePage.css';

const ICON_MAP = {
  Users,
  Building2,
  ShieldAlert,
  Briefcase,
  FileCheck2,
  Award,
  Scale,
  Landmark,
};

const ALL_INDIA_REGIONS = [
  'Lucknow High Court & Civil Courts',
  'Delhi NCR & Supreme Court',
  'Uttar Pradesh & Uttarakhand',
  'Maharashtra & Gujarat',
  'Rajasthan & Madhya Pradesh',
  'Bihar & Jharkhand',
  'Punjab, Haryana & Chandigarh',
  'Pan-India Video Counsel',
];

const FAQS = [
  {
    q: 'Can DK Associated assist clients anywhere in India?',
    a: 'Yes. While our three primary chambers are in Lucknow (High Court Chamber F-325, Collectorate Compound, and Civil Court Near Lockup), our advocates provide legal guidance, drafting, and representation support to clients across all states in India via video consultation and our courtroom network.',
  },
  {
    q: 'Where are DK Associated chambers located in Lucknow?',
    a: 'We operate across three prime court locations in Lucknow: (1) Chamber F-325, High Court, Lucknow; (2) Collectorate Compound, Lucknow Bar Association, Lucknow; and (3) Civil Court, Near Lockup, Central Bar Association, Lucknow.',
  },
  {
    q: 'How can I urgently reach Adv. Deepak Kumar Singh for bail or urgent court matters?',
    a: 'For urgent bail, FIR quashing, remand defense, or Advocate Commissioner enquiries, call +91 70522 22205 (Adv. Deepak Kumar Singh) or +91 88583 28256, or submit your name & mobile number in the quick inquiry box.',
  },
  {
    q: 'Do you handle High Court Lucknow writ petitions and Collectorate revenue cases?',
    a: 'Yes. Our counsel team handles Article 226/227 Writ Petitions, Criminal Quashing (Sec. 528 BNSS), Service & RERA matters at High Court Lucknow, and Revenue/Mutation/Title disputes at Collectorate Compound.',
  },
];

export default function HomePage({ onOpenBooking, onSelectAdvocate, onOpenVisitorInquiry }) {
  const navigate = useNavigate();
  const [practiceAreas, setPracticeAreas] = useState([]);
  const [advocates, setAdvocates] = useState([]);
  const [packages, setPackages] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [guides, setGuides] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);

  // Hero card tabs: 'inquiry' (ask name/mobile/info) or 'finder' (search advocates)
  const [heroTab, setHeroTab] = useState('inquiry');

  const [quickInquiry, setQuickInquiry] = useState({
    clientName: '',
    phone: '',
    location: 'Lucknow / Pan-India',
    informationNeeded: '',
  });
  const [inquiryStatus, setInquiryStatus] = useState({ loading: false, done: null, error: '' });

  const [triagePractice, setTriagePractice] = useState('All');
  const [triageCourt, setTriageCourt] = useState('All');
  const [triageSearch, setTriageSearch] = useState('');

  useEffect(() => {
    Promise.all([
      fetchPracticeAreas(),
      fetchAdvocates({}),
      fetchLegalPackages('All'),
      fetchQuestions('All'),
      fetchLegalGuides(''),
    ]).then(([paRes, advRes, pkgRes, qRes, gRes]) => {
      setPracticeAreas(paRes.data || []);
      setAdvocates(advRes.data || []);
      setPackages((pkgRes.data || []).slice(0, 3));
      setQuestions((qRes.data || []).slice(0, 3));
      setGuides((gRes.data || []).slice(0, 3));
    });
  }, []);

  const handleQuickInquirySubmit = async (e) => {
    e.preventDefault();
    const cleanedPhone = quickInquiry.phone.replace(/[^\d+]/g, '');
    if (!quickInquiry.clientName.trim() || cleanedPhone.length < 10 || !quickInquiry.informationNeeded.trim()) {
      setInquiryStatus({
        loading: false,
        done: null,
        error: 'Please enter your name, valid 10-digit mobile number, and the legal help you need.',
      });
      return;
    }
    setInquiryStatus({ loading: true, done: null, error: '' });
    try {
      const res = await submitVisitorInquiry(quickInquiry);
      setInquiryStatus({ loading: false, done: res.data, error: '' });
      setQuickInquiry({
        clientName: '',
        phone: '',
        location: 'Lucknow / Pan-India',
        informationNeeded: '',
      });
    } catch (err) {
      setInquiryStatus({ loading: false, done: null, error: err.message });
    }
  };

  const handleTriageSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (triagePractice !== 'All') params.set('practiceArea', triagePractice);
    if (triageCourt !== 'All') params.set('court', triageCourt);
    if (triageSearch.trim()) params.set('search', triageSearch.trim());
    navigate(`/advocates?${params.toString()}`);
  };

  return (
    <div className="home-page">
      {/* STYLISH EXECUTIVE HERO */}
      <section className="hero-section">
        <div className="hero-pattern-overlay" aria-hidden="true" />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="hero-grid">
            <div className="hero-content">
              <div className="hero-kicker">
                <ShieldCheck size={15} />
                <span>High Court Lucknow (F-325) • Central Bar • All-India Counsel</span>
              </div>
              <h1 className="hero-title">
                Justice, Counsel &amp; Precision — <em>Across India.</em>
              </h1>
              <p className="hero-subtitle">
                Led by <strong>Adv. Deepak Kumar Singh</strong> (Advocate Commissioner, Central Bar
                Lucknow) and <strong>Adv. Dileep Singh</strong> (Vice President, Lucknow Bar
                Association), <strong>DK Associated</strong> delivers authoritative representation in
                High Court Lucknow, Civil &amp; Collectorate Courts, and All-India legal advisory
                wherever you need help.
              </p>

              <div className="hero-trust-chips">
                <span><Globe2 size={14} /> Pan-India Legal Support</span>
                <span><Landmark size={14} /> High Court &amp; Bar Leadership</span>
                <span><ShieldCheck size={14} /> 100% Confidential Counsel</span>
              </div>

              <div className="hero-cta-row">
                <button
                  type="button"
                  className="btn btn-brass"
                  onClick={onOpenVisitorInquiry}
                >
                  <MessageSquareText size={17} />
                  Ask Legal Question / Callback
                </button>
                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={() => onOpenBooking()}
                >
                  <Video size={17} />
                  Book Consultation
                </button>
                <a href="tel:+917052222205" className="btn btn-outline-light">
                  <PhoneCall size={16} />
                  +91 70522 22205
                </a>
              </div>
            </div>

            {/* EXECUTIVE COUNSEL SPOTLIGHT + CLIENT INQUIRY CARD */}
            <div className="hero-card-panel">
              <div className="hero-counsel-banner">
                <div className="hero-counsel-photo-wrap">
                  <img
                    src="/images/advocates/deepak-kumar-singh.jpg"
                    alt="Adv. Deepak Kumar Singh — High Court Lucknow"
                    className="hero-counsel-photo"
                  />
                </div>
                <div className="hero-counsel-info">
                  <div className="hero-counsel-badge">
                    <BadgeCheck size={13} /> Advocate Commissioner • Central Bar Lucknow
                  </div>
                  <h3>Adv. Deepak Kumar Singh</h3>
                  <p>Chamber F-325, High Court Lucknow • Pan-India Counsel</p>
                  <a href="tel:+917052222205" className="hero-counsel-call">
                    <PhoneCall size={12} /> +91 70522 22205
                  </a>
                </div>
              </div>

              <div className="hero-card-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={heroTab === 'inquiry'}
                  className={`hero-tab-btn ${heroTab === 'inquiry' ? 'active' : ''}`}
                  onClick={() => setHeroTab('inquiry')}
                >
                  Get Legal Help Now
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={heroTab === 'finder'}
                  className={`hero-tab-btn ${heroTab === 'finder' ? 'active' : ''}`}
                  onClick={() => setHeroTab('finder')}
                >
                  Find Advocate by Court
                </button>
              </div>

              {heroTab === 'inquiry' ? (
                inquiryStatus.done ? (
                  <div className="hero-inquiry-success">
                    <CheckCircle2 size={32} color="var(--color-emerald-700)" />
                    <h4>Thank You, {inquiryStatus.done.clientName}!</h4>
                    <p>
                      Reference <strong className="mono">{inquiryStatus.done.inquiryId}</strong>{' '}
                      logged. Our advocate team will call <strong>{inquiryStatus.done.phone}</strong>{' '}
                      shortly.
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setInquiryStatus({ loading: false, done: null, error: '' })}
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleQuickInquirySubmit} className="triage-form">
                    {inquiryStatus.error && (
                      <div className="form-error" style={{ padding: '8px 10px', fontSize: '0.8rem' }}>
                        {inquiryStatus.error}
                      </div>
                    )}
                    <div className="grid-2" style={{ gap: 10 }}>
                      <div className="form-group">
                        <label className="form-label">Your Name *</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Full Name"
                          value={quickInquiry.clientName}
                          onChange={(e) =>
                            setQuickInquiry((p) => ({ ...p, clientName: e.target.value }))
                          }
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Mobile Number *</label>
                        <input
                          type="tel"
                          className="form-control"
                          placeholder="+91 98XXXXXXXX"
                          value={quickInquiry.phone}
                          onChange={(e) =>
                            setQuickInquiry((p) => ({ ...p, phone: e.target.value }))
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">City / State (All Over India)</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Lucknow, Delhi, Mumbai, Varanasi..."
                        value={quickInquiry.location}
                        onChange={(e) =>
                          setQuickInquiry((p) => ({ ...p, location: e.target.value }))
                        }
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">What Information / Legal Help Do You Want? *</label>
                      <textarea
                        rows={2}
                        className="form-control"
                        placeholder="Describe your case, bail, property, family, or notice query..."
                        value={quickInquiry.informationNeeded}
                        onChange={(e) =>
                          setQuickInquiry((p) => ({ ...p, informationNeeded: e.target.value }))
                        }
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                      disabled={inquiryStatus.loading}
                    >
                      <Send size={15} />
                      {inquiryStatus.loading ? 'Submitting...' : 'Submit & Get Counsel Callback'}
                    </button>
                  </form>
                )
              ) : (
                <form onSubmit={handleTriageSubmit} className="triage-form">
                  <div className="form-group">
                    <label className="form-label">Legal Matter / Practice Area</label>
                    <select
                      className="form-control"
                      value={triagePractice}
                      onChange={(e) => setTriagePractice(e.target.value)}
                    >
                      <option value="All">All Practice Areas</option>
                      {practiceAreas.map((pa) => (
                        <option key={pa._id} value={pa.title}>
                          {pa.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Court / Pan-India Forum</label>
                    <select
                      className="form-control"
                      value={triageCourt}
                      onChange={(e) => setTriageCourt(e.target.value)}
                    >
                      <option value="All">All India &amp; Lucknow Courts</option>
                      <option value="High Court">High Court, Lucknow Bench (F-325)</option>
                      <option value="Collectorate">Collectorate Compound (Lucknow Bar)</option>
                      <option value="Civil Court">Civil Court Near Lockup (Central Bar)</option>
                      <option value="Family Court">Family Court, Lucknow</option>
                      <option value="All-India">All-India Legal Assistance</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Keyword or Advocate Name</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., Bail, Sec 138, Mutation, Khushbu..."
                      value={triageSearch}
                      onChange={(e) => setTriageSearch(e.target.value)}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    <Search size={16} />
                    Search Advocates &amp; Expertise
                  </button>
                </form>
              )}

              <div className="triage-foot">
                <span>2nd Helpline: <a href="tel:+918858328256">+91 88583 28256</a></span>
                <Link to="/track-case">Track Existing Case →</Link>
              </div>
            </div>
          </div>

          <div className="hero-stats-bar">
            <div className="stat-item">
              <strong>6 Advocates</strong>
              <span>Specialized Chambers Team</span>
            </div>
            <div className="stat-item">
              <strong>3 Chambers</strong>
              <span>High Court F-325, Collectorate &amp; Civil Court</span>
            </div>
            <div className="stat-item">
              <strong>All India</strong>
              <span>Pan-India Legal Assistance &amp; Video Counsel</span>
            </div>
            <div className="stat-item">
              <strong>5,900+</strong>
              <span>Writs, Trials, Bail &amp; Property Matters</span>
            </div>
          </div>
        </div>
      </section>

      {/* PAN-INDIA COVERAGE BANNER */}
      <section className="pan-india-strip">
        <div className="container pan-india-inner">
          <div className="pan-india-title">
            <Globe2 size={20} color="var(--color-brass-500)" />
            <div>
              <strong>All-India Legal Help — Wherever You Need Counsel</strong>
              <span>
                From High Court Lucknow &amp; District Courts to clients across every Indian state
              </span>
            </div>
          </div>
          <div className="pan-india-pills">
            {ALL_INDIA_REGIONS.map((region) => (
              <span key={region} className="pan-india-pill">
                {region}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* OUR TEAM & LEADERSHIP — ALL 6 ADVOCATES WITH FULL EXPERTISE */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">DK Associated Legal Panel</span>
              <h2 className="section-title">Advocates, Designations &amp; Core Expertise</h2>
              <p className="section-subtitle">
                Every advocate at DK Associated brings specialized courtroom mastery across Lucknow
                courts and Pan-India legal representation.
              </p>
            </div>
            <Link to="/advocates" className="btn btn-outline">
              Filter by Expertise <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-3">
            {advocates.map((adv) => (
              <AdvocateCard
                key={adv._id}
                advocate={adv}
                onViewProfile={onSelectAdvocate}
                onBook={(a) => onOpenBooking({ advocate: a })}
              />
            ))}
          </div>
        </div>
      </section>

      {/* LUCKNOW CHAMBERS & DIRECT HELPLINES */}
      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Three Lucknow Court Chambers</span>
              <h2 className="section-title">Visit Our Chambers or Call Directly</h2>
              <p className="section-subtitle">
                Active daily chambers at High Court Lucknow, Collectorate Compound, and Civil Court
                Near Lockup—with Pan-India phone &amp; video support.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a href="tel:+917052222205" className="btn btn-brass btn-sm">
                <PhoneCall size={15} /> +91 70522 22205 (Deepak Singh)
              </a>
              <a href="tel:+918858328256" className="btn btn-primary btn-sm">
                <PhoneCall size={15} /> +91 88583 28256
              </a>
            </div>
          </div>

          <div className="grid-3">
            {FIRM_CONTACT.offices.map((office) => (
              <div key={office._id} className="card chamber-card">
                <div className="chamber-top">
                  <span className="badge badge-brass">{office.badge}</span>
                  <MapPin size={18} color="var(--color-brass-600)" />
                </div>
                <h3>{office.title}</h3>
                <p className="chamber-address">{office.address}</p>
                <p className="chamber-focus">{office.focus}</p>
                <div className="chamber-foot">
                  <span>
                    <Clock size={13} /> {office.timings}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => onOpenBooking({ mode: 'Chamber Visit' })}
                  >
                    Book Visit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRACTICE AREAS */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Specialized Practice Pillars</span>
              <h2 className="section-title">Legal Services Across Courts &amp; Tribunals</h2>
              <p className="section-subtitle">
                Dedicated legal counsel across criminal bail, High Court writs, Collectorate revenue
                matters, family law, and commercial recovery across India.
              </p>
            </div>
            <Link to="/services" className="btn btn-outline">
              Explore Fixed-Fee Services <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-4">
            {practiceAreas.map((area) => {
              const Icon = ICON_MAP[area.iconName] || Scale;
              return (
                <Link
                  key={area._id}
                  to={`/advocates?practiceArea=${encodeURIComponent(area.title)}`}
                  className="card card-hover practice-card"
                >
                  <div className="practice-icon">
                    <Icon size={20} />
                  </div>
                  <h3>{area.title}</h3>
                  <p>{area.shortDesc}</p>
                  <div className="practice-meta">
                    <span className="mono">{area.statutes[0]}</span>
                    <span className="practice-count">{area.mattersHandled}+ matters</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* STAGE-WISE TRANSPARENCY & LIVE CASE TRACKER */}
      <section className="section section-muted">
        <div className="container">
          <div className="transparency-grid">
            <div>
              <span className="eyebrow">Predictable Case Governance</span>
              <h2 className="section-title">
                Stage-Wise Retainers &amp; Live Milestone Tracking
              </h2>
              <p className="section-subtitle" style={{ marginBottom: 24 }}>
                Every litigation or advisory mandate at DK Associated is structured into clear
                milestones you can track online 24×7 from anywhere in India.
              </p>

              <div className="pillar-list">
                <div className="pillar-item">
                  <div className="pillar-num">01</div>
                  <div>
                    <h4>Instant Intake &amp; Conflict Check</h4>
                    <p>
                      Share your name, mobile, and query online, call +91 70522 22205 / +91 88583
                      28256, or visit any of our three Lucknow chambers.
                    </p>
                  </div>
                </div>
                <div className="pillar-item">
                  <div className="pillar-num">02</div>
                  <div>
                    <h4>Stage-Wise Milestone Fee Proposal</h4>
                    <p>
                      Clear stage-wise retainers from Notice &amp; Drafting to Filing and Final
                      Arguments—backed by written engagement terms.
                    </p>
                  </div>
                </div>
                <div className="pillar-item">
                  <div className="pillar-num">03</div>
                  <div>
                    <h4>Digital Case Tracker &amp; Hearing Alerts</h4>
                    <p>
                      Monitor court dates, uploaded filings, and partner notes in real time using
                      your Case Reference ID.
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to="/track-case" className="btn btn-primary">
                  Try Live Case Tracker <ArrowRight size={16} />
                </Link>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => onOpenBooking()}
                >
                  Schedule Strategy Call
                </button>
              </div>
            </div>

            <div className="card tracker-preview-card">
              <div className="tracker-preview-head">
                <div>
                  <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--color-brass-700)' }}>
                    LIVE PORTAL PREVIEW • CASE #DK-2026-8412
                  </span>
                  <h3 style={{ margin: '4px 0 0', fontSize: '1.35rem' }}>
                    Sec. 138 NI Act Recovery — Milestone Progress
                  </h3>
                </div>
                <span className="badge badge-verified">Active Hearing Stage</span>
              </div>

              <div className="preview-milestones">
                <div className="pm-item done">
                  <CheckCircle2 size={18} />
                  <div>
                    <strong>Stage 1: Dishonoured Cheque &amp; Memo Audit</strong>
                    <span>Completed • Oct 04, 2026</span>
                  </div>
                </div>
                <div className="pm-item done">
                  <CheckCircle2 size={18} />
                  <div>
                    <strong>Stage 2: Statutory Demand Notice Dispatched</strong>
                    <span>Completed • Oct 09, 2026</span>
                  </div>
                </div>
                <div className="pm-item current">
                  <Layers size={18} />
                  <div>
                    <strong>Stage 3: Magistrate Complaint &amp; Summons Issued</strong>
                    <span>Next Hearing: Dec 09, 2026 • Civil Court Lucknow</span>
                  </div>
                </div>
                <div className="pm-item pending">
                  <div className="pm-dot" />
                  <div>
                    <strong>Stage 4: Sec. 143A Interim Relief &amp; Settlement</strong>
                    <span>Upcoming Milestone</span>
                  </div>
                </div>
              </div>

              <div className="tracker-preview-foot">
                <span>Assigned: Adv. Deepak Kumar Singh</span>
                <Link to="/track-case?id=DK-2026-8412">Open Full Case View →</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FIXED-FEE PACKAGES */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Transparent Legal Services</span>
              <h2 className="section-title">Popular Fixed-Fee Legal Packages</h2>
              <p className="section-subtitle">
                Predetermined professional fees with clear deliverables and turnaround guarantees.
              </p>
            </div>
            <Link to="/services" className="btn btn-outline-light">
              View All Packages <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-3">
            {packages.map((pkg) => (
              <div key={pkg._id} className="pkg-dark-card">
                <div className="pkg-dark-top">
                  <span className="badge badge-brass">{pkg.category}</span>
                  <span className="mono pkg-turnaround">{pkg.turnaround}</span>
                </div>
                <h3>{pkg.title}</h3>
                <p>{pkg.summary}</p>
                <ul className="pkg-check-list">
                  {pkg.inclusions.slice(0, 3).map((inc) => (
                    <li key={inc}>
                      <CheckCircle2 size={14} />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
                <div className="pkg-dark-footer">
                  <div>
                    <span className="pkg-price-label">Fixed Professional Fee</span>
                    <div className="pkg-price">₹{pkg.price.toLocaleString('en-IN')}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-brass btn-sm"
                    onClick={() => onOpenBooking({ pkg })}
                  >
                    Engage Service
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Q&A + LAW GUIDES PREVIEW */}
      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 32 }}>
            <div>
              <div className="eyebrow">
                <MessageSquareText size={14} /> Free Legal Advice Desk
              </div>
              <h2 className="section-title" style={{ fontSize: '2rem', marginBottom: 16 }}>
                Recent Citizen Queries Answered
              </h2>
              <div className="qa-preview-list">
                {questions.map((q) => (
                  <div key={q._id} className="card qa-preview-item">
                    <div className="qa-meta">
                      <span className="badge">{q.category}</span>
                      <span>{q.city}</span>
                    </div>
                    <h4>{q.title}</h4>
                    <p>{q.answer}</p>
                    <div className="qa-by">Answered by {q.answeredBy}</div>
                  </div>
                ))}
              </div>
              <Link to="/legal-hub" className="btn btn-outline" style={{ marginTop: 16 }}>
                Ask a Free Legal Question <ArrowRight size={15} />
              </Link>
            </div>

            <div>
              <div className="eyebrow">
                <BookOpen size={14} /> Bare Acts &amp; Legal Library
              </div>
              <h2 className="section-title" style={{ fontSize: '2rem', marginBottom: 16 }}>
                Practical Indian Law Guides
              </h2>
              <div className="qa-preview-list">
                {guides.map((g) => (
                  <Link key={g._id} to="/legal-hub?tab=guides" className="card card-hover guide-preview-item">
                    <div className="qa-meta">
                      <span className="mono badge badge-brass">{g.statuteTag}</span>
                      <span>{g.readTime}</span>
                    </div>
                    <h4>{g.title}</h4>
                    <p>{g.summary}</p>
                  </Link>
                ))}
              </div>
              <Link to="/legal-hub?tab=guides" className="btn btn-primary" style={{ marginTop: 16 }}>
                Browse Full Law Library <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ + CLIENT TESTIMONIALS */}
      <section className="section section-muted">
        <div className="container">
          <div className="faq-testimonials-grid">
            <div>
              <span className="eyebrow">Client Guidance</span>
              <h2 className="section-title" style={{ fontSize: '2.1rem', marginBottom: 18 }}>
                Frequently Asked Questions
              </h2>
              <div className="faq-list">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q} className={`card faq-item ${isOpen ? 'open' : ''}`}>
                      <button
                        type="button"
                        className="faq-trigger"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      >
                        <span>{item.q}</span>
                        <ChevronDown size={18} className="faq-chevron" />
                      </button>
                      {isOpen && <p className="faq-answer">{item.a}</p>}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="eyebrow">Client Trust</span>
              <h2 className="section-title" style={{ fontSize: '2.1rem', marginBottom: 18 }}>
                Client &amp; Business Voices
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="card testimonial-card">
                  <Quote size={22} className="quote-icon" />
                  <p>
                    “Within 48 hours of contacting Adv. Deepak Kumar Singh, DK Associated filed our
                    petition at High Court Lucknow and tracked every hearing milestone cleanly.”
                  </p>
                  <div className="testimonial-author">
                    <strong>Saurabh Mishra</strong>
                    <span>Director, Awadh Infra Supplies (Lucknow)</span>
                  </div>
                </div>
                <div className="card testimonial-card">
                  <Quote size={22} className="quote-icon" />
                  <p>
                    “Their Collectorate Compound team verified our 30-year Khatauni &amp; land title
                    chain before registration and saved us from an undisclosed dispute.”
                  </p>
                  <div className="testimonial-author">
                    <strong>Priya &amp; Rohit Shukla</strong>
                    <span>Homebuyers (Gomti Nagar, Lucknow)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
