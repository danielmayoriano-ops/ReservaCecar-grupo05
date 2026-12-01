// =============================================
// nav.js - Módulo de navegación y barra superior
// Proyecto: ReservaCECAR - Grupo05
// =============================================

/**
 * Inicializa la barra de navegación del panel administrativo.
 * - Muestra el nombre del usuario logueado
 * - Configura el botón de cerrar sesión
 * - Marca el enlace de navegación activo según la página actual
 * Se ejecuta cuando el DOM está completamente cargado.
 */
function initNav() {
    document.addEventListener('DOMContentLoaded', function() {

        // --- Mostrar nombre del usuario logueado ---
        var usuario = localStorage.getItem('usuario');
        var nombreUsuarioEl = document.getElementById('nombre-usuario');
        if (nombreUsuarioEl && usuario) {
            nombreUsuarioEl.textContent = usuario;
        }

        // --- Botón cerrar sesión ---
        var btnCerrarSesion = document.getElementById('btn-cerrar-sesion');
        if (btnCerrarSesion) {
            btnCerrarSesion.addEventListener('click', function() {
                // Limpiar la sesión del localStorage
                logout();
                // Redirigir a la página de login
                if (window.location.pathname.indexOf('/pages/') !== -1 || window.location.href.indexOf('/pages/') !== -1) {
                    window.location.href = 'login.html';
                } else {
                    window.location.href = 'pages/login.html';
                }
            });
        }

        // --- Marcar el enlace de navegación activo ---
        // Obtener la página actual desde la URL
        var paginaActual = window.location.pathname.split('/').pop();

        // Buscar todos los enlaces de navegación
        var enlaces = document.querySelectorAll('nav a, .nav-link, .sidebar a');
        enlaces.forEach(function(enlace) {
            var href = enlace.getAttribute('href');
            if (href && href.split('/').pop() === paginaActual) {
                // Agregar clase activo al enlace correspondiente
                enlace.classList.add('activo');
            }
        });

    });
}

// Inicializar la navegación automáticamente al cargar el script
initNav();
