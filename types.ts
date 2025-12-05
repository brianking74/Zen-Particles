export enum ShapeType {
  HEART = 'Heart',
  SATURN = 'Saturn',
  FLOWER = 'Flower',
  BUDDHA = 'Buddha',
  FIREWORKS = 'Fireworks',
  SPHERE = 'Sphere'
}

export interface ParticleConfig {
  color: string;
  shape: ShapeType;
  expansion: number; // 0.0 to 1.0 (controlled by AI)
}

export interface GeminState {
  isConnected: boolean;
  isStreaming: boolean;
  error: string | null;
}