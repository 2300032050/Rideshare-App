import React from 'react';

const StarRating = ({ rating, onChange, interactive = false }) => {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div style={{ display: 'flex', gap: '4px', cursor: interactive ? 'pointer' : 'default' }}>
      {stars.map((star) => (
        <svg
          key={star}
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill={star <= rating ? 'var(--warning)' : 'none'}
          stroke={star <= rating ? 'var(--warning)' : 'var(--text-muted)'}
          strokeWidth="2"
          onClick={() => interactive && onChange && onChange(star)}
          style={{ transition: 'all 0.15s ease' }}
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
};

export default StarRating;
