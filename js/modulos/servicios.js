// =============================================
// servicios.js - Controlador de Servicios (RF5)
// Proyecto: ReservaCECAR - Grupo05
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    verificarSesion();
    initNav();

    var tbody = document.getElementById('tabla-servicios');
    var contadorEl = document.getElementById('contador-servicios');
    var selectFiltro = document.getElementById('filtro-estado-servicio');
    var selectEspecialidad = document.getElementById('serv-especialidad');
    var modal = document.getElementById('modal-servicio');
    var modalTitulo = document.getElementById('modal-titulo');
    var form = document.getElementById('form-servicio');
    var btnNuevo = document.getElementById('btn-nuevo-servicio');
    var btnCerrar = document.getElementById('btn-cerrar-modal');
    var btnCancelar = document.getElementById('btn-cancelar-modal');

    var listaServicios = [];
    var mapaEspecialidades = {};

    // 1. Cargar catálogo de especialidades primero
    cargarEspecialidades()
        .then(function() {
            // 2. Cargar servicios
            cargarServicios();
        });

    function cargarEspecialidades() {
        return getEspecialidades()
            .then(function(esps) {
                if (selectEspecialidad) {
                    selectEspecialidad.innerHTML = '<option value="">-- Selecciona una especialidad --</option>';
                }
                mapaEspecialidades = {};
                var arr = Array.isArray(esps) ? esps : (esps && Array.isArray(esps.data) ? esps.data : []);
                arr.forEach(function(e) {
                    var id = e.id || e.Id || e.especialidadId;
                    var nombre = e.nombre || e.Nombre;
                    mapaEspecialidades[id] = nombre;

                    if (selectEspecialidad) {
                        var opt = document.createElement('option');
                        opt.value = id;
                        opt.textContent = nombre;
                        selectEspecialidad.appendChild(opt);
                    }
                });
            })
            .catch(function(err) {
                console.warn('Error al cargar especialidades para servicios:', err);
            });
    }

    function cargarServicios() {
        mostrarCargando(true);
        getServicios()
            .then(function(datos) {
                mostrarCargando(false);
                var arr = Array.isArray(datos) ? datos : (datos && Array.isArray(datos.data) ? datos.data : []);
                listaServicios = arr;
                aplicarFiltro();
            })
            .catch(function(err) {
                mostrarCargando(false);
                tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #721c24;">Error al cargar servicios: ' + (err.message || 'Error de conexión') + '</td></tr>';
            });
    }

    function esServicioActivo(s) {
        if (!s) return false;
        if (s.activo === false || s.Activo === false || s.estado === false || s.Estado === false) return false;
        if (s.activo === 0 || s.Activo === 0) return false;
        return true;
    }

    function aplicarFiltro() {
        var estado = selectFiltro ? selectFiltro.value : 'todos';
        var filtrados = listaServicios.filter(function(s) {
            var activo = esServicioActivo(s);
            if (estado === 'activos') return activo === true;
            if (estado === 'inactivos') return activo === false;
            return true;
        });
        renderizarTabla(filtrados);
    }

    if (selectFiltro) {
        selectFiltro.addEventListener('change', aplicarFiltro);
    }

    function renderizarTabla(servicios) {
        tbody.innerHTML = '';
        if (contadorEl) contadorEl.textContent = servicios.length + ' servicios';

        if (!servicios || servicios.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #888;">No hay servicios registrados en este estado.</td></tr>';
            return;
        }

        servicios.forEach(function(s) {
            var fila = document.createElement('tr');
            var id = s.id || s.Id || s.servicioId || '';
            var nom = s.nombre || s.Nombre || '';
            var desc = s.descripcion || s.Descripcion || '-';
            var espId = s.especialidadId || s.especialidad || s.Especialidad;
            var nombreEsp = s.especialidadNombre || mapaEspecialidades[espId] || (espId ? 'Especialidad #' + espId : 'General');
            var duracion = (s.duracion || s.Duracion || 0) + ' min';
            var precio = '$' + Number(s.precio || s.Precio || 0).toLocaleString('es-CO');
            var activo = esServicioActivo(s);

            var badge = activo 
                ? '<span class="badge badge-activo">Activo</span>' 
                : '<span class="badge badge-inactivo">Inactivo</span>';

            fila.innerHTML = 
                '<td><strong>' + nom + '</strong></td>' +
                '<td style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">' + desc + '</td>' +
                '<td><span class="badge badge-azul">' + nombreEsp + '</span></td>' +
                '<td>' + duracion + '</td>' +
                '<td><strong>' + precio + '</strong></td>' +
                '<td>' + badge + '</td>' +
                '<td class="tabla-acciones">' +
                    '<button type="button" class="btn btn-primario btn-sm btn-editar" data-id="' + id + '">✏️ Editar</button>' +
                    '<button type="button" class="btn btn-peligro btn-sm btn-eliminar" data-id="' + id + '" data-nom="' + nom + '">🗑️ Eliminar</button>' +
                '</td>';

            tbody.appendChild(fila);
        });

        document.querySelectorAll('.btn-editar').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var id = this.getAttribute('data-id');
                abrirModalEditar(id);
            });
        });

        document.querySelectorAll('.btn-eliminar').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var id = this.getAttribute('data-id');
                var nombre = this.getAttribute('data-nom');
                eliminarHandler(id, nombre);
            });
        });
    }

    if (btnNuevo) {
        btnNuevo.addEventListener('click', function() {
            limpiarFormulario('form-servicio');
            document.getElementById('servicio-id').value = '';
            document.getElementById('serv-activo').checked = true;
            if (selectEspecialidad) selectEspecialidad.disabled = false;
            var notaEsp = document.getElementById('nota-serv-especialidad');
            if (notaEsp) notaEsp.style.display = 'none';
            modalTitulo.textContent = 'Nuevo Servicio';
            modal.classList.add('visible');
        });
    }

    function abrirModalEditar(id) {
        var serv = listaServicios.find(function(s) {
            return (s.id || s.Id || s.servicioId || '').toString() === id.toString();
        });

        if (!serv) return;

        document.getElementById('servicio-id').value = id;
        document.getElementById('serv-nombre').value = serv.nombre || serv.Nombre || '';
        document.getElementById('serv-descripcion').value = serv.descripcion || serv.Descripcion || '';
        document.getElementById('serv-precio').value = serv.precio !== undefined ? serv.precio : (serv.Precio !== undefined ? serv.Precio : 0);
        document.getElementById('serv-duracion').value = serv.duracion !== undefined ? serv.duracion : (serv.Duracion !== undefined ? serv.Duracion : 30);

        var espId = serv.especialidadId || serv.especialidad || serv.Especialidad;
        if (selectEspecialidad) {
            if (espId) selectEspecialidad.value = espId;
            selectEspecialidad.disabled = true;
        }
        var notaEsp = document.getElementById('nota-serv-especialidad');
        if (notaEsp) notaEsp.style.display = 'block';

        var activo = esServicioActivo(serv);
        document.getElementById('serv-activo').checked = activo;

        modalTitulo.textContent = 'Editar Servicio: ' + (serv.nombre || '');
        modal.classList.add('visible');
    }

    function cerrarModal() {
        modal.classList.remove('visible');
    }
    if (btnCerrar) btnCerrar.addEventListener('click', cerrarModal);
    if (btnCancelar) btnCancelar.addEventListener('click', cerrarModal);

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        var id = document.getElementById('servicio-id').value;
        var nom = document.getElementById('serv-nombre').value.trim();
        var desc = document.getElementById('serv-descripcion').value.trim();
        var precio = parseInt(document.getElementById('serv-precio').value, 10);
        var duracion = parseInt(document.getElementById('serv-duracion').value, 10);
        var esp = selectEspecialidad.value;
        var activo = document.getElementById('serv-activo').checked;

        if (!nom) {
            mostrarMensaje('El nombre del servicio es obligatorio.', 'error');
            return;
        }

        if (isNaN(precio) || precio < 0) {
            mostrarMensaje('El precio debe ser un número entero mayor o igual a 0.', 'error');
            return;
        }

        if (isNaN(duracion) || duracion <= 0) {
            mostrarMensaje('La duración debe ser un número entero positivo (minutos).', 'error');
            return;
        }

        mostrarCargando(true);

        if (id) {
            // Actualización completa de servicio incluyendo descripción
            var payloadActualizar = {
                Nombre: nom,
                Descripcion: desc,
                Precio: precio,
                Duracion: duracion,
                Activo: activo
            };
            if (esp) payloadActualizar.Especialidad = parseInt(esp, 10);

            actualizarServicio(id, payloadActualizar)
                .then(function() {
                    mostrarCargando(false);
                    cerrarModal();
                    mostrarMensaje('Servicio actualizado con éxito.', 'exito');
                    cargarServicios();
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    mostrarMensaje('Error al actualizar servicio: ' + (err.message || 'Error del servidor'), 'error');
                });
        } else {
            // Creación de servicio
            if (!esp) {
                mostrarCargando(false);
                mostrarMensaje('Debes seleccionar una especialidad.', 'error');
                return;
            }

            var payloadCrear = {
                Nombre: nom,
                Precio: precio,
                Descripcion: desc,
                Duracion: duracion,
                Especialidad: parseInt(esp, 10)
            };

            crearServicio(payloadCrear)
                .then(function() {
                    mostrarCargando(false);
                    cerrarModal();
                    mostrarMensaje('Servicio creado exitosamente.', 'exito');
                    cargarServicios();
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    mostrarMensaje('Error al registrar servicio: ' + (err.message || 'Error del servidor'), 'error');
                });
        }
    });

    function eliminarHandler(id, nombre) {
        if (!confirmar('¿Estás seguro de eliminar el servicio "' + nombre + '"?\nNo se podrá eliminar si ya tiene reservas históricas o activas.')) {
            return;
        }

        mostrarCargando(true);
        eliminarServicio(id)
            .then(function() {
                mostrarCargando(false);
                mostrarMensaje('Servicio eliminado correctamente.', 'exito');
                cargarServicios();
            })
            .catch(function(err) {
                mostrarCargando(false);
                mostrarMensaje('No se pudo eliminar el servicio: ' + (err.message || 'Restricción del servidor (tiene reservas asociadas)'), 'error');
            });
    }
});
