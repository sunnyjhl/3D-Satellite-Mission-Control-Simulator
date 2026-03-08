import React from 'react';

function BottomBar() {
  return (
    <div className="bottom-bar">
      <div className="orbit-legend">
        <div className="legend-item">
          <div className="legend-color leo" />
          <span>LEO</span>
        </div>
        <div className="legend-item">
          <div className="legend-color meo" />
          <span>MEO</span>
        </div>
        <div className="legend-item">
          <div className="legend-color geo" />
          <span>GEO</span>
        </div>
      </div>
      
      <div className="control-hints">
        <div className="hint-item">
          <span className="hint-key">DRAG</span>
          <span>Rotate View</span>
        </div>
        <div className="hint-item">
          <span className="hint-key">SCROLL</span>
          <span>Zoom</span>
        </div>
        <div className="hint-item">
          <span className="hint-key">RIGHT-DRAG</span>
          <span>Pan</span>
        </div>
        <div className="hint-item">
          <span className="hint-key">CLICK</span>
          <span>Select Satellite</span>
        </div>
      </div>
    </div>
  );
}

export default BottomBar;

