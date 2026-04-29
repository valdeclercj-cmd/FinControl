import { GoogleGenAI } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set in environment variables.");
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

export async function getFinancialInsights(transactions: any[]) {
  const prompt = `Based on the following transactions, provide 3 short financial insights or tips to help the user save money in ${transactions.length > 0 ? 'the language the user context implies' : 'English or Portuguese'}. Format as a JSON array of strings.
  Transactions: ${JSON.stringify(transactions.slice(0, 15))}`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (text) {
      return JSON.parse(text);
    }
  } catch (error) {
    console.error("AI Insights Error:", error);
    return ["Mantenha um olho nas suas assinaturas recorrentes.", "Considere criar um limite para gastos com alimentação.", "Pequenas economias geram grandes resultados a longo prazo."];
  }
}

export async function getFinancialChatResponse(message: string, history: any[], context: { transactions: any[], accounts: any[], user: any }) {
  const financialContext = `
    User Name: ${context.user?.displayName || 'User'}
    Total Accounts: ${context.accounts.length}
    Total Balance: ${context.accounts.reduce((acc, curr) => acc + curr.balance, 0)}
    Recent Transactions: ${JSON.stringify(context.transactions.slice(0, 20))}
  `;

  const systemInstruction = `You are FinAI, a highly intelligent financial assistant for the NexFin app. 
  Your goal is to help users manage their money, explain their spending patterns, and provide actionable savings tips.
  Be professional, friendly, and concise. Use the user's financial context to give specific answers.
  If the user asks about a specific transaction or balance, look into the provided context.
  Always respond in the same language as the user's message (Portuguese or English).
  User Financial Context: ${financialContext}`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history.map(h => ({ role: h.role, parts: [{ text: h.text }] })),
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    return response.text;
  } catch (error) {
    console.error("AI Chat Error:", error);
    return "Desculpe, tive um problema ao processar sua solicitação. Tente novamente em instantes.";
  }
}

export async function suggestCategory(description: string) {
  const prompt = `Based on the description "${description}", suggest the best financial category from this list: Alimentação, Transporte, Lazer, Saúde, Educação, Shopping, Moradia, Outros. Respond with ONLY the category name.`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    return 'Outros';
  }
}

export function calculateFinancialScore(transactions: any[], accounts: any[]) {
  if (transactions.length === 0) return 100; // Perfect score for new users

  const income = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
  
  if (income === 0) return Math.max(0, 50 - (expense / 100)); // Low score if only expenses
  
  const ratio = (expense / income);
  let score = 100;

  if (ratio > 1) score = 40; // Spending more than earning
  else if (ratio > 0.8) score = 60; // Caution zone
  else if (ratio > 0.5) score = 80; // Good
  else score = 95; // Excellent

  // Adjust for savings/investments if we had that data
  return score;
}
