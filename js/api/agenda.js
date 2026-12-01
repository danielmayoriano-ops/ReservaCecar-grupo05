// =============================================
// agenda.js - Módulo de agenda y disponibilidad
// Proyecto: ReservaCECAR - Grupo05
// =============================================

/**
 * Obtiene la agenda completa para una fecha específica.
 * @param {string} fecha - Fecha en formato YYYY-MM-DD
 * @returns {Promise} - Promesa con la agenda del día
 */
function getAgendaPorFecha(fecha) {
    return fetch(BASE_URL + '/api/agenda/' + encodeURIComponent(fecha), {
        method: 'GET',
        headers: getHeaders()
    }).then(function(res) {
        return handleResponse(res);
    }).then(function(datos) {
        return extraerDatos(datos);
    });
}

/**
 * Consulta la disponibilidad de horarios para realizar una reserva.
 * @param {string} fecha - Fecha en formato YYYY-MM-DD
 * @param {number|string} servicioId - ID del servicio solicitado
 * @param {number|string|null} profesionalId - ID del profesional (opcional)
 * @returns {Promise} - Promesa con los horarios disponibles
 */
function getDisponibilidad(fecha, servicioId, profesionalId) {
    var url = BASE_URL + '/api/agenda?fecha=' + encodeURIComponent(fecha) + '&servicioId=' + encodeURIComponent(servicioId);

    if (profesionalId) {
        url += '&profesionalId=' + encodeURIComponent(profesionalId);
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
