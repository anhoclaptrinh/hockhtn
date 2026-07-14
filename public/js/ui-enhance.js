/* ============================================
   Giao diện nâng cao - KHTN V4.0
   Scroll reveal, Back-to-top, Toast, Ripple,
   Magnetic hover, Cursor glow, 3D Tilt,
   Animated counters, Scroll progress
   ============================================ */

(function() {

// ======================================================
//  SCROLL REVEAL (IntersectionObserver)
// ======================================================
function initScrollReveal() {
    const observers = [];

    function createObserver(className, options = {}) {
        const els = document.querySelectorAll('.' + className);
        if (!els.length) return null;
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: options.threshold || 0.1, rootMargin: options.rootMargin || '0px 0px -40px 0px' });
        
        els.forEach(el => observer.observe(el));
        return observer;
    }

    const o1 = createObserver('scroll-reveal', { threshold: 0.08 });
    const o2 = createObserver('scroll-reveal-left', { threshold: 0.08 });
    const o3 = createObserver('scroll-reveal-right', { threshold: 0.08 });
    const o4 = createObserver('scroll-reveal-scale', { threshold: 0.08 });
    
    if (o1) observers.push(o1);
    if (o2) observers.push(o2);
    if (o3) observers.push(o3);
    if (o4) observers.push(o4);

    // Stagger children animation
    document.querySelectorAll('.stagger-children').forEach(parent => {
        const children = parent.children;
        if (!children.length) return;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    Array.from(children).forEach((child, i) => {
                        child.style.setProperty('--stagger-delay', (i * 0.08) + 's');
                        child.classList.add('stagger-in');
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });
        observer.observe(parent);
        observers.push(observer);
    });

    return observers;
}

// ======================================================
//  BACK TO TOP
// ======================================================
function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;
    
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                btn.classList.toggle('show', window.scrollY > 400);
                ticking = false;
            });
            ticking = true;
        }
    });
}

// ======================================================
//  TOAST NOTIFICATIONS (Legacy support - App.Toast takes precedence)
// ======================================================
let toastId = 0;

function showToast(message, type = 'info', duration = 4000) {
    // Use App.Toast if available
    if (window.App && window.App.Toast && window.App.Toast.show) {
        window.App.Toast.show(message, type, duration);
        return;
    }
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    toastId++;
    const icons = { success: '✅', error: '❌', info: '💡', warning: '⚠️' };
    const icon = icons[type] || '💡';
    
    const el = document.createElement('div');
    el.className = 'toast toast-' + type;
    el.id = 'toast-' + toastId;
    el.innerHTML = '<span>' + icon + '</span><span>' + message + '</span>';
    container.appendChild(el);
    
    setTimeout(() => {
        const t = document.getElementById('toast-' + toastId);
        if (t) {
            t.classList.add('toast-out');
            setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, 300);
        }
    }, duration);
}

// Expose to global
window.showToast = showToast;

// ======================================================
//  RIPPLE EFFECT
// ======================================================
function initRipple() {
    document.addEventListener('click', function(e) {
        const btn = e.target.closest('.ripple');
        if (!btn) return;
        
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 1.2;
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        const ripple = document.createElement('span');
        ripple.className = 'ripple-effect';
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        
        btn.appendChild(ripple);
        setTimeout(() => { if (ripple.parentNode) ripple.parentNode.removeChild(ripple); }, 600);
    });
}

// ======================================================
//  MAGNETIC HOVER
// ======================================================
function initMagnetic() {
    document.querySelectorAll('.magnetic').forEach(el => {
        el.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            const strength = 0.3;
            this.style.transform = 'translate(' + (x * strength) + 'px, ' + (y * strength) + 'px)';
        });
        el.addEventListener('mouseleave', function() {
            this.style.transform = 'translate(0, 0)';
            this.style.transition = 'transform 0.3s ease';
            setTimeout(() => { this.style.transition = ''; }, 300);
        });
    });
}

// ======================================================
//  CURSOR GLOW FOLLOWER
// ======================================================
function initCursorGlow() {
    const glow = document.getElementById('cursor-glow');
    if (!glow) return;
    
    let ticking = false;
    document.addEventListener('mousemove', function(e) {
        if (!ticking) {
            requestAnimationFrame(() => {
                glow.style.left = e.clientX + 'px';
                glow.style.top = e.clientY + 'px';
                ticking = false;
            });
            ticking = true;
        }
    });
}

// ======================================================
//  3D CARD TILT
// ======================================================
function initTiltCards() {
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;
            
            const inner = this.querySelector('.tilt-card-inner');
            if (inner) {
                inner.style.setProperty('--tilt-x', rotateX + 'deg');
                inner.style.setProperty('--tilt-y', rotateY + 'deg');
            } else {
                this.style.setProperty('--tilt-x', rotateX + 'deg');
                this.style.setProperty('--tilt-y', rotateY + 'deg');
            }
        });
        
        card.addEventListener('mouseleave', function() {
            const inner = this.querySelector('.tilt-card-inner');
            if (inner) {
                inner.style.setProperty('--tilt-x', '0deg');
                inner.style.setProperty('--tilt-y', '0deg');
            } else {
                this.style.setProperty('--tilt-x', '0deg');
                this.style.setProperty('--tilt-y', '0deg');
            }
        });
    });
}

// ======================================================
//  ANIMATED COUNTER
// ======================================================
function animateCounter(el, target, suffix = '', duration = 1500) {
    if (!el) return;
    const start = 0;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (target - start) * eased);
        el.textContent = current + suffix;
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

function initCounters() {
    document.querySelectorAll('.count-up').forEach(el => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const target = parseInt(el.dataset.target) || 0;
                    const suffix = el.dataset.suffix || '';
                    const duration = parseInt(el.dataset.duration) || 1500;
                    animateCounter(el, target, suffix, duration);
                    observer.unobserve(el);
                }
            });
        }, { threshold: 0.5 });
        observer.observe(el);
    });
}

// ======================================================
//  SCROLL PROGRESS BAR
// ======================================================
function initScrollProgress() {
    const bar = document.createElement('div');
    bar.className = 'scroll-progress-bar';
    bar.innerHTML = '<div class="scroll-progress-fill" id="scroll-progress-fill"></div>';
    document.body.prepend(bar);
    
    const fill = document.getElementById('scroll-progress-fill');
    if (!fill) return;
    
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const scrollTop = window.scrollY;
                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
                fill.style.width = progress + '%';
                ticking = false;
            });
            ticking = true;
        }
    });
}

// ======================================================
//  PAGE TRANSITION
// ======================================================
function initPageTransition() {
    const overlay = document.getElementById('page-transition-overlay');
    if (!overlay) return;
    
    // Override navigate function to add transition
    const origNavigate = App.navigate;
    if (origNavigate) {
        const wrappedNavigate = function(page) {
            if (overlay) {
                overlay.classList.add('active');
                setTimeout(() => {
                    origNavigate(page);
                    setTimeout(() => {
                        overlay.classList.remove('active');
                    }, 50);
                }, 200);
            } else {
                origNavigate(page);
            }
        };
        // Replace navigate reference
        App.navigate = wrappedNavigate;
    }
}

// ======================================================
//  SMOOTH SCROLL FOR ANCHOR LINKS
// ======================================================
function initSmoothScroll() {
    document.addEventListener('click', function(e) {
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
}

// ======================================================
//  INIT ALL
// ======================================================
function init() {
    initScrollReveal();
    initBackToTop();
    initRipple();
    initMagnetic();
    initCursorGlow();
    initTiltCards();
    initCounters();
    initScrollProgress();
    initSmoothScroll();
    
    // Apply scroll-reveal classes to elements after they're rendered
    const observer = new MutationObserver(() => {
        initScrollReveal();
        initMagnetic();
        initTiltCards();
        initCounters();
    });
    
    const appEl = document.getElementById('app');
    if (appEl) observer.observe(appEl, { childList: true, subtree: true });
    
    // Init page transition after app is ready
    setTimeout(initPageTransition, 500);
    
    console.log('🔮 UI Enhancements loaded');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

})();
