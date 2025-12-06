import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeLogEntry = async (details: string, vessel: string, hours: number): Promise<string> => {
  const client = getClient();
  if (!client) return "AI service unavailable (Missing API Key).";

  try {
    const prompt = `
      You are a Maritime Assessor for Maritime New Zealand. 
      Review the following logbook entry for a Skipper Restricted Limits (SRL) applicant.
      
      Vessel: ${vessel}
      Hours Claimed: ${hours}
      Description: "${details}"
      
      Task:
      1. Assess if the description is professional and detailed enough (e.g., weather, specific duties, route).
      2. If it is vague, suggest a rewritten, more professional version.
      3. If it is good, confirm it is suitable for audit.
      
      Keep the response concise (max 3 sentences).
    `;

    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate analysis.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error connecting to AI service. Please try again later.";
  }
};