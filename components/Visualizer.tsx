import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { ShapeType, ParticleConfig } from '../types';
import { generateParticles } from '../utils/geometry';

// Fix for missing JSX intrinsic elements types in TypeScript
declare global {
  namespace JSX {
    interface IntrinsicElements {
      points: any;
      bufferGeometry: any;
      bufferAttribute: any;
      pointsMaterial: any;
      ambientLight: any;
      color: any;
    }
  }
}

// Reusable geometry to avoid re-allocating too much
const ParticleSystem: React.FC<{ config: ParticleConfig }> = ({ config }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 6000;

  // Memoize positions based on shape
  const targetPositions = useMemo(() => {
    return generateParticles(config.shape, count);
  }, [config.shape]);

  // Current positions for interpolation
  const currentPositions = useMemo(() => new Float32Array(targetPositions), [targetPositions]);
  
  // Velocity/Explosion vectors for "Fireworks" or general expansion
  const vectors = useMemo(() => {
    const v = new Float32Array(count * 3);
    for(let i=0; i<count*3; i++) {
        v[i] = (Math.random() - 0.5) * 2; // Normalized direction
    }
    return v;
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    const geometry = pointsRef.current.geometry;
    const positionAttribute = geometry.attributes.position as THREE.BufferAttribute;
    
    // Lerp factor for smooth shape transition
    const lerpSpeed = 3.0 * delta; 

    // Expansion logic
    // We map 0-1 expansion to a physical multiplier
    // 0 = Condensed (0.5x scale)
    // 1 = Expanded (2.0x scale or scatter)
    const expansionFactor = 0.5 + (config.expansion * 2.5); 

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Target Base Position (Shape)
      const tx = targetPositions[i3];
      const ty = targetPositions[i3 + 1];
      const tz = targetPositions[i3 + 2];

      // Current Position
      let cx = currentPositions[i3];
      let cy = currentPositions[i3 + 1];
      let cz = currentPositions[i3 + 2];

      // Interpolate towards target shape
      cx += (tx - cx) * lerpSpeed;
      cy += (ty - cy) * lerpSpeed;
      cz += (tz - cz) * lerpSpeed;

      // Apply Expansion (Explode outwards based on vector or from center)
      // For structured shapes, we scale from center.
      // For fireworks, we might want random scatter.
      
      let finalX, finalY, finalZ;

      if (config.shape === ShapeType.FIREWORKS) {
          // Fireworks scatter based on expansion
          finalX = cx + vectors[i3] * (config.expansion * 5);
          finalY = cy + vectors[i3 + 1] * (config.expansion * 5);
          finalZ = cz + vectors[i3 + 2] * (config.expansion * 5);
      } else {
          // Standard breathing
          finalX = cx * expansionFactor;
          finalY = cy * expansionFactor;
          finalZ = cz * expansionFactor;
      }
      
      // Update the buffer
      currentPositions[i3] = finalX; // Store base interpolated
      currentPositions[i3+1] = finalY;
      currentPositions[i3+2] = finalZ;

      // Write to attribute (what is rendered)
      positionAttribute.setXYZ(i, finalX, finalY, finalZ);
      
      // Add a little rotation/noise to make it alive
      const time = state.clock.getElapsedTime();
      const noise = Math.sin(time + i) * 0.02 * config.expansion;
      positionAttribute.setX(i, positionAttribute.getX(i) + noise);
    }
    
    positionAttribute.needsUpdate = true;
    
    // Slowly rotate the whole group
    pointsRef.current.rotation.y += delta * 0.1 * (1 + config.expansion);
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={currentPositions} // Initial
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color={config.color}
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

interface VisualizerProps {
  config: ParticleConfig;
}

const Visualizer: React.FC<VisualizerProps> = ({ config }) => {
  return (
    <div className="w-full h-full absolute inset-0 -z-10 bg-gradient-to-b from-black via-[#0a0a0a] to-[#111]">
      <Canvas camera={{ position: [0, 0, 8], fov: 60 }}>
        <color attach="background" args={['#000000']} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <ambientLight intensity={0.5} />
        <ParticleSystem config={config} />
        {/* Post processing bloom could go here, but keeping it performant */}
      </Canvas>
    </div>
  );
};

export default Visualizer;