/**
 * src/models/jugador.model.js
 * Capa de Datos (Model): Se encarga exclusivamente de las operaciones CRUD con la BD.
 */

const db = require('../../config/database');

class JugadorModel {
    /**
     * Obtiene todos los jugadores de la base de datos.
     * @returns {Promise<Array>} Lista de jugadores.
     */
    static getAll() {
        return new Promise((resolve, reject) => {
            db.all(`SELECT * FROM jugadores ORDER BY id DESC`, [], (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    }

    /**
     * Inserta un nuevo jugador.
     * @param {Object} jugadorData Datos del jugador.
     * @returns {Promise<Object>} Jugador insertado con su ID autogenerado.
     */
    static create(jugadorData) {
        return new Promise((resolve, reject) => {
            const { nombre, posicion, experiencia, cardio } = jugadorData;
            const query = `INSERT INTO jugadores (nombre, posicion, experiencia, cardio) VALUES (?, ?, ?, ?)`;
            
            db.run(query, [nombre, posicion, experiencia, cardio], function(err) {
                if (err) return reject(err);
                resolve({ 
                    id: this.lastID, 
                    nombre, 
                    posicion, 
                    experiencia, 
                    cardio 
                });
            });
        });
    }

    /**
     * Elimina un jugador por su ID.
     * @param {number|string} id Identificador del jugador.
     * @returns {Promise<boolean>} True si se eliminó, False si no existía.
     */
    static deleteById(id) {
        return new Promise((resolve, reject) => {
            db.run(`DELETE FROM jugadores WHERE id = ?`, [id], function(err) {
                if (err) return reject(err);
                resolve(this.changes > 0);
            });
        });
    }

    /**
     * Elimina todos los jugadores y reinicia el contador de IDs.
     * @returns {Promise<boolean>} True si se vació correctamente.
     */
    static deleteAll() {
        return new Promise((resolve, reject) => {
            db.serialize(() => {
                let hasError = false;
                db.run('DELETE FROM jugadores', function(err) {
                    if (err) { hasError = true; return reject(err); }
                });
                db.run('DELETE FROM sqlite_sequence WHERE name="jugadores"', function(err) {
                    if (err && !hasError) { return reject(err); }
                    if (!hasError) resolve(true);
                });
            });
        });
    }
    /**
     * Actualiza un jugador existente.
     * @param {number|string} id Identificador del jugador.
     * @param {Object} jugadorData Datos del jugador.
     * @returns {Promise<boolean>} True si se actualizó, False si no existía.
     */
    static update(id, jugadorData) {
        return new Promise((resolve, reject) => {
            const { nombre, posicion, experiencia, cardio } = jugadorData;
            const query = `UPDATE jugadores SET nombre = ?, posicion = ?, experiencia = ?, cardio = ? WHERE id = ?`;
            
            db.run(query, [nombre, posicion, experiencia, cardio, id], function(err) {
                if (err) return reject(err);
                resolve(this.changes > 0);
            });
        });
    }

    /**
     * Inserta múltiples jugadores por defecto (Todoterreno, exp:3, cardio:3)
     * @param {Array<string>} nombres Lista de nombres
     * @returns {Promise<number>} Número de jugadores insertados
     */
    static createBatch(nombres) {
        return new Promise((resolve, reject) => {
            if (!nombres || !Array.isArray(nombres) || nombres.length === 0) return resolve(0);
            
            db.serialize(() => {
                db.run('BEGIN TRANSACTION');
                const stmt = db.prepare(`INSERT INTO jugadores (nombre, posicion, experiencia, cardio) VALUES (?, 'Todoterreno', 3, 3)`);
                
                nombres.forEach(nombre => {
                    if (nombre && nombre.trim() !== '') {
                        stmt.run(nombre.trim());
                    }
                });
                
                stmt.finalize();
                db.run('COMMIT', function(err) {
                    if (err) {
                        db.run('ROLLBACK');
                        return reject(err);
                    }
                    resolve(nombres.length);
                });
            });
        });
    }
}

module.exports = JugadorModel;
