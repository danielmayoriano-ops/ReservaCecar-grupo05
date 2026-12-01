// =============================================
// especialidades.js - Controlador de Especialidades (RF3)
// Proyecto: ReservaCECAR - Grupo05
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    verificarSesion();
    initNav();

    var tbody = document.getElementById('tabla-especialidades');
    var contadorEl = document.getElementById('contador-especialidades');
    var modal = document.getElementById('modal-especialidad');
    var modalTitulo = document.getElementById('modal-titulo');
    var form = document.getElementById('form-especialidad');
    var inputId = document.getElementById('especialidad-id');
    var inputNombre = document.getElementById('especialidad-nombre');
    var btnNuevo = document.getElementById('btn-nueva-especialidad');
    var btnCerrar = document.getElementById('btn-cerrar-modal');
    var btnCancelar = document.getElementById('btn-cancelar-modal');

    // Modal detalle
    var modalDetalle = document.getElementById('modal-detalle-especialidad');
    var btnCerrarDetalle = document.getElementById('btn-cerrar-detalle-modal');
    var btnCerrarDetalleBtn = document.getElementById('btn-cerrar-detalle-btn');
    var detalleId = document.getElementById('detalle-esp-id');
    var detalleNombre = document.getElementById('detalle-esp-nombre');

    var listaEspecialidades = [];

    cargarEspecialidades();

    function cargarEspecialidades() {
        mostrarCargando(true);
        getEspecialidades()
            .then(function(datos) {
                mostrarCargando(false);
                var arr = Array.isArray(datos) ? datos : (datos && Array.isArray(datos.data) ? datos.data : []);
                listaEspecialidades = arr;
                renderizarTabla(listaEspecialidades);
            })
            .catch(function(err) {
                mostrarCargando(false);
                tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #721c24;">Error al cargar especialidades: ' + (err.message || 'Error de conexión') + '</td></tr>';
            });
    }

    function renderizarTabla(especialidades) {
        tbody.innerHTML = '';
        if (contadorEl) contadorEl.textContent = especialidades.length + ' especialidades';

        if (!especialidades || especialidades.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #888;">No hay especialidades registradas.</td></tr>';
            return;
        }

        especialidades.forEach(function(esp) {
            var fila = document.createElement('tr');
            var id = esp.id || esp.Id || esp.especialidadId || '';
            var nombre = esp.nombre || esp.Nombre || '';

            fila.innerHTML = 
                '<td><strong>#' + id + '</strong></td>' +
                '<td>' + nombre + '</td>' +
                '<td class="tabla-acciones">' +
                    '<button type="button" class="btn btn-outline btn-sm btn-detalle" data-id="' + id + '" data-nom="' + nombre + '">🔍 Detalle</button>' +
                    '<button type="button" class="btn btn-primario btn-sm btn-editar" data-id="' + id + '" data-nom="' + nombre + '">✏️ Editar</button>' +
                    '<button type="button" class="btn btn-peligro btn-sm btn-eliminar" data-id="' + id + '" data-nom="' + nombre + '">🗑️ Eliminar</button>' +
                '</td>';

            tbody.appendChild(fila);
        });

        // Eventos Ver Detalle
        document.querySelectorAll('.btn-detalle').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var id = this.getAttribute('data-id');
                var nombre = this.getAttribute('data-nom');
                mostrarDetalleHandler(id, nombre);
            });
        });

        // Eventos Editar
        document.querySelectorAll('.btn-editar').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var id = this.getAttribute('data-id');
                var nombre = this.getAttribute('data-nom');
                inputId.value = id;
                inputNombre.value = nombre;
                modalTitulo.textContent = 'Editar Especialidad #' + id;
                modal.classList.add('visible');
            });
        });

        // Eventos Eliminar
        document.querySelectorAll('.btn-eliminar').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var id = this.getAttribute('data-id');
                var nombre = this.getAttribute('data-nom');
                eliminarHandler(id, nombre);
            });
        });
    }

    function mostrarDetalleHandler(id, nombre) {
        if (detalleId) detalleId.textContent = '#' + id;
        if (detalleNombre) detalleNombre.textContent = nombre;

        // Intentar consultar detalle actualizado desde la API
        getEspecialidadPorId(id)
            .then(function(esp) {
                if (esp) {
                    var n = esp.nombre || esp.Nombre || nombre;
                    if (detalleNombre) detalleNombre.textContent = n;
                }
            })
            .catch(function(e) {
                console.warn('Detalle en vivo no disponible, mostrando datos en memoria:', e);
            });

        if (modalDetalle) modalDetalle.classList.add('visible');
    }

    function cerrarDetalleModal() {
        if (modalDetalle) modalDetalle.classList.remove('visible');
    }
    if (btnCerrarDetalle) btnCerrarDetalle.addEventListener('click', cerrarDetalleModal);
    if (btnCerrarDetalleBtn) btnCerrarDetalleBtn.addEventListener('click', cerrarDetalleModal);

    if (btnNuevo) {
        btnNuevo.addEventListener('click', function() {
            limpiarFormulario('form-especialidad');
            inputId.value = '';
            modalTitulo.textContent = 'Nueva Especialidad';
            modal.classList.add('visible');
        });
    }

    function cerrarModal() {
        modal.classList.remove('visible');
    }
    if (btnCerrar) btnCerrar.addEventListener('click', cerrarModal);
    if (btnCancelar) btnCancelar.addEventListener('click', cerrarModal);

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        var id = inputId.value;
        var nombre = inputNombre.value.trim();

        if (!nombre) {
            mostrarMensaje('El nombre de la especialidad es obligatorio.', 'error');
            return;
        }

        var payload = { Nombre: nombre };
        mostrarCargando(true);

        if (id) {
            actualizarEspecialidad(id, payload)
                .then(function() {
                    mostrarCargando(false);
                    cerrarModal();
                    mostrarMensaje('Especialidad actualizada con éxito.', 'exito');
                    cargarEspecialidades();
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    mostrarMensaje('Error al actualizar especialidad: ' + (err.message || 'Error del servidor'), 'error');
                });
        } else {
            crearEspecialidad(payload)
                .then(function() {
                    mostrarCargando(false);
                    cerrarModal();
                    mostrarMensaje('Especialidad creada con éxito.', 'exito');
                    cargarEspecialidades();
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    mostrarMensaje('Error al crear especialidad: ' + (err.message || 'Error del servidor'), 'error');
                });
        }
    });

    function eliminarHandler(id, nombre) {
        if (!confirmar('¿Estás seguro de eliminar la especialidad "' + nombre + '"?\nNo se podrá eliminar si tiene profesionales o servicios asociados.')) {
            return;
        }

        mostrarCargando(true);
        eliminarEspecialidad(id)
            .then(function() {
                mostrarCargando(false);
                mostrarMensaje('Especialidad eliminada correctamente.', 'exito');
                cargarEspecialidades();
            })
            .catch(function(err) {
                mostrarCargando(false);
                mostrarMensaje('No se pudo eliminar la especialidad: ' + (err.message || 'Restricción de integridad en el backend'), 'error');
            });
    }
});
