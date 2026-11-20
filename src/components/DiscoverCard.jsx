import React from 'react';

export default function DiscoverCard({ card }) {
  return (
    <a href={card.href} className="discover-card">
      <img
        src={card.img}
        alt={card.alt}
        className="discover-card-img"
        style={card.imgStyle || undefined}
      />
      <div className="discover-card-overlay"></div>
      <div className="discover-card-content">
        <h4>
          {card.titleLine1}
          {card.titleLine2 && (
            <>
              <br />
              {card.titleLine2}
            </>
          )}
        </h4>
        <span className="discover-btn-arrow" aria-label={card.ariaLabel}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </a>
  );
}
