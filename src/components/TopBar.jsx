import React, { useState, useEffect } from 'react';

function TopBar({ satelliteCount }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toISOString().slice(11, 19) + ' UTC';
  };

  return (
    <div className="top-bar">
      <div className="mission-title">
        <div className="mission-icon">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        <h1>MISSION CONTROL</h1>
      </div>
      
      <div className="status-indicators">
        <div className="status-item">
                 <span className="status-dot" />
          <span>LIVE</span>
        </div>
        <div className="status-item">
          <span>SATELLITES:</span>
          <span>{satelliteCount}</span>
        </div>
        <div className="utc-clock">
          {formatTime(time)}
        </div>
      </div>
    </div>
  );
}

export default TopBar;

