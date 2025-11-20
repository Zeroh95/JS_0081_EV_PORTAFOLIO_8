

const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');
const authMiddleware = require('../middleware/authMiddleware');

// ============ RUTAS PÚBLICAS ============

// POST /usuarios - Crear nuevo usuario
router.post('/', usuariosController.crear);

// POST /usuarios/login - Autenticarse y obtener token
router.post('/login', usuariosController.login);

// ============ RUTAS PROTEGIDAS ============

// GET /usuarios/:id - Obtener perfil de usuario (requiere autenticación)
router.get('/:id', authMiddleware, usuariosController.obtener);

// PUT /usuarios/:id - Actualizar perfil de usuario (requiere autenticación)
router.put('/:id', authMiddleware, usuariosController.actualizar);

// DELETE /usuarios/:id - Eliminar perfil de usuario (requiere autenticación)
router.delete('/:id', authMiddleware, usuariosController.eliminar);

// POST /usuarios/:id/imagen - Subir imagen de perfil (requiere autenticación)
router.post('/:id/imagen', authMiddleware, usuariosController.subirImagen);

module.exports = router;