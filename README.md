# Sistema de Gestión de Inventario y E-Commerce (ARquitectura)

Este proyecto es un sistema integral de comercio electrónico y gestión de inventarios. Proporciona funcionalidades completas tanto para la experiencia de compra del usuario final (carrito, checkout, catálogo de productos, registro/login) como para la administración interna del negocio (dashboard de inventario, gestión de productos, órdenes, usuarios y proveedores).

El objetivo principal del sistema es ofrecer una plataforma robusta, escalable y mantenible para gestionar todo el ciclo de vida de las ventas online y el control de stock, desde que un producto ingresa al almacén hasta que es entregado al cliente.

---

## 🏛️ Arquitectura del Sistema

El backend del proyecto está construido utilizando **Arquitectura Hexagonal** (también conocida como Arquitectura de Puertos y Adaptadores o Clean Architecture). 

![Arquitectura Hexagonal](docs/img/arquitectura.png)




Esta decisión arquitectónica se tomó para lograr los siguientes objetivos:
- **Desacoplamiento:** El núcleo del negocio (dominio) no depende de ningún framework, base de datos o interfaz de usuario.
- **Testabilidad:** Al tener las reglas de negocio aisladas, es mucho más sencillo realizar pruebas unitarias utilizando *mocks* para las dependencias externas.
- **Mantenibilidad y Escalabilidad:** Permite cambiar componentes de infraestructura (ej. cambiar de PostgreSQL a MongoDB) sin alterar la lógica de negocio.

### Estructura de Capas (Backend)
1. **Domain (`domain`):** Contiene los modelos de negocio puros y las interfaces de los puertos (`input` para casos de uso y `output` para persistencia/externos). No tiene dependencias externas a frameworks.
2. **Application (`application`):** Contiene los casos de uso (servicios) que implementan los puertos de entrada. Orquesta el flujo de datos utilizando los modelos de dominio (ej. `ProductService` implementando `ProductUseCase`).
3. **Infrastructure (`infrastructure`):** Contiene los adaptadores que implementan los puertos de salida (ej. repositorios de base de datos) y exponen la aplicación hacia afuera (ej. controladores REST). Aquí es donde interactúan los frameworks como Spring Boot, Spring Data JPA, JWT, etc.

---

## 🚀 Tecnologías y Stack

### Backend
- **Lenguaje:** Java 21
- **Framework Principal:** Spring Boot 3.2.4
- **Seguridad:** Spring Security + JWT (JSON Web Tokens)
- **Persistencia de Datos:** Spring Data JPA / Hibernate
- **Base de Datos Relacional:** PostgreSQL 15
- **Caché / Almacenamiento en Memoria:** Redis 7
- **Documentación de API:** OpenAPI (Swagger)
- **Mapeo de Objetos:** MapStruct
- **Herramientas de Desarrollo:** Lombok, Actuator

### Frontend
- **Arquitectura:** Monolito / Multi-página estática (Vanilla)
- **Tecnologías:** HTML5, CSS3, JavaScript (ES6+)
- **Características:** Diseño responsivo, vistas para E-Commerce (carrito, checkout, perfiles) y paneles administrativos (dashboards de ventas, inventario, reportes).

### Infraestructura / DevOps
- **Contenedores:** Docker & Docker Compose
- **Servicios Dockerizados:**
  - `db`: Base de datos PostgreSQL.
  - `redis`: Servidor de caché Redis.
  - `pgadmin`: Cliente web (pgAdmin4) para gestionar PostgreSQL.

---

## ⚙️ Cómo ejecutar el proyecto en entorno local

### Prerrequisitos
- Tener instalado **Docker** y **Docker Compose**.
- Tener instalado **Java 21** y **Maven**.

### Pasos para levantar la Infraestructura
1. Abre una terminal en la raíz del proyecto.
2. Asegúrate de configurar un archivo `.env` en la raíz (si es necesario) con las variables de entorno de BD (o revisa el `docker-compose.yml` para los valores por defecto).
3. Levanta los contenedores ejecutando:
   ```bash
   docker-compose up -d
   ```
   *Esto iniciará PostgreSQL en el puerto `5432`, Redis en el `6379` y pgAdmin en el puerto `5050`.*

### Pasos para levantar el Backend
1. Navega hasta el directorio del backend:
   ```bash
   cd backend
   ```
2. Ejecuta la aplicación usando Maven:
   ```bash
   mvn clean spring-boot:run
   ```
3. Una vez iniciado, puedes acceder a la documentación de la API (Swagger UI) típicamente en: `http://localhost:8080/swagger-ui.html`.

### Pasos para usar el Frontend y Servidor de Ventas
El proyecto incluye un servidor local HTTP puro de Node.js (cero dependencias externas) que sirve tanto la aplicación web como una API REST completa compatible con Mercado Libre:
1. En la raíz del repositorio, ejecuta:
   ```bash
   node server.js
   ```
2. Abre tu navegador y dirígete a `http://localhost:3000` para navegar por toda la tienda.
   - **Catálogo y Búsqueda en tiempo real:** `http://localhost:3000/pages/public/search.html`
   - **Ficha de Producto:** `http://localhost:3000/pages/public/product-detail.html?id=MLC-101`
   - **Carrito y Checkout:** `http://localhost:3000/pages/checkout/cart.html`
   - **Portal de Ventas:** `http://localhost:3000/pages/seller/`
   - **API REST Local:** `http://localhost:3000/api/products`, `http://localhost:3000/api/categories`, etc.

---

## 🛠️ Revisiones Recientes y Mejoras Destacadas

* **100% Páginas Funcionales (226 Páginas):** Se completaron y verificaron todos los módulos y subpáginas del clon (Legal Colombia, Ayuda, Tiendas Oficiales, Portal del Vendedor, Facturación, Gestión de Envíos, etc.), eliminando cualquier placeholder o mensaje de construcción.
* **Catálogo y API de Mercado Libre:** Integración de catálogo integral con precios en pesos colombianos (COP), especificaciones técnicas, preguntas y respuestas interactivas, favoritos en LocalStorage y búsqueda instantánea.
* **Diseño Responsive para Celulares y Tablets:**
  - Optimización móvil de `index.html` con carrusel deslizable de beneficios y métodos de pago (`scroll-snap`).
  - Detección de gestos táctiles (**Swipe**) en el banner principal.
  - Barra de navegación inferior móvil estilo app (`.ml-mobile-bottom-nav`).
  - Grillas de productos adaptables en 2 columnas y fichas de producto verticales sin desbordamiento.
* **CORS Redundante en Backend Java:** Se unificó la configuración de CORS dentro de `SecurityConfig.java` para evitar conflictos en peticiones `OPTIONS`.

---

## 📁 Estructura del Repositorio

```text
/
├── backend/                  # Código fuente del Backend (Spring Boot)
│   ├── src/main/java/com/inventory/
│   │   ├── application/      # Casos de uso
│   │   ├── domain/           # Entidades, Modelos de negocio y Puertos
│   │   └── infrastructure/   # Controladores REST, Configuración, Adaptadores JPA
│   └── pom.xml               # Configuración de dependencias Maven
│
├── frontend/                 # Vistas y estáticos del Frontend
│   ├── index.html            # Landing y catálogo principal
│   ├── css/                  # Hojas de estilo globales
│   ├── js/                   # Módulos JavaScript (API client, Auth, Cart, Dashboard)
│   ├── pages/                # Vistas organizadas por dominio
│   │   ├── admin/            # Panel administrativo y gestión
│   │   ├── auth/             # Login, registro y recuperación
│   │   ├── categories/       # Páginas y catálogo por categoría
│   │   ├── checkout/         # Carrito y flujo de compra
│   │   ├── communication/    # Chat, mensajes y soporte
│   │   ├── components/       # Componentes y plantillas UI
│   │   ├── dashboards/       # Tableros de métricas y resumen
│   │   ├── dev/              # Playground y guía de estilos
│   │   ├── errors/           # Páginas de error (404, 500, etc.)
│   │   ├── files/            # Administrador de archivos y multimedia
│   │   ├── finance/          # Facturación, pagos e impuestos
│   │   ├── inventory/        # Control de stock y movimientos
│   │   ├── logistics/        # Envíos y transportistas
│   │   ├── marketing/        # Ofertas, promociones y campañas
│   │   ├── public/           # Búsqueda, ayuda, legales y detalles
│   │   ├── reports/          # Reportes y analíticas
│   │   ├── seller/           # Portal del vendedor y publicaciones
│   │   ├── settings/         # Configuraciones de la plataforma
│   │   └── user/             # Perfil del usuario, compras y favoritos
│   ├── scripts/              # Herramientas y scripts de auditoría
│   └── vercel.json           # Configuración de despliegue y rewrites
│
├── docker-compose.yml        # Configuración de los servicios Docker
├── .env                      # Variables de entorno 
└── README.md                 # Este archivo
```
