/**
 * src/controllers/jugador.controller.js
 * Capa de Controlador (Controller): Maneja las peticiones HTTP (req, res).
 * Orquesta la comunicación entre el modelo y el servicio.
 */

const JugadorModel = require('../models/jugador.model');
const BalancerService = require('../services/balancer.service');

class JugadorController {
    /**
     * POST /api/jugadores
     * Crea un nuevo jugador.
     */
    static async create(req, res) {
        try {
            const { nombre, posicion, experiencia, cardio } = req.body;
            
            // Validaciones básicas de entrada
            if (!nombre || !posicion || !experiencia || !cardio) {
                return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
            }

            const nuevoJugador = await JugadorModel.create({
                nombre: nombre.trim(),
                posicion,
                experiencia: parseInt(experiencia),
                cardio: parseInt(cardio)
            });

            res.status(201).json(nuevoJugador);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * POST /api/jugadores/batch
     * Crea múltiples jugadores a partir de un array de nombres.
     */
    static async createBatch(req, res) {
        try {
            const { nombres } = req.body;
            
            if (!nombres || !Array.isArray(nombres)) {
                return res.status(400).json({ error: 'Se requiere un array de nombres.' });
            }

            const insertados = await JugadorModel.createBatch(nombres);
            res.status(201).json({ message: `${insertados} jugadores añadidos correctamente.` });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * GET /api/jugadores
     * Obtiene el listado de jugadores.
     */
    static async getAll(req, res) {
        try {
            const jugadores = await JugadorModel.getAll();
            res.json(jugadores);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * DELETE /api/jugadores/:id
     * Elimina un jugador específico.
     */
    static async delete(req, res) {
        try {
            const { id } = req.params;
            const eliminado = await JugadorModel.deleteById(id);
            
            if (!eliminado) {
                return res.status(404).json({ error: 'Jugador no encontrado.' });
            }

            res.json({ message: 'Jugador eliminado correctamente.' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * PUT /api/jugadores/:id
     * Actualiza un jugador existente.
     */
    static async update(req, res) {
        try {
            const { id } = req.params;
            const { nombre, posicion, experiencia, cardio } = req.body;
            
            if (!nombre || !posicion || !experiencia || !cardio) {
                return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
            }

            const actualizado = await JugadorModel.update(id, {
                nombre: nombre.trim(),
                posicion,
                experiencia: parseInt(experiencia),
                cardio: parseInt(cardio)
            });

            if (!actualizado) {
                return res.status(404).json({ error: 'Jugador no encontrado.' });
            }

            res.json({ message: 'Jugador actualizado correctamente.' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * GET /api/equipos/aleatorio
     * Genera equipos de forma puramente aleatoria.
     */
    static async generarEquiposAleatorios(req, res) {
        try {
            const jugadores = await JugadorModel.getAll();
            
            if (jugadores.length < 2) {
                return res.status(400).json({ error: 'Se requieren al menos 2 jugadores.' });
            }

            const equipos = BalancerService.generarAleatorio(jugadores);
            res.json(equipos);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * GET /api/equipos/equilibrado
     * Genera equipos balanceados por nivel (experiencia y físico).
     */
    static async generarEquiposEquilibrados(req, res) {
        try {
            const jugadores = await JugadorModel.getAll();
            
            if (jugadores.length < 2) {
                return res.status(400).json({ error: 'Se requieren al menos 2 jugadores.' });
            }

            const equipos = BalancerService.generarEquilibrado(jugadores);
            res.json(equipos);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * DELETE /api/jugadores
     * Elimina todos los jugadores.
     */
    static async deleteAll(req, res) {
        try {
            await JugadorModel.deleteAll();
            res.json({ message: 'Todos los jugadores han sido eliminados.' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = JugadorController;
