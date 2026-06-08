const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI;

let db;

async function conectarMongo() {
  if (db) return db;
  const client = await MongoClient.connect(MONGO_URI);
  db = client.db(); // Usa la base de datos definida en tu MONGO_URI (sistema_expertos)
  console.log('MongoDB conectado exitosamente, DB:', db.databaseName);
  return db;
}

// ── GET /api/enfermedades — Obtener todas las reglas médicas ──
app.get('/api/enfermedades', async (req, res) => {
  try {
    const database = await conectarMongo();
    const coleccion = database.collection('enfermedades');
    const reglas = await coleccion.find({}).toArray();
    res.json({ success: true, data: reglas });
  } catch (e) {
    console.error('GET /api/enfermedades error:', e.message);
    res.json({ success: false, error: e.message });
  }
});

// ── POST /api/enfermedades — Registrar nueva regla médica ──
app.post('/api/enfermedades', async (req, res) => {
  try {
    const { codigo, diagnostico, sintomas, tratamiento, observaciones } = req.body;
    
    if (!codigo || !diagnostico || !Array.isArray(sintomas) || !Array.isArray(tratamiento)) {
      return res.json({ success: false, error: 'Datos inválidos o faltantes' });
    }

    const database = await conectarMongo();
    const coleccion = database.collection('enfermedades');

    const doc = {
      codigo: codigo.trim(),
      diagnostico: diagnostico.trim(),
      sintomas: sintomas.map(s => s.trim().toLowerCase()),
      tratamiento: tratamiento.map(t => t.trim()),
      observaciones: observaciones ? observaciones.trim() : ""
    };

    const resultado = await coleccion.insertOne(doc);
    res.json({ success: true, message: 'Regla registrada con éxito', insertedId: resultado.insertedId });
  } catch (e) {
    console.error('POST /api/enfermedades error:', e.message);
    res.json({ success: false, error: e.message });
  }
});

// ── PUT /api/enfermedades/:id — Editar una regla existente (Para tu admin.php) ──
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
      res.json({ success: false, error: 'No se encontró la regla en MongoDB' });
    }
  } catch (e) {
    console.error('PUT /api/enfermedades error:', e.message);
    res.json({ success: false, error: e.message });
  }
});

// ── DELETE /api/enfermedades/:id — Eliminar regla médica ──
app.delete('/api/enfermedades/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const database = await conectarMongo();
    const coleccion = database.collection('enfermedades');
    const resultado = await coleccion.deleteOne({ _id: new ObjectId(id) });
    
    if (resultado.deletedCount === 1) {
      res.json({ success: true, message: 'Regla eliminada' });
    } else {
      res.json({ success: false, error: 'No se encontró la regla' });
    }
  } catch (e) {
    console.error('DELETE /api/enfermedades error:', e.message);
    res.json({ success: false, error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor de Enfermedades corriendo en puerto ${PORT}`));
