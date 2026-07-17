# Guía de la API y Seguridad

El sistema expone una API RESTful para la gestión del e-commerce.

## Seguridad y Autenticación
El backend está protegido mediante **Spring Security** y **JWT (JSON Web Tokens)**.

* Las rutas bajo `/api/auth/**` son públicas (Login, Registro).
* Las rutas `GET` de productos (`/api/products/**`) y categorías (`/api/categories/**`) son públicas para que el catálogo sea visible.
* Todas las demás rutas (Crear productos, gestionar usuarios, órdenes) requieren que envíes un token JWT válido.

### ¿Cómo usar el Token?
Debes enviar el token en la cabecera `Authorization` de tus peticiones HTTP:
```http
Authorization: Bearer <tu_token_jwt_aqui>
```

## Documentación Interactiva (Swagger)
El proyecto incluye **OpenAPI (Swagger)** para que puedas interactuar y probar todos los endpoints visualmente.

1. Asegúrate de tener el backend corriendo.
2. Visita en tu navegador:
   `http://localhost:8080/swagger-ui.html`
3. Desde ahí podrás ver todos los controladores (`ProductController`, `CategoryController`, etc.), los esquemas de datos (DTOs) y ejecutar peticiones directamente desde la web.
