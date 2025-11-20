# API REST de Gestión de Usuarios

Una API REST robusta y segura para gestionar perfiles de usuario con autenticación JWT y carga de imágenes de perfil.

## Características

- Crear, obtener, actualizar y eliminar perfiles de usuario
- Autenticación segura con JWT (JSON Web Tokens)
- Cifrado de contraseñas con bcryptjs
- Carga de imágenes de perfil con validación
- Manejo robusto de errores
- CORS habilitado para integración frontend
- Tokens con expiración configurable

## Instalación y Configuración

### 1. Clonar o descargar el proyecto

```bash
cd M8_EV_PORTAFOLIO
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto con el siguiente contenido:

```env
PORT=3000
JWT_SECRET=
JWT_EXPIRE=1
API_BASE_URL=http://localhost:3000
MAX_FILE_SIZE=5242880
UPLOAD_DIR=uploads
```

### 4. Iniciar el servidor

**Desarrollo (con nodemon):**
```bash
npm run dev
```

**Producción:**
```bash
npm start
```

El servidor se ejecutará en `http://localhost:3000`

---

## Documentación de Endpoints

### RUTAS PÚBLICAS (sin autenticación)

#### 1. Crear Usuario
**Endpoint:** `POST /usuarios`

**Descripción:** Crea un nuevo perfil de usuario y retorna un token JWT.

**Body (JSON):**
```json
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "contraseña": "MiContraseña123!",
  "biografia": "Soy un desarrollador web"
}
```

**Respuesta (201 Created):**
```json
{
  "mensaje": "Usuario creado exitosamente",
  "usuario": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "biografia": "Soy un desarrollador web",
    "imagenPerfil": null,
    "fechaCreacion": "2025-11-19T10:30:45.123Z",
    "fechaActualizacion": "2025-11-19T10:30:45.123Z"
  },
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "status": 201
}
```

**Errores posibles:**
- `400`: Campos requeridos faltantes o email inválido
- `409`: El email ya está registrado

---

#### 2. Iniciar Sesión (Login)
**Endpoint:** `POST /usuarios/login`

**Descripción:** Autentica un usuario y retorna un token JWT.

**Body (JSON):**
```json
{
  "email": "juan@example.com",
  "contraseña": "MiContraseña123!"
}
```

**Respuesta (200 OK):**
```json
{
  "mensaje": "Login exitoso",
  "usuario": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "biografia": "Soy un desarrollador web",
    "imagenPerfil": null,
    "fechaCreacion": "2025-11-19T10:30:45.123Z",
    "fechaActualizacion": "2025-11-19T10:30:45.123Z"
  },
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "status": 200
}
```

**Errores posibles:**
- `400`: Email o contraseña faltantes
- `401`: Credenciales inválidas

---

### RUTAS PROTEGIDAS (requieren autenticación JWT)

Para acceder a estas rutas, debes incluir el token en el encabezado `Authorization`:

```
Authorization: Bearer <tu_token_aqui>
```

#### 3. Obtener Perfil del Usuario
**Endpoint:** `GET /usuarios/:id`

**Descripción:** Obtiene los datos del perfil de un usuario autenticado.

**Headers requeridos:**
```
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
```

**Parámetros:**
- `id` (path): ID del usuario

**Respuesta (200 OK):**
```json
{
  "usuario": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "biografia": "Soy un desarrollador web",
    "imagenPerfil": "http://localhost:3000/uploads/550e8400-e29b-41d4-a716-446655440000-1637320245123.jpg",
    "fechaCreacion": "2025-11-19T10:30:45.123Z",
    "fechaActualizacion": "2025-11-19T10:35:12.456Z"
  },
  "status": 200
}
```

**Errores posibles:**
- `401`: Token no proporcionado, inválido o expirado
- `403`: Intentas acceder al perfil de otro usuario
- `404`: Usuario no encontrado

---

#### 4. Actualizar Perfil
**Endpoint:** `PUT /usuarios/:id`

**Descripción:** Actualiza los datos del perfil del usuario autenticado.

**Headers requeridos:**
```
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
```

**Body (JSON):**
```json
{
  "nombre": "Juan Carlos Pérez",
  "biografia": "Soy un desarrollador web full-stack"
}
```

**Respuesta (200 OK):**
```json
{
  "mensaje": "Usuario actualizado exitosamente",
  "usuario": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "nombre": "Juan Carlos Pérez",
    "email": "juan@example.com",
    "biografia": "Soy un desarrollador web full-stack",
    "imagenPerfil": "http://localhost:3000/uploads/550e8400-e29b-41d4-a716-446655440000-1637320245123.jpg",
    "fechaCreacion": "2025-11-19T10:30:45.123Z",
    "fechaActualizacion": "2025-11-19T10:40:30.789Z"
  },
  "status": 200
}
```

**Errores posibles:**
- `401`: Token no proporcionado, inválido o expirado
- `403`: Intentas actualizar el perfil de otro usuario
- `404`: Usuario no encontrado

---

#### 5. Eliminar Perfil
**Endpoint:** `DELETE /usuarios/:id`

**Descripción:** Elimina el perfil del usuario autenticado (también elimina su imagen de perfil si existe).

**Headers requeridos:**
```
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
```

**Parámetros:**
- `id` (path): ID del usuario

**Respuesta (200 OK):**
```json
{
  "mensaje": "Usuario eliminado exitosamente",
  "status": 200
}
```

**Errores posibles:**
- `401`: Token no proporcionado, inválido o expirado
- `403`: Intentas eliminar el perfil de otro usuario
- `404`: Usuario no encontrado

---

#### 6. Subir Imagen de Perfil
**Endpoint:** `POST /usuarios/:id/imagen`

**Descripción:** Permite al usuario cargar una imagen de perfil (máximo 5 MB, solo imágenes).

**Headers requeridos:**
```
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
Content-Type: multipart/form-data
```

**Parámetros:**
- `id` (path): ID del usuario
- `imagen` (form-data): Archivo de imagen (JPEG, PNG, GIF, WEBP)

**Respuesta (200 OK):**
```json
{
  "mensaje": "Imagen de perfil subida exitosamente",
  "usuario": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "biografia": "Soy un desarrollador web",
    "imagenPerfil": "http://localhost:3000/uploads/550e8400-e29b-41d4-a716-446655440000-1637320245123.jpg",
    "fechaCreacion": "2025-11-19T10:30:45.123Z",
    "fechaActualizacion": "2025-11-19T10:45:50.012Z"
  },
  "status": 200
}
```

**Errores posibles:**
- `400`: Archivo no proporcionado, tipo inválido o demasiado grande
- `401`: Token no proporcionado, inválido o expirado
- `403`: Intentas subir imagen para otro usuario
- `404`: Usuario no encontrado
- `500`: Error al guardar el archivo

---

## Seguridad

- **Contraseñas:** Cifradas con bcryptjs (10 rondas de salt)
- **Tokens JWT:** Firmados con una clave secreta y expiran después de 1 hora
- **Autorización:** Solo los usuarios pueden acceder/modificar su propio perfil
- **Validación de archivos:** Solo se aceptan imágenes (JPEG, PNG, GIF, WEBP) con máximo 5 MB
- **CORS:** Habilitado para permitir solicitudes desde diferentes orígenes

---

## Estructura del Proyecto

```
M8_EV_PORTAFOLIO/
├── src/
│   ├── controllers/
│   │   └── usuariosController.js     # Lógica de negocio
│   ├── middleware/
│   │   └── authMiddleware.js         # Validación de JWT
│   ├── models/
│   │   └── Usuario.js                # Modelo de datos
│   ├── routes/
│   │   └── usuariosRoutes.js         # Definición de endpoints
│   └── app.js                        # Configuración de Express
├── uploads/                          # Carpeta para imágenes subidas
├── .env                              # Variables de entorno
├── server.js                         # Punto de entrada
├── package.json                      # Dependencias del proyecto
└── README.md                         # Este archivo
```

---

## Tecnologías Utilizadas

- **Node.js** - Runtime de JavaScript
- **Express** - Framework web
- **JWT Simple** - Autenticación con tokens
- **bcryptjs** - Cifrado de contraseñas
- **express-fileupload** - Manejo de cargas de archivos
- **CORS** - Control de acceso entre orígenes
- **UUID** - Generación de IDs únicos
- **Nodemon** - Recarga automática en desarrollo

---

## Notas Importantes

1. **Base de datos en memoria:** Actualmente usa un array en memoria. Para producción, integra una BD real (PostgreSQL, MongoDB, etc.)

2. **Tokens:** Los tokens expiran después de 1 hora. Implementa un endpoint de refresh token si es necesario.

3. **Almacenamiento de imágenes:** Las imágenes se guardan en la carpeta `uploads/`. En producción, considera usar servicios en la nube (AWS S3, Cloudinary, etc.)

4. **Variables de entorno:** Nunca commits el archivo `.env` a control de versiones. Usa `.env.example` para la documentación.

---

## Solución de Problemas

### Error: "Token expirado"
- Vuelve a autenticarte ejecutando el endpoint de login para obtener un nuevo token.

### Error: "No tienes permiso para acceder a este perfil"
- Asegúrate de que estés usando el ID correcto y que el token corresponda al usuario cuyo perfil quieres acceder.

### Error: "El archivo es demasiado grande"
- Usa una imagen de menos de 5 MB. Puedes comprimirla o redimensionarla.

### Error: "Tipo de archivo no permitido"
- Solo se aceptan imágenes: JPEG, PNG, GIF, WEBP. Convierte tu imagen al formato correcto.

---

## Licencia

Este proyecto está bajo la licencia MIT.

---