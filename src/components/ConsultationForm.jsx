import React, { useState, useEffect } from 'react';
import {
  Video,
  Phone,
  Building,
  CheckCircle2,
  ShieldCheck,
  Calendar,
  Clock,
  PhoneCall,
} from 'lucide-react';
import { bookConsultation } from '../services/lawFirmService';
import './Modals.css';
import { Link } from 'react-router-dom';
import NotificationStatus from './NotificationStatus';
import { formatINR } from '../../shared/consultationPricing';

const MODES = [
  { id: 'Chamber Visit', label: 'In-Chamber Visit', icon: Building, sub: 'High Court F-325 / Civil Court' },
  { id: 'Phone Call', label: 'Direct Phone Call', icon: Phone, sub: '+91 70522 22205 / 88583 28256' },
  { id: 'Video Call', label: 'Video Tele-Consult', icon: Video, sub: 'Encrypted HD Chamber Link' },
];

const PRACTICE_OPTIONS = [
  'Criminal Defence & Bail',
  'Property, Revenue & RERA',
  'Family & Matrimonial Law',
  'Cheque Bounce & Recovery',
  'High Court Writs & Consumer',
  'Corporate & Commercial Counsel',
  'Service, Labour & Employment',
  'Intellectual Property & Documentation',
];

const TIME_SLOTS = ['10:30 AM', '12:00 PM', '02:30 PM', '04:30 PM', '06:00 PM'];

const EMPTY_PREFILL = {};

export default function ConsultationForm({ prefill = EMPTY_PREFILL, onCancel, onDone, isStandalone = false }) {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const [form, setForm] = useState({
    mode: prefill.mode || 'Chamber Visit',
    practiceArea:
      prefill.practiceArea ||
      prefill.advocate?.practiceAreas?.[0] ||
      prefill.pkg?.category ||
      PRACTICE_OPTIONS[0],
    advocateName: prefill.advocate?.name || 'Auto-Assign Specialist Partner',
    advocateId: prefill.advocate?._id || '',
    packageTitle: prefill.pkg?.title || '',
    date: new Date(Date.now() + 86400000).toLocaleDateString('en-CA'),
    timeSlot: prefill.advocate?.slots?.[0] || TIME_SLOTS[0],
    city: prefill.advocate?.city || 'Lucknow (High Court F-325)',
    language: 'Hindi',
    clientName: '',
    phone: '',
    email: '',
    brief: '',
    confidential: true,
  });

  useEffect(() => {
    setStep(1);
    setError('');
    setConfirmation(null);
    setForm((prev) => ({
      ...prev,
      mode: prefill.mode || prev.mode,
      practiceArea:
        prefill.practiceArea ||
        prefill.advocate?.practiceAreas?.[0] ||
        prefill.pkg?.category ||
        prev.practiceArea,
      advocateName: prefill.advocate?.name || 'Auto-Assign Specialist Partner',
      advocateId: prefill.advocate?._id || '',
      packageTitle: prefill.pkg?.title || '',
      city: prefill.advocate?.city || prev.city,
      timeSlot: prefill.advocate?.slots?.[0] || prev.timeSlot,
    }));
  }, [prefill]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const continueToDetails = () => {
    const today = new Date().toLocaleDateString('en-CA');
    if (!form.date || form.date < today || !form.timeSlot) {
      setError('Please choose today or a future date and a time slot.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanedPhone = form.phone.replace(/[^\d+]/g, '');
    if (!form.clientName.trim() || cleanedPhone.length < 10) {
      setError('Please enter your full name and a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await bookConsultation(form);
      setConfirmation(res.data);
      setStep(3);
    } catch (err) {
      setError(err.message || 'Unable to book consultation right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const slots = prefill.advocate?.slots?.length ? prefill.advocate.slots : TIME_SLOTS;

  return (
    <div className="consult-form-wrap">
      {step !== 3 && <div className="prefill-banner">
        <strong>Consultation charge: {formatINR(prefill.pkg?.price ?? prefill.advocate?.consultationFee ?? 1500)}</strong>
        <p>Subject to chambers confirmation. No payment is collected online.</p>
        <Link to="/lawyer-consultation" onClick={onCancel}>Practising advocate? Request a lawyer-to-lawyer consultation →</Link>
      </div>}
      {step !== 3 && (
        <div className="stepper">
          <div className={`stepper-item ${step >= 1 ? 'active' : ''}`}>
            <span>1</span> Mode &amp; Schedule
          </div>
          <div className="stepper-line" />
          <div className={`stepper-item ${step >= 2 ? 'active' : ''}`}>
            <span>2</span> Client Details
          </div>
        </div>
      )}

      {prefill.pkg && step !== 3 && (
        <div className="prefill-banner">
          <strong>Selected Package:</strong> {prefill.pkg.title} (₹
          {prefill.pkg.price.toLocaleString('en-IN')})
        </div>
      )}

      {prefill.advocate && step !== 3 && (
        <div className="prefill-banner">
          <strong>Counsel:</strong> {prefill.advocate.name} • {prefill.advocate.city} (₹
          {prefill.advocate.consultationFee.toLocaleString('en-IN')}/session)
        </div>
      )}

      {step === 1 && (
        <div className="modal-step-content">
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Select Consultation Mode</label>
            <div className="mode-grid">
              {MODES.map((m) => {
                const Icon = m.icon;
                const active = form.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    className={`mode-card ${active ? 'active' : ''}`}
                    onClick={() => updateField('mode', m.id)}
                  >
                    <Icon size={18} className="mode-icon" />
                    <div className="mode-text">
                      <div className="mode-label">{m.label}</div>
                      <div className="mode-sub">{m.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="consult-two-col">
            <div className="form-group">
              <label className="form-label">Practice Area</label>
              <select
                className="form-control"
                value={form.practiceArea}
                onChange={(e) => updateField('practiceArea', e.target.value)}
              >
                {PRACTICE_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Chamber / Jurisdiction</label>
              <select
                className="form-control"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
              >
                {[
                  'Lucknow (High Court F-325)',
                  'Lucknow (Collectorate)',
                  'Lucknow (Civil Court)',
                  'Pan-India Online',
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="consult-two-col">
            <div className="form-group">
              <label className="form-label">
                <Calendar size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                Preferred Date
              </label>
              <input
                type="date"
                className="form-control"
                value={form.date}
                min={new Date().toLocaleDateString('en-CA')}
                onChange={(e) => updateField('date', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Language</label>
              <select
                className="form-control"
                value={form.language}
                onChange={(e) => updateField('language', e.target.value)}
              >
                {['Hindi', 'English', 'Gujarati', 'Marathi', 'Tamil', 'Punjabi'].map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              <Clock size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Select Time Slot (IST)
            </label>
            <div className="slot-row">
              {slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`slot-pill ${form.timeSlot === slot ? 'active' : ''}`}
                  onClick={() => updateField('timeSlot', slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-footer-actions">
            {!isStandalone && (
              <button type="button" className="btn btn-outline" onClick={onCancel}>
                Cancel
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={continueToDetails}>
              Continue to Client Details
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <form onSubmit={handleSubmit} className="modal-step-content">
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div className="consult-two-col">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g., Siddharth Mehta"
                value={form.clientName}
                onChange={(e) => updateField('clientName', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Number *</label>
              <input
                type="tel"
                className="form-control"
                placeholder="+91 98XXXXXXXX"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address (Optional, for follow-up)</label>
            <input
              type="email"
              className="form-control"
              placeholder="name@example.com"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">What Legal Information / Help Do You Need?</label>
            <textarea
              rows={3}
              className="form-control"
              placeholder="Briefly describe your legal issue, court stage, city, or urgency..."
              value={form.brief}
              onChange={(e) => updateField('brief', e.target.value)}
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.confidential}
              onChange={(e) => updateField('confidential', e.target.checked)}
            />
            <span>
              <ShieldCheck size={15} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
              Protect my details under Advocate-Client Privilege
            </span>
          </label>

          <div className="modal-footer-actions">
            <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>
              Back
            </button>
            <button type="submit" className="btn btn-brass" disabled={submitting}>
              {submitting ? 'Submitting request…' : 'Request Consultation'}
            </button>
          </div>
        </form>
      )}

      {step === 3 && confirmation && (
        <div className="confirmation-box">
          <div className="confirm-icon">
            <CheckCircle2 size={42} />
          </div>
          <h3>Your Consultation Request is Received</h3>
          <p>
            Your preferred appointment is awaiting chambers confirmation. Need immediate assistance? Call{' '}
            <a href="tel:+917052222205" style={{ fontWeight: 700, color: 'var(--color-brass-700)' }}>
              +91 70522 22205
            </a>.
          </p>

          <NotificationStatus notification={confirmation.notification} />
          <div className="confirm-summary">
            <div>
              <span>Reference ID</span>
              <strong className="mono">{confirmation.referenceId}</strong>
            </div>
            <div>
              <span>Charge (payment not collected)</span><strong>{formatINR(confirmation.fee)}</strong>
            </div>
            <div>
              <span>Consultation Mode</span>
              <strong>{confirmation.mode}</strong>
            </div>
            <div>
              <span>Assigned Counsel</span>
              <strong>{confirmation.advocateName}</strong>
            </div>
            <div>
              <span>Date &amp; Time</span>
              <strong>
                {confirmation.date} at {confirmation.timeSlot} IST
              </strong>
            </div>
            <div>
              <span>Practice Area</span>
              <strong>{confirmation.practiceArea}</strong>
            </div>
            <div>
              <span>Jurisdiction</span>
              <strong>{confirmation.city}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <a href="tel:+917052222205" className="btn btn-brass">
              <PhoneCall size={15} /> Call +91 70522 22205
            </a>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (onDone) onDone();
                else setStep(1);
              }}
            >
              {isStandalone ? 'Book Another Slot' : 'Done'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
