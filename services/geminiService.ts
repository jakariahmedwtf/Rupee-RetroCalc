import { GoogleGenAI, Type } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

export const fetchHistoricalContext = async (
  year: number,
  amount: number,
  convertedAmount: number
): Promise<{ narrative: string; items: string[] } | null> => {
  const client = getClient();
  if (!client) {
    console.warn("API Key missing, skipping Gemini context.");
    return null;
  }

  // Format money for better prompt understanding
  const fmtModern = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  const fmtHistorical = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(convertedAmount);

  const prompt = `
    The user is converting ${fmtModern} (today's value) to Indian Rupees in the year ${year}.
    The calculated equivalent value in ${year} is approximately ${fmtHistorical}.
    
    Please provide:
    1. A short, engaging 2-sentence narrative about what this amount of money (${fmtHistorical}) represented in India in ${year} (economic context, salary comparisons, or purchasing power).
    2. A list of 3 specific items one could buy with approximately ${fmtHistorical} in India in ${year} (e.g., "10 grams of gold", "A bicycle", "Train ticket from Bombay to Delhi").
    
    Keep it historically accurate to the Indian economy.
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            narrative: { type: Type.STRING },
            items: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
};
