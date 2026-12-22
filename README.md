# 💰 ¿Quién quiere ser millonario? - Node.js API & Web App

Aplicación web completa inspirada en el clásico concurso televisivo **"¿Quién quiere ser millonario?"**, desarrollada con **Node.js (ES Modules)**, **Express 5**, **Sequelize (MySQL)**, **Apollo Server (GraphQL)** y **Redis** para la gestión de caché. Incluye un sistema completo de autenticación (JWT, bcrypt y Google Sign-In), gestión de partidas, comodines, premios, subida de archivos con Cloudinary y estadísticas tanto por REST como por GraphQL.

## 📋 Tabla de Contenidos

* [Características](#-características)
* [Tecnologías Utilizadas](#-tecnologías-utilizadas)
* [Estructura del Proyecto](#-estructura-del-proyecto)
* [Requisitos Previos](#-requisitos-previos)
* [Instalación y Configuración](#-instalación-y-configuración)
* [Base de Datos (Migraciones y Seeders)](#-base-de-datos-migraciones-y-seeders)
* [Despliegue y Ejecución](#-despliegue-y-ejecución)
* [Rutas Principales (API REST & GraphQL)](#-rutas-principales-api-rest--graphql)
* [Licencia](#-licencia)

## ✨ Características

* **Autenticación y Autorización:**
  * Registro e inicio de sesión con contraseñas encriptadas (`bcrypt`) y **JWT** (JSON Web Tokens).
  * Inicio de sesión con **Google Sign-In**.
  * Control de acceso basado en roles (Usuario / Administrador) mediante middlewares.
* **Lógica del Juego:**
  * Gestión completa de partidas (`PartidaService`).
  * Banco de preguntas, respuestas y niveles de premios.
  * Sistema de **comodines** (ej. 50/50 con registro de respuestas eliminadas).
* **Rendimiento y Caché:**
  * Implementación de **Redis** (`@redis/client`) para cachear consultas y mejorar el rendimiento de la aplicación.
* **Estadísticas y Ranking:**
  * Endpoints REST para consultar rankings y estadísticas de jugadores.
  * API **GraphQL** con **Apollo Server** (integrado con Express 5) y *resolvers* públicos y privados.
* **Gestión de Archivos:**
  * Subida y almacenamiento de imágenes en la nube utilizando `express-fileupload` y **Cloudinary**.
* **Interfaz Web:**
  * Cliente frontend incluido en la carpeta `public/` (`index.html`).

## 🐈‍⬛ Enlace a GitHub del proyecto 
[https://github.com/fran300801/Quien-quiere-ser-millonario-Node]

## 🛠 Tecnologías Utilizadas

* **Entorno y Framework:** Node.js (`type: module`), Express `^5.3.0`, CORS, dotenv, kleur.
* **Base de Datos Relacional:** MySQL (`mysql2`) + Sequelize ORM (`sequelize`, `sequelize-cli`).
* **Base de Datos NoSQL (dependencias):** MongoDB (`mongodb`, `mongoose`). // ESTO AL FINAL NO ME DIO TIEMPO A IMPLEMENTARLO
* **Caché:** Redis (`@redis/client`).
* **API GraphQL:** Apollo Server (`@apollo/server`, `@as-integrations/express5`), `graphql`, `graphql-tag`.
* **Autenticación y Seguridad:** `jsonwebtoken`, `bcrypt`, `google-auth-library`.
* **Validaciones y Archivos:** `express-validator`, `express-fileupload`, `cloudinary`.
* **Desarrollo y Pruebas:** `nodemon`, `@faker-js/faker` (factories).

## 📂 Estructura del Proyecto

```text
Quien-quiere-ser-millonario-Node-main/
├── app/                  # Punto de entrada y configuración del servidor Express (app.js, server.js)
├── config/               # Configuración general de la aplicación y base de datos
├── controllers/          # Lógica de controladores (auth, admin, user, uploads, estadísticas REST/GraphQL)
├── database/             # Conexión con Sequelize y capa de servicios (Partida, User, Admin, Estadísticas)
├── factories/            # Factories con Faker para generación de datos de prueba (user_factory.cjs)
├── helpers/              # Utilidades (JWT, verificación de Google, Cloudinary)
├── middlewares/          # Validaciones (JWT, Roles, Campos, Archivos)
├── migrations/           # Migraciones de Sequelize para crear las tablas de la BD
├── models/               # Modelos de Sequelize y sus asociaciones
├── public/               # Archivos estáticos del Frontend (index.html, config.js)
├── resolvers/            # Resolvers de GraphQL (públicos y privados)
├── routes/               # Definición de rutas REST (auth, user, ranking, uploads)
├── seeders/              # Datos iniciales (usuarios demo, premios, comodines, preguntas)
├── typeDefs/             # Definición del esquema de GraphQL
├── .env.example          # Plantilla vacía con las variables de entorno necesarias
├── package.json          # Dependencias y scripts de npm
└── QQSM.sql              # Script SQL completo de la base de datos
```

## ⚙️ Requisitos Previos

Antes de comenzar, asegúrate de tener instalado y configurado:

* [Node.js](https://nodejs.org/) (v18 o superior recomendado).
* **MySQL / MariaDB** en ejecución.
* **Redis** (en Windows es necesario **WSL** para ejecutar el servicio de Redis).
* Cuenta de [Cloudinary](https://cloudinary.com/) (para la subida de imágenes).
* Credenciales de OAuth de [Google Cloud](https://console.cloud.google.com/) (para Google Sign-In).

## 🚀 Instalación y Configuración

1. **Clona el repositorio o descomprime el proyecto:**

   ```bash
   git clone <url-de-tu-repositorio>
   cd Quien-quiere-ser-millonario-Node-main
   ```

2. **Instala las dependencias:**

   ```bash
   npm install
   ```

3. **Configura las variables de entorno:**
   En la raíz del proyecto encontrarás un archivo `.env.example` que contiene **todas las variables de entorno utilizadas, pero vacías** para que solo tengas que rellenarlas con tus datos.
   
   Cópialo y renómbralo a `.env`:

   ```bash
   cp .env.example .env
   ```

   Rellena los valores en tu archivo `.env` (puerto, credenciales de MySQL, URI de Redis/MongoDB, clave secreta JWT, claves de Cloudinary y Client ID de Google).

## 🗄️ Base de Datos (Migraciones y Seeders)

Puedes inicializar la base de datos de dos formas:

### Opción A: Usando Sequelize CLI (Recomendado)

Ejecuta las migraciones para crear la estructura de tablas:

```bash
npx sequelize-cli db:migrate
```

Ejecuta los *seeders* para cargar los datos iniciales (usuarios de prueba, premios, comodines y preguntas):

```bash
npx sequelize-cli db:seed:all
```

### Opción B: Importando el script SQL

Importa directamente el archivo `QQSM.sql` incluido en la raíz del proyecto desde tu gestor de base de datos (phpMyAdmin, DBeaver, MySQL Workbench, etc.).

## 🚢 Despliegue y Ejecución

Para desplegar y levantar el proyecto correctamente en local (especialmente en Windows), sigue estos pasos:

1. **Inicia la caché (Redis con WSL):**
   > **⚠️ Importante:** Para que el sistema de caché funcione, **necesitas tener abierto WSL** (Windows Subsystem for Linux) con el servicio de Redis levantado.
   
   Abre tu terminal de WSL y asegúrate de que Redis esté corriendo:
   ```bash
   sudo service redis-server start
   ```
   *(Puedes comprobar que responde ejecutando `redis-cli ping`, lo cual debe devolver `PONG`).*

2. **Verifica tu archivo `.env`:**
   Asegúrate de haber creado tu `.env` a partir de `.env.example` y de haber rellenado todos los campos que están vacíos en la plantilla.

3. **Asegúrate de que MySQL esté activo** y de que las tablas y datos iniciales estén cargados.

4. **Arranca el servidor Node.js:**
   * **En modo desarrollo** (con recarga automática usando `nodemon`):
     ```bash
     npm run dev
     ```
   * **En modo producción:**
     ```bash
     npm start
     ```

Una vez iniciado, podrás acceder a la interfaz web en:
`http://localhost:<PUERTO>` (según el puerto que hayas definido en tu `.env`).

## 🔌 Rutas Principales (API REST & GraphQL)

* **Autenticación (`/routes/authRoutes.js`):** Registro, login tradicional y login con Google.
* **Usuarios (`/routes/userRoutes.js`):** Gestión de perfil y partidas del usuario.
* **Ranking (`/routes/rankingRoutes.js`):** Consulta de mejores puntuaciones y estadísticas.
* **Uploads (`/routes/uploads-routes.js`):** Subida de imágenes de perfil u otros recursos a Cloudinary.
* **GraphQL (Apollo Server):** Consultas de estadísticas mediante los esquemas definidos en `typeDefs/typeDefs.js` y `resolvers/`.

## 📝 Notas

* Los archivos `adminMiddleware.js` y `userMiddleware.js` se encuentran actualmente vacíos en la carpeta `middlewares/`; toda la validación de acceso se gestiona a través de `validarJWT.js` y `validarRoles.js`.

## 📄 Licencia

Este proyecto está bajo la licencia **ISC**.