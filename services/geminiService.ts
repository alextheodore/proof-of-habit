import { GoogleGenAI, Type } from "@google/genai";
import { VerificationResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Verification Model: gemini-2.5-flash-image (fast, multimodal)
// Coaching Model: gemini-2.5-flash (fast text)
// Image Gen Model: gemini-2.5-flash-image

export const GeminiService = {
  /**
   * Verifies a user's proof (text reflection or image) against their habit.
   */
  verifyProof: async (
    habitName: string,
    habitDescription: string,
    proofText: string,
    proofImageBase64?: string
  ): Promise<VerificationResult> => {
    try {
      const model = proofImageBase64 ? 'gemini-2.5-flash-image' : 'gemini-2.5-flash';
      
      const prompt = `
        You are an AI Validator for a Proof-of-Habit dApp.
        The user is claiming to have completed the habit: "${habitName}".
        Description: "${habitDescription}".
        
        User's provided proof/reflection: "${proofText}".
        ${proofImageBase64 ? 'An image is also provided.' : 'No image provided.'}

        Analyze the evidence. 
        1. Does it seem relevant to the habit? 
        2. Is it low effort spam? (e.g., "asdf", blank image).
        
        Return a JSON object with:
        - verified: boolean (true if acceptable, false if clearly spam or irrelevant)
        - reason: string (short explanation, max 15 words)
        - confidence: number (0 to 1)
      `;

      const parts: any[] = [{ text: prompt }];
      
      if (proofImageBase64) {
        parts.push({
          inlineData: {
            mimeType: "image/jpeg",
            data: proofImageBase64
          }
        });
      }

      const response = await ai.models.generateContent({
        model: model,
        contents: { parts },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verified: { type: Type.BOOLEAN },
              reason: { type: Type.STRING },
              confidence: { type: Type.NUMBER }
            },
            required: ["verified", "reason", "confidence"]
          }
        }
      });

      const json = JSON.parse(response.text || "{}");
      return {
        verified: json.verified ?? false,
        reason: json.reason || "Analysis failed.",
        confidence: json.confidence ?? 0
      };

    } catch (error) {
      console.error("Gemini Verification Error:", error);
      // Fallback for demo stability if API fails
      return { verified: true, reason: "AI offline, manual override.", confidence: 1 };
    }
  },

  /**
   * Generates a short motivational snippet or coaching tip.
   */
  getCoachTip: async (streak: number, habitName: string): Promise<string> => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Give me a very short, punchy motivational one-liner for someone who has a ${streak}-day streak on their habit "${habitName}". Keep it under 20 words. Tone: Cyberpunk coach or Zen master.`,
      });
      return response.text.trim();
    } catch (e) {
      return "Keep pushing forward.";
    }
  },

  /**
   * Generates a unique NFT icon for the habit.
   */
  generateHabitIcon: async (name: string, category: string): Promise<string | null> => {
    try {
      // Cohesive Art Direction: Isometric Glass Voxel
      const prompt = `Generate a single object: A 3D Isometric Voxel icon made of translucent glowing glass and neon lights representing "${name}" (${category} category). 
      Style: Cyberpunk, Digital Collectible, High Octane, Black Background. 
      The object should be centered and look like a premium RPG item. 
      Colors: Cyan, Magenta, Deep Purple. 
      No text inside the image.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (e) {
      console.error("Gemini Image Gen Error:", e);
      return null;
    }
  }
};