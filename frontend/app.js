class GestorEstudiantes {
    constructor() {
        this.API_URL = 'http://localhost:3000/api/estudiantes';
        this.estudianteActual = null;
        this.init();
    }

    init() {
        this.cargarEstudiantes();
        this.configurarEventos();
        this.mostrarMensaje('Sistema de gestión de estudiantes cargado', 'info');
    }

    configurarEventos() {
        // Formulario
        document.getElementById('estudianteForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.guardarEstudiante();
        });

        // Botón cancelar
        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.resetearFormulario();
        });

        // Búsqueda
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.buscarEstudiantes(e.target.value);
        });
    }

    async cargarEstudiantes() {
        this.mostrarLoader(true);
        
        try {
            console.log('Cargando estudiantes...');
            const response = await fetch(this.API_URL);
            
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Datos recibidos:', data);
            
            if (data.success) {
                this.mostrarEstudiantes(data.data);
                this.actualizarContador(data.data.length);
                console.log(`✅ ${data.data.length} estudiantes cargados`);
            } else {
                throw new Error(data.message || 'Error desconocido del servidor');
            }
        } catch (error) {
            console.error('Error al cargar estudiantes:', error);
            this.mostrarMensaje(`Error: ${error.message}`, 'error');
        } finally {
            this.mostrarLoader(false);
        }
    }

    mostrarEstudiantes(estudiantes) {
        const tbody = document.getElementById('estudiantesBody');
        const noData = document.getElementById('noData');
        
        console.log('Mostrando estudiantes:', estudiantes.length);
        
        if (!estudiantes || estudiantes.length === 0) {
            tbody.innerHTML = '';
            noData.style.display = 'block';
            return;
        }
        
        noData.style.display = 'none';
        
        tbody.innerHTML = estudiantes.map(est => `
            <tr>
                <td>
                    <strong>${est.nombre}</strong><br>
                    <small style="color: #666;">${est.email}</small>
                </td>
                <td>
                    <code>${est.matricula}</code>
                </td>
                <td>${est.carrera}</td>
                <td>
                    <span class="promedio ${this.clasePromedio(est.promedio)}">
                        ${est.promedio ? est.promedio.toFixed(1) : '0.0'}
                    </span>
                </td>
                <td>
                    <div class="actions">
                        <button class="action-btn btn-edit" onclick="app.editarEstudiante('${est._id}')">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="action-btn btn-delete" onclick="app.eliminarEstudiante('${est._id}')">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
        
        console.log('Tabla actualizada');
    }

    clasePromedio(promedio) {
        if (!promedio || promedio < 0) return 'bajo';
        if (promedio >= 8) return 'alto';
        if (promedio >= 6) return 'medio';
        return 'bajo';
    }

    async buscarEstudiantes(termino) {
        if (!termino.trim()) {
            this.cargarEstudiantes();
            return;
        }
        
        this.mostrarLoader(true);
        
        try {
            const response = await fetch(`${this.API_URL}/buscar/${encodeURIComponent(termino)}`);
            const data = await response.json();
            
            if (data.success) {
                this.mostrarEstudiantes(data.data);
                this.actualizarContador(data.data.length);
            }
        } catch (error) {
            console.error('Error en búsqueda:', error);
            this.mostrarMensaje('Error en búsqueda', 'error');
        } finally {
            this.mostrarLoader(false);
        }
    }

    async guardarEstudiante() {
        console.log('Guardando estudiante...');
        
        if (!this.validarFormulario()) {
            console.log('Validación falló');
            return;
        }
        
        const datos = {
            nombre: document.getElementById('nombre').value.trim(),
            email: document.getElementById('email').value.trim(),
            edad: parseInt(document.getElementById('edad').value),
            matricula: document.getElementById('matricula').value.trim().toUpperCase(),
            carrera: document.getElementById('carrera').value,
            semestre: parseInt(document.getElementById('semestre').value),
            promedio: parseFloat(document.getElementById('promedio').value),
            activo: document.getElementById('activo').value === 'true'
        };
        
        console.log('Datos a enviar:', datos);
        this.mostrarLoader(true);
        
        try {
            let url = this.API_URL;
            let metodo = 'POST';
            
            if (this.estudianteActual) {
                url = `${this.API_URL}/${this.estudianteActual}`;
                metodo = 'PUT';
                console.log(`Modo edición: ${this.estudianteActual}`);
            } else {
                console.log('Modo creación');
            }
            
            const response = await fetch(url, {
                method: metodo,
                headers: { 
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(datos)
            });
            
            console.log('Respuesta status:', response.status);
            const data = await response.json();
            console.log('Datos respuesta:', data);
            
            if (data.success) {
                this.mostrarMensaje(
                    this.estudianteActual 
                        ? 'Estudiante actualizado correctamente' 
                        : 'Estudiante creado correctamente',
                    'success'
                );
                
                console.log('Recargando lista...');
                
                // IMPORTANTE: Resetear antes de recargar
                this.resetearFormulario();
                
                // Recargar la lista de estudiantes - con await
                await this.cargarEstudiantes();
                
                console.log('Proceso completado');
            } else {
                const mensajeError = data.errors ? data.errors.join(', ') : data.message;
                throw new Error(mensajeError || 'Error desconocido del servidor');
            }
        } catch (error) {
            console.error('Error completo:', error);
            this.mostrarMensaje(`Error: ${error.message}`, 'error');
        } finally {
            this.mostrarLoader(false);
        }
    }

    async editarEstudiante(id) {
        console.log(`Editando estudiante: ${id}`);
        this.mostrarLoader(true);
        
        try {
            const response = await fetch(`${this.API_URL}/${id}`);
            const data = await response.json();
            
            if (data.success) {
                const est = data.data;
                this.estudianteActual = est._id;
                
                console.log('Datos del estudiante:', est);
                
                // Llenar formulario
                document.getElementById('nombre').value = est.nombre || '';
                document.getElementById('email').value = est.email || '';
                document.getElementById('edad').value = est.edad || '';
                document.getElementById('matricula').value = est.matricula || '';
                document.getElementById('carrera').value = est.carrera || '';
                document.getElementById('semestre').value = est.semestre || '';
                document.getElementById('promedio').value = est.promedio || '';
                document.getElementById('activo').value = est.activo ? 'true' : 'false';
                
                // Actualizar UI
                document.getElementById('formTitle').innerHTML = '<i class="fas fa-edit"></i> Editar Estudiante';
                document.getElementById('submitBtn').innerHTML = '<i class="fas fa-save"></i> Actualizar';
                
                this.mostrarMensaje('Modo edición activado', 'info');
                
                // Scroll suave al formulario
                document.querySelector('.card').scrollIntoView({ behavior: 'smooth' });
            } else {
                throw new Error(data.message || 'Error al cargar estudiante');
            }
        } catch (error) {
            console.error('Error al cargar estudiante:', error);
            this.mostrarMensaje(`${error.message}`, 'error');
        } finally {
            this.mostrarLoader(false);
        }
    }

    async eliminarEstudiante(id) {
        console.log(`Eliminando estudiante: ${id}`);
        
        if (!confirm('¿Estás seguro de eliminar este estudiante?')) {
            console.log('Eliminación cancelada');
            return;
        }
        
        this.mostrarLoader(true);
        
        try {
            const response = await fetch(`${this.API_URL}/${id}`, { 
                method: 'DELETE' 
            });
            const data = await response.json();
            
            console.log('Respuesta eliminación:', data);
            
            if (data.success) {
                this.mostrarMensaje('Estudiante eliminado', 'success');
                
                // Si estábamos editando el estudiante eliminado, resetear formulario
                if (id === this.estudianteActual) {
                    this.resetearFormulario();
                    this.estudianteActual = null;
                }
                
                // Recargar la lista después de eliminar
                console.log('Recargando lista después de eliminar...');
                await this.cargarEstudiantes();
                
                console.log('Eliminación completada');
            } else {
                throw new Error(data.message || 'Error al eliminar');
            }
        } catch (error) {
            console.error('Error al eliminar:', error);
            this.mostrarMensaje(`${error.message}`, 'error');
        } finally {
            this.mostrarLoader(false);
        }
    }

    validarFormulario() {
        console.log('Validando formulario...');
        let valido = true;
        
        // Limpiar errores
        document.querySelectorAll('.error').forEach(el => {
            el.classList.remove('show');
        });
        document.querySelectorAll('.error-input').forEach(el => {
            el.classList.remove('error-input');
        });
        
        const campos = ['nombre', 'email', 'edad', 'matricula', 'carrera', 'semestre', 'promedio'];
        
        campos.forEach(campo => {
            const elemento = document.getElementById(campo);
            const error = document.getElementById(`${campo}Error`);
            
            if (!elemento.value.trim()) {
                elemento.classList.add('error-input');
                error.textContent = 'Este campo es requerido';
                error.classList.add('show');
                valido = false;
                console.log(`Campo ${campo} vacío`);
            }
        });
        
        // Validaciones específicas
        const email = document.getElementById('email').value;
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            this.mostrarError('email', 'Email inválido');
            valido = false;
            console.log('Email inválido');
        }
        
        const edad = parseInt(document.getElementById('edad').value);
        if (edad && (edad < 15 || edad > 80)) {
            this.mostrarError('edad', 'Edad debe ser 15-80');
            valido = false;
            console.log('Edad fuera de rango');
        }
        
        const promedio = parseFloat(document.getElementById('promedio').value);
        if (promedio && (promedio < 0 || promedio > 10)) {
            this.mostrarError('promedio', 'Promedio debe ser 0-10');
            valido = false;
            console.log('Promedio fuera de rango');
        }
        
        console.log(valido ? 'Validación pasó' : 'Validación falló');
        return valido;
    }

    mostrarError(campo, mensaje) {
        const elemento = document.getElementById(campo);
        const error = document.getElementById(`${campo}Error`);
        
        elemento.classList.add('error-input');
        error.textContent = mensaje;
        error.classList.add('show');
    }

    resetearFormulario() {
        console.log('Reseteando formulario...');
        document.getElementById('estudianteForm').reset();
        this.estudianteActual = null;
        
        document.getElementById('formTitle').innerHTML = '<i class="fas fa-user-plus"></i> Nuevo Estudiante';
        document.getElementById('submitBtn').innerHTML = '<i class="fas fa-save"></i> Guardar';
        
        // Limpiar errores
        document.querySelectorAll('.error').forEach(el => {
            el.classList.remove('show');
        });
        document.querySelectorAll('.error-input').forEach(el => {
            el.classList.remove('error-input');
        });
    }

    actualizarContador(cantidad) {
        const counter = document.getElementById('counter');
        counter.textContent = `${cantidad} estudiante${cantidad !== 1 ? 's' : ''}`;
        console.log(`Contador actualizado: ${cantidad}`);
    }

    mostrarMensaje(texto, tipo) {
        console.log(`Mensaje [${tipo}]: ${texto}`);
        const mensaje = document.getElementById('message');
        mensaje.textContent = texto;
        mensaje.className = `message message-${tipo} show`;
        
        // Auto-ocultar después de 5 segundos
        setTimeout(() => {
            if (mensaje.textContent === texto) {
                mensaje.classList.remove('show');
            }
        }, 5000);
    }

    mostrarLoader(mostrar) {
        const loader = document.getElementById('loader');
        if (mostrar) {
            loader.classList.add('show');
            console.log('Mostrando loader...');
        } else {
            loader.classList.remove('show');
            console.log('Ocultando loader...');
        }
    }
}

// Inicializar cuando cargue la página
document.addEventListener('DOMContentLoaded', () => {
    console.log('Inicializando aplicación...');
    window.app = new GestorEstudiantes();
    
    // Verificar conexión con el backend
    fetch('http://localhost:3000/health')
        .then(response => response.json())
        .then(data => {
            console.log('Backend conectado:', data);
            if (data.database === 'conectado') {
                app.mostrarMensaje('Sistema conectado correctamente', 'success');
            } else {
                app.mostrarMensaje('Base de datos desconectada', 'error');
            }
        })
        .catch(error => {
            console.error('No se pudo conectar al backend:', error);
            app.mostrarMensaje('Error de conexión con el servidor', 'error');
        });
});