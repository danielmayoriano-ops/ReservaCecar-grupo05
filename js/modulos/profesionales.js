// =============================================
// profesionales.js - Controlador de Profesionales (RF4)
// Proyecto: ReservaCECAR - Grupo05
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    verificarSesion();
    initNav();

    var tbody = document.getElementById('tabla-profesionales');
    var contadorEl = document.getElementById('contador-profesionales');
    var selectFiltro = document.getElementById('filtro-estado');
    var selectEspecialidad = document.getElementById('prof-especialidad');
    var modal = document.getElementById('modal-profesional');
    var modalTitulo = document.getElementById('modal-titulo');
    var form = document.getElementById('form-profesional');
    var btnNuevo = document.getElementById('btn-nuevo-profesional');
    var btnCerrar = document.getElementById('btn-cerrar-modal');
    var btnCancelar = document.getElementById('btn-cancelar-modal');

    var listaProfesionales = [];
    var mapaEspecialidades = {};

    /**
     * Determina de forma robusta si un profesional está activo o inactivo,
     * admitiendo formato booleano, numérico (1/0) o cadenas ('activo'/'inactivo').
     */
    function esProfesionalActivo(p) {
        if (!p) return false;

        // Comprobación explícita de valores negativos
        if (p.estado === false || p.Estado === false || p.activo === false || p.Activo === false) return false;
        if (p.estado === 0 || p.Estado === 0 || p.activo === 0 || p.Activo === 0) return false;

        var val = (p.estado !== undefined && p.estado !== null) ? p.estado : 
                  ((p.Estado !== undefined && p.Estado !== null) ? p.Estado : 
                  ((p.activo !== undefined && p.activo !== null) ? p.activo : p.Activo));

        if (typeof val === 'string') {
            var s = val.toLowerCase().trim();
            if (s === 'inactivo' || s === 'false' || s === '0' || s === 'no' || s === 'desactivado') return false;
            if (s === 'activo' || s === 'true' || s === '1' || s === 'si') return true;
        }

        if (val === true || val === 1) return true;
        // Por defecto si no está definido o es true
        return true;
    }

    // 1. Cargar catálogo de especialidades primero
    cargarEspecialidades()
        .then(function() {
            // 2. Cargar profesionales
            cargarProfesionales();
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
                console.warn('Error al cargar especialidades para el select:', err);
            });
    }

    function cargarProfesionales() {
        mostrarCargando(true);
        getProfesionales()
            .then(function(datos) {
                mostrarCargando(false);
                var arr = Array.isArray(datos) ? datos : (datos && Array.isArray(datos.data) ? datos.data : []);
                listaProfesionales = arr;
                aplicarFiltro();
            })
            .catch(function(err) {
                mostrarCargando(false);
                tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #721c24;">Error al cargar profesionales: ' + (err.message || 'Error de conexión') + '</td></tr>';
            });
    }

    function aplicarFiltro() {
        var estado = selectFiltro ? selectFiltro.value : 'todos';
        var filtrados = listaProfesionales.filter(function(p) {
            var activo = esProfesionalActivo(p);
            if (estado === 'activos') return activo === true;
            if (estado === 'inactivos') return activo === false;
            return true;
        });
        renderizarTabla(filtrados);
    }

    if (selectFiltro) {
        selectFiltro.addEventListener('change', aplicarFiltro);
    }

    function renderizarTabla(profesionales) {
        tbody.innerHTML = '';
        if (contadorEl) contadorEl.textContent = profesionales.length + ' profesionales';

        if (!profesionales || profesionales.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #888;">No hay profesionales que coincidan con el filtro.</td></tr>';
            return;
        }

        profesionales.forEach(function(p) {
            var fila = document.createElement('tr');
            var id = p.id || p.Id || p.profesionalId || '';
            var doc = p.documento || p.Documento || '-';
            var nom = p.nombres || p.Nombres || '';
            var ape = p.apellidos || p.Apellidos || '';
            var porc = (p.porcentaje !== undefined ? p.porcentaje : (p.Porcentaje !== undefined ? p.Porcentaje : 0)) + '%';
            var espId = p.especialidadId || p.especialidad || p.Especialidad;
            var nombreEsp = p.especialidadNombre || mapaEspecialidades[espId] || (espId ? 'Especialidad #' + espId : 'Sin especialidad');
            var activo = esProfesionalActivo(p);

            var badge = activo 
                ? '<span class="badge badge-activo">Activo</span>' 
                : '<span class="badge badge-inactivo">Inactivo</span>';

            fila.innerHTML = 
                '<td><strong>' + doc + '</strong></td>' +
                '<td>' + nom + ' ' + ape + '</td>' +
                '<td><span class="badge badge-azul">' + nombreEsp + '</span></td>' +
                '<td>' + porc + '</td>' +
                '<td>' + badge + '</td>' +
                '<td class="tabla-acciones">' +
                    '<button type="button" class="btn btn-primario btn-sm btn-editar" data-id="' + id + '">✏️ Editar</button>' +
                    '<button type="button" class="btn btn-peligro btn-sm btn-eliminar" data-id="' + id + '" data-nom="' + nom + ' ' + ape + '">🗑️ Eliminar</button>' +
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
            limpiarFormulario('form-profesional');
            document.getElementById('profesional-id').value = '';
            var docInput = document.getElementById('prof-documento');
            if (docInput) {
                docInput.readOnly = false;
                docInput.style.borderColor = '';
            }
            document.getElementById('prof-estado').checked = true;
            if (selectEspecialidad) selectEspecialidad.disabled = false;
            var notaEsp = document.getElementById('nota-prof-especialidad');
            if (notaEsp) notaEsp.style.display = 'none';
            modalTitulo.textContent = 'Nuevo Profesional';
            modal.classList.add('visible');
        });
    }

    function abrirModalEditar(id) {
        var prof = listaProfesionales.find(function(p) {
            return (p.id || p.Id || p.profesionalId || '').toString() === id.toString();
        });

        if (!prof) return;

        document.getElementById('profesional-id').value = id;
        document.getElementById('prof-documento').value = prof.documento || prof.Documento || '';
        document.getElementById('prof-documento').readOnly = true;
        document.getElementById('prof-nombres').value = prof.nombres || prof.Nombres || '';
        document.getElementById('prof-apellidos').value = prof.apellidos || prof.Apellidos || '';
        document.getElementById('prof-porcentaje').value = prof.porcentaje !== undefined ? prof.porcentaje : (prof.Porcentaje !== undefined ? prof.Porcentaje : 0);
        document.getElementById('prof-fecha-nac').value = prof.fechaNacimiento || prof.FechaNacimiento || '';

        var espId = prof.especialidadId || prof.especialidad || prof.Especialidad;
        if (selectEspecialidad) {
            if (espId) selectEspecialidad.value = espId;
            selectEspecialidad.disabled = true;
        }
        var notaEsp = document.getElementById('nota-prof-especialidad');
        if (notaEsp) notaEsp.style.display = 'block';

        var activo = esProfesionalActivo(prof);
        document.getElementById('prof-estado').checked = activo;

        modalTitulo.textContent = 'Editar Profesional: ' + (prof.nombres || '');
        modal.classList.add('visible');
    }

    function cerrarModal() {
        modal.classList.remove('visible');
    }
    if (btnCerrar) btnCerrar.addEventListener('click', cerrarModal);
    if (btnCancelar) btnCancelar.addEventListener('click', cerrarModal);

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        var id = document.getElementById('profesional-id').value;
        var doc = document.getElementById('prof-documento').value.trim();
        var nom = document.getElementById('prof-nombres').value.trim();
        var ape = document.getElementById('prof-apellidos').value.trim();
        var esp = selectEspecialidad.value;
        var porc = parseInt(document.getElementById('prof-porcentaje').value, 10);
        var fechaNac = document.getElementById('prof-fecha-nac').value;
        var esActivo = document.getElementById('prof-estado').checked;

        if (!doc || !nom || !ape || !esp) {
            mostrarMensaje('Documento, Nombres, Apellidos y Especialidad son obligatorios.', 'error');
            return;
        }

        if (isNaN(porc) || porc < 0 || porc > 100) {
            mostrarMensaje('El porcentaje debe ser un número entero entre 0 y 100.', 'error');
            return;
        }

        mostrarCargando(true);

        if (id) {
            // Actualización de profesional
            var payloadActualizar = {
                Nombres: nom,
                Apellidos: ape,
                Porcentaje: porc,
                Estado: esActivo,
                Activo: esActivo
            };
            if (esp) payloadActualizar.Especialidad = parseInt(esp, 10);
            if (fechaNac) payloadActualizar.FechaNacimiento = fechaNac;

            actualizarProfesional(id, payloadActualizar)
                .then(function() {
                    mostrarCargando(false);
                    cerrarModal();
                    mostrarMensaje('Profesional actualizado con éxito.', 'exito');
                    cargarProfesionales();
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    mostrarMensaje('Error al actualizar profesional: ' + (err.message || 'Error del servidor'), 'error');
                });
        } else {
            // Creación de nuevo profesional: validar documento duplicado primero
            var docDuplicado = listaProfesionales.find(function(p) {
                return (p.documento || p.Documento || '').toString().trim().toLowerCase() === doc.toLowerCase();
            });
            if (docDuplicado) {
                mostrarCargando(false);
                var docInput = document.getElementById('prof-documento');
                if (docInput) {
                    docInput.style.borderColor = '#dc3545';
                    docInput.focus();
                }
                mostrarMensaje('Ya existe un profesional registrado con el documento "' + doc + '".', 'error');
                return;
            }

            var payloadCrear = {
                Documento: doc,
                Nombres: nom,
                Apellidos: ape,
                Porcentaje: porc,
                Estado: esActivo,
                Activo: esActivo,
                Especialidad: parseInt(esp, 10)
            };
            if (fechaNac) payloadCrear.FechaNacimiento = fechaNac;

            crearProfesional(payloadCrear)
                .then(function() {
                    mostrarCargando(false);
                    cerrarModal();
                    mostrarMensaje('Profesional registrado con éxito.', 'exito');
                    cargarProfesionales();
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    mostrarMensaje('Error al registrar profesional: ' + (err.message || 'Error del servidor'), 'error');
                });
        }
    });

    function eliminarHandler(id, nombre) {
        if (!confirmar('¿Estás seguro de eliminar al profesional "' + nombre + '"?\nNo se podrá eliminar si tiene horarios o reservas asociadas.')) {
            return;
        }

        mostrarCargando(true);
        eliminarProfesional(id)
            .then(function() {
                mostrarCargando(false);
                mostrarMensaje('Profesional eliminado correctamente.', 'exito');
                cargarProfesionales();
            })
            .catch(function(err) {
                mostrarCargando(false);
                mostrarMensaje('No se pudo eliminar el profesional: ' + (err.message || 'Restricción del servidor (tiene datos vinculados)'), 'error');
            });
    }
});
