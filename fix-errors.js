const fs = require('fs');
const path = require('path');

const cssFile = path.join(__dirname, 'public', 'css', 'style.css');
const jsFile = path.join(__dirname, 'public', 'js', 'app.js');

// ============ FIX CSS ============
let css = fs.readFileSync(cssFile, 'utf8');
console.log('CSS file length:', css.length);

// Fix: replace 'backgrou' at end of the incomplete property
// The current ending is: `.element-cell:not(.empty)::after { ... backgrou`
// We need to complete it properly
const cssFix = `
    background: radial-gradient(circle at center, rgba(99,102,241,0.12) 0%, transparent 70%);
    opacity: 0;
    transition: opacity 0.3s ease;
    z-index: -1;
    pointer-events: none;
}
.element-cell:not(.empty):hover::after {
    opacity: 1;
}
`;

// Only fix if the CSS file ends with 'backgrou'
if (css.endsWith('backgrou') || css.endsWith('backgrou\n') || css.trimEnd().endsWith('backgrou')) {
    // Remove trailing 'backgrou' and append proper CSS
    const idx = css.lastIndexOf('backgrou');
    if (idx !== -1) {
        css = css.substring(0, idx) + cssFix;
        fs.writeFileSync(cssFile, css, 'utf8');
        console.log('✅ CSS fixed successfully!');
        console.log('New CSS file length:', css.length);
        console.log('Last 100 chars:', JSON.stringify(css.slice(-100)));
    }
} else {
    console.log('⚠️ CSS does not end with "backgrou", checking for pattern...');
    // Check if the file contains the incomplete pattern
    const idx = css.indexOf('backgrou\n');
    if (idx !== -1) {
        const before = css.substring(0, idx);
        const after = css.substring(idx);
        console.log('Found "backgrou" at index', idx);
        console.log('Context before:', JSON.stringify(css.substring(Math.max(0, idx-50), idx)));
        console.log('Context after:', JSON.stringify(after.substring(0, 20)));
    }
}

// ============ FIX APP.JS ============
let js = fs.readFileSync(jsFile, 'utf8');
console.log('\nJS file length:', js.length);
console.log('Last 200 chars:', JSON.stringify(js.slice(-200)));

// Fix the truncated collisionPhase code
const truncatedPattern = `} else if (this.collisionPhase ===`;
const jsReplacement = `} else if (this.collisionPhase === 'separate') {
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
    //  PERIODIC TABLE SEARCH & CATEGORY FILTER
    // ======================================================
    ptSearchTimeout: null,
    ptFilterElements(query) {
        if (this.ptSearchTimeout) clearTimeout(this.ptSearchTimeout);
        this.ptSearchTimeout = setTimeout(() => {
            const q = query.toLowerCase().trim();
            const cells = document.querySelectorAll('.element-cell:not(.empty)');
            cells.forEach(cell => {
                const symbol = cell.dataset.symbol?.toLowerCase() || '';
                const name = cell.dataset.name?.toLowerCase() || '';
                const match = !q || symbol.includes(q) || name.includes(q);
                cell.classList.toggle('hidden', !match && q !== '');
            });
        }, 150);
    },
    ptFilterCategory(category) {
        document.querySelectorAll('.pt-filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category || (category === 'all' && btn.dataset.category === 'all'));
        });
        const cells = document.querySelectorAll('.element-cell:not(.empty)');
        cells.forEach(cell => {
            if (category === 'all') {
                cell.classList.remove('hidden');
            } else {
                cell.classList.toggle('hidden', cell.dataset.category !== category);
            }
        });
    },
    renderPTLegend() {
        const legend = document.getElementById('pt-legend');
        if (!legend) return;
        const cats = [
            { key: 'noble-gas', label: 'Khí hiếm', color: '#7B61FF' },
            { key: 'alkali-metal', label: 'Kim loại kiềm', color: '#FF6B6B' },
            { key: 'alkaline-earth', label: 'Kiềm thổ', color: '#FF9F43' },
            { key: 'transition', label: 'Chuyển tiếp', color: '#54A0FF' },
            { key: 'post-transition', label: 'Kim loại yếu', color: '#5F27CD' },
            { key: 'metalloid', label: 'Á kim', color: '#1DD1A1' },
            { key: 'nonmetal', label: 'Phi kim', color: '#48DBFB' },
            { key: 'halogen', label: 'Halogen', color: '#F368E0' },
            { key: 'lanthanide', label: 'Lanthanide', color: '#FFC312' },
            { key: 'actinide', label: 'Actinide', color: '#ED4C67' },
        ];
        legend.innerHTML = cats.map(c => `
            <div class="pt-legend-item" onclick="app.ptFilterCategory('${c.key}')">
                <span class="pt-legend-dot" style="background:${c.color}"></span>
                ${c.label}
            </div>
        `).join('');
    },

    setupBodyTooltips() {
        const svg = document.querySelector('.human-body-svg-container svg');
        if (!svg) return;
        svg.querySelectorAll('.organ').forEach(el => {
            el.addEventListener('mouseenter', (e) => {
                const name = el.getAttribute('data-name') || el.getAttribute('id') || '';
                const system = el.getAttribute('data-system') || '';
                if (name && system) {
                    this.showBodyTooltip(e, name, system);
                }
            });
            el.addEventListener('mouseleave', () => this.hideBodyTooltip());
        });
    },

    bodyTooltipEl: null,
    showBodyTooltip(e, name, system) {
        if (!this.bodyTooltipEl) {
            this.bodyTooltipEl = document.createElement('div');
            this.bodyTooltipEl.className = 'body-svg-tooltip';
            document.querySelector('.human-body-svg-container')?.appendChild(this.bodyTooltipEl);
        }
        const sysNames = {
            'xương': '🦴', 'cơ': '💪', 'tuần hoàn': '❤️', 'hô hấp': '🫁',
            'tiêu hóa': '🍽️', 'thần kinh': '🧠', 'bài tiết': '🔬',
            'nội tiết': '🧪', 'sinh dục': '👶', 'bạch huyết': '🛡️'
        };
        this.bodyTooltipEl.innerHTML = `<strong>${name}</strong><br><span style="font-size:12px;opacity:0.7">${sysNames[system] || ''} ${system}</span>`;
        this.bodyTooltipEl.classList.add('show');
        const rect = document.querySelector('.human-body-svg-container')?.getBoundingClientRect();
        if (rect && e.clientX && e.clientY) {
            this.bodyTooltipEl.style.left = (e.clientX - rect.left + 12) + 'px';
            this.bodyTooltipEl.style.top = (e.clientY - rect.top - 10) + 'px';
        }
    },
    hideBodyTooltip() {
        if (this.bodyTooltipEl) {
            this.bodyTooltipEl.classList.remove('show');
        }
    },

    // ======================================================
    //  QUIZ TIMER
    // ======================================================
    quizTimerInterval: null,
    quizTimeLeft: 0,
    startQuizTimer() {
        if (this.quizTimerInterval) { clearInterval(this.quizTimerInterval); }
        const questions = this.state.questions;
        this.quizTimeLeft = questions.length * 30; // 30 seconds per question
        this.updateQuizTimerDisplay();
        this.quizTimerInterval = setInterval(() => {
            this.quizTimeLeft--;
            this.updateQuizTimerDisplay();
            if (this.quizTimeLeft <= 0) {
                clearInterval(this.quizTimerInterval);
                this.quizTimerInterval = null;
                if (!this.state.quizSubmitted) {
                    alert('⏰ Hết giờ!');
                    this.submitQuiz();
                }
            }
        }, 1000);
    },
    updateQuizTimerDisplay() {
        const timer = document.getElementById('quiz-timer');
        if (!timer) return;
        const mins = Math.floor(this.quizTimeLeft / 60);
        const secs = this.quizTimeLeft % 60;
        timer.textContent = `⏱ ${mins}:${secs.toString().padStart(2, '0')}`;
        timer.classList.remove('warning', 'danger');
        if (this.quizTimeLeft <= 30) timer.classList.add('danger');
        else if (this.quizTimeLeft <= 60) timer.classList.add('warning');
    },

    renderChapterProgress() {
        const container = document.getElementById('quiz-chapter-progress');
        if (!container) return;
        const questions = this.state.questions;
        const currentIdx = this.state.currentQuestionIndex;
        const answered = this.state.userAnswers;
        const isSubmitted = this.state.quizSubmitted;
        container.innerHTML = questions.map((q, i) => {
            let cls = 'quiz-chapter-dot';
            if (isSubmitted) cls += ' submitted';
            else if (answered[q.id] !== undefined) cls += ' answered';
            if (i === currentIdx) cls += ' current';
            return `<div class="${cls}" onclick="${!isSubmitted ? `app.goToQuestion(${i})` : ''}" style="cursor:${!isSubmitted ? 'pointer' : 'default'}"></div>`;
        }).join('');
    },

    goToQuestion(idx) {
        if (this.state.quizSubmitted) return;
        if (idx >= 0 && idx < this.state.questions.length) {
            this.state.currentQuestionIndex = idx;
            this.renderQuestion();
        }
    },

    setupKeyboard() {
        document.addEventListener('keydown', (e) => {
            if (this.state.currentPage === 'home') return;

            // Quiz navigation
            const quizContainer = document.getElementById('quiz-container');
            if (quizContainer && quizContainer.style.display !== 'none' && !this.state.quizSubmitted) {
                if (e.key === 'ArrowRight' || e.key === 'Enter') {
                    const nextBtn = document.getElementById('btn-quiz-next');
                    if (nextBtn && nextBtn.style.display !== 'none' && !nextBtn.disabled) {
                        this.nextQuestion();
                        e.preventDefault();
                    }
                }
                if (e.key === 'ArrowLeft') {
                    const prevBtn = document.getElementById('btn-quiz-prev');
                    if (prevBtn && prevBtn.style.display !== 'none') {
                        this.prevQuestion();
                        e.preventDefault();
                    }
                }
                // Number keys for options
                if (['1','2','3','4'].includes(e.key)) {
                    const idx = parseInt(e.key) - 1;
                    const q = this.state.questions[this.state.currentQuestionIndex];
                    if (q && q.dapAn && idx < q.dapAn.length) {
                        this.selectAnswer(q.id, idx);
                        e.preventDefault();
                    }
                }
                // Ctrl+Enter to submit
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    const submitBtn = document.getElementById('btn-quiz-submit');
                    if (submitBtn && submitBtn.style.display !== 'none' && !submitBtn.disabled) {
                        this.submitQuiz();
                        e.preventDefault();
                    }
                }
            }
        });
    },

    // ======================================================
    //  SCROLL REVEAL
    // ======================================================
    scrollRevealObserver: null,
    initScrollReveal() {
        if (this.scrollRevealObserver) this.scrollRevealObserver.disconnect();
        this.scrollRevealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    // Add stagger delay to children
                    const children = entry.target.querySelectorAll('.stagger-item');
                    children.forEach((child, i) => {
                        setTimeout(() => child.classList.add('visible'), i * 80);
                    });
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
        document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale').forEach(el => {
            this.scrollRevealObserver.observe(el);
        });
    },

    // ======================================================
    //  BACK TO TOP
    // ======================================================
    initBackToTop() {
        const btn = document.getElementById('back-to-top');
        if (!btn) return;
        window.addEventListener('scroll', () => {
            btn.classList.toggle('show', window.scrollY > 400);
        });
    },

    // ======================================================
    //  CURSOR GLOW
    // ======================================================
    initCursorGlow() {
        const glow = document.querySelector('.cursor-glow');
        if (!glow) return;
        document.addEventListener('mousemove', (e) => {
            glow.style.left = e.clientX + 'px';
            glow.style.top = e.clientY + 'px';
        });
    },

    // ======================================================
    //  INIT ENHANCEMENTS
    // ======================================================
    initEnhancements() {
        this.initScrollReveal();
        this.initBackToTop();
        this.initCursorGlow();
    },
};

// Export for modules if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = app;
}
`;

if (js.endsWith('collisionPhase ===') || js.endsWith('collisionPhase ===\n') || js.trimEnd().endsWith('collisionPhase ===')) {
    const idx = js.lastIndexOf('} else if (this.collisionPhase ===');
    if (idx !== -1) {
        js = js.substring(0, idx) + jsReplacement;
        fs.writeFileSync(jsFile, js, 'utf8');
        console.log('✅ JS fixed successfully!');
        console.log('New JS file length:', js.length);
        console.log('Last 100 chars:', JSON.stringify(js.slice(-100)));
    } else {
        console.log('⚠️ Could not find the truncated pattern exactly');
        // Try to find any incomplete collisionPhase
        const idx2 = js.lastIndexOf('collisionPhase ===');
        if (idx2 !== -1) {
            console.log('Found "collisionPhase ===" at index', idx2);
            console.log('Context:', JSON.stringify(js.substring(Math.max(0, idx2-30), idx2+20)));
        } else {
            console.log('Could not find "collisionPhase ===" at all');
        }
    }
} else {
    console.log('⚠️ JS does not end with "collisionPhase ==="');
    console.log('Last 150 chars:', JSON.stringify(js.slice(-150)));
}

console.log('\n=== DONE ===');
