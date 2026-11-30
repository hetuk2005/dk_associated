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
  MessageSquareText,
  Quote,
  PhoneCall,
  MapPin,
  Clock,
  ChevronDown,
  Globe2,
  Send,
  BadgeCheck,
  Lock,
} from 'lucide-react';
import {
  fetchAdvocates,
  fetchLegalPackages,
  fetchPracticeAreas,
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
    a: 'For urgent bail, FIR quashing, remand defense, or Advocate Commissioner enquiries, call +91 70522 22205 (Adv. Deepak Kumar Singh) or +91 88583 28256, or submit your name & mobile number in the quick inquiry bar above.',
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
  const [openFaq, setOpenFaq] = useState(0);

  const [quickInquiry, setQuickInquiry] = useState({
    clientName: '',
    phone: '',
    location: 'Lucknow / Pan-India',
    informationNeeded: '',
  });
  const [inquiryStatus, setInquiryStatus] = useState({ loading: false, done: null, error: '' });

  const [triagePractice, setTriagePractice] = useState('All');
  const [triageCourt, setTriageCourt] = useState('All');

  useEffect(() => {
    Promise.all([
      fetchPracticeAreas(),
      fetchAdvocates({}),
      fetchLegalPackages('All'),
    ]).then(([paRes, advRes, pkgRes]) => {
      setPracticeAreas(paRes.data || []);
      setAdvocates(advRes.data || []);
      setPackages((pkgRes.data || []).slice(0, 3));
    });
  }, []);

  const handleQuickInquirySubmit = async (e) => {
    e.preventDefault();
    const cleanedPhone = quickInquiry.phone.replace(/[^\d+]/g, '');
    if (
      !quickInquiry.clientName.trim() ||
      cleanedPhone.length < 10 ||
      !quickInquiry.informationNeeded.trim()
    ) {
      setInquiryStatus({
        loading: false,
        done: null,
        error: 'Please enter your name, valid 10-digit mobile number, and what information you need.',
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
    navigate(`/advocates?${params.toString()}`);
  };

  return (
    <div className="home-page">
      {/* GRAND JUDICIAL HERO */}
      <section className="hero-section">
        <div className="hero-pattern-overlay" aria-hidden="true" />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="hero-grid">
            <div className="hero-content">
              <div className="hero-kicker">
                <ShieldCheck size={15} />
                <span>High Court Lucknow (F-325) • Central Bar • Lucknow Bar Association</span>
              </div>

              <h1 className="hero-title">
                Standing for Justice at High Court Lucknow <em>&amp; Across India.</em>
              </h1>

              <p className="hero-subtitle">
                <strong>DK Associated</strong> is led by{' '}
                <strong>Adv. Deepak Kumar Singh</strong> (Advocate Commissioner, Central Bar
                Lucknow) and <strong>Adv. Dileep Singh</strong> (Vice President, Lucknow Bar
                Association). Our seven-advocate panel delivers principled advocacy across High Court
                Lucknow, Civil &amp; Collectorate Courts, and All-India legal representation.
              </p>

              <div className="hero-trust-chips">
                <span>
                  <Globe2 size={14} /> All-India Legal Assistance
                </span>
                <span>
                  <Landmark size={14} /> 3 Lucknow Court Chambers
                </span>
                <span>
                  <ShieldCheck size={14} /> 100% Confidential Counsel
                </span>
              </div>

              <div className="hero-cta-row">
                <button
                  type="button"
                  className="btn btn-brass"
                  onClick={() => onOpenBooking()}
                >
                  <Video size={17} />
                  Book Legal Consultation
                </button>
                <a href="tel:+917052222205" className="btn btn-outline-light">
                  <PhoneCall size={16} />
                  Call +91 70522 22205
                </a>
                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={onOpenVisitorInquiry}
                >
                  <MessageSquareText size={16} />
                  Ask Legal Query
                </button>
              </div>
            </div>

            {/* EXECUTIVE PORTRAIT SHOWCASE OF ADV. DEEPAK KUMAR SINGH */}
            <div className="hero-portrait-showcase">
              <div className="portrait-frame-outer">
                <img
                  src="/images/advocates/deepak-kumar-singh.jpg"
                  alt="Adv. Deepak Kumar Singh — Advocate Commissioner, Central Bar Lucknow"
                  className="hero-main-portrait"
                />
                <div className="portrait-overlay-card">
                  <div className="portrait-badge">
                    <BadgeCheck size={14} /> Advocate Commissioner • Central Bar Lucknow
                  </div>
                  <h2>Adv. Deepak Kumar Singh</h2>
                  <p>Chamber F-325, High Court Lucknow &amp; Civil Court Near Lockup</p>
                  <div className="portrait-actions">
                    <a href="tel:+917052222205" className="portrait-phone-pill">
                      <PhoneCall size={13} /> +91 70522 22205
                    </a>
                    <a href="tel:+918858328256" className="portrait-phone-pill secondary">
                      +91 88583 28256
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-stats-bar">
            <div className="stat-item">
              <strong>7 Advocates</strong>
              <span>High Court &amp; Bar Leadership Panel</span>
            </div>
            <div className="stat-item">
              <strong>3 Chambers</strong>
              <span>High Court F-325, Collectorate &amp; Civil Court</span>
            </div>
            <div className="stat-item">
              <strong>All India</strong>
              <span>Legal Help Wherever You Need Counsel</span>
            </div>
            <div className="stat-item">
              <strong>5,900+</strong>
              <span>Writs, Bail, Property &amp; Trial Matters</span>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING LUXURY CLIENT INQUIRY RIBBON (NAME, MOBILE, INFORMATION WANTED) */}
      <section className="quick-intake-section">
        <div className="container">
          <div className="card quick-intake-card">
            <div className="quick-intake-head">
              <div>
                <span className="eyebrow" style={{ marginBottom: 4 }}>
                  <Lock size={12} /> Direct Counsel Callback Desk
                </span>
                <h2>Tell Us What Legal Information You Need</h2>
              </div>
              <p>
                Share your name, mobile number, and query — our advocate team assists clients in
                Lucknow and all across India.
              </p>
            </div>

            {inquiryStatus.done ? (
              <div className="quick-intake-success">
                <CheckCircle2 size={28} color="var(--color-emerald-700)" />
                <div>
                  <strong>
                    Thank you, {inquiryStatus.done.clientName}! Inquiry{' '}
                    <span className="mono">{inquiryStatus.done.inquiryId}</span> received.
                  </strong>
                  <span>
                    Our counsel will call you shortly on {inquiryStatus.done.phone}. Urgent? Call{' '}
                    <a href="tel:+917052222205">+91 70522 22205</a>.
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setInquiryStatus({ loading: false, done: null, error: '' })}
                >
                  New Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleQuickInquirySubmit} className="quick-intake-form">
                {inquiryStatus.error && (
                  <div className="form-error" style={{ gridColumn: '1 / -1' }}>
                    {inquiryStatus.error}
                  </div>
                )}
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
                <div className="form-group">
                  <label className="form-label">City / State (India)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Lucknow, Delhi, Mumbai..."
                    value={quickInquiry.location}
                    onChange={(e) =>
                      setQuickInquiry((p) => ({ ...p, location: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group quick-intake-query">
                  <label className="form-label">What Information / Legal Help Do You Want? *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., Bail guidance, High Court writ, property mutation, divorce..."
                    value={quickInquiry.informationNeeded}
                    onChange={(e) =>
                      setQuickInquiry((p) => ({ ...p, informationNeeded: e.target.value }))
                    }
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-brass quick-intake-submit"
                  disabled={inquiryStatus.loading}
                >
                  <Send size={15} />
                  {inquiryStatus.loading ? 'Sending...' : 'Get Callback'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FOUNDER'S LEADERSHIP & CREDENTIAL GALLERY (USES BOTH FEATURED DEEPAK SINGH IMAGES) */}
      <section className="section founder-section">
        <div className="container">
          <div className="founder-grid">
            <div className="founder-copy">
              <span className="eyebrow">Founder &amp; Central Bar Leadership</span>
              <h2 className="section-title">
                Adv. Deepak Kumar Singh &amp; Central Bar Chambers, Lucknow
              </h2>
              <p className="founder-lead">
                Serving as <strong>Advocate Commissioner, Central Bar Association, Lucknow</strong>{' '}
                and practicing before the <strong>High Court, Lucknow Bench (Chamber F-325)</strong>{' '}
                and <strong>Civil Court Lucknow</strong>, Adv. Deepak Kumar Singh leads DK Associated
                with unwavering dedication to advocate dignity, swift legal relief, and client
                transparency.
              </p>

              <div className="founder-highlights">
                <div className="fh-item">
                  <CheckCircle2 size={18} />
                  <div>
                    <strong>High Court &amp; Criminal Bail Specialist</strong>
                    <span>
                      Urgent anticipatory/regular bail, Sec. 528 BNSS FIR quashing, and Article 226
                      writ petitions.
                    </span>
                  </div>
                </div>
                <div className="fh-item">
                  <CheckCircle2 size={18} />
                  <div>
                    <strong>Advocate Commissioner &amp; Civil Disputes</strong>
                    <span>
                      Court-appointed inspections, property injunctions, and Collectorate title
                      representation.
                    </span>
                  </div>
                </div>
                <div className="fh-item">
                  <CheckCircle2 size={18} />
                  <div>
                    <strong>All-India Client Assistance</strong>
                    <span>
                      Supporting clients across Uttar Pradesh and all Indian states via phone, video
                      consult, and court coordination.
                    </span>
                  </div>
                </div>
              </div>

              <div className="founder-cta-row">
                <a href="tel:+917052222205" className="btn btn-primary">
                  <PhoneCall size={16} /> Call Deepak Singh: +91 70522 22205
                </a>
                <Link to="/book-consultation" className="btn btn-outline">
                  Schedule Appointment <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div className="founder-gallery">
              <div className="gallery-card gallery-portrait-card">
                <img
                  src="/images/advocates/deepak-kumar-singh-alt.jpg"
                  alt="Adv. Deepak Kumar Singh in Advocate Robes"
                  className="gallery-img-portrait"
                />
                <div className="gallery-caption">
                  <strong>Adv. Deepak Kumar Singh</strong>
                  <span>High Court &amp; Civil Court Advocate, Lucknow</span>
                </div>
              </div>

              <div className="gallery-card gallery-banner-card">
                <img
                  src="/images/advocates/deepak-kumar-singh-banner.jpg"
                  alt="Adv. Deepak Kumar Singh — Central Bar Association, Lucknow"
                  className="gallery-img-banner"
                />
                <div className="gallery-caption">
                  <strong>Central Bar Association, Lucknow</strong>
                  <span>Advocate Welfare &amp; Leadership • +91 70522 22205</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PAN-INDIA COVERAGE BANNER */}
      <section className="pan-india-strip">
        <div className="container pan-india-inner">
          <div className="pan-india-title">
            <Globe2 size={22} color="var(--color-brass-600)" />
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

      {/* OUR TEAM OF 7 ADVOCATES WITH FULL EXPERTISE */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">DK Associated Legal Panel</span>
              <h2 className="section-title">Our Advocates, Designations &amp; Core Expertise</h2>
              <p className="section-subtitle">
                Every advocate at DK Associated brings specialized courtroom experience across
                Lucknow courts and All-India legal advisory.
              </p>
            </div>
            <form onSubmit={handleTriageSubmit} className="inline-finder-bar">
              <select
                className="form-control"
                value={triagePractice}
                onChange={(e) => setTriagePractice(e.target.value)}
                aria-label="Filter by practice area"
              >
                <option value="All">All Practice Areas</option>
                {practiceAreas.map((pa) => (
                  <option key={pa._id} value={pa.title}>
                    {pa.title}
                  </option>
                ))}
              </select>
              <select
                className="form-control"
                value={triageCourt}
                onChange={(e) => setTriageCourt(e.target.value)}
                aria-label="Filter by court"
              >
                <option value="All">All Courts</option>
                <option value="High Court">High Court Lucknow</option>
                <option value="Collectorate">Collectorate Compound</option>
                <option value="Civil Court">Civil Court Lucknow</option>
                <option value="All-India">All-India Desk</option>
              </select>
              <button type="submit" className="btn btn-primary btn-sm">
                <Search size={15} /> Filter
              </button>
            </form>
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
                Dedicated counsel across criminal bail, High Court writs, Collectorate revenue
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
