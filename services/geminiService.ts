
import { GoogleGenAI, Type } from "@google/genai";
import { SecurityDemoType, SecurityTip } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getSecurityEducation(type: SecurityDemoType): Promise<SecurityTip> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a brief educational security awareness tip for: ${type}. 
    Explain one common vulnerability and one clear prevention method. 
    Make it sound futuristic and professional for a cybersecurity dashboard.
    
    CRITICAL CONSTRAINT: Do NOT use the phrases "neural link" or "perimeter breach" or any similar science-fiction biological-security terminology. Focus on digital and network security.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          vulnerability: { type: Type.STRING },
          prevention: { type: Type.STRING },
          riskLevel: { 
            type: Type.STRING, 
            enum: ['Low', 'Medium', 'High', 'Critical'] 
          }
        },
        required: ["title", "vulnerability", "prevention", "riskLevel"]
      }
    }
  });

  try {
    return JSON.parse(response.text.trim());
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return {
      title: "Security Connection Timeout",
      vulnerability: "Unable to retrieve dynamic threat intelligence.",
      prevention: "Always keep your systems updated and use multi-factor authentication.",
      riskLevel: "Medium"
    };
  }
}
