// sesion.js
// Maneja la autenticación básica del sitio usando almacenamiento del navegador:
// 1. Cambio entre pestañas de login y registro.
// 2. Mostrar u ocultar contraseña.
// 3. Registro de usuarios en localStorage.
// 4. Inicio de sesión y creación de sesión en sessionStorage.
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ DOM cargado');

    // Elementos de pestañas
    const tabBtns = document.querySelectorAll('.tab-btn');
    const forms = document.querySelectorAll('.auth-form');
    
    if (tabBtns.length === 0) console.warn('No se encontraron botones .tab-btn');
    if (forms.length === 0) console.warn('No se encontraron formularios .auth-form');

    // Permite alternar visualmente entre formulario de acceso y formulario de registro.
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            forms.forEach(form => form.classList.remove('active'));
            if (tab === 'login') {
                document.getElementById('loginForm').classList.add('active');
            } else {
                document.getElementById('registerForm').classList.add('active');
            }
        });
    });

    // Cambia el tipo del input para mostrar u ocultar la contraseña ingresada.
    const toggleIcons = document.querySelectorAll('.toggle-password');
    toggleIcons.forEach(icon => {
        icon.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const input = document.getElementById(targetId);
            if (input.type === 'password') {
                input.type = 'text';
                this.classList.remove('fa-eye-slash');
                this.classList.add('fa-eye');
            } else {
                input.type = 'password';
                this.classList.remove('fa-eye');
                this.classList.add('fa-eye-slash');
            }
        });
    });

    // Registro de nuevos usuarios.
    const registerForm = document.getElementById('registerForm');
    const regMessage = document.getElementById('registerMessage');

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            console.log('✅ Formulario de registro enviado');

            const name = document.getElementById('regName')?.value.trim() || '';
            const email = document.getElementById('regEmail')?.value.trim() || '';
            const password = document.getElementById('regPassword')?.value || '';
            const confirm = document.getElementById('regConfirm')?.value || '';

            // Validaciones
            if (!name || !email || !password || !confirm) {
                regMessage.innerHTML = '<span style="color:#c62828;">⚠️ Todos los campos son obligatorios.</span>';
                return;
            }
            if (password !== confirm) {
                regMessage.innerHTML = '<span style="color:#c62828;">⚠️ Las contraseñas no coinciden.</span>';
                return;
            }
            if (password.length < 4) {
                regMessage.innerHTML = '<span style="color:#c62828;">⚠️ La contraseña debe tener al menos 4 caracteres.</span>';
                return;
            }

            // Consulta la lista de usuarios ya guardados para evitar duplicados.
            let users = JSON.parse(localStorage.getItem('ecovida_users')) || [];
            if (users.find(u => u.email === email)) {
                regMessage.innerHTML = '<span style="color:#c62828;">⚠️ El correo ya está registrado.</span>';
                return;
            }

            // Crear nuevo usuario
            const newUser = {
                id: Date.now(),
                name: name,
                email: email,
                password: password,
                avatar: '',
                createdAt: new Date().toISOString()
            };
            users.push(newUser);
            localStorage.setItem('ecovida_users', JSON.stringify(users));
            console.log('Usuario registrado:', newUser);

            regMessage.innerHTML = '<span style="color:#2e7d32;">✅ ¡Registro exitoso! Ahora inicia sesión.</span>';
            registerForm.reset();

            // Cambiar a la pestaña de login automáticamente
            if (tabBtns.length > 0) {
                tabBtns[0].click(); // primer botón = Iniciar sesión
            }
        });
    } else {
        console.error('No se encontró el formulario con id "registerForm"');
    }

    // Validación de credenciales e inicio de sesión.
    const loginForm = document.getElementById('loginForm');
    const loginMessage = document.getElementById('loginMessage');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            console.log('✅ Formulario de login enviado');

            const email = document.getElementById('loginEmail')?.value.trim() || '';
            const password = document.getElementById('loginPassword')?.value || '';

            if (!email || !password) {
                loginMessage.innerHTML = '<span style="color:#c62828;">⚠️ Completa ambos campos.</span>';
                return;
            }

            const users = JSON.parse(localStorage.getItem('ecovida_users')) || [];
            const user = users.find(u => u.email === email && u.password === password);

            if (!user) {
                loginMessage.innerHTML = '<span style="color:#c62828;">⚠️ Correo o contraseña incorrectos.</span>';
                return;
            }

            // Guardar sesión en sessionStorage
            sessionStorage.setItem('ecovida_user', JSON.stringify({
                id: user.id,
                name: user.name,
                email: user.email,
                avatar: user.avatar
            }));

            // Redirigir al panel de usuario
            window.location.href = 'inicio.html';
        });
    } else {
        console.error('No se encontró el formulario con id "loginForm"');
    }
});