// =============================================
// eventualidades.js - Módulo de eventualidades
// Proyecto: ReservaCECAR - Grupo05
// =============================================

/**
 * Obtiene la lista completa de eventualidades registradas.
 * @returns {Promise} - Promesa con el arreglo de eventualidades
 */
function getEventualidades() {
    return fetch(BASE_URL + '/api/eventualidades', {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Obtiene una eventualidad específica por su ID.
 * @param {number|string} id - ID de la eventualidad
 * @returns {Promise} - Promesa con los datos de la eventualidad
 */
function getEventualidadPorId(id) {
    return fetch(BASE_URL + '/api/eventualidades/' + encodeURIComponent(id), {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Crea eventualidades en lote (una o varias a la vez).
 * @param {Object} data - Datos de la eventualidad { ProfesionalId, Motivo, Observacion, Periodos }
 * @returns {Promise} - Promesa con la respuesta del servidor
 */
function crearEventualidad(data) {
    return fetch(BASE_URL + '/api/eventualidades/lote', {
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
 * Actualiza una eventualidad existente por su ID.
 * @param {number|string} id - ID de la eventualidad a actualizar
 * @param {Object} data - Nuevos datos de la eventualidad
 * @returns {Promise} - Promesa con el resultado de la actualización
 */
function actualizarEventualidad(id, data) {
    return fetch(BASE_URL + '/api/eventualidades/' + encodeURIComponent(id), {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    }).then(function(res) {
        return handleResponse(res);
    });
}

/**
 * Elimina una eventualidad por su ID.
 * @param {number|string} id - ID de la eventualidad a eliminar
 * @returns {Promise} - Promesa con la confirmación de eliminación
 */
function eliminarEventualidad(id) {
    return fetch(BASE_URL + '/api/eventualidades/' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    });
}
