/**
 * Quiz Module V2 - Premium
 * Handles quiz play, study mode, flashcard mode, achievements
 */
const QuizModule = (() => {
  let questions = [];
  let currentIndex = 0;
  let userAnswers = {};
  let submitted = false;
  let subject = null;
  let timerInterval = null;
  let seconds = 0;
  let quizResults = null;
  let currentGrade = '6';
  let studyMode = false; // false = quiz mode, true = study mode
  let isShuffled = false;
  let filteredQuestions = [];
  let isFiltered = false;

  // Keyboard shortcuts
  function setupKeyboardShortcuts() {
    document.addEventListener('keydown', handleKeyPress);
  }

  function removeKeyboardShortcuts() {
    document.removeEventListener('keydown', handleKeyPress);
  }

  function handleKeyPress(e) {
    if (submitted || !questions.length) return;
    
    // 1-4 for answer options
    if (e.key >= '1' && e.key <= '4') {
      e.preventDefault();
      const idx = parseInt(e.key) - 1;
      const q = questions[currentIndex];
      if (q && idx < (q.dapan || q.dapAn || []).length) {
        selectAnswer(q.id, idx);
      }
      return;
    }
    
    // Enter to next or submit
    if (e.key === 'Enter' && !e.shiftKey) {
      const q = questions[currentIndex];
      if (!q || userAnswers[q.id] === undefined) return;
      e.preventDefault();
      if (currentIndex === questions.length - 1 && Object.keys(userAnswers).length === questions.length) {
        submitQuiz();
      } else {
        nextQuestion();
      }
    }
    
    // Arrow navigation
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevQuestion();
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextQuestion();
    }
    
    // Escape to exit
    if (e.key === 'Escape') {
      e.preventDefault();
      if (confirm('Bạn có chắc muốn thoát?')) {
        App.navigate('/quiz');
      }
    }
  }

  function start(subjectKey, subjectName, questionsData) {
    questions = questionsData;
    currentIndex = 0;
    userAnswers = {};
    submitted = false;
    subject = subjectKey;
    seconds = 0;
    quizResults = null;
    studyMode = false;

    startTimer();
    renderQuizPage(subjectName);
    renderQuestion();
    setupKeyboardShortcuts();
  }

  function startStudyMode(subjectKey, subjectName, questionsData) {
    questions = questionsData;
    currentIndex = 0;
    userAnswers = {};
    submitted = true; // Show all answers
    subject = subjectKey;
    seconds = 0;
    quizResults = null;
    studyMode = true;

    renderStudyPage(subjectName);
    renderStudyQuestion();
    setupKeyboardShortcuts();
  }

  function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
      seconds++;
      const timerEl = document.getElementById('quizTimer');
      if (timerEl) {
        const min = String(Math.floor(seconds / 60)).padStart(2, '0');
        const sec = String(seconds % 60).padStart(2, '0');
        timerEl.textContent = `${min}:${sec}`;

        if (seconds > 600) timerEl.className = 'quiz-timer danger';
        else if (seconds > 300) timerEl.className = 'quiz-timer warning';
        else timerEl.className = 'quiz-timer';
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function renderQuizPage(subjectName) {
    const content = document.getElementById('appContent');
    if (!content) return;

    content.innerHTML = `
      <div class="quiz-page fade-in">
        <div class="quiz-container glass-2">
          <div class="quiz-header">
            <div class="quiz-header-top">
              <div class="quiz-header-left">
                <button class="quiz-back-btn" onclick="App.navigate('/quiz')" title="Quay lại">←</button>
                <h2>📝 ${subjectName}</h2>
              </div>
              <div class="quiz-timer" id="quizTimer">00:00</div>
            </div>
            <div class="quiz-progress-bar-track">
              <div class="quiz-progress-fill" id="quizProgressFill" style="width:0%"></div>
            </div>
            <div class="quiz-info-row">
              <span id="quizCounter">Câu 1/${questions.length}</span>
              <span id="quizAnswered">Đã làm: 0/${questions.length}</span>
              <span class="kbd-hint-badge">
                ⌨️ <kbd>1</kbd>-<kbd>4</kbd> ← → ↵
              </span>
            </div>
            <div class="quiz-dots" id="quizDots"></div>
          </div>

          <div class="quiz-body">
            <div class="quiz-question-area" id="quizQuestionArea">
              <div class="question-number" id="questionNumber">Câu 1</div>
              <h3 class="question-text" id="questionText">Đang tải...</h3>
            </div>
            <div class="quiz-options" id="quizOptions"></div>
          </div>

          <div class="quiz-footer">
            <button class="btn btn-outline btn-sm" id="prevBtn" onclick="QuizModule.prevQuestion()" style="visibility:hidden">
              ← Câu trước
            </button>
            <div class="quiz-footer-center">
              <span id="progressPercent" class="progress-percent-text">0%</span>
            </div>
            <button class="btn btn-primary btn-sm" id="nextBtn" onclick="QuizModule.nextQuestion()">
              Câu tiếp →
            </button>
            <button class="btn btn-success btn-sm" id="submitBtn" onclick="QuizModule.submitQuiz()" style="display:none">
              📨 Nộp bài
            </button>
          </div>
        </div>
      </div>
    `;

    // Load saved answers if any
    const saved = loadQuizState();
    if (saved && saved.subject === subject) {
      userAnswers = saved.userAnswers || {};
      currentIndex = saved.currentIndex || 0;
      seconds = saved.seconds || 0;
    }
  }

  function renderQuestion() {
    if (!questions.length) return;
    const q = questions[currentIndex];
    const total = questions.length;
    const answered = Object.keys(userAnswers).length;
    const progress = total > 0 ? ((answered) / total) * 100 : 0;

    const fill = document.getElementById('quizProgressFill');
    const counter = document.getElementById('quizCounter');
    const answeredEl = document.getElementById('quizAnswered');
    const qNum = document.getElementById('questionNumber');
    const qText = document.getElementById('questionText');
    const options = document.getElementById('quizOptions');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    const progressPercent = document.getElementById('progressPercent');

    if (fill) fill.style.width = `${progress}%`;
    if (counter) counter.textContent = `Câu ${currentIndex + 1}/${total}`;
    if (answeredEl) answeredEl.textContent = `Đã làm: ${answered}/${total}`;
    if (progressPercent) progressPercent.textContent = `${Math.round(progress)}%`;
    if (qNum) qNum.textContent = `Câu ${currentIndex + 1}`;
    if (qText) {
      qText.textContent = q.cauhoi || q.cauHoi || '';
      // Typewriter effect for question text
      qText.classList.add('question-typewriter');
    }

    if (prevBtn) prevBtn.style.visibility = currentIndex === 0 ? 'hidden' : 'visible';
    if (nextBtn) {
      nextBtn.style.display = currentIndex === total - 1 ? 'none' : 'inline-flex';
      nextBtn.disabled = userAnswers[q.id] === undefined;
    }
    if (submitBtn) {
      submitBtn.style.display = currentIndex === total - 1 ? 'inline-flex' : 'none';
      submitBtn.disabled = userAnswers[q.id] === undefined;
    }

    const letters = ['A', 'B', 'C', 'D'];
    const selected = userAnswers[q.id];

    if (options) {
      options.innerHTML = (q.dapan || q.dapAn || []).map((ans, i) => {
        let cls = 'quiz-option';
        if (!submitted) {
          if (selected === i) cls += ' selected';
        } else {
          cls += ' disabled';
          if (i === (q.dapAn || q.dapan)) cls += ' correct';
          if (selected === i && selected !== (q.dapAn || q.dapan)) cls += ' wrong';
        }
        return `
          <button class="${cls}" onclick="QuizModule.selectAnswer(${i})" ${submitted ? 'disabled' : ''}>
            <span class="option-letter">${letters[i]}</span>
            <span class="option-text">${ans}</span>
            <span class="kbd-hint">${letters[i].toLowerCase() === 'a' ? '1' : letters[i].toLowerCase() === 'b' ? '2' : letters[i].toLowerCase() === 'c' ? '3' : '4'}</span>
          </button>
        `;
      }).join('');

      if (submitted && q.explain) {
        const explainDiv = document.createElement('div');
        explainDiv.className = 'question-explain';
        explainDiv.innerHTML = `<strong>💡 Giải thích:</strong> ${q.explain}`;
        options.appendChild(explainDiv);
        // Scroll to explanation
        setTimeout(() => explainDiv.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
      }
    }

    renderDots();
    saveQuizState();
  }

  function renderStudyPage(subjectName) {
    const content = document.getElementById('appContent');
    if (!content) return;

    content.innerHTML = `
      <div class="quiz-page fade-in">
        <div class="quiz-container glass-2">
          <div class="quiz-header">
            <div class="quiz-header-top">
              <div class="quiz-header-left">
                <button class="quiz-back-btn" onclick="App.navigate('/study')" title="Quay lại">←</button>
                <h2>📖 Học: ${subjectName}</h2>
              </div>
              <div class="study-badge">📚 Chế độ học</div>
            </div>
            <div class="quiz-progress-bar-track">
              <div class="quiz-progress-fill" id="studyProgressFill" style="width:${((currentIndex + 1) / questions.length) * 100}%"></div>
            </div>
            <div class="quiz-info-row">
              <span id="studyCounter">Câu ${currentIndex + 1}/${questions.length}</span>
              <span class="kbd-hint-badge">
                ⌨️ <kbd>←</kbd> <kbd>→</kbd> <kbd>Esc</kbd>
              </span>
            </div>
          </div>

          <div class="quiz-body">
            <div class="quiz-question-area" id="studyQuestionArea"></div>
            <div class="quiz-options" id="studyOptions"></div>
          </div>

          <div class="quiz-footer">
            <button class="btn btn-outline btn-sm" id="studyPrevBtn" onclick="QuizModule.prevQuestion()" style="visibility:hidden">
              ← Câu trước
            </button>
            <span class="study-progress-dots" id="studyProgressDots"></span>
            <button class="btn btn-primary btn-sm" id="studyNextBtn" onclick="QuizModule.nextQuestion()">
              Câu tiếp →
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderStudyQuestion() {
    if (!questions.length) return;
    const q = questions[currentIndex];
    const total = questions.length;
    const progress = ((currentIndex + 1) / total) * 100;

    const fill = document.getElementById('studyProgressFill');
    const counter = document.getElementById('studyCounter');
    const qArea = document.getElementById('studyQuestionArea');
    const options = document.getElementById('studyOptions');
    const prevBtn = document.getElementById('studyPrevBtn');
    const nextBtn = document.getElementById('studyNextBtn');

    if (fill) fill.style.width = `${progress}%`;
    if (counter) counter.textContent = `Câu ${currentIndex + 1}/${total}`;
    if (prevBtn) prevBtn.style.visibility = currentIndex === 0 ? 'hidden' : 'visible';
    if (nextBtn) nextBtn.style.display = currentIndex === total - 1 ? 'none' : 'inline-flex';

    if (qArea) {
      qArea.innerHTML = `
        <div class="study-question-number">Câu ${currentIndex + 1}</div>
        <h3 class="question-text">${q.cauhoi || q.cauHoi || ''}</h3>
      `;
    }

    const letters = ['A', 'B', 'C', 'D'];
    const correctIdx = q.dapAn || q.dapan;

    if (options) {
      options.innerHTML = (q.dapan || q.dapAn || []).map((ans, i) => `
        <div class="quiz-option disabled ${i === correctIdx ? 'correct' : ''}">
          <span class="option-letter">${letters[i]}</span>
          <span class="option-text">${ans}</span>
          ${i === correctIdx ? '<span class="option-mark">✓ Đáp án</span>' : ''}
        </div>
      `).join('');

      if (q.explain) {
        const explainDiv = document.createElement('div');
        explainDiv.className = 'question-explain';
        explainDiv.innerHTML = `<strong>💡 Giải thích:</strong> ${q.explain}`;
        options.appendChild(explainDiv);
      }
    }

    renderStudyDots();
  }

  function renderStudyDots() {
    const container = document.getElementById('studyProgressDots');
    if (!container) return;

    container.innerHTML = questions.map((q, i) => `
      <span class="quiz-dot ${i === currentIndex ? 'current' : ''} ${i <= currentIndex ? 'answered' : ''}" 
            onclick="QuizModule.goToQuestion(${i})"></span>
    `).join('');
  }

  function renderDots() {
    const container = document.getElementById('quizDots');
    if (!container) return;

    container.innerHTML = questions.map((q, i) => `
      <span class="quiz-dot ${i === currentIndex ? 'current' : ''} ${userAnswers[q.id] !== undefined ? 'answered' : ''} ${submitted ? 'submitted' : ''}" 
            onclick="QuizModule.goToQuestion(${i})"></span>
    `).join('');
  }

  function goToQuestion(index) {
    if (index >= 0 && index < questions.length) {
      currentIndex = index;
      if (studyMode) {
        renderStudyQuestion();
      } else if (!submitted) {
        renderQuestion();
      }
    }
  }

  function selectAnswer(answerIndex) {
    if (submitted) return;
    const q = questions[currentIndex];
    if (!q) return;
    userAnswers[q.id] = answerIndex;
    renderQuestion();

    // Auto advance if all remaining questions answered
    const totalAnswered = Object.keys(userAnswers).length;
    if (totalAnswered === questions.length && currentIndex < questions.length - 1 && App.settings?.autoAdvance !== false) {
      setTimeout(() => nextQuestion(), 300);
    }
  }

  function nextQuestion() {
    if (currentIndex < questions.length - 1) {
      currentIndex++;
      if (studyMode) {
        renderStudyQuestion();
      } else {
        renderQuestion();
      }
    }
  }

  function prevQuestion() {
    if (currentIndex > 0) {
      currentIndex--;
      if (studyMode) {
        renderStudyQuestion();
      } else {
        renderQuestion();
      }
    }
  }

  async function submitQuiz() {
    if (submitted) return;
    
    // Check all answered
    const unanswered = questions.filter(q => userAnswers[q.id] === undefined);
    if (unanswered.length > 0) {
      const confirmSubmit = confirm(`Còn ${unanswered.length} câu chưa trả lời. Bạn có muốn nộp bài không?`);
      if (!confirmSubmit) return;
    }

    submitted = true;
    stopTimer();
    removeKeyboardShortcuts();

    App.showToast('Đang chấm điểm...', 'info');

    const answers = Object.entries(userAnswers).map(([question_id, selected]) => ({
      question_id,
      selected,
    }));

    try {
      const result = await API.submitQuiz({
        subject,
        answers,
        time_spent: seconds,
      });

      quizResults = result;
      
      // Try to save state
      try {
        localStorage.removeItem('quizState_' + subject);
      } catch(e) {}

      renderResults(result);
    } catch (err) {
      App.showToast('Lỗi khi nộp bài: ' + err.message, 'error');
      submitted = false;
      setupKeyboardShortcuts();
    }
  }

  function renderResults(result) {
    const content = document.getElementById('appContent');
    if (!content) return;

    removeKeyboardShortcuts();

    const score = result.score;
    let emoji, title, color;
    if (score >= 90) { emoji = '🏆'; title = 'Xuất sắc!'; color = '#10B981'; }
    else if (score >= 75) { emoji = '🎉'; title = 'Giỏi lắm!'; color = '#3B82F6'; }
    else if (score >= 60) { emoji = '👍'; title = 'Khá tốt!'; color = '#F59E0B'; }
    else if (score >= 40) { emoji = '💪'; title = 'Cố gắng thêm!'; color = '#EC4899'; }
    else { emoji = '📚'; title = 'Cần ôn tập thêm!'; color = '#EF4444'; }

    const min = String(Math.floor((result.time_spent || seconds) / 60)).padStart(2, '0');
    const sec = String((result.time_spent || seconds) % 60).padStart(2, '0');

    const correct = result.correct || 0;
    const total = result.total || questions.length;
    const wrong = total - correct;

    content.innerHTML = `
      <div class="result-page fade-in">
        <div class="result-card glass-2">
          <div class="result-emoji">${emoji}</div>
          <h2 class="result-title" style="color:${color}">${title}</h2>
          
          <div class="result-score-ring" style="background: conic-gradient(${color} ${score}%, #e8e8e8 ${score}%)">
            <div class="result-score-inner">
              <span class="result-score-value" style="color:${color}">${score}</span>
              <span class="result-score-unit">%</span>
            </div>
          </div>

          <div class="result-stats premium-stats">
            <div class="stat-item correct">
              <span class="stat-icon">✅</span>
              <span class="stat-value">${correct}</span>
              <span class="stat-label">Đúng</span>
            </div>
            <div class="stat-item wrong">
              <span class="stat-icon">❌</span>
              <span class="stat-value">${wrong}</span>
              <span class="stat-label">Sai</span>
            </div>
            <div class="stat-item time">
              <span class="stat-icon">⏱️</span>
              <span class="stat-value">${min}:${sec}</span>
              <span class="stat-label">Thời gian</span>
            </div>
            <div class="stat-item total">
              <span class="stat-icon">📝</span>
              <span class="stat-value">${total}</span>
              <span class="stat-label">Tổng câu</span>
            </div>
          </div>

          ${result.achievements && result.achievements.length ? `
            <div class="result-achievements">
              <h4>🏅 Thành tích đạt được</h4>
              <div class="achievement-list">
                ${result.achievements.map(a => `
                  <div class="achievement-badge">
                    <span class="ach-icon">${a.icon || '🏅'}</span>
                    <span class="ach-name">${a.name}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${result.results && result.results.length ? `
            <div class="result-details">
              <h4 onclick="this.nextElementSibling.classList.toggle('hidden')" style="cursor:pointer">
                📋 Chi tiết câu hỏi <span class="toggle-arrow">▼</span>
              </h4>
              <div class="result-details-list">
                ${result.results.map(r => `
                  <div class="result-detail-item ${r.isCorrect ? 'correct' : 'wrong'}">
                    <span class="detail-mark">${r.isCorrect ? '✅' : '❌'}</span>
                    <div class="detail-content">
                      <div class="detail-question">${r.cauhoi || ''}</div>
                      <div class="detail-answer">Đáp án: <strong>${r.correct}</strong></div>
                      ${r.selected !== undefined ? `<div class="detail-selected">Bạn chọn: ${r.selected}</div>` : ''}
                      ${r.explain ? `<div class="detail-explain">💡 ${r.explain}</div>` : ''}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div class="result-actions">
            <button class="btn btn-primary" onclick="QuizModule.retryQuiz()">🔄 Làm lại</button>
            <button class="btn btn-outline" onclick="App.navigate('/quiz')">📝 Bài khác</button>
            <button class="btn btn-ghost" onclick="App.navigate('/dashboard')">📊 Tiến độ</button>
          </div>
        </div>
      </div>
    `;

    if (score >= 80) {
      setTimeout(() => App.showConfetti(), 300);
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function retryQuiz() {
    if (subject && questions.length) {
      start(subject, document.querySelector('.quiz-header h2')?.textContent?.replace('📝 ', '') || '', questions);
    } else {
      renderQuizSelector();
    }
  }

  function renderQuizSelector() {
    const content = document.getElementById('appContent');
    if (!content) return;
    removeKeyboardShortcuts();

    content.innerHTML = `
      <div class="quiz-select-page fade-in">
        <div class="page-header">
          <h1>📝 Làm bài trắc nghiệm</h1>
          <p>Chọn môn học và lớp để bắt đầu!</p>
        </div>
        <div class="grade-tabs" id="quizGradeTabs">
          ${['6', '7', '8', '9'].map(g => `
            <button class="grade-tab ${g === currentGrade ? 'active' : ''}" data-grade="${g}" onclick="QuizModule.selectGrade('${g}')">
              Lớp ${g}
            </button>
          `).join('')}
        </div>
        <div class="subject-cards" id="quizSubjectCards">
          <p style="text-align:center;color:var(--text-secondary);padding:40px">Đang tải...</p>
        </div>
      </div>
    `;

    renderSubjectCards();
  }

  function selectGrade(grade) {
    currentGrade = grade;
    document.querySelectorAll('#quizGradeTabs .grade-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.grade === grade);
    });
    renderSubjectCards();
  }

  async function renderSubjectCards() {
    const container = document.getElementById('quizSubjectCards');
    if (!container) return;

    try {
      const data = await API.getSubjects();
      const subjects = data.subjects || {};

      container.innerHTML = Object.entries(subjects).map(([key, sub]) => `
        <div class="subject-card-mini" onclick="QuizModule.startQuiz('${key}')" style="--card-color: ${sub.color || '#6c5ce7'}">
          <span class="card-icon">${sub.icon || '📚'}</span>
          <span class="card-name">${sub.name}</span>
          <span class="card-action">Bắt đầu →</span>
        </div>
      `).join('') || '<p style="text-align:center;color:var(--text-secondary)\">Không có dữ liệu</p>';
    } catch (err) {
      container.innerHTML = '<p style="text-align:center;color:var(--danger)\">Lỗi tải dữ liệu. Vui lòng thử lại.</p>';
    }
  }

  async function startQuiz(subjectKey) {
    App.showToast('Đang tải câu hỏi...', 'info');
    try {
      const data = await API.getQuestions(subjectKey, { grade: currentGrade, limit: 10 });
      if (!data.questions || !data.questions.length) {
        App.showToast('Chưa có câu hỏi cho lớp này', 'warning');
        return;
      }
      start(subjectKey, data.subjectName, data.questions);
    } catch (err) {
      App.showToast('Lỗi tải câu hỏi: ' + err.message, 'error');
    }
  }

  async function startStudyFromMenu(subjectKey) {
    App.showToast('Đang tải tài liệu học...', 'info');
    try {
      const data = await API.getQuestions(subjectKey, { grade: currentGrade, limit: 10 });
      if (!data.questions || !data.questions.length) {
        App.showToast('Chưa có câu hỏi cho môn này', 'warning');
        return;
      }
      startStudyMode(subjectKey, data.subjectName, data.questions);
    } catch (err) {
      App.showToast('Lỗi tải tài liệu: ' + err.message, 'error');
    }
  }

  // Save/load quiz state for recovery
  function saveQuizState() {
    if (!subject || submitted) return;
    try {
      const state = {
        subject,
        userAnswers,
        currentIndex,
        seconds,
        questions: questions.map(q => q.id),
        timestamp: Date.now(),
      };
      localStorage.setItem('quizState_' + subject, JSON.stringify(state));
    } catch(e) {}
  }

  function loadQuizState() {
    if (!subject) return null;
    try {
      const saved = localStorage.getItem('quizState_' + subject);
      if (!saved) return null;
      const state = JSON.parse(saved);
      // Only restore if less than 1 hour old
      if (Date.now() - state.timestamp > 3600000) {
        localStorage.removeItem('quizState_' + subject);
        return null;
      }
      return state;
    } catch(e) {
      return null;
    }
  }

  // Study page (render from dashboard)
  function renderStudySelector() {
    const content = document.getElementById('appContent');
    if (!content) return;

    content.innerHTML = `
      <div class="quiz-select-page fade-in">
        <div class="page-header">
          <h1>📖 Học tập</h1>
          <p>Ôn tập kiến thức với câu hỏi và giải thích chi tiết!</p>
        </div>
        <div class="study-features">
          <div class="feature-card-2 glass-2">
            <span class="fc-icon">📚</span>
            <h3>Flashcard</h3>
            <p>Học với thẻ nhớ, xem đáp án ngay</p>
          </div>
          <div class="feature-card-2 glass-2">
            <span class="fc-icon">📝</span>
            <h3>Trắc nghiệm</h3>
            <p>Kiểm tra kiến thức với bài quiz</p>
          </div>
          <div class="feature-card-2 glass-2">
            <span class="fc-icon">📊</span>
            <h3>Thống kê</h3>
            <p>Theo dõi tiến bộ học tập</p>
          </div>
        </div>
        <div class="grade-tabs" id="studyGradeTabs">
          ${['6', '7', '8', '9'].map(g => `
            <button class="grade-tab ${g === currentGrade ? 'active' : ''}" data-grade="${g}" onclick="QuizModule.selectStudyGrade('${g}')">
              Lớp ${g}
            </button>
          `).join('')}
        </div>
        <div class="subject-cards" id="studySubjectCards">
          <p style="text-align:center;color:var(--text-secondary);padding:40px">Đang tải...</p>
        </div>
      </div>
    `;

    renderStudySubjects();
  }

  function selectStudyGrade(grade) {
    currentGrade = grade;
    document.querySelectorAll('#studyGradeTabs .grade-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.grade === grade);
    });
    renderStudySubjects();
  }

  async function renderStudySubjects() {
    const container = document.getElementById('studySubjectCards');
    if (!container) return;

    try {
      const data = await API.getSubjects();
      const subjects = data.subjects || {};

      container.innerHTML = Object.entries(subjects).map(([key, sub]) => `
        <div class="subject-card-mini study-card" onclick="QuizModule.startStudyFromMenu('${key}')" style="--card-color: ${sub.color || '#6c5ce7'}">
          <span class="card-icon">${sub.icon || '📚'}</span>
          <span class="card-name">${sub.name}</span>
          <span class="card-action">📖 Học ngay</span>
        </div>
      `).join('') || '<p style="text-align:center;color:var(--text-secondary)\">Không có dữ liệu</p>';
    } catch (err) {
      container.innerHTML = '<p style="text-align:center;color:var(--danger)\">Lỗi tải dữ liệu</p>';
    }
  }

  return {
    start,
    selectAnswer,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    submitQuiz,
    renderQuizSelector,
    selectGrade,
    startQuiz,
    renderStudySelector,
    selectStudyGrade,
    startStudyFromMenu,
    retryQuiz,
  };
})();
