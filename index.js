const express = require('express');
const db = require('./database');

console.log('Conexión a la base de datos establecida');

const app = express();
const PORT = 3000;
app.use(express.json())

app.get('/', (req, res) => {
    res.setHeader('Content-Type', 'text/plain');
    res.send("BIENVENIDOS A CUANTO SABES DEL MUNDO")
});

const information = {
  nombre: "Cuánto sabés del mundo",
  descripcion: "API de preguntas de geografía",
  version: "1.0.0",
  estado: "activa"
}

app.get('/api', (req, res) => {
    res.json(information)
})

app.get('/api/preguntas', (req, res) => {
    const preguntas = db.prepare(
        'SELECT * FROM preguntas'
    ).all();

    const resultado = preguntas.map(p => ({
        ...p,
        opciones: JSON.parse(p.opciones)
    }));

    res.json(resultado)
})

app.get('/api/preguntas/:id', (req, res) => {
    const { id } = req.params;
    const pregunta = db.prepare(
        'SELECT * FROM preguntas WHERE id = ?'
    ).get(id);
    if (!pregunta) {
       res.status(404).json({
    message: 'Pregunta no encontrada' });
    } 
    pregunta.opciones = JSON.parse(pregunta.opciones);
        res.json(pregunta);
    
});

app.post('/api/preguntas', (req, res) => {

const {
    
    pregunta, 
    opciones, 
    respuesta_correcta, 
    categoria,
    dificultad 
    
}= req.body;

const resultado = db.prepare(`
        INSERT INTO preguntas
        (pregunta, opciones, respuesta_correcta, categoria, dificultad)
        VALUES (?, ?, ?, ?, ?)
    `).run(
        pregunta,
        JSON.stringify(opciones),
        respuesta_correcta,
        categoria,
        dificultad
    );

    const nuevaPregunta = db.prepare(
        'SELECT * FROM preguntas WHERE id = ?'
    ).get(resultado.lastInsertRowid);

    nuevaPregunta.opciones = JSON.parse(nuevaPregunta.opciones);

    res.status(201).json(nuevaPregunta);
});

app.put('/api/preguntas/:id', (req, res) => {
    const { id } = req.params;
    const pregunta = preguntas.find(p => p.id === parseInt(id));
    if (!pregunta) {
        res.status(404).json({ message: 'Pregunta no encontrada' });
    } else {
        pregunta.pregunta = req.body.pregunta || pregunta.pregunta;
        pregunta.opciones = req.body.opciones || pregunta.opciones;
        pregunta.respuesta_correcta = req.body.respuesta_correcta || pregunta.respuesta_correcta;
        pregunta.categoria = req.body.categoria || pregunta.categoria;
        pregunta.dificultad = req.body.dificultad || pregunta.dificultad;
        res.json(pregunta);
    }
})

app.delete('/api/preguntas/:id', (req, res) => {
    const { id } = req.params;
    const index = preguntas.findIndex(p => p.id === parseInt(id));
    if (index === -1) {
        res.status(404).json({ message: 'Pregunta no encontrada' });
    } else {
        preguntas.splice(index, 1);
        res.json({ message: 'Pregunta eliminada' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
});


