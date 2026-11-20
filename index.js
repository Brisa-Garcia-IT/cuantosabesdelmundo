const express = require('express');
const supabase = require('./supabase');

const app = express();

const PORT = 3000;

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

const preguntas = [
    {
        id: 1, pregunta: 'Cuantas provincias tiene Argentina?', opciones: ['23', '24', '25', '26'], respuesta_correcta : '23', categoria: 'Geografia', dificultad: 'facil'
    },
    {
        id: 2, pregunta: 'Cual es la capital de Francia?', opciones: ['Londres', 'Berlín', 'París', 'Roma'], respuesta_correcta : 'París', categoria: 'Geografia', dificultad: 'facil'
    },
    {
        id: 3, pregunta: 'Cual es el río más largo del mundo?', opciones: ['Nilo', 'Amazonas', 'Yangtsé', 'Misisipi'], respuesta_correcta : 'Amazonas', categoria: 'Geografia', dificultad: 'facil'
    },
    {
        id: 4, pregunta: 'Cual es la montaña más alta del mundo?', opciones: ['Everest', 'K2', 'Kangchenjunga', 'Lhotse'], respuesta_correcta : 'Everest', categoria: 'Geografia', dificultad: 'facil'
    },
    {
        id: 5, pregunta: 'Cual es el país más grande del mundo?', opciones: ['China', 'Estados Unidos', 'Rusia', 'Canadá'], respuesta_correcta : 'Rusia', categoria: 'Geografia', dificultad: 'facil'
    }
];

app.get('/api/preguntas', (req, res) => {
    res.json(preguntas)
})

app.get('/api/preguntas/:id', (req, res) => {
    const { id } = req.params;
    const pregunta = preguntas.find(p => p.id === parseInt(id));
    if (!pregunta) {
       res.status(404).json({
    message: 'Pregunta no encontrada' });
    } else {
        res.json(pregunta);
    }
});

app.use(express.json())

app.post('/api/preguntas', (req, res) => {

const nuevaPregunta = {
    
    id: preguntas.length + 1,
    pregunta: req.body.pregunta,
    opciones: req.body.opciones,
    respuesta_correcta: req.body.respuesta_correcta,
    categoria: req.body.categoria,
    dificultad: req.body.dificultad
    
};
    preguntas.push(nuevaPregunta);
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

async function probarConexion() {
    const { data, error } = await supabase
        .from('preguntas')
        .select('*');

    console.log('Datos:', data);
    console.log('Error:', error);
}

probarConexion();

async function insertarPregunta() {
    const { data, error } = await supabase
        .from('preguntas')
        .insert([{
    pregunta: '¿Cuál es la capital de Italia?',
    opciones: ['Madrid', 'Roma', 'París', 'Lisboa'],
    respuesta_correcta: 'Roma',
    categoria: 'Geografia',
    dificultad: 'facil'
}])
    .select();

    if (error) {
        console.log('Error al insertar:', error.message);
    } else {
        console.log('Pregunta guardada correctamente');
        console.log('Datos insertados:', data);
    }
}

app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
});


