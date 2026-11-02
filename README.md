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

### Pasos para usar el Frontend
Dado que el frontend está construido con archivos HTML planos:
1. Puedes servir la carpeta `frontend` utilizando un servidor estático ligero. 
   Por ejemplo, con Node.js / npm:
   ```bash
   npx serve frontend
   ```
   O con Python:
   ```bash
   cd frontend
   python -m http.server 3000
   ```
2. Abre tu navegador y dirígete a `http://localhost:3000` para navegar por las pantallas (ej. `index.html`, `login.html`, `dashboard.html`).

---

## 🛠️ Revisiones Recientes y Correcciones

Tras examinar la base de código, se ha constatado que el programa tiene una estructura muy limpia, correcta y que sigue fielmente los principios de la Arquitectura Hexagonal. 

**Correcciones aplicadas:**
* **CORS Redundante:** Se detectó que existían dos configuraciones de CORS (una en `SecurityConfig` y otra en `CorsConfig`). Esto podía generar conflictos en los filtros de Spring Security al momento de evaluar los pre-flights (`OPTIONS`). Se ha corregido vaciando la clase `CorsConfig.java` para que la gestión de CORS recaiga centralmente en `SecurityConfig.java`.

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
