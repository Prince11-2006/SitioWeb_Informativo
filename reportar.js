// reportar.js
// Gestiona el formulario de reportes ciudadanos:
// 1. Menú móvil y navbar.
// 2. Vista previa del nombre del archivo seleccionado.
// 3. Validación del formulario.
// 4. Guardado del reporte en localStorage.
// 5. Apertura del cliente de correo con la información reportada.
document.addEventListener('DOMContentLoaded', () => {
    // ---------- MENÚ MÓVIL ----------
    const mobileBtn = document.getElementById('mobile-menu');
    const navMenu = document.querySelector('.nav-menu');
    
    if(mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = mobileBtn.querySelector('i');
            if(icon.classList.contains('fa-bars')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    // Cerrar menú al hacer clic en enlace
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if(navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                const icon = mobileBtn.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    });

    // Efecto scroll navbar
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 80) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 8px 28px rgba(0,0,0,0.12)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.85)';
            navbar.style.boxShadow = '0 12px 35px rgba(0,0,0,0.08)';
        }
    });

    // ---------- MOSTRAR NOMBRE DEL ARCHIVO ----------
    const fileInput = document.getElementById('foto');
    const fileNameSpan = document.querySelector('.file-name');
    if(fileInput && fileNameSpan) {
        fileInput.addEventListener('change', function() {
            if(this.files.length > 0) {
                fileNameSpan.textContent = this.files[0].name;
                console.log('✅ Archivo seleccionado:', this.files[0].name);
            } else {
                fileNameSpan.textContent = 'Ningún archivo seleccionado';
            }
        });
    } else {
        console.warn('⚠️ No se encontró el input de foto o el span .file-name');
    }

    // Bloque principal del formulario: centraliza validaciones y envío.
    const form = document.getElementById('reportForm');
    const messageDiv = document.getElementById('formMessage');

    if(!form) {
        console.error('❌ No se encontró el formulario con id "reportForm"');
        return;
    }

    // Bandera de control para evitar doble clic o envíos repetidos.
    let isSubmitting = false;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        console.log('📝 Formulario enviado, procesando...');

        // Prevenir envíos simultáneos
        if(isSubmitting) {
            console.log('⚠️ Ya se está procesando un envío. Espera.');
            return;
        }
        isSubmitting = true;

        // Obtener elementos del formulario (validar que existan)
        const nombreInput = document.getElementById('nombre');
        const ubicacionInput = document.getElementById('ubicacion');
        const descripcionInput = document.getElementById('descripcion');
        const fotoInput = document.getElementById('foto');

        if(!nombreInput || !ubicacionInput || !descripcionInput || !fotoInput) {
            messageDiv.innerHTML = '<span style="color:#c62828;">❌ Error interno: faltan campos en el formulario.</span>';
            console.error('❌ Campos faltantes:', { nombre: !!nombreInput, ubicacion: !!ubicacionInput, descripcion: !!descripcionInput, foto: !!fotoInput });
            isSubmitting = false;
            return;
        }

        const nombre = nombreInput.value.trim();
        const ubicacion = ubicacionInput.value.trim();
        const descripcion = descripcionInput.value.trim();
        const fotoFile = fotoInput.files[0];

        // Validaciones
        if(!nombre || !ubicacion || !descripcion) {
            messageDiv.innerHTML = '<span style="color:#c62828;">⚠️ Por favor completa todos los campos obligatorios.</span>';
            isSubmitting = false;
            return;
        }

        // Verificar sesión
        const user = JSON.parse(sessionStorage.getItem('ecovida_user'));
        if(!user) {
            messageDiv.innerHTML = '<span style="color:#c62828;">🔒 Debes iniciar sesión para reportar. Redirigiendo...</span>';
            setTimeout(() => {
                window.location.href = 'sesion.html';
            }, 2000);
            isSubmitting = false;
            return;
        }

        // Guarda el reporte localmente y después arma el correo para notificación externa.
        const guardarYEnviarCorreo = (fotoBase64) => {
            try {
                // 1. Guardar en localStorage
                let reports = JSON.parse(localStorage.getItem('ecovida_reports')) || [];
                const newReport = {
                    id: Date.now(),
                    userId: user.id,
                    nombre: nombre,
                    ubicacion: ubicacion,
                    descripcion: descripcion,
                    foto: fotoBase64,
                    fecha: new Date().toISOString(),
                    estrellas: 0,
                    votos: []
                };
                reports.push(newReport);
                localStorage.setItem('ecovida_reports', JSON.stringify(reports));
                console.log('✅ Reporte guardado en localStorage', newReport);

                // 2. Enviar correo (abrir cliente)
                const subject = encodeURIComponent('Reporte de punto crítico - EcoVida');
                const body = encodeURIComponent(
                    `Nombre: ${nombre}\nUbicación: ${ubicacion}\nDescripción: ${descripcion}\n\n--\nReporte enviado desde la plataforma EcoVida.`
                );
                const emails = ['contactenos@quibdo-choco.gov.co', 'contacto@quibdo-choco-gov.com'];
                const mailtoLink = `mailto:${emails.join(',')}?subject=${subject}&body=${body}`;
                window.location.href = mailtoLink; // Abre el cliente de correo

                // 3. Mostrar mensaje de éxito
                messageDiv.innerHTML = '<span style="color:#2e7d32;">✅ ¡Reporte enviado con éxito! Se ha abierto tu cliente de correo para confirmar. Gracias por contribuir.</span>';
                form.reset();
                if(fileNameSpan) fileNameSpan.textContent = 'Ningún archivo seleccionado';

                // 4. Limpiar mensaje después de 8 segundos
                setTimeout(() => {
                    messageDiv.innerHTML = '';
                }, 8000);
            } catch (error) {
                console.error('❌ Error al guardar reporte:', error);
                messageDiv.innerHTML = '<span style="color:#c62828;">❌ Ocurrió un error al guardar el reporte. Intenta de nuevo.</span>';
            } finally {
                isSubmitting = false;
            }
        };

        // Convierte la imagen a base64 para poder almacenarla en localStorage.
        if(fotoFile) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                guardarYEnviarCorreo(ev.target.result);
            };
            reader.onerror = () => {
                console.error('❌ Error al leer la foto');
                guardarYEnviarCorreo(''); // enviar sin foto
            };
            reader.readAsDataURL(fotoFile);
        } else {
            guardarYEnviarCorreo('');
        }
    });
});