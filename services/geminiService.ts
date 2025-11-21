import { GoogleGenAI } from "@google/genai";
import { CalculationResult, PixelPitch } from '../types';

const getClient = (): GoogleGenAI => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is missing");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeConfiguration = async (
  config: CalculationResult,
  pitch: PixelPitch
): Promise<string> => {
  try {
    const ai = getClient();
    
    const prompt = `
      Act as a professional AV consultant. I have designed an LED wall with the following specifications:
      - Actual Dimensions: ${config.actualWidth}mm (W) x ${config.actualHeight}mm (H)
      - Resolution: ${config.resolutionX}px x ${config.resolutionY}px
      - Pixel Pitch: P${pitch}
      - Module Configuration: ${config.cols}x${config.rows} modules
      - Total Pixels: ${config.totalPixels.toLocaleString()}

      Please provide a concise technical analysis including:
      1. Optimal Viewing Distance range (minimum and optimal).
      2. Suitability for common use cases (e.g., Conference room, Lobby, Control room, Outdoor/Indoor).
      3. Standard video compatibility (how close is it to 1080p/4K?).
      4. A brief recommendation on content creation for this specific aspect ratio (${config.aspectRatio.toFixed(2)}:1).

      Keep the tone professional, technical, yet easy to understand for a client.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
