/**
 * server.js
 * Punto de entrada principal de la aplicación.
 * Aplica Clean Code delegando responsabilidades a routers y controladores.
 */

const express = require('express');
const path = require('path');
const apiRoutes = require('./src/routes/api.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Middlewares Globales
app.use(express.json()); // Parseo de JSON en el body

// 2. Servir Archivos Estáticos (Frontend SPA)
// Se expone la carpeta 'public' en la raíz (/)
app.use(express.static(path.join(__dirname, 'public')));

// 3. Montar el Enrutador de la API
// Todas las rutas de negocio están prefijadas con /api
app.use('/api', apiRoutes);

// 4. Iniciar el Servidor (Solo si NO estamos en Vercel)
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`
=========================================
 ⚽ FutPocho - Servidor Iniciado
=========================================
 🚀 URL Local: http://localhost:${PORT}
 📂 Arquitectura: Modular (MVC / Clean Code)
=========================================
        `);
    });
}

// 5. Exportar para Vercel (Serverless)
module.exports = app;