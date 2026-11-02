const fs = require('fs');
const path = require('path');

const filesToCreate = [
    // PUBLIC
    "about.html", "contact.html", "faq.html", "privacy.html", "terms.html", 
    "search.html", "categories.html", "category-detail.html", "brands.html", 
    "brand-detail.html", "new-products.html", "featured.html", 
    "product-detail.html", "seller-profile.html", "store.html", "wishlist.html", 
    "compare.html", "cart.html", "checkout.html", "order-success.html", 
    "order-failed.html", "tracking.html",
    
    // AUTHENTICATION
    "register.html", "forgot-password.html", "reset-password.html", 
    "verify-email.html", "two-factor.html",
    
    // CUSTOMER AREA
    "profile.html", "edit-profile.html", "addresses.html", "add-address.html", 
    "payment-methods.html", "notifications.html", "security.html", "change-password.html", 
    "my-orders.html", "order-detail.html", "returns.html", "refunds.html", 
    "my-reviews.html", "my-questions.html", "messages.html", "support.html", 
    "tickets.html", "invoice.html", "downloads.html", "favorites.html", "settings.html",
    
    // CHECKOUT FLOW
    "checkout-address.html", "checkout-payment.html", "checkout-review.html", 
    "checkout-success.html", "checkout-failed.html", "payment-pending.html",
    
    // SELLER AREA
    "seller-dashboard.html", "publish.html", "edit-product.html", "my-products.html", 
    "inventory.html", "sales.html", "customers.html", "statistics.html", 
    "earnings.html", "withdrawals.html", "questions.html", "reviews.html", 
    "coupons.html", "promotions.html", "shipping.html",
    
    // ADMIN PANEL
    "admin-dashboard.html", "users.html", "user-detail.html", "roles.html", 
    "permissions.html", "products.html", "create-product.html", "create-category.html", 
    "suppliers.html", "payments.html", "stock-movements.html", "warehouses.html", 
    "reports.html", "analytics.html", "logs.html", "audit.html", "emails.html", 
    "banners.html", "carousel.html", "cms.html", "pages.html", "faq-admin.html", 
    "backup.html", "integrations.html", "system-status.html", "api-keys.html", 
    "profile-admin.html",
    
    // INVENTORY
    "inventory-dashboard.html", "stock-entry.html", "stock-output.html", 
    "stock-adjustment.html", "stock-transfer.html", "stock-history.html", 
    "stock-alerts.html", "barcode.html", "qr-generator.html",
    
    // LOGISTICS
    "shipments.html", "shipment-detail.html", "delivery-routes.html", 
    "carriers.html", "pickup.html",
    
    // PAYMENTS
    "payment-detail.html", "transactions.html", "payouts.html",
    
    // DASHBOARDS
    "dashboard-sales.html", "dashboard-products.html", "dashboard-customers.html", 
    "dashboard-financial.html", "dashboard-inventory.html", "dashboard-marketing.html",
    
    // REPORTS
    "sales-report.html", "inventory-report.html", "customers-report.html", 
    "products-report.html", "earnings-report.html", "orders-report.html", 
    "tax-report.html", "supplier-report.html",
    
    // MARKETING
    "campaigns.html", "email-marketing.html", "push-notifications.html", 
    "discounts.html", "flash-sales.html", "featured-products.html", "recommendations.html",
    
    // REVIEWS AND MESSAGING
    "review-detail.html", "answers.html", "chat.html", "conversations.html", 
    "conversation-detail.html",
    
    // SETTINGS
    "general-settings.html", "company.html", "taxes.html", "currencies.html", 
    "languages.html", "themes.html", "security-settings.html", "backup-settings.html", 
    "storage-settings.html", "email-settings.html", "payment-settings.html", "shipping-settings.html",
    
    // FILE MANAGEMENT
    "file-manager.html", "upload-image.html", "gallery.html", "image-editor.html", "documents.html",
    
    // ERRORS
    "401.html", "403.html", "404.html", "500.html", "maintenance.html",
    
    // COMPONENTS
    "header.html", "footer.html", "sidebar.html", "navbar.html", "breadcrumb.html", 
    "pagination.html", "modal.html", "toast.html", "loader.html", "product-card.html", 
    "order-card.html", "customer-card.html",
    
    // DEVELOPMENT
    "styleguide.html", "components.html", "icons.html", "typography.html", 
    "colors.html", "playground.html"
];

function generateTemplate(title) {
    return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mercado Libre - ${title.replace('.html', '').toUpperCase()}</title>
    <link rel="icon" href="data:,">
    <link rel="stylesheet" href="./css/style.css">
    <script src="https://unpkg.com/@phosphor-icons/web"></script>
    <style>
        .page-header { background-color: white; padding: 24px 20px; box-shadow: 0 1px 1px 0 rgba(0,0,0,.1); margin-bottom: 24px; }
        .page-header-content { max-width: 1200px; margin: 0 auto; }
        .page-header h1 { font-size: 24px; font-weight: 600; color: #333; }
        .content-card { background: white; border-radius: 4px; padding: 24px; box-shadow: 0 1px 2px 0 rgba(0,0,0,.12); min-height: 400px; display: flex; flex-direction: column; justify-content: center; align-items: center; color: #999;}
    </style>
</head>
<body>
    <header class="nav-header">
        <div class="nav-container">
            <div class="nav-top">
                <a href="index.html" class="nav-brand" style="display: flex; align-items: center; text-decoration: none; gap: 8px;">
                    <div style="background: white; width: 45px; height: 30px; display: flex; align-items: center; justify-content: center; border-radius: 15px; box-shadow: 0 1px 2px rgba(0,0,0,0.1);">
                        <i class="ph-fill ph-handshake" style="color: #2b3377; font-size: 22px;"></i>
                    </div>
                    <span style="font-weight: 800; font-size: 20px; color: #333; letter-spacing: -1px; line-height: 1.1; margin-top:2px;">
                        mercado<br>libre
                    </span>
                </a>
                <div class="nav-search">
                    <input type="text" placeholder="Buscar productos, marcas y más...">
                    <button><i class="ph ph-magnifying-glass" style="font-size: 1.2rem; color: #666;"></i></button>
                </div>
                <div class="promo-banner">
                    <span style="color: #d1005a; font-weight: 800; font-style: italic; font-size: 18px;">meli+</span>
                    <span style="color: #333; margin-left: 5px;">DESDE <strong>$9.900</strong>/MES</span>
                    <span style="background: white; border-radius: 20px; padding: 5px 15px; font-weight: 700; margin-left: 10px; box-shadow: 0 1px 2px rgba(0,0,0,0.1); display: flex; align-items: center; gap: 5px; color: #333;">
                        <i class="ph-fill ph-truck" style="color: var(--meli-green); font-size: 18px;"></i> ENVÍOS GRATIS EN TUS COMPRAS
                    </span>
                </div>
            </div>
            <div class="nav-bottom">
                <div class="nav-location">
                    <i class="ph ph-map-pin" style="font-size: 24px;"></i>
                    <div>
                        <span class="small">Ingresa tu</span>
                        <span class="city">ubicación</span>
                    </div>
                </div>
                <div class="nav-links">
                    <div class="dropdown-container">
                        <a href="#">Categorías <i class="ph ph-caret-down"></i></a>
                        <div class="dropdown-menu">
                            <a href="#">Vehículos</a>
                            <a href="supermarket.html">Supermercado</a>
                            <a href="#">Tecnología <i class="ph ph-caret-right" style="float: right;"></i></a>
                            <a href="#">Farmacia</a>
                            <a href="#">Electrodomésticos</a>
                            <a href="#">Hogar y Muebles</a>
                            <a href="#">Deportes y Fitness</a>
                            <a href="#">Belleza y Cuidado Personal</a>
                            <a href="#">Accesorios para Vehículos</a>
                            <a href="#">Herramientas</a>
                            <a href="#">Construcción</a>
                            <a href="#">Mascotas</a>
                            <a href="#">Inmuebles</a>
                            <a href="#">Internacional</a>
                            <a href="fashion.html">Moda</a>
                            <a href="#">Juegos y Juguetes</a>
                            <a href="#">Bebés</a>
                            <a href="#">Productos Sustentables</a>
                            <a href="#">Más vendidos</a>
                            <a href="#">Salud y Equipamiento Médico</a>
                            <a href="#">Industrias y Oficinas</a>
                            <a href="#">Servicios</a>
                        </div>
                    </div>
                    <a href="offers.html">Ofertas</a>
                    <a href="coupons.html">Cupones</a>
                    <a href="supermarket.html">Supermercado</a>
                    <a href="fashion.html">Moda</a>
                    <a href="#">Vender</a>
                    <a href="help.html">Ayuda / PQR</a>
                </div>
                <div class="nav-user-links" id="auth-links">
                    <a href="register.html">Crea tu cuenta</a>
                    <a href="login.html">Ingresa</a>
                    <a href="#">Mis compras</a>
                    <a href="#"><i class="ph ph-shopping-cart" style="font-size: 1.2rem;"></i></a>
                </div>
            </div>
        </div>
    </header>

    <div class="page-header">
        <div class="page-header-content">
            <h1>${title.replace('.html', '').toUpperCase()}</h1>
        </div>
    </div>

    <main class="main-container">
        <div class="content-card">
            <i class="ph ph-wrench" style="font-size: 48px; color: var(--meli-blue); margin-bottom: 20px;"></i>
            <h2>Página en construcción: ${title}</h2>
        </div>
    </main>

    <script src="./js/api.js"></script>
</body>
</html>`;
}

const targetDir = path.join(__dirname);

let createdCount = 0;
let skippedCount = 0;

filesToCreate.forEach(file => {
    const filePath = path.join(targetDir, file);
    fs.writeFileSync(filePath, generateTemplate(file), 'utf8');
    createdCount++;
    console.log(`Sobrescrito/Creado: ${file}`);
});

console.log(`\n¡Completado! Se crearon ${createdCount} archivos. Se omitieron ${skippedCount} archivos.`);
