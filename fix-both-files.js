const fs = require('fs');
const path = require('path');

// ============================================================
// FIX 1: CSS - Fix broken 'backgrou' property at end of file
// ============================================================
const cssPath = path.join(__dirname, 'learn-web-khtn', 'public', 'css', 'style.css');
let css = fs.readFileSync(cssPath, 'utf8');

// Check if CSS ends with broken 'backgrou'
if (css.slice(-20).includes('backgrou')) {
    console.log('CSS: Found broken "backgrou" property at end');
    
    // Find the last occurrence of 'backgrou' and replace from there
    const lastIdx = css.lastIndexOf('backgrou');
    if (lastIdx !== -1) {
        // Replace from 'backgrou' to end with proper completion
        const before = css.substring(0, lastIdx);
        const fixedCSS = before + `background: inherit;
    opacity: 0;
    z-index: -1;
    transition: opacity 0.3s ease;
}
.element-cell:not(.empty):hover::after {
    opacity: 1;
}

/* ========== END OF STYLESHEET ========== */`;
        
        fs.writeFileSync(cssPath, fixedCSS, 'utf8');
        console.log('CSS: Fixed successfully!');
    }
} else {
    console.log('CSS: No broken "backgrou" found, checking file integrity...');
    // Still check if the file ends properly
    if (!css.trim().endsWith('*/') && !css.trim().endsWith(';}') && !css.trim().endsWith(';')) {
        console.log('CSS: File may be incomplete, adding proper ending');
        css = css.trim() + '\n/* ========== END OF STYLESHEET ========== */\n';
        fs.writeFileSync(cssPath, css, 'utf8');
        console.log('CSS: End marker added');
    }
}

// ============================================================
// FIX 2: JS - Fix truncated collisionPhase code
// ============================================================
const jsPath = path.join(__dirname, 'learn-web-khtn', 'public', 'js', 'app.js');
let js = fs.readFileSync(jsPath, 'utf8');

// Check if JS ends with truncated collisionPhase
if (js.trim().endsWith('collisionPhase ===') || js.trim().endsWith('collisionPhase ===\n')) {
    console.log('JS: Found truncated collisionPhase code at end');
    
    // Remove the trailing incomplete line
    const lines = js.split('\n');
    let lastCompleteLine = lines.length - 1;
    
    // Find where the truncation starts
    const truncIdx = js.lastIndexOf('collisionPhase ===');
    if (truncIdx !== -1) {
        const before = js.substring(0, truncIdx);
        
        // Add the complete missing code for startCollision
        const missingCode = `'separate') {
                pos1 += v1px; pos2 += v2px;
                if (pos1 > surfaceW + 20 || pos2 < -ball2W - 20) {
                    clearInterval(this.collisionInterval);
                    this.collisionInterval = null;
                    this.collisionRunning = false; this.collisionPhase = '';
                    return;
                }
            }
            pos1 = Math.max(-ball1W, Math.min(surfaceW + 10, pos1));
            pos2 = Math.max(-ball2W - 10, Math.min(surfaceW, pos2));
            ball1.style.left = pos1 + 'px';
            ball2.style.left = pos2 + 'px';
        }, 25);
    },
    
    resetCollision() {
        if (this.collisionInterval) { clearInterval(this.collisionInterval); this.collisionInterval = null; }
        this.collisionRunning = false; this.collisionPhase = '';
        const ball1 = document.getElementById('ball-1');
        const ball2 = document.getElementById('ball-2');
        if (ball1) { ball1.style.left = '20px'; ball1.style.boxShadow = ''; ball1.style.transition = ''; }
        if (ball2) { ball2.style.left = '340px'; ball2.style.boxShadow = ''; ball2.style.transition = ''; }
        const sim = document.querySelector('.collision-sim');
        if (sim) sim.querySelectorAll('.collision-flash, .collision-particle').forEach(el => el.remove());
        this.updateCollisionInfo();
    },
    
    // ======================================================
    //  BODY TOOLTIPS & KEYBOARD
    // ======================================================
    setupBodyTooltips() {
        const svg = document.querySelector('.human-body-svg-container svg');
        if (!svg) return;
        let tooltip = document.querySelector('.body-svg-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.className = 'body-svg-tooltip';
            document.querySelector('.human-body-svg-container')?.appendChild(tooltip);
        }
        const orgNames = {
            'brain': '🧠 Não bộ', 'heart': '❤️ Tim', 'lungs': '🫁 Phổi',
            'stomach': 'Dạ dày', 'liver': 'Gan', 'kidneys': 'Thận',
            'intestines': 'Ruột', 'spine': 'Cột sống', 'bones': 'Xương',
            'muscles': 'Cơ bắp', 'nerves': 'Dây thần kinh', 'bladder': 'Bàng quang'
        };
        svg.querySelectorAll('.organ').forEach(org => {
            org.addEventListener('mouseenter', (e) => {
                const name = orgNames[org.id] || org.getAttribute('data-name') || org.id;
                if (tooltip) {
                    tooltip.textContent = name;
                    tooltip.classList.add('show');
                    const rect = org.getBoundingClientRect();
                    const container = document.querySelector('.human-body-svg-container');
                    if (container) {
                        const cRect = container.getBoundingClientRect();
                        tooltip.style.left = (rect.left - cRect.left + rect.width / 2 - tooltip.offsetWidth / 2) + 'px';
                        tooltip.style.top = (rect.top - cRect.top - tooltip.offsetHeight - 8) + 'px';
                    }
                }
            });
            org.addEventListener('mouseleave', () => {
                if (tooltip) tooltip.classList.remove('show');
            });
        });
    },
    
    setupKeyboard() {
        document.addEventListener('keydown', (e) => {
            // Quiz keyboard shortcuts
            if (document.getElementById('quiz-container')?.style.display !== 'none') {
                if (e.key === 'ArrowRight' || e.key === 'Enter') {
                    const nextBtn = document.getElementById('btn-quiz-next');
                    if (nextBtn && nextBtn.style.display !== 'none' && !nextBtn.disabled) {
                        e.preventDefault();
                        this.nextQuestion();
                    }
                } else if (e.key === 'ArrowLeft') {
                    const prevBtn = document.getElementById('btn-quiz-prev');
                    if (prevBtn && prevBtn.style.display !== 'none') {
                        e.preventDefault();
                        this.prevQuestion();
                    }
                } else if (e.key >= '1' && e.key <= '4') {
                    const idx = parseInt(e.key) - 1;
                    const options = document.querySelectorAll('.quiz-option:not(.disabled)');
                    if (options[idx]) {
                        e.preventDefault();
                        options[idx].click();
                    }
                }
            }
        });
    },
    
    // ======================================================
    //  QUIZ TIMER
    // ======================================================
    quizTimerInterval: null,
    quizTimerSeconds: 0,
    
    startQuizTimer() {
        this.stopQuizTimer();
        this.quizTimerSeconds = 0;
        const timerEl = document.getElementById('quiz-timer');
        if (!timerEl) return;
        timerEl.style.display = 'flex';
        this.quizTimerInterval = setInterval(() => {
            this.quizTimerSeconds++;
            const mins = Math.floor(this.quizTimerSeconds / 60);
            const secs = this.quizTimerSeconds % 60;
            if (timerEl) {
                timerEl.textContent = '⏱ ' + mins.toString().padStart(2, '0') + ':' + secs.toString().padStart(2, '0');
                if (this.quizTimerSeconds > 600) timerEl.className = 'quiz-timer danger';
                else if (this.quizTimerSeconds > 300) timerEl.className = 'quiz-timer warning';
                else timerEl.className = 'quiz-timer';
            }
        }, 1000);
    },
    
    stopQuizTimer() {
        if (this.quizTimerInterval) {
            clearInterval(this.quizTimerInterval);
            this.quizTimerInterval = null;
        }
    },
    
    renderChapterProgress() {
        const container = document.getElementById('quiz-chapter-progress');
        if (!container) return;
        const questions = this.state.questions;
        if (!questions?.length) return;
        const idx = this.state.currentQuestionIndex;
        const answered = this.state.userAnswers;
        container.innerHTML = questions.map((q, i) => {
            let cls = 'quiz-chapter-dot';
            if (i === idx) cls += ' current';
            if (answered[q.id] !== undefined) cls += ' answered';
            if (this.state.quizSubmitted) cls += ' submitted';
            return `<div class="${cls}" title="Câu ${i + 1}"></div>`;
        }).join('');
    },
    
    // ======================================================
    //  PERIODIC TABLE FILTERS
    // ======================================================
    renderPTLegend() {
        const legend = document.getElementById('pt-legend');
        if (!legend) return;
        const categories = [
            { key: 'noble-gas', label: 'Khí hiếm', cls: 'el-noble-gas' },
            { key: 'alkali-metal', label: 'Kim loại kiềm', cls: 'el-alkali-metal' },
            { key: 'alkaline-earth', label: 'Kiềm thổ', cls: 'el-alkaline-earth' },
            { key: 'transition', label: 'Chuyển tiếp', cls: 'el-transition' },
            { key: 'post-transition', label: 'Kim loại yếu', cls: 'el-post-transition' },
            { key: 'metalloid', label: 'Á kim', cls: 'el-metalloid' },
            { key: 'nonmetal', label: 'Phi kim', cls: 'el-nonmetal' },
            { key: 'halogen', label: 'Halogen', cls: 'el-halogen' },
            { key: 'lanthanide', label: 'Lanthanide', cls: 'el-lanthanide' },
            { key: 'actinide', label: 'Actinide', cls: 'el-actinide' },
        ];
        legend.innerHTML = categories.map(c => `
            <div class="pt-legend-item" onclick="app.filterPT('${c.key}')">
                <div class="pt-legend-dot ${c.cls}"></div>
                ${c.label}
            </div>
        `).join('') + `
            <div class="pt-legend-item" onclick="app.filterPT('all')" style="font-weight:700;color:var(--text)">
                🔄 Tất cả
            </div>
        `;
    },
    
    filterPT(category) {
        document.querySelectorAll('.pt-legend-item').forEach(el => el.style.opacity = category === 'all' || el.textContent.trim() === 'Tất cả' ? '1' : '0.5');
        document.querySelectorAll('.element-cell:not(.empty)').forEach(el => {
            if (category === 'all') {
                el.classList.remove('hidden');
            } else {
                el.classList.toggle('hidden', el.dataset.category !== category);
            }
        });
        document.querySelectorAll('.pt-filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === category);
        });
    },
    
    searchPT(query) {
        const q = query.toLowerCase().trim();
        document.querySelectorAll('.element-cell:not(.empty)').forEach(el => {
            if (!q) {
                el.classList.remove('hidden');
                return;
            }
            const symbol = el.dataset.symbol?.toLowerCase() || '';
            const name = el.dataset.name?.toLowerCase() || '';
            const z = el.dataset.z || '';
            el.classList.toggle('hidden', !symbol.includes(q) && !name.includes(q) && !z.includes(q));
        });
    },
    
    // ======================================================
    //  SCROLL REVEAL
    // ======================================================
    initScrollReveal() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    if (entry.target.classList.contains('stagger-children')) {
                        entry.target.querySelectorAll(':scope > *').forEach((child, i) => {
                            child.style.setProperty('--stagger-delay', (i * 0.08) + 's');
                            child.classList.add('stagger-in');
                        });
                    }
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
        
        document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale, .stagger-children').forEach(el => {
            observer.observe(el);
        });
    },
    
    // ======================================================
    //  BACK TO TOP
    // ======================================================
    initBackToTop() {
        window.addEventListener('scroll', () => {
            const btn = document.getElementById('back-to-top');
            if (btn) btn.classList.toggle('show', window.scrollY > 400);
        });
    },
    
    scrollToTop() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    
    // ======================================================
    //  MAGNETIC HOVER
    // ======================================================
    initMagnetic() {
        document.querySelectorAll('.magnetic').forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
            });
            el.addEventListener('mouseleave', () => {
                el.style.transform = '';
            });
        });
    },
    
    // ======================================================
    //  CARD GLOW (follow mouse)
    // ======================================================
    initCardGlow() {
        document.querySelectorAll('.card-glow').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                card.style.setProperty('--mouse-x', x + '%');
                card.style.setProperty('--mouse-y', y + '%');
            });
        });
    },
    
    // ======================================================
    //  SCROLL PROGRESS
    // ======================================================
    initScrollProgress() {
        const fill = document.getElementById('scroll-progress-fill');
        if (!fill) return;
        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            fill.style.width = progress + '%';
        });
    },
    
    // ======================================================
    //  RIPPLE EFFECT
    // ======================================================
    initRipple() {
        document.querySelectorAll('.ripple').forEach(el => {
            el.addEventListener('click', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const size = Math.max(rect.width, rect.height) * 1.5;
                const ripple = document.createElement('div');
                ripple.className = 'ripple-effect';
                ripple.style.cssText = \`left:\${x - size/2}px;top:\${y - size/2}px;width:\${size}px;height:\${size}px;\`;
                el.appendChild(ripple);
                setTimeout(() => ripple.remove(), 600);
            });
        });
    },
    
    // ======================================================
    //  COUNTER ANIMATION
    // ======================================================
    animateCounter(el, target, duration = 1500) {
        if (!el) return;
        const start = performance.now();
        const animate = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target);
            if (progress < 1) requestAnimationFrame(animate);
            else el.textContent = target;
        };
        requestAnimationFrame(animate);
    },
    
    // ======================================================
    //  INIT ALL ENHANCEMENTS
    // ======================================================
    initEnhancements() {
        setTimeout(() => {
            this.initScrollReveal();
            this.initBackToTop();
            this.initMagnetic();
            this.initCardGlow();
            this.initScrollProgress();
            this.initRipple();
        }, 200);
    },
};

// Extend init to call enhancements
const originalInit = app.init;
app.init = async function() {
    await originalInit.call(this);
    this.initEnhancements();
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => app.init());`;

        const fixedJS = before + missingCode;
        fs.writeFileSync(jsPath, fixedJS, 'utf8');
        console.log('JS: Fixed truncated collisionPhase and added missing functions!');
    }
} else {
    console.log('JS: Checking if file is complete...');
    // Check if the file has the essential closing parts
    if (!js.includes('initEnhancements')) {
        console.log('JS: Seems incomplete, checking...');
        if (js.includes('collisionInterval') && !js.includes('setupBodyTooltips')) {
            console.log('JS: Adding missing functions at end');
            // Add missing functions
            js += `
    resetCollision() {
        if (this.collisionInterval) { clearInterval(this.collisionInterval); this.collisionInterval = null; }
        this.collisionRunning = false; this.collisionPhase = '';
        const ball1 = document.getElementById('ball-1');
        const ball2 = document.getElementById('ball-2');
        if (ball1) { ball1.style.left = '20px'; ball1.style.boxShadow = ''; ball1.style.transition = ''; }
        if (ball2) { ball2.style.left = '340px'; ball2.style.boxShadow = ''; ball2.style.transition = ''; }
        const sim = document.querySelector('.collision-sim');
        if (sim) sim.querySelectorAll('.collision-flash, .collision-particle').forEach(el => el.remove());
        this.updateCollisionInfo();
    },
    
    setupBodyTooltips() {
        const svg = document.querySelector('.human-body-svg-container svg');
        if (!svg) return;
        let tooltip = document.querySelector('.body-svg-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.className = 'body-svg-tooltip';
            document.querySelector('.human-body-svg-container')?.appendChild(tooltip);
        }
        const orgNames = {
            'brain': '🧠 Não bộ', 'heart': '❤️ Tim', 'lungs': '🫁 Phổi',
            'stomach': 'Dạ dày', 'liver': 'Gan', 'kidneys': 'Thận',
            'intestines': 'Ruột', 'spine': 'Cột sống', 'bones': 'Xương',
            'muscles': 'Cơ bắp', 'nerves': 'Dây thần kinh', 'bladder': 'Bàng quang'
        };
        svg.querySelectorAll('.organ').forEach(org => {
            org.addEventListener('mouseenter', (e) => {
                const name = orgNames[org.id] || org.getAttribute('data-name') || org.id;
                if (tooltip) { tooltip.textContent = name; tooltip.classList.add('show');
                    const rect = org.getBoundingClientRect();
                    const container = document.querySelector('.human-body-svg-container');
                    if (container) { const cRect = container.getBoundingClientRect();
                        tooltip.style.left = (rect.left - cRect.left + rect.width/2 - tooltip.offsetWidth/2) + 'px';
                        tooltip.style.top = (rect.top - cRect.top - tooltip.offsetHeight - 8) + 'px'; }
                }
            });
            org.addEventListener('mouseleave', () => { if (tooltip) tooltip.classList.remove('show'); });
        });
    },
    
    setupKeyboard() {
        document.addEventListener('keydown', (e) => {
            if (document.getElementById('quiz-container')?.style.display !== 'none') {
                if (e.key === 'ArrowRight' || e.key === 'Enter') {
                    const nextBtn = document.getElementById('btn-quiz-next');
                    if (nextBtn && nextBtn.style.display !== 'none' && !nextBtn.disabled) { e.preventDefault(); this.nextQuestion(); }
                } else if (e.key === 'ArrowLeft') {
                    const prevBtn = document.getElementById('btn-quiz-prev');
                    if (prevBtn && prevBtn.style.display !== 'none') { e.preventDefault(); this.prevQuestion(); }
                } else if (e.key >= '1' && e.key <= '4') {
                    const idx = parseInt(e.key) - 1;
                    const options = document.querySelectorAll('.quiz-option:not(.disabled)');
                    if (options[idx]) { e.preventDefault(); options[idx].click(); }
                }
            }
        });
    },
    
    quizTimerInterval: null, quizTimerSeconds: 0,
    startQuizTimer() {
        this.stopQuizTimer(); this.quizTimerSeconds = 0;
        const timerEl = document.getElementById('quiz-timer');
        if (!timerEl) return; timerEl.style.display = 'flex';
        this.quizTimerInterval = setInterval(() => {
            this.quizTimerSeconds++;
            const mins = Math.floor(this.quizTimerSeconds / 60);
            const secs = this.quizTimerSeconds % 60;
            if (timerEl) {
                timerEl.textContent = '⏱ ' + mins.toString().padStart(2,'0') + ':' + secs.toString().padStart(2,'0');
                if (this.quizTimerSeconds > 600) timerEl.className = 'quiz-timer danger';
                else if (this.quizTimerSeconds > 300) timerEl.className = 'quiz-timer warning';
                else timerEl.className = 'quiz-timer';
            }
        }, 1000);
    },
    stopQuizTimer() { if (this.quizTimerInterval) { clearInterval(this.quizTimerInterval); this.quizTimerInterval = null; } },
    
    renderChapterProgress() {
        const container = document.getElementById('quiz-chapter-progress');
        if (!container) return;
        const questions = this.state.questions;
        if (!questions?.length) return;
        const idx = this.state.currentQuestionIndex;
        const answered = this.state.userAnswers;
        container.innerHTML = questions.map((q, i) => {
            let cls = 'quiz-chapter-dot';
            if (i === idx) cls += ' current';
            if (answered[q.id] !== undefined) cls += ' answered';
            if (this.state.quizSubmitted) cls += ' submitted';
            return \`<div class="\${cls}" title="Câu \${i + 1}"></div>\`;
        }).join('');
    },
    
    renderPTLegend() {
        const legend = document.getElementById('pt-legend');
        if (!legend) return;
        const categories = [
            { key: 'noble-gas', label: 'Khí hiếm', cls: 'el-noble-gas' },
            { key: 'alkali-metal', label: 'Kim loại kiềm', cls: 'el-alkali-metal' },
            { key: 'alkaline-earth', label: 'Kiềm thổ', cls: 'el-alkaline-earth' },
            { key: 'transition', label: 'Chuyển tiếp', cls: 'el-transition' },
            { key: 'post-transition', label: 'Kim loại yếu', cls: 'el-post-transition' },
            { key: 'metalloid', label: 'Á kim', cls: 'el-metalloid' },
            { key: 'nonmetal', label: 'Phi kim', cls: 'el-nonmetal' },
            { key: 'halogen', label: 'Halogen', cls: 'el-halogen' },
            { key: 'lanthanide', label: 'Lanthanide', cls: 'el-lanthanide' },
            { key: 'actinide', label: 'Actinide', cls: 'el-actinide' },
        ];
        legend.innerHTML = categories.map(c => \`<div class="pt-legend-item" onclick="app.filterPT('\${c.key}')"><div class="pt-legend-dot \${c.cls}"></div>\${c.label}</div>\`).join('') + '<div class="pt-legend-item" onclick="app.filterPT(\'all\')" style="font-weight:700;color:var(--text)">🔄 Tất cả</div>';
    },
    
    filterPT(category) {
        document.querySelectorAll('.pt-legend-item').forEach(el => el.style.opacity = category === 'all' || el.textContent.trim() === 'Tất cả' ? '1' : '0.5');
        document.querySelectorAll('.element-cell:not(.empty)').forEach(el => {
            el.classList.toggle('hidden', category !== 'all' && el.dataset.category !== category);
        });
        document.querySelectorAll('.pt-filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === category);
        });
    },
    
    searchPT(query) {
        const q = query.toLowerCase().trim();
        document.querySelectorAll('.element-cell:not(.empty)').forEach(el => {
            if (!q) { el.classList.remove('hidden'); return; }
            const symbol = el.dataset.symbol?.toLowerCase() || '';
            const name = el.dataset.name?.toLowerCase() || '';
            const z = el.dataset.z || '';
            el.classList.toggle('hidden', !symbol.includes(q) && !name.includes(q) && !z.includes(q));
        });
    },
    
    initScrollReveal() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    if (entry.target.classList.contains('stagger-children')) {
                        entry.target.querySelectorAll(':scope > *').forEach((child, i) => {
                            child.style.setProperty('--stagger-delay', (i * 0.08) + 's');
                            child.classList.add('stagger-in');
                        });
                    }
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
        document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale, .stagger-children').forEach(el => observer.observe(el));
    },
    
    initBackToTop() {
        window.addEventListener('scroll', () => {
            const btn = document.getElementById('back-to-top');
            if (btn) btn.classList.toggle('show', window.scrollY > 400);
        });
    },
    scrollToTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); },
    
    initMagnetic() {
        document.querySelectorAll('.magnetic').forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                el.style.transform = \`translate(\${x * 0.3}px, \${y * 0.3}px)\`;
            });
            el.addEventListener('mouseleave', () => { el.style.transform = ''; });
        });
    },
    
    initCardGlow() {
        document.querySelectorAll('.card-glow').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                card.style.setProperty('--mouse-x', x + '%');
                card.style.setProperty('--mouse-y', y + '%');
            });
        });
    },
    
    initScrollProgress() {
        const fill = document.getElementById('scroll-progress-fill');
        if (!fill) return;
        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            fill.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + '%';
        });
    },
    
    initRipple() {
        document.querySelectorAll('.ripple').forEach(el => {
            el.addEventListener('click', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left, y = e.clientY - rect.top;
                const size = Math.max(rect.width, rect.height) * 1.5;
                const ripple = document.createElement('div');
                ripple.className = 'ripple-effect';
                ripple.style.cssText = \`left:\${x - size/2}px;top:\${y - size/2}px;width:\${size}px;height:\${size}px;\`;
                el.appendChild(ripple);
                setTimeout(() => ripple.remove(), 600);
            });
        });
    },
    
    animateCounter(el, target, duration = 1500) {
        if (!el) return;
        const start = performance.now();
        const animate = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target);
            if (progress < 1) requestAnimationFrame(animate);
            else el.textContent = target;
        };
        requestAnimationFrame(animate);
    },
    
    initEnhancements() {
        setTimeout(() => {
            this.initScrollReveal();
            this.initBackToTop();
            this.initMagnetic();
            this.initCardGlow();
            this.initScrollProgress();
            this.initRipple();
        }, 200);
    },
};

// Extend init
const origInit = app.init;
app.init = async function() {
    await origInit.call(this);
    this.initEnhancements();
};

document.addEventListener('DOMContentLoaded', () => app.init());`;
            fs.writeFileSync(jsPath, js, 'utf8');
            console.log('JS: Fixed! Added all missing functions.');
        } else {
            console.log('JS: File appears complete.');
        }
    }
}

console.log('\\n✅ Fix complete! Both files repaired.');
console.log('📁 CSS:', cssPath);
console.log('📁 JS:', jsPath);
