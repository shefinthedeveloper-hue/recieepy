import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

let genAI = null;
if (API_KEY) {
    genAI = new GoogleGenerativeAI(API_KEY);
}

export async function generateRecipe(ingredients, complexity) {
    if (!genAI) {
        throw new Error("Gemini API Key is missing. Please add VITE_GEMINI_API_KEY to your .env file.");
    }

    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const prompt = `
    You are a creative chef. Create a unique recipe based on the following ingredients: ${ingredients.join(", ")}.
    The complexity level should be: ${complexity}.
    
    Please return the response in the following JSON format ONLY, without any markdown formatting or code blocks:
    {
      "title": "Recipe Title",
      "description": "A short, appetizing description.",
      "ingredients": ["Ingredient 1", "Ingredient 2"],
      "instructions": ["Step 1", "Step 2"],
      "tips": "A helpful tip for the cook."
    }
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean up potential markdown code blocks if the model includes them
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        return JSON.parse(cleanText);
    } catch (error) {
        console.error("Error generating recipe:", error);
        throw new Error("Failed to generate recipe. Please try again.");
    }
}
