// =============================================
// ui.js - Funciones utilitarias de interfaz y validaciones de tiempo
// Proyecto: ReservaCECAR - Grupo05
// =============================================

/**
 * Muestra un mensaje de alerta en el contenedor de alertas de la página.
 * El mensaje desaparece automáticamente después de 4 segundos.
 * @param {string} mensaje - Texto del mensaje a mostrar
 * @param {string} tipo - Tipo de alerta: 'exito', 'error' o 'info'
 */
function mostrarMensaje(mensaje, tipo) {
    var contenedor = document.getElementById('contenedor-alertas');
    if (!contenedor) return;

    var alerta = document.createElement('div');
    alerta.className = 'alerta alerta-' + tipo;
    alerta.textContent = mensaje;

    contenedor.appendChild(alerta);

    setTimeout(function() {
        if (alerta.parentNode) {
            alerta.parentNode.removeChild(alerta);
        }
    }, 4500);
}

/**
 * Muestra un cuadro de diálogo de confirmación al usuario.
 * @param {string} mensaje - Mensaje de confirmación a mostrar
 * @returns {boolean} - true si el usuario confirmó, false si canceló
 */
function confirmar(mensaje) {
    return window.confirm(mensaje);
}

/**
 * Muestra u oculta el overlay de carga (spinner) de la página.
 * @param {boolean} mostrar - true para mostrar el spinner, false para ocultarlo
 */
function mostrarCargando(mostrar) {
    var cargando = document.getElementById('cargando');
    if (cargando) {
        cargando.style.display = mostrar ? 'flex' : 'none';
    }
}

/**
 * Limpia y resetea todos los campos de un formulario.
 * @param {string} formId - ID del formulario a limpiar
 */
function limpiarFormulario(formId) {
    var form = document.getElementById(formId);
    if (form) {
        form.reset();
    }
}

/**
 * Retorna la fecha actual local en formato YYYY-MM-DD
 * @returns {string} - Fecha en formato 'YYYY-MM-DD'
 */
function obtenerFechaHoy() {
    var ahora = new Date();
    var año = ahora.getFullYear();
    var mes = String(ahora.getMonth() + 1).padStart(2, '0');
    var dia = String(ahora.getDate()).padStart(2, '0');
    return año + '-' + mes + '-' + dia;
}

/**
 * Retorna la fecha y hora actual local en formato YYYY-MM-DDTHH:MM
 * Ideal para el atributo min de inputs tipo datetime-local.
 * @returns {string} - Fecha y hora en formato 'YYYY-MM-DDTHH:MM'
 */
function obtenerFechaHoraActual() {
    var ahora = new Date();
    var año = ahora.getFullYear();
    var mes = String(ahora.getMonth() + 1).padStart(2, '0');
    var dia = String(ahora.getDate()).padStart(2, '0');
    var horas = String(ahora.getHours()).padStart(2, '0');
    var minutos = String(ahora.getMinutes()).padStart(2, '0');
    return año + '-' + mes + '-' + dia + 'T' + horas + ':' + minutos;
}

/**
 * Valida si una fecha y hora corresponden a un momento que ya pasó.
 * Si por ejemplo son las 2:00 PM del 26/11/2026, no permite horarios <= 14:00 ni fechas anteriores.
 * @param {string} fechaStr - Fecha en formato YYYY-MM-DD
 * @param {string} [horaStr] - Hora en formato HH:MM o HH:MM:SS
 * @returns {boolean} - true si ya pasó, false si es válida y futura
 */
function esFechaHoraPasada(fechaStr, horaStr) {
    if (!fechaStr) return true;

    var hoy = obtenerFechaHoy();

    // 1. Si la fecha es anterior al día de hoy, ya es inválida
    if (fechaStr < hoy) {
        return true;
    }

    // 2. Si la fecha es el día de hoy, comparar con la hora actual
    if (fechaStr === hoy && horaStr) {
        var ahora = new Date();
        var horaActual = String(ahora.getHours()).padStart(2, '0') + ':' + String(ahora.getMinutes()).padStart(2, '0');
        var horaLimpia = horaStr.substring(0, 5); // Normalizar a HH:MM

        // Si la hora del turno es menor o igual a la hora actual de hoy, ya pasó
        if (horaLimpia <= horaActual) {
            return true;
        }
    }

    return false;
}
