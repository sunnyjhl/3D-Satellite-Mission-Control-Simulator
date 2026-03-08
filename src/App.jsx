import React, { useState, useEffect, useRef, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import Earth from './components/Earth';
import Satellite from './components/Satellite';
import OrbitPath from './components/OrbitPath';
import ControlPanel from './components/ControlPanel';
import TopBar from './components/TopBar';
import BottomBar from './components/BottomBar';

function App() {
  const [satellites, setSatellites] = useState([]);
  const [selectedSatellite, setSelectedSatellite] = useState(null);
  const [filters, setFilters] = useState({ LEO: true, MEO: true, GEO: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const controlsRef = useRef();

  // Fetch satellite data
  useEffect(() => {
    const fetchSatellites = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/satellites');
        if (!response.ok) throw new Error('Failed to fetch satellite data');
        const data = await response.json();
        setSatellites(data.satellites || []);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching satellites:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchSatellites();
    
    // Update satellite positions every 5 seconds
    const interval = setInterval(fetchSatellites, 5000);
    return () => clearInterval(interval);
  }, []);

  // Filter satellites based on orbit type
  const filteredSatellites = satellites.filter(sat => 
    filters[sat.orbitType]
  );

  // Handle satellite selection
  const handleSatelliteSelect = (satellite) => {
    setSelectedSatellite(satellite);
  };

  // Handle filter change
  const handleFilterChange = (orbitType) => {
    setFilters(prev => ({
      ...prev,
      [orbitType]: !prev[orbitType]
    }));
  };

  return (
    <div className="app-container">
      {/* Stars Background */}
      <div className="stars-background" />
      
      {/* Top Bar */}
      <TopBar satelliteCount={filteredSatellites.length} />
      
      {/* Main Content */}
      <div className="main-content">
        {/* 3D Canvas */}
        <div className="canvas-container">
          <Canvas
            camera={{ position: [0, 0, 5], fov: 45 }}
            gl={{ antialias: true, alpha: true }}
          >
            <Suspense fallback={null}>
              {/* Stars Background */}
              <Stars
                radius={300}
                depth={50}
                count={5000}
                factor={4}
                saturation={0}
                fade
                speed={0.5}
              />
              
              {/* Lighting */}
              <ambientLight intensity={0.1} />
              <directionalLight
                position={[5, 3, 5]}
                intensity={1.5}
                color="#ffffff"
              />
              <pointLight position={[-5, -3, -5]} intensity={0.3} color="#4488ff" />
              
              {/* Earth */}
              <Earth />
              
              {/* Orbit Paths */}
              {filteredSatellites.map((satellite) => (
                <OrbitPath
                  key={`orbit-${satellite.noradCatId}`}
                  satellite={satellite}
                  isSelected={selectedSatellite?.noradCatId === satellite.noradCatId}
                />
              ))}
              
              {/* Satellites */}
              {filteredSatellites.map((satellite) => (
                <Satellite
                  key={satellite.noradCatId}
                  satellite={satellite}
                  isSelected={selectedSatellite?.noradCatId === satellite.noradCatId}
                  onSelect={handleSatelliteSelect}
                />
              ))}
              
              {/* Camera Controls */}
              <OrbitControls
                ref={controlsRef}
                enablePan={true}
                enableZoom={true}
                enableRotate={true}
                minDistance={1.5}
                maxDistance={10}
                dampingFactor={0.05}
                enableDamping={true}
                rotateSpeed={0.5}
                zoomSpeed={0.8}
              />
            </Suspense>
          </Canvas>
        </div>
        
        {/* Control Panel */}
        <ControlPanel
          satellites={filteredSatellites}
          selectedSatellite={selectedSatellite}
          onSelectSatellite={handleSatelliteSelect}
          filters={filters}
          onFilterChange={handleFilterChange}
          loading={loading}
          error={error}
          onCloseTelemetry={() => setSelectedSatellite(null)}
        />
      </div>
      
      {/* Bottom Bar */}
      <BottomBar />
      
      {/* Loading Overlay */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner" />
          <div className="loading-text">INITIALIZING MISSION CONTROL</div>
        </div>
      )}
    </div>
  );
}

export default App;

