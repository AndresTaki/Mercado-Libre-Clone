// ==========================================================================
// MERCADO LIBRE - UNIFIED SALES & E-COMMERCE API CLIENT (MCO COLOMBIA)
// Integrates with Mercado Libre Sales API, Catalog Engine & Local Spring Boot
// ==========================================================================

const API_BASE_URL = 'http://localhost:8080/api';

// Core HTTP Client with Auth Interceptor (Spring Boot Backend optional connector)
const httpClient = {
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const config = { ...options, headers };

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 1200); // 1.2s timeout for local backend
            const response = await fetch(url, { ...config, signal: controller.signal });
            clearTimeout(timeoutId);
            
            if (response.status === 401 && typeof window !== 'undefined') {
                localStorage.removeItem('token');
                window.location.href = window.location.pathname.includes('/pages/') ? '../../index.html' : 'index.html';
                throw new Error('Unauthorized');
            }
            
            const data = await response.json().catch(() => null);
            if (!response.ok) {
                throw new Error(data?.message || 'Error en la petición');
            }
            return data;
        } catch (error) {
            // Local backend offline or timed out; will seamlessly use Mercado Libre Catalog API
            return null;
        }
    },

    get(endpoint) { return this.request(endpoint, { method: 'GET' }); },
    post(endpoint, body) { return this.request(endpoint, { method: 'POST', body: JSON.stringify(body) }); },
    put(endpoint, body) { return this.request(endpoint, { method: 'PUT', body: JSON.stringify(body) }); },
    delete(endpoint) { return this.request(endpoint, { method: 'DELETE' }); }
};

// ==========================================================================
// UNIFIED SALES API (OFFICIAL MERCADO LIBRE ENGINE)
// ==========================================================================
const salesApi = {
    // Reference to meliApi engine
    getMeliApi() {
        if (typeof window !== 'undefined' && window.meliApi) return window.meliApi;
        if (typeof global !== 'undefined' && global.meliApi) return global.meliApi;
        try {
            if (typeof require !== 'undefined') {
                const m = require('./meli-api.js');
                if (m && m.meliApi) return m.meliApi;
            }
        } catch (e) {}
        return null;
    },

    // Reference to current active catalog
    getCatalog() {
        let list = [];
        if (typeof window !== 'undefined' && window.MELI_CATALOG) list = window.MELI_CATALOG;
        else if (typeof global !== 'undefined' && global.MELI_CATALOG) list = global.MELI_CATALOG;
        else {
            try {
                if (typeof require !== 'undefined') {
                    const c = require('./catalog.js');
                    if (c && c.MELI_CATALOG) list = c.MELI_CATALOG;
                }
            } catch (e) {}
        }

        if (typeof localStorage !== 'undefined') {
            try {
                const custom = JSON.parse(localStorage.getItem('meli_custom_products') || '[]');
                if (Array.isArray(custom) && custom.length > 0) {
                    return [...custom, ...list];
                }
            } catch (e) {}
        }
        return list;
    },

    // Fallback products getter for backward compatibility
    get fallbackProducts() {
        return this.getCatalog().slice(0, 12);
    },

    // Fetch products with search, category, and limit
    async getProducts({ category, query, limit = 50, offset = 0, sort = 'relevance' } = {}) {
        // 1. Try local Spring Boot backend if available
        try {
            const localData = await httpClient.get('/products');
            if (localData && Array.isArray(localData) && localData.length > 0) {
                let filtered = localData;
                if (query) {
                    const q = query.toLowerCase();
                    filtered = filtered.filter(p => (p.name || '').toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q));
                }
                if (filtered.length > 0) {
                    return filtered.slice(0, limit).map(p => this.transformBackendProduct(p));
                }
            }
        } catch (e) {}

        // 2. Query Mercado Libre Catalog API
        const meli = this.getMeliApi();
        if (meli) {
            const searchRes = await meli.search({
                q: query,
                category: category,
                limit: limit,
                offset: offset,
                sort: sort
            });
            return searchRes.results;
        }

        // 3. Direct catalog fallback
        const catalog = this.getCatalog();
        let list = [...catalog];
        if (query) {
            const q = query.toLowerCase();
            list = list.filter(p => p.title.toLowerCase().includes(q) || (p.brand && p.brand.toLowerCase().includes(q)));
        }
        if (category) {
            const meli = this.getMeliApi();
            const map = (meli && meli.CATEGORY_MAP) ? meli.CATEGORY_MAP : {
                'tecnologia': 'technology', 'moda': 'fashion', 'supermercado': 'supermarket',
                'hogar': 'home', 'electro': 'appliances', 'electrodomesticos': 'appliances',
                'deportes': 'sports', 'belleza': 'beauty', 'vehiculos': 'vehicles',
                'herramientas': 'tools', 'juegos': 'toys', 'juguetes': 'toys', 'mascotas': 'pets'
            };
            const raw = category.toLowerCase().trim();
            const norm = map[raw] || raw;
            list = list.filter(p => {
                const c = (p.category || '').toLowerCase();
                const sub = (p.subcategory || '').toLowerCase();
                return c === norm || c === raw || sub === norm || sub === raw || c.includes(norm) || sub.includes(norm) || c.includes(raw) || sub.includes(raw);
            });
            if (list.length === 0) {
                list = catalog.filter(p => `${p.title} ${p.brand || ''} ${p.category || ''} ${p.subcategory || ''}`.toLowerCase().includes(raw) || `${p.title} ${p.brand || ''} ${p.category || ''} ${p.subcategory || ''}`.toLowerCase().includes(norm));
            }
        }
        return list.slice(0, limit);
    },

    // Query products by specific category
    async getProductsByCategory(category, limit = 40) {
        return await this.getProducts({ category, limit });
    },

    // Search query products
    async searchProducts(query) {
        if (!query || !query.trim()) return await this.getProducts({ limit: 40 });
        return await this.getProducts({ query: query.trim(), limit: 50 });
    },

    // Flash deals for homepage
    async getFlashDeals(limit = 6) {
        const meli = this.getMeliApi();
        if (meli) return await meli.getFlashDeals(limit);
        return this.getCatalog().slice(0, limit);
    },

    // Technology and laptops for homepage
    async getTechProducts(limit = 6) {
        const meli = this.getMeliApi();
        if (meli) return await meli.getTechProducts(limit);
        return this.getCatalog().filter(p => p.category === 'technology').slice(0, limit);
    },

    // Single product by ID
    async getProductById(id) {
        const meli = this.getMeliApi();
        if (meli) {
            return await meli.getItem(id);
        }
        const catalog = this.getCatalog();
        return catalog.find(p => p.id === id || p.aliasId === id) || catalog[0] || null;
    },

    // Transform backend Spring Boot model to standard product
    transformBackendProduct(p) {
        const priceVal = typeof p.price === 'number' ? p.price : 100000;
        return {
            id: p.id || Math.random().toString(),
            title: p.name || 'Producto de Catálogo',
            price: priceVal,
            originalPrice: Math.round(priceVal * 1.25),
            discount: '20% OFF',
            rating: 4.8,
            sold: 340,
            image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=80',
            images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1000&q=80'],
            category: 'general',
            brand: 'Mercado Libre Oficial',
            stock: p.stockQuantity || 20,
            description: p.description || 'Producto disponible en inventario nacional.',
            isFull: true,
            freeShipping: true,
            deliveryDate: 'Llega gratis mañana',
            specs: { 'Marca': 'Oficial', 'Estado': 'Nuevo' },
            boxContents: [p.name, 'Garantía oficial'],
            seller: { name: 'Tienda Oficial Mercado Libre', badge: 'MercadoLíder Platinum', rating: '5.0' },
            qa: []
        };
    },

    // Currency Formatter
    formatCurrency(amount) {
        const meli = this.getMeliApi();
        if (meli) return meli.formatCurrency(amount);
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(amount || 0);
    },

    // Create Order
    createOrder(orderData) {
        const meli = this.getMeliApi();
        if (meli) return meli.createOrder(orderData);
        return {
            id: 'ML-' + Math.floor(10000000 + Math.random() * 90000000),
            date: 'Hoy',
            items: orderData.items || [],
            total: orderData.total || 0,
            status: 'En preparación'
        };
    },

    // Get User Orders
    getUserOrders() {
        const meli = this.getMeliApi();
        if (meli) return meli.getUserOrders();
        return [];
    }
};

// Expose globally to window, global and modules
if (typeof window !== 'undefined') {
    window.salesApi = salesApi;
    window.httpClient = httpClient;
}
if (typeof global !== 'undefined') {
    global.salesApi = salesApi;
    global.httpClient = httpClient;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { salesApi, httpClient };
}
