import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, MapPin, PhoneCall } from '../components/Icons';
import LazyImage from '../components/LazyImage';
import { SkeletonList } from '../components/LoadingUI';
import NotificationStatus from '../components/NotificationStatus';
import NewsHighlights from '../components/NewsHighlights';
import ElectionSpotlight from '../components/ElectionSpotlight';
import TaglineReveal from '../components/TaglineReveal';
import { fetchAdvocates, fetchPracticeAreas, submitVisitorInquiry } from '../services/lawFirmService';
import { FIRM_CONTACT } from '../data/mockDatabase';
import './HomePage.css';
const INITIAL_INQUIRY = {
  clientName: '',
  phone: '',
  location: '',
  informationNeeded: ''
};
const FAQS = [['How do I request a consultation?', 'Use Request a consultation to choose a preferred mode, date and time, then leave your contact details and a short matter summary. The chambers desk will review your request.'], ['Can I speak with an advocate remotely?', 'Yes. The consultation form offers phone, video and chamber visit preferences. Availability is confirmed by the chambers.'], ['Will I be charged when I send a request?', 'No payment is collected on this website. The form displays the consultation charge for review. The chambers confirms the scope and final fee before engagement.'], ['What information should I share first?', 'A short outline, the relevant city or court and any time sensitivity are enough to begin. Please avoid sensitive documents or client identifiers until the conflict check is complete.'], ['Can another advocate request advice?', 'Yes. The For lawyers page has a dedicated consultation form, service choices and provisional fees for practising advocates.'], ['Does sending a request confirm my appointment?', 'No. Your selected time is a preference. The chambers desk must confirm the appointment and complete any necessary conflict checks.']];
export default function HomePage({
  onOpenBooking,
  onSelectAdvocate,
  onOpenVisitorInquiry
}) {
  const [data, setData] = useState({
    advocates: [],
    areas: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState(INITIAL_INQUIRY);
  const [status, setStatus] = useState({
    sending: false,
    error: '',
    result: null
  });
  const root = useRef(null);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([fetchAdvocates({}), fetchPracticeAreas()]).then(([advocates, areas]) => {
      if (active) setData({
        advocates: advocates.data || [],
        areas: areas.data || []
      });
    }).catch(() => {
      if (active) setError('The practice directory could not load. Try again or contact the chambers.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [attempt]);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    }), {
      threshold: .08
    });
    root.current.querySelectorAll('[data-reveal]').forEach(section => {
      section.classList.add('reveal-ready');
      observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);
  const update = event => setForm(current => ({
    ...current,
    [event.target.name]: event.target.value
  }));
  const submit = async event => {
    event.preventDefault();
    const phone = form.phone.replace(/[\s()-]/g, '');
    if (!form.clientName.trim() || !/^(?:\+91|91)?[6-9]\d{9}$/.test(phone) || !form.informationNeeded.trim()) {
      setStatus({
        sending: false,
        error: 'Enter your name, a valid Indian mobile number and a short description of your matter.',
        result: null
      });
      return;
    }
    setStatus({
      sending: true,
      error: '',
      result: null
    });
    try {
      const result = await submitVisitorInquiry({
        ...form,
        phone
      });
      setStatus({
        sending: false,
        error: '',
        result: result.data
      });
      setForm(INITIAL_INQUIRY);
    } catch (err) {
      setStatus({
        sending: false,
        error: err.message || 'Your enquiry could not be saved. Please try again.',
        result: null
      });
    }
  };
  return <div className="chambers-home" ref={root}>
    <section className="chambers-hero container" aria-labelledby="home-title">
      <div className="hero-editorial-label caption-4"><span>DK Associated / Lucknow</span><span>Legal practice & the bar community</span></div>
      <div className="chambers-hero-grid">
        <div className="chambers-hero-copy"><span className="section-kicker caption-3">A place to begin</span><h1 className="heading-1" id="home-title"><span>Legal guidance,</span><span><span className="keep-together">with a clear</span> <span className="keep-together">next step.</span></span></h1><p className="body-3 hero-description">Speak with the chambers about your matter. Explore the practice, choose how to connect and understand the next step before you engage.</p><button type="button" className="journal-button button-md" onClick={() => onOpenBooking()}>Request a consultation <ArrowUpRight size={20} /></button><p className="caption-2 hero-reassurance">No payment is collected when you send a request.</p><div className="hero-proof caption-4">High Court · Civil Court · Collectorate<span>Chambers in Lucknow. Remote consultation available.</span></div></div>
        <figure className="chambers-portrait"><LazyImage src="/images/advocates/deepak-kumar-singh.jpg" alt="Advocate Deepak Kumar Singh in formal advocate attire" loading="eager" fetchPriority="high" width="819" height="760" /><figcaption><span className="title-3">Deepak Kumar Singh</span><span className="caption-2">Advocate · Lucknow</span></figcaption></figure>
      </div>
    </section>
    <NewsHighlights />
    <section className="journal-section container" id="practice" data-reveal aria-labelledby="practice-title"><div className="practice-editorial-grid"><div className="section-intro"><span className="section-kicker caption-3">01 / Find your area of practice</span><h2 className="heading-2" id="practice-title">Start with<br />your matter.</h2><p className="body-3">Find the right place for your question, then connect with the chambers about your circumstances.</p><Link className="journal-text-link title-4" to="/services">Explore practice & fees <ArrowUpRight size={20} /></Link></div><div className="practice-directory" aria-busy={loading}>{loading ? <SkeletonList variant="rows" count={4} label="Loading the practice directory" /> : error ? <div role="alert"><p>{error}</p><button type="button" className="btn btn-outline" onClick={() => setAttempt(value => value + 1)}>Try again</button></div> : data.areas.length ? data.areas.slice(0, 6).map((area, index) => <Link key={area._id} className="practice-directory-row" to={`/advocates?practiceArea=${encodeURIComponent(area.title)}`}><span className="caption-4 directory-number">0{index + 1}</span><h3 className="title-2">{area.title}</h3><ArrowUpRight size={20} /></Link>) : <p className="body-3">Practice details are being updated. Please contact the chambers.</p>}</div></div></section>
    <section className="process-section" data-reveal aria-labelledby="process-title"><div className="container"><div className="journal-heading-row"><div><span className="section-kicker caption-3">02 / How the conversation begins</span><h2 className="heading-2" id="process-title">A considered first step.</h2></div><p className="body-3">A request first.<br />An engagement only after confirmation.</p></div><ol className="process-list">{[['Tell us about your matter', 'Share a short outline and your contact details. Keep sensitive documents for the conflict check.'], ['Choose how to connect', 'Request a phone call, video consultation or chamber visit at your preferred time.'], ['Confirm the way forward', 'The chambers reviews your request and confirms availability, scope and fees.']].map(([title, copy], index) => <li key={title}><span className="process-number caption-3">0{index + 1}</span><h3 className="heading-6">{title}</h3><p className="body-3">{copy}</p></li>)}</ol></div></section>
    <ElectionSpotlight onContact={onOpenVisitorInquiry} />
    <TaglineReveal />
    <section className="journal-section team-section container" data-reveal aria-labelledby="team-title"><div className="journal-heading-row"><div><span className="section-kicker caption-3">03 / The people behind the practice</span><h2 className="heading-2" id="team-title">Meet your counsel.</h2></div><Link className="journal-text-link title-4" to="/advocates">Full advocate directory <ArrowUpRight size={20} /></Link></div><div className="journal-team-list">{loading ? <SkeletonList variant="rows" count={4} label="Loading the advocate team" /> : data.advocates.slice(0, 4).map((advocate, index) => <button key={advocate._id} type="button" onClick={() => onSelectAdvocate(advocate)} className="journal-team-person"><span className="caption-4">0{index + 1}</span><span><strong className="title-2">{advocate.name}</strong><small className="caption-2">{advocate.practiceAreas.slice(0, 2).join(' · ')}</small></span><ArrowUpRight size={20} /></button>)}</div>{!loading && !data.advocates.length && <p className="body-3">The advocate directory is unavailable. Contact the chambers for assistance.</p>}</section>
    <section className="faq-section" data-reveal aria-labelledby="faq-title"><div className="container faq-layout"><div><span className="section-kicker caption-3">04 / Before you get in touch</span><h2 className="heading-2" id="faq-title">A few useful answers.</h2><p className="body-3">Know what to expect from your first request.</p></div><div>{FAQS.map(([question, answer]) => <details className="faq-item" key={question}><summary className="title-3">{question}<span aria-hidden="true">+</span></summary><p className="body-3">{answer}</p></details>)}</div></div></section>
    <section className="journal-section container" id="chambers" data-reveal aria-labelledby="chambers-title"><div className="journal-heading-row"><div><span className="section-kicker caption-3">05 / Find the chambers</span><h2 className="heading-2" id="chambers-title">Rooted in Lucknow.</h2></div><a className="journal-text-link title-4" href="tel:+917052222205"><PhoneCall size={20} /> +91 70522 22205</a></div><div className="chamber-address-grid">{FIRM_CONTACT.offices.map((office, index) => <article key={office._id} className="journal-office"><span className="caption-4">Chamber / 0{index + 1}</span><h3 className="heading-6">{office.title}</h3><address className="body-3">{office.address}</address><p className="caption-2">{office.timings.replace(/-/g, 'to')}</p><a className="journal-text-link title-4" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.address)}`} target="_blank" rel="noopener noreferrer">View location <MapPin size={20} /></a></article>)}</div></section>
    <section className="journal-contact" id="contact" aria-labelledby="contact-title"><div className="container journal-contact-grid"><div><span className="section-kicker caption-3">The next step is a conversation</span><h2 className="heading-2" id="contact-title">Tell us where<br />you need clarity.</h2><p className="body-3">Leave a brief enquiry for the chambers. If you prefer to choose a time, request a consultation.</p><button type="button" className="journal-button button-md" onClick={() => onOpenBooking()}>Request a consultation <ArrowUpRight size={20} /></button><p className="caption-2">No payment is collected with your request.</p></div>{status.result ? <div role="status" className="journal-contact-success"><h3 className="heading-4">Your enquiry is saved.</h3><NotificationStatus notification={status.result.notification} /><p className="body-3">Thank you, {status.result.clientName}. Your reference is <strong>{status.result.inquiryId}</strong>.</p><button className="journal-text-link title-4" onClick={() => setStatus({
            sending: false,
            error: '',
            result: null
          })}>Send another enquiry <ArrowRight size={20} /></button></div> : <form className="journal-inquiry-form" onSubmit={submit} aria-busy={status.sending}>{status.error && <p className="journal-form-error body-6" role="alert">{status.error}</p>}<div className="journal-form-pair"><label className="title-4" htmlFor="home-inquiry-name">Your name<input id="home-inquiry-name" name="clientName" value={form.clientName} onChange={update} autoComplete="name" required maxLength={100} /></label><label className="title-4" htmlFor="home-inquiry-phone">Mobile number<input id="home-inquiry-phone" name="phone" type="tel" value={form.phone} onChange={update} autoComplete="tel" required maxLength={18} /></label></div><label className="title-4" htmlFor="home-inquiry-city">City / state<input id="home-inquiry-city" name="location" value={form.location} onChange={update} autoComplete="address-level2" maxLength={100} /></label><label className="title-4" htmlFor="home-inquiry-query">How can the chambers help?<textarea id="home-inquiry-query" name="informationNeeded" rows={4} value={form.informationNeeded} onChange={update} required maxLength={2000} /></label><p className="caption-2">Share a brief outline. Please keep sensitive information out of this form. Read the <Link to="/privacy">privacy notice</Link>.</p><button className="journal-button button-md" type="submit" disabled={status.sending}>{status.sending ? 'Saving your enquiry…' : 'Send an enquiry'} <ArrowUpRight size={20} /></button></form>}</div></section>
  </div>;
}
