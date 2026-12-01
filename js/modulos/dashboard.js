// =============================================
// dashboard.js - Lógica del Dashboard Gestor (RF1)
// Proyecto: ReservaCECAR - Grupo05
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    // 1. Verificar sesión activa
    verificarSesion();

    // 2. Inicializar barra de navegación
    initNav();

    // 3. Cargar estadísticas
    cargarEstadisticas();

    // 4. Cargar reservas recientes
    cargarReservasRecientes();
});

function obtenerArreglo(datos) {
    if (Array.isArray(datos)) return datos;
    if (datos && Array.isArray(datos.data)) return datos.data;
    return [];
}

function cargarEstadisticas() {
    mostrarCargando(true);

    // Contar Clientes
    getClientes()
        .then(function(clientes) {
            var el = document.getElementById('stat-clientes');
            var arr = obtenerArreglo(clientes);
            if (el) el.textContent = arr.length;
        })
        .catch(function(err) {
            console.warn('Estadística clientes:', err);
        });

    // Contar Profesionales
    getProfesionales()
        .then(function(profs) {
            var el = document.getElementById('stat-profesionales');
            var arr = obtenerArreglo(profs);
            if (el) el.textContent = arr.length;
        })
        .catch(function(err) {
            console.warn('Estadística profesionales:', err);
        });

    // Contar Servicios
    getServicios()
        .then(function(servicios) {
            var el = document.getElementById('stat-servicios');
            var arr = obtenerArreglo(servicios);
            if (el) el.textContent = arr.length;
        })
        .catch(function(err) {
            console.warn('Estadística servicios:', err);
        });

    // Contar Reservas
    getReservas(null)
        .then(function(reservas) {
            mostrarCargando(false);
            var el = document.getElementById('stat-reservas');
            var arr = obtenerArreglo(reservas);
            if (el) el.textContent = arr.length;
        })
        .catch(function(err) {
            mostrarCargando(false);
            console.warn('Estadística reservas:', err);
        });
}

function cargarReservasRecientes() {
    var tbody = document.getElementById('tabla-reservas-recientes');
    if (!tbody) return;

    getReservas(null)
        .then(function(reservas) {
            tbody.innerHTML = '';
            var arr = obtenerArreglo(reservas);

            if (arr.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #888;">No hay reservas registradas en el sistema.</td></tr>';
                return;
            }

            var ultimas = arr.slice(-5).reverse();

            ultimas.forEach(function(r) {
                var fila = document.createElement('tr');

                var id = r.id || r.Id || '-';
                var fecha = r.fecha || r.Fecha || '-';
                var servicio = r.servicioNombre || r.servicio || (r.servicioId ? 'Servicio #' + r.servicioId : 'General');
                var cliente = r.clienteNombre || r.cliente || (r.clienteId ? 'Cliente #' + r.clienteId : 'Cliente');
                var prof = r.profesionalNombre || r.profesional || 'Asignado';
                var estado = r.estado || (r.activo !== false ? 'Confirmada' : 'Cancelada');

                var badgeClass = (estado === 'Confirmada' || estado === 'Activa') ? 'badge-activo' : 'badge-inactivo';

                fila.innerHTML = 
                    '<td><strong>#' + id + '</strong></td>' +
                    '<td>' + formatearFechaHora(fecha) + '</td>' +
                    '<td>' + servicio + '</td>' +
                    '<td>' + cliente + '</td>' +
                    '<td>' + prof + '</td>' +
                    '<td><span class="badge ' + badgeClass + '">' + estado + '</span></td>';

                tbody.appendChild(fila);
            });
        })
        .catch(function(err) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #721c24;">No se pudieron cargar las reservas recientes.</td></tr>';
        });
}

function formatearFechaHora(fechaStr) {
    if (!fechaStr) return '-';
    try {
        var d = new Date(fechaStr);
        if (isNaN(d.getTime())) return fechaStr;
        return d.toLocaleDateString('es-CO') + ' ' + d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    } catch(e) {
        return fechaStr;
    }
}
