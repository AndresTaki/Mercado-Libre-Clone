// Base API URL
const API_BASE_URL = 'http://localhost:8080/api';

// Core HTTP Client with Auth Interceptor
const httpClient = {
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        
        // Add auth header if token exists
        const token = localStorage.getItem('token');
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const config = {
            ...options,
            headers
        };

        try {
            const response = await fetch(url, config);
            
            // Handle 401 Unauthorized globally
            if (response.status === 401) {
                localStorage.removeItem('token');
                window.location.href = window.location.pathname.includes('/pages/') ? '../../index.html' : 'index.html';
                throw new Error('Unauthorized');
            }
            
            const data = await response.json().catch(() => null);
            
            if (!response.ok) {
                throw new Error(data?.message || 'Something went wrong');
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },
    
    post(endpoint, body) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    },
    
    put(endpoint, body) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    },
    
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
};

// ==========================================
// SHOPIFY STOREFRONT API INTEGRATION
// ==========================================
// Reemplaza estas constantes con las de tu propia tienda Shopify.
const SHOPIFY_DOMAIN = 'TU_TIENDA.myshopify.com';
const SHOPIFY_STOREFRONT_TOKEN = 'TU_TOKEN_DE_STOREFRONT_AQUI'; 

const shopifyClient = {
    async query(graphqlQuery, variables = {}) {
        const url = `https://${SHOPIFY_DOMAIN}/api/2024-01/graphql.json`;
        
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Shopify-Storefront-Access-Token': SHOPIFY_STOREFRONT_TOKEN,
                },
                body: JSON.stringify({
                    query: graphqlQuery,
                    variables: variables
                })
            });

            if (!response.ok) {
                throw new Error('Error al conectar con Shopify');
            }

            const json = await response.json();
            if (json.errors) {
                console.error("Shopify GraphQL Errors:", json.errors);
                throw new Error('GraphQL query returned errors');
            }

            return json.data;
        } catch (error) {
            console.error('Shopify API Error:', error);
            throw error;
        }
    },

    // Obtener productos desde Shopify (transformados para que coincidan con nuestra UI)
    async getProducts(limit = 100) {
        const gql = `
            query getProducts($first: Int!) {
              products(first: $first) {
                edges {
                  node {
                    id
                    title
                    handle
                    description
                    vendor
                    variants(first: 1) {
                      edges {
                        node {
                          price { amount }
                          compareAtPrice { amount }
                        }
                      }
                    }
                    images(first: 1) {
                      edges {
                        node {
                          url
                        }
                      }
                    }
                  }
                }
              }
            }
        `;
        
        const data = await this.query(gql, { first: limit });
        if (!data || !data.products) return [];

        // Transformar al formato que espera nuestro dashboard.js
        return data.products.edges.map(edge => {
            const p = edge.node;
            const variant = p.variants.edges[0]?.node;
            const price = parseFloat(variant?.price?.amount || 0);
            const compareAt = parseFloat(variant?.compareAtPrice?.amount || 0);
            
            let discountText = null;
            if (compareAt > price && compareAt > 0) {
                const diff = compareAt - price;
                const perc = Math.round((diff / compareAt) * 100);
                discountText = `${perc}% OFF`;
            }

            return {
                id: p.id,
                name: p.title,
                sku: p.handle,
                price: price,
                originalPrice: compareAt > price ? compareAt : null,
                discount: discountText,
                img: p.images.edges[0]?.node?.url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
                brand: p.vendor,
                rating: (Math.random() * 1 + 4).toFixed(1), // Shopify requires extra apps for ratings, so we mock this part
                sold: '+' + (Math.floor(Math.random() * 500) + 100),
                isFull: Math.random() > 0.5,
                offerBadge: discountText !== null
            };
        });
    }
};
