// config.js

module.exports = {
  port: 3000, // Puerto en el que correrá tu servidor
  db: {
    host: 'localhost',      // Dirección de tu servidor MySQL
    user: 'root',           // Usuario de MySQL (ajústalo según tu instalación)
    password: 'monseRosal13', // Contraseña de MySQL
    database: 'mi_base' // Nombre de la base de datos que usarás
  },
  jwtSecret: 'monse1', // Clave secreta para firmar los tokens JWT
  bcryptSalt: 10 // Número de rondas de encriptación para bcrypt
};