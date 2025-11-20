

const jwt = require('jwt-simple');
const bcryptjs = require('bcryptjs');
const path = require('path');
const fs = require('fs');
const Usuario = require('../models/Usuario');

// Crear carpeta uploads si no existe
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ============ CREAR USUARIO ============
exports.crear = async (req, res) => {
  try {
    const { nombre, email, contraseña, biografia } = req.body;

    // Validar campos requeridos
    if (!nombre || !email || !contraseña) {
      return res.status(400).json({
        error: 'Nombre, email y contraseña son requeridos',
        status: 400
      });
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: 'Formato de email inválido',
        status: 400
      });
    }

    // Verificar si el usuario ya existe
    if (Usuario.obtenerPorEmail(email)) {
      return res.status(409).json({
        error: 'El email ya está registrado',
        status: 409
      });
    }

    // Cifrar contraseña
    const salt = await bcryptjs.genSalt(10);
    const contraseñaCifrada = await bcryptjs.hash(contraseña, salt);

    // Crear nuevo usuario
    const nuevoUsuario = new Usuario(nombre, email, contraseñaCifrada, biografia || '');
    Usuario.crear(nuevoUsuario);

    // Generar JWT
    const token = generarToken(nuevoUsuario.id);

    // Retornar usuario sin contraseña
    const usuarioSinContraseña = { ...nuevoUsuario };
    delete usuarioSinContraseña.contraseña;

    res.status(201).json({
      mensaje: 'Usuario creado exitosamente',
      usuario: usuarioSinContraseña,
      token,
      status: 201
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error al crear usuario',
      detalles: error.message,
      status: 500
    });
  }
};

// ============ OBTENER USUARIO ============
exports.obtener = (req, res) => {
  try {
    const { id } = req.params;

    const usuario = Usuario.obtenerPorId(id);

    if (!usuario) {
      return res.status(404).json({
        error: 'Usuario no encontrado',
        status: 404
      });
    }

    // Verificar que el usuario solo pueda obtener su propio perfil
    if (req.usuario.id !== id) {
      return res.status(403).json({
        error: 'No tienes permiso para acceder a este perfil',
        status: 403
      });
    }

    // Retornar usuario sin contraseña
    const usuarioSinContraseña = { ...usuario };
    delete usuarioSinContraseña.contraseña;

    res.status(200).json({
      usuario: usuarioSinContraseña,
      status: 200
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error al obtener usuario',
      detalles: error.message,
      status: 500
    });
  }
};

// ============ ACTUALIZAR USUARIO ============
exports.actualizar = (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, biografia } = req.body;

    // Verificar que el usuario solo pueda actualizar su propio perfil
    if (req.usuario.id !== id) {
      return res.status(403).json({
        error: 'No tienes permiso para actualizar este perfil',
        status: 403
      });
    }

    const usuario = Usuario.obtenerPorId(id);

    if (!usuario) {
      return res.status(404).json({
        error: 'Usuario no encontrado',
        status: 404
      });
    }

    // Actualizar campos permitidos
    const datosActualizacion = {};
    if (nombre) datosActualizacion.nombre = nombre;
    if (biografia) datosActualizacion.biografia = biografia;

    const usuarioActualizado = Usuario.actualizar(id, datosActualizacion);

    // Retornar usuario sin contraseña
    const usuarioSinContraseña = { ...usuarioActualizado };
    delete usuarioSinContraseña.contraseña;

    res.status(200).json({
      mensaje: 'Usuario actualizado exitosamente',
      usuario: usuarioSinContraseña,
      status: 200
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error al actualizar usuario',
      detalles: error.message,
      status: 500
    });
  }
};

// ============ ELIMINAR USUARIO ============
exports.eliminar = (req, res) => {
  try {
    const { id } = req.params;

    // Verificar que el usuario solo pueda eliminar su propio perfil
    if (req.usuario.id !== id) {
      return res.status(403).json({
        error: 'No tienes permiso para eliminar este perfil',
        status: 403
      });
    }

    const usuario = Usuario.obtenerPorId(id);

    if (!usuario) {
      return res.status(404).json({
        error: 'Usuario no encontrado',
        status: 404
      });
    }

    // Eliminar imagen de perfil si existe
    if (usuario.imagenPerfil) {
      const rutaImagen = path.join(uploadDir, path.basename(usuario.imagenPerfil));
      if (fs.existsSync(rutaImagen)) {
        fs.unlinkSync(rutaImagen);
      }
    }

    Usuario.eliminar(id);

    res.status(200).json({
      mensaje: 'Usuario eliminado exitosamente',
      status: 200
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error al eliminar usuario',
      detalles: error.message,
      status: 500
    });
  }
};

// ============ SUBIR IMAGEN DE PERFIL ============
exports.subirImagen = (req, res) => {
  try {
    const { id } = req.params;

    // Verificar que el usuario solo pueda subir su propia imagen
    if (req.usuario.id !== id) {
      return res.status(403).json({
        error: 'No tienes permiso para subir imagen a este perfil',
        status: 403
      });
    }

    const usuario = Usuario.obtenerPorId(id);

    if (!usuario) {
      return res.status(404).json({
        error: 'Usuario no encontrado',
        status: 404
      });
    }

    // Verificar que se haya enviado un archivo
    if (!req.files || !req.files.imagen) {
      return res.status(400).json({
        error: 'No se proporcionó ningún archivo',
        status: 400
      });
    }

    const archivo = req.files.imagen;

    // Validar tipo de archivo (solo imágenes)
    const tiposPermitidos = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!tiposPermitidos.includes(archivo.mimetype)) {
      return res.status(400).json({
        error: 'Tipo de archivo no permitido. Solo se aceptan imágenes (JPEG, PNG, GIF, WEBP)',
        status: 400
      });
    }

    // Validar tamaño del archivo (máximo 5 MB)
    const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024;
    if (archivo.size > maxSize) {
      return res.status(400).json({
        error: `El archivo es demasiado grande. Máximo permitido: ${maxSize / 1024 / 1024} MB`,
        status: 400
      });
    }

    // Generar nombre único para la imagen
    const nombreArchivo = `${id}-${Date.now()}${path.extname(archivo.name)}`;
    const rutaGuardado = path.join(uploadDir, nombreArchivo);

    // Guardar archivo
    archivo.mv(rutaGuardado, (err) => {
      if (err) {
        return res.status(500).json({
          error: 'Error al guardar la imagen',
          detalles: err.message,
          status: 500
        });
      }

      // Eliminar imagen anterior si existe
      if (usuario.imagenPerfil) {
        const rutaAnterior = path.join(uploadDir, path.basename(usuario.imagenPerfil));
        if (fs.existsSync(rutaAnterior)) {
          fs.unlinkSync(rutaAnterior);
        }
      }

      // Actualizar URL de imagen en el usuario
      const urlImagen = `${process.env.API_BASE_URL}/uploads/${nombreArchivo}`;
      const usuarioActualizado = Usuario.actualizar(id, { imagenPerfil: urlImagen });

      const usuarioSinContraseña = { ...usuarioActualizado };
      delete usuarioSinContraseña.contraseña;

      res.status(200).json({
        mensaje: 'Imagen de perfil subida exitosamente',
        usuario: usuarioSinContraseña,
        status: 200
      });
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error al subir imagen',
      detalles: error.message,
      status: 500
    });
  }
};

// ============ FUNCIÓN AUXILIAR: GENERAR TOKEN ============
function generarToken(usuarioId) {
  const payload = {
    id: usuarioId,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (parseInt(process.env.JWT_EXPIRE) || 1) * 3600
  };

  return jwt.encode(payload, process.env.JWT_SECRET);
}

// ============ LOGIN (AUTENTICACIÓN) ============
exports.login = async (req, res) => {
  try {
    const { email, contraseña } = req.body;

    // Validar campos requeridos
    if (!email || !contraseña) {
      return res.status(400).json({
        error: 'Email y contraseña son requeridos',
        status: 400
      });
    }

    // Buscar usuario por email
    const usuario = Usuario.obtenerPorEmail(email);

    if (!usuario) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
        status: 401
      });
    }

    // Verificar contraseña
    const contraseñaValida = await bcryptjs.compare(contraseña, usuario.contraseña);

    if (!contraseñaValida) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
        status: 401
      });
    }

    // Generar token
    const token = generarToken(usuario.id);

    // Retornar usuario sin contraseña
    const usuarioSinContraseña = { ...usuario };
    delete usuarioSinContraseña.contraseña;

    res.status(200).json({
      mensaje: 'Login exitoso',
      usuario: usuarioSinContraseña,
      token,
      status: 200
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error al autenticarse',
      detalles: error.message,
      status: 500
    });
  }
};