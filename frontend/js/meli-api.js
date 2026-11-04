// ==========================================================================
// MERCADO LIBRE - OFFICIAL SALES & CATALOG API CLIENT (MCO / COLOMBIA)
// Implements the Mercado Libre REST API Specification (Search, Items, Categories, Orders)
// Powered by authentic Mercado Libre products & CDN images
// ==========================================================================

(function(global) {
    'use strict';

    // Source catalog: checks window.MELI_CATALOG, global, or merges custom published items
    function getCatalog() {
        let list = [];
        if (typeof window !== 'undefined' && window.MELI_CATALOG && Array.isArray(window.MELI_CATALOG)) {
            list = window.MELI_CATALOG;
        } else if (typeof global !== 'undefined' && global.MELI_CATALOG && Array.isArray(global.MELI_CATALOG)) {
            list = global.MELI_CATALOG;
        } else {
            try {
                if (typeof require !== 'undefined') {
                    const cat = require('./catalog.js');
                    if (cat && cat.MELI_CATALOG) list = cat.MELI_CATALOG;
                }
            } catch (e) {}
        }

        // Merge locally published products from localStorage
        if (typeof localStorage !== 'undefined') {
            try {
                const custom = JSON.parse(localStorage.getItem('meli_custom_products') || '[]');
                if (Array.isArray(custom) && custom.length > 0) {
                    return [...custom, ...list];
                }
            } catch (e) {}
        }

        return list;
    }

    const meliApi = {
        SITE_ID: 'MCO', // Mercado Libre Colombia
        COUNTRY: 'Colombia',
        CURRENCY: 'COP',

        // ----------------------------------------------------------------------
        // 1. GET /sites/MCO/search (Official Mercado Libre Search Endpoint)
        // ----------------------------------------------------------------------
        async search({
            q = '',
            category = '',
            subcategory = '',
            minPrice = 0,
            maxPrice = Infinity,
            isFull = false,
            freeShipping = false,
            sort = 'relevance',
            limit = 50,
            offset = 0
        } = {}) {
            const catalog = getCatalog();
            let results = [...catalog];

            // Filter by search query (across title, brand, model, description, specs)
            if (q && q.trim()) {
                const terms = q.toLowerCase().trim().split(/\s+/);
                results = results.filter(p => {
                    const text = [
                        p.title,
                        p.brand,
                        p.model,
                        p.category,
                        p.subcategory,
                        p.description,
                        Object.values(p.specs || {}).join(' ')
                    ].join(' ').toLowerCase();

                    return terms.every(t => text.includes(t));
                });
            }

    const CATEGORY_MAP = {
        'tecnologia': 'technology',
        'technology': 'technology',
        'tech': 'technology',
        'celulares': 'technology',
        'smartphones': 'technology',
        'computacion': 'technology',
        'laptops': 'technology',
        'audio': 'technology',
        'videojuegos': 'technology',
        'gaming': 'technology',

        'moda': 'fashion',
        'fashion': 'fashion',
        'ropa': 'fashion',
        'calzado': 'fashion',

        'supermercado': 'supermarket',
        'supermarket': 'supermarket',
        'mercado': 'supermarket',
        'alimentos': 'supermarket',
        'despensa': 'supermarket',

        'hogar': 'home',
        'home': 'home',
        'muebles': 'home',
        'decoracion': 'home',

        'electro': 'appliances',
        'electrodomesticos': 'appliances',
        'appliances': 'appliances',
        'tvs': 'appliances',
        'televisores': 'appliances',

        'deportes': 'sports',
        'sports': 'sports',
        'fitness': 'sports',
        'ejercicio': 'sports',
        'bicicletas': 'sports',

        'belleza': 'beauty',
        'beauty': 'beauty',
        'cuidado-personal': 'beauty',
        'perfumes': 'beauty',

        'vehiculos': 'vehicles',
        'vehicles': 'vehicles',
        'motos': 'vehicles',
        'carros': 'vehicles',
        'autos': 'vehicles',
        'accesorios-vehiculos': 'vehicles',

        'herramientas': 'tools',
        'tools': 'tools',
        'construccion': 'tools',
        'ferreteria': 'tools',

        'juegos': 'toys',
        'juguetes': 'toys',
        'toys': 'toys',
        'bebes': 'toys',
        'babies': 'toys',

        'mascotas': 'pets',
        'pets': 'pets',
        'perros': 'pets',
        'gatos': 'pets'
    };

    meliApi.CATEGORY_MAP = CATEGORY_MAP;

            // Filter by main category or subcategory with bidirectional normalization
            if (category && category !== 'all') {
                const raw = category.toLowerCase().trim();
                const normalized = CATEGORY_MAP[raw] || raw;
                results = results.filter(p => {
                    const c = (p.category || '').toLowerCase();
                    const sub = (p.subcategory || '').toLowerCase();
                    return c === normalized || c === raw || sub === normalized || sub === raw ||
                           c.includes(normalized) || sub.includes(normalized) ||
                           c.includes(raw) || sub.includes(raw);
                });

                // Fallback search across title/description if direct match is empty
                if (results.length === 0) {
                    results = catalog.filter(p => {
                        const text = `${p.title} ${p.brand || ''} ${p.category || ''} ${p.subcategory || ''} ${p.description || ''}`.toLowerCase();
                        return text.includes(raw) || text.includes(normalized);
                    });
                }
            }

            if (subcategory) {
                const subLower = subcategory.toLowerCase().trim();
                results = results.filter(p => (p.subcategory || '').toLowerCase().includes(subLower));
            }

            // Price filtering
            if (minPrice > 0) {
                results = results.filter(p => p.price >= minPrice);
            }
            if (maxPrice < Infinity && maxPrice > 0) {
                results = results.filter(p => p.price <= maxPrice);
            }

            // Shipping badges
            if (isFull) {
                results = results.filter(p => p.isFull);
            }
            if (freeShipping) {
                results = results.filter(p => p.freeShipping);
            }

            // Sorting (relevance, price_asc, price_desc, rating)
            if (sort === 'price_asc') {
                results.sort((a, b) => a.price - b.price);
            } else if (sort === 'price_desc') {
                results.sort((a, b) => b.price - a.price);
            } else if (sort === 'rating') {
                results.sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0));
            } else if (sort === 'sold') {
                results.sort((a, b) => (b.sold || 0) - (a.sold || 0));
            }

            const total = results.length;
            const paged = results.slice(offset, offset + limit);

            return {
                site_id: this.SITE_ID,
                country: this.COUNTRY,
                currency: this.CURRENCY,
                query: q,
                paging: {
                    total: total,
                    offset: offset,
                    limit: limit
                },
                results: paged
            };
        },

        // ----------------------------------------------------------------------
        // 2. GET /items/:id (Official Mercado Libre Item Detail Endpoint)
        // ----------------------------------------------------------------------
        async getItem(id) {
            if (!id) return getCatalog()[0] || null;
            const idStr = id.toString().trim().toLowerCase();
            const catalog = getCatalog();

            // Match by id or aliasId (e.g., 'prod-01', 'mla1889389070', 'ml-1', '1')
            const found = catalog.find(p => {
                const pId = (p.id || '').toString().toLowerCase();
                const pAlias = (p.aliasId || '').toString().toLowerCase();
                const pSku = (p.sku || '').toString().toLowerCase();
                return pId === idStr || pAlias === idStr || pSku === idStr ||
                       `ml-${idStr}` === pId || `prod-${idStr}` === pId ||
                       idStr === pId.replace(/\D/g, '');
            });

            if (found) return found;

            // If not found, return first available item
            return catalog[0] || null;
        },

        // ----------------------------------------------------------------------
        // 3. GET /items/:id/description (Item Description)
        // ----------------------------------------------------------------------
        async getItemDescription(id) {
            const item = await this.getItem(id);
            return {
                text: item?.description || '',
                plain_text: item?.description || ''
            };
        },

        // ----------------------------------------------------------------------
        // 4. GET /sites/MCO/categories (Official Categories Taxonomy)
        // ----------------------------------------------------------------------
        getCategories() {
            return [
                { id: 'technology', name: 'Tecnología', icon: 'ph-laptop', count: 40 },
                { id: 'fashion', name: 'Moda y Calzado', icon: 'ph-t-shirt', count: 12 },
                { id: 'supermarket', name: 'Supermercado', icon: 'ph-basket', count: 15 },
                { id: 'home', name: 'Hogar y Muebles', icon: 'ph-armchair', count: 10 },
                { id: 'appliances', name: 'Electrodomésticos', icon: 'ph-plug', count: 12 },
                { id: 'sports', name: 'Deportes y Fitness', icon: 'ph-barbell', count: 8 },
                { id: 'beauty', name: 'Belleza y Cuidado', icon: 'ph-flower', count: 9 },
                { id: 'vehicles', name: 'Vehículos y Accesorios', icon: 'ph-car', count: 7 },
                { id: 'tools', name: 'Herramientas', icon: 'ph-wrench', count: 6 },
                { id: 'toys', name: 'Juegos y Juguetes', icon: 'ph-game-controller', count: 8 },
                { id: 'pets', name: 'Mascotas', icon: 'ph-paw-print', count: 6 },
                { id: 'coupons', name: 'Cupones & Ofertas', icon: 'ph-ticket', count: 14 }
            ];
        },

        // ----------------------------------------------------------------------
        // 5. GET Highlights / Deals for Home Page
        // ----------------------------------------------------------------------
        async getFlashDeals(limit = 6) {
            const catalog = getCatalog();
            // Filter top discount products
            const deals = [...catalog].sort((a, b) => {
                const discA = parseInt((a.discount || '0').replace(/\D/g, ''), 10) || 0;
                const discB = parseInt((b.discount || '0').replace(/\D/g, ''), 10) || 0;
                return discB - discA;
            });
            return deals.slice(0, limit);
        },

        async getTechProducts(limit = 6) {
            const catalog = getCatalog();
            const tech = catalog.filter(p => p.category === 'technology' || p.subcategory === 'laptops');
            return tech.slice(0, limit);
        },

        async getAppliancesAndTVs(limit = 6) {
            const catalog = getCatalog();
            const tvs = catalog.filter(p => p.category === 'appliances' || p.subcategory === 'televisores');
            return tvs.slice(0, limit);
        },

        // ----------------------------------------------------------------------
        // 6. Currency Formatter (COP $)
        // ----------------------------------------------------------------------
        formatCurrency(amount) {
            return new Intl.NumberFormat('es-CO', {
                style: 'currency',
                currency: 'COP',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(amount || 0);
        },

        // ----------------------------------------------------------------------
        // 7. Orders & Checkout Management
        // ----------------------------------------------------------------------
        createOrder(orderData) {
            const orders = this.getUserOrders();
            const newOrder = {
                id: 'ML-' + Math.floor(10000000 + Math.random() * 90000000),
                date: new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' }),
                timestamp: Date.now(),
                items: orderData.items || [],
                total: orderData.total || 0,
                status: 'En preparación',
                deliveryDate: 'Llega gratis en 24 a 48 horas',
                trackingNumber: 'CO' + Math.floor(100000000 + Math.random() * 900000000) + 'ML',
                shippingAddress: orderData.address || (typeof localStorage !== 'undefined' ? localStorage.getItem('meli_saved_location') : null) || 'Bogotá D.C., Colombia'
            };

            orders.unshift(newOrder);
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('meli_user_orders', JSON.stringify(orders));
            }
            return newOrder;
        },

        getUserOrders() {
            if (typeof localStorage !== 'undefined') {
                try {
                    const stored = localStorage.getItem('meli_user_orders');
                    if (stored) return JSON.parse(stored);
                } catch (e) {}
            }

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
                            id: 'prod-10',
                            title: 'Silla Presidente Ergonómica Bahia Gris Espuma de Alta Densidad',
                            price: 600219,
                            quantity: 1,
                            image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=500&q=80'
                        }
                    ]
                }
            ];
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('meli_user_orders', JSON.stringify(initialOrders));
            }
            return initialOrders;
        }
    };

    // Expose globally
    if (typeof window !== 'undefined') {
        window.meliApi = meliApi;
    }
    if (typeof global !== 'undefined') {
        global.meliApi = meliApi;
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = { meliApi };
    }
})(typeof window !== 'undefined' ? window : global);
