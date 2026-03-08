import React from 'react';

function ControlPanel({ 
  satellites, 
  selectedSatellite, 
  onSelectSatellite, 
  filters, 
  onFilterChange, 
  loading, 
  error,
  onCloseTelemetry 
}) {
  return (
    <div className="control-panel">
      {/* Panel Header */}
      <div className="panel-header">
        <h2>MISSION CONTROL</h2>
        <div className="connection-status">
          <span className={`dot ${error ? 'disconnected' : ''}`} />
          <span>{error ? 'Disconnected' : 'Connected to CelesTrak'}</span>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="filter-controls">
        <button
          className={`filter-btn ${filters.LEO ? 'active' : ''}`}
          onClick={() => onFilterChange('LEO')}
        >
          <span className="orbit-badge leo" />
          LEO
        </button>
        <button
          className={`filter-btn ${filters.MEO ? 'active' : ''}`}
          onClick={() => onFilterChange('MEO')}
        >
          <span className="orbit-badge meo" />
          MEO
        </button>
        <button
          className={`filter-btn ${filters.GEO ? 'active' : ''}`}
          onClick={() => onFilterChange('GEO')}
        >
          <span className="orbit-badge geo" />
          GEO
        </button>
      </div>

      {/* Satellite List */}
      <div className="satellite-list-container">
        <div className="satellite-list-header">
          TRACKED SATELLITES ({satellites.length})
        </div>
        <div className="satellite-list">
          {satellites.map((satellite) => (
            <div
              key={satellite.noradCatId}
              className={`satellite-item ${
                selectedSatellite?.noradCatId === satellite.noradCatId ? 'selected' : ''
              }`}
              onClick={() => onSelectSatellite(satellite)}
            >
              <div className="satellite-item-header">
                <span className="satellite-name">{satellite.name}</span>
                <span className={`orbit-type-badge ${satellite.orbitType?.toLowerCase()}`}>
                  {satellite.orbitType}
                </span>
              </div>
              <div className="satellite-info">
                <span>ALT: {satellite.meanAltitude?.toFixed(0) || '---'} km</span>
                <span>VEL: {satellite.velocity?.toFixed(2) || '---'} km/s</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Telemetry Panel */}
      {selectedSatellite && (
        <div className="telemetry-panel">
          <div className="telemetry-header">
            <h3>TELEMETRY DATA</h3>
            <button className="close-telemetry" onClick={onCloseTelemetry}>
              ✕
            </button>
          </div>
          <div className="telemetry-grid">
            <div className="telemetry-item">
              <span className="telemetry-label">Satellite</span>
              <span className="telemetry-value highlight">{selectedSatellite.name}</span>
            </div>
            <div className="telemetry-item">
              <span className="telemetry-label">NORAD ID</span>
              <span className="telemetry-value">{selectedSatellite.noradCatId}</span>
            </div>
            <div className="telemetry-item">
              <span className="telemetry-label">Altitude</span>
              <span className="telemetry-value highlight">
                {selectedSatellite.meanAltitude?.toFixed(1) || '---'} km
              </span>
            </div>
            <div className="telemetry-item">
              <span className="telemetry-label">Velocity</span>
              <span className="telemetry-value">
                {selectedSatellite.velocity?.toFixed(2) || '---'} km/s
              </span>
            </div>
            <div className="telemetry-item">
              <span className="telemetry-label">Orbital Period</span>
              <span className="telemetry-value">
                {selectedSatellite.period?.toFixed(1) || '---'} min
              </span>
            </div>
            <div className="telemetry-item">
              <span className="telemetry-label">Inclination</span>
              <span className="telemetry-value">
                {(selectedSatellite.inclination * 180 / Math.PI)?.toFixed(1) || '---'}°
              </span>
            </div>
            <div className="telemetry-item full-width">
              <span className="telemetry-label">Orbit Type</span>
              <span className={`orbit-type-badge ${selectedSatellite.orbitType?.toLowerCase()}`}>
                {selectedSatellite.orbitType}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ControlPanel;

