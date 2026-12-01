// =============================================
// home.js - Lógica de la Página Principal Pública (RF10)
// Proyecto: ReservaCECAR - Grupo05
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    var contenedorServicios = document.getElementById('contenedor-servicios-publicos');

    // Cargar el catálogo de servicios desde la API
    cargarCatalogoServicios();

    function cargarCatalogoServicios() {
        mostrarCargando(true);
        getServicios()
            .then(function(servicios) {
                mostrarCargando(false);
                var arr = Array.isArray(servicios) ? servicios : (servicios && Array.isArray(servicios.data) ? servicios.data : []);
                if (arr.length > 0) {
                    renderizarServicios(arr);
                } else {
                    renderizarServiciosDefault();
                }
            })
            .catch(function(error) {
                mostrarCargando(false);
                console.warn('Aviso al cargar servicios desde API:', error);
                renderizarServiciosDefault();
            });
    }

    // Renderiza las tarjetas de servicios en el catálogo público
    function renderizarServicios(servicios) {
        if (!contenedorServicios) return;
        contenedorServicios.innerHTML = '';

        if (!servicios || servicios.length === 0) {
            renderizarServiciosDefault();
            return;
        }

        servicios.forEach(function(s) {
            var card = document.createElement('div');
            card.className = 'servicio-card';
            var sNombre = s.nombre || s.Nombre || 'Servicio';
            var sDesc = s.descripcion || s.Descripcion || 'Atención profesional personalizada en nuestro centro.';
            var sDur = s.duracion || s.Duracion || 30;
            var sPrecio = s.precio !== undefined ? s.precio : (s.Precio !== undefined ? s.Precio : 0);

            card.innerHTML = 
                '<h3>' + sNombre + '</h3>' +
                '<p class="descripcion">' + sDesc + '</p>' +
                '<div class="servicio-meta">' +
                    '<span>⏱️ ' + sDur + ' min</span>' +
                    '<span class="precio">$' + Number(sPrecio).toLocaleString('es-CO') + '</span>' +
                '</div>' +
                '<div style="margin-top: 15px; text-align: center;">' +
                    '<a href="pages/login.html" class="btn btn-outline btn-sm btn-block">Acceder para Gestionar</a>' +
                '</div>';

            contenedorServicios.appendChild(card);
        });
    }

    // Catálogo por defecto si la base de datos aún no tiene registros
    function renderizarServiciosDefault() {
        if (!contenedorServicios) return;
        contenedorServicios.innerHTML = 
            '<div class="servicio-card">' +
                '<h3>Consulta General</h3>' +
                '<p class="descripcion">Evaluación integral y diagnóstico por profesionales especializados.</p>' +
                '<div class="servicio-meta">' +
                    '<span>⏱️ 30 min</span>' +
                    '<span class="precio">$30.000</span>' +
                '</div>' +
                '<div style="margin-top: 15px; text-align: center;">' +
                    '<a href="pages/login.html" class="btn btn-outline btn-sm btn-block">Acceder para Gestionar</a>' +
                '</div>' +
            '</div>' +
            '<div class="servicio-card">' +
                '<h3>Atención Especializada</h3>' +
                '<p class="descripcion">Sesiones de atención enfocadas según la especialidad del centro.</p>' +
                '<div class="servicio-meta">' +
                    '<span>⏱️ 45 min</span>' +
                    '<span class="precio">$50.000</span>' +
                '</div>' +
                '<div style="margin-top: 15px; text-align: center;">' +
                    '<a href="pages/login.html" class="btn btn-outline btn-sm btn-block">Acceder para Gestionar</a>' +
                '</div>' +
            '</div>' +
            '<div class="servicio-card">' +
                '<h3>Procedimientos Básicos</h3>' +
                '<p class="descripcion">Procedimientos de rutina con el mejor equipamiento y protocolos.</p>' +
                '<div class="servicio-meta">' +
                    '<span>⏱️ 60 min</span>' +
                    '<span class="precio">$70.000</span>' +
                '</div>' +
                '<div style="margin-top: 15px; text-align: center;">' +
                    '<a href="pages/login.html" class="btn btn-outline btn-sm btn-block">Acceder para Gestionar</a>' +
                '</div>' +
            '</div>';
    }
});
