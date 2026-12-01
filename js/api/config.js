// =============================================
// config.js - Configuración central de la API
// Proyecto: ReservaCECAR - Grupo05
// =============================================

// URL base del servidor backend (servidor oficial de CECAR según proyecto del docente y Postman)
var BASE_URL = "https://api.ehily.cecar.cloud";

// Identificador de la empresa asignada
var EMPRESA_ID = 20;

// Clave de API para endpoints públicos asignada al Grupo05
var API_KEY = localStorage.getItem('apiKey') || "V3#nL7@q";

/**
 * Retorna los headers para peticiones autenticadas del gestor.
 * Si existe un token JWT, envía Authorization Bearer tal como en el proyecto del docente.
 * Si no hay token, envía las cabeceras de contexto de empresa y api-key.
 */
function getHeaders() {
    var token = localStorage.getItem('token');
    var headers = {
        'Content-Type': 'application/json'
    };
    if (token) {
        headers['Authorization'] = 'Bearer ' + token;
    } else {
        headers['X-Empresa-Id'] = EMPRESA_ID.toString();
        headers['X-Api-Key'] = API_KEY;
    }
    return headers;
}

/**
 * Retorna los headers públicos requeridos por el backend.
 * Incluye Content-Type, X-Empresa-Id y X-Api-Key.
 */
function getPublicHeaders() {
    var token = localStorage.getItem('token');
    var headers = {
        'Content-Type': 'application/json',
        'X-Empresa-Id': EMPRESA_ID.toString(),
        'X-Api-Key': API_KEY
    };
    if (token) {
        headers['Authorization'] = 'Bearer ' + token;
    }
    return headers;
}

/**
 * Maneja la respuesta de la API de forma 100% segura contra cuerpos vacíos:
 * - Previene errores 'Unexpected end of JSON input' cuando el backend responde 200/201/204 sin cuerpo JSON.
 * - Detecta errores con { success: false } retornados por la API.
 * - Extrae mensajes de error legibles del backend.
 * @param {Response} res - Objeto de respuesta fetch
 * @returns {Promise} - Promesa con los datos o error
 */
function handleResponse(res) {
    if (res.status === 204) {
        return Promise.resolve({ success: true, data: [] });
    }

    return res.text().then(function(texto) {
        var datos = null;
        if (texto && texto.trim() !== '') {
            try {
                datos = JSON.parse(texto);
            } catch(e) {
                // Si el servidor devolvió texto plano
                datos = texto;
            }
        }

        if (res.ok) {
            if (datos && typeof datos === 'object' && datos.success === false) {
                throw new Error(datos.message || 'Error reportado por el servidor');
            }
            return datos !== null ? datos : { success: true, data: [] };
        }

        // Si la respuesta fue un código de error HTTP (400, 404, 500, etc.)
        var mensaje = 'Error HTTP ' + res.status;
        if (datos && typeof datos === 'object') {
            mensaje = datos.message || datos.error || datos.title || JSON.stringify(datos);
        } else if (typeof datos === 'string' && datos.trim()) {
            mensaje = datos;
        }
        throw new Error(mensaje);
    });
}

/**
 * Extrae los datos reales cuando la API devuelve la estructura { success: true, data: [...] }
 * @param {any} respuesta - Objeto retornado por handleResponse
 * @returns {any} - Datos desenvueltos o la respuesta original
 */
function extraerDatos(respuesta) {
    if (!respuesta) return [];
    if (Array.isArray(respuesta)) return respuesta;
    if (respuesta && respuesta.data !== undefined) {
        return respuesta.data;
    }
    return respuesta;
}
