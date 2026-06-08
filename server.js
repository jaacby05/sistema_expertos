const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Se asume que MONGO_URI está configurada en las variables de entorno de tu servidor (ej: Render/Railway)
// O puedes hardcodearla aquí si lo prefieres para pruebas:
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://jaacby05_db_user:ProjectsClass0@cluster0.xvxas9d.mongodb.net/sistemaexpertos";

let db;

async function conectarMongo() {
  if (db) return db;
  const client = await MongoClient.connect(MONGO_URI);
  db = client.db(); 
  console.log('MongoDB conectado exitosamente, DB:', db.databaseName);
  return db;
}

// ── POST /api/enfermedades — Registrar una nueva regla médica (Alta) ──
app.post('/api/enfermedades', async (req, res) => {
  try {
    const { codigo, diagnostico, sintomas, tratamiento, observaciones } = req.body;
    
    // Validamos que vengan los datos obligatorios tal cual tu lógica anterior
    if (!codigo || !diagnostico || !Array.isArray(sintomas) || !Array.isArray(tratamiento)) {
      return res.json({ success: false, error: 'Datos inválidos o faltantes' });
    }

    const database = await conectarMongo();
    const coleccion = database.collection('enfermedades');

    const doc = {
      codigo: codigo.trim(),
      diagnostico: diagnostico.trim(),
      sintomas: sintomas.map(s => s.trim().toLowerCase()), // normalizamos a minúsculas
      tratamiento: tratamiento.map(t => t.trim()),
      observaciones: observaciones ? observaciones.trim() : ""
    };

    const resultado = await coleccion.insertOne(doc);
    res.json({ 
      success: true, 
      message: 'Regla médica registrada correctamente',
      insertedId: resultado.insertedId 
    });
  } catch (e) {
    console.error('POST /api/enfermedades error:', e.message);
    res.json({ success: false, error: e.message });
  }
});

// ── GET /api/enfermedades — Obtener todas las reglas médicas (Listar / Inferencia) ──
app.get('/api/enfermedades', async (req, res) => {
  try {
    const database = await conectarMongo();
    const coleccion = database.collection('enfermedades');

    // Traemos todos los registros de la colección enfermedades
    const reglas = await coleccion.find({}).toArray();
    
    res.json({
      success: true,
      data: reglas
    });
  } catch (e) {
    console.error('GET /api/enfermedades error:', e.message);
    res.json({ success: false, error: e.message });
  }
});

// ── DELETE /api/enfermedades/:id — Eliminar una regla por su ID (Baja) ──
app.delete('/api/enfermedades/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const database = await conectarMongo();
    const coleccion = database.collection('enfermedades');

    const resultado = await coleccion.deleteOne({ _id: new ObjectId(id) });
    
    if (resultado.deletedCount === 1) {
      res.json({ success: true, message: 'Regla eliminada correctamente' });
    } else {
      res.json({ success: false, error: 'No se encontró la regla con el ID especificado' });
    }
  } catch (e) {
    console.error('DELETE /api/enfermedades error:', e.message);
    res.json({ success: false, error: e.message });
  }
});
// ── PUT /api/enfermedades/:id — Actualizar una regla existente (Editar) ──
app.put('/api/enfermedades/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { codigo, diagnostico, sintomas, tratamiento, observaciones } = req.body;

    if (!codigo || !diagnostico || !Array.isArray(sintomas) || !Array.isArray(tratamiento)) {
      return res.json({ success: false, error: 'Datos inválidos o faltantes' });
    }

    const database = await conectarMongo();
    const coleccion = database.collection('enfermedades');

    const updateDoc = {
      codigo: codigo.trim(),
      diagnostico: diagnostico.trim(),
      sintomas: sintomas.map(s => s.trim().toLowerCase()),
      tratamiento: tratamiento.map(t => t.trim()),
      observaciones: observaciones ? observaciones.trim() : ""
    };

    const resultado = await coleccion.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateDoc }
    );

    if (resultado.matchedCount === 1) {
      res.json({ success: true, message: 'Regla actualizada correctamente' });
    } else {
      res.json({ success: false, error: 'No se encontró la regla con el ID especificado' });
    }
  } catch (e) {
    console.error('PUT /api/enfermedades error:', e.message);
    res.json({ success: false, error: e.message });
  }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor API corriendo en el puerto ${PORT}`);
});
