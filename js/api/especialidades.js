// =============================================
// especialidades.js - Módulo de especialidades
// Proyecto: ReservaCECAR - Grupo05
// =============================================

/**
 * Obtiene todas las especialidades registradas.
 * @returns {Promise} - Promesa con el arreglo de especialidades
 */
function getEspecialidades() {
    return fetch(BASE_URL + '/api/especialidades', {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Obtiene una especialidad específica por su ID.
 * @param {number|string} id - ID de la especialidad
 * @returns {Promise} - Promesa con los datos de la especialidad
 */
function getEspecialidadPorId(id) {
    return fetch(BASE_URL + '/api/especialidades/' + encodeURIComponent(id), {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Crea una nueva especialidad en el sistema.
 * @param {Object} data - Datos de la especialidad { Nombre }
 * @returns {Promise} - Promesa con la especialidad creada
 */
function crearEspecialidad(data) {
    return fetch(BASE_URL + '/api/especialidades', {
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
 * Actualiza los datos de una especialidad existente.
 * @param {number|string} id - ID de la especialidad a actualizar
 * @param {Object} data - Nuevos datos { Nombre }
 * @returns {Promise} - Promesa con la especialidad actualizada
 */
function actualizarEspecialidad(id, data) {
    return fetch(BASE_URL + '/api/especialidades/' + encodeURIComponent(id), {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    }).then(function(res) {
        return handleResponse(res);
    });
}

/**
 * Elimina una especialidad por su ID.
 * @param {number|string} id - ID de la especialidad a eliminar
 * @returns {Promise} - Promesa con la confirmación de eliminación
 */
function eliminarEspecialidad(id) {
    return fetch(BASE_URL + '/api/especialidades/' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    });
}
