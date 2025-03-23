import React from 'react';
import './CountdownOverlay.scss';

const CountdownOverlay = ({ countdown }) => {
  return (
    <div className="countdown-overlay">
      <div className="countdown-content">
        <h2>Creating your Gig</h2>
        <div className="countdown-number">{countdown}</div>
        <p>Please wait while we process your submission...</p>
      </div>
    </div>
  );
};

export default CountdownOverlay;