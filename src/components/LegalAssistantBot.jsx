import LazyImage from './LazyImage';
import React, { useEffect, useRef, useState } from 'react';
import {
  Scale,
  X,
  Send,
  PhoneCall,
  CalendarCheck,
  Sparkles,
  RotateCcw,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';
import { sendAssistantMessage, submitVisitorInquiry } from '../services/lawFirmService';
import './LegalAssistantBot.css';

const INITIAL_BOT_MESSAGE = {
  id: 'welcome-1',
  role: 'assistant',
  text:
    'Namaste! I am the **DK Associated AI Legal Assistant**.\n' +
    'Ask me anything about **Bail & Criminal Defence**, **High Court Lucknow Writs**, **Collectorate Property / Mutation**, **Divorce & Family Law**, **Sec. 138 Cheque Bounce**, or **All-India Legal Help**.',
  suggestions: [
    'Urgent Bail / FIR Quashing',
    'Cheque Bounce (Sec. 138)',
    'Property / Revenue Mutation',
    'Mutual Divorce / Family',
    'Chamber Address & Phones',
  ],
  recommendedAdvocates: [],
};

function renderFormattedText(text) {
  const lines = String(text || '').split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <div key={lineIdx} className={line.trim() === '' ? 'bot-spacer' : 'bot-line'}>
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={pIdx}>{part.slice(2, -2)}</strong>;
          }
          return <React.Fragment key={pIdx}>{part}</React.Fragment>;
        })}
      </div>
    );
  });
}

export default function LegalAssistantBot({ onBookAdvocate }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_BOT_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [engineTag, setEngineTag] = useState('dk-legal-engine');

  const [showLeadBar, setShowLeadBar] = useState(false);
  const [leadSaved, setLeadSaved] = useState(false);
  const [lead, setLead] = useState({ clientName: '', phone: '' });
  const [leadError, setLeadError] = useState('');

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const t = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(t);
    }
  }, [isOpen, messages, loading]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const handleSend = async (customText) => {
    const text = (customText ?? input).trim();
    if (!text || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!customText) setInput('');
    setLoading(true);

    try {
      const history = nextMessages.slice(-8).map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const res = await sendAssistantMessage({
        message: text,
        history,
        userMeta: leadSaved ? lead : null,
      });

      const data = res?.data || {};
      if (data.engine) setEngineTag(data.engine);

      const botMsg = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        text: data.reply || 'Please call +91 70522 22205 for immediate counsel assistance.',
        recommendedAdvocates: data.recommendedAdvocates || [],
        suggestions: data.suggestions || [],
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-fallback-${Date.now()}`,
          role: 'assistant',
          text:
            'Our chambers helpline is available directly at **+91 70522 22205** (Adv. Deepak Kumar Singh) or **+91 88583 28256**.',
          recommendedAdvocates: [],
          suggestions: ['Chamber Address & Phones'],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleLeadSave = async (e) => {
    e.preventDefault();
    const cleaned = lead.phone.replace(/[^\d+]/g, '');
    if (!lead.clientName.trim() || cleaned.length < 10) {
      setLeadError('Enter name and 10-digit mobile.');
      return;
    }
    setLeadError('');
    await submitVisitorInquiry({
      clientName: lead.clientName,
      phone: lead.phone,
      location: 'AI Bot Chat',
      topic: 'AI Legal Assistant Chat',
      informationNeeded: messages
        .filter((m) => m.role === 'user')
        .map((m) => m.text)
        .join(' | ') || 'Requested counsel callback via DK AI Bot.',
    });
    setLeadSaved(true);
    setShowLeadBar(false);
  };

  const handleReset = () => {
    setMessages([INITIAL_BOT_MESSAGE]);
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          className="dk-bot-launcher"
          onClick={() => setIsOpen(true)}
          aria-label="Open DK Associated AI Legal Assistant"
        >
          <span className="dk-bot-dot" aria-hidden="true" />
          <Sparkles size={17} />
          <span>DK Legal AI Bot</span>
        </button>
      )}

      {isOpen && (
        <aside
          className="dk-bot-window"
          role="dialog"
          aria-label="DK Associated AI Legal Assistant"
        >
          <div className="dk-bot-header">
            <div className="dk-bot-title-wrap">
              <div className="dk-bot-logo">
                <Scale size={18} />
              </div>
              <div>
                <div className="dk-bot-title">
                  DK Associated AI
                  <span className="dk-bot-status">
                    {engineTag.includes('live') ? 'Live AI' : '24×7 Online'}
                  </span>
                </div>
                <div className="dk-bot-subtitle">
                  Lucknow Chambers &amp; All-India Legal Guide
                </div>
              </div>
            </div>

            <div className="dk-bot-header-actions">
              <a
                href="tel:+917052222205"
                className="dk-bot-icon-btn"
                title="Call +91 70522 22205"
                aria-label="Call Deepak Singh"
              >
                <PhoneCall size={15} />
              </a>
              <button
                type="button"
                className="dk-bot-icon-btn"
                onClick={handleReset}
                title="Reset chat"
                aria-label="Reset chat"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                className="dk-bot-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Close assistant"
                aria-label="Close assistant"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {!leadSaved && (
            <div className="dk-bot-lead-strip">
              {!showLeadBar ? (
                <div className="dk-bot-lead-prompt">
                  <span>Want an advocate to call you back?</span>
                  <button
                    type="button"
                    className="dk-bot-lead-toggle"
                    onClick={() => setShowLeadBar(true)}
                  >
                    <UserCheck size={13} /> Share Name &amp; Mobile
                  </button>
                </div>
              ) : (
                <form onSubmit={handleLeadSave} className="dk-bot-lead-form">
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={lead.clientName}
                    onChange={(e) => setLead((p) => ({ ...p, clientName: e.target.value }))}
                  />
                  <input
                    type="tel"
                    placeholder="Mobile Number"
                    value={lead.phone}
                    onChange={(e) => setLead((p) => ({ ...p, phone: e.target.value }))}
                  />
                  <button type="submit" className="btn btn-brass btn-sm">
                    Save
                  </button>
                  {leadError && <div className="dk-bot-lead-err">{leadError}</div>}
                </form>
              )}
            </div>
          )}

          {leadSaved && (
            <div className="dk-bot-lead-saved">
              <ShieldCheck size={14} /> Callback saved for <strong>{lead.clientName}</strong> ({lead.phone})
            </div>
          )}

          <div className="dk-bot-messages">
            {messages.map((msg, idx) => {
              const isLatestBot = msg.role === 'assistant' && idx === messages.length - 1;
              return (
                <div key={msg.id} className={`dk-msg-row ${msg.role}`}>
                  <div className={`dk-msg-bubble ${msg.role}`}>
                    {renderFormattedText(msg.text)}

                    {msg.recommendedAdvocates?.length > 0 && (
                      <div className="dk-bot-adv-list">
                        <div className="dk-bot-adv-heading">Recommended DK Associated Counsel</div>
                        {msg.recommendedAdvocates.map((adv) => (
                          <div key={adv._id} className="dk-bot-adv-card">
                            {adv.photo ? (
                              <LazyImage src={adv.photo} alt={adv.name} className="dk-bot-adv-img" />
                            ) : (
                              <div className="dk-bot-adv-init">{adv.initials}</div>
                            )}
                            <div className="dk-bot-adv-info">
                              <strong>{adv.name}</strong>
                              <span>{adv.designation}</span>
                            </div>
                            <button
                              type="button"
                              className="dk-bot-book-btn"
                              onClick={() => {
                                setIsOpen(false);
                                onBookAdvocate(adv);
                              }}
                            >
                              <CalendarCheck size={13} /> Book
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {isLatestBot && msg.suggestions?.length > 0 && !loading && (
                    <div className="dk-bot-chips">
                      {msg.suggestions.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          className="dk-bot-chip"
                          onClick={() => handleSend(chip)}
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="dk-msg-row assistant">
                <div className="dk-msg-bubble assistant dk-typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            className="dk-bot-composer"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              ref={inputRef}
              type="text"
              className="dk-bot-input"
              placeholder="Ask about bail, High Court writ, property, divorce..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button
              type="submit"
              className="dk-bot-send"
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </form>

          <div className="dk-bot-disclaimer">
            Informational legal guidance • Call{' '}
            <a href="tel:+917052222205">+91 70522 22205</a> for urgent filings
          </div>
        </aside>
      )}
    </>
  );
}
