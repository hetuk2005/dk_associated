import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HOME_HIGHLIGHTS } from '../data/homeHighlights';
import './NewsHighlights.css';

export default function NewsHighlights({ items = HOME_HIGHLIGHTS }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (paused || hovered || focused || reducedMotion || items.length < 2) return undefined;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % items.length), 3000);
    return () => window.clearInterval(timer);
  }, [paused, hovered, focused, reducedMotion, items.length]);
  const item = items[index % items.length];
  if (!item) return null;
  const move = direction => setIndex(current => (current + direction + items.length) % items.length);
  const content = <><span>{item.title}</span><ArrowUpRight size={19} aria-hidden="true" /></>;
  return (
    <section className="news-desk" aria-label="News and highlights" aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="container news-desk-inner">
        <div className="news-desk-label"><span className="news-dot" /> THE NOTICEBOARD <small>News & highlights</small></div>
        <div className="news-desk-story" role="group" aria-roledescription="slide" aria-label={`${index % items.length + 1} of ${items.length}`} aria-live={paused || focused || reducedMotion ? 'polite' : 'off'}>
          <span className="news-category">{item.category}</span>
          {item.href.startsWith('#') ? <a href={item.href}>{content}</a> : <Link to={item.href}>{content}</Link>}
        </div>
        <div className="news-controls">
          <span className="news-counter">{String(index % items.length + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
          <button type="button" onClick={() => move(-1)} aria-label="Previous highlight"><ChevronLeft size={17} /></button>
          <button type="button" disabled={reducedMotion} onClick={() => setPaused(value => !value)} aria-label={reducedMotion ? 'Automatic rotation disabled for reduced motion' : paused ? 'Resume highlights' : 'Pause highlights'} aria-pressed={paused || reducedMotion}>{paused || reducedMotion ? <Play size={15} /> : <Pause size={15} />}</button>
          <button type="button" onClick={() => move(1)} aria-label="Next highlight"><ChevronRight size={17} /></button>
        </div>
      </div>
    </section>
  );
}
