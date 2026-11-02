// ==========================================================================
// MERCADO LIBRE - UNIFIED SALES & E-COMMERCE API CLIENT
// ==========================================================================

const API_BASE_URL = 'http://localhost:8080/api';
const DUMMY_API_URL = 'https://dummyjson.com';
const COP_MULTIPLIER = 4000; // Realistic conversion for Colombian Peso pricing

// Core HTTP Client with Auth Interceptor (Spring Boot Backend)
const httpClient = {
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const token = localStorage.getItem('token');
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
            const timeoutId = setTimeout(() => controller.abort(), 2000); // 2s timeout for local backend
            const response = await fetch(url, { ...config, signal: controller.signal });
            clearTimeout(timeoutId);
            
            if (response.status === 401) {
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
            // Backend offline or error
            return null;
        }
    },

    get(endpoint) { return this.request(endpoint, { method: 'GET' }); },
    post(endpoint, body) { return this.request(endpoint, { method: 'POST', body: JSON.stringify(body) }); },
    put(endpoint, body) { return this.request(endpoint, { method: 'PUT', body: JSON.stringify(body) }); },
    delete(endpoint) { return this.request(endpoint, { method: 'DELETE' }); }
};

// ==========================================================================
// UNIFIED SALES API (LIVE E-COMMERCE WITH RESILIENT FALLBACK)
// ==========================================================================
const salesApi = {
    // Curated high-quality fallback products for offline resilience
    fallbackProducts: [
        {
            id: 'ml-1',
            title: 'Silla Presidente Ergonómica Bahia Gris Espuma de Alta Densidad',
            price: 600219,
            originalPrice: 920000,
            discount: '34% OFF',
            rating: 4.8,
            sold: 840,
            image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=600&q=80',
            images: [
                'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=800&q=80',
                'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=800&q=80'
            ],
            category: 'home',
            brand: 'Bahia Ergonomics',
            stock: 25,
            description: 'Silla ergonómica ejecutiva con soporte lumbar ajustable, brazos 3D, reclinación hasta 135 grados y base de aluminio reforzada. Ideal para jornadas de trabajo de más de 8 horas.',
            isFull: true
        },
        {
            id: 'ml-2',
            title: 'Silla Escritorio Ergonómica Magnux Mx2015 Negro Soporte Lumbar',
            price: 299900,
            originalPrice: 1066633,
            discount: '71% OFF',
            rating: 4.6,
            sold: 1450,
            image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=600&q=80',
            images: ['https://images.unsplash.com/photo-1592078615290-033ee584e267?w=800&q=80'],
            category: 'home',
            brand: 'Magnux',
            stock: 40,
            description: 'Diseño anatómico transpirable con respaldo de malla de alta resistencia y pistón de gas clase 4 certificado por SGS.',
            isFull: true
        },
        {
            id: 'ml-3',
            title: 'Audífonos Bluetooth Sony WH-1000XM4 Noise Cancelling Negro',
            price: 1499900,
            originalPrice: 2499900,
            discount: '40% OFF',
            rating: 4.9,
            sold: 3200,
            image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&q=80',
            images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&q=80'],
            category: 'technology',
            brand: 'Sony',
            stock: 15,
            description: 'Cancelación de ruido líder en la industria con tecnología de sensor de ruido dual y procesador HD Noise Cancelling QN1. Batería de 30 horas.',
            isFull: true
        },
        {
            id: 'ml-4',
            title: 'Silla Gamer Ergonómica Libitium Reclinable Con Cojines',
            price: 559900,
            originalPrice: 789900,
            discount: '29% OFF',
            rating: 4.7,
            sold: 910,
            image: 'https://images.unsplash.com/photo-1598300056393-4aac492f4344?w=600&q=80',
            images: ['https://images.unsplash.com/photo-1598300056393-4aac492f4344?w=800&q=80'],
            category: 'home',
            brand: 'Libitium',
            stock: 32,
            description: 'Silla de gaming en cuero sintético premium de alta durabilidad, reclinable a 180°, almohadillas cervical y lumbar desmontables.',
            isFull: false
        },
        {
            id: 'ml-5',
            title: 'Reloj Inteligente Amazfit GTR 4 Pantalla AMOLED GPS 14 Días',
            price: 689000,
            originalPrice: 949000,
            discount: '27% OFF',
            rating: 4.8,
            sold: 670,
            image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
            images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'],
            category: 'technology',
            brand: 'Amazfit',
            stock: 18,
            description: 'Smartwatch deportivo con sensor biométrico BioTracker 4.0, más de 150 modos deportivos, llamadas Bluetooth y resistencia al agua 5 ATM.',
            isFull: true
        },
        {
            id: 'ml-12',
            title: 'Notebook Lenovo Slim 3 15.6" Intel Core i5 16GB RAM 512GB SSD',
            price: 1405530,
            originalPrice: 2271286,
            discount: '38% OFF',
            rating: 4.7,
            sold: 430,
            image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80',
            images: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80'],
            category: 'laptops',
            brand: 'Lenovo',
            stock: 12,
            description: 'Laptop ultradelgada con pantalla FHD antirreflejo, procesador Intel Core i5 de última generación, almacenamiento SSD ultrarrápido NVMe y Windows 11.',
            isFull: true
        },
        {
            id: 'ml-13',
            title: 'Portátil Asus X1504va Intel Core i5 1334u 12GB RAM 512GB SSD',
            price: 1849900,
            originalPrice: 3120900,
            discount: '40% OFF',
            rating: 4.8,
            sold: 520,
            image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600&q=80',
            images: ['https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&q=80'],
            category: 'laptops',
            brand: 'Asus',
            stock: 20,
            description: 'Elegante y potente portátil Asus Vivobook con teclado antimicrobiano, bisagra plana de 180 grados y carga rápida del 60% en 49 minutos.',
            isFull: true
        },
        {
            id: 'ml-14',
            title: 'Portátil HP 255 G10 Ryzen 3 7320u 16GB RAM 256GB SSD Full HD',
            price: 1699900,
            originalPrice: 2399000,
            discount: '29% OFF',
            rating: 4.6,
            sold: 380,
            image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=600&q=80',
            images: ['https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&q=80'],
            category: 'laptops',
            brand: 'HP',
            stock: 16,
            description: 'Computador portátil corporativo y educativo de alto rendimiento con procesador AMD Ryzen Serie 7000 y conectividad Wi-Fi 6.',
            isFull: false
        },
        {
            id: 'ml-15',
            title: 'Portátil HP Victus 15 Gamer Ryzen 7 8GB RAM 512GB SSD RTX 3050',
            price: 2699000,
            originalPrice: 4599000,
            discount: '41% OFF',
            rating: 4.9,
            sold: 690,
            image: 'https://images.unsplash.com/photo-1593640495253-23196b27a87f?w=600&q=80',
            images: ['https://images.unsplash.com/photo-1593640495253-23196b27a87f?w=800&q=80'],
            category: 'laptops',
            brand: 'HP',
            stock: 9,
            description: 'Laptop para videojuegos con tarjeta gráfica dedicada NVIDIA GeForce RTX 3050, pantalla de 144Hz IPS y sistema de refrigeración optimizado OMEN Tempest.',
            isFull: true
        },
        {
            id: 'ml-16',
            title: 'Lenovo LOQ Gamer RTX 4050 Intel Core i7 16GB RAM 512GB SSD',
            price: 3399900,
            originalPrice: 4439900,
            discount: '23% OFF',
            rating: 5.0,
            sold: 290,
            image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&q=80',
            images: ['https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=80'],
            category: 'laptops',
            brand: 'Lenovo',
            stock: 7,
            description: 'Poder puro para creadores de contenido y gamers con chip Lenovo AI Engine+, teclado retroiluminado RGB de 4 zonas y audio Nahimic 3D.',
            isFull: true
        }
    ],

    // Transforms any external API object into a clean standard Mercado Libre product
    transformProduct(p) {
        if (!p) return null;
        
        // Handle local Spring Boot product
        if (p.sku && !p.thumbnail) {
            const priceVal = typeof p.price === 'number' ? p.price : 100000;
            return {
                id: p.id || Math.random().toString(),
                title: p.name || 'Producto de Catálogo',
                price: priceVal,
                originalPrice: Math.round(priceVal * 1.3),
                discount: '25% OFF',
                rating: (Math.random() * 0.8 + 4.2).toFixed(1),
                sold: Math.floor(Math.random() * 800) + 50,
                image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
                images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'],
                category: 'general',
                brand: 'Mercado Libre Oficial',
                stock: p.stockQuantity || 20,
                description: p.description || 'Producto disponible en inventario nacional.',
                isFull: true
            };
        }

        // Handle DummyJSON live e-commerce product
        const copPrice = Math.round(p.price * COP_MULTIPLIER);
        const discountPct = Math.round(p.discountPercentage || 15);
        const originalPrice = Math.round(copPrice / (1 - discountPct / 100));

        return {
            id: p.id,
            title: p.title,
            price: copPrice,
            originalPrice: originalPrice,
            discount: `${discountPct}% OFF`,
            rating: p.rating ? p.rating.toFixed(1) : '4.7',
            sold: Math.floor(Math.random() * 900) + 120,
            image: p.thumbnail || (p.images && p.images[0]) || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
            images: p.images && p.images.length ? p.images : [p.thumbnail],
            category: p.category || 'general',
            brand: p.brand || 'Marca Verificada',
            stock: p.stock || 25,
            description: p.description || 'Garantía oficial y envío inmediato asegurado.',
            isFull: (p.id % 2 === 0)
        };
    },

    // Category normalization map from Spanish / friendly names to DummyJSON categories
    normalizeCategory(cat) {
        if (!cat) return '';
        const c = cat.toLowerCase().trim();
        const categoryMap = {
            'technology': 'smartphones',
            'tecnologia': 'smartphones',
            'celulares': 'smartphones',
            'laptops': 'laptops',
            'computacion': 'laptops',
            'fashion': 'womens-dresses',
            'moda': 'womens-dresses',
            'ropa': 'mens-shirts',
            'supermarket': 'groceries',
            'supermercado': 'groceries',
            'home': 'furniture',
            'hogar': 'furniture',
            'muebles': 'furniture',
            'beauty': 'skincare',
            'belleza': 'skincare',
            'perfumes': 'fragrances',
            'vehicles': 'motorcycle',
            'vehiculos': 'motorcycle',
            'autos': 'automotive',
            'automotive': 'automotive'
        };
        return categoryMap[c] || c;
    },

    // Fetch products with multi-tier fallback
    async getProducts({ category, query, limit = 20 } = {}) {
        const normalizedCategory = category ? this.normalizeCategory(category) : null;

        try {
            // Tier 1: Try Local Spring Boot Backend first
            const localData = await httpClient.get('/products');
            if (localData && Array.isArray(localData) && localData.length > 0) {
                let filtered = localData;
                if (query) {
                    const q = query.toLowerCase();
                    filtered = filtered.filter(p => (p.name || '').toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q));
                }
                if (filtered.length > 0) {
                    return filtered.slice(0, limit).map(p => this.transformProduct(p));
                }
            }
        } catch (e) {
            // proceed to Tier 2
        }

        try {
            // Tier 2: Live Global Sales API (DummyJSON)
            let endpoint = `${DUMMY_API_URL}/products?limit=${limit}`;
            if (query) {
                endpoint = `${DUMMY_API_URL}/products/search?q=${encodeURIComponent(query)}&limit=${limit}`;
            } else if (normalizedCategory) {
                endpoint = `${DUMMY_API_URL}/products/category/${encodeURIComponent(normalizedCategory)}?limit=${limit}`;
            }

            const response = await fetch(endpoint);
            if (response.ok) {
                const data = await response.json();
                if (data && data.products && data.products.length > 0) {
                    return data.products.map(p => this.transformProduct(p));
                }
            }
        } catch (err) {
            console.warn('API Remota no disponible. Usando catálogo integrado:', err);
        }

        // Tier 3: Curated Fallback
        let results = [...this.fallbackProducts];
        if (query) {
            const q = query.toLowerCase();
            results = results.filter(p => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
        } else if (category) {
            const c = category.toLowerCase();
            results = results.filter(p => (p.category || '').toLowerCase().includes(c));
        }
        return results.slice(0, limit);
    },

    // Category specific helper
    async getProductsByCategory(category, limit = 20) {
        return await this.getProducts({ category, limit });
    },

    // Get Flash Deals for homepage
    async getFlashDeals(limit = 5) {
        try {
            const products = await this.getProducts({ limit: 15 });
            if (products && products.length >= limit) return products.slice(0, limit);
        } catch (e) {}
        return this.fallbackProducts.slice(0, limit);
    },

    // Get Laptops & Tech products for homepage
    async getTechProducts(limit = 5) {
        try {
            const laptops = await this.getProducts({ category: 'laptops', limit: 8 });
            if (laptops && laptops.length >= limit) return laptops.slice(0, limit);
        } catch (e) {}
        return this.fallbackProducts.filter(p => p.category === 'laptops').slice(0, limit);
    },

    // Search query products
    async searchProducts(query) {
        if (!query || !query.trim()) return await this.getProducts({ limit: 30 });
        return await this.getProducts({ query: query.trim(), limit: 40 });
    },

    // Get single product by ID (handles string ML IDs, numbers, and fallback)
    async getProductById(id) {
        if (!id) return this.fallbackProducts[0];
        
        const idStr = id.toString();

        // 1. Check fallback list (e.g. 'ml-1' or 1)
        const foundFallback = this.fallbackProducts.find(p => 
            p.id.toString() === idStr || 
            p.id.toString() === `ml-${idStr}` ||
            idStr === `ml-${p.id}`
        );
        if (foundFallback) return foundFallback;

        // 2. Try Live API if numeric
        const numericId = parseInt(idStr.replace(/\D/g, ''), 10);
        if (!isNaN(numericId) && numericId > 0 && numericId <= 200) {
            try {
                const res = await fetch(`${DUMMY_API_URL}/products/${numericId}`);
                if (res.ok) {
                    const data = await res.json();
                    return this.transformProduct(data);
                }
            } catch (e) {}
        }

        // 3. Fallback: return product constructed cleanly or first fallback
        return this.fallbackProducts[0];
    },

    // Orders Management (Simulates checkout API & stores in localStorage)
    createOrder(orderData) {
        const orders = this.getUserOrders();
        const newOrder = {
            id: 'ML-' + Math.floor(10000000 + Math.random() * 90000000),
            date: new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' }),
            timestamp: Date.now(),
            items: orderData.items || [],
            total: orderData.total || 0,
            status: 'En preparación',
            deliveryDate: 'Llega en 24 a 48 horas',
            trackingNumber: 'CO' + Math.floor(100000000 + Math.random() * 900000000) + 'ML',
            shippingAddress: orderData.address || localStorage.getItem('meli_saved_location') || 'Bogotá D.C., Colombia'
        };

        orders.unshift(newOrder);
        localStorage.setItem('meli_user_orders', JSON.stringify(orders));
        
        // Also fire background POST to Spring Boot if online
        httpClient.post('/orders', newOrder).catch(() => {});
        return newOrder;
    },

    getUserOrders() {
        try {
            const stored = localStorage.getItem('meli_user_orders');
            if (stored) return JSON.parse(stored);
        } catch (e) {}

        // Default initial demo order so the user sees a real active purchase!
        const initialOrders = [
            {
                id: 'ML-93821740',
                date: 'Hoy',
                timestamp: Date.now() - 3600000,
                status: 'En camino',
                deliveryDate: 'Llega hoy antes de las 6:00 PM',
                trackingNumber: 'CO948271034ML',
                shippingAddress: 'Bogotá D.C., Colombia',
                total: 600219,
                items: [
                    {
                        id: 'ml-1',
                        title: 'Silla Presidente Ergonómica Bahia Gris Espuma de Alta Densidad',
                        price: 600219,
                        quantity: 1,
                        image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=500&q=80'
                    }
                ]
            }
        ];
        localStorage.setItem('meli_user_orders', JSON.stringify(initialOrders));
        return initialOrders;
    },

    // Format currency in COP
    formatCurrency(amount) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(amount || 0);
    }
};

// Expose globally to window (browser) and exports (node/testing)
if (typeof window !== 'undefined') {
    window.salesApi = salesApi;
    window.httpClient = httpClient;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { salesApi, httpClient };
}
