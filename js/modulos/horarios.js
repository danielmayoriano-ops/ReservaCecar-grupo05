// =============================================
// horarios.js - Controlador de Horarios Laborales (RF6)
// Proyecto: ReservaCECAR - Grupo05
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    verificarSesion();
    initNav();

    var tbody = document.getElementById('tabla-horarios');
    var contadorEl = document.getElementById('contador-horarios');
    var selectFiltroProf = document.getElementById('filtro-profesional');
    var selectProf = document.getElementById('horario-profesional');
    var selectMasivoProf = document.getElementById('masivo-profesional');

    var modal = document.getElementById('modal-horario');
    var modalMasivo = document.getElementById('modal-horario-masivo');
    var modalTitulo = document.getElementById('modal-titulo');

    var formHorario = document.getElementById('form-horario');
    var formMasivo = document.getElementById('form-horario-masivo');

    var checkAlmuerzo = document.getElementById('horario-tiene-almuerzo');
    var seccionAlmuerzo = document.getElementById('seccion-almuerzo');

    var checkMasivoAlmuerzo = document.getElementById('masivo-tiene-almuerzo');
    var seccionMasivoAlmuerzo = document.getElementById('seccion-masivo-almuerzo');

    var btnNuevo = document.getElementById('btn-nuevo-horario');
    var btnMasivo = document.getElementById('btn-horario-masivo');

    var listaHorarios = [];
    var mapaProfesionales = {};
    var arrayProfesionales = [];

    var NOMBRES_DIAS = {
        1: 'Lunes',
        2: 'Martes',
        3: 'Miércoles',
        4: 'Jueves',
        5: 'Viernes',
        6: 'Sábado',
        7: 'Domingo'
    };

    // Toggle sección de almuerzo según checkbox
    if (checkAlmuerzo && seccionAlmuerzo) {
        checkAlmuerzo.addEventListener('change', function() {
            seccionAlmuerzo.style.display = this.checked ? 'flex' : 'none';
        });
    }

    if (checkMasivoAlmuerzo && seccionMasivoAlmuerzo) {
        checkMasivoAlmuerzo.addEventListener('change', function() {
            seccionMasivoAlmuerzo.style.display = this.checked ? 'flex' : 'none';
        });
    }

    // 1. Cargar profesionales primero y luego horarios
    cargarProfesionales()
        .then(function() {
            cargarHorarios();
        });

    function poblarSelectsProfesionales() {
        if (selectFiltroProf) selectFiltroProf.innerHTML = '<option value="">-- Todos los profesionales --</option>';
        if (selectProf) selectProf.innerHTML = '<option value="">-- Selecciona un profesional --</option>';
        if (selectMasivoProf) selectMasivoProf.innerHTML = '<option value="">-- Selecciona un profesional --</option>';

        arrayProfesionales.forEach(function(p) {
            var id = p.id || p.Id || p.profesionalId;
            var nombreCompleto = (p.nombres || p.Nombres || '') + ' ' + (p.apellidos || p.Apellidos || '');
            var valEst = (p.estado !== undefined && p.estado !== null) ? p.estado :
                         ((p.Estado !== undefined && p.Estado !== null) ? p.Estado :
                         ((p.activo !== undefined && p.activo !== null) ? p.activo : p.Activo));
            var esActivo = !(valEst === false || valEst === 0 ||
                (typeof valEst === 'string' && /^(inactivo|false|0|no|desactivado)$/i.test(valEst.trim())));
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

            if (esActivo && selectMasivoProf) {
                var opt3 = document.createElement('option');
                opt3.value = id;
                opt3.textContent = nombreCompleto;
                selectMasivoProf.appendChild(opt3);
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

    function cargarHorarios() {
        mostrarCargando(true);
        var profId = selectFiltroProf ? selectFiltroProf.value : '';

        var promesa = profId 
            ? getHorariosPorProfesional(profId) 
            : getHorarios();

        promesa
            .then(function(datos) {
                mostrarCargando(false);
                var arr = Array.isArray(datos) ? datos : (datos && Array.isArray(datos.data) ? datos.data : []);
                listaHorarios = arr;
                renderizarTabla(listaHorarios);
            })
            .catch(function(err) {
                mostrarCargando(false);
                tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #721c24;">Error al cargar horarios: ' + (err.message || 'Error de conexión') + '</td></tr>';
            });
    }

    if (selectFiltroProf) {
        selectFiltroProf.addEventListener('change', cargarHorarios);
    }

    function renderizarTabla(horarios) {
        tbody.innerHTML = '';
        if (contadorEl) contadorEl.textContent = horarios.length + ' jornadas';

        if (!horarios || horarios.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #888;">No hay jornadas registradas para este criterio.</td></tr>';
            return;
        }

        horarios.forEach(function(h) {
            var fila = document.createElement('tr');
            var id = h.id || h.Id || '';
            var profId = h.profesionalId || h.profesional || h.ProfesionalId || h.Profesional;
            var profNombre = h.profesionalNombre || mapaProfesionales[profId] || ('Profesional #' + profId);

            var diaNum = h.diaSemana || h.DiaSemana || 1;
            var diaTexto = NOMBRES_DIAS[diaNum] || ('Día ' + diaNum);

            var inicio = h.horaInicio || h.HoraInicio || '-';
            var fin = h.horaFin || h.HoraFin || '-';

            var tieneAlmuerzo = h.tieneAlmuerzo === true || h.TieneAlmuerzo === true;
            var almuerzoTexto = tieneAlmuerzo 
                ? '<span class="badge badge-activo">Sí</span>' 
                : '<span class="badge badge-inactivo">No</span>';

            var horasAlmuerzo = tieneAlmuerzo 
                ? ((h.inicioAlmuerzo || h.InicioAlmuerzo || '-') + ' a ' + (h.finAlmuerzo || h.FinAlmuerzo || '-')) 
                : 'N/A';

            fila.innerHTML = 
                '<td><strong>' + profNombre + '</strong></td>' +
                '<td><span class="badge badge-azul">' + diaTexto + '</span></td>' +
                '<td>' + inicio + ' - ' + fin + '</td>' +
                '<td>' + almuerzoTexto + '</td>' +
                '<td>' + horasAlmuerzo + '</td>' +
                '<td class="tabla-acciones">' +
                    '<button type="button" class="btn btn-primario btn-sm btn-editar" data-id="' + id + '">✏️ Editar</button>' +
                    '<button type="button" class="btn btn-peligro btn-sm btn-eliminar" data-id="' + id + '" data-info="' + profNombre + ' (' + diaTexto + ')">🗑️ Eliminar</button>' +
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
                var info = this.getAttribute('data-info');
                eliminarHandler(id, info);
            });
        });
    }

    // Modal individual
    if (btnNuevo) {
        btnNuevo.addEventListener('click', function() {
            limpiarFormulario('form-horario');
            document.getElementById('horario-id').value = '';
            document.getElementById('horario-tiene-almuerzo').checked = true;
            seccionAlmuerzo.style.display = 'flex';
            if (selectProf && selectProf.options.length <= 1) {
                poblarSelectsProfesionales();
            }
            modalTitulo.textContent = 'Nuevo Horario Laboral';
            modal.classList.add('visible');
        });
    }

    function abrirModalEditar(id) {
        var h = listaHorarios.find(function(item) {
            return (item.id || item.Id || '').toString() === id.toString();
        });

        if (!h) return;

        document.getElementById('horario-id').value = id;

        var profId = h.profesionalId || h.profesional || h.ProfesionalId || h.Profesional;
        if (selectProf) selectProf.value = profId;

        document.getElementById('horario-dia').value = h.diaSemana || h.DiaSemana || 1;
        document.getElementById('horario-inicio').value = h.horaInicio || h.HoraInicio || '08:00';
        document.getElementById('horario-fin').value = h.horaFin || h.HoraFin || '17:00';

        var tieneAlm = h.tieneAlmuerzo === true || h.TieneAlmuerzo === true;
        checkAlmuerzo.checked = tieneAlm;
        seccionAlmuerzo.style.display = tieneAlm ? 'flex' : 'none';

        document.getElementById('horario-inicio-almuerzo').value = h.inicioAlmuerzo || h.InicioAlmuerzo || '12:00';
        document.getElementById('horario-fin-almuerzo').value = h.finAlmuerzo || h.FinAlmuerzo || '13:00';

        modalTitulo.textContent = 'Editar Horario #' + id;
        modal.classList.add('visible');
    }

    var btnCerrarModal = document.getElementById('btn-cerrar-modal');
    if (btnCerrarModal) {
        btnCerrarModal.addEventListener('click', function() {
            modal.classList.remove('visible');
        });
    }
    var btnCancelarModal = document.getElementById('btn-cancelar-modal');
    if (btnCancelarModal) {
        btnCancelarModal.addEventListener('click', function() {
            modal.classList.remove('visible');
        });
    }

    // Guardar horario individual
    formHorario.addEventListener('submit', function(e) {
        e.preventDefault();

        var id = document.getElementById('horario-id').value;
        var profId = parseInt(selectProf.value, 10);
        var diaSemana = parseInt(document.getElementById('horario-dia').value, 10);
        var inicio = document.getElementById('horario-inicio').value;
        var fin = document.getElementById('horario-fin').value;
        var tieneAlmuerzo = checkAlmuerzo.checked;
        var inicioAlm = document.getElementById('horario-inicio-almuerzo').value;
        var finAlm = document.getElementById('horario-fin-almuerzo').value;

        if (!profId || !diaSemana || !inicio || !fin) {
            mostrarMensaje('Completa todos los campos obligatorios.', 'error');
            return;
        }

        if (inicio >= fin) {
            mostrarMensaje('La hora de inicio debe ser anterior a la hora de fin de la jornada.', 'error');
            return;
        }

        if (tieneAlmuerzo) {
            if (!inicioAlm || !finAlm) {
                mostrarMensaje('Debes indicar las horas de inicio y fin del almuerzo.', 'error');
                return;
            }
            if (inicioAlm >= finAlm) {
                mostrarMensaje('El inicio del almuerzo debe ser anterior a su fin.', 'error');
                return;
            }
            if (inicioAlm < inicio || finAlm > fin) {
                mostrarMensaje('El descanso de almuerzo debe estar contenido dentro de la jornada laboral.', 'error');
                return;
            }
        }

        var payload = {
            ProfesionalId: profId,
            DiaSemana: diaSemana,
            HoraInicio: inicio,
            HoraFin: fin,
            TieneAlmuerzo: tieneAlmuerzo,
            InicioAlmuerzo: tieneAlmuerzo ? inicioAlm : null,
            FinAlmuerzo: tieneAlmuerzo ? finAlm : null
        };

        mostrarCargando(true);

        if (id) {
            actualizarHorario(id, payload)
                .then(function() {
                    mostrarCargando(false);
                    modal.classList.remove('visible');
                    mostrarMensaje('Horario actualizado con éxito.', 'exito');
                    cargarHorarios();
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    mostrarMensaje('Error al actualizar horario: ' + (err.message || 'Conflicto de jornada en el servidor'), 'error');
                });
        } else {
            crearHorario(payload)
                .then(function() {
                    mostrarCargando(false);
                    modal.classList.remove('visible');
                    mostrarMensaje('Horario registrado con éxito.', 'exito');
                    cargarHorarios();
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    mostrarMensaje('Error al registrar horario: ' + (err.message || 'Conflicto de jornada en el servidor'), 'error');
                });
        }
    });

    // Modal masivo
    if (btnMasivo) {
        btnMasivo.addEventListener('click', function() {
            checkMasivoAlmuerzo.checked = true;
            if (seccionMasivoAlmuerzo) seccionMasivoAlmuerzo.style.display = 'flex';
            if (selectMasivoProf && selectMasivoProf.options.length <= 1) {
                poblarSelectsProfesionales();
            }
            modalMasivo.classList.add('visible');
        });
    }

    var btnCerrarMasivo = document.getElementById('btn-cerrar-modal-masivo');
    if (btnCerrarMasivo) {
        btnCerrarMasivo.addEventListener('click', function() {
            modalMasivo.classList.remove('visible');
        });
    }
    var btnCancelarMasivo = document.getElementById('btn-cancelar-modal-masivo');
    if (btnCancelarMasivo) {
        btnCancelarMasivo.addEventListener('click', function() {
            modalMasivo.classList.remove('visible');
        });
    }

    // Guardar horarios masivos
    formMasivo.addEventListener('submit', function(e) {
        e.preventDefault();

        var profId = parseInt(selectMasivoProf.value, 10);
        var inicio = document.getElementById('masivo-inicio').value;
        var fin = document.getElementById('masivo-fin').value;
        var tieneAlmuerzo = checkMasivoAlmuerzo.checked;
        var inicioAlm = document.getElementById('masivo-inicio-almuerzo').value;
        var finAlm = document.getElementById('masivo-fin-almuerzo').value;

        var checkboxes = document.querySelectorAll('input[name="dias-masivo"]:checked');
        if (checkboxes.length === 0) {
            mostrarMensaje('Selecciona al menos un día de la semana.', 'error');
            return;
        }

        if (!profId || !inicio || !fin) {
            mostrarMensaje('Completa todos los campos obligatorios.', 'error');
            return;
        }

        if (inicio >= fin) {
            mostrarMensaje('La hora de inicio debe ser anterior a la hora de fin.', 'error');
            return;
        }

        if (tieneAlmuerzo && (inicioAlm >= finAlm || inicioAlm < inicio || finAlm > fin)) {
            mostrarMensaje('El almuerzo debe estar dentro del horario de la jornada.', 'error');
            return;
        }

        var lote = [];
        checkboxes.forEach(function(chk) {
            lote.push({
                ProfesionalId: profId,
                DiaSemana: parseInt(chk.value, 10),
                HoraInicio: inicio,
                HoraFin: fin,
                TieneAlmuerzo: tieneAlmuerzo,
                InicioAlmuerzo: tieneAlmuerzo ? inicioAlm : null,
                FinAlmuerzo: tieneAlmuerzo ? finAlm : null
            });
        });

        mostrarCargando(true);
        crearHorariosLote(lote)
            .then(function() {
                mostrarCargando(false);
                modalMasivo.classList.remove('visible');
                mostrarMensaje('Jornadas masivas registradas con éxito (' + lote.length + ' días).', 'exito');
                cargarHorarios();
            })
            .catch(function(err) {
                mostrarCargando(false);
                mostrarMensaje('Error al registrar jornadas masivas: ' + (err.message || 'Conflicto reportado por el servidor'), 'error');
            });
    });

    function eliminarHandler(id, info) {
        if (!confirmar('¿Estás seguro de eliminar el horario de ' + info + '?')) {
            return;
        }

        mostrarCargando(true);
        eliminarHorario(id)
            .then(function() {
                mostrarCargando(false);
                mostrarMensaje('Horario eliminado correctamente.', 'exito');
                cargarHorarios();
            })
            .catch(function(err) {
                mostrarCargando(false);
                mostrarMensaje('Error al eliminar horario: ' + (err.message || 'Error del servidor'), 'error');
            });
    }
});
