import React, { useState, useEffect, useRef, useCallback } from 'react';
import Visualizer from './components/Visualizer';
import UIOverlay from './components/UIOverlay';
import { ParticleConfig, ShapeType, GeminState } from './types';
import { LiveService } from './services/liveService';

const FRAME_RATE = 2; // Frames per second sent to Gemini (Low to avoid quota/network issues, but enough for "interactive" feel)
const JPEG_QUALITY = 0.5;

const App: React.FC = () => {
  const [config, setConfig] = useState<ParticleConfig>({
    color: '#00ccff',
    shape: ShapeType.HEART,
    expansion: 0.5,
  });

  const [geminiState, setGeminiState] = useState<GeminState>({
    isConnected: false,
    isStreaming: false,
    error: null,
  });

  const [isCameraActive, setIsCameraActive] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liveServiceRef = useRef<LiveService | null>(null);
  const intervalRef = useRef<number | null>(null);

  // Initialize Service
  useEffect(() => {
    if (process.env.API_KEY) {
      liveServiceRef.current = new LiveService();
    } else {
      setGeminiState(prev => ({ ...prev, error: "API_KEY missing in environment" }));
    }
    
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      liveServiceRef.current?.disconnect();
    };
  }, []);

  // Frame Capture Loop
  const startFrameLoop = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    intervalRef.current = window.setInterval(async () => {
      if (!videoRef.current || !canvasRef.current || !liveServiceRef.current) return;
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
        // Draw video to canvas (scale down for bandwidth)
        const scale = 0.5;
        canvas.width = video.videoWidth * scale;
        canvas.height = video.videoHeight * scale;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Convert to Base64
        const base64Data = canvas.toDataURL('image/jpeg', JPEG_QUALITY).split(',')[1];
        
        // Send to Gemini
        await liveServiceRef.current.sendFrame(base64Data);
      }
    }, 1000 / FRAME_RATE);
  }, []);

  const startCamera = async () => {
    if (!liveServiceRef.current) return;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 },
        audio: false // We only need visual for gestures
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
      }

      // Connect to Gemini
      await liveServiceRef.current.connect({
        onExpansionUpdate: (val) => {
            // Smooth update or direct? Direct is snappier for "realtime"
            setConfig(prev => ({ ...prev, expansion: val }));
        },
        onConnectionChange: (connected) => {
            setGeminiState(prev => ({ ...prev, isConnected: connected }));
            if (connected) {
                startFrameLoop();
            }
        },
        onError: (err) => {
            setGeminiState(prev => ({ ...prev, error: err }));
        }
      });

    } catch (err) {
      console.error("Camera access denied or error", err);
      setGeminiState(prev => ({ ...prev, error: "Camera access required." }));
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden font-sans">
      {/* Hidden Video/Canvas for Processing */}
      <video ref={videoRef} className="hidden" muted playsInline />
      <canvas ref={canvasRef} className="hidden" />

      {/* 3D Scene */}
      <Visualizer config={config} />

      {/* UI Overlay */}
      <UIOverlay 
        config={config} 
        setConfig={setConfig} 
        geminiState={geminiState}
        startCamera={startCamera}
        isCameraActive={isCameraActive}
      />
      
      {/* Error Toast */}
      {geminiState.error && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-red-500/80 text-white px-4 py-2 rounded-lg backdrop-blur-md">
            {geminiState.error}
        </div>
      )}
    </div>
  );
};

export default App;