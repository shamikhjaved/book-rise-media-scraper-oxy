/**
 * Amazon Book Scraper - Proxy Server
 * Handles CORS by proxying requests to Oxylabs API
 */

const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Load environment variables
require('dotenv').config();

// ===== OXYLABS CREDENTIALS =====
const OXYLABS_USERNAME = process.env.OXYLABS_USERNAME;
const OXYLABS_PASSWORD = process.env.OXYLABS_PASSWORD;
// ================================

const OXYLABS_ENDPOINT = 'https://realtime.oxylabs.io/v1/queries';

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Serve index.html at root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Proxy endpoint for Oxylabs API
app.post('/scrape', async (req, res) => {
    try {
        const payload = req.body;

        console.log('📚 Scraping request received:', JSON.stringify(payload, null, 2));

        // Make request to Oxylabs API
        const response = await fetch(OXYLABS_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Basic ' + Buffer.from(OXYLABS_USERNAME + ':' + OXYLABS_PASSWORD).toString('base64')
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Oxylabs API error:', response.status, errorText);

            let errorMessage = `Oxylabs API error: ${response.status}`;
            if (response.status === 401) {
                errorMessage = 'Invalid Oxylabs credentials. Please update server.js with correct username/password.';
            } else if (response.status === 403) {
                errorMessage = 'Access forbidden. Your Oxylabs account may not have access to this API.';
            } else if (response.status === 429) {
                errorMessage = 'Rate limit exceeded. Please wait and try again.';
            }

            return res.status(response.status).json({ error: errorMessage });
        }

        const data = await response.json();
        console.log('✅ Scraping successful, returning data...');
        res.json(data);

    } catch (error) {
        console.error('❌ Server error:', error);
        res.status(500).json({
            error: 'Server error: ' + error.message
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║           Amazon Book Scraper Server                  ║
╠═══════════════════════════════════════════════════════╣
║  🌐 Open in browser: http://localhost:${PORT}            ║
║                                                       ║
║  ⚠️  Update OXYLABS_USERNAME and OXYLABS_PASSWORD    ║
║     in server.js with your credentials!              ║
╚═══════════════════════════════════════════════════════╝
    `);
});
