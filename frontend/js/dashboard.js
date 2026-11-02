document.addEventListener('DOMContentLoaded', () => {
    const authLinks = document.getElementById('auth-links');
    const token = localStorage.getItem('token');
    
    const basePath = window.location.pathname.includes('/pages/') ? '../' : 'pages/';
    
    if (token) {
        // Authenticated view
        authLinks.innerHTML = `
            <div class="user-dropdown">
                <div class="user-avatar">AM</div>
                <span style="margin: 0 5px;">Andres</span> <i class="ph ph-caret-down"></i>
                <div class="user-dropdown-menu">
                    <div class="user-dropdown-header">
                        <div class="user-avatar" style="width: 45px; height: 45px; font-size: 18px;">AM</div>
                        <div style="display:flex; flex-direction:column;">
                            <span style="font-weight:600; font-size: 16px;">Andres</span>
                            <a href="${basePath}user/profile.html" style="font-size: 13px; color: var(--meli-blue); text-decoration: none;">Mi perfil ></a>
                        </div>
                    </div>
                    <div class="meli-plus-banner-dropdown">
                        meli+ Vive Mercado Libre como un experto <i class="ph ph-caret-right"></i>
                    </div>
                    <a href="${basePath}user/my-orders.html">Compras</a>
                    <a href="${basePath}public/history.html">Historial</a>
                    <a href="${basePath}user/my-questions.html">Preguntas</a>
                    <a href="${basePath}user/my-reviews.html">Opiniones</a>
                    <hr>
                    <a href="${basePath}user/subscriptions.html">Suscripciones</a>
                    <a href="${basePath}public/play.html" style="display:flex; justify-content:space-between; align-items:center;">Mercado Play <span style="background:var(--meli-green); color:white; padding:2px 8px; border-radius:10px; font-size:11px; font-weight:700;">GRATIS</span></a>
                    <hr>
                    <a href="${basePath}seller/publish.html">Vender</a>
                    <a href="${basePath}dashboards/dashboard.html">Resumen</a>
                    <hr>
                    <a href="#" id="logout-btn">Salir</a>
                </div>
            </div>
            <a href="${basePath}user/my-orders.html">Mis compras</a>
            <a href="${basePath}user/favorites.html" style="display:flex; align-items:center; gap:2px;">Favoritos <i class="ph ph-caret-down"></i></a>
            <a href="${basePath}user/notifications.html"><i class="ph ph-bell" style="font-size: 1.2rem;"></i></a>
            <a href="${basePath}checkout/cart.html"><i class="ph ph-shopping-cart" style="font-size: 1.2rem;"></i></a>
        `;
        
        document.getElementById('logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('token');
            window.location.reload();
        });
    } else {
        // Public view
        authLinks.innerHTML = `
            <a href="${basePath}auth/register.html">Crea tu cuenta</a>
            <a href="${basePath}auth/login.html">Ingresa</a>
            <a href="${basePath}user/my-orders.html">Mis compras</a>
            <a href="${basePath}checkout/cart.html"><i class="ph ph-shopping-cart" style="font-size: 1.2rem;"></i></a>
        `;
    }

    loadProducts();
});

async function loadProducts() {
    const container = document.getElementById('product-list');
    const token = localStorage.getItem('token');
    
    try {
        let products = [];
        
        // 1. Intentar cargar desde Shopify (si está configurado)
        if (typeof SHOPIFY_DOMAIN !== 'undefined' && SHOPIFY_DOMAIN !== 'TU_TIENDA.myshopify.com') {
            try {
                products = await shopifyClient.getProducts(20); // Traer 20 reales de Shopify
                console.log("Productos cargados exitosamente desde Shopify:", products);
            } catch (shopifyErr) {
                console.warn("Fallo la conexión a Shopify. Cayendo de vuelta a datos locales.", shopifyErr);
            }
        }

        // 2. Intentar cargar desde el backend de Java (si está encendido)
        if (products.length === 0) {
            try {
                products = await httpClient.get('/products');
            } catch (err) {
                // Backend Java no disponible
            }
        }
        
        container.innerHTML = '';
        
        if (!products || products.length === 0) {
            // Mock data matching the screenshot exactly
            products = [
                { 
                    id: '1', 
                    name: 'Audífonos Bluetooth Sony WH-1000XM4 Noise Cancelling Color...', 
                    sku: 'SONY-001', 
                    price: 1499900, 
                    originalPrice: 2499901,
                    discount: '40% OFF',
                    img: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500&q=80',
                    brand: 'Sony',
                    rating: 4.8,
                    sold: '+500',
                    isFull: true,
                    offerBadge: true
                },
                { 
                    id: '2', 
                    name: 'Ahumador y Barril Asador hasta 15 personas inGrill plateado', 
                    sku: 'GRILL-002', 
                    price: 232703, 
                    originalPrice: 489900,
                    discount: '52% OFF',
                    img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500&q=80',
                    brand: 'ingrill',
                    rating: 4.8,
                    sold: '+5mil',
                    isFull: true,
                    offerBadge: true
                },
                { 
                    id: '3', 
                    name: 'Soldador 4en1 Mig+tig+mma 200a Acero Inoxidables/carbono', 
                    sku: 'WELD-003', 
                    price: 290674, 
                    originalPrice: 621391,
                    discount: '53% OFF',
                    img: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=500&q=80',
                    brand: '',
                    rating: 4.8,
                    sold: '+500',
                    isFull: false,
                    offerBadge: true,
                    international: true,
                    coupon: '10%'
                }
            ];

            // Generar dinámicamente hasta 600 productos basados en la página actual
            const currentPath = window.location.pathname.toLowerCase();
            let category = 'general';
            if (currentPath.includes('supermarket')) category = 'supermarket';
            if (currentPath.includes('fashion')) category = 'fashion';
            
            for (let i = products.length + 1; i <= 600; i++) {
                let name = `Producto Generado ${i} para Mercado Libre`;
                let img = `https://picsum.photos/500/500?random=${i}`;
                
                if (category === 'supermarket') {
                    name = `Mercado - Artículo de despensa premium ${i}`;
                    img = `https://picsum.photos/500/500?random=${i+1000}`; // Diferente set de fotos
                } else if (category === 'fashion') {
                    name = `Moda - Prenda exclusiva de temporada ${i}`;
                    img = `https://picsum.photos/500/500?random=${i+2000}`;
                }

                products.push({
                    id: i.toString(),
                    name: name,
                    sku: `GEN-${i.toString().padStart(4, '0')}`,
                    price: Math.floor(Math.random() * 900000) + 10000,
                    originalPrice: Math.random() > 0.5 ? Math.floor(Math.random() * 1500000) + 950000 : null,
                    discount: Math.random() > 0.5 ? `${Math.floor(Math.random() * 50) + 5}% OFF` : null,
                    img: img,
                    brand: 'Marca Genérica',
                    rating: (Math.random() * 2 + 3).toFixed(1), // 3.0 to 5.0
                    sold: '+' + (Math.floor(Math.random() * 900) + 50),
                    isFull: Math.random() > 0.3, // 70% chance of being FULL
                    offerBadge: Math.random() > 0.8 // 20% chance of OFERTA DEL DÍA
                });
            }
        }

        products.forEach(product => {
            const card = document.createElement('a');
            card.href = "#";
            card.className = 'card';
            
            const formatter = new Intl.NumberFormat('es-CO', {
                style: 'currency',
                currency: 'COP',
                minimumFractionDigits: 0
            });
            const formattedPrice = formatter.format(product.price);
            const originalPriceFormat = product.originalPrice ? formatter.format(product.originalPrice) : '';
            
            const imgUrl = product.img || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80';
            const badgeHtml = product.offerBadge ? `<div class="product-badge">OFERTA DEL DÍA</div>` : '';

            const imageHtml = `
                <div class="card-img-placeholder" style="overflow: hidden; position: relative;">
                    <img src="${imgUrl}" alt="Product" style="width: 100%; height: 220px; object-fit: contain; padding: 15px; background: white;">
                    <div style="position: absolute; bottom: 0; left: 0;">
                        ${badgeHtml}
                    </div>
                </div>
            `;
            
            let actionsHtml = '';
            if (token) {
                actionsHtml = `
                <div class="card-actions" style="border-top: 1px solid #eee; background: #fafafa;">
                    <button class="btn btn-outline btn-small" onclick="event.preventDefault(); deleteProduct('${product.id}')" style="width: 100%; color: var(--error); border: 1px solid var(--error);">Eliminar</button>
                </div>
                `;
            }
            
            const sellerHtml = product.brand ? `<div style="font-size: 13px; color: #666; margin-top: 5px; margin-bottom: 2px;">${product.brand} <i class="ph-fill ph-check-circle" style="color: var(--meli-blue); font-size: 14px; vertical-align: middle;"></i></div>` : '';
            const ratingHtml = `<div style="font-size: 12px; color: #999; margin-bottom: 8px;"><i class="ph-fill ph-star" style="color: var(--meli-blue); font-size: 12px;"></i> <span style="color: #666;">${product.rating}</span> | ${product.sold} vendidos</div>`;
            const priceHtml = `
                <div style="display: flex; align-items: center; gap: 5px; margin-top: 5px;">
                    <span style="background-color: var(--meli-green); color: white; padding: 2px 4px; border-radius: 3px; font-weight: 600; font-size: 12px;">${product.discount}</span>
                    <span style="font-size: 12px; color: #999; text-decoration: line-through;">${originalPriceFormat}</span>
                </div>
                <div class="price-container" style="margin-top: 2px; margin-bottom: 0;">
                    <span class="price" style="font-size: 24px; color: #333; font-weight: 400;">${formattedPrice}</span>
                </div>
            `;
            
            const fullIconHtml = product.isFull ? 
                `<div class="shipping-full" style="color: var(--meli-green); font-weight: 400; font-size: 13px; margin-top: 8px; margin-bottom: 5px;">Llega gratis mañana <span style="font-weight: 700; font-style: italic;"><i class="ph-fill ph-lightning"></i> FULL</span></div>` 
                : `<div class="shipping-full" style="color: var(--meli-green); font-size: 13px; font-weight: 400; margin-top: 8px; margin-bottom: 5px;">Llega gratis <span style="font-weight: 700; font-style: italic;"><i class="ph-fill ph-lightning"></i> FULL</span></div>`;

            const couponHtml = product.coupon ? `<div style="color: var(--meli-blue); font-size: 12px; font-weight: 600; margin-top: 5px;">Cupón ${product.coupon} OFF</div>` : '';
            const variationsHtml = `<div style="font-size: 12px; color: #999; margin-top: auto; padding-top: 10px;">Disponible en 4 colores</div>`;

            const infoHtml = `
                <div class="card-info" style="padding: 15px; display: flex; flex-direction: column; flex-grow: 1;">
                    <div class="product-title" style="font-size: 14px; font-weight: 400; color: #333; margin-bottom: 0;">${product.name}</div>
                    ${sellerHtml}
                    ${ratingHtml}
                    ${priceHtml}
                    <div class="installments" style="font-size: 13px; color: var(--meli-green); margin-top: 2px;">6 cuotas de ${formatter.format(product.price / 6)} con 0% interés</div>
                    ${couponHtml}
                    ${fullIconHtml}
                    ${variationsHtml}
                </div>
                ${actionsHtml}
            `;
            
            card.innerHTML = imageHtml + infoHtml;
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Failed to load products:', error);
        container.innerHTML = '<p style="color: var(--error);">Error al cargar los productos.</p>';
    }
}

async function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        try {
            await httpClient.delete(`/products/${id}`);
            loadProducts(); // refresh list
        } catch (error) {
            alert('Failed to delete product.');
        }
    }
}
