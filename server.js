const express = require('express');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const { initDatabase, openDatabase, saveDatabase } = require('./database/init');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'learn-khtn-secret-key-2024';
const JWT_EXPIRES = '7d';

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Load data and transform to English field names
function loadQuestions(subject) {
  const filePath = path.join(__dirname, 'data-json', `${subject}.json`);
  if (fs.existsSync(filePath)) {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return raw.map(q => ({
      id: q.id,
      question: q.cauhoi,
      options: q.luachon || [],
      correct: q.luachon ? q.luachon.indexOf(q.dapan) : 0,
      explain: q.explain || '',
      subject: q.subject,
      grade: q.grade || 8
    }));
  }
  return [];
}

const subjects = {
  'hoa-hoc': { name: 'Hóa học', icon: '🧪', color: '#00b894', file: 'hoa-hoc.json' },
  'sinh-hoc': { name: 'Sinh học', icon: '🧬', color: '#0984e3', file: 'sinh-hoc.json' },
  'vat-ly': { name: 'Vật lý', icon: '⚡', color: '#e17055', file: 'vat-ly.json' }
};

// Auth middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Vui lòng đăng nhập để tiếp tục' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Phiên đăng nhập hết hạn' });
    }
    req.user = user;
    next();
  });
}

// Initialize database
let dbReady = false;

async function initialize() {
  try {
    await initDatabase();
    dbReady = true;
    console.log('✓ Database initialized successfully');
  } catch (err) {
    console.error('Database init error:', err);
    dbReady = false;
  }
}

// Helper: run parameterized query with sql.js
function runStmt(db, sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  stmt.step();
  stmt.free();
}

function getStmt(db, sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

// ==================== API ROUTES ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', dbReady, subjects: Object.keys(subjects) });
});

// Get subjects
app.get('/api/subjects', (req, res) => {
  res.json({ subjects });
});

// ==================== AUTH ROUTES ====================

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password, fullname, email } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Tên đăng nhập và mật khẩu là bắt buộc' });
    }

    if (password.length < 4) {
      return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 4 ký tự' });
    }

    const db = await openDatabase();
    if (!db) return res.status(500).json({ error: 'Database not ready' });

    // Check if user exists
    const existingUser = getStmt(db, 'SELECT id FROM users WHERE username = ?', [username]);
    if (existingUser.length > 0) {
      await saveDatabase(db);
      return res.status(409).json({ error: 'Tên đăng nhập đã tồn tại' });
    }

    const id = uuidv4();
    const hashedPassword = await bcrypt.hash(password, 10);

    runStmt(db, 'INSERT INTO users (id, username, password, fullname, email) VALUES (?, ?, ?, ?, ?)', [
      id, username, hashedPassword, fullname || username, email || ''
    ]);

    // Create initial progress for all subjects
    for (const subject of Object.keys(subjects)) {
      const progressId = uuidv4();
      runStmt(db, 'INSERT INTO user_progress (id, user_id, subject) VALUES (?, ?, ?)', [
        progressId, id, subject
      ]);
    }

    await saveDatabase(db);

    const token = jwt.sign({ id, username, fullname: fullname || username }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

    res.status(201).json({
      message: 'Đăng ký thành công!',
      token,
      user: { id, username, fullname: fullname || username, email: email || '' }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Lỗi đăng ký: ' + err.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập tên đăng nhập và mật khẩu' });
    }

    const db = await openDatabase();
    if (!db) return res.status(500).json({ error: 'Database not ready' });

    const users = getStmt(db, 'SELECT id, username, password, fullname, email FROM users WHERE username = ?', [username]);
    
    if (users.length === 0) {
      await saveDatabase(db);
      return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng' });
    }

    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      await saveDatabase(db);
      return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng' });
    }

    // Update last login
    runStmt(db, "UPDATE users SET last_login = datetime('now') WHERE id = ?", [user.id]);
    await saveDatabase(db);

    const token = jwt.sign({ id: user.id, username: user.username, fullname: user.fullname }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

    res.json({
      message: 'Đăng nhập thành công!',
      token,
      user: { id: user.id, username: user.username, fullname: user.fullname, email: user.email }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Lỗi đăng nhập: ' + err.message });
  }
});

// Get profile
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const db = await openDatabase();
    const users = getStmt(db, 'SELECT id, username, fullname, email, created_at, last_login FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: users[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update profile
app.put('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const { fullname, email } = req.body;
    const db = await openDatabase();
    runStmt(db, 'UPDATE users SET fullname = ?, email = ? WHERE id = ?', [fullname, email, req.user.id]);
    await saveDatabase(db);
    
    const users = getStmt(db, 'SELECT id, username, fullname, email, created_at, last_login FROM users WHERE id = ?', [req.user.id]);
    res.json({ message: 'Cập nhật thành công!', user: users[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== QUIZ ROUTES ====================

// Get question counts for all subjects
app.get('/api/questions/counts', (req, res) => {
  const counts = {};
  for (const key of Object.keys(subjects)) {
    const questions = loadQuestions(key);
    counts[key] = questions.length;
  }
  res.json({ counts });
});

// Get questions by subject
app.get('/api/questions/:subject', (req, res) => {
  const { subject } = req.params;
  const { grade, limit = 10 } = req.query;

  if (!subjects[subject]) {
    return res.status(404).json({ error: 'Môn học không tồn tại' });
  }

  let questions = loadQuestions(subject);
  
  if (grade) {
    questions = questions.filter(q => q.grade === parseInt(grade));
  }

  // Shuffle and limit
  const shuffled = questions.sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, parseInt(limit));

  const safeQuestions = selected.map(q => ({
    id: q.id,
    question: q.question,
    options: q.options,
    subject: q.subject,
    grade: q.grade
  }));

  res.json({
    subject,
    subjectName: subjects[subject].name,
    total: selected.length,
    questions: safeQuestions
  });
});

// Get questions for practice (with answers for study mode)
app.get('/api/study/:subject', (req, res) => {
  const { subject } = req.params;
  const { grade, limit = 10 } = req.query;

  if (!subjects[subject]) {
    return res.status(404).json({ error: 'Môn học không tồn tại' });
  }

  let questions = loadQuestions(subject);
  
  if (grade) {
    questions = questions.filter(q => q.grade === parseInt(grade));
  }

  const shuffled = questions.sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, parseInt(limit));

  res.json({
    subject,
    subjectName: subjects[subject].name,
    total: selected.length,
    questions: selected
  });
});

// Submit quiz
app.post('/api/quiz/submit', authenticateToken, async (req, res) => {
  try {
    const { subject, answers, score, totalQuestions, correctAnswers, time_spent } = req.body;
    const userId = req.user.id;

    if (!subjects[subject]) {
      return res.status(404).json({ error: 'Môn học không tồn tại' });
    }

    const questions = loadQuestions(subject);
    let correctCount = correctAnswers || 0;
    const totalQ = totalQuestions || Object.keys(answers || {}).length;
    const finalScore = score !== undefined ? score : 0;
    const results = [];

    if (answers && typeof answers === 'object' && !Array.isArray(answers)) {
      for (const [qId, selected] of Object.entries(answers)) {
        const qIdNum = parseInt(qId);
        const question = questions.find(q => q.id === qIdNum);
        if (question) {
          const isCorrect = selected === question.correct;
          results.push({
            question_id: question.id,
            question: question.question,
            correct: question.correct,
            correctAnswer: question.options[question.correct],
            selected,
            isCorrect,
            explain: question.explain || ''
          });
        }
      }
    }
    const db = await openDatabase();

    // Save attempt
    const attemptId = uuidv4();
    const answersJson = JSON.stringify(results);
    runStmt(db, 'INSERT INTO quiz_attempts (id, user_id, subject, score, total_questions, time_spent, answers) VALUES (?, ?, ?, ?, ?, ?, ?)', [
      attemptId, userId, subject, finalScore, totalQ, time_spent || 0, answersJson
    ]);

    // Update progress
    const progressRows = getStmt(db, 'SELECT total_attempts, total_correct, total_questions, best_score FROM user_progress WHERE user_id = ? AND subject = ?', [userId, subject]);

    if (progressRows.length > 0) {
      const p = progressRows[0];
      const newBest = Math.max(p.best_score, finalScore);
      runStmt(db, 'UPDATE user_progress SET total_attempts = ?, total_correct = ?, total_questions = ?, best_score = ? WHERE user_id = ? AND subject = ?', [
        p.total_attempts + 1, p.total_correct + correctCount, p.total_questions + totalQ, newBest, userId, subject
      ]);
    }

    // Update daily activity
    const today = new Date().toISOString().split('T')[0];
    const activityRows = getStmt(db, 'SELECT questions_answered, correct_answers, time_spent, subjects_studied FROM daily_activity WHERE user_id = ? AND study_date = ?', [userId, today]);

    if (activityRows.length > 0) {
      const a = activityRows[0];
      let prevSubjects = a.subjects_studied ? JSON.parse(a.subjects_studied) : [];
      if (!prevSubjects.includes(subject)) {
        prevSubjects.push(subject);
      }
      runStmt(db, 'UPDATE daily_activity SET questions_answered = ?, correct_answers = ?, time_spent = ?, subjects_studied = ? WHERE user_id = ? AND study_date = ?', [
        a.questions_answered + totalQ, a.correct_answers + correctCount, a.time_spent + (time_spent || 0), JSON.stringify(prevSubjects), userId, today
      ]);
    } else {
      const activityId = uuidv4();
      runStmt(db, 'INSERT INTO daily_activity (id, user_id, study_date, questions_answered, correct_answers, time_spent, subjects_studied) VALUES (?, ?, ?, ?, ?, ?, ?)', [
        activityId, userId, today, totalQ, correctCount, time_spent || 0, JSON.stringify([subject])
      ]);
    }

    // Update streak
    await updateStreak(db, userId);

    await saveDatabase(db);

    res.json({
      attempt_id: attemptId,
      score: finalScore,
      correct: correctCount,
      total: totalQ,
      time_spent: time_spent || 0,
      results
    });
  } catch (err) {
    console.error('Quiz submit error:', err);
    res.status(500).json({ error: 'Lỗi khi nộp bài: ' + err.message });
  }
});

async function updateStreak(db, userId) {
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  for (const subject of Object.keys(subjects)) {
    const rows = getStmt(db, 'SELECT streak_days, last_study_date FROM user_progress WHERE user_id = ? AND subject = ?', [userId, subject]);
    if (rows.length > 0) {
      let streak = rows[0].streak_days || 0;
      const lastDate = rows[0].last_study_date;

      if (lastDate === yesterday) {
        streak += 1;
      } else if (lastDate !== today) {
        streak = 1;
      }

      runStmt(db, 'UPDATE user_progress SET streak_days = ?, last_study_date = ? WHERE user_id = ? AND subject = ?', [
        streak, today, userId, subject
      ]);
    }
  }
}

// ==================== PROGRESS ROUTES ====================

// Get progress
app.get('/api/progress', authenticateToken, async (req, res) => {
  try {
    const db = await openDatabase();
    const userId = req.user.id;

    const progressRows = getStmt(db, 'SELECT subject, total_attempts, total_correct, total_questions, best_score, streak_days, last_study_date FROM user_progress WHERE user_id = ?', [userId]);

    const progress = progressRows.map(row => ({
      subject: row.subject,
      subjectName: subjects[row.subject]?.name || row.subject,
      icon: subjects[row.subject]?.icon || '📚',
      color: subjects[row.subject]?.color || '#6c5ce7',
      totalAttempts: row.total_attempts,
      totalCorrect: row.total_correct,
      totalQuestions: row.total_questions,
      bestScore: row.best_score,
      streakDays: row.streak_days,
      lastStudyDate: row.last_study_date,
      accuracy: row.total_questions > 0 ? Math.round((row.total_correct / row.total_questions) * 100) : 0
    }));

    // Get recent attempts
    const attemptsRows = getStmt(db, 'SELECT id, subject, score, total_questions, time_spent, completed_at FROM quiz_attempts WHERE user_id = ? ORDER BY completed_at DESC LIMIT 20', [userId]);

    const recentAttempts = attemptsRows.map(row => ({
      id: row.id,
      subject: row.subject,
      subjectName: subjects[row.subject]?.name || row.subject,
      score: row.score,
      totalQuestions: row.total_questions,
      timeSpent: row.time_spent,
      completedAt: row.completed_at
    }));

    // Get daily activity (last 30 days)
    const activityRows = getStmt(db, 'SELECT study_date, questions_answered, correct_answers, time_spent, subjects_studied FROM daily_activity WHERE user_id = ? ORDER BY study_date DESC LIMIT 30', [userId]);

    const dailyActivity = activityRows.map(row => ({
      date: row.study_date,
      questionsAnswered: row.questions_answered,
      correctAnswers: row.correct_answers,
      timeSpent: row.time_spent,
      subjectsStudied: row.subjects_studied ? JSON.parse(row.subjects_studied) : []
    }));

    // Get total stats
    const totalRows = getStmt(db, 'SELECT COUNT(*) as cnt, COALESCE(SUM(total_correct), 0) as tc, COALESCE(SUM(total_questions), 0) as tq FROM user_progress WHERE user_id = ?', [userId]);
    const totalStats = totalRows.length > 0 ? totalRows[0] : { cnt: 0, tc: 0, tq: 0 };

    res.json({
      progress,
      recentAttempts,
      dailyActivity,
      totalStats: {
        subjectsStudied: totalStats.cnt,
        totalCorrect: totalStats.tc,
        totalQuestions: totalStats.tq,
        overallAccuracy: totalStats.tq > 0 ? Math.round((totalStats.tc / totalStats.tq) * 100) : 0
      }
    });
  } catch (err) {
    console.error('Progress error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ==================== ACHIEVEMENTS ROUTES ====================

// Get achievements
app.get('/api/achievements', authenticateToken, async (req, res) => {
  try {
    const db = await openDatabase();
    const userId = req.user.id;

    const achievements = getStmt(db, 'SELECT * FROM achievements WHERE user_id = ?', [userId]);
    
    // Define all possible achievements
    const allAchievements = [
      { id: 'first_quiz', name: 'Người mới bắt đầu', description: 'Hoàn thành bài quiz đầu tiên', icon: '🎯', condition: { type: 'attempts', value: 1 } },
      { id: 'quiz_master_10', name: 'Học sinh chăm chỉ', description: 'Hoàn thành 10 bài quiz', icon: '📚', condition: { type: 'attempts', value: 10 } },
      { id: 'quiz_master_50', name: 'Nhà vô địch', description: 'Hoàn thành 50 bài quiz', icon: '🏆', condition: { type: 'attempts', value: 50 } },
      { id: 'perfect_score', name: 'Hoàn hảo', description: 'Đạt điểm tuyệt đối trong một bài quiz', icon: '💯', condition: { type: 'perfect', value: 1 } },
      { id: 'streak_7', name: '7 ngày liên tiếp', description: 'Học tập 7 ngày liên tiếp', icon: '🔥', condition: { type: 'streak', value: 7 } },
      { id: 'streak_30', name: 'Tháng không ngừng nghỉ', description: 'Học tập 30 ngày liên tiếp', icon: '⚡', condition: { type: 'streak', value: 30 } },
      { id: 'all_subjects', name: 'Toàn diện', description: 'Học cả 3 môn: Hóa, Sinh, Lý', icon: '🌟', condition: { type: 'subjects', value: 3 } },
      { id: 'questions_100', name: '100 câu hỏi', description: 'Trả lời 100 câu hỏi', icon: '💪', condition: { type: 'questions', value: 100 } },
      { id: 'questions_500', name: '500 câu hỏi', description: 'Trả lời 500 câu hỏi', icon: '🧠', condition: { type: 'questions', value: 500 } },
      { id: 'speed_demon', name: 'Tốc độ ánh sáng', description: 'Hoàn thành quiz trong 2 phút', icon: '🚀', condition: { type: 'speed', value: 120 } },
      { id: 'accuracy_100', name: 'Chính xác tuyệt đối', description: 'Đạt 100% độ chính xác trong 3 quiz liên tiếp', icon: '🎯', condition: { type: 'accuracy', value: 100 } },
      { id: 'night_owl', name: 'Cú đêm', description: 'Học tập sau 10 giờ tối', icon: '🦉', condition: { type: 'night', value: 1 } },
    ];

    const earnedIds = achievements.map(a => a.achievement_id);
    
    // Check and award new achievements
    const progress = getStmt(db, 'SELECT COALESCE(SUM(total_attempts),0) as attempts, COALESCE(SUM(total_correct),0) as correct, COALESCE(SUM(total_questions),0) as questions, MAX(best_score) as best, MAX(streak_days) as max_streak, COUNT(DISTINCT subject) as subjects_count FROM user_progress WHERE user_id = ?', [userId]);
    const p = progress[0];
    
    const newAchievements = [];

    if (!earnedIds.includes('first_quiz') && p.attempts >= 1) newAchievements.push('first_quiz');
    if (!earnedIds.includes('quiz_master_10') && p.attempts >= 10) newAchievements.push('quiz_master_10');
    if (!earnedIds.includes('quiz_master_50') && p.attempts >= 50) newAchievements.push('quiz_master_50');
    if (!earnedIds.includes('perfect_score') && p.best >= 100) newAchievements.push('perfect_score');
    if (!earnedIds.includes('streak_7') && p.max_streak >= 7) newAchievements.push('streak_7');
    if (!earnedIds.includes('streak_30') && p.max_streak >= 30) newAchievements.push('streak_30');
    if (!earnedIds.includes('all_subjects') && p.subjects_count >= 3) newAchievements.push('all_subjects');
    if (!earnedIds.includes('questions_100') && p.questions >= 100) newAchievements.push('questions_100');
    if (!earnedIds.includes('questions_500') && p.questions >= 500) newAchievements.push('questions_500');

    for (const achId of newAchievements) {
      const ach = allAchievements.find(a => a.id === achId);
      if (ach) {
        runStmt(db, 'INSERT INTO achievements (id, user_id, achievement_id, name, description, icon) VALUES (?, ?, ?, ?, ?, ?)', [
          uuidv4(), userId, achId, ach.name, ach.description, ach.icon
        ]);
      }
    }

    await saveDatabase(db);

    const allAch = allAchievements.map(a => ({
      ...a,
      earned: earnedIds.includes(a.id) || newAchievements.includes(a.id)
    }));

    res.json({
      achievements: allAch,
      newAchievements: newAchievements.length
    });
  } catch (err) {
    console.error('Achievements error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ==================== FLASHCARD ROUTES ====================

// Get flashcards for review
app.get('/api/flashcards', authenticateToken, async (req, res) => {
  try {
    const db = await openDatabase();
    const userId = req.user.id;
    const { subject, limit = 20 } = req.query;

    let flashcards;
    if (subject) {
      flashcards = getStmt(db, "SELECT f.*, q.cauhoi as question_text, q.luachon as options_json, q.dapan as correct_answer FROM flashcards f JOIN data_json q ON f.question_id = q.id WHERE f.user_id = ? AND f.subject = ? AND (f.next_review IS NULL OR f.next_review <= date('now')) ORDER BY f.next_review ASC LIMIT ?", [userId, subject, parseInt(limit)]);
    } else {
      flashcards = getStmt(db, "SELECT f.*, q.cauhoi as question_text, q.luachon as options_json, q.dapan as correct_answer FROM flashcards f JOIN data_json q ON f.question_id = q.id WHERE f.user_id = ? AND (f.next_review IS NULL OR f.next_review <= date('now')) ORDER BY f.next_review ASC LIMIT ?", [userId, parseInt(limit)]);
    }

    res.json({ flashcards, total: flashcards.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add flashcard
app.post('/api/flashcards', authenticateToken, async (req, res) => {
  try {
    const { question_id, subject } = req.body;
    const db = await openDatabase();
    const id = uuidv4();
    
    runStmt(db, 'INSERT INTO flashcards (id, user_id, question_id, subject) VALUES (?, ?, ?, ?)', [
      id, req.user.id, question_id, subject
    ]);
    await saveDatabase(db);
    
    res.status(201).json({ message: 'Đã thêm flashcard!', id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== LEADERBOARD ====================

app.get('/api/leaderboard', async (req, res) => {
  try {
    const { subject, limit = 20 } = req.query;
    const db = await openDatabase();

    let leaderboard;
    if (subject && subjects[subject]) {
      const rows = getStmt(db, 'SELECT u.username, u.fullname, p.total_correct, p.total_questions, p.best_score, p.streak_days FROM user_progress p JOIN users u ON u.id = p.user_id WHERE p.subject = ? AND p.total_questions > 0 ORDER BY p.best_score DESC, p.total_correct DESC LIMIT ?', [subject, parseInt(limit)]);
      leaderboard = rows.map((row, index) => ({
        rank: index + 1,
        username: row.username,
        fullname: row.fullname,
        totalCorrect: row.total_correct,
        totalQuestions: row.total_questions,
        bestScore: row.best_score,
        streakDays: row.streak_days,
        accuracy: row.total_questions > 0 ? Math.round((row.total_correct / row.total_questions) * 100) : 0
      }));
    } else {
      const rows = getStmt(db, 'SELECT u.username, u.fullname, SUM(p.total_correct) as total_correct, SUM(p.total_questions) as total_questions, MAX(p.best_score) as best_score, MAX(p.streak_days) as streak_days FROM user_progress p JOIN users u ON u.id = p.user_id GROUP BY u.id HAVING total_questions > 0 ORDER BY best_score DESC, total_correct DESC LIMIT ?', [parseInt(limit)]);
      leaderboard = rows.map((row, index) => ({
        rank: index + 1,
        username: row.username,
        fullname: row.fullname,
        totalCorrect: row.total_correct,
        totalQuestions: row.total_questions,
        bestScore: row.best_score,
        streakDays: row.streak_days,
        accuracy: row.total_questions > 0 ? Math.round((row.total_correct / row.total_questions) * 100) : 0
      }));
    }

    res.json({ leaderboard, subject: subject || 'all' });
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ==================== STATS & INSIGHTS ====================

app.get('/api/stats/insights', authenticateToken, async (req, res) => {
  try {
    const db = await openDatabase();
    const userId = req.user.id;

    // Weakest subjects
    const progress = getStmt(db, 'SELECT subject, total_correct, total_questions, total_attempts FROM user_progress WHERE user_id = ? AND total_questions > 0', [userId]);
    
    const weaknesses = progress.map(p => ({
      subject: p.subject,
      subjectName: subjects[p.subject]?.name || p.subject,
      icon: subjects[p.subject]?.icon || '📚',
      color: subjects[p.subject]?.color || '#6c5ce7',
      accuracy: Math.round((p.total_correct / p.total_questions) * 100),
      totalAttempts: p.total_attempts
    })).sort((a, b) => a.accuracy - b.accuracy);

    // Study time distribution (last 7 days)
    const weekActivity = getStmt(db, "SELECT study_date, questions_answered, time_spent, subjects_studied FROM daily_activity WHERE user_id = ? AND study_date >= date('now', '-7 days') ORDER BY study_date", [userId]);
    
    // Predict next quiz score based on history
    const recentScores = getStmt(db, 'SELECT score, total_questions FROM quiz_attempts WHERE user_id = ? ORDER BY completed_at DESC LIMIT 5', [userId]);
    const avgScore = recentScores.length > 0 
      ? Math.round(recentScores.reduce((sum, s) => sum + (s.score / s.total_questions * 100), 0) / recentScores.length) 
      : 0;

    res.json({
      weaknesses,
      weekActivity,
      predictedAccuracy: avgScore,
      totalStudyDays: weekActivity.length,
      recommendations: weaknesses.slice(0, 2).map(w => 
        `Tập trung vào môn ${w.subjectName} (độ chính xác ${w.accuracy}%)`
      )
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== STATIC FILES ====================

// Serve index.html for all routes (SPA) - catch-all phải đặt cuối cùng
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  // Chỉ serve HTML cho các route không phải file tĩnh
  if (!req.path.includes('.')) {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  } else {
    res.status(404).json({ error: 'File not found' });
  }
});

// ==================== START SERVER ====================

initialize().then(() => {
  app.listen(PORT, () => {
    console.log(`\n╔══════════════════════════════════════════╗`);
    console.log(`║   🎓 KHTN Learning Platform v3.0        ║`);
    console.log(`║   Server: http://localhost:${PORT}         ║`);
    console.log(`╚══════════════════════════════════════════╝\n`);
    
    console.log('📚 Subjects available:');
    Object.keys(subjects).forEach(key => {
      console.log(`   ${subjects[key].icon} ${subjects[key].name}`);
    });
    console.log('\n✨ New features: Achievements, Flashcards, Stats & Insights\n');
  });
});
