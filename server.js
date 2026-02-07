const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs').promises;
const path = require('path');
const { port, db, jwtSecret, bcryptSalt } = require('./config');

const app = express();
app.use(cors());
app.use(express.json());

// ------------------- Conexión a MySQL -------------------
const connection = mysql.createConnection(db);
connection.connect(err => {
  if (err) {
    console.error('Error de conexión a MySQL:', err);
    return;
  }
  console.log('Conectado a MySQL ✅');
});

// ------------------- Middleware de autenticación -------------------
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, jwtSecret, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

// 🚀 Ruta básica de prueba
app.get('/', (req, res) => {
  res.send('Servidor funcionando 🚀 con MySQL (usuarios) y JSON (tareas)');
});

// ------------------- Autenticación y Usuarios (MySQL) -------------------

// Registro de usuario
app.post('/register', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Usuario y contraseña son obligatorios' });
    }

    const hashedPassword = await bcrypt.hash(password, bcryptSalt);
    connection.query(
      'INSERT INTO users (username, password) VALUES (?, ?)',
      [username, hashedPassword],
      (err, results) => {
        if (err) return next(err);
        res.status(201).json({ message: 'Usuario registrado', id: results.insertId });
      }
    );
  } catch (error) {
    next(error);
  }
});

// Login de usuario
app.post('/login', (req, res, next) => {
  const { username, password } = req.body;
  connection.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
    if (err) return next(err);
    if (results.length === 0) return res.status(401).json({ message: 'Usuario no encontrado' });

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Credenciales inválidas' });

    const token = jwt.sign({ id: user.id, username: user.username }, jwtSecret, { expiresIn: '1h' });
    res.json({ token });
  });
});

// ------------------- CRUD de Tareas (JSON con fs.promises) -------------------
const TAREAS_FILE = path.join(__dirname, 'tareas.json');

// Funciones auxiliares asincrónicas
async function leerArchivo(file) {
  const data = await fs.readFile(file, 'utf8');
  return JSON.parse(data);
}
async function escribirArchivo(file, data) {
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}

// GET /tareas → devuelve todas las tareas (protegido)
app.get('/tareas', authenticateToken, async (req, res, next) => {
  try {
    const tareas = await leerArchivo(TAREAS_FILE);
    res.json(tareas);
  } catch (error) {
    next(error);
  }
});

// POST /tareas → agregar nueva tarea (protegido)
app.post('/tareas', authenticateToken, async (req, res, next) => {
  try {
    const { titulo, descripcion } = req.body;
    if (!titulo || !descripcion) {
      return res.status(400).json({ message: 'Título y descripción son obligatorios' });
    }

    const tareas = await leerArchivo(TAREAS_FILE);
    const nuevaTarea = {
      id: tareas.length > 0 ? Math.max(...tareas.map(t => t.id)) + 1 : 1,
      titulo,
      descripcion
    };

    tareas.push(nuevaTarea);
    await escribirArchivo(TAREAS_FILE, tareas);

    res.status(201).json({ message: 'Tarea agregada', data: nuevaTarea });
  } catch (error) {
    next(error);
  }
});

// PUT /tareas/:id → actualizar tarea (protegido)
app.put('/tareas/:id', authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { titulo, descripcion } = req.body;

    const tareas = await leerArchivo(TAREAS_FILE);
    const indice = tareas.findIndex(t => t.id === parseInt(id));

    if (indice === -1) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }

    tareas[indice] = {
      ...tareas[indice],
      titulo: titulo || tareas[indice].titulo,
      descripcion: descripcion || tareas[indice].descripcion
    };

    await escribirArchivo(TAREAS_FILE, tareas);

    res.json({ message: 'Tarea actualizada', data: tareas[indice] });
  } catch (error) {
    next(error);
  }
});

// DELETE /tareas/:id → eliminar tarea (protegido)
app.delete('/tareas/:id', authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const tareas = await leerArchivo(TAREAS_FILE);
    const filtradas = tareas.filter(t => t.id !== parseInt(id));

    if (filtradas.length === tareas.length) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }

    await escribirArchivo(TAREAS_FILE, filtradas);

    res.json({ message: 'Tarea eliminada exitosamente' });
  } catch (error) {
    next(error);
  }
});

// ------------------- Middleware de errores -------------------
function errorHandler(err, req, res, next) {
  console.error('Error detectado:', err.stack);
  res.status(500).json({
    message: 'Ocurrió un error en el servidor',
    error: err.message
  });
}
app.use(errorHandler);

// ------------------- Servidor -------------------
app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});