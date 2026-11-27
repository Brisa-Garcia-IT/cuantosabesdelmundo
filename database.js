
const Database = require('better-sqlite3');

// Conectar con la base de datos
const db = new Database('preguntas.db');

db.exec(`
    CREATE TABLE IF NOT EXISTS preguntas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pregunta TEXT NOT NULL,
        opciones TEXT NOT NULL,
        respuesta_correcta TEXT NOT NULL,
        categoria TEXT NOT NULL,
        dificultad TEXT NOT NULL
    )
`);

module.exports = db;
