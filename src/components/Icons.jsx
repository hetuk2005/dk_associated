import React from 'react';

// Phosphor regular icons. Text fallbacks keep controls usable if the CDN is unavailable.
const fallback = { 'arrow-up-right': '↗', 'arrow-right': '→', 'caret-left': '‹', 'caret-right': '›', pause: 'Ⅱ', play: '▶', x: '×', check: '✓', scales: '§', 'magnifying-glass': '⌕' };
function icon(name) {
  return function Icon({ size = 20, className = '', style = {}, color, fill, strokeWidth, ...props }) {
    return <span {...props} className={`app-icon ${className}`} aria-hidden={props['aria-label'] ? undefined : true} style={{ width: size, height: size, color, ...style }}><i className={`ph ph-${name}`} style={{fontSize: size}} /><span className="icon-fallback">{fallback[name] || ''}</span></span>;
  };
}
export function prepareIcons() {
  const link = document.getElementById('phosphor-style');
  const load = () => document.fonts?.load('20px "Phosphor"').then(fonts => { if (fonts.length) document.documentElement.classList.add('icons-ready'); }).catch(() => {});
  if (link?.sheet) load(); else link?.addEventListener('load', load, {once:true});
}
export const Scale = icon('scales');
export const PhoneCall = icon('phone-call');
export const Phone = icon('phone');
export const Globe = icon('globe');
export const Globe2 = icon('globe-hemisphere-west');
export const Menu = icon('list');
export const X = icon('x');
export const CalendarCheck = icon('calendar-check');
export const Lock = icon('lock-simple');
export const ArrowUpRight = icon('arrow-up-right');
export const ArrowRight = icon('arrow-right');
export const Check = icon('check');
export const ChevronLeft = icon('caret-left');
export const ChevronRight = icon('caret-right');
export const Pause = icon('pause');
export const Play = icon('play');
export const MapPin = icon('map-pin');
export const MessageCircle = icon('chat-circle');
export const MessageSquare = icon('chat');
export const MessageSquareText = icon('chat-text');
export const BadgeCheck = icon('seal-check');
export const Landmark = icon('bank');
export const Star = icon('star');
export const Briefcase = icon('briefcase');
export const GraduationCap = icon('graduation-cap');
export const Languages = icon('translate');
export const Video = icon('video-camera');
export const Building = icon('buildings');
export const CheckCircle2 = icon('check-circle');
export const ShieldCheck = icon('shield-check');
export const Calendar = icon('calendar-blank');
export const Clock = icon('clock');
export const Send = icon('paper-plane-tilt');
export const Sparkles = icon('sparkle');
export const RotateCcw = icon('arrow-counter-clockwise');
export const UserCheck = icon('user-check');
export const User = icon('user');
export const Search = icon('magnifying-glass');
export const FileText = icon('file-text');
export const BookOpen = icon('book-open');
