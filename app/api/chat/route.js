import { GoogleGenerativeAI } from "@google/generative-ai";

// 1. Double check your key is correct in quotes

const genAI = new GoogleGenerativeAI(process.env.OPENAI_API_KEY);
export async function POST(req) {
  try {
    const { messages, persona } = await req.json();
    
    // 2. Use the '3.1 Flash-Lite' model from your dashboard list
    // This model has the highest free-tier availability right now
    const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite-preview" });

    const userText = messages[messages.length - 1].content;
    const systemPrompt = `Act as ${persona || "Anshuman Singh"}. Keep it short and technical.`;

    const result = await model.generateContent(`${systemPrompt}\n\nUser: ${userText}`);
    const response = await result.response;
    
    return Response.json({ message: response.text() });
    
  } catch (error) {
    // This will print the specific reason if it fails
    return Response.json({ message: "System Error: " + error.message });
  }
}