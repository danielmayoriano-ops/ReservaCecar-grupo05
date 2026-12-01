// =============================================
// profesionales.js - Módulo de profesionales
// Proyecto: ReservaCECAR - Grupo05
// =============================================

/**
 * Obtiene la lista completa de profesionales.
 * @returns {Promise} - Promesa con el arreglo de profesionales
 */
function getProfesionales() {
    var pActivos = fetch(BASE_URL + '/api/profesionales?soloActivos=true', {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    }).catch(function() { return []; });

    var pTodos = fetch(BASE_URL + '/api/profesionales?soloActivos=false', {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    }).catch(function() { return []; });

    return Promise.all([pActivos, pTodos]).then(function(resultados) {
        var activos = Array.isArray(resultados[0]) ? resultados[0] : (resultados[0] && Array.isArray(resultados[0].data) ? resultados[0].data : []);
        var inactivosOTodos = Array.isArray(resultados[1]) ? resultados[1] : (resultados[1] && Array.isArray(resultados[1].data) ? resultados[1].data : []);

        var mapa = {};
        var activosIds = {};

        activos.forEach(function(p) {
            var id = p.id || p.Id || p.profesionalId;
            if (!id) return;
            var valEstado = (p.estado !== undefined && p.estado !== null) ? p.estado :
                            ((p.Estado !== undefined && p.Estado !== null) ? p.Estado :
                            ((p.activo !== undefined && p.activo !== null) ? p.activo : p.Activo));
            var marcadoInactivo = (valEstado === false || valEstado === 0 ||
                (typeof valEstado === 'string' && /^(inactivo|false|0|no|desactivado)$/i.test(valEstado.trim())));
            if (marcadoInactivo) {
                p.estado = false;
                p.Estado = false;
                p.activo = false;
            } else {
                p.estado = true;
                p.Estado = true;
                p.activo = true;
                activosIds[id] = true;
            }
            mapa[id] = p;
        });

        inactivosOTodos.forEach(function(p) {
            var id = p.id || p.Id || p.profesionalId;
            if (!id || activosIds[id]) return;
            p.estado = false;
            p.Estado = false;
            p.activo = false;
            mapa[id] = p;
        });

        return Object.keys(mapa).map(function(k) { return mapa[k]; });
    });
}

/**
 * Obtiene un profesional específico por su ID.
 * @param {number|string} id - ID del profesional
 * @returns {Promise} - Promesa con los datos del profesional
 */
function getProfesionalPorId(id) {
    return fetch(BASE_URL + '/api/profesionales/' + encodeURIComponent(id), {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Crea un nuevo profesional en el sistema.
 * @param {Object} data - Datos del profesional
 * @returns {Promise} - Promesa con el profesional creado
 */
function crearProfesional(data) {
    return fetch(BASE_URL + '/api/profesionales', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Actualiza los datos de un profesional existente.
 * @param {number|string} id - ID del profesional a actualizar
 * @param {Object} data - Nuevos datos del profesional
 * @returns {Promise} - Promesa con el resultado de la actualización
 */
function actualizarProfesional(id, data) {
    return fetch(BASE_URL + '/api/profesionales/' + encodeURIComponent(id), {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    }).then(function(res) {
        return handleResponse(res);
    });
}

/**
 * Elimina un profesional del sistema por su ID.
 * @param {number|string} id - ID del profesional a eliminar
 * @returns {Promise} - Promesa con la confirmación de eliminación
 */
function eliminarProfesional(id) {
    return fetch(BASE_URL + '/api/profesionales/' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    });
}
