import LazyImage from "./LazyImage";
import React from "react";
import { ArrowUpRight, MessageCircle, Scale } from "./Icons";
import "./ElectionSpotlight.css";
export default function ElectionSpotlight({ onContact }) {
  return (
    <section
      className="election-spotlight"
      id="election-desk"
      aria-labelledby="election-title"
    >
      <div className="election-ribbon">
        <span>THE BAR. THE PEOPLE. THE WAY FORWARD.</span>
        <span>Election season / Community desk</span>
      </div>
      <div className="container election-layout">
        <div className="election-copy">
          <span className="election-eyebrow">
            <Scale size={17} /> A conversation for our fraternity
          </span>
          <h2 id="election-title">
            Your voice.
            <br />
            <em>Our fraternity.</em>
          </h2>
          <p>
            Election season brings the legal community together. Share your
            priorities, ask a question, and connect with Deepak Kumar Singh’s
            community desk.
          </p>
          <button
            type="button"
            className="election-contact"
            onClick={onContact}
          >
            <MessageCircle size={18} /> Join the conversation{" "}
            <ArrowUpRight size={20} />
          </button>
          <a className="election-notices" href="#noticeboard">
            Explore the noticeboard <ArrowUpRight size={16} />
          </a>
        </div>
        <figure className="election-portrait">
          <div className="election-portrait-border" aria-hidden="true" />
          <LazyImage
            src="/images/advocates/deepak-kumar-singh.jpg"
            alt="Advocate Deepak Kumar Singh in chambers"
            width="819"
            height="760"
            loading="lazy"
          />
          <figcaption>
            <span>IN CONVERSATION WITH</span>
            <strong>Deepak Kumar Singh</strong>
            <span>Advocate · Lucknow</span>
          </figcaption>
        </figure>
        <div className="election-footnote">
          <span>LISTEN. CONNECT. PARTICIPATE.</span>
          <p>
            Official election dates and candidate notices will appear here when
            confirmed.
          </p>
        </div>
      </div>
    </section>
  );
}
