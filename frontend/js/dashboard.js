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
    if (!container || container.style.display === 'none') return;

    const token = localStorage.getItem('token');
    const basePath = window.location.pathname.includes('/pages/') ? '../' : 'pages/';
    
    try {
        let products = [];
        const currentPath = window.location.pathname.toLowerCase();
        let category = 'general';
        if (currentPath.includes('supermarket')) category = 'groceries';
        if (currentPath.includes('fashion')) category = 'fashion';
        if (currentPath.includes('technology')) category = 'technology';

        // 1. Unified Sales API (DummyJSON / Spring Boot / Curated Fallback)
        if (window.salesApi) {
            try {
                products = await window.salesApi.getProducts({ category, limit: 24 });
            } catch (apiErr) {
                console.warn("Fallo en salesApi:", apiErr);
            }
        }

        // 2. Fallback to Java backend if still empty
        if (!products || products.length === 0) {
            try {
                const javaProducts = await httpClient.get('/products');
                if (javaProducts && javaProducts.length > 0) {
                    products = javaProducts.map(p => window.salesApi ? window.salesApi.transformProduct(p) : p);
                }
            } catch (err) {}
        }
        
        container.innerHTML = '';
        
        if (!products || products.length === 0) {
            products = window.salesApi ? window.salesApi.fallbackProducts : [];
        }

        products.forEach(product => {
            const card = document.createElement('a');
            card.href = `${basePath}public/product-detail.html?id=${product.id}`;
            card.className = 'card';
            card.style.textDecoration = 'none';
            card.style.color = 'inherit';
            
            const prodTitle = product.title || product.name || 'Producto';
            const prodImg = product.image || product.img || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80';
            const prodDiscount = product.discount || '20% OFF';
            const prodBrand = product.brand || 'Mercado Libre';
            const prodRating = product.rating || '4.8';
            const prodSold = product.sold ? (typeof product.sold === 'number' ? `+${product.sold}` : product.sold) : '+500';
            const prodFull = product.isFull !== undefined ? product.isFull : true;

            const formatter = new Intl.NumberFormat('es-CO', {
                style: 'currency',
                currency: 'COP',
                minimumFractionDigits: 0
            });
            const formattedPrice = formatter.format(product.price);
            const originalPriceFormat = product.originalPrice ? formatter.format(product.originalPrice) : '';
            
            const badgeHtml = product.offerBadge ? `<div class="product-badge">OFERTA DEL DÍA</div>` : '';

            const imageHtml = `
                <div class="card-img-placeholder" style="overflow: hidden; position: relative;">
                    <img src="${prodImg}" alt="${prodTitle}" style="width: 100%; height: 220px; object-fit: contain; padding: 15px; background: white;">
                    <div style="position: absolute; bottom: 0; left: 0;">
                        ${badgeHtml}
                    </div>
                </div>
            `;
            
            let actionsHtml = '';
            if (token) {
                actionsHtml = `
                <div class="card-actions" style="border-top: 1px solid #eee; background: #fafafa;">
                    <button class="btn btn-outline btn-small" onclick="event.preventDefault(); event.stopPropagation(); deleteProduct('${product.id}')" style="width: 100%; color: var(--error); border: 1px solid var(--error);">Eliminar</button>
                </div>
                `;
            }
            
            const sellerHtml = prodBrand ? `<div style="font-size: 13px; color: #666; margin-top: 5px; margin-bottom: 2px;">${prodBrand} <i class="ph-fill ph-check-circle" style="color: var(--meli-blue); font-size: 14px; vertical-align: middle;"></i></div>` : '';
            const ratingHtml = `<div style="font-size: 12px; color: #999; margin-bottom: 8px;"><i class="ph-fill ph-star" style="color: var(--meli-blue); font-size: 12px;"></i> <span style="color: #666;">${prodRating}</span> | ${prodSold} vendidos</div>`;
            const priceHtml = `
                <div style="display: flex; align-items: center; gap: 5px; margin-top: 5px;">
                    <span style="background-color: var(--meli-green); color: white; padding: 2px 4px; border-radius: 3px; font-weight: 600; font-size: 12px;">${prodDiscount}</span>
                    <span style="font-size: 12px; color: #999; text-decoration: line-through;">${originalPriceFormat}</span>
                </div>
                <div class="price-container" style="margin-top: 2px; margin-bottom: 0;">
                    <span class="price" style="font-size: 24px; color: #333; font-weight: 400;">${formattedPrice}</span>
                </div>
            `;
            
            const fullIconHtml = prodFull ? 
                `<div class="shipping-full" style="color: var(--meli-green); font-weight: 400; font-size: 13px; margin-top: 8px; margin-bottom: 5px;">Llega gratis mañana <span style="font-weight: 700; font-style: italic;"><i class="ph-fill ph-lightning"></i> FULL</span></div>` 
                : `<div class="shipping-full" style="color: var(--meli-green); font-size: 13px; font-weight: 400; margin-top: 8px; margin-bottom: 5px;">Llega gratis <span style="font-weight: 700; font-style: italic;"><i class="ph-fill ph-lightning"></i> FULL</span></div>`;

            const couponHtml = product.coupon ? `<div style="color: var(--meli-blue); font-size: 12px; font-weight: 600; margin-top: 5px;">Cupón ${product.coupon} OFF</div>` : '';
            const variationsHtml = `<div style="font-size: 12px; color: #999; margin-top: auto; padding-top: 10px;">Disponible en stock</div>`;

            const infoHtml = `
                <div class="card-info" style="padding: 15px; display: flex; flex-direction: column; flex-grow: 1;">
                    <div class="product-title" style="font-size: 14px; font-weight: 400; color: #333; margin-bottom: 0;">${prodTitle}</div>
                    ${sellerHtml}
                    ${ratingHtml}
                    ${priceHtml}
                    <div class="installments" style="font-size: 13px; color: var(--meli-green); margin-top: 2px;">12 cuotas de ${formatter.format(product.price / 12)} con 0% interés</div>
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
