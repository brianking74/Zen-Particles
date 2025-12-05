import * as THREE from 'three';
import { ShapeType } from '../types';

export const generateParticles = (shape: ShapeType, count: number = 5000): Float32Array => {
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    let x = 0, y = 0, z = 0;
    const i3 = i * 3;

    switch (shape) {
      case ShapeType.HEART: {
        // Parametric heart
        const t = Math.random() * Math.PI * 2;
        const r = Math.random(); // Fill inside
        // Variation to make it 3D
        const phi = Math.random() * Math.PI;
        
        // 2D slice basis
        let hx = 16 * Math.pow(Math.sin(t), 3);
        let hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        
        // Extrude slightly and randomize to fill volume
        const scale = 0.15;
        x = hx * scale * (0.8 + Math.random() * 0.2);
        y = hy * scale * (0.8 + Math.random() * 0.2);
        z = (Math.random() - 0.5) * 2; 
        break;
      }

      case ShapeType.SATURN: {
        const isRing = Math.random() > 0.4;
        if (isRing) {
          // Ring
          const angle = Math.random() * Math.PI * 2;
          const radius = 2.5 + Math.random() * 1.5;
          x = Math.cos(angle) * radius;
          z = Math.sin(angle) * radius;
          y = (Math.random() - 0.5) * 0.2; // Thin disk
        } else {
          // Planet
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const r = 1.5 * Math.cbrt(Math.random()); // Uniform sphere
          x = r * Math.sin(phi) * Math.cos(theta);
          y = r * Math.sin(phi) * Math.sin(theta);
          z = r * Math.cos(phi);
        }
        break;
      }

      case ShapeType.FLOWER: {
        // Rose curve / Lotus vibe
        const u = Math.random() * Math.PI * 2;
        const v = Math.random() * Math.PI;
        const k = 3; // Petals
        const r = 2 * Math.sin(k * u) * Math.sin(v);
        x = r * Math.cos(u) * Math.sin(v);
        z = r * Math.sin(u) * Math.sin(v);
        y = r * Math.cos(v) + (Math.random() * 0.5); 
        break;
      }

      case ShapeType.BUDDHA: {
        // Simplified abstract meditating figure (Stacked Spheres)
        const part = Math.random();
        let r, cx = 0, cy = 0, cz = 0;
        
        if (part < 0.4) {
           // Base/Legs
           r = 1.8 * Math.cbrt(Math.random());
           cy = -1.5;
           // Flatten scale for legs
           const theta = Math.random() * Math.PI * 2;
           const phi = Math.acos(2 * Math.random() - 1);
           x = r * Math.sin(phi) * Math.cos(theta);
           y = (r * Math.sin(phi) * Math.sin(theta)) * 0.6 + cy;
           z = r * Math.cos(phi);
        } else if (part < 0.8) {
           // Torso
           r = 1.2 * Math.cbrt(Math.random());
           cy = 0.2;
           const theta = Math.random() * Math.PI * 2;
           const phi = Math.acos(2 * Math.random() - 1);
           x = r * Math.sin(phi) * Math.cos(theta);
           y = (r * Math.sin(phi) * Math.sin(theta)) + cy;
           z = r * Math.cos(phi);
        } else {
           // Head
           r = 0.8 * Math.cbrt(Math.random());
           cy = 1.8;
           const theta = Math.random() * Math.PI * 2;
           const phi = Math.acos(2 * Math.random() - 1);
           x = r * Math.sin(phi) * Math.cos(theta);
           y = (r * Math.sin(phi) * Math.sin(theta)) + cy;
           z = r * Math.cos(phi);
        }
        break;
      }
      
      case ShapeType.FIREWORKS: {
         // Explosion origin (sphere but dispersed)
         const theta = Math.random() * Math.PI * 2;
         const phi = Math.acos(2 * Math.random() - 1);
         const r = 0.2 + Math.random() * 0.5; // Starts small
         x = r * Math.sin(phi) * Math.cos(theta);
         y = r * Math.sin(phi) * Math.sin(theta);
         z = r * Math.cos(phi);
         // Note: Logic for expansion handled in shader/frame loop
         break;
      }

      default: // SPHERE
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 2 * Math.cbrt(Math.random());
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta);
        z = r * Math.cos(phi);
        break;
    }

    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;
  }

  return positions;
};