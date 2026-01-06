
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseMedicineList = async (base64Image: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: "Extract the list of medicines from this document. Return a JSON array where each object has 'name' (Arabic item name), 'officialPrice' (number), and 'discount' (number). If multiple columns exist, combine them correctly. Ensure prices and discounts are clean numbers."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              officialPrice: { type: Type.NUMBER },
              discount: { type: Type.NUMBER },
            },
            required: ["name", "officialPrice", "discount"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Parsing Error:", error);
    throw error;
  }
};

export const getBuyingAdvice = async (cartItems: any[], allMedicines: any[]) => {
  try {
    const prompt = `
      You are a pharmaceutical buying consultant. 
      Cart Items: ${JSON.stringify(cartItems)}
      All Available Market Deals: ${JSON.stringify(allMedicines.slice(0, 50))}
      Based on the items in the cart, identify if there are better discounts for the same items or related items.
      Give 3 brief, actionable tips in Arabic to the pharmacist to save more money.
      Focus on "Bundle deals" or "Better discounts at other warehouses".
      Keep it very concise.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });

    return response.text;
  } catch (error) {
    return "لا يمكن الحصول على نصائح شراء حالياً، يرجى المحاولة لاحقاً.";
  }
};
