import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function OrbitPath({ satellite, isSelected }) {
  const lineRef = useRef();

  // Generate orbit path points
  const orbitPoints = useMemo(() => {
    if (!satellite.tle) return [];

    const points = [];
    const { inclination, raan, argumentOfPerigee, eccentricity, meanAltitude } = satellite;
    
    // Orbital parameters
    const earthRadius = 6371; // km
    const scale = 1 / earthRadius;
    const semiMajorAxis = earthRadius + meanAltitude;
    const numPoints = 100;

    for (let i = 0; i <= numPoints; i++) {
      const E = (i / numPoints) * 2 * Math.PI; // Eccentric anomaly
      
      // True anomaly
      const cosE = Math.cos(E);
      const sinE = Math.sin(E);
      const sqrtEcc = Math.sqrt(Math.max(0, 1 - eccentricity * eccentricity));
      const nu = Math.atan2(sqrtEcc * sinE, cosE - eccentricity);
      
      // Distance from Earth center
      const r = semiMajorAxis * (1 - eccentricity * cosE);
      
      // Position in orbital plane
      const xOrbital = r * Math.cos(nu);
      const yOrbital = r * Math.sin(nu);
      
      // Transform to ECI coordinates
      const cosRaan = Math.cos(raan);
      const sinRaan = Math.sin(raan);
      const cosI = Math.cos(inclination);
      const sinI = Math.sin(inclination);
      const cosW = Math.cos(argumentOfPerigee);
      const sinW = Math.sin(argumentOfPerigee);
      
      const x = (cosRaan * cosW - sinRaan * sinW * cosI) * xOrbital +
                (-cosRaan * sinW - sinRaan * cosW * cosI) * yOrbital;
      
      const y = (sinRaan * cosW + cosRaan * sinW * cosI) * xOrbital +
                (-sinRaan * sinW + cosRaan * cosW * cosI) * yOrbital;
      
      const z = (sinW * sinI) * xOrbital + (cosW * sinI) * yOrbital;
      
      // Convert to 3D scene coordinates
      points.push(new THREE.Vector3(
        x * scale,
        z * scale,
        -y * scale
      ));
    }

    return points;
  }, [satellite]);

  // Get color based on orbit type
  const color = useMemo(() => {
    switch (satellite.orbitType) {
      case 'LEO':
        return '#00ff88';
      case 'MEO':
        return '#00d4ff';
      case 'GEO':
        return '#ffaa00';
      default:
        return '#00d4ff';
    }
  }, [satellite.orbitType]);

  // Create geometry
  const geometry = useMemo(() => {
    if (orbitPoints.length === 0) return null;
    return new THREE.BufferGeometry().setFromPoints(orbitPoints);
  }, [orbitPoints]);

  if (!geometry) return null;

  return (
    <group>
      {/* Main orbit line */}
      <line ref={lineRef} geometry={geometry}>
        <lineBasicMaterial
          color={color}
          transparent
          opacity={isSelected ? 0.8 : 0.3}
          linewidth={1}
        />
      </line>
      
      {/* Glow effect for selected orbit */}
      {isSelected && (
        <line geometry={geometry}>
          <lineBasicMaterial
            color={color}
            transparent
            opacity={0.15}
            linewidth={3}
          />
        </line>
      )}
    </group>
  );
}

export default OrbitPath;

