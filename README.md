# 🍜 Survivor Student Guide — Backend API

Backend REST para el directorio gastronómico universitario, desarrollado con **Node.js + Express + TypeScript + MongoDB**.

---

## 🏗️ Arquitectura del proyecto

```
src/
├── config/
│   └── database.ts          # Conexión a MongoDB (Mongoose)
├── interfaces/
│   ├── IRestaurant.ts       # Tipado del modelo Restaurante
│   └── IReview.ts           # Tipado del modelo Reseña
├── models/
│   ├── Restaurant.ts        # Schema Mongoose de Restaurante
│   └── Review.ts            # Schema Mongoose de Reseña
├── controllers/
│   ├── restaurant.controller.ts
│   └── review.controller.ts
├── routes/
│   ├── restaurant.routes.ts
│   └── review.routes.ts
├── middlewares/
│   └── errorHandler.ts      # Manejo global de errores y 404
├── app.ts                   # Configuración de Express
└── server.ts                # Punto de entrada
```

---

## 🚀 Instalación y ejecución

### 1. Clonar e instalar

```bash
git clone <url-del-repo>
cd survivor-student-guide
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
# Editar .env con tus credenciales
```

### 3. Desarrollo (hot reload)

```bash
npm run dev
```

### 4. Producción

```bash
npm run build
npm start
```

---

## 📡 Endpoints

### `GET /restaurantes`
Obtiene todos los restaurantes. Soporta filtro opcional por rango de precio.

**Query params:**
| Param   | Tipo   | Valores válidos    |
|---------|--------|--------------------|
| `precio`| string | `$`, `$$`, `$$$`   |

**Ejemplos:**
```
GET /restaurantes
GET /restaurantes?precio=$
GET /restaurantes?precio=$$
GET /restaurantes?precio=$$$
```

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "count": 2,
  "filtros_aplicados": { "precio": "$" },
  "data": [ { ... } ]
}
```

---

### `POST /restaurantes/:id_restaurante/resenas`
Crea una reseña para el restaurante indicado.

**Body (JSON):**
```json
{
  "usuario": "Juan Pérez",
  "comentario": "Excelente comida y precio justo"
}
```

> ⚠️ Ambos campos son obligatorios y no pueden estar vacíos. El backend valida estrictamente.

**Respuesta exitosa (201):**
```json
{
  "success": true,
  "message": "Reseña creada exitosamente",
  "data": { ... }
}
```

**Error de validación (400):**
```json
{
  "success": false,
  "message": "Errores de validación",
  "errores": ["El campo \"comentario\" es obligatorio y no puede estar vacío"]
}
```

---

### `GET /restaurantes/:id_restaurante/resenas`
Devuelve la sección **"Comentarios del Estudiante"** del restaurante seleccionado, ordenados del más reciente al más antiguo.

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "seccion": "Comentarios del Estudiante",
  "restaurante": {
    "id": "...",
    "nombre": "Tacos El Güero",
    "tipo_comida": "Mexicana"
  },
  "count": 3,
  "data": [ { ... } ]
}
```

---

## 🛠️ Scripts disponibles

| Comando       | Descripción                            |
|---------------|----------------------------------------|
| `npm run dev` | Servidor con hot reload (desarrollo)   |
| `npm run build`| Compila TypeScript → `dist/`          |
| `npm start`   | Ejecuta la versión compilada           |

---

## 📋 Variables de entorno

| Variable      | Descripción                    | Ejemplo                          |
|---------------|--------------------------------|----------------------------------|
| `MONGODB_URI` | URI de conexión a MongoDB Atlas | `mongodb+srv://...`              |
| `PORT`        | Puerto del servidor             | `3000`                           |
| `NODE_ENV`    | Entorno de ejecución            | `development` / `production`     |

---

## ⚙️ CI/CD con GitHub Actions

El pipeline en `.github/workflows/ci.yml` se activa en cada push a `main` o `develop` y valida:
1. Instalación de dependencias (`npm ci`)
2. Compilación TypeScript sin errores (`npm run build`)

---

## 🗄️ Estructura de la base de datos

### Restaurante
| Campo             | Tipo              | Descripción                  |
|-------------------|-------------------|------------------------------|
| `nombre`          | String            | Nombre del local             |
| `precio`          | `$` \| `$$` \| `$$$` | Rango de precio           |
| `distancia`       | Number            | Distancia en km              |
| `tipo_comida`     | String            | Categoría gastronómica       |
| `coordenadas.lat` | Number            | Latitud GPS                  |
| `coordenadas.lng` | Number            | Longitud GPS                 |
| `horario_atencion`| String            | Ej: "Lun-Vie 8:00-20:00"    |

### Reseña
| Campo            | Tipo     | Descripción                        |
|------------------|----------|------------------------------------|
| `id_restaurante` | ObjectId | Referencia al restaurante          |
| `usuario`        | String   | Nombre del estudiante              |
| `comentario`     | String   | Texto de la reseña                 |
| `fecha`          | Date     | Fecha de creación (auto)           |
