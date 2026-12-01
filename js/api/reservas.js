// =============================================
// reservas.js - Módulo de reservas
// Proyecto: ReservaCECAR - Grupo05
// =============================================

/**
 * Obtiene las reservas del sistema aplicando filtros de fechas.
 * @param {Object} filtros - Objeto con FechaInicio y FechaFin (formato YYYY-MM-DD)
 * @returns {Promise} - Promesa con el arreglo de reservas
 */
function getReservas(filtros) {
    var url = BASE_URL + '/api/reservas';

    if (filtros && (filtros.FechaInicio || filtros.FechaFin)) {
        var params = [];
        if (filtros.FechaInicio) params.push('FechaInicio=' + encodeURIComponent(filtros.FechaInicio));
        if (filtros.FechaFin) params.push('FechaFin=' + encodeURIComponent(filtros.FechaFin));
        url += '?' + params.join('&');
    }

    return fetch(url, {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Obtiene una reserva específica por su ID.
 * @param {number|string} id - ID de la reserva
 * @returns {Promise} - Promesa con los datos de la reserva
 */
function getReservaPorId(id) {
    return fetch(BASE_URL + '/api/reservas/' + encodeURIComponent(id), {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Crea una nueva reserva para un cliente nuevo (sin cuenta registrada).
 * Operación pública que requiere cabecera X-Empresa-Id sin token Bearer.
 * @param {Object} data - Datos de la reserva y del cliente nuevo
 * @returns {Promise} - Promesa con la reserva creada
 */
function crearReservaClienteNuevo(data) {
    return fetch(BASE_URL + '/api/reservas', {
        method: 'POST',
        headers: getPublicHeaders(),
        body: JSON.stringify(data)
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Crea una nueva reserva para un cliente ya registrado en el sistema.
 * Requiere autenticación mediante Bearer token.
 * @param {Object} data - Datos de la reserva { Fecha, ServicioId, ClienteId, ProfesionalId }
 * @returns {Promise} - Promesa con la reserva creada
 */
function crearReservaClienteRegistrado(data) {
    return fetch(BASE_URL + '/api/reservas', {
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
 * Actualiza los datos de una reserva existente.
 * @param {number|string} id - ID de la reserva a actualizar
 * @param {Object} data - Nuevos datos de la reserva
 * @returns {Promise} - Promesa con el resultado
 */
function actualizarReserva(id, data) {
    return fetch(BASE_URL + '/api/reservas/' + encodeURIComponent(id), {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    }).then(function(res) {
        return handleResponse(res);
    });
}

/**
 * Cancela una reserva existente por su ID.
 * @param {number|string} id - ID de la reserva a cancelar
 * @returns {Promise} - Promesa con la confirmación de cancelación
 */
function cancelarReserva(id) {
    return fetch(BASE_URL + '/api/reservas/' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    });
}
