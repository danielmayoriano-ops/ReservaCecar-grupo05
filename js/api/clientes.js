// =============================================
// clientes.js - Módulo de gestión de clientes
// Proyecto: ReservaCECAR - Grupo05
// =============================================

/**
 * Obtiene la lista completa de clientes del sistema.
 * @returns {Promise} - Promesa con el arreglo de clientes
 */
function getClientes() {
    return fetch(BASE_URL + '/api/clientes', {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Busca un cliente por su número de documento.
 * @param {string} doc - Número de documento del cliente
 * @returns {Promise} - Promesa con los datos del cliente
 */
function getClientePorDocumento(doc) {
    return fetch(BASE_URL + '/api/clientes/' + encodeURIComponent(doc), {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Crea un nuevo cliente en el sistema.
 * @param {Object} data - Datos del cliente a crear
 * @returns {Promise} - Promesa con el cliente creado
 */
function crearCliente(data) {
    return fetch(BASE_URL + '/api/clientes', {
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
 * Actualiza los datos de un cliente existente.
 * @param {number|string} id - ID del cliente a actualizar
 * @param {Object} data - Nuevos datos del cliente
 * @returns {Promise} - Promesa con el resultado de la actualización
 */
function actualizarCliente(id, data) {
    return fetch(BASE_URL + '/api/clientes/' + encodeURIComponent(id), {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    }).then(function(res) {
        return handleResponse(res);
    });
}

/**
 * Elimina un cliente del sistema por su ID.
 * @param {number|string} id - ID del cliente a eliminar
 * @returns {Promise} - Promesa con la confirmación de eliminación
 */
function eliminarCliente(id) {
    return fetch(BASE_URL + '/api/clientes/' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    });
}
