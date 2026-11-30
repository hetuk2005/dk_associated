import React, { useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { MessageSquarePlus } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ConsultationModal from './components/ConsultationModal';
import AdvocateModal from './components/AdvocateModal';
import VisitorInquiryModal from './components/VisitorInquiryModal';
import HomePage from './pages/HomePage';
import AdvocatesPage from './pages/AdvocatesPage';
import ServicesPage from './pages/ServicesPage';
import LegalHubPage from './pages/LegalHubPage';
import TrackCasePage from './pages/TrackCasePage';
import BookConsultationPage from './pages/BookConsultationPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const [bookingModal, setBookingModal] = useState({ open: false, prefill: {} });
  const [selectedAdvocate, setSelectedAdvocate] = useState(null);
  const [visitorModalOpen, setVisitorModalOpen] = useState(false);

  // Prompt every new visitor with Name, Mobile & Legal Information request on arrival
  useEffect(() => {
    try {
      const seen = sessionStorage.getItem('dk_visitor_prompt_seen');
      if (!seen) {
        const timer = setTimeout(() => {
          setVisitorModalOpen(true);
        }, 650);
        return () => clearTimeout(timer);
      }
    } catch {
      setVisitorModalOpen(true);
    }
  }, []);

  const openBooking = (prefill = {}) => {
    setBookingModal({ open: true, prefill });
  };

  const closeBooking = () => {
    setBookingModal({ open: false, prefill: {} });
  };

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Navbar onOpenBooking={openBooking} />
        <main id="main-content" tabIndex={-1} style={{ flex: 1 }}>
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  onOpenBooking={openBooking}
                  onSelectAdvocate={setSelectedAdvocate}
                  onOpenVisitorInquiry={() => setVisitorModalOpen(true)}
                />
              }
            />
            <Route
              path="/advocates"
              element={
                <AdvocatesPage
                  onOpenBooking={openBooking}
                  onSelectAdvocate={setSelectedAdvocate}
                />
              }
            />
            <Route
              path="/services"
              element={<ServicesPage onOpenBooking={openBooking} />}
            />
            <Route
              path="/legal-hub"
              element={<LegalHubPage onOpenBooking={openBooking} />}
            />
            <Route path="/track-case" element={<TrackCasePage />} />
            <Route path="/book-consultation" element={<BookConsultationPage />} />
            <Route
              path="*"
              element={
                <section className="section container">
                  <span className="eyebrow">404 · Page not found</span>
                  <h1>The page you requested could not be found.</h1>
                  <p>Explore our legal services or return to the home page.</p>
                  <Link className="btn btn-primary" to="/">Return home</Link>
                </section>
              }
            />
          </Routes>
        </main>
        <Footer onOpenBooking={openBooking} />

        <button
          type="button"
          className="floating-inquiry-btn"
          onClick={() => setVisitorModalOpen(true)}
          aria-label="Request Legal Information"
        >
          <MessageSquarePlus size={17} />
          <span>Need Legal Help?</span>
        </button>

        <VisitorInquiryModal
          isOpen={visitorModalOpen}
          onClose={() => setVisitorModalOpen(false)}
        />

        <ConsultationModal
          isOpen={bookingModal.open}
          onClose={closeBooking}
          prefill={bookingModal.prefill}
        />

        <AdvocateModal
          advocate={selectedAdvocate}
          onClose={() => setSelectedAdvocate(null)}
          onBook={(adv) => openBooking({ advocate: adv })}
        />
      </div>
    </BrowserRouter>
  );
}
