// =============================================
// reservas.js - Controlador de Reservas (RF9)
// Proyecto: ReservaCECAR - Grupo05
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    verificarSesion();
    initNav();

    var tbody = document.getElementById('tabla-reservas');
    var contadorEl = document.getElementById('contador-reservas');

    var filtroInicio = document.getElementById('filtro-fecha-inicio');
    var filtroFin = document.getElementById('filtro-fecha-fin');
    var btnFiltrar = document.getElementById('btn-filtrar-reservas');
    var btnTodas = document.getElementById('btn-todas-reservas');

    var modal = document.getElementById('modal-reserva');
    var modalTitulo = document.getElementById('modal-titulo-reserva');
    var formReserva = document.getElementById('form-reserva');

    var btnNuevo = document.getElementById('btn-nueva-reserva');
    var btnCerrarModal = document.getElementById('btn-cerrar-modal-reserva');
    var btnCancelarModal = document.getElementById('btn-cancelar-modal-reserva');

    var tabRegistrado = document.getElementById('tab-registrado');
    var tabNuevo = document.getElementById('tab-nuevo');
    var seccionRegistrado = document.getElementById('seccion-cliente-registrado');
    var seccionNuevo = document.getElementById('seccion-cliente-nuevo');
    var inputTipoCliente = document.getElementById('tipo-cliente-reserva');

    var selectCliente = document.getElementById('reserva-cliente-id');
    var selectServicio = document.getElementById('reserva-servicio-id');
    var selectProfesional = document.getElementById('reserva-profesional-id');
    var inputFecha = document.getElementById('reserva-fecha');
    var inputEditarId = document.getElementById('editar-reserva-id');

    var modalDetalle = document.getElementById('modal-detalle-reserva');
    var contenidoDetalle = document.getElementById('contenido-detalle-reserva');
    var btnCerrarDetalle = document.getElementById('btn-cerrar-modal-detalle');
    var btnCerrarDetalleBtn = document.getElementById('btn-cerrar-detalle-btn');

    var listaReservas = [];
    var mapaClientes = {};
    var mapaServicios = {};
    var mapaProfesionales = {};

    // Restringir el input datetime-local para que no admita fechas pasadas
    if (inputFecha) {
        inputFecha.min = obtenerFechaHoraActual();
    }

    // 1. Manejo de pestañas Cliente Registrado vs Cliente Nuevo
    if (tabRegistrado && tabNuevo) {
        tabRegistrado.addEventListener('click', function() {
            inputTipoCliente.value = 'registrado';
            tabRegistrado.style.background = 'var(--color-primario)';
            tabRegistrado.style.color = '#fff';
            tabNuevo.style.background = '#e9ecef';
            tabNuevo.style.color = '#333';
            if (seccionRegistrado) seccionRegistrado.style.display = 'block';
            if (seccionNuevo) seccionNuevo.style.display = 'none';
        });

        tabNuevo.addEventListener('click', function() {
            inputTipoCliente.value = 'nuevo';
            tabNuevo.style.background = 'var(--color-primario)';
            tabNuevo.style.color = '#fff';
            tabRegistrado.style.background = '#e9ecef';
            tabRegistrado.style.color = '#333';
            if (seccionNuevo) seccionNuevo.style.display = 'block';
            if (seccionRegistrado) seccionRegistrado.style.display = 'none';
        });
    }

    // 2. Cargar dependencias de forma independiente y luego Reservas
    cargarDependencias()
        .then(function() {
            cargarReservas();
            verificarReservaDesdeDisponibilidad();
        });

    function cargarDependencias() {
        mostrarCargando(true);

        var pClientes = getClientes()
            .then(function(clientes) {
                mapaClientes = {};
                var arrClientes = Array.isArray(clientes) ? clientes : (clientes && Array.isArray(clientes.data) ? clientes.data : []);
                if (selectCliente) {
                    selectCliente.innerHTML = '';
                    if (arrClientes.length === 0) {
                        selectCliente.innerHTML = '<option value="" disabled selected>⚠️ No hay clientes registrados aún</option>';
                    } else {
                        selectCliente.innerHTML = '<option value="">-- Selecciona un cliente registrado --</option>';
                        arrClientes.forEach(function(c) {
                            var id = c.id || c.Id || c.clienteId;
                            var nombreCompleto = (c.nombres || c.Nombres || '') + ' ' + (c.apellidos || c.Apellidos || '') + ' (' + (c.documento || c.Documento || '') + ')';
                            mapaClientes[id] = nombreCompleto;

                            var opt = document.createElement('option');
                            opt.value = id;
                            opt.textContent = nombreCompleto;
                            selectCliente.appendChild(opt);
                        });
                    }
                }
            })
            .catch(function(err) {
                console.warn('Error al cargar clientes en reservas:', err);
            });

        var pServicios = getServicios()
            .then(function(servicios) {
                mapaServicios = {};
                var arrServicios = Array.isArray(servicios) ? servicios : (servicios && Array.isArray(servicios.data) ? servicios.data : []);
                if (selectServicio) {
                    selectServicio.innerHTML = '';
                    if (arrServicios.length === 0) {
                        selectServicio.innerHTML = '<option value="" disabled selected>⚠️ No hay servicios creados (Crea uno en Servicios)</option>';
                    } else {
                        selectServicio.innerHTML = '<option value="">-- Selecciona el servicio --</option>';
                        arrServicios.forEach(function(s) {
                            var id = s.id || s.Id || s.servicioId;
                            var nombre = s.nombre || s.Nombre;
                            mapaServicios[id] = nombre;

                            var opt = document.createElement('option');
                            opt.value = id;
                            opt.textContent = nombre + ' ($' + Number(s.precio || s.Precio || 0).toLocaleString('es-CO') + ')';
                            selectServicio.appendChild(opt);
                        });
                    }
                }
            })
            .catch(function(err) {
                console.warn('Error al cargar servicios en reservas:', err);
                if (selectServicio) {
                    selectServicio.innerHTML = '<option value="" disabled selected>Error al cargar servicios del servidor</option>';
                }
            });

        var pProfesionales = getProfesionales()
            .then(function(profs) {
                mapaProfesionales = {};
                var arrProfs = Array.isArray(profs) ? profs : (profs && Array.isArray(profs.data) ? profs.data : []);
                if (selectProfesional) {
                    selectProfesional.innerHTML = '<option value="">-- Asignación automática --</option>';
                    arrProfs.forEach(function(p) {
                        var id = p.id || p.Id || p.profesionalId;
                        var nombreCompleto = (p.nombres || p.Nombres || '') + ' ' + (p.apellidos || p.Apellidos || '');
                        mapaProfesionales[id] = nombreCompleto;
                        if (p.estado === false || p.Estado === false || p.activo === false || p.Activo === false) return;

                        var opt = document.createElement('option');
                        opt.value = id;
                        opt.textContent = nombreCompleto;
                        selectProfesional.appendChild(opt);
                    });
                }
            })
            .catch(function(err) {
                console.warn('Error al cargar profesionales en reservas:', err);
            });

        return Promise.allSettled([pClientes, pServicios, pProfesionales])
            .then(function() {
                mostrarCargando(false);
            });
    }

    // 3. Cargar reservas del backend
    function cargarReservas(filtros) {
        mostrarCargando(true);
        getReservas(filtros)
            .then(function(datos) {
                mostrarCargando(false);
                var arr = Array.isArray(datos) ? datos : (datos && Array.isArray(datos.data) ? datos.data : []);
                listaReservas = arr;
                renderizarTabla(listaReservas);
            })
            .catch(function(err) {
                mostrarCargando(false);
                tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #721c24;">Error al cargar reservas: ' + (err.message || 'Error de conexión') + '</td></tr>';
            });
    }

    // Filtrar por fechas
    if (btnFiltrar) {
        btnFiltrar.addEventListener('click', function() {
            var inicio = filtroInicio.value;
            var fin = filtroFin.value;

            if (!inicio && !fin) {
                mostrarMensaje('Ingresa al menos una fecha para filtrar.', 'info');
                return;
            }

            cargarReservas({ FechaInicio: inicio, FechaFin: fin });
        });
    }

    if (btnTodas) {
        btnTodas.addEventListener('click', function() {
            filtroInicio.value = '';
            filtroFin.value = '';
            cargarReservas(null);
        });
    }

    function renderizarTabla(reservas) {
        tbody.innerHTML = '';
        if (contadorEl) contadorEl.textContent = reservas.length + ' reservas';

        if (!reservas || reservas.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #888;">No se encontraron reservas con los criterios indicados.</td></tr>';
            return;
        }

        reservas.forEach(function(r) {
            var fila = document.createElement('tr');
            var id = r.id || r.Id || '';
            var fecha = r.fecha || r.Fecha || '-';

            var servId = r.servicioId || r.servicio || r.ServicioId;
            var servNombre = r.servicioNombre || mapaServicios[servId] || ('Servicio #' + servId);

            var cliId = r.clienteId || r.cliente || r.ClienteId;
            var cliNombre = r.clienteNombre || mapaClientes[cliId] || ('Cliente #' + cliId);

            var profId = r.profesionalId || r.profesional || r.ProfesionalId;
            var profNombre = r.profesionalNombre || mapaProfesionales[profId] || (profId ? 'Prof. #' + profId : 'Asignado');

            var estado = r.estado || r.Estado || 'Confirmada';
            var badge = '<span class="badge badge-activo">' + estado + '</span>';

            fila.innerHTML = 
                '<td><strong>#' + id + '</strong></td>' +
                '<td>' + formatearFechaHora(fecha) + '</td>' +
                '<td>' + cliNombre + '</td>' +
                '<td>' + servNombre + '</td>' +
                '<td>' + profNombre + '</td>' +
                '<td>' + badge + '</td>' +
                '<td class="tabla-acciones">' +
                    '<button type="button" class="btn btn-outline btn-sm btn-ver-detalle" data-id="' + id + '">🔍 Detalle</button>' +
                    '<button type="button" class="btn btn-primario btn-sm btn-editar" data-id="' + id + '">✏️ Editar</button>' +
                    '<button type="button" class="btn btn-peligro btn-sm btn-cancelar" data-id="' + id + '">❌ Cancelar</button>' +
                '</td>';

            tbody.appendChild(fila);
        });

        // Eventos
        document.querySelectorAll('.btn-ver-detalle').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var id = this.getAttribute('data-id');
                verDetalleHandler(id);
            });
        });

        document.querySelectorAll('.btn-editar').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var id = this.getAttribute('data-id');
                abrirModalEditar(id);
            });
        });

        document.querySelectorAll('.btn-cancelar').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var id = this.getAttribute('data-id');
                cancelarReservaHandler(id);
            });
        });
    }

    // Modal nueva reserva
    if (btnNuevo) {
        btnNuevo.addEventListener('click', function() {
            limpiarFormulario('form-reserva');
            inputEditarId.value = '';
            if (tabRegistrado) tabRegistrado.click();
            if (inputFecha) inputFecha.min = obtenerFechaHoraActual();
            modalTitulo.textContent = 'Registrar Nueva Reserva';
            modal.classList.add('visible');
        });
    }

    function abrirModalEditar(id) {
        var r = listaReservas.find(function(item) {
            return (item.id || item.Id || '').toString() === id.toString();
        });
        if (!r) return;

        inputEditarId.value = id;
        modalTitulo.textContent = 'Modificar Reserva #' + id;

        // Ocultar selección de cliente al editar (solo se modifica fecha y servicio según API)
        if (seccionRegistrado) seccionRegistrado.style.display = 'none';
        if (seccionNuevo) seccionNuevo.style.display = 'none';
        if (tabRegistrado) tabRegistrado.parentElement.style.display = 'none';

        var servId = r.servicioId || r.servicio || r.ServicioId;
        if (selectServicio && servId) selectServicio.value = servId;

        var profId = r.profesionalId || r.profesional || r.ProfesionalId;
        if (selectProfesional && profId) selectProfesional.value = profId;

        var f = r.fecha || r.Fecha || '';
        if (f.length >= 16) {
            inputFecha.value = f.substring(0, 16);
        }
        if (inputFecha) inputFecha.min = obtenerFechaHoraActual();

        modal.classList.add('visible');
    }

    function cerrarModal() {
        modal.classList.remove('visible');
        if (tabRegistrado && tabRegistrado.parentElement) {
            tabRegistrado.parentElement.style.display = 'flex';
        }
    }
    if (btnCerrarModal) btnCerrarModal.addEventListener('click', cerrarModal);
    if (btnCancelarModal) btnCancelarModal.addEventListener('click', cerrarModal);

    // Guardar Reserva
    formReserva.addEventListener('submit', function(e) {
        e.preventDefault();

        var editId = inputEditarId.value;
        var servId = selectServicio.value;
        var profId = selectProfesional.value || null;
        var fechaHora = inputFecha.value;

        if (!servId || !fechaHora) {
            mostrarMensaje('Servicio y Fecha/Hora son obligatorios.', 'error');
            return;
        }

        // Validar que la fecha y hora sean futuras
        var partes = fechaHora.split('T');
        if (partes.length === 2 && esFechaHoraPasada(partes[0], partes[1])) {
            mostrarMensaje('No es posible agendar una reserva en una fecha u hora anterior a la actual.', 'error');
            return;
        }

        var fechaPayload = fechaHora.replace('T', ' ') + ':00';

        mostrarCargando(true);

        if (editId) {
            // Modificar reserva existente
            var payloadEditar = {
                Fecha: fechaPayload,
                ServicioId: parseInt(servId, 10)
            };

            actualizarReserva(editId, payloadEditar)
                .then(function() {
                    mostrarCargando(false);
                    cerrarModal();
                    mostrarMensaje('Reserva modificada exitosamente.', 'exito');
                    cargarReservas();
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    mostrarMensaje('Error al modificar reserva: ' + (err.message || 'Conflicto de horario en el servidor'), 'error');
                });
        } else {
            // Crear nueva reserva
            var tipo = inputTipoCliente.value;
            var payloadCrear = {
                Fecha: fechaPayload,
                ServicioId: parseInt(servId, 10)
            };
            if (profId) payloadCrear.ProfesionalId = parseInt(profId, 10);

            if (tipo === 'registrado') {
                var cliId = selectCliente.value;
                if (!cliId) {
                    mostrarCargando(false);
                    mostrarMensaje('Debes seleccionar un cliente registrado.', 'error');
                    return;
                }
                payloadCrear.ClienteId = parseInt(cliId, 10);

                crearReserva(payloadCrear)
                    .then(function() {
                        mostrarCargando(false);
                        cerrarModal();
                        mostrarMensaje('Reserva registrada exitosamente.', 'exito');
                        cargarReservas();
                    })
                    .catch(function(err) {
                        mostrarCargando(false);
                        mostrarMensaje('Error al registrar reserva: ' + (err.message || 'Conflicto de horario'), 'error');
                    });
            } else {
                // Cliente Nuevo
                var doc = document.getElementById('nuevo-cliente-doc').value.trim();
                var nom = document.getElementById('nuevo-cliente-nom').value.trim();
                var ape = document.getElementById('nuevo-cliente-ape').value.trim();
                var cel = document.getElementById('nuevo-cliente-cel').value.trim();

                if (!doc || !nom || !ape) {
                    mostrarCargando(false);
                    mostrarMensaje('Documento, Nombres y Apellidos son obligatorios para el nuevo cliente.', 'error');
                    return;
                }

                payloadCrear.Documento = doc;
                payloadCrear.Nombres = nom;
                payloadCrear.Apellidos = ape;
                if (cel) payloadCrear.Celular = cel;

                crearReserva(payloadCrear)
                    .then(function() {
                        mostrarCargando(false);
                        cerrarModal();
                        mostrarMensaje('Reserva y cliente registrados exitosamente.', 'exito');
                        cargarReservas();
                    })
                    .catch(function(err) {
                        mostrarCargando(false);
                        mostrarMensaje('Error al registrar reserva: ' + (err.message || 'Conflicto de disponibilidad'), 'error');
                    });
            }
        }
    });

    // Cancelar Reserva
    function cancelarReservaHandler(id) {
        if (!confirmar('¿Estás seguro de cancelar la reserva #' + id + '? Esta acción no se puede deshacer.')) {
            return;
        }

        mostrarCargando(true);
        cancelarReserva(id)
            .then(function() {
                mostrarCargando(false);
                mostrarMensaje('Reserva cancelada correctamente.', 'exito');
                cargarReservas();
            })
            .catch(function(err) {
                mostrarCargando(false);
                mostrarMensaje('Error al cancelar reserva: ' + (err.message || 'Error del servidor'), 'error');
            });
    }

    // Ver Detalle
    function verDetalleHandler(id) {
        var r = listaReservas.find(function(item) {
            return (item.id || item.Id || '').toString() === id.toString();
        });
        if (!r) return;

        var servId = r.servicioId || r.servicio || r.ServicioId;
        var servNombre = r.servicioNombre || mapaServicios[servId] || ('Servicio #' + servId);
        var cliId = r.clienteId || r.cliente || r.ClienteId;
        var cliNombre = r.clienteNombre || mapaClientes[cliId] || ('Cliente #' + cliId);
        var profId = r.profesionalId || r.profesional || r.ProfesionalId;
        var profNombre = r.profesionalNombre || mapaProfesionales[profId] || (profId ? 'Prof. #' + profId : 'Asignación Automática');

        contenidoDetalle.innerHTML = 
            '<p><strong>ID de Reserva:</strong> #' + id + '</p>' +
            '<p><strong>Fecha y Hora:</strong> ' + formatearFechaHora(r.fecha || r.Fecha) + '</p>' +
            '<p><strong>Cliente:</strong> ' + cliNombre + '</p>' +
            '<p><strong>Servicio:</strong> ' + servNombre + '</p>' +
            '<p><strong>Profesional:</strong> ' + profNombre + '</p>' +
            '<p><strong>Estado:</strong> <span class="badge badge-activo">' + (r.estado || 'Confirmada') + '</span></p>';

        modalDetalle.classList.add('visible');
    }

    if (btnCerrarDetalle) {
        btnCerrarDetalle.addEventListener('click', function() {
            modalDetalle.classList.remove('visible');
        });
    }
    if (btnCerrarDetalleBtn) {
        btnCerrarDetalleBtn.addEventListener('click', function() {
            modalDetalle.classList.remove('visible');
        });
    }

    function verificarReservaDesdeDisponibilidad() {
        var reservaGuardada = sessionStorage.getItem('reserva_previa');
        if (reservaGuardada) {
            try {
                var d = JSON.parse(reservaGuardada);
                sessionStorage.removeItem('reserva_previa');

                if (btnNuevo) btnNuevo.click();

                if (selectServicio && d.servicioId) selectServicio.value = d.servicioId;
                if (selectProfesional && d.profesionalId) selectProfesional.value = d.profesionalId;

                if (inputFecha && d.fecha && d.hora) {
                    var horaSimple = d.hora.length >= 5 ? d.hora.substring(0, 5) : d.hora;
                    inputFecha.value = d.fecha + 'T' + horaSimple;
                }
            } catch(e) {
                console.warn('Error al leer reserva previa:', e);
            }
        }
    }

    function formatearFechaHora(fechaStr) {
        if (!fechaStr || fechaStr === '-') return '-';
        try {
            var d = new Date(fechaStr);
            if (isNaN(d.getTime())) return fechaStr;
            return d.toLocaleDateString('es-CO') + ' ' + d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
        } catch(e) {
            return fechaStr;
        }
    }
});
