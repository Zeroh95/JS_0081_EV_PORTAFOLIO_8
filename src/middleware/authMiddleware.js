

const jwt = require('jwt-simple');

const authMiddleware = (req, res, next) => {
  try {
    // Obtener el token del encabezado Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        error: 'Token no proporcionado',
        status: 401
      });
    }

    // Verificar que el formato sea "Bearer token"
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        error: 'Formato de token inválido. Use: Bearer <token>',
        status: 401
      });
    }

    const token = parts[1];

    // Verificar y decodificar el token
    const decoded = jwt.decode(token, process.env.JWT_SECRET);

    // Verificar que el token no haya expirado
    const ahora = Math.floor(Date.now() / 1000);
    if (decoded.exp && decoded.exp < ahora) {
      return res.status(401).json({
        error: 'Token expirado',
        status: 401
      });
    }

    // Pasar la información del usuario al siguiente middleware/controlador
    req.usuario = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      error: 'Token inválido',
      status: 401,
      detalles: error.message
    });
  }
};

module.exports = authMiddleware;