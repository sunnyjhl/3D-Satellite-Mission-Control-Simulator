import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

function Satellite({ satellite, isSelected, onSelect }) {
  const meshRef = useRef();
  const glowRef = useRef();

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

  // Calculate position from the satellite data
  const position = useMemo(() => {
    if (satellite.position) {
      return [satellite.position.x, satellite.position.y, satellite.position.z];
    }
    return [0, 0, 0];
  }, [satellite.position]);

  // Animate satellite
  useFrame((state) => {
    if (meshRef.current) {
      // Pulsing animation
      const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.1;
      meshRef.current.scale.setScalar(isSelected ? scale * 1.5 : scale);
    }
    if (glowRef.current) {
      // Glow pulse
      const glowScale = 1.5 + Math.sin(state.clock.elapsedTime * 2) * 0.3;
      glowRef.current.scale.setScalar(isSelected ? glowScale : glowScale * 0.5);
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    onSelect(satellite);
  };

  return (
    <group position={position}>
      {/* Satellite Core */}
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={() => document.body.style.cursor = 'pointer'}
        onPointerOut={() => document.body.style.cursor = 'default'}
      >
        <sphereGeometry args={[0.015, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isSelected ? 2 : 1}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Glow Effect */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.025, 16, 16]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isSelected ? 0.4 : 0.2}
          depthWrite={false}
        />
      </mesh>

      {/* Point Light for selected satellite */}
      {isSelected && (
        <pointLight
          color={color}
          intensity={0.5}
          distance={0.5}
        />
      )}

      {/* Label */}
      <Html
        position={[0, 0.04, 0]}
        center
        distanceFactor={10}
        style={{
          transition: 'all 0.3s',
          opacity: isSelected ? 1 : 0.7,
          pointerEvents: 'none'
        }}
      >
        <div
          style={{
            background: 'rgba(10, 14, 23, 0.9)',
            padding: '4px 8px',
            borderRadius: '4px',
            border: `1px solid ${color}`,
            whiteSpace: 'nowrap',
            fontSize: '10px',
            fontFamily: 'Rajdhani, sans-serif',
            color: '#e8f4f8',
            boxShadow: `0 0 10px ${color}40`
          }}
        >
          {satellite.name}
        </div>
      </Html>
    </group>
  );
}

export default Satellite;

