const fs = require('fs');

// ===== FIX CSS =====
const cssPath = 'learn-web-khtn/public/css/style.css';
let css = fs.readFileSync(cssPath, 'utf8');

// Fix the broken 'backgrou' at the end of CSS file
// The file ends with: ".element-cell:not(.empty)::after { backgrou"
// Need to change to complete CSS rule
if (css.includes('backgrou') && css.endsWith('backgrou') || css.endsWith('backgrou\n')) {
    console.log('CSS: Found broken backgrou at end. Fixing...');
    // Remove the incomplete 'backgrou' and add proper closing
    css = css.replace(/backgrou\s*$/, 'background: inherit;\n    opacity: 0;\n    z-index: -1;\n    transition: opacity 0.3s ease;\n}\n.element-cell:not(.empty):hover::after {\n    opacity: 0.4;\n}\n\n/* ========== END OF STYLESHEET ========== */\n');
} else {
    // Try to just find 'backgrou' anywhere and check context
    const idx = css.lastIndexOf('backgrou');
    if (idx >= 0 && idx > css.length - 30) {
        console.log('CSS: Found backgrou near end. Fixing...');
        css = css.substring(0, idx);
        css += 'background: inherit;\n    opacity: 0;\n    z-index: -1;\n    transition: opacity 0.3s ease;\n}\n.element-cell:not(.empty):hover::after {\n    opacity: 0.4;\n}\n\n/* ========== END OF STYLESHEET ========== */\n';
    } else {
        console.log('CSS: Checking for the exact broken pattern...');
        // Look for the incomplete rule pattern
        const brokenRegex = /\.element-cell:not\(\.empty\)::after\s*\{[^}]*backgrou[^}]*$/s;
        if (brokenRegex.test(css)) {
            css = css.replace(brokenRegex, '.element-cell:not(.empty)::after {\n    content: \'\';\n    position: absolute;\n    inset: -2px;\n    border-radius: 8px;\n    background: inherit;\n    opacity: 0;\n    z-index: -1;\n    transition: opacity 0.3s ease;\n}\n.element-cell:not(.empty):hover::after {\n    opacity: 0.4;\n}\n');
            console.log('CSS: Fixed with regex!');
        } else {
            console.log('CSS: Pattern not found with regex. Trying simpler approach...');
            // Just replace the last occurrence
            const lastIdx = css.lastIndexOf('backgrou');
            if (lastIdx >= 0) {
                css = css.substring(0, lastIdx) + 'background: inherit;\n    opacity: 0;\n    z-index: -1;\n    transition: opacity 0.3s ease;\n}\n.element-cell:not(.empty):hover::after {\n    opacity: 0.4;\n}\n\n/* ========== END OF STYLESHEET ========== */\n';
                console.log('CSS: Fixed by replacing last backgrou!');
            }
        }
    }
}

fs.writeFileSync(cssPath, css, 'utf8');
console.log('CSS file written. Length:', css.length);

// ===== FIX APP.JS =====
const jsPath = 'learn-web-khtn/public/js/app.js';
let js = fs.readFileSync(jsPath, 'utf8');

// Check if app.js ends with truncated collisionPhase
if (js.includes('collisionPhase ===') && !js.includes('collisionPhase === \'separate\'')) {
    console.log('JS: Found incomplete collisionPhase. Fixing...');
    // The file ends truncated - we need to complete the collision logic
    // Let's find the incomplete part and fix it
    const lastPhaseIdx = js.lastIndexOf('collisionPhase ===');
    if (lastPhaseIdx >= 0 && lastPhaseIdx > js.length - 50) {
        // Remove the incomplete line and add complete collision handler
        js = js.substring(0, lastPhaseIdx);
        js += `collisionPhase === 'separate') {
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
};
`;
    }
}

fs.writeFileSync(jsPath, js, 'utf8');
console.log('JS file written. Length:', js.length);

// Verify
const verifyCSS = fs.readFileSync(cssPath, 'utf8');
const verifyJS = fs.readFileSync(jsPath, 'utf8');
console.log('=== Verification ===');
console.log('CSS last 100 chars:', JSON.stringify(verifyCSS.slice(-100)));
console.log('JS last 100 chars:', JSON.stringify(verifyJS.slice(-100)));
console.log('CSS no longer contains incomplete "backgrou":', !verifyCSS.match(/backgrou[^n]/));
console.log('JS collisionPhase is complete:', verifyJS.includes('collisionPhase === \'separate\''));
