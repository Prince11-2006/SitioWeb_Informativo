// panel.js
// Controla el panel del usuario autenticado:
// 1. Protege el acceso mediante sessionStorage.
// 2. Carga y actualiza datos personales.
// 3. Permite cambiar avatar y contraseña.
// 4. Lista los reportes enviados por el usuario actual.
document.addEventListener('DOMContentLoaded', () => {
    // Menú móvil de la navbar principal
    const mobileBtn = document.getElementById('mobile-menu');
    const navMenu = document.querySelector('.nav-menu');

    if(mobileBtn && navMenu) {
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

    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if(navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                const icon = mobileBtn && mobileBtn.querySelector('i');
                if(icon) {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        });
    });

    const userData = JSON.parse(sessionStorage.getItem('ecovida_user'));
    if(!userData) {
        window.location.href = 'sesion.html';
        return;
    }
    let users = JSON.parse(localStorage.getItem('ecovida_users')) || [];
    let currentUser = users.find(u => u.id === userData.id);
    if(!currentUser) return;

    // Mostrar datos en el panel
    document.getElementById('userName').innerText = currentUser.name;
    document.getElementById('userEmail').innerText = currentUser.email;
    document.getElementById('profileName').value = currentUser.name;
    document.getElementById('profileEmail').value = currentUser.email;
    const profileNewPwd = document.getElementById('profileNewPassword');
    const profileConfirmPwd = document.getElementById('profileConfirmPassword');
    const sidebarAvatar = document.getElementById('avatarPreview');

    // Pinta el avatar grande y el del lateral usando la misma imagen cargada por el usuario.
    const renderUserAvatars = (avatarData) => {
        if(!avatarData) return;
        document.getElementById('largeAvatar').innerHTML = `<img src="${avatarData}" style="width:100px;height:100px;border-radius:50%;object-fit:cover;">`;
        if(sidebarAvatar) {
            sidebarAvatar.innerHTML = `<img src="${avatarData}" style="width:92px;height:92px;border-radius:50%;object-fit:cover;">`;
        }
    };

    if(currentUser.avatar) {
        renderUserAvatars(currentUser.avatar);
    }

    // Navegación interna del panel entre perfil y reportes personales.
    const tabs = document.querySelectorAll('.panel-tab');
    const contents = document.querySelectorAll('.tab-content');
    tabs.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            tabs.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            contents.forEach(c => c.classList.remove('active'));
            document.getElementById(tabId).classList.add('active');
            if(tabId === 'myreports') loadMyReports();
        });
    });

    // Convierte la foto de perfil a base64 para mantenerla en localStorage.
    const avatarInput = document.getElementById('avatarInput');
    avatarInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if(file) {
            const reader = new FileReader();
            reader.onload = function(ev) {
                const imgData = ev.target.result;
                currentUser.avatar = imgData;
                updateUserInStorage(currentUser);
                renderUserAvatars(imgData);
                alert('Foto de perfil actualizada');
            };
            reader.readAsDataURL(file);
        }
    });

    // Guarda cambios generales del perfil: nombre, correo y contraseña opcional.
    const saveProfileBtn = document.getElementById('saveProfileBtn');
    const profileMsg = document.getElementById('profileMessage');
    const nameInput = document.getElementById('profileName');
    const emailInput = document.getElementById('profileEmail');
    const passwordMsg = document.getElementById('passwordMessage');

    if(saveProfileBtn && profileMsg && nameInput && emailInput) {
        saveProfileBtn.addEventListener('click', () => {
            const newName = nameInput.value.trim();
            const newEmail = emailInput.value.trim().toLowerCase();
            const newPwd = profileNewPwd ? profileNewPwd.value.trim() : '';
            const confirmPwd = profileConfirmPwd ? profileConfirmPwd.value.trim() : '';
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if(!newName || !newEmail) {
                profileMsg.innerHTML = '<span style="color:#c62828;">Completa nombre y correo</span>';
                return;
            }

            if(!emailRegex.test(newEmail)) {
                profileMsg.innerHTML = '<span style="color:#c62828;">Ingresa un correo válido</span>';
                return;
            }

            const emailUsed = users.some(u => u.email.toLowerCase() === newEmail && u.id !== currentUser.id);
            if(emailUsed) {
                profileMsg.innerHTML = '<span style="color:#c62828;">Ese correo ya está registrado</span>';
                return;
            }

            if(newPwd || confirmPwd) {
                if(newPwd.length < 6) {
                    profileMsg.innerHTML = '<span style="color:#c62828;">La contraseña debe tener al menos 6 caracteres</span>';
                    return;
                }
                if(newPwd !== confirmPwd) {
                    profileMsg.innerHTML = '<span style="color:#c62828;">Las contraseñas no coinciden</span>';
                    return;
                }
                currentUser.password = newPwd;
                if(profileNewPwd) profileNewPwd.value = '';
                if(profileConfirmPwd) profileConfirmPwd.value = '';
                if(passwordMsg) passwordMsg.innerHTML = '<span style="color:#2e7d32;">✅ Contraseña actualizada con éxito</span>';
            }

            currentUser.name = newName;
            currentUser.email = newEmail;
            updateUserInStorage(currentUser);

            document.getElementById('userName').innerText = newName;
            document.getElementById('userEmail').innerText = newEmail;

            profileMsg.innerHTML = '<span style="color:#2e7d32;">✅ Cambios guardados correctamente</span>';
        });
    }

    const toggleButtons = document.querySelectorAll('.password-toggle');

    toggleButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetId = button.dataset.target;
            const input = document.getElementById(targetId);
            const icon = button.querySelector('i');
            if(!input || !icon) return;

            const isPassword = input.type === 'password';
            input.type = isPassword ? 'text' : 'password';
            icon.classList.toggle('fa-eye');
            icon.classList.toggle('fa-eye-slash');
        });
    });

    const changePwdBtn = document.getElementById('changePasswordBtn');
    if(changePwdBtn && profileNewPwd && profileConfirmPwd && passwordMsg) {
        changePwdBtn.addEventListener('click', () => {
            const newPwd = profileNewPwd.value.trim();
            const confirm = profileConfirmPwd.value.trim();
            if(!newPwd) { passwordMsg.innerHTML = '<span style="color:#c62828;">Ingrese una contraseña</span>'; return; }
            if(newPwd.length < 6) { passwordMsg.innerHTML = '<span style="color:#c62828;">La contraseña debe tener al menos 6 caracteres</span>'; return; }
            if(newPwd !== confirm) { passwordMsg.innerHTML = '<span style="color:#c62828;">Las contraseñas no coinciden</span>'; return; }
            currentUser.password = newPwd;
            updateUserInStorage(currentUser);
            passwordMsg.innerHTML = '<span style="color:#2e7d32;">✅ Contraseña actualizada con éxito</span>';
            profileNewPwd.value = '';
            profileConfirmPwd.value = '';
        });
    }

    // Finaliza la sesión actual y devuelve al formulario de acceso.
    document.getElementById('logoutBtn').addEventListener('click', () => {
        sessionStorage.removeItem('ecovida_user');
        window.location.href = 'sesion.html';
    });

    // Recupera y pinta únicamente los reportes pertenecientes al usuario autenticado.
    function loadMyReports() {
        const allReports = JSON.parse(localStorage.getItem('ecovida_reports')) || [];
        const myReports = allReports.filter(r => r.userId === currentUser.id);
        const container = document.getElementById('userReportsList');
        if(myReports.length === 0) {
            container.innerHTML = '<p>No has enviado ningún reporte aún. Ve a la página <a href="reportar.html">Reportar</a>.</p>';
            return;
        }

        // Convierte la fecha ISO a un formato legible para el usuario.
        const formatDate = (isoDate) => {
            const date = new Date(isoDate);
            if (Number.isNaN(date.getTime())) return '';
            return date.toLocaleDateString('es-CO');
        };

        container.innerHTML = myReports.map(r => `
            <div class="report-card">
                <div class="report-headline">Lugar: ${r.ubicacion || r.barrio || 'Ubicación no indicada'}</div>
                <div class="report-description"><strong>Descripción del punto crítico:</strong> ${r.descripcion || 'Sin descripción'}</div>
                ${r.foto ? `<div class="report-image-frame"><img class="report-image" src="${r.foto}" alt="Foto del reporte"></div>` : ''}
                <div class="report-meta">Enviado: ${formatDate(r.fecha)}</div>
            </div>
        `).join('');
    }

    // Sincroniza los cambios del usuario tanto en localStorage como en sessionStorage.
    function updateUserInStorage(updatedUser) {
        let usersList = JSON.parse(localStorage.getItem('ecovida_users')) || [];
        const index = usersList.findIndex(u => u.id === updatedUser.id);
        if(index !== -1) usersList[index] = updatedUser;
        localStorage.setItem('ecovida_users', JSON.stringify(usersList));
        sessionStorage.setItem('ecovida_user', JSON.stringify({ id: updatedUser.id, name: updatedUser.name, email: updatedUser.email, avatar: updatedUser.avatar }));
    }
});