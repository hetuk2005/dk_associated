import React, { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ConsultationModal from './components/ConsultationModal';
import AdvocateModal from './components/AdvocateModal';
import VisitorInquiryModal from './components/VisitorInquiryModal';
import LegalAssistantBot from './components/LegalAssistantBot';
import { SiteLoader, PageLoader, PageLoadBoundary } from './components/LoadingUI';
import './pages/HomePage.css';
const HomePage = lazy(() => import('./pages/HomePage'));
const AdvocatesPage = lazy(() => import('./pages/AdvocatesPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const LegalHubPage = lazy(() => import('./pages/LegalHubPage'));
const TrackCasePage = lazy(() => import('./pages/TrackCasePage'));
const BookConsultationPage = lazy(() => import('./pages/BookConsultationPage'));
const LawyerConsultationPage = lazy(() => import('./pages/LawyerConsultationPage'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  React.useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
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
      <SiteLoader />
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Navbar onOpenBooking={openBooking} />
        <main id="main-content" tabIndex={-1} style={{ flex: 1 }}>
          <PageLoadBoundary><Suspense fallback={<PageLoader />}><Routes>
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
            <Route path="/lawyer-consultation" element={<LawyerConsultationPage />} />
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
          </Routes></Suspense></PageLoadBoundary>
        </main>
        <Footer onOpenBooking={openBooking} />

        <LegalAssistantBot onBookAdvocate={(adv) => openBooking({ advocate: adv })} />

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
