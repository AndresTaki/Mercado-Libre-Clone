// ==========================================================================
// MERCADO LIBRE - LOCAL REST API & STATIC ASSETS SERVER
// Based on GitHub open-source Mercado Libre API implementations (julianactrl/api-mercadolibre)
// Zero-dependency pure Node.js HTTP server
// ==========================================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const { meliApi } = require('./frontend/js/meli-api.js');
const { MELI_CATALOG } = require('./frontend/js/catalog.js');

const PORT = process.env.PORT || 3000;
const FRONTEND_DIR = path.join(__dirname, 'frontend');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
    // Enable CORS for all requests
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = reqUrl.pathname;
    const searchParams = reqUrl.searchParams;

    // --------------------------------------------------------------------------
    // API ENDPOINTS (MERCADO LIBRE COMPATIBLE REST API)
    // --------------------------------------------------------------------------
    
    // 1. GET /api/search?q={query}&category={category}&limit={limit}&offset={offset}
    if (pathname === '/api/search' && req.method === 'GET') {
        const searchResults = await meliApi.search({
            q: searchParams.get('q') || '',
            category: searchParams.get('category') || '',
            limit: parseInt(searchParams.get('limit') || '50', 10),
            offset: parseInt(searchParams.get('offset') || '0', 10),
            sort: searchParams.get('sort') || 'relevance'
        });

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(searchResults));
        return;
    }

    // 2. GET /api/products or /api/items
    if ((pathname === '/api/products' || pathname === '/api/items') && req.method === 'GET') {
        const results = await meliApi.search({
            q: searchParams.get('q') || '',
            category: searchParams.get('category') || '',
            limit: parseInt(searchParams.get('limit') || '50', 10)
        });

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(results.results));
        return;
    }

    // 3. GET /api/products/:id or /api/items/:id
    const itemMatch = pathname.match(/^\/api\/(?:products|items)\/([a-zA-Z0-9_-]+)$/);
    if (itemMatch && req.method === 'GET') {
        const itemId = itemMatch[1];
        const item = await meliApi.getItem(itemId);

        if (item) {
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify(item));
        } else {
            res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: 'not_found', message: 'Item not found' }));
        }
        return;
    }

    // 4. GET /api/items/:id/description
    const descMatch = pathname.match(/^\/api\/items\/([a-zA-Z0-9_-]+)\/description$/);
    if (descMatch && req.method === 'GET') {
        const itemId = descMatch[1];
        const desc = await meliApi.getItemDescription(itemId);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(desc));
        return;
    }

    // 5. GET /api/categories
    if (pathname === '/api/categories' && req.method === 'GET') {
        const categories = meliApi.getCategories();
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(categories));
        return;
    }

    // 6. POST /api/orders
    if (pathname === '/api/orders' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const orderData = JSON.parse(body || '{}');
                const newOrder = meliApi.createOrder(orderData);
                res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify(newOrder));
            } catch (err) {
                res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ error: 'bad_request', message: err.message }));
            }
        });
        return;
    }

    // --------------------------------------------------------------------------
    // STATIC ASSETS SERVING (FRONTEND)
    // --------------------------------------------------------------------------
    let filePath = path.join(FRONTEND_DIR, pathname === '/' ? 'index.html' : pathname);

    // Normalize path to prevent directory traversal
    if (!filePath.startsWith(FRONTEND_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    // Check file existence
    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            // Try with .html extension
            const htmlPath = filePath + '.html';
            if (fs.existsSync(htmlPath)) {
                filePath = htmlPath;
            } else {
                res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end('<h1>404 - Página no encontrada</h1><p><a href="/">Volver al inicio de Mercado Libre</a></p>');
                return;
            }
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        fs.readFile(filePath, (readErr, content) => {
            if (readErr) {
                res.writeHead(500);
                res.end('Error al leer el archivo');
                return;
            }
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content);
        });
    });
});

if (require.main === module) {
    server.listen(PORT, () => {
        console.log(`=======================================================`);
        console.log(`🚀 MERCADO LIBRE CLONE & API SERVER RUNNING!`);
        console.log(`📍 Web Interface: http://localhost:${PORT}`);
        console.log(`🔎 Search API:    http://localhost:${PORT}/api/search?q=laptop`);
        console.log(`📦 Item Detail:   http://localhost:${PORT}/api/items/prod-01`);
        console.log(`📑 Categories:    http://localhost:${PORT}/api/categories`);
        console.log(`=======================================================`);
    });
}

module.exports = server;
