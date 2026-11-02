// js/cart.js

const CART_STORAGE_KEY = 'mercadolibre_cart';

function getCart() {
    const cart = localStorage.getItem(CART_STORAGE_KEY);
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    updateCartCounter();
}

function addToCart(product) {
    const cart = getCart();
    const existingIndex = cart.findIndex(item => item.id === product.id);
    
    if (existingIndex >= 0) {
        cart[existingIndex].quantity += (product.quantity || 1);
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: product.quantity || 1
        });
    }
    
    saveCart(cart);
    
    // Show modern toast or fallback to alert
    if (typeof window.showModernToast === 'function') {
        window.showModernToast(product.title || '¡Producto agregado al carrito!');
    } else {
        alert('¡Producto agregado al carrito!');
    }
}

function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
}

function updateQuantity(productId, newQuantity) {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity = parseInt(newQuantity);
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart(cart);
        }
    }
}

function clearCart() {
    localStorage.removeItem(CART_STORAGE_KEY);
    updateCartCounter();
}

function getCartTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function getCartItemCount() {
    const cart = getCart();
    return cart.reduce((count, item) => count + item.quantity, 0);
}

function updateCartCounter() {
    const counterElements = document.querySelectorAll('.cart-counter, .ml-bottom-nav-badge, #mobileBottomCartBadge');
    const count = getCartItemCount();
    
    counterElements.forEach(el => {
        el.textContent = count;
        if (el.classList.contains('ml-bottom-nav-badge')) {
            el.style.display = count > 0 ? 'flex' : 'none';
        } else {
            el.style.display = count > 0 ? 'inline-block' : 'none';
        }
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
    }).format(amount);
}

// Initialize counter on page load
document.addEventListener('DOMContentLoaded', () => {
    updateCartCounter();
});
