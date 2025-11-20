

const { v4: uuidv4 } = require('uuid');

// Base de datos simulada en memoria (reemplazar con una BD real en producción)
let usuarios = [];

class Usuario {
  constructor(nombre, email, contraseña, biografia = '', imagenPerfil = null) {
    this.id = uuidv4();
    this.nombre = nombre;
    this.email = email;
    this.contraseña = contraseña;
    this.biografia = biografia;
    this.imagenPerfil = imagenPerfil;
    this.fechaCreacion = new Date();
    this.fechaActualizacion = new Date();
  }

  static crear(usuario) {
    usuarios.push(usuario);
    return usuario;
  }

  static obtenerPorId(id) {
    return usuarios.find(u => u.id === id);
  }

  static obtenerPorEmail(email) {
    return usuarios.find(u => u.email === email);
  }

  static actualizar(id, datos) {
    const usuario = this.obtenerPorId(id);
    if (usuario) {
      Object.assign(usuario, datos, { fechaActualizacion: new Date() });
      return usuario;
    }
    return null;
  }

  static eliminar(id) {
    const index = usuarios.findIndex(u => u.id === id);
    if (index !== -1) {
      usuarios.splice(index, 1);
      return true;
    }
    return false;
  }

  static obtenerTodos() {
    return usuarios;
  }
}

module.exports = Usuario;