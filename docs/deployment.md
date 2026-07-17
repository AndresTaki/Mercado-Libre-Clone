# Guía de Despliegue y Ejecución

Esta guía explica cómo levantar todo el ecosistema (Base de Datos, Caché y Backend) en tu máquina local.

![Despliegue del Sistema](./img/despliegue.png)

## Prerrequisitos
* **Docker** y **Docker Compose** instalados.
* **Java 21** (JDK).
* **Maven** instalado (o usar el wrapper `mvnw`).

## 1. Levantar Infraestructura con Docker
El proyecto usa Docker para manejar la base de datos y la caché sin necesidad de instalarlas localmente.

1. Abre una terminal en la raíz del proyecto.
2. Ejecuta el comando para levantar los servicios en segundo plano:
   ```bash
   docker-compose up -d
   ```
3. Esto iniciará:
   * **PostgreSQL** en el puerto `5432`.
   * **Redis** en el puerto `6379`.
   * **pgAdmin** en el puerto `5050` (para visualizar la base de datos de forma gráfica).

## 2. Ejecutar el Backend (Spring Boot)
1. Navega a la carpeta del backend:
   ```bash
   cd backend
   ```
2. Limpia y compila el proyecto:
   ```bash
   mvn clean install
   ```
3. Ejecuta la aplicación:
   ```bash
   mvn spring-boot:run
   ```
La API estará disponible en `http://localhost:8080`.

## 3. Acceder a la Interfaz Gráfica (Frontend)
El frontend está construido con HTML plano. Para abrirlo, puedes usar un servidor estático:
1. Navega a la carpeta frontend:
   ```bash
   cd frontend
   ```
2. Ejecuta un servidor local (ej. con Node.js):
   ```bash
   npx serve .
   ```
3. Entra a `http://localhost:3000` en tu navegador.
