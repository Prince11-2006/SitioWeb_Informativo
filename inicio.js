// inicio.js
// Controla las interacciones visuales de la página de inicio:
// 1. Apertura y cierre del menú móvil.
// 2. Cambio visual de la navbar cuando el usuario hace scroll.
// 3. Pequeños efectos de transición en los botones principales.
document.addEventListener('DOMContentLoaded', () => {
    // Mobile menu toggle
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

    // Cerrar menú al hacer click en link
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

    // Efecto scroll navbar:
    // hace que la barra superior se vea más sólida cuando la página baja.
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        const currentScroll = window.pageYOffset;
        if (currentScroll > 80) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 8px 28px rgba(0,0,0,0.12)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.85)';
            navbar.style.boxShadow = '0 12px 35px rgba(0,0,0,0.08)';
        }
        lastScroll = currentScroll;
    });
    
    // Ajuste visual para que los botones tengan una transición más suave al pasar el mouse.
    const btns = document.querySelectorAll('.btn, .btn-mission, .btn-login');
    btns.forEach(btn => {
        btn.addEventListener('mouseenter', (e) => {
            e.currentTarget.style.transition = 'all 0.2s cubic-bezier(0.2, 0.9, 0.4, 1.1)';
        });
    });
    
    // Pequeño log en consola amigable
    console.log('🌿 EcoVida | Activando conciencia ambiental en Quibdó');
});