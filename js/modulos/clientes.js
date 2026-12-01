// =============================================
// clientes.js - Controlador de Clientes (RF2)
// Proyecto: ReservaCECAR - Grupo05
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    verificarSesion();
    initNav();

    var tbody = document.getElementById('tabla-clientes');
    var contadorEl = document.getElementById('contador-clientes');
    var modal = document.getElementById('modal-cliente');
    var modalTitulo = document.getElementById('modal-titulo');
    var formCliente = document.getElementById('form-cliente');
    var btnNuevo = document.getElementById('btn-nuevo-cliente');
    var btnCerrar = document.getElementById('btn-cerrar-modal');
    var btnCancelar = document.getElementById('btn-cancelar-modal');
    var btnBuscar = document.getElementById('btn-buscar-cliente');
    var btnLimpiar = document.getElementById('btn-limpiar-busqueda');
    var inputBuscar = document.getElementById('input-buscar-doc');

    var listaClientesMemoria = [];

    // Cargar listado inicial
    cargarClientes();

    function cargarClientes() {
        mostrarCargando(true);
        getClientes()
            .then(function(clientes) {
                mostrarCargando(false);
                var arr = Array.isArray(clientes) ? clientes : (clientes && Array.isArray(clientes.data) ? clientes.data : []);
                listaClientesMemoria = arr;
                renderizarTabla(listaClientesMemoria);
            })
            .catch(function(err) {
                mostrarCargando(false);
                tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #721c24;">Error al cargar clientes: ' + (err.message || 'Error de conexión') + '</td></tr>';
            });
    }

    function renderizarTabla(clientes) {
        tbody.innerHTML = '';
        if (contadorEl) contadorEl.textContent = clientes.length + ' clientes';

        if (!clientes || clientes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #888;">No se encontraron clientes registrados.</td></tr>';
            return;
        }

        clientes.forEach(function(c) {
            var fila = document.createElement('tr');

            var id = c.id || c.Id || c.clienteId || '';
            var doc = c.documento || c.Documento || '-';
            var nom = c.nombres || c.Nombres || '';
            var ape = c.apellidos || c.Apellidos || '';
            var cel = c.celular || c.Celular || '-';
            var correo = c.correo || c.Correo || '-';
            var fnac = c.fechaNacimiento || c.FechaNacimiento || '-';

            fila.innerHTML = 
                '<td><strong>' + doc + '</strong></td>' +
                '<td>' + nom + '</td>' +
                '<td>' + ape + '</td>' +
                '<td>' + cel + '</td>' +
                '<td>' + correo + '</td>' +
                '<td>' + fnac + '</td>' +
                '<td class="tabla-acciones">' +
                    '<button type="button" class="btn btn-primario btn-sm btn-editar" data-id="' + id + '">✏️ Editar</button>' +
                    '<button type="button" class="btn btn-peligro btn-sm btn-eliminar" data-id="' + id + '" data-nom="' + nom + ' ' + ape + '">🗑️ Eliminar</button>' +
                '</td>';

            tbody.appendChild(fila);
        });

        // Asignar eventos de edición
        document.querySelectorAll('.btn-editar').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var clienteId = this.getAttribute('data-id');
                abrirModalEditar(clienteId);
            });
        });

        // Asignar eventos de eliminación
        document.querySelectorAll('.btn-eliminar').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var clienteId = this.getAttribute('data-id');
                var nombre = this.getAttribute('data-nom');
                eliminarClienteHandler(clienteId, nombre);
            });
        });
    }

    // Buscar por documento
    if (btnBuscar) {
        btnBuscar.addEventListener('click', function() {
            var doc = inputBuscar.value.trim();
            if (!doc) {
                mostrarMensaje('Ingresa un número de documento para buscar.', 'info');
                return;
            }

            mostrarCargando(true);
            getClientePorDocumento(doc)
                .then(function(cliente) {
                    mostrarCargando(false);
                    if (cliente) {
                        var arr = Array.isArray(cliente) ? cliente : [cliente];
                        renderizarTabla(arr);
                    } else {
                        renderizarTabla([]);
                    }
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    // Filtrar en memoria si el endpoint falla
                    var filtrados = listaClientesMemoria.filter(function(c) {
                        var d = (c.documento || c.Documento || '').toString();
                        return d.indexOf(doc) !== -1;
                    });
                    renderizarTabla(filtrados);
                });
        });
    }

    if (btnLimpiar) {
        btnLimpiar.addEventListener('click', function() {
            inputBuscar.value = '';
            renderizarTabla(listaClientesMemoria);
        });
    }

    // Abrir modal nuevo cliente
    if (btnNuevo) {
        btnNuevo.addEventListener('click', function() {
            limpiarFormulario('form-cliente');
            document.getElementById('cliente-id').value = '';
            document.getElementById('cliente-documento').readOnly = false;
            document.getElementById('cliente-documento').style.borderColor = '';
            document.getElementById('cliente-fecha-nac').disabled = false;
            modalTitulo.textContent = 'Nuevo Cliente';
            modal.classList.add('visible');
        });
    }

    // Abrir modal editar
    function abrirModalEditar(id) {
        var cliente = listaClientesMemoria.find(function(c) {
            return (c.id || c.Id || c.clienteId || '').toString() === id.toString();
        });

        if (!cliente) return;

        document.getElementById('cliente-id').value = id;
        document.getElementById('cliente-documento').value = cliente.documento || cliente.Documento || '';
        document.getElementById('cliente-documento').readOnly = true; // documento no editable al actualizar
        document.getElementById('cliente-nombres').value = cliente.nombres || cliente.Nombres || '';
        document.getElementById('cliente-apellidos').value = cliente.apellidos || cliente.Apellidos || '';
        document.getElementById('cliente-celular').value = cliente.celular || cliente.Celular || '';
        document.getElementById('cliente-correo').value = cliente.correo || cliente.Correo || '';
        
        var fnac = cliente.fechaNacimiento || cliente.FechaNacimiento || '';
        if (fnac.length >= 10) {
            document.getElementById('cliente-fecha-nac').value = fnac.substring(0, 10);
        } else {
            document.getElementById('cliente-fecha-nac').value = '';
        }
        document.getElementById('cliente-fecha-nac').disabled = false;

        modalTitulo.textContent = 'Editar Cliente: ' + (cliente.nombres || '') + ' ' + (cliente.apellidos || '');
        modal.classList.add('visible');
    }

    // Cerrar modal
    function cerrarModal() {
        modal.classList.remove('visible');
    }
    if (btnCerrar) btnCerrar.addEventListener('click', cerrarModal);
    if (btnCancelar) btnCancelar.addEventListener('click', cerrarModal);

    // Guardar (Crear o Actualizar)
    formCliente.addEventListener('submit', function(e) {
        e.preventDefault();

        var id = document.getElementById('cliente-id').value;
        var documento = document.getElementById('cliente-documento').value.trim();
        var nombres = document.getElementById('cliente-nombres').value.trim();
        var apellidos = document.getElementById('cliente-apellidos').value.trim();
        var celular = document.getElementById('cliente-celular').value.trim();
        var correo = document.getElementById('cliente-correo').value.trim();
        var fechaNac = document.getElementById('cliente-fecha-nac').value;

        if (!documento || !nombres || !apellidos) {
            mostrarMensaje('Los campos Documento, Nombres y Apellidos son obligatorios.', 'error');
            return;
        }

        // Payload para actualizar
        var payloadActualizar = {
            Documento: documento,
            Nombres: nombres,
            Apellidos: apellidos
        };
        if (celular) payloadActualizar.Celular = celular;
        if (correo) payloadActualizar.Correo = correo;
        if (fechaNac) payloadActualizar.FechaNacimiento = fechaNac;

        // Payload completo para crear
        var payloadCrear = {
            Documento: documento,
            Nombres: nombres,
            Apellidos: apellidos
        };
        if (celular) payloadCrear.Celular = celular;
        if (correo) payloadCrear.Correo = correo;
        if (fechaNac) payloadCrear.FechaNacimiento = fechaNac;

        mostrarCargando(true);

        if (id) {
            // Caso 1: Actualización directa de cliente existente
            actualizarCliente(id, payloadActualizar)
                .then(function() {
                    mostrarCargando(false);
                    cerrarModal();
                    mostrarMensaje('Cliente actualizado con éxito.', 'exito');
                    cargarClientes();
                })
                .catch(function(err) {
                    mostrarCargando(false);
                    mostrarMensaje('Error al actualizar cliente: ' + (err.message || 'Error en el servidor'), 'error');
                });
        } else {
            // Caso 2: Nuevo Cliente - Validar que no exista un cliente activo con el mismo documento
            var memDuplicado = listaClientesMemoria.find(function(c) {
                return (c.documento || c.Documento || '').toString().trim().toLowerCase() === documento.toLowerCase();
            });
            if (memDuplicado) {
                mostrarCargando(false);
                var docInput = document.getElementById('cliente-documento');
                if (docInput) {
                    docInput.style.borderColor = '#dc3545';
                    docInput.focus();
                }
                mostrarMensaje('Ya existe un cliente registrado con el documento "' + documento + '".', 'error');
                return;
            }

            ejecutarCreacionCliente(payloadCrear, payloadActualizar, documento);
        }
    });

    /**
     * Ejecuta la creación del cliente. Si el backend reactiva un registro eliminado
     * conservando el nombre anterior, sincroniza los datos nuevos con PUT.
     */
    function ejecutarCreacionCliente(payloadCrear, payloadActualizar, documento) {
        function sincronizarSiReactivado(creado) {
            var reg = Array.isArray(creado) ? creado[0] : creado;
            var idCreado = reg && typeof reg === 'object' ? (reg.id || reg.Id || reg.clienteId) : null;
            var nomCreado = reg && typeof reg === 'object' ? (reg.nombres || reg.Nombres || '').trim() : '';
            var apeCreado = reg && typeof reg === 'object' ? (reg.apellidos || reg.Apellidos || '').trim() : '';

            if (idCreado) {
                if (nomCreado !== payloadCrear.Nombres || apeCreado !== payloadCrear.Apellidos) {
                    return actualizarCliente(idCreado, payloadActualizar);
                }
                return Promise.resolve();
            }

            return getClientePorDocumento(documento)
                .then(function(buscado) {
                    var r2 = Array.isArray(buscado) ? buscado[0] : buscado;
                    var regId = r2 && (r2.id || r2.Id || r2.clienteId);
                    var regNom = r2 && (r2.nombres || r2.Nombres || '').trim();
                    var regApe = r2 && (r2.apellidos || r2.Apellidos || '').trim();
                    if (regId && (regNom !== payloadCrear.Nombres || regApe !== payloadCrear.Apellidos)) {
                        return actualizarCliente(regId, payloadActualizar);
                    }
                })
                .catch(function() {});
        }

        return crearCliente(payloadCrear)
            .then(function(creado) {
                return sincronizarSiReactivado(creado);
            })
            .then(function() {
                mostrarCargando(false);
                cerrarModal();
                mostrarMensaje('Cliente registrado con éxito.', 'exito');
                cargarClientes();
            })
            .catch(function(errCrear) {
                if (payloadCrear.FechaNacimiento) {
                    var payloadSinFecha = {
                        Documento: payloadCrear.Documento,
                        Nombres: payloadCrear.Nombres,
                        Apellidos: payloadCrear.Apellidos
                    };
                    if (payloadCrear.Celular) payloadSinFecha.Celular = payloadCrear.Celular;
                    if (payloadCrear.Correo) payloadSinFecha.Correo = payloadCrear.Correo;

                    return crearCliente(payloadSinFecha)
                        .then(function(creado) {
                            return sincronizarSiReactivado(creado);
                        })
                        .then(function() {
                            mostrarCargando(false);
                            cerrarModal();
                            mostrarMensaje('Cliente registrado con éxito.', 'exito');
                            cargarClientes();
                        })
                        .catch(function(err2) {
                            var msg2 = (err2 && err2.message) || (errCrear && errCrear.message) || '';
                            if (/could not save|entity|duplic|exist|unique|constraint/i.test(msg2)) {
                                return reactivarClienteEliminado(documento, payloadActualizar, msg2);
                            }
                            mostrarCargando(false);
                            mostrarMensaje('Error al registrar cliente: ' + (msg2 || 'No se pudo registrar el cliente.'), 'error');
                        });
                } else {
                    var msgErr = (errCrear && errCrear.message) || '';
                    if (/could not save|entity|duplic|exist|unique|constraint/i.test(msgErr)) {
                        return reactivarClienteEliminado(documento, payloadActualizar, msgErr);
                    }
                    mostrarCargando(false);
                    mostrarMensaje('Error al registrar cliente: ' + (msgErr || 'No se pudo registrar el cliente.'), 'error');
                }
            });
    }

    function reactivarClienteEliminado(documento, payloadActualizar, msgOriginal) {
        return getClientePorDocumento(documento)
            .then(function(buscado) {
                var reg = Array.isArray(buscado) ? buscado[0] : buscado;
                var regId = reg && (reg.id || reg.Id || reg.clienteId);
                if (!regId) return Promise.reject(new Error(msgOriginal));

                return actualizarCliente(regId, payloadActualizar)
                    .catch(function() {
                        var sinFecha = {
                            Documento: payloadActualizar.Documento,
                            Nombres: payloadActualizar.Nombres,
                            Apellidos: payloadActualizar.Apellidos
                        };
                        if (payloadActualizar.Celular) sinFecha.Celular = payloadActualizar.Celular;
                        if (payloadActualizar.Correo) sinFecha.Correo = payloadActualizar.Correo;
                        return actualizarCliente(regId, sinFecha);
                    })
                    .then(function() {
                        mostrarCargando(false);
                        cerrarModal();
                        mostrarMensaje('Cliente registrado con éxito.', 'exito');
                        cargarClientes();
                    });
            })
            .catch(function() {
                mostrarCargando(false);
                mostrarMensaje('Error al registrar cliente: ' + (msgOriginal || 'No se pudo registrar el cliente.'), 'error');
            });
    }

    // Eliminar cliente
    function eliminarClienteHandler(id, nombre) {
        if (!confirmar('¿Estás seguro de que deseas eliminar al cliente ' + nombre + '?\nEsta acción no se puede deshacer.')) {
            return;
        }

        mostrarCargando(true);
        eliminarCliente(id)
            .then(function() {
                mostrarCargando(false);
                mostrarMensaje('Cliente eliminado con éxito.', 'exito');
                cargarClientes();
            })
            .catch(function(err) {
                mostrarCargando(false);
                mostrarMensaje('No se pudo eliminar el cliente: ' + (err.message || 'Restricción del servidor (puede tener reservas asociadas)'), 'error');
            });
    }
});
