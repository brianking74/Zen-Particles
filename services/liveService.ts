import { GoogleGenAI, LiveServerMessage, Modality, FunctionDeclaration, Type } from "@google/genai";

interface LiveConfig {
  onExpansionUpdate: (value: number) => void;
  onConnectionChange: (connected: boolean) => void;
  onError: (error: string) => void;
}

// Function declaration for the model to control the app
const controlParticlesFunction: FunctionDeclaration = {
  name: 'controlParticles',
  parameters: {
    type: Type.OBJECT,
    description: 'Update the particle system expansion based on hand gestures.',
    properties: {
      expansion: {
        type: Type.NUMBER,
        description: 'Level of expansion from 0.0 (hands closed/fist) to 1.0 (hands wide open/spread).',
      },
    },
    required: ['expansion'],
  },
};

export class LiveService {
  private ai: GoogleGenAI;
  private sessionPromise: Promise<any> | null = null;
  private isConnected = false;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async connect(config: LiveConfig) {
    if (this.isConnected) return;

    try {
      this.sessionPromise = this.ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            console.log('Gemini Live Connection Opened');
            this.isConnected = true;
            config.onConnectionChange(true);
          },
          onmessage: (message: LiveServerMessage) => {
            // Check for tool calls (Function Calling)
            if (message.toolCall) {
              for (const fc of message.toolCall.functionCalls) {
                if (fc.name === 'controlParticles') {
                  const args = fc.args as any;
                  if (typeof args.expansion === 'number') {
                    config.onExpansionUpdate(args.expansion);
                  }
                  
                  // Must respond to tool calls
                  if (this.sessionPromise) {
                     this.sessionPromise.then(session => {
                        session.sendToolResponse({
                           functionResponses: {
                              id: fc.id,
                              name: fc.name,
                              response: { result: 'OK' }
                           }
                        })
                     });
                  }
                }
              }
            }
          },
          onclose: () => {
            console.log('Gemini Live Connection Closed');
            this.isConnected = false;
            config.onConnectionChange(false);
          },
          onerror: (e) => {
            console.error('Gemini Live Error', e);
            config.onError("Connection error occurred.");
            this.isConnected = false;
            config.onConnectionChange(false);
          }
        },
        config: {
          responseModalities: [Modality.AUDIO], // Required by API even if we just want tools
          tools: [{ functionDeclarations: [controlParticlesFunction] }],
          systemInstruction: `
            You are a visual controller for a particle system.
            Analyze the video input of the user.
            Focus on their hands.
            
            1. If hands are CLOSED (fists) or fingers contracted, call controlParticles with expansion closer to 0.0.
            2. If hands are OPEN (fingers spread) or arms wide, call controlParticles with expansion closer to 1.0.
            3. If hands are relaxed/neutral, use 0.5.
            
            Be responsive. Output tool calls frequently to match the user's movement.
          `
        }
      });
      
      await this.sessionPromise;
      
    } catch (err) {
      console.error(err);
      config.onError("Failed to connect to Gemini Live.");
    }
  }

  async sendFrame(base64Image: string) {
    if (!this.sessionPromise) return;
    
    // We don't check isConnected bool here to avoid race conditions, rely on promise
    try {
        const session = await this.sessionPromise;
        await session.sendRealtimeInput({
            media: {
                mimeType: 'image/jpeg',
                data: base64Image
            }
        });
    } catch (e) {
        console.error("Error sending frame:", e);
    }
  }

  async disconnect() {
    // Note: The SDK doesn't expose a clean disconnect on the session object easily in all versions,
    // but typically closing the underlying socket handled by the SDK is enough.
    // For this demo, we assume reload or re-instantiation handles cleanup mostly.
    this.isConnected = false;
  }
}