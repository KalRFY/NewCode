const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const { retrieveRoomContext, saveRoomFileUsages } = require('../services/retrievalService');

router.post('/', async (req, res, next) => {
    try {
        const { messages, model, systemPrompt, files, sessionId } = req.body;

        if (!messages || messages.length === 0) {
            return res.status(400).json({ error: 'No messages provided' });
        }

        // Check API Keys
        if (model && model.startsWith('gpt-')) {
            if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
                return res.status(400).json({ error: 'OpenAI API key belum dikonfigurasi. Silakan isi OPENAI_API_KEY di file .env backend.' });
            }
        } else {
            // Default to Gemini check
            if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
                return res.status(400).json({ error: 'Gemini API key belum dikonfigurasi. Silakan isi GEMINI_API_KEY di file .env backend.' });
            }
        }

        // Process file attachments (if any)
        // In Phase 2, the frontend might send raw text content or file URLs.
        // For this endpoint, we expect `files` to be an array of { name, mimeType, content, buffer }
        const processedFiles = files || [];

        const lastUserMessage = messages[messages.length - 1]?.content || '';
        const retrieved = await retrieveRoomContext({
            sessionId,
            query: lastUserMessage
        });

        const fullResponse = await aiService.streamChat({
            messages,
            model,
            systemPrompt,
            files: processedFiles,
            retrievedContext: retrieved.contextText
        }, res);

        saveRoomFileUsages({
            sessionId,
            userMessage: lastUserMessage,
            model,
            chunks: retrieved.chunks,
            responsePreview: fullResponse
        }).catch((error) => {
            console.warn('Room file usage logging failed:', error.message);
        });

    } catch (error) {
        next(error); // Pass to global error handler
    }
});

router.post('/generate-title', async (req, res, next) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }
        
        const title = await aiService.generateTitle(message);
        res.json({ title });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
