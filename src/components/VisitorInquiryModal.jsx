import React, { useState, useEffect } from 'react';
import {
  X,
  PhoneCall,
  User,
  MapPin,
  MessageSquare,
  CheckCircle2,
  ShieldCheck,
  Send,
  Globe2,
} from 'lucide-react';
import useDialog from '../hooks/useDialog';
import { submitVisitorInquiry } from '../services/lawFirmService';
import './Modals.css';
import NotificationStatus from './NotificationStatus';

const QUICK_TOPICS = [
  'Complaint / Follow-up',
  'Bail / Criminal Matter',
  'High Court Writ / Quashing',
  'Property / Revenue / Mutation',
  'Divorce / Family Dispute',
  'Cheque Bounce (Sec. 138)',
  'Pan-India Legal Advice',
];

export default function VisitorInquiryModal({ isOpen, onClose }) {
  const [form, setForm] = useState({
    clientName: '',
    phone: '',
    location: 'Lucknow / Pan-India',
    topic: '',
    informationNeeded: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setError('');
    }
  }, [isOpen]);

  const dialogRef = useDialog(isOpen, onClose);
  if (!isOpen) return null;

  const handleTopicClick = (topic) => {
    setForm((prev) => ({
      ...prev,
      topic,
      informationNeeded: prev.informationNeeded
        ? prev.informationNeeded
        : `I need legal guidance regarding ${topic}.`,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanedPhone = form.phone.replace(/[^\d+]/g, '');
    if (!form.clientName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!form.informationNeeded.trim()) {
      setError('Please tell us what information or legal help you are looking for.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await submitVisitorInquiry(form);
      setSubmitted(res.data);
      try {
        sessionStorage.setItem('dk_visitor_prompt_seen', '1');
        localStorage.setItem('dk_visitor_inquiry_done', '1');
      } catch {
        // Ignore storage errors
      }
    } catch (err) {
      setError(err.message || 'Could not submit your inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkip = () => {
    try {
      sessionStorage.setItem('dk_visitor_prompt_seen', '1');
    } catch {
      // Ignore storage errors
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleSkip}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Client Welcome & Legal Assistance Form"
        tabIndex={-1}
        className="modal-panel visitor-modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header visitor-modal-header">
          <div>
            <span className="modal-kicker">
              <Globe2 size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              DK Associated • All-India Legal Assistance Desk
            </span>
            <h2 className="modal-title">
              {submitted ? 'Thank You — Inquiry Received' : 'How Can Our Advocates Help You?'}
            </h2>
            {!submitted && (
              <p className="visitor-modal-sub">
                Share your name, mobile number, and the legal information you need. Our advocates
                assist clients across Lucknow and all over India.
              </p>
            )}
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={handleSkip}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="modal-step-content">
              {error && (
                <div className="form-error" role="alert">
                  {error}
                </div>
              )}

              <div className="grid-2" style={{ gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">
                    <User size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., Rajesh Kumar"
                    value={form.clientName}
                    onChange={(e) => setForm((p) => ({ ...p, clientName: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <PhoneCall size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="+91 98XXXXXXXX"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <MapPin size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
                  City / State Where You Need Help (All Over India)
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Lucknow, Delhi, Mumbai, Varanasi, Jaipur, Patna..."
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Quick Select Legal Topic</label>
                <div className="topic-chip-row">
                  {QUICK_TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`topic-chip ${form.topic === t ? 'active' : ''}`}
                      onClick={() => handleTopicClick(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <MessageSquare size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
                  What Information or Legal Help Do You Want? *
                </label>
                <textarea
                  rows={3}
                  className="form-control"
                  placeholder="Write your question, court/case details, or what guidance you want from our advocates..."
                  value={form.informationNeeded}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, informationNeeded: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="visitor-trust-row">
                <ShieldCheck size={15} />
                <span>
                  100% Confidential • Direct Chamber Desk: <strong>+91 70522 22205</strong> /{' '}
                  <strong>+91 88583 28256</strong>
                </span>
              </div>

              <div className="modal-footer-actions">
                <button type="button" className="btn btn-outline" onClick={handleSkip}>
                  Browse Website First
                </button>
                <button type="submit" className="btn btn-brass" disabled={submitting}>
                  <Send size={15} />
                  {submitting ? 'Sending...' : 'Request Legal Information'}
                </button>
              </div>
            </form>
          ) : (
            <div className="confirmation-box">
              <div className="confirm-icon">
                <CheckCircle2 size={42} />
              </div>
              <h3>We Have Received Your Request</h3>
              <p>
                Thank you, <strong>{submitted.clientName}</strong>. Our Chambers Counsel will call
                you on <strong>{submitted.phone}</strong> with the requested legal guidance.
              </p>

              <NotificationStatus notification={submitted.notification} />
              <div className="confirm-summary">
                <div>
                  <span>Inquiry Reference</span>
                  <strong className="mono">{submitted.inquiryId}</strong>
                </div>
                <div>
                  <span>Location / Jurisdiction</span>
                  <strong>{submitted.location}</strong>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <span>Information Requested</span>
                  <strong>{submitted.informationNeeded}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <a href="tel:+917052222205" className="btn btn-brass">
                  <PhoneCall size={15} /> Call +91 70522 22205
                </a>
                <button type="button" className="btn btn-primary" onClick={onClose}>
                  Continue to Website
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
