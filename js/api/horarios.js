// =============================================
// horarios.js - Módulo de horarios laborales
// Proyecto: ReservaCECAR - Grupo05
// =============================================

/**
 * Obtiene todos los horarios laborales registrados en el sistema.
 * @returns {Promise} - Promesa con el arreglo de horarios
 */
function getHorarios() {
    return fetch(BASE_URL + '/api/horarios-laborales', {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Obtiene un horario laboral específico por su ID.
 * @param {number|string} id - ID del horario
 * @returns {Promise} - Promesa con los datos del horario
 */
function getHorarioPorId(id) {
    return fetch(BASE_URL + '/api/horarios-laborales/' + encodeURIComponent(id), {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Obtiene los horarios laborales de un profesional específico.
 * @param {number|string} profId - ID del profesional
 * @returns {Promise} - Promesa con los horarios del profesional
 */
function getHorariosPorProfesional(profId) {
    return fetch(BASE_URL + '/api/horarios-laborales?profesionalId=' + encodeURIComponent(profId), {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Crea un nuevo horario laboral en el sistema.
 * @param {Object} data - Datos del horario a crear
 * @returns {Promise} - Promesa con el horario creado
 */
function crearHorario(data) {
    return fetch(BASE_URL + '/api/horarios-laborales', {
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
 * Registra múltiples jornadas laborales en lote (operación masiva).
 * @param {Array} data - Arreglo de objetos de horario laboral
 * @returns {Promise} - Promesa con la respuesta del servidor
 */
function crearHorariosLote(data) {
    return fetch(BASE_URL + '/api/horarios-laborales/lote', {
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
 * Actualiza un horario laboral existente.
 * @param {number|string} id - ID del horario a actualizar
 * @param {Object} data - Nuevos datos del horario
 * @returns {Promise} - Promesa con el resultado de la actualización
 */
function actualizarHorario(id, data) {
    return fetch(BASE_URL + '/api/horarios-laborales/' + encodeURIComponent(id), {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    }).then(function(res) {
        return handleResponse(res);
    });
}

/**
 * Elimina un horario laboral por su ID.
 * @param {number|string} id - ID del horario a eliminar
 * @returns {Promise} - Promesa con la confirmación de eliminación
 */
function eliminarHorario(id) {
    return fetch(BASE_URL + '/api/horarios-laborales/' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    });
}
