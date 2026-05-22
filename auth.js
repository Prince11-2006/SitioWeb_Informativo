// auth.js
// Adapta la navbar según exista o no un usuario autenticado:
// 1. Oculta el botón de login si hay sesión activa.
// 2. Construye el avatar del usuario en tiempo real.
// 3. Crea el menú desplegable con accesos rápidos.
// 4. Permite cerrar sesión desde cualquier página.
document.addEventListener('DOMContentLoaded', () => {
    // Obtener usuario logueado
    const user = JSON.parse(sessionStorage.getItem('ecovida_user'));

    // Referencias a elementos del navbar (deben existir en el HTML)
    const navButtons = document.querySelector('.nav-buttons'); // donde está el botón login
    const btnLogin = document.querySelector('.btn-login'); // botón original

    // Si no existe el contenedor, esperar (por si el DOM aún no carga)
    if (!navButtons) return;

    // Si hay usuario logueado
    if (user) {
        // Eliminar botón de login si existe
        if (btnLogin) btnLogin.style.display = 'none';

        // Crea el avatar pequeño que reemplaza el botón de inicio de sesión.
        const avatarContainer = document.createElement('div');
        avatarContainer.className = 'user-avatar-dropdown';
        avatarContainer.style.position = 'relative';
        avatarContainer.style.cursor = 'pointer';

        const avatar = document.createElement('div');
        avatar.className = 'avatar-circle';
        avatar.style.width = '40px';
        avatar.style.height = '40px';
        avatar.style.borderRadius = '50%';
        avatar.style.display = 'flex';
        avatar.style.alignItems = 'center';
        avatar.style.justifyContent = 'center';
        avatar.style.fontWeight = 'bold';
        avatar.style.fontSize = '1.2rem';
        avatar.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
        avatar.style.transition = '0.2s';
        avatar.style.cursor = 'pointer';
        avatar.style.overflow = 'hidden';

        // Si el usuario tiene foto, mostrarla en el avatar del banner.
        if (user.avatar) {
            avatar.style.backgroundImage = `url(${user.avatar})`;
            avatar.style.backgroundSize = 'cover';
            avatar.style.backgroundPosition = 'center';
            avatar.style.backgroundRepeat = 'no-repeat';
            avatar.textContent = '';
        } else {
            // Si no hay foto, mostrar inicial como fallback.
            const initial = user.name ? user.name.charAt(0).toUpperCase() : 'U';
            avatar.textContent = initial;
            avatar.style.backgroundColor = '#4CAF50';
            avatar.style.color = 'white';
        }

        avatarContainer.appendChild(avatar);

        // Crear menú desplegable (oculto inicialmente)
        const dropdownMenu = document.createElement('div');
        dropdownMenu.className = 'dropdown-menu';
        dropdownMenu.style.position = 'absolute';
        dropdownMenu.style.top = '50px';
        dropdownMenu.style.right = '0';
        dropdownMenu.style.backgroundColor = 'white';
        dropdownMenu.style.borderRadius = '20px';
        dropdownMenu.style.boxShadow = '0 8px 20px rgba(0,0,0,0.1)';
        dropdownMenu.style.minWidth = '180px';
        dropdownMenu.style.padding = '0.5rem 0';
        dropdownMenu.style.zIndex = '1000';
        dropdownMenu.style.display = 'none';
        dropdownMenu.style.flexDirection = 'column';
        dropdownMenu.style.border = '1px solid #e0e0e0';

        // Enlaces internos del menú desplegable del usuario.
        const perfilLink = document.createElement('a');
        perfilLink.href = 'panel.html';
        perfilLink.innerHTML = '<i class="fas fa-user-circle"></i> Mi perfil';
        perfilLink.style.padding = '10px 20px';
        perfilLink.style.textDecoration = 'none';
        perfilLink.style.color = '#1B4332';
        perfilLink.style.display = 'flex';
        perfilLink.style.alignItems = 'center';
        perfilLink.style.gap = '10px';
        perfilLink.style.transition = '0.2s';

        const reportesLink = document.createElement('a');
        reportesLink.href = 'problema.html#reportesComunidad';
        reportesLink.innerHTML = '<i class="fas fa-map-marked-alt"></i> Reportes ciudadanos';
        reportesLink.style.padding = '10px 20px';
        reportesLink.style.textDecoration = 'none';
        reportesLink.style.color = '#1B4332';
        reportesLink.style.display = 'flex';
        reportesLink.style.alignItems = 'center';
        reportesLink.style.gap = '10px';

        const logoutLink = document.createElement('a');
        logoutLink.href = '#';
        logoutLink.innerHTML = '<i class="fas fa-sign-out-alt"></i> Cerrar sesión';
        logoutLink.style.padding = '10px 20px';
        logoutLink.style.textDecoration = 'none';
        logoutLink.style.color = '#c62828';
        logoutLink.style.display = 'flex';
        logoutLink.style.alignItems = 'center';
        logoutLink.style.gap = '10px';

        // Hover effects
        [perfilLink, reportesLink, logoutLink].forEach(link => {
            link.addEventListener('mouseenter', () => {
                link.style.backgroundColor = '#F5F5F5';
            });
            link.addEventListener('mouseleave', () => {
                link.style.backgroundColor = 'transparent';
            });
        });

        dropdownMenu.appendChild(perfilLink);
        dropdownMenu.appendChild(reportesLink);
        dropdownMenu.appendChild(logoutLink);
        avatarContainer.appendChild(dropdownMenu);

        // Muestra u oculta el menú del usuario al hacer clic en el avatar.
        avatar.addEventListener('click', (e) => {
            e.stopPropagation();
            const isVisible = dropdownMenu.style.display === 'flex';
            dropdownMenu.style.display = isVisible ? 'none' : 'flex';
        });

        // Cerrar menú si se hace clic fuera
        document.addEventListener('click', (e) => {
            if (!avatarContainer.contains(e.target)) {
                dropdownMenu.style.display = 'none';
            }
        });

        // Acción de cerrar sesión
        logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            sessionStorage.removeItem('ecovida_user');
            window.location.reload(); // recarga la página y vuelve a mostrar el botón de login
        });

        // Reemplaza visualmente el bloque de botones por el avatar del usuario.
        if (navButtons) {
            navButtons.innerHTML = ''; // limpiar el contenido existente
            navButtons.appendChild(avatarContainer);
        }
    } else {
        // No hay sesión: aseguramos que el botón login sea visible
        if (btnLogin) btnLogin.style.display = 'inline-flex';
        // Si por alguna razón el navButtons tiene otro contenido, lo dejamos
    }
});