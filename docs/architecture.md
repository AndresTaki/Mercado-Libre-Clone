# Arquitectura del Sistema

El backend de este proyecto implementa el patrón de **Arquitectura Hexagonal** (también conocida como Ports and Adapters). El objetivo es mantener el núcleo del negocio completamente aislado de tecnologías externas, frameworks y bases de datos.

## Diagrama de Arquitectura

A continuación se ilustra el flujo y las capas de la Arquitectura Hexagonal que hemos generado para tu proyecto:

![Arquitectura Hexagonal - Puertos y Adaptadores](./img/arquitectura.png)

## Capas del Proyecto

### 1. Capa de Dominio (`domain`)
Es el corazón de la aplicación. Aquí residen:
* **Entidades:** Modelos puros como `Product.java` o `Category.java`.
* **Puertos de Entrada (Input Ports):** Interfaces que definen los casos de uso (`ProductUseCase`).
* **Puertos de Salida (Output Ports):** Interfaces que definen contratos para bases de datos o servicios externos (`ProductOutputPort`).
* *Regla estricta:* Esta capa no importa nada de Spring Boot ni de bases de datos.

### 2. Capa de Aplicación (`application`)
Contiene la lógica que orquesta el flujo de datos.
* **Servicios:** Implementan los Input Ports (ej. `ProductService` implementa `ProductUseCase`).
* Llaman a los Output Ports para recuperar o guardar datos, pero no saben *cómo* se guardan los datos.

### 3. Capa de Infraestructura (`infrastructure`)
Es la capa externa que interactúa con el mundo real y frameworks.
* **Adaptadores de Entrada (Input Adapters):** Controladores REST (`ProductController`) que reciben peticiones HTTP y llaman a la capa de Aplicación.
* **Adaptadores de Salida (Output Adapters):** Clientes de bases de datos (`JpaProductRepository`) que implementan los Output Ports del dominio.
* **Configuración:** Configuración de Spring Security, JWT, CORS, y conexión a PostgreSQL/Redis.

## Flujo de una Petición (Ejemplo: Crear Producto)
1. El usuario envía un `POST /api/products`.
2. El `ProductController` (Infraestructura) recibe el JSON, lo convierte en un DTO y llama a `ProductUseCase` (Aplicación).
3. `ProductService` (Aplicación) orquesta la lógica, valida reglas de negocio y llama a `ProductOutputPort.save(product)`.
4. El adaptador JPA (Infraestructura) implementa el puerto y guarda los datos en PostgreSQL.
