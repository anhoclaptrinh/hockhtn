const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, 'learn-web-khtn/public/css/style.css');
const jsPath = path.join(__dirname, 'learn-web-khtn/public/js/app.js');

// ===== 1. FIX CSS =====
let css = fs.readFileSync(cssPath, 'utf8');
console.log('CSS length:', css.length);

// Fix the broken 'backgrou' at end of file
if (css.endsWith('    backgrou\n') || css.endsWith('    backgrou')) {
    css = css.trimEnd();
    css = css.replace(/    backgrou\s*$/, `    background: inherit;
    opacity: 0;
    z-index: -1;
    transition: opacity 0.3s ease;
}
.element-cell:not(.empty):hover::after {
    opacity: 0.4;
}

/* ============ END OF STYLESHEET ============ */
`);
    console.log('✅ Fixed CSS broken end');
}

// Check for the broader issue - look for backgrou in the file
if (css.includes('backgrou') && !css.includes('    backgrou\n')) {
    // Try specific replacement
    const idx = css.lastIndexOf('backgrou');
    if (idx > 0) {
        const before = css.substring(0, idx);
        const after = `    background: inherit;
    opacity: 0;
    z-index: -1;
    transition: opacity 0.3s ease;
}
.element-cell:not(.empty):hover::after {
    opacity: 0.4;
}

/* ============ END OF STYLESHEET ============ */
`;
        css = before + after;
        console.log('✅ Fixed CSS via lastIndexOf');
    }
}

// ===== 2. ADD PREMIUM LIGHT THEME UPGRADES =====
// Insert before the end of stylesheet
const endMarker = '/* ============ END OF STYLESHEET ============ */';
if (css.includes(endMarker)) {
    // Replace the end marker with new upgrades + end marker
    const lightUpgrades = `
/* ============================================
   V7.0 — SIÊU SÁNG PREMIUM ✨
   Giao diện sáng sang trọng, tinh tế nhất
   Light theme ultimate upgrades
   ============================================ */

/* ============ LIGHT THEME BOOST ============ */
:root {
    --bg: #F0F4FF;
    --bg-card: #FFFFFF;
    --bg-glass: rgba(255,255,255,0.85);
    --bg-elevated: #FFFFFF;
    --text: #0F172A;
    --text-secondary: #475569;
    --text-light: #94A3B8;
    --border: #E2E8F0;
    --border-light: rgba(226,232,240,0.5);
    --shadow-card: 0 4px 24px rgba(99,102,241,0.08);
    --shadow-lg: 0 12px 48px rgba(99,102,241,0.12);
    --shadow-xl: 0 24px 72px rgba(99,102,241,0.15);
    --overlay: rgba(15,23,42,0.2);
    --primary: #4F46E5;
    --primary-light: #818CF8;
    --primary-dark: #4338CA;
    --secondary: #EC4899;
    --accent: #F59E0B;
    --success: #059669;
    --danger: #DC2626;
    --info: #2563EB;
    --purple: #7C3AED;
}

/* ============ CARD LIGHT THEME GLOW ============ */
[data-theme="light"] .subject-card,
[data-theme="light"] .feature-card,
[data-theme="light"] .chapter-card,
[data-theme="light"] .experiment-card {
    background: #FFFFFF;
    border: 1px solid rgba(226,232,240,0.6);
    box-shadow: 0 1px 3px rgba(0,0,0,0.02), 0 4px 24px rgba(99,102,241,0.06);
    backdrop-filter: blur(2px);
}

[data-theme="light"] .subject-card:hover,
[data-theme="light"] .feature-card:hover,
[data-theme="light"] .chapter-card:hover,
[data-theme="light"] .experiment-card:hover {
    border-color: rgba(79,70,229,0.2);
    box-shadow: 0 8px 32px rgba(99,102,241,0.12), 0 2px 8px rgba(99,102,241,0.06);
}

/* ============ LIGHT THEME GRADIENT TEXT ============ */
[data-theme="light"] .hero-title {
    background: linear-gradient(135deg, #4F46E5, #7C3AED, #EC4899, #F59E0B);
    background-size: 300% 300%;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

/* ============ LIGHT THEME GLASS ============ */
[data-theme="light"] .glass-2,
[data-theme="light"] .grade-tabs,
[data-theme="light"] .subject-tabs {
    background: rgba(255,255,255,0.8);
    backdrop-filter: blur(24px) saturate(2);
    -webkit-backdrop-filter: blur(24px) saturate(2);
    border: 1px solid rgba(226,232,240,0.4);
    box-shadow: 0 4px 20px rgba(99,102,241,0.06);
}

/* ============ LIGHT HERO SECTION ============ */
[data-theme="light"] .hero {
    background: linear-gradient(135deg, #EEF2FF 0%, #F0E7FF 30%, #FCE7F3 60%, #FEF3C7 100%);
}

[data-theme="light"] .hero-title {
    color: #4F46E5;
}

[data-theme="light"] .hero-subtitle {
    color: #1E293B;
    text-shadow: 0 1px 3px rgba(255,255,255,0.5);
}

[data-theme="light"] .hero-desc {
    color: #475569;
}

/* ============ LIGHT BUTTON GLOW ============ */
[data-theme="light"] .btn-exp,
[data-theme="light"] .btn-quiz-next,
[data-theme="light"] .btn-retry,
[data-theme="light"] .btn-start-quiz {
    background: linear-gradient(135deg, #4F46E5, #6366F1);
    box-shadow: 0 4px 16px rgba(79,70,229,0.25);
}

[data-theme="light"] .btn-exp:hover,
[data-theme="light"] .btn-quiz-next:hover,
[data-theme="light"] .btn-retry:hover,
[data-theme="light"] .btn-start-quiz:hover {
    box-shadow: 0 8px 28px rgba(79,70,229,0.35);
    transform: translateY(-2px);
}

/* ============ LIGHT THEME SCORE DISPLAY ============ */
[data-theme="light"] .score-display {
    background: linear-gradient(135deg, #EEF2FF, #E0E7FF);
    border: 1px solid rgba(79,70,229,0.15);
    color: #4F46E5;
    box-shadow: 0 2px 12px rgba(79,70,229,0.1);
}

/* ============ LIGHT THEME QUIZ OPTIONS ============ */
[data-theme="light"] .quiz-option {
    background: #FFFFFF;
    border-color: #E2E8F0;
    box-shadow: 0 1px 3px rgba(0,0,0,0.02);
}

[data-theme="light"] .quiz-option:hover:not(.disabled) {
    border-color: #818CF8;
    background: #F8FAFF;
    box-shadow: 0 4px 16px rgba(79,70,229,0.08);
}

[data-theme="light"] .quiz-option.selected {
    border-color: #4F46E5;
    background: #EEF2FF;
    box-shadow: 0 4px 20px rgba(79,70,229,0.12);
}

/* ============ LIGHT HEADER ============ */
[data-theme="light"] .header {
    background: rgba(255,255,255,0.9);
    border-bottom: 1px solid rgba(226,232,240,0.3);
}

[data-theme="light"] .header.scrolled {
    background: rgba(255,255,255,0.95);
    box-shadow: 0 4px 30px rgba(99,102,241,0.06);
}

/* ============ LIGHT NAV LINKS ============ */
[data-theme="light"] .header-nav a {
    color: #475569;
}

[data-theme="light"] .header-nav a:hover,
[data-theme="light"] .header-nav a.active {
    color: #4F46E5;
    background: rgba(79,70,229,0.06);
}

/* ============ LIGHT THEME DIVIDER ============ */
[data-theme="light"] .section-title::after {
    background: linear-gradient(90deg, #4F46E5, #7C3AED, #EC4899);
    height: 4px;
    width: 80px;
    border-radius: 2px;
    box-shadow: 0 0 12px rgba(79,70,229,0.2);
}

/* ============ LIGHT SUBJECT STATS ============ */
[data-theme="light"] .subject-card-stats {
    border-top-color: rgba(226,232,240,0.4);
}

[data-theme="light"] .subject-card-stat .stat-num {
    color: #4F46E5;
    font-weight: 800;
}

/* ============ LIGHT THEME PERIODIC TABLE ============ */
[data-theme="light"] .periodic-table-intro {
    background: #FFFFFF;
    border-color: rgba(226,232,240,0.4);
    box-shadow: 0 4px 20px rgba(99,102,241,0.04);
}

/* ============ LIGHT EXPERIMENT SIM ============ */
[data-theme="light"] .experiment-sim {
    background: #F8FAFC;
    border-color: rgba(226,232,240,0.5);
}

/* ============ LIGHT QUIZ CONTAINER ============ */
[data-theme="light"] .quiz-container {
    background: #FFFFFF;
    border-color: rgba(226,232,240,0.4);
    box-shadow: 0 8px 32px rgba(99,102,241,0.06);
}

/* ============ LIGHT THEME SUBTLE PATTERN ============ */
[data-theme="light"] body {
    background: 
        radial-gradient(ellipse at 20% 50%, rgba(99,102,241,0.03) 0%, transparent 50%),
        radial-gradient(ellipse at 80% 20%, rgba(236,72,153,0.02) 0%, transparent 50%),
        radial-gradient(ellipse at 50% 80%, rgba(245,158,11,0.02) 0%, transparent 50%),
        #F0F4FF;
}

/* ============ LIGHT SUBJECT CARD SHADOW BOOST ============ */
[data-theme="light"] .subject-card[data-color="#3B82F6"]:hover {
    box-shadow: 0 30px 60px -15px rgba(59,130,246,0.2), 0 0 40px rgba(59,130,246,0.08);
}
[data-theme="light"] .subject-card[data-color="#EC4899"]:hover {
    box-shadow: 0 30px 60px -15px rgba(236,72,153,0.2), 0 0 40px rgba(236,72,153,0.08);
}
[data-theme="light"] .subject-card[data-color="#10B981"]:hover {
    box-shadow: 0 30px 60px -15px rgba(16,185,129,0.2), 0 0 40px rgba(16,185,129,0.08);
}

/* ============ LIGHT FOOTER ============ */
[data-theme="light"] .footer {
    background: #FFFFFF;
    border-top-color: rgba(226,232,240,0.4);
    color: #94A3B8;
}

/* ============ LIGHT RESULT CARD ============ */
[data-theme="light"] .result-card {
    background: #FFFFFF;
    border-color: rgba(226,232,240,0.4);
    box-shadow: 0 12px 48px rgba(99,102,241,0.08);
}

/* ============ LIGHT TOAST ============ */
[data-theme="light"] .toast {
    background: #FFFFFF;
    border-color: rgba(226,232,240,0.5);
    box-shadow: 0 8px 32px rgba(0,0,0,0.06);
}

/* ============ LIGHT ELEMENT DETAIL ============ */
[data-theme="light"] .element-detail-panel {
    background: #FFFFFF;
    border-color: rgba(226,232,240,0.3);
    box-shadow: 0 40px 80px rgba(15,23,42,0.15);
}

/* ============ LIGHT HUMAN BODY ============ */
[data-theme="light"] .human-body-svg-container {
    background: #FFFFFF;
    border-color: rgba(226,232,240,0.4);
    box-shadow: 0 4px 20px rgba(99,102,241,0.04);
}

[data-theme="light"] .body-system-btn {
    background: #FFFFFF;
    border-color: rgba(226,232,240,0.4);
}

[data-theme="light"] .body-system-btn:hover {
    border-color: rgba(79,70,229,0.2);
    box-shadow: 0 4px 16px rgba(99,102,241,0.06);
}

/* ============ LIGHT CURSOR GLOW ============ */
[data-theme="light"] .cursor-glow {
    background: radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%);
}

/* ============ LIGHT MORPH BLOBS ============ */
[data-theme="light"] .morph-blob.b1 {
    background: rgba(99,102,241,0.08);
}
[data-theme="light"] .morph-blob.b2 {
    background: rgba(236,72,153,0.06);
}
[data-theme="light"] .morph-blob.b3 {
    background: rgba(16,185,129,0.05);
}

/* ============ LIGHT GRADE TABS ============ */
[data-theme="light"] .grade-tab.active {
    background: linear-gradient(135deg, #4F46E5, #6366F1);
    box-shadow: 0 4px 16px rgba(79,70,229,0.25);
}

/* ============ LIGHT QUIZ INTRO ============ */
[data-theme="light"] .quiz-intro {
    background: #FFFFFF;
    border-color: rgba(226,232,240,0.4);
    box-shadow: 0 4px 24px rgba(99,102,241,0.05);
}

/* ============ LIGHT SUBJECT HERO ============ */
[data-theme="light"] .subject-hero::before {
    background:
        radial-gradient(circle at 20% 50%, rgba(99,102,241,0.06) 0%, transparent 50%),
        radial-gradient(circle at 80% 50%, rgba(236,72,153,0.06) 0%, transparent 50%);
}

/* ============ LIGHT CHART ============ */
[data-theme="light"] .newton-chart {
    background: #F8FAFC;
    border-color: rgba(226,232,240,0.4);
}

[data-theme="light"] .collision-surface {
    background: linear-gradient(to bottom, #E2E8F0, #CBD5E1);
}

/* ============ LIGHT PENDULUM ============ */
[data-theme="light"] .pendulum-angle-label {
    background: rgba(255,255,255,0.9);
    backdrop-filter: blur(8px);
    border-color: rgba(79,70,229,0.15);
    box-shadow: 0 2px 12px rgba(99,102,241,0.06);
}

/* ============ LIGHT ARCHIMEDES ============ */
[data-theme="light"] .archimedes-tank {
    border-color: #93C5FD;
}

/* ============ LIGHT PROJECTILE ============ */
[data-theme="light"] .projectile-area {
    background: linear-gradient(to bottom, #EFF6FF, #DBEAFE, #BFDBFE);
}

[data-theme="light"] .projectile-ground {
    background: linear-gradient(to bottom, #60A5FA, #3B82F6);
}

/* ============ LIGHT COLLISION BALLS ============ */
[data-theme="light"] .collision-ball.b1 {
    background: radial-gradient(circle at 35% 35%, #A5B4FC, #6366F1);
}
[data-theme="light"] .collision-ball.b2 {
    background: radial-gradient(circle at 35% 35%, #F9A8D4, #EC4899);
}

/* ============ LIGHT CIRCUIT ============ */
[data-theme="light"] .circuit-battery {
    background: linear-gradient(to bottom, #DBEAFE, #93C5FD);
}
[data-theme="light"] .circuit-bulb {
    background: #F8FAFC;
    border-color: #CBD5E1;
}

/* ============ EXTRA LIGHT MICRO DETAILS ============ */
[data-theme="light"] ::-webkit-scrollbar-thumb {
    background: #CBD5E1;
}
[data-theme="light"] ::-webkit-scrollbar-thumb:hover {
    background: #94A3B8;
}

[data-theme="light"] .chapter-number {
    box-shadow: 0 4px 12px rgba(79,70,229,0.2);
}

[data-theme="light"] .feature-icon {
    filter: drop-shadow(0 4px 8px rgba(99,102,241,0.1));
}

[data-theme="light"] .subject-card-icon {
    filter: drop-shadow(0 4px 12px rgba(99,102,241,0.12));
}

/* ============ LIGHT THEME PREMIUM SUBTLE TEXTURES ============ */
[data-theme="light"] .hero-grid-bg {
    background-image:
        linear-gradient(rgba(79,70,229,0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(79,70,229,0.04) 1px, transparent 1px);
}

/* ============ LIGHT TRANSITION SMOOTHNESS ============ */
[data-theme="light"] *,
[data-theme="light"] *::before,
[data-theme="light"] *::after {
    transition-duration: 0.25s;
}

`;
    css = css.replace(endMarker, lightUpgrades + '\n' + endMarker);
} else {
    // Just append at the end
    css += `\n\n` + `/* ============ END OF STYLESHEET ============ */\n`;
    console.log('Added end marker since it was missing');
}

fs.writeFileSync(cssPath, css, 'utf8');
console.log('✅ CSS file saved successfully!');

// ===== 3. FIX APP.JS =====
let js = fs.readFileSync(jsPath, 'utf8');
console.log('\nJS length:', js.length);

// Check if app.js is truncated
const lastChars = js.slice(-100);
console.log('Last 100 chars of JS:', JSON.stringify(lastChars));

const endsWithBroken = js.endsWith('this.collisionPhase ===\n') || 
                        js.endsWith('this.collisionPhase ===') ||
                        lastChars.includes('collisionPhase ===');

if (endsWithBroken || js.endsWith('this.collisionPhase ===\n') || !js.trim().endsWith('})();')) {
    console.log('⚠️ app.js appears truncated, fixing...');
    
    // Check if the file was truncated - find the last complete function
    // The file should end with app.init() call
    const needsClosing = `            } else if (this.collisionPhase === 'separate') {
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
        const ball1 = document.getElementById('ball-1');
        const ball2 = document.getElementById('ball-2');
        if (ball1) ball1.style.left = '20px';
        if (ball2) ball2.style.left = '340px';
        this.collisionRunning = false;
        this.collisionPhase = '';
        clearInterval(this.collisionInterval);
        this.collisionInterval = null;
    },

    // ======================================================
    //  KEYBOARD SHORTCUT SETUP (already in features.js but ensure init)
    // ======================================================
    setupKeyboard() {
        // Handled in features.js
    },
};

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.init());
} else {
    app.init();
}
`;

    // Remove broken ending
    const brokenIdx = js.lastIndexOf('this.collisionPhase ===');
    if (brokenIdx > 0) {
        js = js.substring(0, brokenIdx);
    }
    
    js = js.trimEnd() + '\n' + needsClosing;
    fs.writeFileSync(jsPath, js, 'utf8');
    console.log('✅ app.js fixed and completed!');
    console.log('New JS length:', js.length);
} else {
    console.log('✅ app.js appears complete');
}

console.log('\n🎉 All fixes applied successfully!');
console.log('Light theme has been upgraded with premium styling!');
