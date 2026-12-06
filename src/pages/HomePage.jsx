import { SkeletonList } from '../components/LoadingUI';
import LazyImage from '../components/LazyImage';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, PhoneCall, MapPin, Check, Send } from 'lucide-react';
import { fetchAdvocates, fetchPracticeAreas, submitVisitorInquiry } from '../services/lawFirmService';
import { FIRM_CONTACT } from '../data/mockDatabase';
import NewsHighlights from '../components/NewsHighlights';
import ElectionSpotlight from '../components/ElectionSpotlight';
import NotificationStatus from '../components/NotificationStatus';
import { HOME_HIGHLIGHTS } from '../data/homeHighlights';
import './HomePage.css';

const INITIAL_INQUIRY = { clientName: '', phone: '', location: '', informationNeeded: '' };

export default function HomePage({ onOpenBooking, onSelectAdvocate, onOpenVisitorInquiry }) {
  const [data, setData] = useState({ advocates: [], areas: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState(INITIAL_INQUIRY);
  const [status, setStatus] = useState({ sending: false, error: '', result: null });
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    Promise.all([fetchAdvocates({}), fetchPracticeAreas()]).then(([advocates, areas]) => {
      if (active) setData({ advocates: advocates.data || [], areas: areas.data || [] });
    }).catch(() => { if (active) setError('The practice directory is temporarily unavailable. Please try again or call the chambers.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);
  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async event => {
    event.preventDefault();
    const phone = form.phone.replace(/[\s()-]/g, '');
    if (!form.clientName.trim() || !/^(?:\+91|91)?[6-9]\d{9}$/.test(phone) || !form.informationNeeded.trim()) {
      setStatus({ sending: false, error: 'Please enter your name, a valid Indian mobile number, and a short description of your query.', result: null }); return;
    }
    setStatus({ sending: true, error: '', result: null });
    try {
      const result = await submitVisitorInquiry({ ...form, phone });
      setStatus({ sending: false, error: '', result: result.data });
      setForm(INITIAL_INQUIRY);
    } catch (err) { setStatus({ sending: false, error: err.message || 'Your inquiry could not be sent. Please try again.', result: null }); }
  };
  return (
    <div className="chambers-home">
      <NewsHighlights />
      <section className="chambers-hero" aria-labelledby="home-title">
        <div className="container">
          <div className="journal-masthead"><span>DK ASSOCIATED / LUCKNOW</span><span>LEGAL PRACTICE & THE BAR COMMUNITY</span></div>
          <div className="chambers-hero-grid">
            <div className="chambers-hero-copy">
              <span className="journal-kicker">THE CHAMBERS OF</span>
              <h1 id="home-title">Deepak<br />Kumar <em>Singh.</em></h1>
              <div className="hero-byline"><span className="byline-rule" />ADVOCATE · LUCKNOW, INDIA</div>
              <p className="chambers-intro">A legal practice.<br /><span>A place for conversation.</span></p>
              <p className="chambers-description">Meet the advocate behind DK Associated. Explore the practice, connect with the chambers, and follow updates from the legal fraternity.</p>
              <button type="button" className="journal-button" onClick={() => onOpenBooking()}>Arrange a consultation <ArrowUpRight size={19} /></button>
              <a className="hero-community-link" href="#community">Visit the community desk <ArrowRight size={16} /></a>
            </div>
            <figure className="chambers-portrait">
              <div className="portrait-index" aria-hidden="true">01 / IN CHAMBERS</div>
              <LazyImage src="/images/advocates/deepak-kumar-singh.jpg" alt="Advocate Deepak Kumar Singh" fetchPriority="high" loading="eager" width="800" height="1000" />
              <figcaption><span>Deepak Kumar Singh</span><span>DK Associated, Lucknow</span></figcaption>
            </figure>
            <aside className="hero-side-note"><span>THE PRACTICE</span><p>High Court.<br />Civil Court.<br />Collectorate.</p><a href="#chambers" aria-label="Explore chamber locations"><ArrowUpRight size={25} /></a></aside>
          </div>
          <div className="hero-bottom-rule"><span>COUNSEL. CONNECTION. COMMUNITY.</span><a href="#practice">Explore the practice ↓</a></div>
        </div>
      </section>

      <ElectionSpotlight onContact={onOpenVisitorInquiry} />

      <section className="journal-section" id="practice" aria-labelledby="practice-title">
        <div className="container practice-editorial-grid">
          <div className="journal-section-intro"><span className="journal-kicker">01 / THE LEGAL PRACTICE</span><h2 id="practice-title">The right place<br />to <em>begin.</em></h2><p>Every matter begins with understanding your circumstances. Explore the practice areas, then speak with the team about your next step.</p><Link className="journal-text-link" to="/services">Explore legal services <ArrowUpRight size={18} /></Link></div>
          <div className="practice-directory" aria-busy={loading}>
            {loading ? <SkeletonList variant="rows" count={4} label="Loading the practice directory" /> : error ? <div className="journal-state" role="alert"><p>{error}</p><button className="journal-text-button" onClick={() => setAttempt(value => value + 1)}>Try again</button></div> : data.areas.length ? data.areas.slice(0, 6).map((area, index) => <Link className="practice-directory-row" key={area._id} to={`/advocates?practiceArea=${encodeURIComponent(area.title)}`}><span className="directory-number">{String(index + 1).padStart(2, '0')}</span><div><h3>{area.title}</h3><p>{area.shortDesc}</p></div><ArrowUpRight size={21} aria-hidden="true" /></Link>) : <p className="journal-state">Practice details are being updated. Contact the chambers for assistance.</p>}
          </div>
        </div>
      </section>

      <section className="community-editorial" id="community" aria-labelledby="community-title">
        <div className="container community-grid">
          <div className="community-heading"><span className="journal-kicker">02 / BEYOND THE CASE FILE</span><h2 id="community-title">The bar.<br />The people.<br /><em>The conversation.</em></h2></div>
          <div className="community-copy"><span className="community-monogram" aria-hidden="true">DS</span><p className="community-lead">A dedicated desk for the legal fraternity.</p><p>Alongside the firm’s legal services, this space brings together Deepak Singh’s professional updates, bar-community announcements, and opportunities for dialogue.</p><p className="community-note">Dated announcements, event details, and election information will appear here once approved for publication.</p><button type="button" className="journal-text-button" onClick={onOpenVisitorInquiry}>Contact the community desk <ArrowUpRight size={18} /></button></div>
        </div>
      </section>

      <section className="journal-section" id="noticeboard" aria-labelledby="noticeboard-title">
        <div className="container"><div className="journal-heading-row"><div><span className="journal-kicker">03 / THE NOTICEBOARD</span><h2 id="noticeboard-title">From the <em>desk.</em></h2></div><p>Chamber information, community updates,<br />and a starting point for legal questions.</p></div>
          <div className="noticeboard-list">{HOME_HIGHLIGHTS.map((item, index) => <article className="noticeboard-entry" key={item.id}><span className="noticeboard-index">{String(index + 1).padStart(2, '0')}</span><div><span className="journal-kicker">{item.category}</span><h3>{item.title}</h3><p>{item.detail}</p></div>{item.href.startsWith('#') ? <a href={item.href} className="noticeboard-link" aria-label={item.label}><ArrowUpRight size={24} /></a> : <Link to={item.href} className="noticeboard-link" aria-label={item.label}><ArrowUpRight size={24} /></Link>}</article>)}</div>
        </div>
      </section>

      <section className="journal-team-section"><div className="container"><div className="journal-heading-row"><div><span className="journal-kicker">04 / THE PEOPLE BEHIND THE PRACTICE</span><h2>Meet the <em>team.</em></h2></div><Link className="journal-text-link" to="/advocates">Full advocate directory <ArrowUpRight size={18} /></Link></div><div className="journal-team-list">{loading && <SkeletonList variant="rows" count={4} label="Loading the advocate team" />}{!loading && data.advocates.slice(0, 4).map((advocate, index) => <button type="button" key={advocate._id} onClick={() => onSelectAdvocate(advocate)} className="journal-team-person"><span className="directory-number">{String(index + 1).padStart(2, '0')}</span><span><strong>{advocate.name}</strong><small>{advocate.designation}</small></span><ArrowUpRight size={20} /></button>)}{!loading && !data.advocates.length && <p>Explore the directory or call the chambers for advocate information.</p>}</div></div></section>

      <section className="journal-section" id="chambers" aria-labelledby="chambers-title"><div className="container"><div className="journal-heading-row"><div><span className="journal-kicker">05 / FIND THE CHAMBERS</span><h2 id="chambers-title">Rooted in <em>Lucknow.</em></h2></div><a className="journal-text-link" href="tel:+917052222205"><PhoneCall size={16} /> +91 70522 22205</a></div><div className="chamber-address-grid">{FIRM_CONTACT.offices.map((office, index) => <article className="journal-office" key={office._id}><span className="directory-number">CHAMBER / {String(index + 1).padStart(2, '0')}</span><h3>{office.title}</h3><address>{office.address}</address><p>{office.timings}</p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.address)}`} target="_blank" rel="noopener noreferrer">View on map <MapPin size={16} /></a></article>)}</div></div></section>

      <section className="journal-contact" id="contact" aria-labelledby="contact-title"><div className="container journal-contact-grid"><div><span className="journal-kicker">A DIRECT LINE TO THE CHAMBERS</span><h2 id="contact-title">Let’s start<br />with a <em>conversation.</em></h2><p>Leave a brief inquiry for the team. For an appointment, use the consultation booking.</p><a href="tel:+917052222205" className="journal-contact-phone">+91 70522 22205 <ArrowUpRight size={21} /></a></div>
        {status.result ? <div className="journal-contact-success" role="status"><Check size={30} /><h3>Inquiry received.</h3><NotificationStatus notification={status.result.notification} /><p>Thank you, {status.result.clientName}. Your reference is <strong>{status.result.inquiryId}</strong>.</p><button className="journal-text-button" onClick={() => setStatus({ sending: false, error: '', result: null })}>Send another inquiry <ArrowRight size={18} /></button></div> : <form className="journal-inquiry-form" onSubmit={submit} aria-busy={status.sending}>{status.error && <div className="journal-form-error" role="alert">{status.error}</div>}<div className="journal-form-pair"><label htmlFor="home-inquiry-name">Your name<input id="home-inquiry-name" name="clientName" value={form.clientName} onChange={update} autoComplete="name" required maxLength={100} /></label><label htmlFor="home-inquiry-phone">Mobile number<input id="home-inquiry-phone" name="phone" type="tel" value={form.phone} onChange={update} autoComplete="tel" placeholder="+91" required maxLength={18} /></label></div><label htmlFor="home-inquiry-city">City / state<input id="home-inquiry-city" name="location" value={form.location} onChange={update} autoComplete="address-level2" maxLength={100} /></label><label htmlFor="home-inquiry-query">How can the team help?<textarea id="home-inquiry-query" name="informationNeeded" value={form.informationNeeded} onChange={update} rows={3} required maxLength={2000} /></label><p className="journal-form-note">Please share only a brief outline. Avoid confidential documents or sensitive case details in this form.</p><button className="journal-button" type="submit" disabled={status.sending}>{status.sending ? 'Sending inquiry…' : 'Send inquiry'} <Send size={16} /></button></form>}
      </div></section>
    </div>
  );
}
