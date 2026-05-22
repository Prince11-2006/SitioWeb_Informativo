// educacion.js
// Administra la página de educación ambiental:
// 1. Menú móvil y navbar.
// 2. Sistema de filtros por categoría.
// 3. Inyección de una animación simple para las tarjetas.
document.addEventListener('DOMContentLoaded', () => {
    // --- MENÚ MÓVIL ---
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

    // --- EFECTO SCROLL EN NAVBAR ---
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

    // Lógica de filtros:
    // distingue entre tarjetas normales y tarjetas tipo consejo.
    const filterButtons = document.querySelectorAll('.filter-btn');
    const normalCards = document.querySelectorAll('.edu-card:not(.consejo-card)');  // las 3 originales
    const consejoCards = document.querySelectorAll('.consejo-card');               // las 6 de consejos

    // Estado inicial: se muestran las tarjetas educativas base y se ocultan los consejos.
    normalCards.forEach(card => card.style.display = 'block');
    consejoCards.forEach(card => card.style.display = 'none');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Actualiza el botón seleccionado para que el usuario vea el filtro activo.
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filterValue = btn.getAttribute('data-filter');
            
            if (filterValue === 'all') {
                // Mostrar solo las normales, ocultar consejos
                normalCards.forEach(card => card.style.display = 'block');
                consejoCards.forEach(card => card.style.display = 'none');
            }
            else if (filterValue === 'tips') {
                // Mostrar solo las tarjetas de consejos, ocultar normales
                normalCards.forEach(card => card.style.display = 'none');
                consejoCards.forEach(card => card.style.display = 'block');
            }
            else {
                // Filtrar las normales por su categoría (reciclaje, ambiente, salud)
                normalCards.forEach(card => {
                    const cardCategory = card.getAttribute('data-category');
                    if (cardCategory === filterValue) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                });
                // Ocultar las de consejos
                consejoCards.forEach(card => card.style.display = 'none');
            }
        });
    });

    // Inserta una animación ligera por JS para no depender de una regla fija en CSS.
    const styleSheet = document.createElement("style");
    styleSheet.textContent = `
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        .edu-card {
            animation: fadeInUp 0.5s ease-out;
        }
    `;
    document.head.appendChild(styleSheet);
});