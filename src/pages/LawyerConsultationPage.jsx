import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LAWYER_SERVICES, formatINR } from '../../shared/consultationPricing';
import { request } from '../services/apiClient';
import NotificationStatus from '../components/NotificationStatus';
import './LawyerConsultationPage.css';
const initialForm = {
  serviceId: 'advice',
  clientName: '',
  email: '',
  phone: '',
  barCouncil: '',
  enrollmentNumber: '',
  practiceArea: '',
  court: '',
  city: '',
  mode: 'Phone Call',
  date: '',
  timeSlot: '10:30 AM',
  brief: '',
  consent: false
};
export default function LawyerConsultationPage() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const service = LAWYER_SERVICES.find(item => item.id === form.serviceId);
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata'
  }).format(new Date());
  const update = event => setForm(previous => ({
    ...previous,
    [event.target.name]: event.target.type === 'checkbox' ? event.target.checked : event.target.value
  }));
  const field = (name, title, type = 'text', required = true) => <label className="peer-field" key={name}>
    <span>{title}{required && ' *'}</span>
    <input name={name} type={type} value={form[name]} onChange={update} required={required} maxLength={200} autoComplete={{
      clientName: 'name',
      phone: 'tel',
      email: 'email'
    }[name] || 'off'} {...type === 'date' ? {
      min: today
    } : {}} />
  </label>;
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!/^\d{10,15}$/.test(form.phone.replace(/[\s()+-]/g, ''))) {
      setError('Enter a valid mobile number (10–15 digits).');
      return;
    }
    if (form.brief.trim().length < 20) {
      setError('Describe your matter in at least 20 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const response = await request('/lawyer-consultations', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setResult(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }
  return <div className="peer-page">
    <header className="peer-heading container">
      <span className="eyebrow">Counsel to counsel / DK Associated</span>
      <h1>A second perspective.<br /><em>A clearer way forward.</em></h1>
      <p>A dedicated consultation desk for practising advocates. Discuss a legal question, work through a case strategy, or request a document review.</p>
      <Link to="/book-consultation">Looking for advice as a client? Book here →</Link>
    </header>
    <section className="peer-layout container" aria-label="Lawyer consultation request">
      <aside className="peer-fees">
        <span className="eyebrow">01 / Choose your consultation</span>
        <h2>Time for your matter.</h2>
        <p id="peer-fee-note">Provisional rates, subject to chambers confirmation. No payment is collected on this website.</p>
        <fieldset disabled={submitting || Boolean(result)} aria-describedby="peer-fee-note">
          <legend className="sr-only">Consultation services</legend>
          {LAWYER_SERVICES.map(item => <label className={`peer-rate ${form.serviceId === item.id ? 'is-selected' : ''}`} key={item.id}>
            <span className="peer-rate-title"><input type="radio" name="serviceId" value={item.id} checked={form.serviceId === item.id} onChange={update} />{item.title}<strong>{formatINR(item.fee)}</strong></span>
            <span>{item.duration}</span><p>{item.description}</p>
          </label>)}
        </fieldset>
        <p className="peer-desk">Requests go to Adv. Deepak Kumar Singh’s chambers desk. Final scope, availability and any applicable taxes or additional work will be agreed before engagement.</p>
      </aside>
      <div className="peer-details">
        {result ? <div className="peer-result" tabIndex={-1} ref={node => node?.focus()}>
          <span className="eyebrow">Request received</span><h2>Thank you, counsel.</h2>
          <p>Your preferred appointment is awaiting chambers review.</p>
          <dl><dt>Reference</dt><dd>{result.referenceId}</dd><dt>Consultation</dt><dd>{result.serviceTitle} · {result.duration}</dd><dt>Provisional fee</dt><dd>{formatINR(result.fee)} · Payment not collected</dd><dt>Preference (IST)</dt><dd>{result.date} · {result.timeSlot} · {result.mode}</dd></dl>
          <NotificationStatus notification={result.notification} />
          <button className="btn btn-primary" onClick={() => {
            setResult(null);
            setForm(initialForm);
          }}>Submit another request</button>
        </div> : <form onSubmit={submit} aria-busy={submitting}>
          <span className="eyebrow">02 / Tell us about your matter</span>
          <h2>Brief the chambers.</h2>
          <p>Fields marked * are required. Please omit confidential client identifiers until the conflict check is complete.</p>
          {error && <p role="alert" className="form-error">{error}</p>}
          <fieldset disabled={submitting} className="peer-inputs">
            <legend className="sr-only">Advocate details and consultation preference</legend>
            {field('clientName', 'Full name')}{field('email', 'Email address', 'email')}
            {field('phone', 'Mobile number', 'tel')}{field('city', 'City')}
            {field('barCouncil', 'State Bar Council')}{field('enrollmentNumber', 'Bar enrollment number')}
            {field('practiceArea', 'Practice area')}{field('court', 'Court / jurisdiction', 'text', false)}
            <label className="peer-field"><span>Consultation mode *</span><select name="mode" value={form.mode} onChange={update}>{['Phone Call', 'Video Call', 'Chamber Visit'].map(mode => <option key={mode}>{mode}</option>)}</select></label>
            {field('date', 'Preferred date', 'date')}
            <label className="peer-field"><span>Preferred time (IST) *</span><select name="timeSlot" value={form.timeSlot} onChange={update}>{['10:30 AM', '12:00 PM', '02:30 PM', '04:30 PM', '06:00 PM'].map(time => <option key={time}>{time}</option>)}</select></label>
            <label className="peer-field peer-full"><span>Matter summary / advice requested *</span><textarea name="brief" rows={5} minLength={20} maxLength={5000} value={form.brief} onChange={update} required /></label>
            <label className="peer-consent peer-full"><input type="checkbox" name="consent" checked={form.consent} onChange={update} required /><span>I agree to send these details to the chambers desk and understand that the fee is provisional and the appointment requires confirmation.</span></label>
          </fieldset>
          <div className="peer-submit"><div><span>Provisional consultation charge</span><strong>{formatINR(service.fee)}</strong></div><button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Submitting request…' : 'Request consultation →'}</button></div>
        </form>}
      </div>
    </section>
  </div>;
}
