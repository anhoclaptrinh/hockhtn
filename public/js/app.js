/* ============================================
   Học Tập Khoa Học Tự Nhiên - THCS
   V3.0 - Siêu nâng cấp
   Bảng tuần hoàn + Giải phẫu người + 8 Thí nghiệm
   ============================================ */

const app = {
    // --- State ---
    state: {
        currentPage: 'home',
        currentSubject: null,
        currentGrade: '6',
        subjectData: null,
        questions: [],
        currentQuestionIndex: 0,
        userAnswers: {},
        quizSubmitted: false,
        subjects: [],
    },

    subjectColors: {
        'hoa-hoc': { primary: '#3B82F6', light: '#DBEAFE', gradient: 'linear-gradient(135deg, #DBEAFE, #EFF6FF)', darkGradient: 'linear-gradient(135deg, #1e3a5f, #1a2332)' },
        'vat-ly': { primary: '#EC4899', light: '#FCE7F3', gradient: 'linear-gradient(135deg, #FCE7F3, #FFF1F2)', darkGradient: 'linear-gradient(135deg, #4a1942, #1a2332)' },
        'sinh-hoc': { primary: '#10B981', light: '#D1FAE5', gradient: 'linear-gradient(135deg, #D1FAE5, #ECFDF5)', darkGradient: 'linear-gradient(135deg, #064e3b, #1a2332)' },
    },

    // ======================================================
    //  THEME
    // ======================================================
    toggleTheme() {
        const html = document.documentElement;
        const current = html.getAttribute('data-theme') || 'light';
        const next = current === 'light' ? 'dark' : 'light';
        html.setAttribute('data-theme', next);
        localStorage.setItem('khtn-theme', next);
        const btn = document.getElementById('theme-toggle');
        if (btn) btn.textContent = next === 'dark' ? '☀️' : '🌓';
    },

    loadTheme() {
        const saved = localStorage.getItem('khtn-theme') || 'light';
        document.documentElement.setAttribute('data-theme', saved);
    },

    // ======================================================
    //  PARTICLES BACKGROUND
    // ======================================================
    particlesCanvas: null,
    particlesCtx: null,
    particles: [],
    particlesRunning: false,

    initParticles() {
        this.particlesCanvas = document.getElementById('particles-canvas');
        if (!this.particlesCanvas) return;
        this.particlesCtx = this.particlesCanvas.getContext('2d');
        this.resizeParticles();
        window.addEventListener('resize', () => this.resizeParticles());
        this.particles = [];
        const count = Math.min(80, Math.floor(window.innerWidth / 15));
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.particlesCanvas.width,
                y: Math.random() * this.particlesCanvas.height,
                vx: (Math.random() - 0.5) * 0.8,
                vy: (Math.random() - 0.5) * 0.8,
                r: Math.random() * 3 + 1,
                alpha: Math.random() * 0.3 + 0.1,
            });
        }
        this.particlesRunning = true;
        this.animateParticles();
    },

    resizeParticles() {
        if (!this.particlesCanvas) return;
        this.particlesCanvas.width = window.innerWidth;
        this.particlesCanvas.height = window.innerHeight;
    },

    animateParticles() {
        if (!this.particlesRunning || !this.particlesCtx) return;
        const ctx = this.particlesCtx;
        const w = this.particlesCanvas.width;
        const h = this.particlesCanvas.height;
        ctx.clearRect(0, 0, w, h);

        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const color = isDark ? '255,255,255' : '99,102,241';

        for (const p of this.particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > w) p.vx *= -1;
            if (p.y < 0 || p.y > h) p.vy *= -1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${color},${p.alpha})`;
            ctx.fill();
        }

        // Draw connections
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    ctx.strokeStyle = `rgba(${color},${0.08 * (1 - dist / 120)})`;
                    ctx.lineWidth = 0.6;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(() => this.animateParticles());
    },

    // ======================================================
    //  INIT
    // ======================================================
    async init() {
        this.loadTheme();
        document.querySelector('.loading-screen').classList.add('hidden');
        this.renderHeader();
        this.initParticles();
        this.setupKeyboard();
        await this.loadSubjects();
        this.navigate('home');
    },

    // ======================================================
    //  API
    // ======================================================
    async apiFetch(url, options = {}) {
        try {
            const res = await fetch(url, {
                headers: { 'Content-Type': 'application/json', ...options.headers },
                ...options
            });
            if (!res.ok) throw new Error('API error');
            return await res.json();
        } catch (e) {
            console.error('API Error:', e);
            return null;
        }
    },

    async loadSubjects() {
        const data = await this.apiFetch('/api/mon-hoc');
        if (data) this.state.subjects = data;
    },

    async loadSubject(slug) {
        this.state.currentSubject = slug;
        const data = await this.apiFetch(`/api/mon-hoc/${slug}`);
        if (data) this.state.subjectData = data;
        return data;
    },

    async loadQuestions(slug, lop) {
        const data = await this.apiFetch(`/api/mon-hoc/${slug}/lop/${lop}`);
        if (data) this.state.questions = data.questions || [];
        return data;
    },

    // ======================================================
    //  NAVIGATION
    // ======================================================
    navigate(page) {
        this.state.currentPage = page;
        document.querySelectorAll('[data-nav]').forEach(el => {
            el.classList.toggle('active', el.dataset.nav === page || 
                (page.startsWith('mon-hoc/') && el.dataset.nav === page.split('/')[1]));
        });
        if (page === 'home') {
            this.renderHome();
        } else if (page.startsWith('mon-hoc/')) {
            this.renderSubject(page.replace('mon-hoc/', ''));
        }
    },

    toggleMenu() {
        document.getElementById('header-nav')?.classList.toggle('open');
        document.querySelector('.menu-toggle')?.classList.toggle('active');
    },

    selectGrade(grade) {
        this.state.currentGrade = grade;
        document.querySelectorAll('#grade-tabs .grade-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.grade === grade);
        });
        this.renderSubjectCards();
    },

    async selectSubjectGrade(grade) {
        this.state.currentGrade = grade;
        document.querySelectorAll('#subject-grade-tabs .grade-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.grade === grade);
        });
        await this.loadQuestions(this.state.currentSubject, grade);
        this.renderChapters();
        this.state.currentQuestionIndex = 0;
        this.state.userAnswers = {};
        this.state.quizSubmitted = false;
        const qc = document.getElementById('quiz-container');
        const qr = document.getElementById('quiz-result');
        const qi = document.getElementById('quiz-intro');
        if (qc) qc.style.display = 'none';
        if (qr) qr.style.display = 'none';
        if (qi) qi.style.display = 'block';
    },

    switchSubjectTab(tab) {
        document.querySelectorAll('.sub-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.tab === tab);
        });
        document.querySelectorAll('.content-section').forEach(s => {
            s.style.display = 'none';
        });
        const tabEl = document.getElementById(`tab-${tab}`);
        if (tabEl) tabEl.style.display = 'block';

        if (tab === 'baitap') this.renderQuizIntro();
        if (tab === 'thinghiem') this.renderExperiments();
        if (tab === 'bangtuanhoan') this.renderPeriodicTable();
        if (tab === 'giaiphau') this.renderHumanBody();
    },

    // ======================================================
    //  HEADER
    // ======================================================
    renderHeader() {
        const tpl = document.getElementById('header-tpl');
        const clone = tpl.content.cloneNode(true);
        const existing = document.querySelector('.header');
        if (existing) existing.remove();
        document.getElementById('app').prepend(clone);

        // Set theme button text
        const theme = document.documentElement.getAttribute('data-theme');
        const btn = document.getElementById('theme-toggle');
        if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌓';

        window.addEventListener('scroll', () => {
            document.querySelector('.header')?.classList.toggle('scrolled', window.scrollY > 10);
        });
    },

    // ======================================================
    //  HOME
    // ======================================================
    renderHome() {
        const mainContainer = document.getElementById('app');
        const oldMain = mainContainer.querySelector('.main-content');
        if (oldMain) oldMain.remove();
        const tpl = document.getElementById('home-tpl');
        const clone = tpl.content.cloneNode(true);
        const header = mainContainer.querySelector('.header');
        if (header) header.after(clone);
        else mainContainer.appendChild(clone);
        this.renderSubjectCards();
    },

    renderSubjectCards() {
        const container = document.getElementById('subject-cards');
        if (!container) return;
        const grade = this.state.currentGrade;
        const cards = this.state.subjects
            .filter(s => s.lops.some(l => l.lop === grade))
            .map(subject => {
                const lopData = subject.lops.find(l => l.lop === grade);
                const color = this.subjectColors[subject.slug]?.primary || '#6366F1';
                const iconMap = { 'hoa-hoc': '🧪', 'vat-ly': '⚡', 'sinh-hoc': '🧬' };
                return `
                    <div class="subject-card fade-in" data-color="${color}" onclick="app.navigate('mon-hoc/${subject.slug}')" style="animation-delay: ${Math.random() * 0.2}s">
                        <span class="subject-card-icon">${iconMap[subject.slug] || subject.bieuTuong}</span>
                        <h2 class="subject-card-name" style="color: ${color}">${subject.ten}</h2>
                        <p class="subject-card-desc">${subject.gioiThieu}</p>
                        <div class="subject-card-stats">
                            <div class="subject-card-stat">
                                <span class="stat-num">${lopData?.soChuong || 0}</span>
                                <span class="stat-label">Chương</span>
                            </div>
                            <div class="subject-card-stat">
                                <span class="stat-num">${lopData?.soCauHoi || 0}</span>
                                <span class="stat-label">Câu hỏi</span>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        container.innerHTML = cards || '<p style="text-align:center;color:var(--text-secondary);padding:40px">Đang tải dữ liệu...</p>';
    },

    // ======================================================
    //  SUBJECT PAGE
    // ======================================================
    async renderSubject(slug) {
        const mainContainer = document.getElementById('app');
        const oldMain = mainContainer.querySelector('.main-content');
        if (oldMain) oldMain.remove();
        const tpl = document.getElementById('subject-tpl');
        const clone = tpl.content.cloneNode(true);
        const header = mainContainer.querySelector('.header');
        if (header) header.after(clone);
        else mainContainer.appendChild(clone);

        const data = await this.loadSubject(slug);
        if (!data) {
            const title = document.getElementById('subject-title');
            if (title) title.textContent = 'Không tìm thấy môn học';
            return;
        }

        const colors = this.subjectColors[slug] || { primary: '#6366F1', gradient: '#F8FAFC' };
        const iconEl = document.getElementById('subject-icon');
        const titleEl = document.getElementById('subject-title');
        const descEl = document.getElementById('subject-desc');
        const heroEl = document.getElementById('subject-hero');
        if (iconEl) iconEl.textContent = data.bieuTuong;
        if (titleEl) { titleEl.textContent = data.ten; titleEl.style.color = colors.primary; }
        if (descEl) descEl.textContent = data.gioiThieu;
        if (heroEl) heroEl.style.background = colors.gradient;

        // Show special tabs based on subject
        const expTab = document.getElementById('thi-nghiem-tab');
        const ptTab = document.getElementById('bang-tuan-hoan-tab');
        const gpTab = document.getElementById('giai-phau-tab');

        if (expTab) expTab.style.display = slug === 'vat-ly' ? 'flex' : 'none';
        if (ptTab) ptTab.style.display = slug === 'hoa-hoc' ? 'flex' : 'none';
        if (gpTab) gpTab.style.display = slug === 'sinh-hoc' ? 'flex' : 'none';

        document.querySelectorAll('#subject-grade-tabs .grade-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.grade === this.state.currentGrade);
        });

        this.switchSubjectTab('hoc');
        await this.loadQuestions(slug, this.state.currentGrade);
        this.renderChapters();
    },

    renderChapters() {
        const container = document.getElementById('chapters-container');
        if (!container) return;
        const slug = this.state.currentSubject;
        const grade = this.state.currentGrade;
        const subject = this.state.subjectData;
        const colors = this.subjectColors[slug] || { primary: '#6366F1' };

        if (!subject?.lops?.[grade]) {
            container.innerHTML = '<p style="text-align:center;color:var(--text-secondary);padding:40px">Chưa có nội dung cho lớp này</p>';
            return;
        }

        const chapters = subject.lops[grade].chuong || [];
        container.innerHTML = chapters.map((ch, i) => `
            <div class="chapter-card fade-in" style="animation-delay: ${i * 0.1}s">
                <div class="chapter-header">
                    <div class="chapter-number" style="background: ${colors.primary}">${i + 1}</div>
                    <h3 class="chapter-title">${ch.ten}</h3>
                </div>
                ${ch.baiHoc?.length ? `
                    <div class="chapter-lessons">
                        ${ch.baiHoc.map((b, bi) => `
                            <div class="lesson-card fade-in" style="animation-delay: ${(i * 0.1) + (bi * 0.05)}s">
                                <div class="lesson-header">
                                    <span class="lesson-icon">${b.hinhAnh || '📖'}</span>
                                    <span class="lesson-title" style="color: ${colors.primary}">${b.tieuDe}</span>
                                </div>
                                <div class="lesson-content">${b.noiDung}</div>
                            </div>
                        `).join('')}
                    </div>
                ` : '<p style="font-size:14px;color:var(--text-light);padding-left:52px">Nội dung đang được cập nhật...</p>'}
            </div>
        `).join('');
    },

    renderQuizIntro() {
        const questions = this.state.questions;
        const colors = this.subjectColors[this.state.currentSubject] || { primary: '#6366F1' };
        const intro = document.getElementById('quiz-intro');
        if (!intro) return;
        intro.innerHTML = `
            <h2>📝 Làm bài tập trắc nghiệm</h2>
            <p>Có <strong style="color:${colors.primary}">${questions.length}</strong> câu hỏi cho lớp <strong>${this.state.currentGrade}</strong>. Hãy trả lời đúng nhiều nhất có thể!</p>
            <button class="btn-start-quiz" onclick="app.startQuiz()" style="background: linear-gradient(135deg, ${colors.primary}, #7C3AED)">
                🚀 Bắt đầu làm bài
            </button>
        `;
    },

    // ======================================================
    //  QUIZ
    // ======================================================
    startQuiz() {
        const questions = this.state.questions;
        if (!questions || questions.length === 0) {
            alert('Chưa có câu hỏi cho lớp này!');
            return;
        }
        this.state.currentQuestionIndex = 0;
        this.state.userAnswers = {};
        this.state.quizSubmitted = false;
        const intro = document.getElementById('quiz-intro');
        const result = document.getElementById('quiz-result');
        const container = document.getElementById('quiz-container');
        if (intro) intro.style.display = 'none';
        if (result) result.style.display = 'none';
        if (container) container.style.display = 'block';
        this.startQuizTimer();
        this.renderChapterProgress();
        this.renderQuestion();
    },

    renderQuestion() {
        const questions = this.state.questions;
        if (!questions.length) return;
        const idx = this.state.currentQuestionIndex;
        const q = questions[idx];
        const total = questions.length;
        const progress = ((idx + 1) / total) * 100;
        const colors = this.subjectColors[this.state.currentSubject] || { primary: '#6366F1' };

        const bar = document.getElementById('quiz-progress-bar');
        const counter = document.getElementById('quiz-counter');
        const score = document.getElementById('quiz-score');
        const qText = document.getElementById('question-text');
        const options = document.getElementById('quiz-options');
        if (bar) bar.style.width = `${progress}%`;
        if (counter) counter.textContent = `Câu ${idx + 1}/${total}`;

        const answered = Object.keys(this.state.userAnswers).length;
        if (score) score.textContent = `Đã làm: ${answered}/${total}`;
        if (qText) qText.textContent = q.cauHoi;

        const letters = ['A', 'B', 'C', 'D'];
        const selected = this.state.userAnswers[q.id];
        const isSubmitted = this.state.quizSubmitted;

        if (options) {
            options.innerHTML = q.dapAn.map((ans, i) => {
                let cls = 'quiz-option';
                if (selected === i && !isSubmitted) cls += ' selected';
                if (isSubmitted) {
                    cls += ' disabled';
                    if (i === q.dapAnDung) cls += ' correct';
                    if (selected === i && selected !== q.dapAnDung) cls += ' wrong';
                }
                return `
                    <button class="${cls}" onclick="app.selectAnswer('${q.id}', ${i})" ${isSubmitted ? 'disabled' : ''}>
                        <span class="option-letter" style="${selected === i && !isSubmitted ? `background:${colors.primary};color:white` : ''}">${letters[i]}</span>
                        <span>${ans}</span>
                        ${isSubmitted && i === q.dapAnDung ? ' ✅' : ''}
                        ${isSubmitted && selected === i && selected !== q.dapAnDung ? ' ❌' : ''}
                    </button>
                `;
            }).join('');
        }

        this.renderChapterProgress();
        const prevBtn = document.getElementById('btn-quiz-prev');
        const nextBtn = document.getElementById('btn-quiz-next');
        const submitBtn = document.getElementById('btn-quiz-submit');
        if (prevBtn) prevBtn.style.display = idx === 0 ? 'none' : 'block';
        if (idx === total - 1) {
            if (nextBtn) nextBtn.style.display = 'none';
            if (submitBtn) submitBtn.style.display = 'block';
        } else {
            if (nextBtn) nextBtn.style.display = 'block';
            if (submitBtn) submitBtn.style.display = 'none';
        }
        if (nextBtn) nextBtn.disabled = selected === undefined || isSubmitted;
        if (submitBtn) submitBtn.disabled = selected === undefined || isSubmitted;
    },

    selectAnswer(qId, idx) {
        if (this.state.quizSubmitted) return;
        this.state.userAnswers[qId] = idx;
        this.renderQuestion();
    },

    nextQuestion() {
        const questions = this.state.questions;
        if (this.state.currentQuestionIndex < questions.length - 1) {
            this.state.currentQuestionIndex++;
            this.renderQuestion();
        }
    },

    prevQuestion() {
        if (this.state.currentQuestionIndex > 0) {
            this.state.currentQuestionIndex--;
            this.renderQuestion();
        }
    },

    async submitQuiz() {
        this.state.quizSubmitted = true;
        this.renderQuestion();
        const slug = this.state.currentSubject;
        const lop = this.state.currentGrade;
        const answers = Object.entries(this.state.userAnswers).map(([id, selected]) => ({ id, selected }));

        const result = await this.apiFetch('/api/kiem-tra', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slug, lop, answers })
        });
        if (!result) {
            alert('Lỗi kết nối!');
            this.state.quizSubmitted = false;
            this.renderQuestion();
            return;
        }
        this.renderQuizResult(result);
    },

    renderQuizResult(result) {
        const container = document.getElementById('quiz-container');
        const resultEl = document.getElementById('quiz-result');
        if (container) container.style.display = 'none';
        if (resultEl) resultEl.style.display = 'block';
        const colors = this.subjectColors[this.state.currentSubject] || { primary: '#6366F1' };
        const percent = result.percent || 0;
        let emoji, title;
        if (percent >= 90) { emoji = '🏆'; title = 'Xuất sắc!'; }
        else if (percent >= 75) { emoji = '🎉'; title = 'Giỏi lắm!'; }
        else if (percent >= 60) { emoji = '👍'; title = 'Khá tốt!'; }
        else if (percent >= 40) { emoji = '💪'; title = 'Cố gắng thêm!'; }
        else { emoji = '📚'; title = 'Cần ôn tập thêm!'; }

        if (resultEl) {
            resultEl.innerHTML = `
                <div class="result-card">
                    <div class="result-emoji">${emoji}</div>
                    <h2 class="result-title" style="color: ${colors.primary}">${title}</h2>
                    <div class="result-score-circle" style="background: conic-gradient(${colors.primary} ${percent}%, var(--border) 0%)">
                        <div class="result-score-inner">
                            <span class="result-score-value" style="color: ${colors.primary}">${percent}</span>
                            <span class="result-score-unit" style="color: ${colors.primary}">%</span>
                        </div>
                    </div>
                    <div class="result-stats">
                        <div class="result-stat correct">
                            <span class="stat-label">Đúng</span>
                            <span class="stat-value">${result.correct || 0}</span>
                        </div>
                        <div class="result-stat wrong">
                            <span class="stat-label">Sai</span>
                            <span class="stat-value">${(result.total || 0) - (result.correct || 0)}</span>
                        </div>
                        <div class="result-stat total">
                            <span class="stat-label">Tổng</span>
                            <span class="stat-value">${result.total || 0}</span>
                        </div>
                    </div>
                    ${result.results?.length ? `
                        <div class="result-details">
                            ${result.results.map(r => `
                                <div class="result-detail-item">
                                    <span class="detail-icon">${r.correct ? '✅' : '❌'}</span>
                                    <div class="detail-text">
                                        <div class="detail-question">${r.cauHoi || ''}</div>
                                        <div class="detail-answer">Đáp án: <strong>${r.dapAn ? r.dapAn[r.dapAnDung] : ''}</strong></div>
                                        ${r.giaiThich ? `<div class="detail-explanation">💡 ${r.giaiThich}</div>` : ''}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                    <div class="result-actions">
                        <button class="btn-retry" onclick="app.startQuiz()" style="background: linear-gradient(135deg, ${colors.primary}, #7C3AED)">🔄 Làm lại</button>
                        <button class="btn-back" onclick="app.switchSubjectTab('hoc')">📖 Học lại</button>
                    </div>
                </div>
            `;
            if (percent >= 80) this.showConfetti();
        }
        this.updateScore(percent);
    },

    showConfetti() {
        if (typeof window.launchConfettiFireworks === 'function') {
            window.launchConfettiFireworks(80, window.innerWidth / 2, window.innerHeight / 3);
            // Second burst after delay
            setTimeout(() => {
                window.launchConfettiFireworks(40, window.innerWidth * 0.3, window.innerHeight * 0.4);
            }, 600);
            setTimeout(() => {
                window.launchConfettiFireworks(40, window.innerWidth * 0.7, window.innerHeight * 0.3);
            }, 1200);
        } else {
            // Fallback
            const container = document.createElement('div');
            container.className = 'confetti-container';
            const colors = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#EF4444', '#3B82F6', '#8B5CF6'];
            for (let i = 0; i < 60; i++) {
                const piece = document.createElement('div');
                piece.className = 'confetti-piece';
                piece.style.left = Math.random() * 100 + '%';
                piece.style.background = colors[Math.floor(Math.random() * colors.length)];
                piece.style.width = (Math.random() * 8 + 5) + 'px';
                piece.style.height = (Math.random() * 8 + 5) + 'px';
                piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
                piece.style.animationDuration = (Math.random() * 2 + 2) + 's';
                piece.style.animationDelay = (Math.random() * 0.5) + 's';
                container.appendChild(piece);
            }
            document.body.appendChild(container);
            setTimeout(() => container.remove(), 4500);
        }
    },

    updateScore(percent) {
        const display = document.getElementById('score-display');
        const text = document.getElementById('score-text');
        if (display && text) {
            display.style.display = 'flex';
            text.textContent = `${percent}%`;
        }
    },

    // ======================================================
    //  PERIODIC TABLE (118 nguyên tố)
    // ======================================================
    elements: [
        {z:1,s:'H',n:'Hydrogen',c:'nonmetal',g:1,p:1,gr:1,pr:'s',m:1.008,el:'H',ek:'-259',eb:'-253',dn:0.0899,y:1766,n1:'Henry Cavendish'},
        {z:2,s:'He',n:'Helium',c:'noble-gas',g:18,p:1,gr:1,pr:'s',m:4.003,el:'He',ek:'-272',eb:'-269',dn:0.178,y:1868,n1:'Pierre Janssen'},
        {z:3,s:'Li',n:'Lithium',c:'alkali-metal',g:1,p:2,gr:1,pr:'s',m:6.941,el:'Li',ek:'180',eb:'1342',dn:0.534,y:1817,n1:'Johan August Arfwedson'},
        {z:4,s:'Be',n:'Beryllium',c:'alkaline-earth',g:2,p:2,gr:2,pr:'s',m:9.012,el:'Be',ek:'1278',eb:'2970',dn:1.85,y:1797,n1:'Nicholas Louis Vauquelin'},
        {z:5,s:'B',n:'Boron',c:'metalloid',g:13,p:2,gr:13,pr:'p',m:10.811,el:'B',ek:'2075',eb:'4000',dn:2.34,y:1808,n1:'Louis Joseph Gay-Lussac'},
        {z:6,s:'C',n:'Carbon',c:'nonmetal',g:14,p:2,gr:14,pr:'p',m:12.011,el:'C',ek:'3550',eb:'4827',dn:2.26,y:3750,n1:'Prehistoric'},
        {z:7,s:'N',n:'Nitrogen',c:'nonmetal',g:15,p:2,gr:15,pr:'p',m:14.007,el:'N',ek:'-210',eb:'-196',dn:1.251,y:1772,n1:'Daniel Rutherford'},
        {z:8,s:'O',n:'Oxygen',c:'nonmetal',g:16,p:2,gr:16,pr:'p',m:15.999,el:'O',ek:'-218',eb:'-183',dn:1.429,y:1774,n1:'Joseph Priestley'},
        {z:9,s:'F',n:'Fluorine',c:'halogen',g:17,p:2,gr:17,pr:'p',m:18.998,el:'F',ek:'-220',eb:'-188',dn:1.696,y:1886,n1:'Henri Moissan'},
        {z:10,s:'Ne',n:'Neon',c:'noble-gas',g:18,p:2,gr:2,pr:'p',m:20.180,el:'Ne',ek:'-249',eb:'-246',dn:0.9,y:1898,n1:'William Ramsay'},
        {z:11,s:'Na',n:'Sodium',c:'alkali-metal',g:1,p:3,gr:3,pr:'s',m:22.990,el:'Na',ek:'98',eb:'883',dn:0.97,y:1807,n1:'Humphry Davy'},
        {z:12,s:'Mg',n:'Magnesium',c:'alkaline-earth',g:2,p:3,gr:4,pr:'s',m:24.305,el:'Mg',ek:'650',eb:'1090',dn:1.74,y:1755,n1:'Humphry Davy'},
        {z:13,s:'Al',n:'Aluminium',c:'post-transition',g:13,p:3,gr:13,pr:'p',m:26.982,el:'Al',ek:'660',eb:'2467',dn:2.70,y:1825,n1:'Hans Christian Ørsted'},
        {z:14,s:'Si',n:'Silicon',c:'metalloid',g:14,p:3,gr:14,pr:'p',m:28.086,el:'Si',ek:'1410',eb:'2355',dn:2.33,y:1824,n1:'Jöns Jacob Berzelius'},
        {z:15,s:'P',n:'Phosphorus',c:'nonmetal',g:15,p:3,gr:15,pr:'p',m:30.974,el:'P',ek:'44',eb:'280',dn:1.82,y:1669,n1:'Hennig Brand'},
        {z:16,s:'S',n:'Sulfur',c:'nonmetal',g:16,p:3,gr:16,pr:'p',m:32.065,el:'S',ek:'113',eb:'445',dn:2.07,y:1777,n1:'Antoine Lavoisier'},
        {z:17,s:'Cl',n:'Chlorine',c:'halogen',g:17,p:3,gr:17,pr:'p',m:35.453,el:'Cl',ek:'-102',eb:'-35',dn:3.214,y:1774,n1:'Carl Wilhelm Scheele'},
        {z:18,s:'Ar',n:'Argon',c:'noble-gas',g:18,p:3,gr:3,pr:'p',m:39.948,el:'Ar',ek:'-189',eb:'-186',dn:1.784,y:1894,n1:'William Ramsay'},
        {z:19,s:'K',n:'Potassium',c:'alkali-metal',g:1,p:4,gr:4,pr:'s',m:39.098,el:'K',ek:'64',eb:'774',dn:0.86,y:1807,n1:'Humphry Davy'},
        {z:20,s:'Ca',n:'Calcium',c:'alkaline-earth',g:2,p:4,gr:4,pr:'s',m:40.078,el:'Ca',ek:'839',eb:'1484',dn:1.55,y:1808,n1:'Humphry Davy'},
        {z:21,s:'Sc',n:'Scandium',c:'transition',g:3,p:4,gr:3,pr:'d',m:44.956,el:'Sc',ek:'1541',eb:'2831',dn:2.99,y:1879,n1:'Lars Fredrik Nilson'},
        {z:22,s:'Ti',n:'Titanium',c:'transition',g:4,p:4,gr:4,pr:'d',m:47.867,el:'Ti',ek:'1660',eb:'3287',dn:4.54,y:1791,n1:'William Gregor'},
        {z:23,s:'V',n:'Vanadium',c:'transition',g:5,p:4,gr:5,pr:'d',m:50.942,el:'V',ek:'1890',eb:'3380',dn:6.11,y:1801,n1:'Andrés Manuel del Río'},
        {z:24,s:'Cr',n:'Chromium',c:'transition',g:6,p:4,gr:6,pr:'d',m:51.996,el:'Cr',ek:'1857',eb:'2672',dn:7.14,y:1797,n1:'Nicholas Louis Vauquelin'},
        {z:25,s:'Mn',n:'Manganese',c:'transition',g:7,p:4,gr:7,pr:'d',m:54.938,el:'Mn',ek:'1244',eb:'1962',dn:7.47,y:1774,n1:'Carl Wilhelm Scheele'},
        {z:26,s:'Fe',n:'Iron',c:'transition',g:8,p:4,gr:8,pr:'d',m:55.845,el:'Fe',ek:'1535',eb:'2750',dn:7.87,y:3000,n1:'Prehistoric'},
        {z:27,s:'Co',n:'Cobalt',c:'transition',g:9,p:4,gr:9,pr:'d',m:58.933,el:'Co',ek:'1495',eb:'2870',dn:8.90,y:1735,n1:'Georg Brandt'},
        {z:28,s:'Ni',n:'Nickel',c:'transition',g:10,p:4,gr:10,pr:'d',m:58.693,el:'Ni',ek:'1453',eb:'2732',dn:8.91,y:1751,n1:'Axel Fredrik Cronstedt'},
        {z:29,s:'Cu',n:'Copper',c:'transition',g:11,p:4,gr:11,pr:'d',m:63.546,el:'Cu',ek:'1083',eb:'2567',dn:8.96,y:9000,n1:'Prehistoric'},
        {z:30,s:'Zn',n:'Zinc',c:'transition',g:12,p:4,gr:12,pr:'d',m:65.39,el:'Zn',ek:'420',eb:'907',dn:7.14,y:1746,n1:'Andreas Marggraf'},
        {z:31,s:'Ga',n:'Gallium',c:'post-transition',g:13,p:4,gr:13,pr:'p',m:69.723,el:'Ga',ek:'30',eb:'2403',dn:5.91,y:1875,n1:'Paul-Émile Lecoq de Boisbaudran'},
        {z:32,s:'Ge',n:'Germanium',c:'metalloid',g:14,p:4,gr:14,pr:'p',m:72.64,el:'Ge',ek:'937',eb:'2830',dn:5.32,y:1886,n1:'Clemens Winkler'},
        {z:33,s:'As',n:'Arsenic',c:'metalloid',g:15,p:4,gr:15,pr:'p',m:74.922,el:'As',ek:'613',eb:'613',dn:5.73,y:1250,n1:'Albertus Magnus'},
        {z:34,s:'Se',n:'Selenium',c:'nonmetal',g:16,p:4,gr:16,pr:'p',m:78.96,el:'Se',ek:'217',eb:'685',dn:4.79,y:1817,n1:'Jöns Jacob Berzelius'},
        {z:35,s:'Br',n:'Bromine',c:'halogen',g:17,p:4,gr:17,pr:'p',m:79.904,el:'Br',ek:'-7',eb:'59',dn:3.12,y:1826,n1:'Antoine Balard'},
        {z:36,s:'Kr',n:'Krypton',c:'noble-gas',g:18,p:4,gr:4,pr:'p',m:83.798,el:'Kr',ek:'-157',eb:'-152',dn:3.75,y:1898,n1:'William Ramsay'},
        {z:37,s:'Rb',n:'Rubidium',c:'alkali-metal',g:1,p:5,gr:5,pr:'s',m:85.468,el:'Rb',ek:'39',eb:'688',dn:1.53,y:1861,n1:'Robert Bunsen'},
        {z:38,s:'Sr',n:'Strontium',c:'alkaline-earth',g:2,p:5,gr:5,pr:'s',m:87.62,el:'Sr',ek:'769',eb:'1384',dn:2.54,y:1790,n1:'Adair Crawford'},
        {z:39,s:'Y',n:'Yttrium',c:'transition',g:3,p:5,gr:3,pr:'d',m:88.906,el:'Y',ek:'1523',eb:'3337',dn:4.47,y:1794,n1:'Johan Gadolin'},
        {z:40,s:'Zr',n:'Zirconium',c:'transition',g:4,p:5,gr:4,pr:'d',m:91.224,el:'Zr',ek:'1852',eb:'4377',dn:6.51,y:1789,n1:'Martin Heinrich Klaproth'},
        {z:41,s:'Nb',n:'Niobium',c:'transition',g:5,p:5,gr:5,pr:'d',m:92.906,el:'Nb',ek:'2468',eb:'4927',dn:8.57,y:1801,n1:'Charles Hatchett'},
        {z:42,s:'Mo',n:'Molybdenum',c:'transition',g:6,p:5,gr:6,pr:'d',m:95.94,el:'Mo',ek:'2617',eb:'4612',dn:10.22,y:1778,n1:'Carl Wilhelm Scheele'},
        {z:43,s:'Tc',n:'Technetium',c:'transition',g:7,p:5,gr:7,pr:'d',m:98,el:'Tc',ek:'2172',eb:'4265',dn:11.5,y:1937,n1:'Emilio Segrè'},
        {z:44,s:'Ru',n:'Ruthenium',c:'transition',g:8,p:5,gr:8,pr:'d',m:101.07,el:'Ru',ek:'2310',eb:'3900',dn:12.37,y:1844,n1:'Karl Ernst Claus'},
        {z:45,s:'Rh',n:'Rhodium',c:'transition',g:9,p:5,gr:9,pr:'d',m:102.906,el:'Rh',ek:'1966',eb:'3727',dn:12.41,y:1803,n1:'William Hyde Wollaston'},
        {z:46,s:'Pd',n:'Palladium',c:'transition',g:10,p:5,gr:10,pr:'d',m:106.42,el:'Pd',ek:'1552',eb:'3140',dn:12.02,y:1803,n1:'William Hyde Wollaston'},
        {z:47,s:'Ag',n:'Silver',c:'transition',g:11,p:5,gr:11,pr:'d',m:107.868,el:'Ag',ek:'962',eb:'2162',dn:10.5,y:3000,n1:'Prehistoric'},
        {z:48,s:'Cd',n:'Cadmium',c:'transition',g:12,p:5,gr:12,pr:'d',m:112.411,el:'Cd',ek:'321',eb:'765',dn:8.65,y:1817,n1:'Friedrich Stromeyer'},
        {z:49,s:'In',n:'Indium',c:'post-transition',g:13,p:5,gr:13,pr:'p',m:114.818,el:'In',ek:'157',eb:'2072',dn:7.31,y:1863,n1:'Ferdinand Reich'},
        {z:50,s:'Sn',n:'Tin',c:'post-transition',g:14,p:5,gr:14,pr:'p',m:118.71,el:'Sn',ek:'232',eb:'2270',dn:7.31,y:3000,n1:'Prehistoric'},
        {z:51,s:'Sb',n:'Antimony',c:'metalloid',g:15,p:5,gr:15,pr:'p',m:121.76,el:'Sb',ek:'631',eb:'1750',dn:6.68,y:3000,n1:'Prehistoric'},
        {z:52,s:'Te',n:'Tellurium',c:'metalloid',g:16,p:5,gr:16,pr:'p',m:127.6,el:'Te',ek:'449',eb:'990',dn:6.24,y:1782,n1:'Franz-Joseph Müller von Reichenstein'},
        {z:53,s:'I',n:'Iodine',c:'halogen',g:17,p:5,gr:17,pr:'p',m:126.904,el:'I',ek:'114',eb:'184',dn:4.93,y:1811,n1:'Bernard Courtois'},
        {z:54,s:'Xe',n:'Xenon',c:'noble-gas',g:18,p:5,gr:5,pr:'p',m:131.293,el:'Xe',ek:'-112',eb:'-107',dn:5.9,y:1898,n1:'William Ramsay'},
        {z:55,s:'Cs',n:'Caesium',c:'alkali-metal',g:1,p:6,gr:6,pr:'s',m:132.905,el:'Cs',ek:'29',eb:'678',dn:1.88,y:1860,n1:'Robert Bunsen'},
        {z:56,s:'Ba',n:'Barium',c:'alkaline-earth',g:2,p:6,gr:6,pr:'s',m:137.327,el:'Ba',ek:'725',eb:'1140',dn:3.59,y:1808,n1:'Humphry Davy'},
        {z:57,s:'La',n:'Lanthanum',c:'lanthanide',g:3,p:6,gr:3,pr:'f',m:138.905,el:'La',ek:'920',eb:'3454',dn:6.15,y:1839,n1:'Carl Gustaf Mosander'},
        {z:58,s:'Ce',n:'Cerium',c:'lanthanide',g:4,p:6,gr:4,pr:'f',m:140.116,el:'Ce',ek:'795',eb:'3443',dn:6.77,y:1803,n1:'Jöns Jacob Berzelius'},
        {z:59,s:'Pr',n:'Praseodymium',c:'lanthanide',g:5,p:6,gr:5,pr:'f',m:140.908,el:'Pr',ek:'935',eb:'3127',dn:6.77,y:1885,n1:'Carl Auer von Welsbach'},
        {z:60,s:'Nd',n:'Neodymium',c:'lanthanide',g:6,p:6,gr:6,pr:'f',m:144.243,el:'Nd',ek:'1010',eb:'3127',dn:7.01,y:1885,n1:'Carl Auer von Welsbach'},
        {z:61,s:'Pm',n:'Promethium',c:'lanthanide',g:7,p:6,gr:7,pr:'f',m:145,el:'Pm',ek:'1042',eb:'2300',dn:7.26,y:1945,n1:'Jacob A. Marinsky'},
        {z:62,s:'Sm',n:'Samarium',c:'lanthanide',g:8,p:6,gr:8,pr:'f',m:150.36,el:'Sm',ek:'1072',eb:'1900',dn:7.52,y:1879,n1:'Paul-Émile Lecoq de Boisbaudran'},
        {z:63,s:'Eu',n:'Europium',c:'lanthanide',g:9,p:6,gr:9,pr:'f',m:151.964,el:'Eu',ek:'822',eb:'1597',dn:5.24,y:1901,n1:'Eugène-Anatole Demarçay'},
        {z:64,s:'Gd',n:'Gadolinium',c:'lanthanide',g:10,p:6,gr:10,pr:'f',m:157.25,el:'Gd',ek:'1312',eb:'3273',dn:7.9,y:1880,n1:'Jean Charles Galissard de Marignac'},
        {z:65,s:'Tb',n:'Terbium',c:'lanthanide',g:11,p:6,gr:11,pr:'f',m:158.925,el:'Tb',ek:'1356',eb:'3230',dn:8.23,y:1843,n1:'Carl Gustaf Mosander'},
        {z:66,s:'Dy',n:'Dysprosium',c:'lanthanide',g:12,p:6,gr:12,pr:'f',m:162.5,el:'Dy',ek:'1407',eb:'2567',dn:8.55,y:1886,n1:'Paul-Émile Lecoq de Boisbaudran'},
        {z:67,s:'Ho',n:'Holmium',c:'lanthanide',g:13,p:6,gr:13,pr:'f',m:164.93,el:'Ho',ek:'1461',eb:'2720',dn:8.8,y:1878,n1:'Marc Delafontaine'},
        {z:68,s:'Er',n:'Erbium',c:'lanthanide',g:14,p:6,gr:14,pr:'f',m:167.259,el:'Er',ek:'1497',eb:'2868',dn:9.07,y:1842,n1:'Carl Gustaf Mosander'},
        {z:69,s:'Tm',n:'Thulium',c:'lanthanide',g:15,p:6,gr:15,pr:'f',m:168.934,el:'Tm',ek:'1545',eb:'1947',dn:9.32,y:1879,n1:'Per Teodor Cleve'},
        {z:70,s:'Yb',n:'Ytterbium',c:'lanthanide',g:16,p:6,gr:16,pr:'f',m:173.04,el:'Yb',ek:'819',eb:'1196',dn:6.9,y:1878,n1:'Jean Charles Galissard de Marignac'},
        {z:71,s:'Lu',n:'Lutetium',c:'lanthanide',g:17,p:6,gr:17,pr:'f',m:174.967,el:'Lu',ek:'1652',eb:'3402',dn:9.84,y:1907,n1:'Georges Urbain'},
        {z:72,s:'Hf',n:'Hafnium',c:'transition',g:4,p:6,gr:4,pr:'d',m:178.49,el:'Hf',ek:'2227',eb:'4602',dn:13.31,y:1923,n1:'Dirk Coster'},
        {z:73,s:'Ta',n:'Tantalum',c:'transition',g:5,p:6,gr:5,pr:'d',m:180.948,el:'Ta',ek:'2996',eb:'5425',dn:16.65,y:1802,n1:'Anders Gustaf Ekeberg'},
        {z:74,s:'W',n:'Tungsten',c:'transition',g:6,p:6,gr:6,pr:'d',m:183.84,el:'W',ek:'3410',eb:'5660',dn:19.35,y:1783,n1:'Juan José Elhuyar'},
        {z:75,s:'Re',n:'Rhenium',c:'transition',g:7,p:6,gr:7,pr:'d',m:186.207,el:'Re',ek:'3180',eb:'5627',dn:21.02,y:1925,n1:'Walter Noddack'},
        {z:76,s:'Os',n:'Osmium',c:'transition',g:8,p:6,gr:8,pr:'d',m:190.23,el:'Os',ek:'3045',eb:'5027',dn:22.59,y:1803,n1:'Smithson Tennant'},
        {z:77,s:'Ir',n:'Iridium',c:'transition',g:9,p:6,gr:9,pr:'d',m:192.217,el:'Ir',ek:'2410',eb:'4130',dn:22.56,y:1803,n1:'Smithson Tennant'},
        {z:78,s:'Pt',n:'Platinum',c:'transition',g:10,p:6,gr:10,pr:'d',m:195.078,el:'Pt',ek:'1772',eb:'3827',dn:21.45,y:1735,n1:'Antonio de Ulloa'},
        {z:79,s:'Au',n:'Gold',c:'transition',g:11,p:6,gr:11,pr:'d',m:196.967,el:'Au',ek:'1064',eb:'2807',dn:19.3,y:3000,n1:'Prehistoric'},
        {z:80,s:'Hg',n:'Mercury',c:'transition',g:12,p:6,gr:12,pr:'d',m:200.59,el:'Hg',ek:'-39',eb:'357',dn:13.53,y:1500,n1:'Prehistoric'},
        {z:81,s:'Tl',n:'Thallium',c:'post-transition',g:13,p:6,gr:13,pr:'p',m:204.383,el:'Tl',ek:'303',eb:'1457',dn:11.85,y:1861,n1:'William Crookes'},
        {z:82,s:'Pb',n:'Lead',c:'post-transition',g:14,p:6,gr:14,pr:'p',m:207.2,el:'Pb',ek:'328',eb:'1740',dn:11.35,y:3000,n1:'Prehistoric'},
        {z:83,s:'Bi',n:'Bismuth',c:'post-transition',g:15,p:6,gr:15,pr:'p',m:208.98,el:'Bi',ek:'271',eb:'1560',dn:9.78,y:1753,n1:'Claude Geoffroy'},
        {z:84,s:'Po',n:'Polonium',c:'post-transition',g:16,p:6,gr:16,pr:'p',m:209,el:'Po',ek:'254',eb:'962',dn:9.32,y:1898,n1:'Marie Curie'},
        {z:85,s:'At',n:'Astatine',c:'halogen',g:17,p:6,gr:17,pr:'p',m:210,el:'At',ek:'302',eb:'337',dn:7,y:1940,n1:'Dale R. Corson'},
        {z:86,s:'Rn',n:'Radon',c:'noble-gas',g:18,p:6,gr:6,pr:'p',m:222,el:'Rn',ek:'-71',eb:'-62',dn:9.73,y:1900,n1:'Ernst Dorn'},
        {z:87,s:'Fr',n:'Francium',c:'alkali-metal',g:1,p:7,gr:7,pr:'s',m:223,el:'Fr',ek:'27',eb:'677',dn:1.87,y:1939,n1:'Marguerite Perey'},
        {z:88,s:'Ra',n:'Radium',c:'alkaline-earth',g:2,p:7,gr:7,pr:'s',m:226,el:'Ra',ek:'700',eb:'1140',dn:5,y:1898,n1:'Marie Curie'},
        {z:89,s:'Ac',n:'Actinium',c:'actinide',g:3,p:7,gr:3,pr:'f',m:227,el:'Ac',ek:'1050',eb:'3200',dn:10.07,y:1899,n1:'André-Louis Debierne'},
        {z:90,s:'Th',n:'Thorium',c:'actinide',g:4,p:7,gr:4,pr:'f',m:232.038,el:'Th',ek:'1750',eb:'4790',dn:11.72,y:1828,n1:'Jöns Jacob Berzelius'},
        {z:91,s:'Pa',n:'Protactinium',c:'actinide',g:5,p:7,gr:5,pr:'f',m:231.036,el:'Pa',ek:'1568',eb:'4027',dn:15.37,y:1917,n1:'Otto Hahn'},
        {z:92,s:'U',n:'Uranium',c:'actinide',g:6,p:7,gr:6,pr:'f',m:238.029,el:'U',ek:'1132',eb:'3818',dn:18.95,y:1789,n1:'Martin Heinrich Klaproth'},
        {z:93,s:'Np',n:'Neptunium',c:'actinide',g:7,p:7,gr:7,pr:'f',m:237,el:'Np',ek:'640',eb:'3902',dn:20.45,y:1940,n1:'Edwin McMillan'},
        {z:94,s:'Pu',n:'Plutonium',c:'actinide',g:8,p:7,gr:8,pr:'f',m:244,el:'Pu',ek:'640',eb:'3235',dn:19.84,y:1940,n1:'Glenn T. Seaborg'},
        {z:95,s:'Am',n:'Americium',c:'actinide',g:9,p:7,gr:9,pr:'f',m:243,el:'Am',ek:'994',eb:'2610',dn:13.67,y:1944,n1:'Glenn T. Seaborg'},
        {z:96,s:'Cm',n:'Curium',c:'actinide',g:10,p:7,gr:10,pr:'f',m:247,el:'Cm',ek:'1340',eb:'3110',dn:13.51,y:1944,n1:'Glenn T. Seaborg'},
        {z:97,s:'Bk',n:'Berkelium',c:'actinide',g:11,p:7,gr:11,pr:'f',m:247,el:'Bk',ek:'986',eb:'2627',dn:14.78,y:1949,n1:'Glenn T. Seaborg'},
        {z:98,s:'Cf',n:'Californium',c:'actinide',g:12,p:7,gr:12,pr:'f',m:251,el:'Cf',ek:'900',eb:'1470',dn:15.1,y:1950,n1:'Glenn T. Seaborg'},
        {z:99,s:'Es',n:'Einsteinium',c:'actinide',g:13,p:7,gr:13,pr:'f',m:252,el:'Es',ek:'860',eb:'996',dn:13.5,y:1952,n1:'Albert Ghiorso'},
        {z:100,s:'Fm',n:'Fermium',c:'actinide',g:14,p:7,gr:14,pr:'f',m:257,el:'Fm',ek:'1527',eb:'N/A',dn:9.7,y:1952,n1:'Albert Ghiorso'},
        {z:101,s:'Md',n:'Mendelevium',c:'actinide',g:15,p:7,gr:15,pr:'f',m:258,el:'Md',ek:'827',eb:'N/A',dn:10.3,y:1955,n1:'Albert Ghiorso'},
        {z:102,s:'No',n:'Nobelium',c:'actinide',g:16,p:7,gr:16,pr:'f',m:259,el:'No',ek:'827',eb:'N/A',dn:9.9,y:1958,n1:'Albert Ghiorso'},
        {z:103,s:'Lr',n:'Lawrencium',c:'actinide',g:17,p:7,gr:17,pr:'f',m:262,el:'Lr',ek:'1627',eb:'N/A',dn:9.84,y:1961,n1:'Albert Ghiorso'},
        {z:104,s:'Rf',n:'Rutherfordium',c:'transition',g:4,p:7,gr:4,pr:'d',m:261,el:'Rf',ek:'2100',eb:'5500',dn:12.1,y:1964,n1:'Georgy Flyorov'},
        {z:105,s:'Db',n:'Dubnium',c:'transition',g:5,p:7,gr:5,pr:'d',m:262,el:'Db',ek:'N/A',eb:'N/A',dn:12.4,y:1967,n1:'Georgy Flyorov'},
        {z:106,s:'Sg',n:'Seaborgium',c:'transition',g:6,p:7,gr:6,pr:'d',m:263,el:'Sg',ek:'N/A',eb:'N/A',dn:13.6,y:1974,n1:'Albert Ghiorso'},
        {z:107,s:'Bh',n:'Bohrium',c:'transition',g:7,p:7,gr:7,pr:'d',m:262,el:'Bh',ek:'N/A',eb:'N/A',dn:13.6,y:1976,n1:'Georgy Flyorov'},
        {z:108,s:'Hs',n:'Hassium',c:'transition',g:8,p:7,gr:8,pr:'d',m:265,el:'Hs',ek:'N/A',eb:'N/A',dn:13.6,y:1984,n1:'Peter Armbruster'},
        {z:109,s:'Mt',n:'Meitnerium',c:'transition',g:9,p:7,gr:9,pr:'d',m:266,el:'Mt',ek:'N/A',eb:'N/A',dn:13.6,y:1982,n1:'Peter Armbruster'},
        {z:110,s:'Ds',n:'Darmstadtium',c:'transition',g:10,p:7,gr:10,pr:'d',m:269,el:'Ds',ek:'N/A',eb:'N/A',dn:13.6,y:1994,n1:'Peter Armbruster'},
        {z:111,s:'Rg',n:'Roentgenium',c:'transition',g:11,p:7,gr:11,pr:'d',m:272,el:'Rg',ek:'N/A',eb:'N/A',dn:13.6,y:1994,n1:'Peter Armbruster'},
        {z:112,s:'Cn',n:'Copernicium',c:'transition',g:12,p:7,gr:12,pr:'d',m:285,el:'Cn',ek:'N/A',eb:'N/A',dn:13.6,y:1996,n1:'Peter Armbruster'},
        {z:113,s:'Nh',n:'Nihonium',c:'post-transition',g:13,p:7,gr:13,pr:'p',m:284,el:'Nh',ek:'N/A',eb:'N/A',dn:13.6,y:2003,n1:'Kosuke Morita'},
        {z:114,s:'Fl',n:'Flerovium',c:'post-transition',g:14,p:7,gr:14,pr:'p',m:289,el:'Fl',ek:'N/A',eb:'N/A',dn:13.6,y:1998,n1:'Georgy Flyorov'},
        {z:115,s:'Mc',n:'Moscovium',c:'post-transition',g:15,p:7,gr:15,pr:'p',m:288,el:'Mc',ek:'N/A',eb:'N/A',dn:13.6,y:2003,n1:'Kosuke Morita'},
        {z:116,s:'Lv',n:'Livermorium',c:'post-transition',g:16,p:7,gr:16,pr:'p',m:293,el:'Lv',ek:'N/A',eb:'N/A',dn:13.6,y:2000,n1:'Georgy Flyorov'},
        {z:117,s:'Ts',n:'Tennessine',c:'halogen',g:17,p:7,gr:17,pr:'p',m:294,el:'Ts',ek:'N/A',eb:'N/A',dn:13.6,y:2010,n1:'Yuri Oganessian'},
        {z:118,s:'Og',n:'Oganesson',c:'noble-gas',g:18,p:7,gr:7,pr:'p',m:294,el:'Og',ek:'N/A',eb:'N/A',dn:13.6,y:2006,n1:'Yuri Oganessian'},
    ],

    elementCategoryClass: {
        'noble-gas': 'el-noble-gas',
        'alkali-metal': 'el-alkali-metal',
        'alkaline-earth': 'el-alkaline-earth',
        'transition': 'el-transition',
        'post-transition': 'el-post-transition',
        'metalloid': 'el-metalloid',
        'nonmetal': 'el-nonmetal',
        'halogen': 'el-halogen',
        'lanthanide': 'el-lanthanide',
        'actinide': 'el-actinide',
    },

    // Periodic table layout: row, col for each element (0-indexed)
    // Standard PT layout positions
    elementPositions: {
        1:[0,0], 2:[0,17], 3:[1,0], 4:[1,1], 5:[1,12], 6:[1,13], 7:[1,14], 8:[1,15], 9:[1,16], 10:[1,17],
        11:[2,0], 12:[2,1], 13:[2,12], 14:[2,13], 15:[2,14], 16:[2,15], 17:[2,16], 18:[2,17],
        19:[3,0], 20:[3,1], 21:[3,2], 22:[3,3], 23:[3,4], 24:[3,5], 25:[3,6], 26:[3,7], 27:[3,8], 28:[3,9], 29:[3,10], 30:[3,11], 31:[3,12], 32:[3,13], 33:[3,14], 34:[3,15], 35:[3,16], 36:[3,17],
        37:[4,0], 38:[4,1], 39:[4,2], 40:[4,3], 41:[4,4], 42:[4,5], 43:[4,6], 44:[4,7], 45:[4,8], 46:[4,9], 47:[4,10], 48:[4,11], 49:[4,12], 50:[4,13], 51:[4,14], 52:[4,15], 53:[4,16], 54:[4,17],
        55:[5,0], 56:[5,1], 57:[5,2], 72:[5,3], 73:[5,4], 74:[5,5], 75:[5,6], 76:[5,7], 77:[5,8], 78:[5,9], 79:[5,10], 80:[5,11], 81:[5,12], 82:[5,13], 83:[5,14], 84:[5,15], 85:[5,16], 86:[5,17],
        87:[6,0], 88:[6,1], 89:[6,2], 104:[6,3], 105:[6,4], 106:[6,5], 107:[6,6], 108:[6,7], 109:[6,8], 110:[6,9], 111:[6,10], 112:[6,11], 113:[6,12], 114:[6,13], 115:[6,14], 116:[6,15], 117:[6,16], 118:[6,17],
        // Lanthanides (row 8, cols 2-16) and Actinides (row 9, cols 2-16)
        58:[8,2], 59:[8,3], 60:[8,4], 61:[8,5], 62:[8,6], 63:[8,7], 64:[8,8], 65:[8,9], 66:[8,10], 67:[8,11], 68:[8,12], 69:[8,13], 70:[8,14], 71:[8,15],
        90:[9,2], 91:[9,3], 92:[9,4], 93:[9,5], 94:[9,6], 95:[9,7], 96:[9,8], 97:[9,9], 98:[9,10], 99:[9,11], 100:[9,12], 101:[9,13], 102:[9,14], 103:[9,15],
    },

    renderPeriodicTable() {
        const grid = document.getElementById('periodic-table-grid');
        if (!grid) return;
        
        // Build 10 rows x 18 cols grid (rows 7 and 8 are spacer for lanthanide/actinide labels)
        let html = '';
        const posMap = this.elementPositions;
        
        for (let r = 0; r < 10; r++) {
            for (let c = 0; c < 18; c++) {
                // Find element at this position
                let elem = null;
                for (const [z, [pr, pc]] of Object.entries(posMap)) {
                    if (pr === r && pc === c) {
                        elem = this.elements.find(e => e.z === parseInt(z));
                        break;
                    }
                }
                
                if (elem) {
                    const catClass = this.elementCategoryClass[elem.c] || 'el-unknown';
                    html += `
                        <div class="element-cell ${catClass}" onclick="app.showElementDetail(${elem.z})" data-z="${elem.z}" data-category="${elem.c}" data-symbol="${elem.s}" data-name="${elem.n.toLowerCase()}">
                            <span class="el-number">${elem.z}</span>
                            <span class="el-symbol">${elem.s}</span>
                            <span class="el-name">${elem.n}</span>
                        </div>
                    `;
                } else if (r === 8 && c === 0) {
                    // Lanthanide label
                    html += `<div class="element-cell empty" style="font-size:8px;color:var(--text-light);display:flex;align-items:center;justify-content:center;min-height:52px">*</div>`;
                } else if (r === 9 && c === 0) {
                    // Actinide label
                    html += `<div class="element-cell empty" style="font-size:8px;color:var(--text-light);display:flex;align-items:center;justify-content:center;min-height:52px">**</div>`;
                } else if (r === 8 && c === 1) {
                    html += `<div class="element-cell empty" style="font-size:7px;color:var(--text-light)">Lanthanide</div>`;
                } else if (r === 9 && c === 1) {
                    html += `<div class="element-cell empty" style="font-size:7px;color:var(--text-light)">Actinide</div>`;
                } else {
                    html += `<div class="element-cell empty"></div>`;
                }
            }
        }
        grid.innerHTML = html;
        this.renderPTLegend();
    },

    showElementDetail(z) {
        const elem = this.elements.find(e => e.z === z);
        if (!elem) return;
        
        const catClass = this.elementCategoryClass[elem.c] || 'el-unknown';
        const catNames = {
            'noble-gas': 'Khí hiếm', 'alkali-metal': 'Kim loại kiềm', 'alkaline-earth': 'Kiềm thổ',
            'transition': 'Kim loại chuyển tiếp', 'post-transition': 'Kim loại yếu',
            'metalloid': 'Á kim', 'nonmetal': 'Phi kim', 'halogen': 'Halogen',
            'lanthanide': 'Lanthanide', 'actinide': 'Actinide',
        };

        const content = document.getElementById('element-detail-content');
        if (content) {
            content.innerHTML = `
                <div class="element-detail-header">
                    <div class="element-detail-symbol ${catClass}">
                        <span class="detail-el-num">${elem.z}</span>
                        ${elem.s}
                    </div>
                    <div class="element-detail-info">
                        <h3>${elem.n}</h3>
                        <div class="detail-subtitle">${catNames[elem.c] || elem.c} | Chu kỳ ${elem.p} | Nhóm ${elem.gr}</div>
                    </div>
                </div>
                <div class="element-detail-body">
                    <div class="element-detail-item">
                        <div class="detail-label">Ký hiệu</div>
                        <div class="detail-value">${elem.s}</div>
                    </div>
                    <div class="element-detail-item">
                        <div class="detail-label">Nguyên tử khối</div>
                        <div class="detail-value">${elem.m}</div>
                    </div>
                    <div class="element-detail-item">
                        <div class="detail-label">Cấu hình e</div>
                        <div class="detail-value" style="font-size:12px">${elem.el}</div>
                    </div>
                    <div class="element-detail-item">
                        <div class="detail-label">Phân loại</div>
                        <div class="detail-value">${catNames[elem.c] || elem.c}</div>
                    </div>
                    <div class="element-detail-item">
                        <div class="detail-label">Nhiệt độ nóng chảy</div>
                        <div class="detail-value">${elem.ek}°C</div>
                    </div>
                    <div class="element-detail-item">
                        <div class="detail-label">Nhiệt độ sôi</div>
                        <div class="detail-value">${elem.eb}°C</div>
                    </div>
                    <div class="element-detail-item">
                        <div class="detail-label">Khối lượng riêng</div>
                        <div class="detail-value">${elem.dn} g/cm³</div>
                    </div>
                    <div class="element-detail-item">
                        <div class="detail-label">Năm phát hiện</div>
                        <div class="detail-value">${elem.y}</div>
                    </div>
                    <div class="element-detail-item" style="grid-column:1/-1">
                        <div class="detail-label">Người phát hiện</div>
                        <div class="detail-value">${elem.n1}</div>
                    </div>
                </div>
            `;
        }

        document.getElementById('element-detail-panel')?.classList.add('show');
        document.getElementById('element-detail-overlay')?.classList.add('show');
    },

    closeElementDetail() {
        document.getElementById('element-detail-panel')?.classList.remove('show');
        document.getElementById('element-detail-overlay')?.classList.remove('show');
    },

    // ======================================================
    //  HUMAN BODY ANATOMY
    // ======================================================
    bodySystemInfo: {
        'tổng quan': { desc: 'Cơ thể người gồm nhiều hệ cơ quan phối hợp với nhau để duy trì sự sống và hoạt động.', organs: [] },
        'xương': { desc: 'Hệ xương gồm 206 chiếc xương, nâng đỡ cơ thể, bảo vệ nội tạng và tạo khung cho hệ cơ bám vào.', organs: ['xương'] },
        'cơ': { desc: 'Hệ cơ gồm hơn 600 cơ, giúp cơ thể vận động, duy trì tư thế và sinh nhiệt.', organs: ['cơ'] },
        'tuần hoàn': { desc: 'Tim bơm máu qua mạch máu, vận chuyển oxy và chất dinh dưỡng đến các tế bào và mang chất thải đi.', organs: ['tuần hoàn'] },
        'hô hấp': { desc: 'Phổi trao đổi oxy từ không khí với carbon dioxide từ máu. Gồm mũi, khí quản, phế quản và phổi.', organs: ['hô hấp'] },
        'tiêu hóa': { desc: 'Biến thức ăn thành chất dinh dưỡng. Gồm miệng, thực quản, dạ dày, gan, tụy, ruột non và ruột già.', organs: ['tiêu hóa'] },
        'thần kinh': { desc: 'Não và tủy sống điều khiển mọi hoạt động của cơ thể. Dây thần kinh truyền tín hiệu đến các cơ quan.', organs: ['thần kinh'] },
        'bài tiết': { desc: 'Thận lọc máu, tạo nước tiểu. Bàng quang chứa nước tiểu trước khi thải ra ngoài.', organs: ['bài tiết'] },
        'nội tiết': { desc: 'Tuyến nội tiết sản xuất hormone điều khiển tăng trưởng, trao đổi chất, sinh sản và cảm xúc.', organs: ['nội tiết'] },
        'sinh dục': { desc: 'Cơ quan sinh sản chịu trách nhiệm duy trì nòi giống và sản xuất hormone sinh dục.', organs: ['sinh dục'] },
        'bạch huyết': { desc: 'Hệ bạch huyết giúp bảo vệ cơ thể khỏi bệnh tật, sản xuất tế bào miễn dịch và dẫn lưu dịch.', organs: ['bạch huyết'] },
    },

    currentBodySystem: 'tổng quan',

    selectBodySystem(system) {
        this.currentBodySystem = system;
        document.querySelectorAll('.body-system-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.system === system);
        });
        
        // Highlight SVG organs
        const info = this.bodySystemInfo[system];
        if (!info) return;

        // Show the system description
        this.showBodySystemInfo(system);

        // Update SVG highlighting
        const svg = document.querySelector('.human-body-svg-container svg');
        if (!svg) return;
        
        // Reset all organs
        svg.querySelectorAll('.organ').forEach(el => {
            el.classList.remove('active');
            el.style.filter = '';
            el.style.opacity = '';
        });

        // If "tổng quan", show everything
        if (system === 'tổng quan') {
            svg.querySelectorAll('.organ').forEach(el => {
                el.style.opacity = '1';
            });
            return;
        }

        // Highlight organs matching the selected system
        svg.querySelectorAll('.organ').forEach(el => {
            const sys = el.getAttribute('data-system');
            if (sys === system) {
                el.classList.add('active');
                el.style.opacity = '1';
            } else {
                el.style.opacity = '0.15';
            }
        });
    },

    showBodySystemInfo(system) {
        const info = this.bodySystemInfo[system];
        if (!info) return;
        
        // Show info in a small tooltip/panel near the SVG
        const container = document.querySelector('.human-body-svg-container');
        let infoBox = container.querySelector('.body-system-info-box');
        if (!infoBox) {
            infoBox = document.createElement('div');
            infoBox.className = 'body-system-info-box';
            infoBox.style.cssText = `
                position: absolute;
                bottom: 12px; left: 12px; right: 12px;
                background: var(--bg-glass);
                backdrop-filter: blur(12px);
                padding: 12px 16px;
                border-radius: var(--radius);
                border: 1px solid var(--border);
                font-size: 13px;
                color: var(--text-secondary);
                line-height: 1.5;
                z-index: 5;
                animation: fadeInUp 0.3s ease;
            `;
            container.appendChild(infoBox);
        }
        
        const systemNames = {
            'tổng quan': '👤 Tổng quan',
            'xương': '🦴 Hệ xương',
            'cơ': '💪 Hệ cơ',
            'tuần hoàn': '❤️ Hệ tuần hoàn',
            'hô hấp': '🫁 Hệ hô hấp',
            'tiêu hóa': '🍽️ Hệ tiêu hóa',
            'thần kinh': '🧠 Hệ thần kinh',
            'bài tiết': '🔬 Hệ bài tiết',
            'nội tiết': '🧪 Hệ nội tiết',
            'sinh dục': '👶 Hệ sinh dục',
            'bạch huyết': '🛡️ Hệ bạch huyết',
        };
        
        infoBox.innerHTML = `<strong style="color:var(--text)">${systemNames[system] || system}</strong><br>${info.desc}`;
    },

    renderHumanBody() {
        // SVG is already in the template, no need to render anything additional
        // But reset to "tổng quan" view
        this.currentBodySystem = 'tổng quan';
        this.selectBodySystem('tổng quan');
        this.setupBodyTooltips();
    },

    // ======================================================
    //  EXPERIMENTS
    // ======================================================
    renderExperiments() {
        const container = document.getElementById('experiments-container');
        if (!container) return;

        container.innerHTML = `
            <div class="experiment-card scroll-reveal">
                <div class="experiment-header">
                    <span class="experiment-icon">🔄</span>
                    <h3 class="experiment-title">Con lắc đơn</h3>
                </div>
                <p class="experiment-desc">Mô phỏng dao động với vật lý thực: α = -g/L·sin(θ) và damping. Điều chỉnh biên độ và xem dao động tắt dần!</p>
                <div class="experiment-sim">
                    <div class="pendulum-sim">
                        <div class="pendulum-pivot"></div>
                        <div class="pendulum-string" id="pendulum-string"><div class="pendulum-bob"></div></div>
                        <div class="pendulum-angle-label" id="pendulum-angle-display">0°</div>
                    </div>
                </div>
                <div class="experiment-controls">
                    <div class="exp-slider-container">
                        <label>Biên độ:</label>
                        <input type="range" class="exp-slider" id="pendulum-amplitude" min="10" max="60" value="30" oninput="app.setPendulumAmplitude(this.value)">
                        <span class="exp-slider-value" id="pendulum-amp-value">30°</span>
                    </div>
                    <button class="btn-exp" onclick="app.startPendulum()">▶ Chạy</button>
                    <button class="btn-exp-outline" onclick="app.stopPendulum()">⏹ Dừng</button>
                </div>
            </div>

            <div class="experiment-card scroll-reveal">
                <div class="experiment-header">
                    <span class="experiment-icon">🔦</span>
                    <h3 class="experiment-title">Định luật phản xạ ánh sáng</h3>
                </div>
                <p class="experiment-desc">Mô phỏng tia sáng phản xạ trên gương phẳng. Góc tới = Góc phản xạ. Điều chỉnh góc tới để kiểm chứng!</p>
                <div class="experiment-sim">
                    <svg class="reflection-canvas" width="340" height="240" viewBox="0 0 340 240">
                        <line x1="170" y1="10" x2="170" y2="230" stroke="#475569" stroke-width="4" stroke-dasharray="10,5"/>
                        <rect x="164" y="10" width="12" height="220" fill="#E2E8F0" opacity="0.5" rx="2"/>
                        <line x1="30" y1="200" x2="170" y2="110" stroke="#F59E0B" stroke-width="3.5" id="incident-ray-r" stroke-linecap="round" opacity="0.9"/>
                        <line x1="170" y1="110" x2="310" y2="200" stroke="#EF4444" stroke-width="3.5" id="reflected-ray-r" stroke-linecap="round" opacity="0.9"/>
                        <line x1="170" y1="110" x2="255" y2="110" stroke="#6366F1" stroke-width="2" stroke-dasharray="6,3"/>
                        <text x="235" y="105" fill="#6366F1" font-size="11" font-weight="700">Pháp tuyến</text>
                        <path d="M 135 110 A 35 35 0 0 1 114.1 87.3" fill="none" stroke="#F59E0B" stroke-width="2" id="arc-incident" opacity="0.8"/>
                        <path d="M 205 110 A 35 35 0 0 0 225.9 87.3" fill="none" stroke="#EF4444" stroke-width="2" id="arc-reflected" opacity="0.8"/>
                        <text x="38" y="218" fill="#F59E0B" font-size="13" font-weight="800">Tia tới</text>
                        <text x="235" y="218" fill="#EF4444" font-size="13" font-weight="800">Tia phản xạ</text>
                        <text id="label-angle-i" x="115" y="98" fill="#F59E0B" font-size="14" font-weight="900" text-anchor="middle">40°</text>
                        <text id="label-angle-r" x="210" y="98" fill="#EF4444" font-size="14" font-weight="900" text-anchor="middle">40°</text>
                        <text x="174" y="135" fill="#475569" font-size="11" font-weight="700">Gương phẳng</text>
                    </svg>
                </div>
                <div class="experiment-controls">
                    <div class="exp-slider-container">
                        <label>Góc tới:</label>
                        <input type="range" class="exp-slider" id="reflection-angle" min="10" max="80" value="40" oninput="app.updateReflection(this.value)">
                        <span class="exp-slider-value" id="reflection-angle-value">40°</span>
                    </div>
                </div>
            </div>

            <div class="experiment-card scroll-reveal">
                <div class="experiment-header">
                    <span class="experiment-icon">💡</span>
                    <h3 class="experiment-title">Mạch điện đơn giản</h3>
                </div>
                <p class="experiment-desc">Pin + Bóng đèn + Công tắc. Bật công tắc để thấy dòng điện chạy qua mạch và bóng đèn sáng lên!</p>
                <div class="experiment-sim">
                    <div class="circuit-sim">
                        <div class="circuit-battery"><span class="battery-plus">+</span><span class="battery-minus">−</span></div>
                        <div class="circuit-wire" id="wire-1"></div>
                        <div class="circuit-bulb" id="circuit-bulb"><div class="bulb-light" id="bulb-light"></div></div>
                        <div class="circuit-wire" id="wire-2"></div>
                        <div class="circuit-switch" id="circuit-switch" onclick="app.toggleCircuit()"><div class="switch-lever"></div></div>
                        <div class="circuit-wire" id="wire-3"></div>
                        <div class="circuit-battery"><span class="battery-plus">+</span><span class="battery-minus">−</span></div>
                    </div>
                </div>
                <div class="experiment-controls">
                    <button class="btn-exp" onclick="app.toggleCircuit()">🔘 Bật/Tắt</button>
                    <span id="circuit-status" style="font-size:14px;font-weight:600;color:var(--text-secondary)">Mạch đang tắt</span>
                </div>
            </div>

            <div class="experiment-card scroll-reveal">
                <div class="experiment-header">
                    <span class="experiment-icon">🏊</span>
                    <h3 class="experiment-title">Định luật Archimedes</h3>
                </div>
                <p class="experiment-desc">Lực đẩy Archimedes tác dụng lên vật trong chất lỏng. Vật chìm hay nổi phụ thuộc vào khối lượng riêng!</p>
                <div class="experiment-sim">
                    <div class="archimedes-sim">
                        <div class="archimedes-tank">
                            <div class="archimedes-water" id="archimedes-water"></div>
                            <div class="archimedes-object" id="archimedes-object"></div>
                        </div>
                        <div class="archimedes-info">
                            <div>🏋️ Trọng lượng: <strong>2N</strong></div>
                            <div>📏 Thể tích: <strong>50cm³</strong></div>
                            <div>🌊 Lực đẩy: <span class="info-value" id="archimedes-force">0N</span></div>
                            <div>📊 Vật: <span id="archimedes-status" style="font-weight:700">Đang ở trên</span></div>
                        </div>
                    </div>
                </div>
                <div class="experiment-controls">
                    <button class="btn-exp" onclick="app.dropObject()">🔽 Thả vật</button>
                    <button class="btn-exp-outline" onclick="app.resetObject()">🔄 Reset</button>
                </div>
            </div>

            <div class="experiment-card scroll-reveal">
                <div class="experiment-header">
                    <span class="experiment-icon">🌊</span>
                    <h3 class="experiment-title">Áp suất chất lỏng</h3>
                </div>
                <p class="experiment-desc">Áp suất chất lỏng tăng theo độ sâu. Các lỗ ở đáy có tia nước phun xa hơn lỗ ở gần mặt thoáng!</p>
                <div class="experiment-sim">
                    <div class="liquid-pressure-sim">
                        <div class="liquid-pressure-tank" id="pressure-tank">
                            <div class="liquid-pressure-water" id="pressure-water" style="height:60%"></div>
                            <div class="liquid-pressure-hole" id="hole-1" style="bottom:20%"></div>
                            <div class="liquid-pressure-hole" id="hole-2" style="bottom:45%"></div>
                            <div class="liquid-pressure-hole" id="hole-3" style="bottom:70%"></div>
                            <div class="liquid-pressure-jet" id="jet-1" style="bottom:calc(20% + 6px)"></div>
                            <div class="liquid-pressure-jet" id="jet-2" style="bottom:calc(45% + 6px)"></div>
                            <div class="liquid-pressure-jet" id="jet-3" style="bottom:calc(70% + 6px)"></div>
                        </div>
                        <div class="liquid-pressure-info">
                            <div class="info-item"><span style="font-size:11px">Đáy</span><span class="info-value" id="pressure-bottom">540 Pa</span></div>
                            <div class="info-item"><span style="font-size:11px">Giữa</span><span class="info-value" id="pressure-middle">270 Pa</span></div>
                            <div class="info-item"><span style="font-size:11px">Mặt</span><span class="info-value" id="pressure-top">0 Pa</span></div>
                        </div>
                        <div class="exp-slider-container" style="max-width:260px">
                            <label>Mực nước:</label>
                            <input type="range" class="exp-slider" id="pressure-slider" min="30" max="90" value="60" oninput="app.updatePressure(this.value)">
                            <span class="exp-slider-value" id="pressure-level">60%</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="experiment-card scroll-reveal">
                <div class="experiment-header">
                    <span class="experiment-icon">🏎️</span>
                    <h3 class="experiment-title">Định luật II Newton - Lực & Gia tốc</h3>
                </div>
                <p class="experiment-desc">a = F/m. Gia tốc tỷ lệ thuận với lực và tỷ lệ nghịch với khối lượng. Thay đổi lực và khối lượng để xem tác động!</p>
                <div class="experiment-sim">
                    <div class="newton-sim">
                        <div class="newton-surface">
                            <div class="newton-cart" id="newton-cart" style="left:10px">🧊</div>
                            <div class="newton-arrow" id="newton-arrow" style="left:10px;width:60px"></div>
                        </div>
                        <div class="newton-chart">
                            <div class="newton-chart-bar" id="chart-bar-force" style="left:30px;height:0"></div>
                            <div class="newton-chart-bar" id="chart-bar-accel" style="left:80px;height:0;background:linear-gradient(to top,var(--success),#34D399)"></div>
                            <div class="newton-chart-label" style="left:30px">Lực (N)</div>
                            <div class="newton-chart-label" style="left:80px">Gia tốc (m/s²)</div>
                        </div>
                    </div>
                </div>
                <div class="experiment-controls">
                    <div class="exp-slider-container"><label>Lực (N):</label><input type="range" class="exp-slider" id="newton-force" min="1" max="10" value="5" oninput="app.updateNewton()"><span class="exp-slider-value" id="newton-force-value">5N</span></div>
                    <div class="exp-slider-container"><label>Khối lượng (kg):</label><input type="range" class="exp-slider" id="newton-mass" min="1" max="10" value="2" oninput="app.updateNewton()"><span class="exp-slider-value" id="newton-mass-value">2kg</span></div>
                    <button class="btn-exp" onclick="app.startNewton()">▶ Chạy</button>
                    <button class="btn-exp-outline" onclick="app.resetNewton()">⬅ Reset</button>
                </div>
                <div style="text-align:center;margin-top:8px;font-size:14px;color:var(--text-secondary)">
                    <span>Gia tốc: <strong id="newton-result" style="color:var(--primary);font-size:18px">2.50 m/s²</strong></span>
                    <span style="margin:0 16px">|</span>
                    <span>Công thức: <strong id="newton-formula">a = F/m = 5/2 = 2.50 m/s²</strong></span>
                </div>
            </div>

            <div class="experiment-card scroll-reveal">
                <div class="experiment-header">
                    <span class="experiment-icon">🎯</span>
                    <h3 class="experiment-title">Chuyển động ném ngang</h3>
                </div>
                <p class="experiment-desc">Quỹ đạo parabol của vật bị ném. Điều chỉnh vận tốc và góc bắn để thấy đường bay thay đổi!</p>
                <div class="experiment-sim">
                    <div class="projectile-sim">
                        <div class="projectile-area">
                            <div class="projectile-ground"></div>
                            <div class="projectile-cannon" id="projectile-cannon" style="transform:rotate(-30deg)">🔫</div>
                            <div class="projectile-ball" id="projectile-ball"></div>
                        </div>
                    </div>
                </div>
                <div class="experiment-controls">
                    <div class="exp-slider-container"><label>Vận tốc (m/s):</label><input type="range" class="exp-slider" id="proj-velocity" min="5" max="30" value="15" oninput="app.updateProjectileInfo()"><span class="exp-slider-value" id="proj-velocity-value">15</span></div>
                    <div class="exp-slider-container"><label>Góc bắn:</label><input type="range" class="exp-slider" id="proj-angle" min="15" max="75" value="30" oninput="app.updateProjectileInfo()"><span class="exp-slider-value" id="proj-angle-value">30°</span></div>
                    <button class="btn-exp" onclick="app.fireProjectile()">🚀 Bắn</button>
                    <button class="btn-exp-outline" onclick="app.resetProjectile()">🔄 Reset</button>
                </div>
                <div class="projectile-info">
                    <div class="info-item"><span>📏 Tầm xa</span><span class="info-value" id="proj-range">0 m</span></div>
                    <div class="info-item"><span>📐 Độ cao max</span><span class="info-value" id="proj-maxh">0 m</span></div>
                    <div class="info-item"><span>⏱ Thời gian</span><span class="info-value" id="proj-time">0 s</span></div>
                    <div class="info-item"><span>💨 Vận tốc</span><span class="info-value" id="proj-v0">15 m/s</span></div>
                </div>
            </div>

            <div class="experiment-card scroll-reveal">
                <div class="experiment-header">
                    <span class="experiment-icon">🎱</span>
                    <h3 class="experiment-title">Va chạm đàn hồi</h3>
                </div>
                <p class="experiment-desc">Va chạm đàn hồi giữa 2 vật. Bảo toàn động lượng và động năng! Thay đổi khối lượng và vận tốc.</p>
                <div class="experiment-sim">
                    <div class="collision-sim">
                        <div class="collision-surface" id="collision-surface">
                            <div class="collision-ball b1" id="ball-1" style="left:20px;bottom:8px">m₁</div>
                            <div class="collision-ball b2" id="ball-2" style="left:340px;bottom:8px">m₂</div>
                        </div>
                    </div>
                </div>
                <div class="experiment-controls">
                    <div class="exp-slider-container" style="max-width:160px"><label>m₁:</label><input type="range" class="exp-slider" id="coll-mass1" min="1" max="10" value="3" oninput="app.updateCollisionInfo()"><span class="exp-slider-value" id="coll-mass1-value">3</span></div>
                    <div class="exp-slider-container" style="max-width:160px"><label>v₁:</label><input type="range" class="exp-slider" id="coll-vel1" min="1" max="8" value="4" oninput="app.updateCollisionInfo()"><span class="exp-slider-value" id="coll-vel1-value">4</span></div>
                    <div class="exp-slider-container" style="max-width:160px"><label>m₂:</label><input type="range" class="exp-slider" id="coll-mass2" min="1" max="10" value="2" oninput="app.updateCollisionInfo()"><span class="exp-slider-value" id="coll-mass2-value">2</span></div>
                    <div class="exp-slider-container" style="max-width:160px"><label>v₂:</label><input type="range" class="exp-slider" id="coll-vel2" min="-4" max="4" value="0" oninput="app.updateCollisionInfo()"><span class="exp-slider-value" id="coll-vel2-value">0</span></div>
                </div>
                <div class="collision-info">
                    <div class="info-item"><span>Động lượng trước</span><span class="info-value" id="coll-p-before">12 kg·m/s</span></div>
                    <div class="info-item"><span>Động lượng sau</span><span class="info-value" id="coll-p-after">12 kg·m/s</span></div>
                    <div class="info-item"><span>v₁' sau VC</span><span class="info-value" id="coll-v1-after">0 m/s</span></div>
                    <div class="info-item"><span>v₂' sau VC</span><span class="info-value" id="coll-v2-after">0 m/s</span></div>
                </div>
                <div style="text-align:center;margin-top:8px">
                    <button class="btn-exp" onclick="app.startCollision()">⚡ Va chạm!</button>
                    <button class="btn-exp-outline" onclick="app.resetCollision()">🔄 Reset</button>
                </div>
            </div>
        `;

        // Initialize experiments
        setTimeout(() => {
            this.updateReflection(40);
            this.updateNewton();
            this.updateCollisionInfo();
            this.updateProjectileInfo();
        }, 100);
    },

    // ======================================================
    //  EXPERIMENT LOGIC (unchanged from v2)
    // ======================================================
    pendulumInterval: null, pendulumAngle: 30, pendulumDirection: 1, pendulumAmplitude: 30,
    setPendulumAmplitude(val) {
        this.pendulumAmplitude = parseInt(val);
        const display = document.getElementById('pendulum-amp-value');
        if (display) display.textContent = val + '°';
        this.stopPendulum();
        this.pendulumAngle = 0;
        const string = document.getElementById('pendulum-string');
        if (string) string.style.transform = 'rotate(0deg)';
        const angleDisplay = document.getElementById('pendulum-angle-display');
        if (angleDisplay) angleDisplay.textContent = '0°';
    },
    startPendulum() {
        this.stopPendulum();
        const string = document.getElementById('pendulum-string');
        if (!string) return;
        const amp = this.pendulumAmplitude;
        this.pendulumAngle = amp * Math.PI / 180;
        this.pendulumVelocity = 0;
        const g = 9.81, L = 1.2, damping = 0.997;
        this.pendulumInterval = setInterval(() => {
            const alpha = -(g / L) * Math.sin(this.pendulumAngle);
            this.pendulumVelocity += alpha * 0.02;
            this.pendulumAngle += this.pendulumVelocity * 0.02;
            this.pendulumVelocity *= damping;
            const deg = this.pendulumAngle * 180 / Math.PI;
            string.style.transform = `rotate(${deg}deg)`;
            const angleDisplay = document.getElementById('pendulum-angle-display');
            if (angleDisplay) angleDisplay.textContent = Math.round(Math.abs(deg)) + '°';
            if (Math.abs(this.pendulumVelocity) < 0.001 && Math.abs(this.pendulumAngle) < 0.01) this.stopPendulum();
        }, 20);
    },
    stopPendulum() { if (this.pendulumInterval) { clearInterval(this.pendulumInterval); this.pendulumInterval = null; } },

    updateReflection(angle) {
        angle = parseInt(angle);
        const display = document.getElementById('reflection-angle-value');
        if (display) display.textContent = angle + '°';
        const svg = document.querySelector('.reflection-canvas');
        if (!svg) return;
        const centerX = 160, centerY = 100, len = 140;
        const rad = angle * Math.PI / 180;
        const incX = centerX - len * Math.cos(rad);
        const incY = centerY + len * Math.sin(rad);
        const refX = centerX + len * Math.cos(rad);
        const refY = centerY + len * Math.sin(rad);

        const incRay = document.getElementById('incident-ray-r');
        const refRay = document.getElementById('reflected-ray-r');
        if (incRay) { incRay.setAttribute('x1', incX); incRay.setAttribute('y1', incY); incRay.setAttribute('x2', centerX); incRay.setAttribute('y2', centerY); }
        if (refRay) { refRay.setAttribute('x1', centerX); refRay.setAttribute('y1', centerY); refRay.setAttribute('x2', refX); refRay.setAttribute('y2', refY); }

        const arcR = 35;
        const arcI = document.getElementById('arc-incident');
        if (arcI) {
            const endX = centerX - arcR * Math.cos(rad);
            const endY = centerY - arcR * Math.sin(rad);
            arcI.setAttribute('d', `M ${centerX - arcR} ${centerY} A ${arcR} ${arcR} 0 0 1 ${endX} ${endY}`);
        }
        const arcRr = document.getElementById('arc-reflected');
        if (arcRr) {
            const endX = centerX + arcR * Math.cos(rad);
            const endY = centerY - arcR * Math.sin(rad);
            arcRr.setAttribute('d', `M ${centerX + arcR} ${centerY} A ${arcR} ${arcR} 0 0 0 ${endX} ${endY}`);
        }
        const labelI = document.getElementById('label-angle-i');
        const labelR = document.getElementById('label-angle-r');
        if (labelI) {
            labelI.textContent = angle + '°';
            const midAngle = rad / 2, midR = arcR + 16;
            labelI.setAttribute('x', centerX - midR * Math.cos(midAngle) - 8);
            labelI.setAttribute('y', centerY - midR * Math.sin(midAngle) + 4);
        }
        if (labelR) {
            labelR.textContent = angle + '°';
            const midAngle = rad / 2, midR = arcR + 16;
            labelR.setAttribute('x', centerX + midR * Math.cos(midAngle) - 8);
            labelR.setAttribute('y', centerY - midR * Math.sin(midAngle) + 4);
        }
    },

    circuitOn: false,
    toggleCircuit() {
        this.circuitOn = !this.circuitOn;
        const sw = document.getElementById('circuit-switch');
        const bulb = document.getElementById('circuit-bulb');
        const status = document.getElementById('circuit-status');
        const wires = document.querySelectorAll('.circuit-wire');
        if (sw) sw.classList.toggle('on', this.circuitOn);
        if (bulb) {
            bulb.classList.toggle('on', this.circuitOn);
            if (this.circuitOn) {
                const sim = document.querySelector('.circuit-sim');
                if (sim) {
                    for (let i = 0; i < 6; i++) {
                        const spark = document.createElement('div');
                        spark.className = 'circuit-spark';
                        spark.style.left = (40 + Math.random() * 200) + 'px';
                        spark.style.top = (10 + Math.random() * 30) + 'px';
                        spark.style.animationDelay = (Math.random() * 0.5) + 's';
                        sim.appendChild(spark);
                        setTimeout(() => spark.remove(), 1000);
                    }
                }
            }
        }
        wires.forEach(w => w.classList.toggle('on', this.circuitOn));
        if (status) {
            status.textContent = this.circuitOn ? '⚡ Mạch đang bật' : '⛔ Mạch đang tắt';
            status.style.color = this.circuitOn ? 'var(--success)' : 'var(--text-secondary)';
        }
    },

    objectDropped: false,
    dropObject() {
        const obj = document.getElementById('archimedes-object');
        const water = document.getElementById('archimedes-water');
        const force = document.getElementById('archimedes-force');
        const status = document.getElementById('archimedes-status');
        const tank = document.querySelector('.archimedes-tank');
        if (!obj || !water || !force || !status) return;
        this.objectDropped = true;
        obj.classList.add('dropped');
        water.style.height = '80%';
        force.textContent = '0.5N';
        status.textContent = 'Vật nổi trong nước';
        status.style.color = 'var(--success)';
        if (tank) {
            for (let i = 0; i < 8; i++) {
                const drop = document.createElement('div');
                drop.className = 'water-drop';
                drop.style.left = (10 + Math.random() * 80) + '%';
                drop.style.animationDelay = (Math.random() * 0.3) + 's';
                tank.appendChild(drop);
                setTimeout(() => drop.remove(), 1000);
            }
        }
    },
    resetObject() {
        const obj = document.getElementById('archimedes-object');
        const water = document.getElementById('archimedes-water');
        const force = document.getElementById('archimedes-force');
        const status = document.getElementById('archimedes-status');
        if (!obj || !water || !force || !status) return;
        this.objectDropped = false;
        obj.classList.remove('dropped');
        water.style.height = '70%';
        force.textContent = '0N';
        status.textContent = 'Đang ở trên';
        status.style.color = 'var(--text)';
    },

    updatePressure(val) {
        const pct = parseInt(val);
        const water = document.getElementById('pressure-water');
        const level = document.getElementById('pressure-level');
        const bottom = document.getElementById('pressure-bottom');
        const middle = document.getElementById('pressure-middle');
        const top = document.getElementById('pressure-top');
        if (water) water.style.height = pct + '%';
        if (level) level.textContent = pct + '%';
        const pBottom = Math.round(pct * pct * 0.15);
        const pMid = Math.round(pct * (pct/2) * 0.15);
        if (bottom) bottom.textContent = pBottom + ' Pa';
        if (middle) middle.textContent = pMid + ' Pa';
        if (top) top.textContent = '0 Pa';
        for (let i = 1; i <= 3; i++) {
            const hole = document.getElementById(`hole-${i}`);
            const jet = document.getElementById(`jet-${i}`);
            if (hole && jet) {
                const holePct = i === 1 ? 20 : i === 2 ? 45 : 70;
                const isUnderwater = holePct <= pct;
                hole.style.display = isUnderwater ? 'block' : 'none';
                jet.style.display = isUnderwater ? 'block' : 'none';
                if (isUnderwater) {
                    const depth = (pct - holePct) / 100;
                    const jetLen = Math.round(depth * 120);
                    jet.style.width = jetLen + 'px';
                    jet.style.opacity = Math.min(0.3 + depth * 1.5, 0.8);
                    jet.style.animation = 'none';
                    jet.offsetHeight;
                    jet.style.animation = `jetFlow ${0.5 + depth * 2}s ease-in-out infinite`;
                }
            }
        }
    },

    newtonInterval: null, newtonPosition: 10, newtonVelocity: 0,
    updateNewton() {
        const force = document.getElementById('newton-force');
        const mass = document.getElementById('newton-mass');
        if (!force || !mass) return;
        const f = parseInt(force.value);
        const m = parseInt(mass.value);
        const a = f / m;
        const forceVal = document.getElementById('newton-force-value');
        const massVal = document.getElementById('newton-mass-value');
        const result = document.getElementById('newton-result');
        if (forceVal) forceVal.textContent = f + 'N';
        if (massVal) massVal.textContent = m + 'kg';
        if (result) result.textContent = a.toFixed(2) + ' m/s²';
        const formulaText = document.getElementById('newton-formula');
        if (formulaText) formulaText.textContent = `a = F/m = ${f}/${m} = ${a.toFixed(2)} m/s²`;
        const barF = document.getElementById('chart-bar-force');
        const barA = document.getElementById('chart-bar-accel');
        if (barF) barF.style.height = (f * 8) + 'px';
        if (barA) barA.style.height = Math.min(a * 10, 80) + 'px';
        const arrow = document.getElementById('newton-arrow');
        if (arrow) arrow.style.width = Math.min(f * 10, 100) + 'px';
    },
    startNewton() {
        this.stopNewton();
        const force = document.getElementById('newton-force')?.value || 5;
        const mass = document.getElementById('newton-mass')?.value || 2;
        const accel = parseInt(force) / parseInt(mass);
        this.newtonPosition = 10;
        this.newtonVelocity = 0;
        const cart = document.getElementById('newton-cart');
        if (!cart) return;
        const maxPos = 350;
        this.newtonInterval = setInterval(() => {
            this.newtonVelocity += accel * 0.05;
            this.newtonPosition += this.newtonVelocity;
            if (this.newtonPosition > maxPos) { this.newtonPosition = maxPos; this.stopNewton(); }
            cart.style.left = this.newtonPosition + 'px';
        }, 30);
    },
    stopNewton() { if (this.newtonInterval) { clearInterval(this.newtonInterval); this.newtonInterval = null; } },
    resetNewton() { this.stopNewton(); this.newtonPosition = 10; this.newtonVelocity = 0; const cart = document.getElementById('newton-cart'); if (cart) cart.style.left = '10px'; },

    projectileInterval: null, projTrailDots: [],
    updateProjectileInfo() {
        const vel = document.getElementById('proj-velocity');
        const ang = document.getElementById('proj-angle');
        if (!vel || !ang) return;
        const v = parseInt(vel.value), a = parseInt(ang.value);
        const rad = a * Math.PI / 180, g = 9.81;
        const velVal = document.getElementById('proj-velocity-value');
        const angVal = document.getElementById('proj-angle-value');
        const v0 = document.getElementById('proj-v0');
        if (velVal) velVal.textContent = v;
        if (angVal) angVal.textContent = a + '°';
        if (v0) v0.textContent = v + ' m/s';
        const vx = v * Math.cos(rad), vy = v * Math.sin(rad);
        const time = (2 * vy) / g, range = vx * time, maxH = (vy * vy) / (2 * g);
        const rangeEl = document.getElementById('proj-range');
        const maxhEl = document.getElementById('proj-maxh');
        const timeEl = document.getElementById('proj-time');
        if (rangeEl) rangeEl.textContent = range.toFixed(1) + ' m';
        if (maxhEl) maxhEl.textContent = maxH.toFixed(1) + ' m';
        if (timeEl) timeEl.textContent = time.toFixed(2) + ' s';
        const cannon = document.getElementById('projectile-cannon');
        if (cannon) cannon.style.transform = `rotate(${-a}deg)`;
        this.drawPredictedTrajectory(v, a);
    },
    drawPredictedTrajectory(v, a) {
        const area = document.querySelector('.projectile-area');
        if (!area) return;
        const old = document.getElementById('proj-prediction');
        if (old) old.remove();
        const rad = a * Math.PI / 180, g = 9.81;
        const vx = v * Math.cos(rad), vy = v * Math.sin(rad);
        const totalTime = (2 * vy) / g, range = vx * totalTime, maxH = (vy * vy) / (2 * g);
        const areaW = area.offsetWidth - 80, areaH = area.offsetHeight - 60;
        const posScale = Math.min(areaW / Math.max(range, 1), areaH / Math.max(maxH, 1), 7);
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('id', 'proj-prediction');
        svg.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:2';
        area.appendChild(svg);
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        let d = '';
        const steps = 30;
        for (let i = 0; i <= steps; i++) {
            const t = (i / steps) * totalTime;
            const x = vx * t * posScale, y = vy * t * posScale - 0.5 * g * t * t * posScale;
            if (y < 0) break;
            const px = 60 + x, py = 40 + y;
            d += i === 0 ? `M ${px} ${py}` : `L ${px} ${py}`;
        }
        path.setAttribute('d', d);
        path.setAttribute('stroke', 'rgba(255,200,50,0.3)');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-dasharray', '5,5');
        path.setAttribute('fill', 'none');
        svg.appendChild(path);
    },
    fireProjectile() {
        if (this.projectileInterval) { clearInterval(this.projectileInterval); this.projectileInterval = null; }
        const vel = document.getElementById('proj-velocity');
        const ang = document.getElementById('proj-angle');
        if (!vel || !ang) return;
        const v = parseInt(vel.value), a = parseInt(ang.value);
        const rad = a * Math.PI / 180, g = 9.81;
        const ball = document.getElementById('projectile-ball');
        const area = document.querySelector('.projectile-area');
        if (!ball || !area) return;
        area.querySelectorAll('.projectile-trail-dot').forEach(el => el.remove());
        const pred = document.getElementById('proj-prediction');
        if (pred) pred.remove();
        ball.style.display = 'block';
        ball.style.left = '60px';
        ball.style.bottom = '40px';
        const vx = v * Math.cos(rad), vy = v * Math.sin(rad);
        const totalTime = (2 * vy) / g, range = vx * totalTime, maxH = (vy * vy) / (2 * g);
        const areaW = area.offsetWidth - 80, areaH = area.offsetHeight - 60;
        const posScale = Math.min(areaW / Math.max(range, 1), areaH / Math.max(maxH, 1), 7);
        this.projTrailDots = [];
        let t = 0;
        const dt = 0.025;
        this.projectileInterval = setInterval(() => {
            t += dt;
            const x = vx * t, y = vy * t - 0.5 * g * t * t;
            if (y < 0 || x > range * 1.05) { clearInterval(this.projectileInterval); this.projectileInterval = null; return; }
            const px = 60 + x * posScale, py = 40 + y * posScale;
            ball.style.left = Math.min(px, areaW - 10) + 'px';
            ball.style.bottom = Math.max(py, 0) + 'px';
            if (this.projTrailDots.length % 2 === 0) {
                const dot = document.createElement('div');
                dot.className = 'projectile-trail-dot';
                dot.style.left = px + 'px';
                dot.style.bottom = py + 'px';
                dot.style.opacity = Math.max(0.15, 1 - this.projTrailDots.length * 0.015);
                area.appendChild(dot);
                this.projTrailDots.push(dot);
            }
        }, 25);
    },
    resetProjectile() {
        if (this.projectileInterval) { clearInterval(this.projectileInterval); this.projectileInterval = null; }
        const ball = document.getElementById('projectile-ball');
        const area = document.querySelector('.projectile-area');
        if (ball) ball.style.display = 'none';
        if (area) area.querySelectorAll('.projectile-trail-dot').forEach(d => d.remove());
        this.projTrailDots = [];
        const pred = document.getElementById('proj-prediction');
        if (pred) pred.remove();
    },

    collisionInterval: null, collisionRunning: false, collisionPhase: '',
    updateCollisionInfo() {
        const m1 = document.getElementById('coll-mass1'), v1 = document.getElementById('coll-vel1');
        const m2 = document.getElementById('coll-mass2'), v2 = document.getElementById('coll-vel2');
        if (!m1 || !v1 || !m2 || !v2) return;
        const mass1 = parseInt(m1.value), vel1 = parseInt(v1.value), mass2 = parseInt(m2.value), vel2 = parseInt(v2.value);
        const el1 = document.getElementById('coll-mass1-value'), el2 = document.getElementById('coll-vel1-value');
        const el3 = document.getElementById('coll-mass2-value'), el4 = document.getElementById('coll-vel2-value');
        if (el1) el1.textContent = mass1; if (el2) el2.textContent = vel1; if (el3) el3.textContent = mass2; if (el4) el4.textContent = vel2;
        const pBefore = mass1 * vel1 + mass2 * vel2;
        const totalM = mass1 + mass2;
        const v1After = ((mass1 - mass2) * vel1 + 2 * mass2 * vel2) / totalM;
        const v2After = ((mass2 - mass1) * vel2 + 2 * mass1 * vel1) / totalM;
        const pAfter = mass1 * v1After + mass2 * v2After;
        const pb = document.getElementById('coll-p-before');
        const pa = document.getElementById('coll-p-after');
        const v1a = document.getElementById('coll-v1-after');
        const v2a = document.getElementById('coll-v2-after');
        if (pb) pb.textContent = pBefore + ' kg·m/s';
        if (pa) pa.textContent = pAfter.toFixed(2) + ' kg·m/s';
        if (v1a) v1a.textContent = v1After.toFixed(2) + ' m/s';
        if (v2a) v2a.textContent = v2After.toFixed(2) + ' m/s';
    },
    startCollision() {
        if (this.collisionInterval) { clearInterval(this.collisionInterval); this.collisionInterval = null; }
        if (this.collisionRunning) return;
        this.collisionRunning = true; this.collisionPhase = 'approach';
        const m1 = parseInt(document.getElementById('coll-mass1').value);
        const v1 = parseInt(document.getElementById('coll-vel1').value);
        const m2 = parseInt(document.getElementById('coll-mass2').value);
        const v2 = parseInt(document.getElementById('coll-vel2').value);
        const ball1 = document.getElementById('ball-1');
        const ball2 = document.getElementById('ball-2');
        if (!ball1 || !ball2) return;
        const totalM = m1 + m2;
        const v1After = ((m1 - m2) * v1 + 2 * m2 * v2) / totalM;
        const v2After = ((m2 - m1) * v2 + 2 * m1 * v1) / totalM;
        const surface = document.getElementById('collision-surface');
        const surfaceW = surface ? surface.offsetWidth : 450;
        const padding = 15, ball1W = 36, ball2W = 46;
        let pos1 = padding, pos2 = surfaceW - padding - ball2W;
        const speedScale = 2.5;
        let v1px = v1 * speedScale, v2px = -v2 * speedScale;
        const v1pxA = v1After * speedScale, v2pxA = -v2After * speedScale;
        const sim = document.querySelector('.collision-sim');
        if (sim) sim.querySelectorAll('.collision-flash, .collision-particle').forEach(el => el.remove());
        this.collisionInterval = setInterval(() => {
            if (this.collisionPhase === 'approach') {
                pos1 += v1px; pos2 += v2px;
                if (pos1 + ball1W >= pos2) {
                    pos1 = pos2 - ball1W;
                    this.collisionPhase = 'separate';
                    v1px = v1pxA; v2px = v2pxA;
                    const pB = document.getElementById('coll-p-before');
                    const pA = document.getElementById('coll-p-after');
                    const v1a = document.getElementById('coll-v1-after');
                    const v2a = document.getElementById('coll-v2-after');
                    if (pB) pB.textContent = (m1 * v1 + m2 * v2) + ' kg·m/s';
                    if (pA) pA.textContent = (m1 * v1After + m2 * v2After).toFixed(2) + ' kg·m/s';
                    if (v1a) v1a.textContent = v1After.toFixed(2) + ' m/s';
                    if (v2a) v2a.textContent = v2After.toFixed(2) + ' m/s';
                    // Flash & particles
                    ball1.style.transition = 'box-shadow 0.1s';
                    ball2.style.transition = 'box-shadow 0.1s';
                    ball1.style.boxShadow = '0 0 40px rgba(255,200,50,0.9), 0 0 80px rgba(255,200,50,0.4)';
                    ball2.style.boxShadow = '0 0 40px rgba(255,200,50,0.9), 0 0 80px rgba(255,200,50,0.4)';
                    setTimeout(() => { ball1.style.transition = ''; ball2.style.transition = ''; }, 200);
                    if (surface) {
                        const cx = (parseInt(ball1.style.left) + parseInt(ball2.style.left)) / 2;
                        for (let i = 0; i < 10; i++) {
                            const p = document.createElement('div');
                            p.className = 'collision-particle';
                            const angle = (i / 10) * 2 * Math.PI;
                            const dist = 30 + Math.random() * 60;
                            p.style.cssText = `position:absolute;bottom:25px;left:${cx + 20}px;width:${4 + Math.random() * 6}px;height:${4 + Math.random() * 6}px;background:hsl(${30 + Math.random() * 30},100%,${50 + Math.random() * 30}%);border-radius:50%;pointer-events:none;z-index:10;animation:collParticle ${0.4 + Math.random() * 0.4}s ease-out forwards;--tx:${Math.cos(angle) * dist}px;--ty:${Math.sin(angle) * dist - 30}px;`;
                            surface.appendChild(p);
                            setTimeout(() => p.remove(), 1000);
                        }
                    }
                    setTimeout(() => { ball1.style.boxShadow = ''; ball2.style.boxShadow = ''; }, 300);
                }
            } else if (this.collisionPhase === 'separate') {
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
    }
};

document.addEventListener('DOMContentLoaded', () => app.init());
