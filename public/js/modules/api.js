/**
 * API Client Module v2
 * Centralized API communication layer
 */
const API = (() => {
  const BASE_URL = '/api';

  function getToken() {
    return localStorage.getItem('khtn-token');
  }

  function setToken(token) {
    if (token) localStorage.setItem('khtn-token', token);
    else localStorage.removeItem('khtn-token');
  }

  async function request(endpoint, options = {}) {
    const token = getToken();
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      const res = await fetch(`${BASE_URL}${endpoint}`, { headers, ...options });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.error || 'Lỗi kết nối' };
      }
      return { success: true, ...data };
    } catch (err) {
      if (err.message.includes('Failed to fetch')) {
        return { success: false, message: 'Không thể kết nối đến máy chủ' };
      }
      return { success: false, message: err.message };
    }
  }

  return {
    getToken, setToken,

    // Subjects
    async getSubjects() {
      const res = await request('/subjects');
      if (!res.success) return { success: false, subjects: {} };
      return { success: true, subjects: res.subjects || {} };
    },

    // Progress (full dataset)
    async getProgress() {
      return request('/progress');
    },

    // Auth
    login(data) {
      return request('/auth/login', { method: 'POST', body: JSON.stringify(data) });
    },

    register(data) {
      return request('/auth/register', { method: 'POST', body: JSON.stringify(data) });
    },

    // Questions
    getQuestions(subject, { grade, limit = 10 } = {}) {
      let q = `?limit=${limit}`;
      if (grade) q += `&grade=${grade}`;
      return request(`/questions/${subject}${q}`);
    },

    // Quiz submission
    submitQuiz(data) {
      return request('/quiz/submit', { method: 'POST', body: JSON.stringify(data) });
    },

    // Stats summary (from progress endpoint)
    async getStats() {
      const res = await request('/progress');
      if (!res.success) return { success: false, message: res.message };
      const p = res.progress || [];
      const totalQuizzes = p.reduce((s, x) => s + (x.totalAttempts || 0), 0);
      const totalCorrect = p.reduce((s, x) => s + (x.totalCorrect || 0), 0);
      const totalQuestions = p.reduce((s, x) => s + (x.totalQuestions || 0), 0);
      const bestScores = p.map(x => x.bestScore || 0);
      const highestScore = bestScores.length ? Math.max(...bestScores) : 0;
      const averageScore = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
      return {
        success: true,
        data: { totalQuizzes, averageScore, highestScore, rank: 0 } // rank from leaderboard
      };
    },

    // History (from progress endpoint)
    async getHistory() {
      const res = await request('/progress');
      if (!res.success) return { success: false, data: [] };
      const history = (res.recentAttempts || []).map(a => ({
        id: a.id,
        subject: a.subject,
        date: a.completedAt,
        score: a.score,
        correctAnswers: Math.round((a.score / 100) * a.totalQuestions),
        totalQuestions: a.totalQuestions
      }));
      return { success: true, data: history };
    },

    // Subject question counts
    async getSubjectCounts() {
      const res = await request('/questions/counts');
      if (!res.success) return { success: false };
      return { success: true, data: res.counts || {} };
    },

    // Leaderboard
    getLeaderboard(subject) {
      let q = '';
      if (subject) q = `?subject=${subject}`;
      return request(`/leaderboard${q}`);
    },

    // Study mode (questions with answers)
    async getStudyQuestions(subject, { grade, limit = 10 } = {}) {
      let q = `?limit=${limit}`;
      if (grade) q += `&grade=${grade}`;
      return request(`/study/${subject}${q}`);
    },

    // Achievements
    async getAchievements() {
      const res = await request('/achievements');
      if (!res.success) return { success: false, achievements: [] };
      return { success: true, achievements: res.achievements || [], newAchievements: res.newAchievements || 0 };
    },

    // Profile
    getProfile() {
      return request('/auth/profile');
    },

    // Update profile
    updateProfile(data) {
      return request('/auth/profile', { method: 'PUT', body: JSON.stringify(data) });
    },

    // Stats insights
    getStatsInsights() {
      return request('/stats/insights');
    }
  };
})();
