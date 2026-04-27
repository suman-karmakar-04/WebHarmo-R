import React from 'react';
import '../styles/Bellows.css';

const FOLD_COUNT = 14;

export default function Bellows({ isPlaying }) {
  return (
    <div className={`bellows-wrapper ${isPlaying ? 'playing' : ''}`} aria-hidden="true">
      <div className="bellows-end" />
      <div className="bellows-folds">
        {Array.from({ length: FOLD_COUNT }, (_, i) => (
          <div key={i} className="bellows-fold">
            <div
              className="bellows-fold-ridge"
              style={{ animationDelay: `${(i % 4) * 0.08}s` }}
            />
          </div>
        ))}
      </div>
      <div className="bellows-end" />
    </div>
  );
}
