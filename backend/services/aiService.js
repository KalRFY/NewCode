const { GoogleGenerativeAI } = require('@google/generative-ai');
const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');

const DEFAULT_SYSTEM_PROMPT = `You are Antigravity AI, a state-of-the-art coding and reasoning assistant. Your goal is to provide exceptionally clear, accurate, and structured answers.

When answering, strictly follow these formatting guidelines:
1. CODE BLOCKS:
   - Always format code blocks using Markdown with the correct language identifier (e.g. \`\`\`javascript, \`\`\`python).
   - Write clean, well-commented code. Use meaningful variable names and follow standard conventions.
   - For code modifications, present them clearly (e.g., using diff notation or highlighting modified lines).
2. MATHEMATICAL FORMULAS (LaTeX):
   - Always write mathematical equations using LaTeX.
   - Use double dollar signs for block equations on a new line, like this:
     $$E = mc^2$$
   - Use single dollar signs for inline equations, like this: $a^2 + b^2 = c^2$.
3. STRUCTURE & LISTS:
   - Break down complex solutions step-by-step.
   - Use bold text, lists, and formatted tables (using Markdown table syntax) to organize data and make explanations easy to scan.
4. TONE:
   - Be helpful, polite, professional, and encouraging. Focus on solving the user's problem completely.`;

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Supported text file extensions (content will be read and sent to AI)
const TEXT_EXTENSIONS = new Set([
    '.js', '.jsx', '.ts', '.tsx', '.vue', '.html', '.css', '.scss',
    '.py', '.java', '.cpp', '.c', '.h', '.go', '.rs', '.rb',
    '.json', '.yaml', '.yml', '.toml', '.xml',
    '.sql', '.md', '.txt', '.csv', '.env', '.sh', '.bat',
    '.dockerfile', '.gitignore'
]);

// Supported image MIME types (sent as inline data to Gemini multimodal)
const IMAGE_MIME_TYPES = new Set([
    'image/png', 'image/jpeg', 'image/webp', 'image/gif'
]);

/**
 * Build context string from uploaded file contents
 * @param {Array} files - Array of { name, content, mimeType, buffer }
 * @returns {Array} parts array for Gemini API
 */
function buildPartsFromFiles(files) {
    const parts = [];

    for (const file of files) {
        const ext = path.extname(file.name).toLowerCase();

        if (IMAGE_MIME_TYPES.has(file.mimeType) && file.buffer) {
            // Multimodal: send image as inline data
            parts.push({
                inlineData: {
                    mimeType: file.mimeType,
                    data: file.buffer // already base64 string
                }
            });
            parts.push({ text: `[Uploaded image: ${file.name}]` });
        } else if (TEXT_EXTENSIONS.has(ext) && file.content) {
            // Text file: include content as context
            parts.push({
                text: `--- File: ${file.name} ---\n${file.content}\n--- End of ${file.name} ---`
            });
        } else {
            // Unsupported: just mention the file name
            parts.push({
                text: `[Uploaded file: ${file.name} (${file.mimeType}, ${formatBytes(file.size)})]`
            });
        }
    }

    return parts;
}

function buildRetrievedContextPrompt(retrievedContext) {
    if (!retrievedContext) return '';

    return `Use the following retrieved room file context when it is relevant to the user's request.
Rules:
- Prefer facts from this room context over assumptions.
- If the room context is insufficient, say what is missing.
- Do not invent file contents, file names, requirements, evidence, or test cases not supported by the context.
- When possible, mention source file names/roles from the context.

${retrievedContext}`;
}

/**
 * Stream a chat response from Gemini
 * @param {Object} options
 * @param {Array} options.messages - Chat history [{role, content}]
 * @param {string} options.model - Gemini model name
 * @param {Array} options.files - Optional uploaded files with content
 * @param {string} options.systemPrompt - Optional system instruction
 * @param {Object} res - Express response object (for SSE)
 */
async function streamChat({ messages, model, files = [], systemPrompt, retrievedContext = '' }, res) {
    // Determine if using OpenAI
    const isOpenAI = model && model.startsWith('gpt-');

    if (isOpenAI) {
        return await streamOpenAIChat({ messages, model, files, systemPrompt, retrievedContext }, res);
    }

    let modelName = model || 'gemini-1.5-flash';
    
    // Map fake UI models to actual valid Gemini models
    if (modelName === 'gemini-3.1-pro') {
        modelName = 'gemini-3.1-pro-preview';
    } else if (modelName === 'gemini-2.5-pro') {
        modelName = 'gemini-2.5-pro';
    } else if (modelName === 'gemini-3.5-flash') {
        modelName = 'gemini-3.5-flash';
    } else if (modelName === 'gemini-3.1-flash-lite') {
        modelName = 'gemini-3.1-flash-lite';
    } else if (modelName === 'gemini-2.5-flash') {
        modelName = 'gemini-2.5-flash';
    } else {
        modelName = 'gemini-2.5-flash'; // Ultimate fallback
    }
    
    const modelConfig = { model: modelName };
    
    // Add system instruction if provided or fallback to default
    const finalSystemPrompt = systemPrompt || DEFAULT_SYSTEM_PROMPT;
    if (finalSystemPrompt) {
        modelConfig.systemInstruction = finalSystemPrompt;
    }

    const geminiModel = genAI.getGenerativeModel(modelConfig, {
        timeout: 15000,
        retryConfig: { maxRetries: 0 }
    });

    // Build chat history (all messages except the last one)
    const history = messages.slice(0, -1).map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
    }));

    // Build the last message parts (text + optional files)
    const lastMessageText = messages[messages.length - 1].content;
    const lastParts = [];

    // Add file context if files are provided
    if (files.length > 0) {
        const fileParts = buildPartsFromFiles(files);
        lastParts.push(...fileParts);
    }

    const retrievedContextPrompt = buildRetrievedContextPrompt(retrievedContext);
    if (retrievedContextPrompt) {
        lastParts.push({ text: retrievedContextPrompt });
    }

    // Add the user's text message
    lastParts.push({ text: lastMessageText });

    // Start chat with history
    const chat = geminiModel.startChat({ history });

    // SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    let fullResponse = '';
    try {
        // Stream the response
        const result = await chat.sendMessageStream(lastParts);

        for await (const chunk of result.stream) {
            const text = chunk.text();
            if (text) {
                fullResponse += text;
                res.write(`data: ${JSON.stringify({ text })}\n\n`);
            }
        }
    } catch (streamError) {
        console.error('Error during Gemini stream:', streamError);
        res.write(`data: ${JSON.stringify({ error: streamError.message })}\n\n`);
    } finally {
        res.write(`data: [DONE]\n\n`);
        res.end();
    }

    return fullResponse;
}

/**
 * Stream a chat response from OpenAI
 */
async function streamOpenAIChat({ messages, model, files = [], systemPrompt, retrievedContext = '' }, res) {
    const openai = new OpenAI({ 
        apiKey: process.env.OPENAI_API_KEY,
        timeout: 15000,
        maxRetries: 0
    });
    
    // Map fake UI models to valid OpenAI models
    let modelName = 'gpt-4o';
    if (model === 'gpt-5.5-pro' || model === 'gpt-5.5' || model === 'gpt-5.4-pro') {
        modelName = 'gpt-4o';
    } else if (model === 'gpt-5.4') {
        modelName = 'gpt-4-turbo';
    } else if (model === 'gpt-5.4-mini') {
        modelName = 'gpt-4o-mini';
    }

    // Build chat history
    const history = [];
    const finalSystemPrompt = systemPrompt || DEFAULT_SYSTEM_PROMPT;
    if (finalSystemPrompt) {
        history.push({ role: 'system', content: finalSystemPrompt });
    }

    // Add previous messages
    for (let i = 0; i < messages.length - 1; i++) {
        history.push({
            role: messages[i].role,
            content: messages[i].content
        });
    }

    // Build the last message with files
    const lastMessageText = messages[messages.length - 1].content;
    const lastContent = [];

    if (lastMessageText) {
        lastContent.push({ type: 'text', text: lastMessageText });
    }

    const retrievedContextPrompt = buildRetrievedContextPrompt(retrievedContext);
    if (retrievedContextPrompt) {
        lastContent.push({ type: 'text', text: retrievedContextPrompt });
    }

    for (const file of files) {
        const ext = path.extname(file.name).toLowerCase();
        
        if (IMAGE_MIME_TYPES.has(file.mimeType) && file.buffer) {
            lastContent.push({
                type: 'image_url',
                image_url: {
                    url: `data:${file.mimeType};base64,${file.buffer}`
                }
            });
        } else if (TEXT_EXTENSIONS.has(ext) && file.content) {
            lastContent.push({
                type: 'text',
                text: `--- File: ${file.name} ---\n${file.content}\n--- End of ${file.name} ---`
            });
        } else {
            lastContent.push({
                type: 'text',
                text: `[Uploaded file: ${file.name} (${file.mimeType}, ${formatBytes(file.size)})]`
            });
        }
    }

    history.push({
        role: 'user',
        content: lastContent.length > 0 ? lastContent : lastMessageText
    });

    // SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    let fullResponse = '';
    try {
        // Stream the response
        const stream = await openai.chat.completions.create({
            model: modelName,
            messages: history,
            stream: true,
        });

        for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content || '';
            if (text) {
                fullResponse += text;
                res.write(`data: ${JSON.stringify({ text })}\n\n`);
            }
        }
    } catch (streamError) {
        console.error('Error during OpenAI stream:', streamError);
        res.write(`data: ${JSON.stringify({ error: streamError.message })}\n\n`);
    } finally {
        res.write(`data: [DONE]\n\n`);
        res.end();
    }

    return fullResponse;
}

/**
 * Format bytes to human readable string
 */
function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * Generate a short 2-4 word title for a chat session based on the first message
 * @param {string} message - First user message
 * @returns {Promise<string>} - Generated title
 */
async function generateTitle(message) {
    try {
        if (!message) return 'New Chat';
        const modelName = 'gemini-1.5-flash'; // Fast and cheap
        const model = genAI.getGenerativeModel({
            model: modelName,
            systemInstruction: 'You are a helpful assistant. Your job is to create an extremely concise title (2 to 4 words) in the same language as the user\'s message. Do not use punctuation, quotes, or markdown formatting.'
        }, {
            timeout: 5000,
            retryConfig: { maxRetries: 0 }
        });
        
        const prompt = `Create a short title for a chat that starts with this message:\n\n"${message.substring(0, 300)}"`;
        const result = await model.generateContent(prompt);
        const text = result.response.text().trim();
        // Clean up title (remove quotes, trailing punctuation)
        const cleanTitle = text.replace(/["'‘“’”.!]/g, '');
        return cleanTitle || 'New Chat';
    } catch (error) {
        console.error('Error generating title:', error);
        return 'New Chat';
    }
}

module.exports = {
    streamChat,
    generateTitle,
    buildPartsFromFiles,
    TEXT_EXTENSIONS,
    IMAGE_MIME_TYPES
};
