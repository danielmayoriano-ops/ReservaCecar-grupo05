// =============================================
// login.js - Lógica de inicio de sesión (RF1)
// Proyecto: ReservaCECAR - Grupo05
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    var formLogin = document.getElementById('form-login');
    var inputUsuario = document.getElementById('usuario');
    var inputClave = document.getElementById('clave');
    var errorDiv = document.getElementById('error-login');
    var cargando = document.getElementById('cargando');
    var btnIngresar = document.getElementById('btn-ingresar');

    // Siempre limpiar los campos al cargar la página de login
    if (inputUsuario) inputUsuario.value = '';
    if (inputClave) inputClave.value = '';

    formLogin.addEventListener('submit', function(evento) {
        evento.preventDefault();

        errorDiv.style.display = 'none';
        errorDiv.textContent = '';

        var usuario = inputUsuario.value.trim();
        var clave = inputClave.value;

        if (!usuario || !clave) {
            errorDiv.textContent = 'Por favor completa todos los campos.';
            errorDiv.style.display = 'block';
            return;
        }

        if (cargando) cargando.style.display = 'flex';
        if (btnIngresar) {
            btnIngresar.disabled = true;
            btnIngresar.textContent = 'Iniciando sesión...';
        }

        login(usuario, clave)
            .then(function(respuesta) {
                if (cargando) cargando.style.display = 'none';
                if (btnIngresar) {
                    btnIngresar.disabled = false;
                    btnIngresar.textContent = '🔐 Iniciar Sesión';
                }

                // El backend de Cecar retorna el token en accessToken o token
                var token = respuesta.accessToken || respuesta.token || respuesta.Token;
                if (!token && respuesta.data) {
                    token = respuesta.data.accessToken || respuesta.data.token;
                }

                if (token && respuesta.success !== false) {
                    var empId = respuesta.empresaId || EMPRESA_ID;
                    var empNombre = respuesta.empresaNombre || 'Grupo05';

                    // Guardar credenciales de sesión activa
                    localStorage.setItem('token', token);
                    localStorage.setItem('usuario', usuario);
                    localStorage.setItem('empresaId', empId);
                    localStorage.setItem('empresaNombre', empNombre);
                    localStorage.setItem(EMPRESA_ID.toString(), JSON.stringify({
                        empresaId: empId,
                        empresaNombre: empNombre,
                        rol: 'Gestor'
                    }));

                    window.location.href = 'dashboard.html';
                } else {
                    errorDiv.textContent = respuesta.message || 'Correo o contraseña incorrectos.';
                    errorDiv.style.display = 'block';
                }
            })
            .catch(function(error) {
                if (cargando) cargando.style.display = 'none';
                if (btnIngresar) {
                    btnIngresar.disabled = false;
                    btnIngresar.textContent = '🔐 Iniciar Sesión';
                }
                errorDiv.textContent = 'Error al iniciar sesión: ' + (error.message || 'No fue posible conectar con el servidor.');
                errorDiv.style.display = 'block';
            });
    });
});
