/**
 * Dashboard Module V2 - Premium
 * Progress visualization, stats, leaderboard, achievements, and profile
 */
const Dashboard = (() => {
  async function renderDashboard() {
    const content = document.getElementById('appContent');
    if (!content) return;

    content.innerHTML = `
      <div class="dashboard-page fade-in">
        <div class="page-header">
          <h1>📊 Tiến độ học tập</h1>
          <p>Theo dõi kết quả và tiến bộ của bạn!</p>
        </div>
        <div class="loading-spinner-container">
          <div class="spinner"></div>
          <p>Đang tải dữ liệu...</p>
        </div>
      </div>
    `;

    try {
      const data = await API.getProgress();
      renderProgressData(data);
    } catch (err) {
      if (!Auth.isLoggedIn()) {
        content.innerHTML = `
          <div class="dashboard-page fade-in">
            <div class="page-header">
              <h1>📊 Tiến độ học tập</h1>
              <p>Theo dõi kết quả và tiến bộ của bạn!</p>
            </div>
            <div class="empty-state">
              <span class="empty-icon">🔒</span>
              <h3>Vui lòng đăng nhập</h3>
              <p>Đăng nhập để xem tiến độ học tập của bạn</p>
              <button class="btn btn-primary" onclick="App.navigate('/login')">Đăng nhập</button>
            </div>
          </div>
        `;
      } else {
        content.innerHTML = `
          <div class="dashboard-page fade-in">
            <div class="page-header">
              <h1>📊 Tiến độ học tập</h1>
              <p>${err.message || 'Đã có lỗi xảy ra'}</p>
            </div>
          </div>
        `;
      }
    }
  }

  function renderProgressData(data) {
    const content = document.getElementById('appContent');
    if (!content) return;

    const { progress = [], recentAttempts = [], dailyActivity = [], totalStats = {} } = data;

    // Overall stats
    const overallAccuracy = totalStats.overallAccuracy || 0;
    const totalQ = totalStats.totalQuestions || 0;
    const totalC = totalStats.totalCorrect || 0;
    const streakDays = totalStats.streakDays || 0;
    const totalTime = totalStats.totalTimeSpent || 0;

    // Weekly activity
    const weeklyActivity = dailyActivity.slice(-7);
    const maxActivity = Math.max(...weeklyActivity.map(d => d.questionsAnswered || 0), 1);

    // Build detailed activity chart
    const activityHtml = weeklyActivity.map(d => {
      const pct = ((d.questionsAnswered || 0) / maxActivity) * 100;
      const date = new Date(d.date);
      const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
      const label = dayNames[date.getDay()];
      const fullDate = `${date.getDate()}/${date.getMonth() + 1}`;
      return `<div class="activity-bar-item" title="${fullDate}: ${d.questionsAnswered || 0} câu - ${d.correct || 0} đúng">
        <div class="activity-bar" style="height:${pct}%">
          ${d.questionsAnswered > 0 ? `<span class="activity-count">${d.questionsAnswered}</span>` : ''}
        </div>
        <span class="activity-label">${label}</span>
      </div>`;
    }).join('');

    // Subject progress bars
    const subjectHtml = progress.length ? progress.map(p => {
      const pct = p.accuracy || 0;
      return `
        <div class="subject-progress-item">
          <div class="sp-header">
            <span class="sp-icon">${p.icon || '📚'}</span>
            <div class="sp-info">
              <span class="sp-name">${p.subjectName}</span>
              <span class="sp-detail">${p.totalAttempts || 0} lần làm · ${p.totalQuestions || 0} câu</span>
            </div>
            <span class="sp-score" style="color:${p.color || '#6c5ce7'}">${pct}%</span>
          </div>
          <div class="sp-bar-track">
            <div class="sp-bar-fill" style="width:${pct}%;background:${p.color || '#6c5ce7'}">
              <span class="sp-bar-label">${pct}%</span>
            </div>
          </div>
          <div class="sp-stats">
            <span>🔥 ${p.streakDays || 0} ngày</span>
            <span>🏆 ${p.bestScore || 0}% cao nhất</span>
            <span>⭐ ${p.totalCorrect || 0} câu đúng</span>
          </div>
        </div>
      `;
    }).join('') : '<div class="empty-mini"><span>📝</span><p>Chưa có dữ liệu. Hãy làm bài tập đầu tiên!</p></div>';

    // Recent attempts
    const attemptsHtml = recentAttempts.length ? recentAttempts.map(a => {
      const min = Math.floor((a.timeSpent || 0) / 60);
      const sec = (a.timeSpent || 0) % 60;
      const date = new Date(a.completedAt);
      const timeAgo = getTimeAgo(date);
      return `
        <div class="attempt-item ${a.score >= 80 ? 'good' : a.score >= 50 ? 'ok' : 'bad'}">
          <span class="attempt-subject">${a.subjectName || a.subject}</span>
          <span class="attempt-score">${a.score}%</span>
          <span class="attempt-detail">${a.totalQuestions} câu</span>
          <span class="attempt-detail">⏱ ${min}:${String(sec).padStart(2, '0')}</span>
          <span class="attempt-date">${timeAgo}</span>
        </div>
      `;
    }).join('') : '<div class="empty-mini"><span>📝</span><p>Chưa có bài làm nào</p></div>';

    content.innerHTML = `
      <div class="dashboard-page fade-in">
        <div class="page-header">
          <h1>📊 Tiến độ học tập</h1>
          <p>Chào mừng ${Auth.getUser()?.fullname || 'bạn'}!</p>
        </div>

        <!-- Stats Grid -->
        <div class="stats-grid">
          <div class="stat-card glass-2">
            <span class="stat-card-icon">📝</span>
            <span class="stat-card-value count-up" data-target="${totalQ}">0</span>
            <span class="stat-card-label">Tổng câu hỏi</span>
          </div>
          <div class="stat-card glass-2">
            <span class="stat-card-icon">✅</span>
            <span class="stat-card-value count-up" data-target="${totalC}">0</span>
            <span class="stat-card-label">Đúng</span>
          </div>
          <div class="stat-card glass-2">
            <span class="stat-card-icon">🎯</span>
            <span class="stat-card-value">${overallAccuracy}%</span>
            <span class="stat-card-label">Độ chính xác</span>
          </div>
          <div class="stat-card glass-2">
            <span class="stat-card-icon">🔥</span>
            <span class="stat-card-value count-up" data-target="${streakDays}">0</span>
            <span class="stat-card-label">Ngày liên tiếp</span>
          </div>
        </div>

        <!-- Weekly Activity -->
        ${weeklyActivity.length ? `
          <div class="section-card glass-2">
            <h3>📈 Hoạt động 7 ngày qua</h3>
            <div class="activity-chart">
              ${activityHtml}
            </div>
          </div>
        ` : ''}

        <!-- Subject Progress -->
        <div class="section-card glass-2">
          <h3>🎯 Tiến độ từng môn</h3>
          <div class="subject-progress-list">
            ${subjectHtml}
          </div>
        </div>

        <!-- Recent Attempts & Achievements in grid -->
        <div class="dashboard-grid-2col">
          <!-- Recent Attempts -->
          <div class="section-card glass-2">
            <h3>🕐 Lịch sử làm bài</h3>
            <div class="attempts-list">
              ${attemptsHtml}
            </div>
          </div>

          <!-- Quick Actions -->
          <div class="section-card glass-2">
            <h3>🚀 Hành động nhanh</h3>
            <div class="quick-actions">
              <button class="quick-action-btn" onclick="App.navigate('/quiz')">
                <span class="qa-icon">📝</span>
                <span class="qa-text">Làm bài tập</span>
              </button>
              <button class="quick-action-btn" onclick="App.navigate('/study')">
                <span class="qa-icon">📖</span>
                <span class="qa-text">Học bài</span>
              </button>
              <button class="quick-action-btn" onclick="App.navigate('/leaderboard')">
                <span class="qa-icon">🏆</span>
                <span class="qa-text">Bảng xếp hạng</span>
              </button>
              <button class="quick-action-btn" onclick="App.navigate('/table')">
                <span class="qa-icon">🧪</span>
                <span class="qa-text">Bảng tuần hoàn</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Trigger count-up animations
    setTimeout(() => initCountUp(), 500);
  }

  function initCountUp() {
    document.querySelectorAll('.count-up').forEach(el => {
      const target = parseInt(el.dataset.target) || 0;
      animateValue(el, 0, target, 1000);
    });
  }

  function animateValue(el, start, end, duration) {
    const range = end - start;
    const startTime = performance.now();
    
    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const current = Math.round(start + range * eased);
      el.textContent = current;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  function getTimeAgo(date) {
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return 'Vừa xong';
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    if (diff < 604800) return `${Math.floor(diff / 86400)} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  }

  async function renderLeaderboard() {
    const content = document.getElementById('appContent');
    if (!content) return;

    content.innerHTML = `
      <div class="dashboard-page fade-in">
        <div class="page-header">
          <h1>🏆 Bảng xếp hạng</h1>
          <p>Top học sinh xuất sắc nhất!</p>
        </div>
        <div class="leaderboard-filter">
          <button class="filter-btn active" onclick="Dashboard.loadLeaderboard('all')" data-subject="all">📚 Tất cả</button>
          <button class="filter-btn" onclick="Dashboard.loadLeaderboard('hoa-hoc')" data-subject="hoa-hoc">🧪 Hóa học</button>
          <button class="filter-btn" onclick="Dashboard.loadLeaderboard('sinh-hoc')" data-subject="sinh-hoc">🧬 Sinh học</button>
          <button class="filter-btn" onclick="Dashboard.loadLeaderboard('vat-ly')" data-subject="vat-ly">⚡ Vật lý</button>
        </div>
        <div class="leaderboard-container" id="leaderboardContainer">
          <div class="loading-spinner-container">
            <div class="spinner"></div>
          </div>
        </div>
      </div>
    `;

    await loadLeaderboard('all');
  }

  async function loadLeaderboard(subject) {
    const container = document.getElementById('leaderboardContainer');
    if (!container) return;

    document.querySelectorAll('.filter-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.subject === subject);
    });

    container.innerHTML = '<div class="loading-spinner-container"><div class="spinner"></div></div>';

    try {
      const data = await API.getLeaderboard(subject === 'all' ? null : subject);
      const list = data.leaderboard || [];

      if (!list.length) {
        container.innerHTML = '<div class="empty-state"><span class="empty-icon">🏆</span><h3>Chưa có dữ liệu</h3><p>Hãy là người đầu tiên trên bảng xếp hạng!</p></div>';
        return;
      }

      const medals = ['🥇', '🥈', '🥉'];
      container.innerHTML = `
        <div class="leaderboard-list">
          ${list.map((entry, i) => {
            const isCurrentUser = entry.username === Auth.getUser()?.username;
            return `
              <div class="leaderboard-item ${i < 3 ? 'top' : ''} ${isCurrentUser ? 'current-user' : ''}" style="animation-delay:${i * 0.05}s">
                <span class="lb-rank">${i < 3 ? medals[i] : `#${i + 1}`}</span>
                <span class="lb-avatar" style="background:${isCurrentUser ? 'var(--bg-gradient-1)' : 'var(--bg-gradient-2)'}">
                  ${(entry.fullname || entry.username || '?')[0].toUpperCase()}
                </span>
                <span class="lb-name">${entry.fullname || entry.username} ${isCurrentUser ? '<span class="lb-you">(bạn)</span>' : ''}</span>
                <span class="lb-score">🏆 ${entry.bestScore || 0}%</span>
                <span class="lb-accuracy">🎯 ${entry.accuracy || 0}%</span>
                <span class="lb-streak">🔥 ${entry.streakDays || 0}</span>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } catch (err) {
      container.innerHTML = '<div class="empty-state"><span class="empty-icon">⚠️</span><h3>Lỗi tải dữ liệu</h3><p>' + (err.message || '') + '</p></div>';
    }
  }

  async function renderProfile() {
    const content = document.getElementById('appContent');
    if (!content) return;

    if (!Auth.isLoggedIn()) {
      App.navigate('/login');
      return;
    }

    content.innerHTML = `
      <div class="dashboard-page fade-in">
        <div class="page-header">
          <h1>👤 Hồ sơ cá nhân</h1>
        </div>
        <div class="profile-content">
          <div class="profile-card glass-2">
            <div class="profile-avatar-big" style="background:var(--bg-gradient-1)">
              ${(Auth.getUser()?.fullname || Auth.getUser()?.username || 'U')[0].toUpperCase()}
            </div>
            <h2>${Auth.getUser()?.fullname || 'Người dùng'}</h2>
            <p class="profile-username">@${Auth.getUser()?.username || ''}</p>
            <div class="profile-stats-row">
              <div class="profile-stat">
                <span class="ps-value count-up" data-target="0">0</span>
                <span class="ps-label">Bài làm</span>
              </div>
              <div class="profile-stat">
                <span class="ps-value">0%</span>
                <span class="ps-label">Đúng</span>
              </div>
              <div class="profile-stat">
                <span class="ps-value">0</span>
                <span class="ps-label">Ngày</span>
              </div>
            </div>
            <div class="profile-info" id="profileInfo">
              <p>Đang tải thông tin...</p>
            </div>
          </div>
        </div>
      </div>
    `;

    try {
      const profileData = await API.getProfile();
      const user = profileData.user;

      const infoEl = document.getElementById('profileInfo');
      if (infoEl) {
        infoEl.innerHTML = `
          <div class="info-row"><span>📧 Email</span><span>${user.email || 'Chưa cập nhật'}</span></div>
          <div class="info-row"><span>📅 Ngày tham gia</span><span>${user.created_at ? new Date(user.created_at).toLocaleDateString('vi-VN') : 'N/A'}</span></div>
          <div class="info-row"><span>🕐 Lần đăng nhập cuối</span><span>${user.last_login ? new Date(user.last_login).toLocaleDateString('vi-VN') : 'N/A'}</span></div>
          <div class="info-row"><span>🎯 Tổng điểm</span><span>${user.totalScore || 0}</span></div>
        `;
      }

      // Update stats
      const totalAttempts = profileData.totalAttempts || 0;
      const accuracy = profileData.overallAccuracy || 0;
      const streak = profileData.streakDays || 0;

      const statEls = document.querySelectorAll('.ps-value');
      if (statEls[0]) {
        statEls[0].dataset.target = totalAttempts;
        animateValue(statEls[0], 0, totalAttempts, 1000);
      }
      if (statEls[1]) statEls[1].textContent = accuracy + '%';
      if (statEls[2]) {
        statEls[2].dataset.target = streak;
        animateValue(statEls[2], 0, streak, 1000);
      }
    } catch (err) {
      // ignore
    }
  }

  async function renderAchievements() {
    const content = document.getElementById('appContent');
    if (!content) return;

    content.innerHTML = `
      <div class="dashboard-page fade-in">
        <div class="page-header">
          <h1>🏅 Thành tích</h1>
          <p>Những thành tựu bạn đã đạt được!</p>
        </div>
        <div class="achievements-grid" id="achievementsGrid">
          <div class="loading-spinner-container">
            <div class="spinner"></div>
          </div>
        </div>
      </div>
    `;

    try {
      const data = await API.getAchievements();
      renderAchievementData(data);
    } catch (err) {
      document.getElementById('achievementsGrid').innerHTML = 
        '<div class="empty-state"><span class="empty-icon">🏅</span><h3>Lỗi tải dữ liệu</h3></div>';
    }
  }

  function renderAchievementData(data) {
    const grid = document.getElementById('achievementsGrid');
    if (!grid) return;

    const achievements = data.achievements || [];
    if (!achievements.length) {
      grid.innerHTML = '<div class="empty-state"><span class="empty-icon">🏅</span><h3>Chưa có thành tích</h3><p>Hãy làm bài tập để đạt được thành tích đầu tiên!</p></div>';
      return;
    }

    grid.innerHTML = achievements.map(a => `
      <div class="achievement-card ${a.unlocked ? 'unlocked' : 'locked'} glass-2">
        <span class="ach-card-icon">${a.icon || '🏅'}</span>
        <div class="ach-card-info">
          <h4>${a.name}</h4>
          <p>${a.description || ''}</p>
        </div>
        <div class="ach-card-status">
          ${a.unlocked 
            ? '<span class="ach-check">✅</span>' 
            : '<span class="ach-lock">🔒</span>'}
        </div>
        ${a.progress !== undefined ? `
          <div class="ach-progress-bar">
            <div class="ach-progress-fill" style="width:${a.progress}%"></div>
          </div>
          <span class="ach-progress-text">${a.progress}%</span>
        ` : ''}
      </div>
    `).join('');
  }

  // Study page
  async function renderStudyPage() {
    await QuizModule.renderStudySelector();
  }

  return {
    renderDashboard,
    renderLeaderboard,
    loadLeaderboard,
    renderProfile,
    renderAchievements,
    renderStudyPage,
  };
})();
