/**
 * src/routes/api.routes.js
 * Capa de Rutas: Define los endpoints y los vincula a sus controladores correspondientes.
 */

const express = require('express');
const router = express.Router();
const JugadorController = require('../controllers/jugador.controller');

// Rutas CRUD para jugadores
router.post('/jugadores', JugadorController.create);
router.post('/jugadores/batch', JugadorController.createBatch);
router.get('/jugadores', JugadorController.getAll);
router.put('/jugadores/:id', JugadorController.update);
router.delete('/jugadores/:id', JugadorController.delete);
router.delete('/jugadores', JugadorController.deleteAll);

// Rutas para generación de equipos (Balanceo)
router.get('/equipos/aleatorio', JugadorController.generarEquiposAleatorios);
router.get('/equipos/equilibrado', JugadorController.generarEquiposEquilibrados);

module.exports = router;
