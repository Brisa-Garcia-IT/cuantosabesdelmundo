const express = require('express'); //conexion con express
const supabase = require('./database'); //conexion con supabase

const app = express();
const PORT = 3000;   //puerto donde va a funcionar mi proyecto
app.use(express.json()) //recibe y entiende formato json

console.log('ESTOY EJECUTANDO EL INDEX ACTUALIZADO');

console.log('Conexion a la base de datos establecida');

app.get('/', (req, res) => {
    res.setHeader('Content-Type', 'text/plain');
    res.send("BIENVENIDOS A CUANTO SABES DEL MUNDO")
});

const information = {  //info de mi proyecto
  nombre: "Cuanto sabes del mundo",
  descripcion: "API de preguntas de geografia",
  version: "1.0.0",
  estado: "activa"
}

app.get('/api', (req, res) => {
    res.json(information)   //devuelve info
})

//READ
//Obtengo todas las preguntas de la base de datos
app.get('/api/preguntas', async (req, res) => {
    const { data, error } = await supabase // Consulto la tabla preguntas y ordeno los resultados por ID.
        .from('preguntas')
        .select('*')
        .order('id', { ascending: true });

    if (error) {
        return res.status(500).json({ //si hay un error, devuelve mensaje
            message: 'Error al obtener las preguntas',
            error: error.message
        });
    }
    res.json(data) //si no hay error, devuelve las preguntas
})

//Busco una pregunta por su id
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
    
//CREATE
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

//UPDATE
//Modifico una pregunta existente por su id
app.put('/api/preguntas/:id', async (req, res) => {
    const { id } = req.params;

    const { data: preguntaExistente, error: errorBusqueda } = //verifico si la pregunta exixte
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

    const {  // obtengo los posibles datos nuevos enviados desde Postman.
        pregunta,
        opciones,
        respuesta_correcta,
        categoria,
        dificultad
    } = req.body;

    const cambios = {}; // Creo un objeto vacío donde voy a guardar solamente
    // los campos que el usuario quiere modificar.

    // Verifico qué campos fueron enviados.
    // Si un campo no es undefined, lo agrego al objeto cambios.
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

    // Actualizo en Supabase solamente los campos enviados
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

//DELETE
//Elimina una pregunta por su id
app.delete('/api/preguntas/:id', async (req, res) => {

    const { id } = req.params;

    const { data: preguntaExistente, error: errorBusqueda } = //verifico que exista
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

    const { error } = await supabase //si coincide se elimina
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

// Esta ruta sirve para comprobar si la API puede consultar Supabase.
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
    console.log(`Servidor funcionando en http://localhost:${PORT}`); //servidor donde va a funcionar mi programa 
});