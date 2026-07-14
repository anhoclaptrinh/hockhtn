/**
 * Light Theme Premium Effects — KHTN Learning
 * Golden particles, light rays, ambient light,
 * premium cursor effects, sparkle burst, smooth counters
 * Dành cho giao diện sáng siêu sang trọng ✨
 */
(function() {
    'use strict';

    const isLightTheme = () => document.documentElement.getAttribute('data-theme') === 'light';

    // ======================================================
    //  GOLDEN FLOATING PARTICLES
    // ======================================================
    function initGoldenParticles() {
        const canvas = document.createElement('canvas');
        canvas.id = 'golden-particles-canvas';
        canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9996;opacity:0.5;transition:opacity 0.5s ease;';
        document.body.appendChild(canvas);
        const ctx = canvas.getContext('2d');
        let w, h;
        let particles = [];
        let animId = null;

        function resize() {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
            initParticles();
        }

        function initParticles() {
            particles = [];
            const count = Math.min(Math.floor((w * h) / 12000), 60);
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: Math.random() * 2.5 + 0.5,
                    alpha: Math.random() * 0.4 + 0.1,
                    vx: (Math.random() - 0.5) * 0.3,
                    vy: -Math.random() * 0.2 - 0.05,
                    phase: Math.random() * Math.PI * 2,
                    speed: Math.random() * 0.01 + 0.005,
                });
            }
        }

        function draw(time) {
            ctx.clearRect(0, 0, w, h);

            if (!isLightTheme()) {
                canvas.style.opacity = '0';
                animId = requestAnimationFrame(draw);
                return;
            }
            canvas.style.opacity = '0.5';

            for (const p of particles) {
                p.x += p.vx;
                p.y += p.vy;
                if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
                if (p.x < -10 || p.x > w + 10) p.vx *= -1;

                const flicker = 0.5 + 0.5 * Math.sin(time * p.speed + p.phase);
                const alpha = p.alpha * flicker;

                const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
                gradient.addColorStop(0, `rgba(252, 211, 77, ${alpha})`);
                gradient.addColorStop(0.5, `rgba(245, 158, 11, ${alpha * 0.3})`);
                gradient.addColorStop(1, `rgba(245, 158, 11, 0)`);

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
                ctx.fillStyle = gradient;
                ctx.fill();

                // Core
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
                ctx.fill();
            }

            animId = requestAnimationFrame(draw);
        }

        window.addEventListener('resize', resize);
        resize();
        draw(0);

        // Observe theme changes
        const observer = new MutationObserver(() => {
            if (!isLightTheme()) {
                canvas.style.opacity = '0';
            }
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    // ======================================================
    //  LIGHT RAYS BACKGROUND
    // ======================================================
    function initLightRays() {
        const container = document.createElement('div');
        container.id = 'light-rays-container';
        container.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden;';
        document.body.prepend(container);

        const rayCount = 5;
        for (let i = 0; i < rayCount; i++) {
            const ray = document.createElement('div');
            ray.className = 'light-ray light-ray-' + i;
            ray.style.cssText = `
                position: absolute;
                top: 0;
                width: 1px;
                height: 100%;
                left: ${15 + (i * 20) + Math.random() * 5}%;
                background: linear-gradient(180deg,
                    transparent 0%,
                    rgba(255, 215, 0, 0.015) 15%,
                    rgba(255, 215, 0, 0.04) 30%,
                    rgba(255, 215, 0, 0.06) 50%,
                    rgba(255, 215, 0, 0.04) 70%,
                    rgba(255, 215, 0, 0.015) 85%,
                    transparent 100%
                );
                transform-origin: top center;
                animation: lightRayDrift ${12 + i * 3}s ease-in-out ${i * 2}s infinite;
                opacity: 0;
                transition: opacity 0.5s ease;
            `;
            container.appendChild(ray);
        }

        // Add animation keyframes dynamically
        const style = document.createElement('style');
        style.textContent = `
            @keyframes lightRayDrift {
                0%, 100% { 
                    transform: translateX(0) scaleY(1); 
                    opacity: ${isLightTheme() ? '0.6' : '0'};
                }
                25% { 
                    transform: translateX(8px) scaleY(1.08); 
                    opacity: ${isLightTheme() ? '0.8' : '0'};
                }
                50% { 
                    transform: translateX(-4px) scaleY(0.95); 
                    opacity: ${isLightTheme() ? '0.5' : '0'};
                }
                75% { 
                    transform: translateX(12px) scaleY(1.05); 
                    opacity: ${isLightTheme() ? '0.7' : '0'};
                }
            }
        `;
        document.head.appendChild(style);

        // Observe theme
        const observer = new MutationObserver(() => {
            const rays = container.querySelectorAll('.light-ray');
            const visible = isLightTheme();
            rays.forEach(ray => {
                ray.style.opacity = visible ? '' : '0';
            });
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

        // Update keyframes on theme change
        const updateKeyframes = () => {
            const visible = isLightTheme();
            const opacity = visible ? '0.6' : '0';
            const opacity2 = visible ? '0.8' : '0';
            const opacity3 = visible ? '0.5' : '0';
            const opacity4 = visible ? '0.7' : '0';
            style.textContent = `
                @keyframes lightRayDrift {
                    0%, 100% { transform: translateX(0) scaleY(1); opacity: ${opacity}; }
                    25% { transform: translateX(8px) scaleY(1.08); opacity: ${opacity2}; }
                    50% { transform: translateX(-4px) scaleY(0.95); opacity: ${opacity3}; }
                    75% { transform: translateX(12px) scaleY(1.05); opacity: ${opacity4}; }
                }
            `;
        };

        // Override observer to also update keyframes
        observer.disconnect();
        const enhancedObserver = new MutationObserver(() => {
            updateKeyframes();
        });
        enhancedObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    // ======================================================
    //  AMBIENT LIGHT (Mouse follower glow)
    // ======================================================
    function initAmbientLight() {
        const glow = document.createElement('div');
        glow.id = 'ambient-light-glow';
        glow.style.cssText = `
            position: fixed;
            pointer-events: none;
            z-index: 1;
            width: 600px;
            height: 600px;
            border-radius: 50%;
            background: radial-gradient(
                circle,
                rgba(255, 215, 0, 0.02) 0%,
                rgba(165, 180, 252, 0.015) 30%,
                transparent 70%
            );
            transform: translate(-50%, -50%);
            transition: opacity 0.5s ease;
            opacity: 0;
        `;
        document.body.appendChild(glow);

        let targetX = window.innerWidth / 2;
        let targetY = window.innerHeight / 2;
        let currentX = targetX;
        let currentY = targetY;
        let rafId = null;

        function updateAmbient() {
            currentX += (targetX - currentX) * 0.05;
            currentY += (targetY - currentY) * 0.05;
            glow.style.left = currentX + 'px';
            glow.style.top = currentY + 'px';

            const isDark = !isLightTheme();
            glow.style.opacity = isDark ? '0' : '1';
            glow.style.background = isDark ? 'transparent' : 
                `radial-gradient(circle, rgba(255, 215, 0, 0.02) 0%, rgba(165, 180, 252, 0.015) 30%, transparent 70%)`;

            rafId = requestAnimationFrame(updateAmbient);
        }

        document.addEventListener('mousemove', function(e) {
            targetX = e.clientX;
            targetY = e.clientY;
        });

        // Start animation with a delay
        setTimeout(() => {
            rafId = requestAnimationFrame(updateAmbient);
        }, 500);

        // Pause animation when window is not visible
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            } else if (!document.hidden && !rafId) {
                rafId = requestAnimationFrame(updateAmbient);
            }
        });
    }

    // ======================================================
    //  GOLDEN SPARKLE BURST (on click)
    // ======================================================
    function initSparkleBurst() {
        document.addEventListener('click', function(e) {
            if (!isLightTheme()) return;

            const count = 6 + Math.floor(Math.random() * 4);
            for (let i = 0; i < count; i++) {
                const sparkle = document.createElement('div');
                sparkle.className = 'golden-sparkle';
                const angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
                const dist = 20 + Math.random() * 40;
                const dx = Math.cos(angle) * dist;
                const dy = Math.sin(angle) * dist;

                sparkle.style.cssText = `
                    position: fixed;
                    pointer-events: none;
                    z-index: 9998;
                    width: ${3 + Math.random() * 4}px;
                    height: ${3 + Math.random() * 4}px;
                    border-radius: 50%;
                    background: radial-gradient(circle, #FCD34D, #F59E0B);
                    box-shadow: 0 0 6px rgba(252, 211, 77, 0.6), 0 0 12px rgba(245, 158, 11, 0.3);
                    left: ${e.clientX}px;
                    top: ${e.clientY}px;
                    --tx: ${dx}px;
                    --ty: ${dy}px;
                    animation: sparkleFloat ${0.6 + Math.random() * 0.4}s ease-out forwards;
                `;
                document.body.appendChild(sparkle);
                setTimeout(() => sparkle.remove(), 1200);
            }
        });
    }

    // ======================================================
    //  CARD SHIMMER ON HOVER (golden shimmer)
    // ======================================================
    function initCardShimmer() {
        document.querySelectorAll('.subject-card, .feature-card, .chapter-card, .experiment-card').forEach(card => {
            card.addEventListener('mousemove', function(e) {
                if (!isLightTheme()) return;
                const rect = this.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                this.style.setProperty('--shine-x', x + '%');
                this.style.setProperty('--shine-y', y + '%');

                // Apply dynamic shimmer
                const shimmer = this.querySelector('.card-dynamic-shimmer') || (() => {
                    const el = document.createElement('div');
                    el.className = 'card-dynamic-shimmer';
                    el.style.cssText = `
                        position: absolute;
                        inset: 0;
                        pointer-events: none;
                        z-index: 1;
                        border-radius: inherit;
                        opacity: 0;
                        transition: opacity 0.3s ease;
                        background: radial-gradient(
                            circle at ${x}% ${y}%,
                            rgba(255, 215, 0, 0.04) 0%,
                            transparent 60%
                        );
                    `;
                    this.appendChild(el);
                    return el;
                })();

                if (shimmer) {
                    shimmer.style.background = `radial-gradient(
                        circle at ${x}% ${y}%,
                        rgba(255, 215, 0, 0.04) 0%,
                        transparent 60%
                    )`;
                    shimmer.style.opacity = '1';
                }
            });

            card.addEventListener('mouseleave', function() {
                const shimmer = this.querySelector('.card-dynamic-shimmer');
                if (shimmer) shimmer.style.opacity = '0';
            });
        });
    }

    // ======================================================
    //  SMOOTH COUNTER (for score displays)
    // ======================================================
    function animateSmoothCounter(el, target, suffix, duration) {
        if (!el) return;
        suffix = suffix || '';
        duration = duration || 1200;
        const start = parseInt(el.textContent) || 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Custom easing: elastic ease out
            const eased = progress < 0.5
                ? 4 * progress * progress * progress
                : 1 - Math.pow(-2 * progress + 2, 3) / 2;
            const current = Math.round(start + (target - start) * eased);
            el.textContent = current + suffix;
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }

    function initSmoothCounters() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const target = parseInt(el.dataset.target) || 0;
                    const suffix = el.dataset.suffix || '';
                    const duration = parseInt(el.dataset.duration) || 1200;
                    animateSmoothCounter(el, target, suffix, duration);
                    observer.unobserve(el);
                }
            });
        }, { threshold: 0.3 });

        document.querySelectorAll('.smooth-count-up').forEach(el => observer.observe(el));
    }

    // ======================================================
    //  PAGE ENTRANCE ANIMATION (enhanced)
    // ======================================================
    function initPageEntrance() {
        const main = document.querySelector('.main-content');
        if (!main) return;

        const observer = new MutationObserver(() => {
            const newMain = document.querySelector('.main-content');
            if (newMain && newMain !== main) {
                // New page content loaded — trigger entrance
                setTimeout(() => {
                    newMain.style.opacity = '0';
                    newMain.style.transform = 'translateY(20px)';
                    requestAnimationFrame(() => {
                        newMain.style.transition = 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
                        newMain.style.opacity = '1';
                        newMain.style.transform = 'translateY(0)';
                    });
                }, 50);
            }
        });
        observer.observe(document.getElementById('app'), { childList: true, subtree: false });
    }

    // ======================================================
    //  THEME TRANSITION SMOOTHER
    // ======================================================
    function initThemeTransition() {
        let transitioning = false;

        const observer = new MutationObserver(() => {
            if (transitioning) return;
            transitioning = true;

            // Add transition class for smooth theme change
            document.documentElement.classList.add('theme-transitioning');
            document.querySelectorAll('.subject-card, .feature-card, .chapter-card, .experiment-card, .header, .hero, .quiz-option').forEach(el => {
                el.style.transition = 'background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease, color 0.3s ease';
            });

            setTimeout(() => {
                document.documentElement.classList.remove('theme-transitioning');
                document.querySelectorAll('.subject-card, .feature-card, .chapter-card, .experiment-card, .header, .hero, .quiz-option').forEach(el => {
                    el.style.transition = '';
                });
                transitioning = false;
            }, 400);
        });

        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    // ======================================================
    //  HEADER SCROLL TINT (golden shadow)
    // ======================================================
    function initHeaderGlow() {
        const header = document.querySelector('.header');
        if (!header) return;

        window.addEventListener('scroll', () => {
            if (!isLightTheme()) return;
            const scrollY = window.scrollY;
            if (scrollY > 50) {
                header.style.boxShadow = '0 1px 0 rgba(255, 255, 255, 0.8) inset, 0 4px 30px rgba(212, 160, 23, 0.06), 0 1px 4px rgba(26, 26, 46, 0.02)';
            } else {
                header.style.boxShadow = '';
            }
        }, { passive: true });
    }

    // ======================================================
    //  PARTICLE BACKGROUND ADAPT (light mode particles)
    // ======================================================
    function initAdaptiveParticles() {
        // Adjust existing particle colors when theme changes
        const style = document.createElement('style');
        style.textContent = `
            #particles-canvas {
                transition: opacity 0.5s ease;
            }
            [data-theme="light"] #particles-canvas {
                opacity: 0.5;
            }
            [data-theme="dark"] #particles-canvas {
                opacity: 0.3;
            }
        `;
        document.head.appendChild(style);
    }

    // ======================================================
    //  SUBJECT CARD COLOR ACCENT ON HOVER
    // ======================================================
    function initSubjectColorAccent() {
        document.querySelectorAll('.subject-card').forEach(card => {
            card.addEventListener('mouseenter', function() {
                if (!isLightTheme()) return;
                const color = this.dataset.color || '#6366F1';
                const glow = this.querySelector('.card-color-glow') || (() => {
                    const el = document.createElement('div');
                    el.className = 'card-color-glow';
                    el.style.cssText = `
                        position: absolute;
                        inset: 0;
                        border-radius: inherit;
                        pointer-events: none;
                        z-index: 0;
                        background: radial-gradient(
                            circle at var(--shine-x, 50%) var(--shine-y, 50%),
                            ${color}08 0%,
                            transparent 70%
                        );
                        transition: opacity 0.4s ease;
                    `;
                    this.appendChild(el);
                    return el;
                })();
                if (glow) glow.style.opacity = '1';
            });

            card.addEventListener('mousemove', function(e) {
                if (!isLightTheme()) return;
                const rect = this.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                const glow = this.querySelector('.card-color-glow');
                if (glow) {
                    const color = this.dataset.color || '#6366F1';
                    glow.style.background = `radial-gradient(circle at ${x}% ${y}%, ${color}08 0%, transparent 70%)`;
                }
            });

            card.addEventListener('mouseleave', function() {
                const glow = this.querySelector('.card-color-glow');
                if (glow) glow.style.opacity = '0';
            });
        });
    }

    // ======================================================
    //  INIT ALL
    // ======================================================
    function initLightEffects() {
        initGoldenParticles();
        initLightRays();
        initAmbientLight();
        initSparkleBurst();
        initCardShimmer();
        initSmoothCounters();
        initPageEntrance();
        initThemeTransition();
        initHeaderGlow();
        initAdaptiveParticles();
        initSubjectColorAccent();

        console.log('✨ Light Premium Effects loaded — giao diện sáng siêu sang trọng!');
    }

    // Wait for app to be ready (all cards rendered)
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(initLightEffects, 600);
        });
    } else {
        setTimeout(initLightEffects, 600);
    }

    // Expose counter function globally
    window.animateSmoothCounter = animateSmoothCounter;

})();
