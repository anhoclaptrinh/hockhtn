/**
 * Epic Effects - KHTN Learning
 * Starfield, mouse trail, click burst, text scramble,
 * parallax, typing effect, enhanced confetti, bubbles
 */
(function() {
    'use strict';

    // ======================================================
    //  STARFIELD BACKGROUND
    // ======================================================
    function initStarfield() {
        const canvas = document.getElementById('starfield-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let stars = [];
        let w, h;

        function resize() {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
            initStars();
        }

        function initStars() {
            stars = [];
            const count = Math.floor((w * h) / 8000);
            for (let i = 0; i < Math.min(count, 150); i++) {
                stars.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: Math.random() * 1.5 + 0.3,
                    alpha: Math.random(),
                    speed: Math.random() * 0.02 + 0.005,
                    phase: Math.random() * Math.PI * 2
                });
            }
        }

        function draw(time) {
            ctx.clearRect(0, 0, w, h);
            stars.forEach(s => {
                const alpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
                ctx.fill();
            });
            requestAnimationFrame(draw);
        }

        window.addEventListener('resize', resize);
        resize();
        requestAnimationFrame(draw);
    }

    // ======================================================
    //  MOUSE TRAIL PARTICLES
    // ======================================================
    function initMouseTrail() {
        const canvas = document.createElement('canvas');
        canvas.id = 'mouse-trail-canvas';
        canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9997;';
        document.body.appendChild(canvas);
        const ctx = canvas.getContext('2d');
        let w, h;
        let trail = [];
        let mouseX = -100, mouseY = -100;
        const MAX_TRAIL = 30;
        let animId = null;

        function resize() {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
        }

        function onMove(e) {
            mouseX = e.clientX;
            mouseY = e.clientY;
            trail.push({ x: mouseX, y: mouseY, alpha: 1, size: Math.random() * 3 + 2 });
            if (trail.length > MAX_TRAIL) trail.shift();
        }

        document.addEventListener('mousemove', onMove);

        function animate() {
            ctx.clearRect(0, 0, w, h);
            for (let i = 0; i < trail.length; i++) {
                const p = trail[i];
                p.alpha -= 0.03;
                if (p.alpha <= 0) continue;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * p.alpha, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(99, 102, 241, ${p.alpha * 0.4})`;
                ctx.fill();
            }
            trail = trail.filter(p => p.alpha > 0);
            animId = requestAnimationFrame(animate);
        }

        window.addEventListener('resize', resize);
        resize();
        animate();
    }

    // ======================================================
    //  CLICK BURST
    // ======================================================
    function initClickBurst() {
        document.addEventListener('click', function(e) {
            const colors = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#8B5CF6', '#3B82F6'];
            for (let i = 0; i < 8; i++) {
                const dot = document.createElement('div');
                dot.style.cssText = `
                    position: fixed;
                    pointer-events: none;
                    z-index: 9999;
                    width: ${Math.random() * 6 + 3}px;
                    height: ${Math.random() * 6 + 3}px;
                    border-radius: 50%;
                    background: ${colors[Math.floor(Math.random() * colors.length)]};
                    left: ${e.clientX}px;
                    top: ${e.clientY}px;
                    box-shadow: 0 0 6px rgba(255,255,255,0.5);
                `;
                document.body.appendChild(dot);
                const angle = (Math.PI * 2 / 8) * i + Math.random() * 0.5;
                const dist = Math.random() * 60 + 30;
                const dx = Math.cos(angle) * dist;
                const dy = Math.sin(angle) * dist;
                dot.animate([
                    { transform: 'translate(0,0) scale(1)', opacity: 1 },
                    { transform: `translate(${dx}px, ${dy}px) scale(0)`, opacity: 0 }
                ], { duration: 500 + Math.random() * 300, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' })
                .onfinish = () => dot.remove();
            }
        });
    }

    // ======================================================
    //  TEXT SCRAMBLE EFFECT
    // ======================================================
    function scrambleText(el, finalText, duration) {
        duration = duration || 1200;
        const chars = '!<>-_\\/[]{}—=+*^?#____';
        const startTime = Date.now();
        const original = finalText;

        function getRandomChar() {
            return chars[Math.floor(Math.random() * chars.length)];
        }

        function update() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const revealLen = Math.floor(progress * original.length);

            let result = '';
            for (let i = 0; i < original.length; i++) {
                if (i < revealLen) {
                    result += original[i];
                } else if (Math.random() < 0.3 * (1 - progress)) {
                    result += getRandomChar();
                } else {
                    result += original[i];
                }
            }
            el.textContent = result;
            if (progress < 1) requestAnimationFrame(update);
            else el.textContent = original;
        }
        update();
    }

    // ======================================================
    //  TYPING EFFECT
    // ======================================================
    function typeText(el, text, speed, callback) {
        speed = speed || 40;
        let i = 0;
        el.textContent = '';
        const cursor = document.createElement('span');
        cursor.className = 'typewriter-cursor';
        el.appendChild(cursor);

        function type() {
            if (i < text.length) {
                cursor.before(text[i]);
                i++;
                setTimeout(type, speed + Math.random() * 30);
            } else {
                cursor.remove();
                if (callback) callback();
            }
        }
        type();
    }

    // ======================================================
    //  ENHANCED CONFETTI (with fireworks)
    // ======================================================
    function launchConfettiFireworks(count, originX, originY) {
        count = count || 60;
        originX = originX || window.innerWidth / 2;
        originY = originY || window.innerHeight / 2;

        const container = document.getElementById('confetti-container');
        if (!container) return;

        const colors = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#8B5CF6',
                        '#3B82F6', '#EF4444', '#F472B6', '#34D399', '#FCD34D'];

        for (let i = 0; i < count; i++) {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece confetti-v2';
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = Math.random() * 10 + 6;
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 200 + 100;
            const tx = Math.cos(angle) * velocity;
            const ty = Math.sin(angle) * velocity - 100;

            piece.style.cssText = `
                left: ${originX}px;
                top: ${originY}px;
                width: ${size}px;
                height: ${size * 0.6}px;
                background: ${color};
                border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
                --tx: ${tx}px;
                --ty: ${ty}px;
                box-shadow: 0 0 6px rgba(255,255,255,0.2);
            `;

            piece.animate([
                { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
                { transform: `translate(${tx}px, ${ty}px) rotate(${Math.random() * 720}deg) scale(0.2)`, opacity: 0 }
            ], {
                duration: 2000 + Math.random() * 1500,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                fill: 'forwards'
            }).onfinish = () => piece.remove();

            container.appendChild(piece);
        }
    }

    // ======================================================
    //  BUBBLES BACKGROUND
    // ======================================================
    function initBubbles() {
        const container = document.getElementById('bubble-container');
        if (!container) return;

        function createBubble() {
            const bubble = document.createElement('div');
            bubble.className = 'bubble';
            const size = Math.random() * 40 + 10;
            bubble.style.cssText = `
                left: ${Math.random() * 100}%;
                width: ${size}px;
                height: ${size}px;
                animation-duration: ${Math.random() * 10 + 8}s;
                animation-delay: ${Math.random() * 5}s;
            `;
            container.appendChild(bubble);
            setTimeout(() => bubble.remove(), 18000);
        }

        setInterval(createBubble, 2000);
        for (let i = 0; i < 5; i++) setTimeout(createBubble, i * 400);
    }

    // ======================================================
    //  SMOOTH SCROLL LERP
    // ======================================================
    function initSmoothScrollLerp() {
        let targetScroll = window.scrollY;
        let currentScroll = window.scrollY;

        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', function(e) {
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    e.preventDefault();
                    targetScroll = target.offsetTop;
                    smoothScroll();
                }
            });
        });

        function smoothScroll() {
            currentScroll += (targetScroll - currentScroll) * 0.1;
            window.scrollTo(0, currentScroll);
            if (Math.abs(targetScroll - currentScroll) > 1) {
                requestAnimationFrame(smoothScroll);
            } else {
                window.scrollTo(0, targetScroll);
            }
        }
    }

    // ======================================================
    //  PARALLAX HERO
    // ======================================================
    function initParallaxHero() {
        const hero = document.querySelector('.hero');
        if (!hero) return;
        const layers = hero.querySelectorAll('.parallax-layer');

        window.addEventListener('scroll', function() {
            const scrollY = window.scrollY;
            const heroRect = hero.getBoundingClientRect();
            if (heroRect.bottom < 0 || heroRect.top > window.innerHeight) return;

            layers.forEach((layer, i) => {
                const speed = 0.03 * (i + 1);
                const y = scrollY * speed;
                layer.style.transform = `translateY(${y}px)`;
            });
        }, { passive: true });
    }

    // ======================================================
    //  CARD GLOW TRACKING
    // ======================================================
    function initCardGlow() {
        document.querySelectorAll('.card-glow').forEach(card => {
            card.addEventListener('mousemove', function(e) {
                const rect = this.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                this.style.setProperty('--mouse-x', x + '%');
                this.style.setProperty('--mouse-y', y + '%');
            });
        });
    }

    // ======================================================
    //  FLOATING ICONS
    // ======================================================
    function initFloatingIcons() {
        const container = document.querySelector('.hero-bg');
        if (!container) return;
        const icons = ['🔬', '🧪', '⚛️', '🔭', '🧬', '📐', '💡', '🌍', '🪐', '⚡', '🧲', '🔮'];

        function createFloatIcon() {
            const icon = document.createElement('div');
            icon.className = 'float-icon';
            icon.textContent = icons[Math.floor(Math.random() * icons.length)];
            icon.style.left = Math.random() * 100 + '%';
            icon.style.fontSize = (Math.random() * 24 + 20) + 'px';
            icon.style.animationDelay = Math.random() * 10 + 's';
            icon.style.animationDuration = (Math.random() * 15 + 15) + 's';
            container.appendChild(icon);
            setTimeout(() => icon.remove(), 30000);
        }

        setInterval(createFloatIcon, 3000);
        for (let i = 0; i < 3; i++) setTimeout(createFloatIcon, i * 1000);
    }

    // ======================================================
    //  APP GLOW ON SUBJECT CARDS
    // ======================================================
    function initSubjectCardGlow() {
        document.querySelectorAll('.subject-card').forEach(card => {
            card.addEventListener('mousemove', function(e) {
                const rect = this.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                this.style.setProperty('--mouse-x', x + '%');
                this.style.setProperty('--mouse-y', y + '%');
            });
        });
    }

    // ======================================================
    //  INIT ALL
    // ======================================================
    function initEpicEffects() {
        initStarfield();
        initMouseTrail();
        initClickBurst();
        initBubbles();
        initSmoothScrollLerp();
        initParallaxHero();
        initCardGlow();
        initFloatingIcons();
        initSubjectCardGlow();

        // Auto scramble for hero title
        setTimeout(() => {
            const heroTitle = document.querySelector('.hero-title');
            if (heroTitle) {
                const text = heroTitle.textContent;
                scrambleText(heroTitle, text, 1500);
            }
        }, 1000);

        // Override confetti with fireworks version
        window.launchConfettiFireworks = launchConfettiFireworks;

        // Expose effects globally
        window.scrambleText = scrambleText;
        window.typeText = typeText;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initEpicEffects);
    } else {
        initEpicEffects();
    }
})();
