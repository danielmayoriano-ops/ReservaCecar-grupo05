// =============================================
// disponibilidad.js - Controlador de Disponibilidad (RF8)
// Proyecto: ReservaCECAR - Grupo05
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    verificarSesion();
    initNav();

    var selectServicio = document.getElementById('disp-servicio');
    var selectProfesional = document.getElementById('disp-profesional');
    var inputFecha = document.getElementById('disp-fecha');
    var formConsulta = document.getElementById('form-consulta-disponibilidad');
    var btnAgendaDia = document.getElementById('btn-ver-agenda-dia');

    var cardResultados = document.getElementById('card-resultados-disp');
    var contenedorSlots = document.getElementById('contenedor-slots');
    var contadorSlots = document.getElementById('contador-slots');
    var tituloResultados = document.getElementById('titulo-resultados');

    var cardAgenda = document.getElementById('card-agenda-dia');
    var tbodyAgenda = document.getElementById('tabla-agenda-dia');
    var tituloAgenda = document.getElementById('titulo-agenda-dia');

    var mapaServicios = {};
    var mapaProfesionales = {};

    // 1. Poner fecha de hoy por defecto y restringir fechas pasadas
    var hoy = obtenerFechaHoy();
    if (inputFecha) {
        inputFecha.value = hoy;
        inputFecha.min = hoy;

        inputFecha.addEventListener('change', function() {
            if (inputFecha.value < hoy) {
                inputFecha.value = hoy;
                mostrarMensaje('No puedes seleccionar una fecha anterior al día de hoy.', 'error');
            }
            limpiarResultados();
        });
    }

    // 2. Cargar selects de servicios y profesionales de manera independiente y robusta
    cargarFiltros();

    function cargarFiltros() {
        mostrarCargando(true);

        // Cargar Servicios
        var pServicios = getServicios()
            .then(function(servicios) {
                mapaServicios = {};
                var arrServicios = Array.isArray(servicios) ? servicios : (servicios && Array.isArray(servicios.data) ? servicios.data : []);

                if (selectServicio) {
                    selectServicio.innerHTML = '';
                    if (arrServicios.length === 0) {
                        selectServicio.innerHTML = '<option value="" disabled selected>⚠️ No hay servicios creados (Crea uno en el módulo Servicios)</option>';
                    } else {
                        selectServicio.innerHTML = '<option value="">-- Selecciona un servicio --</option>';
                        arrServicios.forEach(function(s) {
                            var id = s.id || s.Id || s.servicioId;
                            var nombre = s.nombre || s.Nombre;
                            mapaServicios[id] = nombre;

                            var opt = document.createElement('option');
                            opt.value = id;
                            opt.textContent = nombre + ' (' + (s.duracion || s.Duracion || 30) + ' min - $' + Number(s.precio || s.Precio || 0).toLocaleString('es-CO') + ')';
                            selectServicio.appendChild(opt);
                        });
                    }
                }
            })
            .catch(function(err) {
                console.warn('Error al cargar servicios en disponibilidad:', err);
                if (selectServicio) {
                    selectServicio.innerHTML = '<option value="" disabled selected>Error al cargar servicios del servidor</option>';
                }
            });

        // Cargar Profesionales
        var pProfesionales = getProfesionales()
            .then(function(profs) {
                mapaProfesionales = {};
                var arrProfs = Array.isArray(profs) ? profs : (profs && Array.isArray(profs.data) ? profs.data : []);

                if (selectProfesional) {
                    selectProfesional.innerHTML = '<option value="">-- Todos los profesionales (Asignación automática) --</option>';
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
                console.warn('Error al cargar profesionales en disponibilidad:', err);
            });

        Promise.allSettled([pServicios, pProfesionales])
            .then(function() {
                mostrarCargando(false);
            });
    }

    if (selectServicio) {
        selectServicio.addEventListener('change', limpiarResultados);
    }

    function limpiarResultados() {
        if (cardResultados) cardResultados.style.display = 'none';
        if (cardAgenda) cardAgenda.style.display = 'none';
    }

    // 3. Consultar Disponibilidad por Servicio y Fecha
    formConsulta.addEventListener('submit', function(e) {
        e.preventDefault();

        var fecha = inputFecha.value;
        var servicioId = selectServicio.value;
        var profesionalId = selectProfesional.value || null;

        if (!fecha || !servicioId) {
            mostrarMensaje('Fecha y Servicio son obligatorios para consultar disponibilidad.', 'error');
            return;
        }

        if (fecha < hoy) {
            mostrarMensaje('No puedes consultar una fecha anterior a la actual.', 'error');
            return;
        }

        mostrarCargando(true);
        if (cardAgenda) cardAgenda.style.display = 'none';

        getDisponibilidad(fecha, servicioId, profesionalId)
            .then(function(respuesta) {
                mostrarCargando(false);
                renderizarDisponibilidad(respuesta, fecha, servicioId, profesionalId);
            })
            .catch(function(err) {
                mostrarCargando(false);
                console.warn('Disponibilidad API:', err);
                mostrarMensaje('No se encontraron horarios en el servidor: ' + (err.message || 'Sin disponibilidad'), 'info');
                renderizarDisponibilidad([], fecha, servicioId, profesionalId);
            });
    });

    function renderizarDisponibilidad(horarios, fecha, servicioId, profesionalId) {
        if (!cardResultados || !contenedorSlots) return;

        cardResultados.style.display = 'block';
        contenedorSlots.innerHTML = '';

        var nombreServicio = mapaServicios[servicioId] || 'Servicio #' + servicioId;
        if (tituloResultados) {
            tituloResultados.textContent = 'Horarios Disponibles para ' + nombreServicio + ' (' + fecha + ')';
        }

        var lista = Array.isArray(horarios) ? horarios : (horarios.horarios || horarios.data || []);

        // Filtrar horarios que ya pasaron si la fecha es hoy
        var listaFutura = lista.filter(function(item) {
            var hora = item.hora || item.Hora || item;
            if (typeof hora === 'object') {
                hora = hora.hora || hora.Hora || '08:00';
            }
            return !esFechaHoraPasada(fecha, hora);
        });

        if (contadorSlots) contadorSlots.textContent = listaFutura.length + ' horarios libres';

        if (listaFutura.length === 0) {
            contenedorSlots.innerHTML = 
                '<div style="grid-column: 1/-1; padding: 25px; text-align: center; background: #fff3cd; border-radius: 8px; color: #856404;">' +
                    '⚠️ <strong>No hay horarios disponibles futuros</strong> para la fecha seleccionada.<br>' +
                    'Si es hoy, asegúrate de consultar una hora futura o prueba con el siguiente día laboral.' +
                '</div>';
            return;
        }

        listaFutura.forEach(function(item) {
            var hora = item.hora || item.Hora || item;
            if (typeof hora === 'object') {
                hora = hora.hora || hora.Hora || '08:00';
            }

            var profId = item.profesionalId || item.ProfesionalId || profesionalId || null;
            var profNombre = mapaProfesionales[profId] || (profId ? 'Prof. #' + profId : 'Asignado');

            var slot = document.createElement('div');
            slot.className = 'slot-hora';
            slot.innerHTML = 
                '<div>' + hora + '</div>' +
                '<small style="font-size: 0.75rem; opacity: 0.8; display: block;">' + profNombre + '</small>';

            slot.addEventListener('click', function() {
                var datosReserva = {
                    fecha: fecha,
                    hora: hora,
                    servicioId: servicioId,
                    servicioNombre: nombreServicio,
                    profesionalId: profId
                };
                sessionStorage.setItem('reserva_previa', JSON.stringify(datosReserva));
                window.location.href = 'reservas.html?nueva=true';
            });

            contenedorSlots.appendChild(slot);
        });
    }

    // 4. Ver Agenda Completa del Día
    if (btnAgendaDia) {
        btnAgendaDia.addEventListener('click', function() {
            var fecha = inputFecha.value;
            if (!fecha) {
                mostrarMensaje('Selecciona una fecha para ver la agenda.', 'error');
                return;
            }

            mostrarCargando(true);
            if (cardResultados) cardResultados.style.display = 'none';

            getAgendaPorFecha(fecha)
                .then(function(citas) {
                    mostrarCargando(false);
                    var arr = Array.isArray(citas) ? citas : (citas && Array.isArray(citas.data) ? citas.data : []);
                    renderizarAgendaDia(arr, fecha);
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    renderizarAgendaDia([], fecha);
                });
        });
    }

    function renderizarAgendaDia(citas, fecha) {
        if (!cardAgenda || !tbodyAgenda) return;

        cardAgenda.style.display = 'block';
        tbodyAgenda.innerHTML = '';
        if (tituloAgenda) tituloAgenda.textContent = 'Agenda Completa del Día: ' + fecha;

        if (!citas || citas.length === 0) {
            tbodyAgenda.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #888;">No hay citas agendadas para el día ' + fecha + '.</td></tr>';
            return;
        }

        citas.forEach(function(c) {
            var fila = document.createElement('tr');
            var hora = c.hora || c.Hora || (c.fecha ? c.fecha.substring(11, 16) : '-');
            var cli = c.clienteNombre || (c.cliente ? c.cliente.nombres : 'Cliente');
            var serv = c.servicioNombre || (c.servicio ? c.servicio.nombre : 'Servicio');
            var prof = c.profesionalNombre || (c.profesional ? c.profesional.nombres : 'Profesional');
            var estado = c.estado || 'Confirmada';

            fila.innerHTML = 
                '<td><strong>' + hora + '</strong></td>' +
                '<td>' + cli + '</td>' +
                '<td>' + serv + '</td>' +
                '<td>' + prof + '</td>' +
                '<td><span class="badge badge-activo">' + estado + '</span></td>';

            tbodyAgenda.appendChild(fila);
        });
    }
});
