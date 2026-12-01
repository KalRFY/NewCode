require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
  console.log('Fetching available models...');
  // Actually, the SDK doesn't have a direct listModels without fetch. Wait, does it?
  // I will just use fetch against the REST API.
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
  const data = await response.json();
  const validModels = data.models
    .filter(m => m.supportedGenerationMethods.includes('generateContent'))
    .map(m => m.name);
  console.log(validModels);
}

listModels().catch(console.error);
