const express = require('express');
const supabase = require('./database');

const app = express();
const PORT = 3000;
app.use(express.json())

console.log('ESTOY EJECUTANDO EL INDEX ACTUALIZADO');

console.log('Conexion a la base de datos establecida');

app.get('/', (req, res) => {
    res.setHeader('Content-Type', 'text/plain');
    res.send("BIENVENIDOS A CUANTO SABES DEL MUNDO")
});

const information = {
  nombre: "Cuanto sabes del mundo",
  descripcion: "API de preguntas de geografia",
  version: "1.0.0",
  estado: "activa"
}

app.get('/api', (req, res) => {
    res.json(information)
})

//Obtengo todas las preguntas de la base de datos
app.get('/api/preguntas', async (req, res) => {
    const { data, error } = await supabase
        .from('preguntas')
        .select('*')
        .order('id', { ascending: true });

    if (error) {
        return res.status(500).json({
            message: 'Error al obtener las preguntas',
            error: error.message
        });
    }
    res.json(data)
})

//Obtengo una pregunta por su id
app.get('/api/preguntas/:id', async (req, res) => {
    const { id } = req.params;

    const { data, error } = await supabase
        .from('preguntas')
        .select('*')
        .eq('id', id)
        .maybeSingle();

    if (error) {
        return res.status(500).json({
            message: 'Error al buscar la pregunta',
            error: error.message
        });
    }

    if (!data) {
        return res.status(404).json({
            message: 'Pregunta no encontrada'
        });
    }

    res.json(data);
});
    
//Agrego una nueva pregunta
app.post('/api/preguntas', async (req, res) => {
    const {
        pregunta,
        opciones,
        respuesta_correcta, 
        categoria,
        dificultad
} = req.body;

    const { data, error } = await supabase
    .from('preguntas')
    .insert([{
            pregunta,
            opciones,
            respuesta_correcta,
            categoria,
            dificultad
        }])
        .select()
        .single();

    if (error) {
        return res.status(500).json({
            message: 'Error al agregar la pregunta',
            error: error.message
        });
    }

    res.status(201).json(data);
});

//Modifico una pregunta existente
app.put('/api/preguntas/:id', async (req, res) => {
    const { id } = req.params;

    const { data: preguntaExistente, error: errorBusqueda } =
        await supabase
            .from('preguntas')
            .select('id')
            .eq('id', id)
            .maybeSingle();

    if (errorBusqueda) {
        return res.status(500).json({
            message: 'Error al buscar la pregunta',
            error: errorBusqueda.message
        });
    }

    if (!preguntaExistente) {
        return res.status(404).json({
            message: 'Pregunta no encontrada'
        });
    }

    const {
        pregunta,
        opciones,
        respuesta_correcta,
        categoria,
        dificultad
    } = req.body;

    const cambios = {};

    if (pregunta !== undefined) cambios.pregunta = pregunta;
    if (opciones !== undefined) cambios.opciones = opciones;
    if (respuesta_correcta !== undefined) {
        cambios.respuesta_correcta = respuesta_correcta;
    }
    if (categoria !== undefined) cambios.categoria = categoria;
    if (dificultad !== undefined) cambios.dificultad = dificultad;

    if (Object.keys(cambios).length === 0) {
        return res.status(400).json({
            message: 'No se enviaron datos para modificar'
        });
    }

    const { data, error } = await supabase
        .from('preguntas')
        .update(cambios)
        .eq('id', id)
        .select()

    if (error) {
        return res.status(500).json({
            message: 'Error al modificar la pregunta',
            error: error.message
        });
    }
    if (!data || data.length === 0) {
    return res.status(404).json({
        message: 'No se pudo modificar la pregunta'
    });
}

    res.json(data);
});

//Elimina una pregunta por su id
app.delete('/api/preguntas/:id', async (req, res) => {

    const { id } = req.params;

    const { data: preguntaExistente, error: errorBusqueda } =
        await supabase
            .from('preguntas')
            .select('id')
            .eq('id', id)
            .maybeSingle();

    if (errorBusqueda) {
        return res.status(500).json({
            message: 'Error al buscar la pregunta',
            error: errorBusqueda.message
        });
    }

    if (!preguntaExistente) {
        return res.status(404).json({
            message: 'Pregunta no encontrada'
        });
    }

    const { error } = await supabase
        .from('preguntas')
        .delete()
        .eq('id', id);

    if (error) {
        return res.status(500).json({
            message: 'Error al eliminar la pregunta',
            error: error.message
        });
    }

    res.json({
        message: 'Pregunta eliminada correctamente'
    });
});

app.get('/probar-supabase', async (req, res) => {
    console.log('Probando la conexión a Supabase...');
    const { data, error } = await supabase
        .from('preguntas')
        .select('*')
        .limit(1);

    if (error) {
        return res.json({
            conexion: 'Error',
            detalle: error
        });
    }

    res.json({
        conexion: 'Correcta',
        datos: data
    });
});

app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
});


