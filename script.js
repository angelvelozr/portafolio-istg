document.addEventListener('DOMContentLoaded', () => {
    const nav = document.getElementById('nav');
    const menuBtn = document.getElementById('menuBtn');
    const navLinks = document.querySelector('.nav-links');
    const contactForm = document.getElementById('contactForm');
    const animatedElements = document.querySelectorAll('[data-animate]');

    // Mobile Menu Toggle
    menuBtn?.addEventListener('click', () => {
        menuBtn.classList.toggle('active');
        navLinks?.classList.toggle('active');
    });

    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            menuBtn?.classList.remove('active');
            navLinks?.classList.remove('active');
        });
    });

    // Scroll Animation Observer
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('is-visible');
                }, delay * 1000);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(el => {
        observer.observe(el);
    });

    // Nav scroll state
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            nav?.classList.add('scrolled');
        } else {
            nav?.classList.remove('scrolled');
        }

        // Active nav link based on scroll position
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = currentScroll + 200;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                document.querySelectorAll(`.nav-links a[href="#${sectionId}"]`).forEach(link => {
                    link.style.color = 'var(--color-text)';
                });
            } else {
                document.querySelectorAll(`.nav-links a[href="#${sectionId}"]`).forEach(link => {
                    link.style.color = '';
                });
            }
        });

        lastScroll = currentScroll;
    });

    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Contact form submission
    contactForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;

        setTimeout(() => {
            submitBtn.textContent = '✓ Mensaje enviado';
            submitBtn.style.background = '#4ecdc4';
            
            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.style.background = '';
                submitBtn.disabled = false;
                contactForm.reset();
            }, 2000);
        }, 1500);
    });

    // Project cards hover effect
    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-8px)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
        });
    });

    // Parallax effect for floating shapes
    const shapes = document.querySelectorAll('.shape');
    let ticking = false;

    window.addEventListener('mousemove', (e) => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const moveX = (e.clientX - window.innerWidth / 2) * 0.02;
                const moveY = (e.clientY - window.innerHeight / 2) * 0.02;

                shapes.forEach((shape, index) => {
                    const speed = (index + 1) * 0.5;
                    shape.style.transform = `translate(${moveX * speed}px, ${moveY * speed}px)`;
                });

                ticking = false;
            });

            ticking = true;
        }
    });

    // Cart / Services
    const SERVICIOS = [
        { id: 'landing', nombre: 'Landing Page', precio: 400 },
        { id: 'corporativa', nombre: 'Web Corporativa', precio: 1200 },
        { id: 'ecommerce', nombre: 'E-commerce', precio: 2500 },
        { id: 'appweb', nombre: 'App Web a Medida', precio: 3500 }
    ];

    const CART_KEY = 'portafolio_carrito';
    const cartBtn = document.getElementById('cartBtn');
    const cartBadge = document.getElementById('cartBadge');
    const cartPanel = document.getElementById('cartPanel');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartClose = document.getElementById('cartClose');
    const cartItems = document.getElementById('cartItems');
    const cartEmpty = document.getElementById('cartEmpty');
    const cartTotalEl = document.getElementById('cartTotal');
    const cartCheckout = document.getElementById('cartCheckout');
    const addToCartBtns = document.querySelectorAll('.add-to-cart');

    const formatoPrecio = (n) => '$' + n.toLocaleString('es');

    const cargarCarrito = () => {
        try {
            const data = JSON.parse(localStorage.getItem(CART_KEY));
            return Array.isArray(data) ? data : [];
        } catch (e) {
            return [];
        }
    };

    const guardarCarrito = (items) => {
        localStorage.setItem(CART_KEY, JSON.stringify(items));
    };

    let carrito = cargarCarrito();

    const calcularTotal = () => {
        return carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
    };

    const totalCantidad = () => {
        return carrito.reduce((sum, item) => sum + item.cantidad, 0);
    };

    const agregarAlCarrito = (id) => {
        const servicio = SERVICIOS.find(s => s.id === id);
        if (!servicio) return;

        const existente = carrito.find(item => item.id === id);
        if (existente) {
            existente.cantidad += 1;
        } else {
            carrito.push({ id: servicio.id, nombre: servicio.nombre, precio: servicio.precio, cantidad: 1 });
        }

        guardarCarrito(carrito);
        actualizarBadge();
        actualizarBotones();
        if (cartPanel.classList.contains('open')) renderCarrito();
    };

    const eliminarDelCarrito = (id) => {
        carrito = carrito.filter(item => item.id !== id);
        guardarCarrito(carrito);
        actualizarBadge();
        actualizarBotones();
        renderCarrito();
    };

    const actualizarCantidad = (id, delta) => {
        const item = carrito.find(i => i.id === id);
        if (!item) return;

        item.cantidad += delta;
        if (item.cantidad <= 0) {
            carrito = carrito.filter(i => i.id !== id);
        }

        guardarCarrito(carrito);
        actualizarBadge();
        actualizarBotones();
        renderCarrito();
    };

    const actualizarBadge = () => {
        const total = totalCantidad();
        if (total > 0) {
            cartBadge.textContent = total;
            cartBadge.hidden = false;
            cartBtn.classList.add('has-items');
        } else {
            cartBadge.hidden = true;
            cartBtn.classList.remove('has-items');
        }
    };

    const actualizarBotones = () => {
        addToCartBtns.forEach(btn => {
            const enCarrito = carrito.find(item => item.id === btn.dataset.service);
            if (enCarrito) {
                btn.classList.add('in-cart');
                btn.textContent = `En carrito (${enCarrito.cantidad})`;
            } else {
                btn.classList.remove('in-cart');
                btn.textContent = 'Agregar al carrito';
            }
        });
    };

    const renderCarrito = () => {
        cartItems.innerHTML = '';

        if (carrito.length === 0) {
            cartEmpty.style.display = 'flex';
            cartItems.style.display = 'none';
        } else {
            cartEmpty.style.display = 'none';
            cartItems.style.display = 'flex';

            carrito.forEach(item => {
                const el = document.createElement('div');
                el.className = 'cart-item';
                el.innerHTML = `
                    <div class="cart-item-info">
                        <p class="cart-item-name">${item.nombre}</p>
                        <span class="cart-item-price">${formatoPrecio(item.precio)}</span>
                    </div>
                    <div class="cart-item-controls">
                        <div class="cart-qty">
                            <button type="button" class="cart-qty-btn" data-action="dec" aria-label="Disminuir">−</button>
                            <span class="cart-qty-value">${item.cantidad}</span>
                            <button type="button" class="cart-qty-btn" data-action="inc" aria-label="Aumentar">+</button>
                        </div>
                        <button type="button" class="cart-remove" data-action="remove">Eliminar</button>
                    </div>
                `;

                el.querySelector('[data-action="inc"]').addEventListener('click', () => actualizarCantidad(item.id, 1));
                el.querySelector('[data-action="dec"]').addEventListener('click', () => actualizarCantidad(item.id, -1));
                el.querySelector('[data-action="remove"]').addEventListener('click', () => eliminarDelCarrito(item.id));

                cartItems.appendChild(el);
            });
        }

        cartTotalEl.textContent = formatoPrecio(calcularTotal());
        cartCheckout.disabled = carrito.length === 0;
    };

    const abrirCarrito = () => {
        renderCarrito();
        cartPanel.classList.add('open');
        cartOverlay.classList.add('open');
        cartPanel.setAttribute('aria-hidden', 'false');
    };

    const cerrarCarrito = () => {
        cartPanel.classList.remove('open');
        cartOverlay.classList.remove('open');
        cartPanel.setAttribute('aria-hidden', 'true');
    };

    cartBtn?.addEventListener('click', () => {
        if (cartPanel.classList.contains('open')) {
            cerrarCarrito();
        } else {
            abrirCarrito();
        }
    });

    cartClose?.addEventListener('click', cerrarCarrito);
    cartOverlay?.addEventListener('click', cerrarCarrito);

    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', () => agregarAlCarrito(btn.dataset.service));
    });

    cartCheckout?.addEventListener('click', () => {
        if (carrito.length === 0) return;

        const originalText = cartCheckout.textContent;
        cartCheckout.textContent = 'Enviando...';
        cartCheckout.disabled = true;

        setTimeout(() => {
            cartCheckout.textContent = '✓ Pedido enviado';
            cartCheckout.style.background = '#4ecdc4';

            setTimeout(() => {
                carrito = [];
                guardarCarrito(carrito);
                actualizarBadge();
                actualizarBotones();
                renderCarrito();
                cartCheckout.textContent = originalText;
                cartCheckout.style.background = '';
                cerrarCarrito();
            }, 2000);
        }, 1500);
    });

    actualizarBadge();
    actualizarBotones();

    // Add loaded class to body for initial animations
    document.body.classList.add('loaded');
});
