// =============================================
// eventualidades.js - Controlador de Eventualidades (RF7)
// Proyecto: ReservaCECAR - Grupo05
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    verificarSesion();
    initNav();

    var tbody = document.getElementById('tabla-eventualidades');
    var contadorEl = document.getElementById('contador-eventualidades');
    var selectFiltroProf = document.getElementById('filtro-profesional-event');
    var selectProf = document.getElementById('event-profesional');
    var modal = document.getElementById('modal-eventualidad');
    var modalTitulo = document.getElementById('modal-titulo');
    var form = document.getElementById('form-eventualidad');
    var btnNuevo = document.getElementById('btn-nueva-eventualidad');
    var btnCerrar = document.getElementById('btn-cerrar-modal');
    var btnCancelar = document.getElementById('btn-cancelar-modal');

    var listaEventualidades = [];
    var mapaProfesionales = {};
    var arrayProfesionales = [];

    var NOMBRES_MOTIVOS = {
        1: 'Vacaciones',
        2: 'Incapacidad Médica',
        3: 'Permiso Personal',
        4: 'Calamidad Doméstica',
        5: 'Capacitación Institucional',
        6: 'Otro Motivo'
    };

    // 1. Cargar profesionales
    cargarProfesionales()
        .then(function() {
            cargarEventualidades();
        });

    function poblarSelectsProfesionales() {
        if (selectFiltroProf) selectFiltroProf.innerHTML = '<option value="">-- Todos los profesionales --</option>';
        if (selectProf) selectProf.innerHTML = '<option value="">-- Selecciona un profesional --</option>';

        arrayProfesionales.forEach(function(p) {
            var id = p.id || p.Id || p.profesionalId;
            var nombreCompleto = (p.nombres || p.Nombres || '') + ' ' + (p.apellidos || p.Apellidos || '');
            var esActivo = (p.estado !== false && p.Estado !== false && p.activo !== false && p.Activo !== false);
            mapaProfesionales[id] = nombreCompleto;

            if (esActivo && selectFiltroProf) {
                var opt1 = document.createElement('option');
                opt1.value = id;
                opt1.textContent = nombreCompleto;
                selectFiltroProf.appendChild(opt1);
            }

            if (esActivo && selectProf) {
                var opt2 = document.createElement('option');
                opt2.value = id;
                opt2.textContent = nombreCompleto;
                selectProf.appendChild(opt2);
            }
        });
    }

    function cargarProfesionales() {
        return getProfesionales()
            .then(function(profs) {
                mapaProfesionales = {};
                arrayProfesionales = Array.isArray(profs) ? profs : (profs && Array.isArray(profs.data) ? profs.data : []);
                poblarSelectsProfesionales();
            })
            .catch(function(err) {
                console.warn('Error al cargar profesionales:', err);
            });
    }

    function cargarEventualidades() {
        mostrarCargando(true);
        getEventualidades()
            .then(function(datos) {
                mostrarCargando(false);
                var arr = Array.isArray(datos) ? datos : (datos && Array.isArray(datos.data) ? datos.data : []);
                listaEventualidades = arr;
                aplicarFiltro();
            })
            .catch(function(err) {
                mostrarCargando(false);
                tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #721c24;">Error al cargar eventualidades: ' + (err.message || 'Error de conexión') + '</td></tr>';
            });
    }

    function aplicarFiltro() {
        var profId = selectFiltroProf ? selectFiltroProf.value : '';
        var filtradas = listaEventualidades.filter(function(e) {
            if (!profId) return true;
            var pid = (e.profesionalId || e.profesional || e.ProfesionalId || '').toString();
            return pid === profId.toString();
        });
        renderizarTabla(filtradas);
    }

    if (selectFiltroProf) {
        selectFiltroProf.addEventListener('change', aplicarFiltro);
    }

    function renderizarTabla(eventualidades) {
        tbody.innerHTML = '';
        if (contadorEl) contadorEl.textContent = eventualidades.length + ' eventualidades';

        if (!eventualidades || eventualidades.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #888;">No hay eventualidades registradas.</td></tr>';
            return;
        }

        eventualidades.forEach(function(ev) {
            var fila = document.createElement('tr');
            var id = ev.id || ev.Id || '';
            var profId = ev.profesionalId || ev.profesional || ev.ProfesionalId;
            var profNombre = ev.profesionalNombre || mapaProfesionales[profId] || ('Profesional #' + profId);

            var motivoNum = ev.motivo || ev.Motivo;
            var motivoTexto = ev.motivoNombre || NOMBRES_MOTIVOS[motivoNum] || ('Motivo #' + motivoNum);

            var inicio = ev.fechaInicio || ev.FechaInicio || (ev.periodos && ev.periodos[0] ? ev.periodos[0].fechaInicio : '-');
            var fin = ev.fechaFin || ev.FechaFin || (ev.periodos && ev.periodos[0] ? ev.periodos[0].fechaFin : '-');
            var obs = ev.observacion || ev.Observacion || '-';

            fila.innerHTML = 
                '<td><strong>' + profNombre + '</strong></td>' +
                '<td><span class="badge badge-pendiente">' + motivoTexto + '</span></td>' +
                '<td>' + formatearFechaHora(inicio) + '</td>' +
                '<td>' + formatearFechaHora(fin) + '</td>' +
                '<td>' + obs + '</td>' +
                '<td class="tabla-acciones">' +
                    '<button type="button" class="btn btn-primario btn-sm btn-editar" data-id="' + id + '">✏️ Editar</button>' +
                    '<button type="button" class="btn btn-peligro btn-sm btn-eliminar" data-id="' + id + '" data-nom="' + profNombre + '">🗑️ Eliminar</button>' +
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
            limpiarFormulario('form-eventualidad');
            document.getElementById('eventualidad-id').value = '';
            if (selectProf && selectProf.options.length <= 1) {
                poblarSelectsProfesionales();
            }
            modalTitulo.textContent = 'Registrar Nueva Eventualidad';
            modal.classList.add('visible');
        });
    }

    function abrirModalEditar(id) {
        var ev = listaEventualidades.find(function(item) {
            return (item.id || item.Id || '').toString() === id.toString();
        });
        if (!ev) return;

        document.getElementById('eventualidad-id').value = id;

        var profId = ev.profesionalId || ev.profesional || ev.ProfesionalId;
        if (selectProf) selectProf.value = profId;

        document.getElementById('event-motivo').value = ev.motivo || ev.Motivo || 1;
        document.getElementById('event-observacion').value = ev.observacion || ev.Observacion || '';

        var inicio = ev.fechaInicio || ev.FechaInicio || '';
        var fin = ev.fechaFin || ev.FechaFin || '';

        if (inicio.length >= 16) document.getElementById('event-fecha-inicio').value = inicio.substring(0, 16);
        if (fin.length >= 16) document.getElementById('event-fecha-fin').value = fin.substring(0, 16);

        modalTitulo.textContent = 'Editar Eventualidad #' + id;
        modal.classList.add('visible');
    }

    function cerrarModal() {
        modal.classList.remove('visible');
    }
    if (btnCerrar) btnCerrar.addEventListener('click', cerrarModal);
    if (btnCancelar) btnCancelar.addEventListener('click', cerrarModal);

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        var id = document.getElementById('eventualidad-id').value;
        var profId = parseInt(selectProf.value, 10);
        var motivo = parseInt(document.getElementById('event-motivo').value, 10);
        var obs = document.getElementById('event-observacion').value.trim();
        var inicio = document.getElementById('event-fecha-inicio').value;
        var fin = document.getElementById('event-fecha-fin').value;

        if (!profId || !motivo || !inicio || !fin) {
            mostrarMensaje('Completa todos los campos obligatorios.', 'error');
            return;
        }

        if (inicio >= fin) {
            mostrarMensaje('La fecha y hora de inicio debe ser anterior a la fecha y hora de fin.', 'error');
            return;
        }

        mostrarCargando(true);

        if (id) {
            // Actualizar eventualidad
            var payloadActualizar = {
                ProfesionalId: profId,
                Motivo: motivo,
                FechaInicio: inicio,
                FechaFin: fin,
                Observacion: obs
            };

            actualizarEventualidad(id, payloadActualizar)
                .then(function() {
                    mostrarCargando(false);
                    cerrarModal();
                    mostrarMensaje('Eventualidad actualizada con éxito.', 'exito');
                    cargarEventualidades();
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    mostrarMensaje('Error al actualizar eventualidad: ' + (err.message || 'Error del servidor'), 'error');
                });
        } else {
            // Crear eventualidad en lote conforme a la API oficial
            var payloadCrear = {
                ProfesionalId: profId,
                Motivo: motivo,
                Observacion: obs,
                Periodos: [
                    {
                        FechaInicio: inicio,
                        FechaFin: fin
                    }
                ]
            };

            crearEventualidad(payloadCrear)
                .then(function() {
                    mostrarCargando(false);
                    cerrarModal();
                    mostrarMensaje('Eventualidad registrada con éxito.', 'exito');
                    cargarEventualidades();
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    mostrarMensaje('Error al registrar eventualidad: ' + (err.message || 'Error del servidor'), 'error');
                });
        }
    });

    function eliminarHandler(id, nombre) {
        if (!confirmar('¿Estás seguro de eliminar la eventualidad del profesional ' + nombre + '?')) {
            return;
        }

        mostrarCargando(true);
        eliminarEventualidad(id)
            .then(function() {
                mostrarCargando(false);
                mostrarMensaje('Eventualidad eliminada con éxito.', 'exito');
                cargarEventualidades();
            })
            .catch(function(err) {
                mostrarCargando(false);
                mostrarMensaje('Error al eliminar eventualidad: ' + (err.message || 'Error del servidor'), 'error');
            });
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
