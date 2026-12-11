import React, { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import useDialog from "../hooks/useDialog";
import "./Navbar.css";
import ThemeToggle from "./ThemeToggle";
const LINKS = [
  ["/", "Home"],
  ["/advocates", "Advocates"],
  ["/services", "Practice & fees"],
  ["/legal-hub", "Law library"],
  ["/track-case", "Track a case"],
  ["/lawyer-consultation", "For lawyers"],
];
export default function Navbar({ onOpenBooking }) {
  const [theme, setTheme] = useState("light");
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMenu = () => setMobileOpen(false);
  const dialogRef = useDialog(mobileOpen, closeMenu);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1101px)");
    const close = () => {
      if (media.matches) setMobileOpen(false);
    };
    media.addEventListener("change", close);
    return () => media.removeEventListener("change", close);
  }, []);
  const book = () => {
    closeMenu();
    onOpenBooking();
  };
  return (
    <header className="site-header">
      <nav className="main-nav" aria-label="Primary navigation">
        <Link
          to="/"
          className="brand-lockup"
          onClick={closeMenu}
          aria-label="DK Associated home"
        >
          <img
            className="brand-logo"
            src={theme === "dark" ? "/Logo_Dark.svg" : "/Logo.svg"}
            alt="DK Associated"
          />
        </Link>
        <ThemeToggle theme={theme} onThemeChange={setTheme} />
        <div className="nav-links" id="desktop-navigation">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/"}>
              {label}
            </NavLink>
          ))}
        </div>
        <button className="nav-consult" type="button" onClick={book}>
          Request a consultation <span aria-hidden="true">↗</span>
        </button>
        <button
          className={`mobile-toggle ${mobileOpen ? "is-open" : ""}`}
          type="button"
          aria-label={
            mobileOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <span className="menu-bars" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </nav>
      {mobileOpen && (
        <div
          className="mobile-panel"
          id="mobile-navigation"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          tabIndex={-1}
        >
          <div className="mobile-panel-top">
            <span className="brand-name">DK Associated</span>
            <button
              type="button"
              className="mobile-toggle is-open"
              onClick={closeMenu}
              aria-label="Close navigation menu"
            >
              <span className="menu-bars" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
          <nav aria-label="Mobile navigation" className="mobile-links">
            {LINKS.map(([to, label], index) => (
              <NavLink
                to={to}
                end={to === "/"}
                key={to}
                onClick={closeMenu}
                style={{
                  "--link-delay": `${Math.min(index * 60, 360)}ms`,
                }}
              >
                <span className="caption-4">0{index + 1}</span>
                {label}
                <span aria-hidden="true">↗</span>
              </NavLink>
            ))}
          </nav>
          <div className="mobile-panel-bottom">
            <button className="nav-consult" onClick={book}>
              Request a consultation ↗
            </button>
            <a href="tel:+917052222205">Chambers desk · +91 70522 22205</a>
          </div>
        </div>
      )}
    </header>
  );
}
