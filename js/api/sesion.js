// =============================================
// sesion.js - Gestión de sesión y autenticación
// Proyecto: ReservaCECAR - Grupo05
// =============================================

/**
 * Inicia sesión en el sistema.
 * Envía las credenciales al endpoint /api/sesion
 * En el backend de Cecar, este endpoint solo requiere Content-Type: application/json
 * @param {string} usuario - Correo del usuario gestor
 * @param {string} clave - Contraseña del usuario
 * @returns {Promise} - Promesa con la respuesta del servidor
 */
function login(usuario, clave) {
    return fetch(BASE_URL + '/api/sesion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ Usuario: usuario, Clave: clave })
    }).then(function(res) {
        return handleResponse(res);
    });
}

/**
 * Cierra la sesión actual.
 * Elimina completamente todos los datos de sesión almacenados en localStorage y sessionStorage.
 */
function logout() {
    localStorage.clear();
    sessionStorage.clear();
}

/**
 * Obtiene el token de autenticación almacenado en localStorage.
 * @returns {string|null} - El token JWT o null si no existe
 */
function getToken() {
    return localStorage.getItem('token');
}

/**
 * Verifica si existe una sesión activa.
 * Si no hay token en localStorage, redirige al usuario a la página de inicio de sesión.
 */
function verificarSesion() {
    if (!getToken()) {
        if (window.location.pathname.indexOf('/pages/') !== -1 || window.location.href.indexOf('/pages/') !== -1) {
            window.location.href = 'login.html';
        } else {
            window.location.href = 'pages/login.html';
        }
    }
}
