// problema.js
// Agrupa la interacción de la página "Problema":
// 1. Comportamiento del menú móvil y navbar.
// 2. Animación de entrada de las tarjetas informativas.
// 3. Lógica completa de la galería de evidencias.
// 4. Rotación automática de la franja deslizante.
document.addEventListener('DOMContentLoaded', () => {
    // Mobile menu toggle (igual que en inicio)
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

    // Cerrar menú al hacer click en enlace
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

    // Efecto scroll en navbar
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

    // Animación de aparición para que las tarjetas entren de forma progresiva.
    const cards = document.querySelectorAll('.stat-card-glass');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });

    // Galería de evidencias:
    // permite cambiar miniaturas, abrir modal, navegar entre imágenes
    // y activar reproducción automática tanto en vista principal como ampliada.
    const galleryThumbs = Array.from(document.querySelectorAll('.gallery-thumb'));
    const mainImage = document.getElementById('gallery-main-image');
    const mainButton = document.getElementById('gallery-main');
    const modal = document.getElementById('gallery-modal');
    const modalImage = document.getElementById('gallery-modal-image');
    const modalCaption = document.getElementById('gallery-caption');
    const closeModalBtn = document.getElementById('gallery-close');
    const prevBtn = document.getElementById('gallery-prev');
    const nextBtn = document.getElementById('gallery-next');

    if (galleryThumbs.length && mainImage && modal && modalImage && modalCaption) {
        const galleryItems = galleryThumbs.map((thumb) => ({
            src: thumb.dataset.src,
            title: thumb.dataset.title || 'Evidencia'
        }));

        let currentIndex = 0;
        let mainAutoTimer = null;
        let modalAutoTimer = null;

        // Marca visualmente la miniatura actualmente seleccionada.
        const setActiveThumb = () => {
            galleryThumbs.forEach((thumb, idx) => {
                thumb.classList.toggle('active', idx === currentIndex);
            });
        };

        // Actualiza la imagen principal visible fuera del modal.
        const renderMain = () => {
            const current = galleryItems[currentIndex];
            mainImage.src = current.src;
            mainImage.alt = current.title;
            setActiveThumb();
        };

        // Sincroniza el contenido del modal con la imagen actual.
        const renderModal = () => {
            const current = galleryItems[currentIndex];
            modalImage.src = current.src;
            modalImage.alt = current.title;
            modalCaption.textContent = current.title;
            renderMain();
        };

        // Avanza una posición dentro de la galería circular.
        const nextImage = () => {
            currentIndex = (currentIndex + 1) % galleryItems.length;
            renderMain();
        };

        // Inicia la rotación automática de la imagen principal.
        const startMainAuto = () => {
            if (mainAutoTimer) {
                clearInterval(mainAutoTimer);
            }
            mainAutoTimer = setInterval(nextImage, 2800);
        };

        // Detiene la rotación automática de la vista principal.
        const stopMainAuto = () => {
            if (mainAutoTimer) {
                clearInterval(mainAutoTimer);
                mainAutoTimer = null;
            }
        };

        // Inicia la rotación automática cuando el modal está abierto.
        const startModalAuto = () => {
            if (modalAutoTimer) {
                clearInterval(modalAutoTimer);
            }
            modalAutoTimer = setInterval(() => {
                currentIndex = (currentIndex + 1) % galleryItems.length;
                renderModal();
            }, 3200);
        };

        // Detiene la rotación automática del modal.
        const stopModalAuto = () => {
            if (modalAutoTimer) {
                clearInterval(modalAutoTimer);
                modalAutoTimer = null;
            }
        };

        // Abre el modal y ubica la galería en la imagen seleccionada.
        const openModal = (index) => {
            currentIndex = index;
            renderModal();
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
            stopMainAuto();
            startModalAuto();
        };

        // Cierra el modal y devuelve el control a la galería principal.
        const closeModal = () => {
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
            stopModalAuto();
            startMainAuto();
        };

        galleryThumbs.forEach((thumb, index) => {
            thumb.addEventListener('click', () => {
                openModal(index);
            });
        });

        if (mainButton) {
            mainButton.addEventListener('click', () => {
                openModal(currentIndex);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                currentIndex = (currentIndex + 1) % galleryItems.length;
                renderModal();
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
                renderModal();
            });
        }

        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', closeModal);
        }

        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeModal();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (!modal.classList.contains('active')) {
                return;
            }
            if (event.key === 'Escape') {
                closeModal();
            }
            if (event.key === 'ArrowRight') {
                currentIndex = (currentIndex + 1) % galleryItems.length;
                renderModal();
            }
            if (event.key === 'ArrowLeft') {
                currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
                renderModal();
            }
        });

        renderMain();
        startMainAuto();
    }

    // Rotación automática en la franja visual que separa secciones.
    const dividerSlider = document.getElementById('divider-slider');
    if (dividerSlider) {
        const dividerSlides = Array.from(dividerSlider.querySelectorAll('.divider-slide'));
        let dividerIndex = 0;

        if (dividerSlides.length > 1) {
            dividerSlides.forEach((slide, index) => {
                slide.classList.remove('active', 'exit-left');
                if (index === 0) {
                    slide.classList.add('active');
                }
            });

            setInterval(() => {
                const currentSlide = dividerSlides[dividerIndex];
                const nextIndex = (dividerIndex + 1) % dividerSlides.length;
                const nextSlide = dividerSlides[nextIndex];

                currentSlide.classList.remove('active');
                currentSlide.classList.add('exit-left');

                nextSlide.classList.remove('exit-left');
                nextSlide.classList.add('active');

                setTimeout(() => {
                    currentSlide.classList.remove('exit-left');
                }, 780);

                dividerIndex = nextIndex;
            }, 2800);
        }
    }
});