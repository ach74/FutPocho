/**
 * src/services/balancer.service.js
 * Capa de Servicio (Service): Contiene la lógica pura del negocio (algoritmos de balanceo).
 * Funciones sin efectos secundarios (Pure Functions), respetando el SRP.
 */

class BalancerService {
    /**
     * Algoritmo Fisher-Yates para mezclar un array de forma verdaderamente aleatoria.
     * @param {Array} array El array a mezclar.
     * @returns {Array} Array mezclado.
     */
    static _shuffle(array) {
        let currentIndex = array.length, randomIndex;
        while (currentIndex !== 0) {
            randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
        }
        return array;
    }

    /**
     * Genera dos equipos dividiendo los jugadores al azar.
     * @param {Array} jugadores Lista de jugadores.
     * @returns {Object} { equipoA, equipoB }
     */
    static generarAleatorio(jugadores) {
        const mezclados = this._shuffle([...jugadores]);
        const equipoA = [];
        const equipoB = [];

        mezclados.forEach((jugador, i) => {
            if (i % 2 === 0) equipoA.push(jugador);
            else equipoB.push(jugador);
        });

        return { equipoA, equipoB };
    }

    /**
     * Genera dos equipos equilibrados basándose en posiciones y ponderación de experiencia y cardio.
     * @param {Array} jugadores Lista de jugadores.
     * @returns {Object} { equipoA, equipoB }
     */
    static generarEquilibrado(jugadores) {
        // 1. Calcular el rendimiento individual: Score = (experiencia * 0.6) + (cardio * 0.4)
        const conScore = jugadores.map(j => ({
            ...j,
            score: (j.experiencia * 0.6) + (j.cardio * 0.4)
        }));

        const equipoA = [];
        const equipoB = [];

        // Trackers de estado para tomar la decisión más justa en cada paso
        const estadoA = { scoreTotal: 0, posiciones: {} };
        const estadoB = { scoreTotal: 0, posiciones: {} };

        const asignar = (jugador, equipo, estado) => {
            equipo.push(jugador);
            estado.scoreTotal += jugador.score;
            estado.posiciones[jugador.posicion] = (estado.posiciones[jugador.posicion] || 0) + 1;
        };

        // 2. Agrupar y procesar en un orden lógico (sin Todoterrenos aún)
        const ordenPosiciones = ['Portero', 'Defensa', 'Medio', 'Delantero'];

        ordenPosiciones.forEach(pos => {
            // Filtrar los de esta posición y ordenar de mayor a menor score
            const grupo = conScore
                .filter(j => j.posicion === pos)
                .sort((a, b) => b.score - a.score);

            grupo.forEach(jugador => {
                const cuentaA = estadoA.posiciones[pos] || 0;
                const cuentaB = estadoB.posiciones[pos] || 0;

                // Si un equipo necesita más jugadores en esta posición para igualar
                if (cuentaA < cuentaB) {
                    asignar(jugador, equipoA, estadoA);
                } else if (cuentaB < cuentaA) {
                    asignar(jugador, equipoB, estadoB);
                } else {
                    // Si ambos tienen igual número en esta posición, desempatar por el nivel global
                    if (estadoA.scoreTotal <= estadoB.scoreTotal) {
                        asignar(jugador, equipoA, estadoA);
                    } else {
                        asignar(jugador, equipoB, estadoB);
                    }
                }
            });
        });

        // 3. Procesar Todoterrenos (Comodines) basados en Déficit
        const calcularDeficit = (estado) => {
            let faltan = 0;
            if ((estado.posiciones['Defensa'] || 0) === 0) faltan++;
            if ((estado.posiciones['Medio'] || 0) === 0) faltan++;
            if ((estado.posiciones['Delantero'] || 0) === 0) faltan++;
            
            const comodines = estado.posiciones['Todoterreno'] || 0;
            return Math.max(0, faltan - comodines);
        };

        const todoterrenos = conScore
            .filter(j => j.posicion === 'Todoterreno')
            .sort((a, b) => b.score - a.score);

        todoterrenos.forEach(jugador => {
            const defA = calcularDeficit(estadoA);
            const defB = calcularDeficit(estadoB);

            if (defA > defB) {
                asignar(jugador, equipoA, estadoA);
            } else if (defB > defA) {
                asignar(jugador, equipoB, estadoB);
            } else {
                // Si el déficit es igual, repartir normalmente
                const cuentaA = estadoA.posiciones['Todoterreno'] || 0;
                const cuentaB = estadoB.posiciones['Todoterreno'] || 0;

                if (cuentaA < cuentaB) {
                    asignar(jugador, equipoA, estadoA);
                } else if (cuentaB < cuentaA) {
                    asignar(jugador, equipoB, estadoB);
                } else {
                    if (estadoA.scoreTotal <= estadoB.scoreTotal) {
                        asignar(jugador, equipoA, estadoA);
                    } else {
                        asignar(jugador, equipoB, estadoB);
                    }
                }
            }
        });

        return { equipoA, equipoB };
    }
}

module.exports = BalancerService;
