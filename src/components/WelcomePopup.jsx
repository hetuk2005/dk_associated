import React, { useState } from "react";
import useDialog from "../hooks/useDialog";
import "./WelcomePopup.css";

const WHATSAPP_URL = `https://wa.me/917052222205?text=${encodeURIComponent("Hello Adv. Deepak Kumar Singh, I visited the DK Associated website and would like to enquire about a consultation.")}`;

export default function WelcomePopup() {
  const [open, setOpen] = useState(true);
  const [imageFailed, setImageFailed] = useState(false);
  const close = () => setOpen(false);
  const dialogRef = useDialog(open, close);
  if (!open) return null;
  return (
    <div
      className="welcome-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section
        className="welcome-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Contact DK Associated on WhatsApp"
        ref={dialogRef}
        tabIndex={-1}
      >
        <button
          type="button"
          className="welcome-close"
          onClick={close}
          aria-label="Close welcome popup"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 25 25"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6L18 18M18 6L6 18" />
          </svg>
        </button>
        <a
          className="welcome-image-link"
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Message Adv. Deepak Kumar Singh on WhatsApp at +91 70522 22205 (opens in a new tab)"
        >
          {!imageFailed && (
            <img
              src="/images/Pop_Up.png"
              alt="DK Associated announcement. Select to enquire on WhatsApp."
              onError={() => setImageFailed(true)}
            />
          )}
        </a>
      </section>
    </div>
  );
}
