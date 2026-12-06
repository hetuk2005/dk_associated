import LazyImage from './LazyImage';
import React from 'react';
import {
  BadgeCheck,
  MapPin,
  Landmark,
  Star,
  CalendarCheck,
  ArrowUpRight,
  Phone,
  Globe2,
  Briefcase,
} from 'lucide-react';
import './AdvocateCard.css';

export default function AdvocateCard({ advocate, onViewProfile, onBook }) {
  const expertiseItems = advocate.expertiseList || advocate.practiceAreas || [];

  return (
    <article className="card card-hover adv-card">
      <div className="adv-card-top">
        {advocate.photo ? (
          <div className="adv-photo-frame">
            <LazyImage
              src={advocate.photo}
              alt={advocate.name}
              className="adv-photo" width="82" height="82"
              loading="lazy"
            />
          </div>
        ) : (
          <div className="adv-avatar">{advocate.initials}</div>
        )}

        <div className="adv-card-identity">
          <div className="adv-name-row">
            <h3 className="adv-name">{advocate.name}</h3>
            {advocate.verified && (
              <span className="adv-verified-icon" title="Bar Association Verified">
                <BadgeCheck size={16} />
              </span>
            )}
          </div>
          <p className="adv-designation">{advocate.designation}</p>
          <div className="adv-bar-row">
            <span className="mono adv-bar-id">
              {advocate.barAssociation || 'Lucknow Bar'}
            </span>
            <span className="adv-rating">
              <Star size={13} fill="#c8963e" color="#c8963e" />
              {advocate.rating} ({advocate.reviewsCount})
            </span>
          </div>
        </div>
      </div>

      <div className="adv-expertise-block">
        <div className="adv-expertise-label">
          <Briefcase size={12} />
          <span>Core Expertise</span>
        </div>
        <div className="adv-tags">
          {expertiseItems.map((exp) => (
            <span key={exp} className="badge adv-exp-pill">
              {exp}
            </span>
          ))}
        </div>
      </div>

      <div className="adv-facts">
        {advocate.chamberNumber && <div><MapPin size={14} /><span>Chamber {advocate.chamberNumber} <small>(provisional — confirm before visiting)</small></span></div>}
        <div>
          <MapPin size={14} />
          <span>{advocate.city} • {advocate.experienceYears} yrs exp.</span>
        </div>
        <div>
          <Globe2 size={14} />
          <span className="adv-panindia">{advocate.coverage || 'All-India Legal Assistance'}</span>
        </div>
        <div>
          <Landmark size={14} />
          <span>{advocate.courts.slice(0, 3).join(', ')}</span>
        </div>
        {advocate.phone && (
          <div>
            <Phone size={14} />
            <a href={`tel:${advocate.phone.replace(/\s+/g, '')}`} className="adv-phone-link">
              {advocate.phone}
            </a>
          </div>
        )}
      </div>

      <div className="adv-card-footer">
        <div>
          <span className="adv-fee-label">Consultation</span>
          <div className="adv-fee-val">₹{advocate.consultationFee.toLocaleString('en-IN')}</div>
        </div>
        <div className="adv-card-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onViewProfile(advocate)}
          >
            Profile <ArrowUpRight size={14} />
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onBook(advocate)}
          >
            <CalendarCheck size={14} />
            Book
          </button>
        </div>
      </div>
    </article>
  );
}
