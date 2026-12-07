import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Scale } from './Icons';
import { FIRM_CONTACT } from '../data/mockDatabase';
import './Footer.css';
export default function Footer({
  onOpenBooking
}) {
  return <footer className="site-footer">
    <div className="container">
      <div className="footer-signoff"><div><span className="footer-eyebrow">DK ASSOCIATED / LUCKNOW</span><h2>Good counsel.<br />A clear next step.</h2></div><button type="button" onClick={() => onOpenBooking()} className="footer-consult">Speak with the chambers <ArrowUpRight size={23} /></button></div>
      <div className="footer-grid">
        <div className="footer-identity"><Link to="/" className="footer-brand"><Scale size={26} /><span>DK ASSOCIATED<small>ADVOCATES & SOLICITORS</small></span></Link><p>A legal practice rooted in Lucknow.<br />A place for counsel, conversation,<br />and the bar community.</p><a className="footer-email" href={`mailto:${FIRM_CONTACT.email}`}>{FIRM_CONTACT.email} <ArrowUpRight size={15} /></a></div>
        <nav className="footer-explore" aria-label="Footer navigation"><span className="footer-eyebrow">EXPLORE THE PRACTICE</span><ul><li><Link to="/advocates">Meet the advocates</Link></li><li><Link to="/services">Practice & fees</Link></li><li><Link to="/lawyer-consultation">For fellow lawyers</Link></li><li><Link to="/legal-hub">Questions & law library</Link></li><li><Link to="/track-case">Case inquiries & complaints</Link></li><li><Link to="/#election-desk">Bar community & election desk</Link></li></ul></nav>
        <div className="footer-chambers"><span className="footer-eyebrow">FIND THE CHAMBERS</span>{FIRM_CONTACT.offices.map(office => <address key={office._id}><strong>{office.title}</strong><span>{office.address}</span></address>)}<a className="footer-phone" href="tel:+917052222205">+91 70522 22205 <ArrowUpRight size={16} /></a><a className="footer-secondary" href="tel:+918858328256">Chambers desk: +91 88583 28256</a></div>
      </div>
      <p className="footer-disclaimer">This website provides chambers information and accepts visitor initiated requests. An inquiry or booking request does not establish an advocate client relationship; engagement is subject to conflict checks and confirmation by the chambers.</p>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} DK Associated</span><span className="footer-legal-links"><Link to="/privacy">Privacy notice</Link><Link to="/terms">Website terms</Link></span><a href="#main-content">Back to top ↑</a></div>
    </div>
  </footer>;
}
