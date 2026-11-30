import React from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowUpRight } from 'lucide-react';
import useDialog from '../hooks/useDialog';
import ConsultationForm from './ConsultationForm';
import './Modals.css';

export default function ConsultationModal({ isOpen, onClose, prefill = {} }) {
  const dialogRef = useDialog(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Book Legal Consultation"
        tabIndex={-1}
        className="modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header modal-header-sticky">
          <div>
            <span className="modal-kicker">Privileged &amp; Confidential Consultation</span>
            <h2 className="modal-title">Book Legal Consultation</h2>
            <Link
              to="/book-consultation"
              onClick={onClose}
              className="modal-fullpage-link"
            >
              Open Full Booking Page <ArrowUpRight size={13} />
            </Link>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <ConsultationForm prefill={prefill} onCancel={onClose} onDone={onClose} />
        </div>
      </div>
    </div>
  );
}
