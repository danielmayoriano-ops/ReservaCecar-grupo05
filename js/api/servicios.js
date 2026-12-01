// =============================================
// servicios.js - Módulo de servicios
// Proyecto: ReservaCECAR - Grupo05
// =============================================

/**
 * Obtiene la lista completa de servicios ofrecidos por la empresa.
 * @returns {Promise} - Promesa con el arreglo de servicios
 */
function getServicios() {
    return fetch(BASE_URL + '/api/servicios', {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Obtiene un servicio específico por su ID.
 * @param {number|string} id - ID del servicio
 * @returns {Promise} - Promesa con los datos del servicio
 */
function getServicioPorId(id) {
    return fetch(BASE_URL + '/api/servicios/' + encodeURIComponent(id), {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Crea un nuevo servicio en el sistema.
 * @param {Object} data - Datos del servicio a crear
 * @returns {Promise} - Promesa con el servicio creado
 */
function crearServicio(data) {
    return fetch(BASE_URL + '/api/servicios', {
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
 * Actualiza los datos de un servicio existente.
 * @param {number|string} id - ID del servicio a actualizar
 * @param {Object} data - Nuevos datos del servicio
 * @returns {Promise} - Promesa con el resultado de la actualización
 */
function actualizarServicio(id, data) {
    return fetch(BASE_URL + '/api/servicios/' + encodeURIComponent(id), {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    }).then(function(res) {
        return handleResponse(res);
    });
}

/**
 * Elimina un servicio del sistema por su ID.
 * @param {number|string} id - ID del servicio a eliminar
 * @returns {Promise} - Promesa con la confirmación de eliminación
 */
function eliminarServicio(id) {
    return fetch(BASE_URL + '/api/servicios/' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    });
}
