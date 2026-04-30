/**
 * ==========================================
 * Módulo Principal - JumpBot App
 * ==========================================
 * Cumplimiento de Guía Práctica:
 * - Uso de IIFE para aislamiento de Scope.
 * - Closures para mantener el estado de la animación.
 * - Funciones Flecha (Arrow functions) para binding léxico.
 * - Canvas API con requestAnimationFrame y Delta Time (dt).
 */

(() => {
    // === CLOSURE SCOPE ===
    // Las siguientes variables forman parte del closure. Mantienen el estado
    // de la animación y del DOM protegidos del Global Scope. No se reinician
    // en cada frame, permitiendo que la animación retenga los datos de las partículas.
    
    // Estado del Canvas y Animación
    const canvas = document.getElementById('networkCanvas');
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let lastTime = 0;
    let particles = [];
    
    // Constantes físicas para la animación
    const PARTICLE_COUNT = 50;
    const MAX_DISTANCE = 120;
    const SPEED_MULTIPLIER = 0.05;

    // Estado del DOM
    const bentoCards = document.querySelectorAll('.bento-card');

    /**
     * Inicializa las dimensiones del canvas y genera las partículas
     */
    const initCanvas = () => {
        const container = canvas.parentElement;
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;

        particles = [];
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * SPEED_MULTIPLIER,
                vy: (Math.random() - 0.5) * SPEED_MULTIPLIER,
                radius: Math.random() * 2 + 1
            });
        }
    };

    /**
     * Dibuja y actualiza las partículas utilizando Delta Time (dt)
     * @param {number} timestamp - Tiempo provisto por requestAnimationFrame
     */
    const animate = (timestamp) => {
        // Cálculo del dt para movimiento uniforme independiente de los FPS
        if (!lastTime) lastTime = timestamp;
        const dt = timestamp - lastTime;
        lastTime = timestamp;

        // Limpiar lienzo (Reflow/Repaint optimizado en Canvas)
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Actualizar y dibujar cada partícula
        particles.forEach(p => {
            // Movimiento basado en dt
            p.x += p.vx * dt;
            p.y += p.vy * dt;

            // Rebote en los bordes
            if (p.x <= 0 || p.x >= canvas.width) p.vx *= -1;
            if (p.y <= 0 || p.y >= canvas.height) p.vy *= -1;

            // Dibujar nodo
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#00d2ff';
            ctx.fill();
        });

        // Dibujar conexiones (Efecto red Blockchain)
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < MAX_DISTANCE) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    // Opacidad basada en la distancia
                    const opacity = 1 - (distance / MAX_DISTANCE);
                    ctx.strokeStyle = `rgba(0, 210, 255, ${opacity * 0.5})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }

        // Loop de renderizado optimizado
        animationFrameId = requestAnimationFrame(animate);
    };

    /**
     * Manipulación del DOM: Event Listeners y Toggle de Clases
     */
    const setupDOMEvents = () => {
        // Validación de Event Bubbling/Capturing usando delegación visual
        bentoCards.forEach(card => {
            // Uso de arrow functions conserva el binding léxico del closure
            card.addEventListener('mouseenter', () => {
                // Modificación dinámica mediante clases (Evitando inline styles para mejor performance)
                card.classList.add('card-active');
            });

            card.addEventListener('mouseleave', () => {
                card.classList.remove('card-active');
            });
        });

        // Resize handler para mantener el canvas responsivo
        window.addEventListener('resize', () => {
            // Cancelamos el frame actual para evitar fugas de memoria y artifacts visuales
            cancelAnimationFrame(animationFrameId);
            initCanvas();
            lastTime = 0; // Reiniciar timer
            animate(performance.now());
        });
    };

    // === INICIALIZACIÓN ===
    const initApp = () => {
        initCanvas();
        setupDOMEvents();
        // Iniciar el render pipeline
        animationFrameId = requestAnimationFrame(animate);
    };

    // Ejecución segura una vez que el DOM está listo
    document.addEventListener('DOMContentLoaded', initApp);

})(); // Fin de IIFE