import React from 'react';
import { ShapeType, ParticleConfig, GeminState } from '../types';
import { Camera, Hand, Palette, Box, Activity } from 'lucide-react';

interface UIOverlayProps {
  config: ParticleConfig;
  setConfig: React.Dispatch<React.SetStateAction<ParticleConfig>>;
  geminiState: GeminState;
  startCamera: () => void;
  isCameraActive: boolean;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ 
  config, 
  setConfig, 
  geminiState, 
  startCamera, 
  isCameraActive 
}) => {
  
  const colors = ['#ffffff', '#ff0055', '#00ccff', '#ffcc00', '#aa00ff', '#00ff66'];

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      {/* Header */}
      <header className="flex justify-between items-start pointer-events-auto">
        <div>
          <h1 className="text-4xl font-thin tracking-widest text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
            ZEN<span className="font-bold">PARTICLES</span>
          </h1>
          <p className="text-white/50 text-xs mt-1 uppercase tracking-widest">
            Gemini Powered Interactive Experience
          </p>
        </div>
        
        <div className="flex flex-col items-end gap-2">
            <button
                onClick={startCamera}
                disabled={isCameraActive}
                className={`flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md transition-all border ${
                    isCameraActive 
                    ? 'bg-green-500/20 border-green-500/50 text-green-200' 
                    : 'bg-white/10 border-white/20 hover:bg-white/20 text-white'
                }`}
            >
                <Camera size={18} />
                {isCameraActive ? 'Camera Active' : 'Enable Camera Control'}
            </button>
            <div className={`text-xs flex items-center gap-2 px-3 py-1 rounded-full border backdrop-blur-md ${
                geminiState.isConnected 
                ? 'bg-blue-500/20 border-blue-500/50 text-blue-200' 
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}>
                <Activity size={12} className={geminiState.isConnected ? "animate-pulse" : ""} />
                {geminiState.isConnected ? 'AI Connected' : 'AI Offline'}
            </div>
        </div>
      </header>

      {/* Main Controls */}
      <div className="flex flex-col md:flex-row gap-6 pointer-events-auto items-end md:items-end">
        
        {/* Shape Selector */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl w-full md:w-64">
           <div className="flex items-center gap-2 text-white/70 mb-3 text-sm font-bold uppercase tracking-wide">
              <Box size={14} /> Templates
           </div>
           <div className="grid grid-cols-2 gap-2">
              {Object.values(ShapeType).map((shape) => (
                <button
                  key={shape}
                  onClick={() => setConfig(prev => ({ ...prev, shape }))}
                  className={`text-sm py-2 rounded-lg transition-all ${
                    config.shape === shape 
                    ? 'bg-white text-black font-bold shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }`}
                >
                  {shape}
                </button>
              ))}
           </div>
        </div>

        {/* Color Selector */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl">
           <div className="flex items-center gap-2 text-white/70 mb-3 text-sm font-bold uppercase tracking-wide">
              <Palette size={14} /> Particle Color
           </div>
           <div className="flex gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setConfig(prev => ({ ...prev, color: c }))}
                  className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                     config.color === c ? 'border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c, boxShadow: `0 0 10px ${c}55` }}
                />
              ))}
           </div>
        </div>

        {/* Live Feedback Indicator */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex-1 max-w-xs">
            <div className="flex items-center gap-2 text-white/70 mb-3 text-sm font-bold uppercase tracking-wide">
              <Hand size={14} /> Gesture Tension
           </div>
           <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                style={{ width: `${config.expansion * 100}%` }}
              />
           </div>
           <div className="flex justify-between text-[10px] text-white/40 mt-1 font-mono uppercase">
              <span>Closed</span>
              <span>{(config.expansion * 100).toFixed(0)}%</span>
              <span>Open</span>
           </div>
        </div>

      </div>
    </div>
  );
};

export default UIOverlay;