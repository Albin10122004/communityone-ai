// src/ai/gemini.js
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

let genAI = null;

if (API_KEY) {
    genAI = new GoogleGenerativeAI(API_KEY);
} else {
    console.error("Gemini API Key is missing! AI features will not work.");
}

export const getGeminiModel = (modelName = "gemini-1.5-flash") => {
    if (!genAI) throw new Error("Gemini AI not initialized");
    return genAI.getGenerativeModel({ model: modelName });
};
