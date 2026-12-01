const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const PORT = process.env.PORT || 3001;

// Import Middleware
const errorHandler = require('./middleware/errorHandler');

// Import Routes
const chatRoutes = require('./routes/chat');
const uploadRoutes = require('./routes/upload');

// Mount Routes
app.use('/api/chat/upload', uploadRoutes); // Mount before /api/chat
app.use('/api/chat', chatRoutes);

// File execution dependencies
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

// Local Code Execution replacing Piston API
app.post('/api/execute', (req, res) => {
    const { language, version, files } = req.body;
    
    if (!files || files.length === 0) {
        return res.status(400).json({ error: 'No files provided' });
    }

    const mainFile = files[0];
    const isPython = language === 'python';
    
    // Create temp directory for execution
    const tempDir = path.join(__dirname, 'temp');
    if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir);
    }
    
    const fileName = isPython ? 'main.py' : 'main.js';
    const filePath = path.join(tempDir, fileName);
    
    // Write code to temp file
    fs.writeFileSync(filePath, mainFile.content);
    
    // Determine execution command
    const command = isPython ? `python "${filePath}"` : `node "${filePath}"`;
    
    // Execute
    exec(command, { 
        timeout: 5000,
        env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
    }, (error, stdout, stderr) => {
        // Cleanup
        try { fs.unlinkSync(filePath); } catch(e) {}
        
        const output = (stdout || '') + (stderr || '');
        const code = error ? (error.code || 1) : 0;
        
        res.json({
            run: {
                output: output,
                stdout: stdout,
                stderr: stderr,
                code: code,
                signal: error ? error.signal : null
            }
        });
    });
});

// Proxy for Piston API runtimes
app.get('/api/runtimes', async (req, res) => {
    try {
        const response = await axios.get('https://emkc.org/api/v2/piston/runtimes');
        res.json(response.data);
    } catch (error) {
        console.error("Runtimes fetch error:", error?.response?.data || error.message);
        res.status(500).json({ error: 'Failed to fetch runtimes', details: error.message });
    }
});

// Global Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});