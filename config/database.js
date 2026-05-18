/**
 * config/database.js
 * Inicializa y exporta la conexión a SQLite usando patrón Singleton.
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Patrón Singleton para la instancia de la base de datos
let dbInstance = null;

const getDatabase = () => {
    if (dbInstance) {
        return dbInstance;
    }

    const dbPath = path.resolve(__dirname, '../pachangas.db');
    
    dbInstance = new sqlite3.Database(dbPath, (err) => {
        if (err) {
            console.error('❌ Error al conectar a SQLite:', err.message);
            throw err;
        }
        console.log('✅ Base de datos SQLite conectada localmente.');
    });

    // Inicializar esquema de la base de datos (Responsabilidad Única de inicialización)
    inicializarTablas(dbInstance);

    return dbInstance;
};

/**
 * Crea las tablas necesarias si no existen.
 * Aplicando restricciones STRICT a nivel de base de datos.
 * @param {sqlite3.Database} db 
 */
const inicializarTablas = (db) => {
    db.serialize(() => {
        db.run(`
            CREATE TABLE IF NOT EXISTS jugadores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                posicion TEXT CHECK(posicion IN ('Portero', 'Defensa', 'Medio', 'Delantero', 'Todoterreno')),
                experiencia INTEGER CHECK(experiencia BETWEEN 1 AND 5),
                cardio INTEGER CHECK(cardio BETWEEN 1 AND 5)
            )
        `, (err) => {
            if (err) {
                console.error('❌ Error al crear la tabla jugadores:', err.message);
            } else {
                console.log('✅ Tabla "jugadores" lista y verificada.');
            }
        });
    });
};

module.exports = getDatabase();
