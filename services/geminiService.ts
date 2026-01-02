
import { GoogleGenAI, Type } from "@google/genai";

// Always use process.env.API_KEY directly and create a fresh instance per call to ensure latest key is used.
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeSafetyHazard = async (imageBase64: string) => {
  const ai = getAI();
  // gemini-3-pro-preview is used for complex multimodal reasoning tasks.
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { data: imageBase64, mimeType: 'image/jpeg' } },
        { text: "Analyze this industrial floor image for potential safety hazards (e.g., blocked exits, spills, improper PPE). List hazards and suggest corrective actions." }
      ]
    },
    config: {
        // Correct usage of thinkingBudget for gemini-3 pro models.
        thinkingConfig: { thinkingBudget: 32768 }
    }
  });
  return response.text;
};

export const getHRPolicyAnswer = async (query: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: query,
    config: {
      systemInstruction: "You are the V-Guard HR and Safety Assistant. Answer queries about leave policy, safety protocols, and canteen rules based on general industrial standards and V-Guard branding.",
      // googleSearch is permitted for complex queries needing up-to-date info.
      tools: [{ googleSearch: {} }]
    }
  });
  return {
    text: response.text,
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};

export const generateSafetyPoster = async (prompt: string) => {
    const ai = getAI();
    // Use generateContent for image generation with gemini-3-pro-image-preview.
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: { parts: [{ text: `High-quality industrial safety poster for V-Guard factory: ${prompt}` }] },
        config: {
            imageConfig: { aspectRatio: "3:4", imageSize: "1K" }
        }
    });
    
    let imageUrl = '';
    // Iterate through candidates and parts to find the inlineData containing the image.
    for (const candidate of response.candidates || []) {
      if (candidate.content?.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          }
        }
      }
    }
    return imageUrl;
};
