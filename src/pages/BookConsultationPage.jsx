import React from 'react';
import { PhoneCall, MapPin, ShieldCheck, Globe2 } from 'lucide-react';
import ConsultationForm from '../components/ConsultationForm';
import { FIRM_CONTACT } from '../data/mockDatabase';
import './Pages.css';

export default function BookConsultationPage() {
  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <span className="eyebrow" style={{ color: 'var(--color-brass-500)' }}>
            High Court Lucknow • All-India Video &amp; Chamber Desk
          </span>
          <h1>Book Legal Consultation</h1>
          <p>
            Schedule an in-chamber visit at High Court Lucknow (F-325), Collectorate Compound, or
            Civil Court, or connect via Phone / Video Call from anywhere in India.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="consult-page-grid">
            <div className="card consult-page-card">
              <ConsultationForm isStandalone />
            </div>

            <aside className="consult-page-aside">
              <div className="card" style={{ padding: 22 }}>
                <span className="eyebrow">Direct Advocate Helpline</span>
                <h3 style={{ margin: '0 0 12px', fontSize: '1.35rem' }}>
                  Need Urgent Bail or Immediate Advice?
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <a href="tel:+917052222205" className="btn btn-brass" style={{ width: '100%' }}>
                    <PhoneCall size={16} /> +91 70522 22205 (Deepak Singh)
                  </a>
                  <a href="tel:+918858328256" className="btn btn-primary" style={{ width: '100%' }}>
                    <PhoneCall size={16} /> +91 88583 28256 (Chambers Desk)
                  </a>
                </div>
              </div>

              <div className="card" style={{ padding: 22 }}>
                <span className="eyebrow">Lucknow Chambers</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {FIRM_CONTACT.offices.map((o) => (
                    <div key={o._id} style={{ display: 'flex', gap: 9, alignItems: 'flex-start' }}>
                      <MapPin size={16} color="var(--color-brass-600)" style={{ flexShrink: 0, marginTop: 3 }} />
                      <div>
                        <strong style={{ fontSize: '0.88rem', display: 'block' }}>{o.title}</strong>
                        <span style={{ fontSize: '0.82rem', color: 'var(--color-slate-600)' }}>
                          {o.address}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ padding: 20, background: 'var(--color-brass-50)' }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10 }}>
                  <Globe2 size={18} color="var(--color-brass-700)" style={{ flexShrink: 0 }} />
                  <div style={{ fontSize: '0.85rem' }}>
                    <strong>All-India Representation</strong> — Clients across India can consult
                    remotely and track milestones online.
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <ShieldCheck size={18} color="var(--color-emerald-700)" style={{ flexShrink: 0 }} />
                  <div style={{ fontSize: '0.85rem' }}>
                    <strong>100% Privileged &amp; Confidential</strong> communication.
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
