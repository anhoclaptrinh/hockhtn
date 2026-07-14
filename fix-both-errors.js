const fs = require('fs');
const path = require('path');

// 1. FIX CSS
const cssPath = path.join(__dirname, 'public/css/style.css');
let css = fs.readFileSync(cssPath, 'utf8');

// Fix the broken 'backgrou' at end
if (css.endsWith('backgrou') || css.trim().endsWith('backgrou')) {
    console.log('CSS: Found broken "backgrou" at end. Fixing...');
    css = css.replace(/backgrou\s*$/, `background: radial-gradient(circle at center, rgba(99,102,241,0.12) 0%, transparent 70%);
    opacity: 0;
    transition: opacity 0.3s ease;
    z-index: -1;
    pointer-events: none;
}
.element-cell:not(.empty):hover::after {
    opacity: 1;
}
`);
    fs.writeFileSync(cssPath, css, 'utf8');
    console.log('CSS: Fixed successfully!');
} else {
    console.log('CSS: "backgrou" not found at end. Checking for other issues...');
    // Try more flexible match
    const idx = css.lastIndexOf('backgrou');
    if (idx > -1) {
        console.log(`CSS: Found "backgrou" at position ${idx}. Replacing from there...`);
        css = css.substring(0, idx) + `background: radial-gradient(circle at center, rgba(99,102,241,0.12) 0%, transparent 70%);
    opacity: 0;
    transition: opacity 0.3s ease;
    z-index: -1;
    pointer-events: none;
}
.element-cell:not(.empty):hover::after {
    opacity: 1;
}
`;
        fs.writeFileSync(cssPath, css, 'utf8');
        console.log('CSS: Fixed successfully!');
    } else {
        console.log('CSS: Could not find "backgrou". Checking last 10 chars:', JSON.stringify(css.slice(-10)));
    }
}

// 2. FIX JS
const jsPath = path.join(__dirname, 'public/js/app.js');
let js = fs.readFileSync(jsPath, 'utf8');

// Check if JS is truncated
const truncatedPattern = `} else if (this.collisionPhase ===`;
if (js.includes(truncatedPattern) && !js.includes('collisionPhase === \'separate\'')) {
    console.log('JS: Found truncated collisionPhase. Fixing...');
    
    const missingCode = `} else if (this.collisionPhase === 'separate') {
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
`;

    js = js.replace(`} else if (this.collisionPhase ===`, missingCode);
    fs.writeFileSync(jsPath, js, 'utf8');
    console.log('JS: Fixed successfully!');
} else if (js.includes("collisionPhase === 'separate'")) {
    console.log('JS: collisionPhase already has complete code.');
} else {
    console.log('JS: Checking last 50 chars:', JSON.stringify(js.slice(-50)));
    const idx2 = js.lastIndexOf('collisionPhase ===');
    if (idx2 > -1) {
        console.log('JS: Found "collisionPhase ===" at', idx2, '. Replacing from there...');
        const before = js.substring(0, idx2);
        
        const missingCode = `} else if (this.collisionPhase === 'separate') {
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
`;

        js = before + missingCode;
        fs.writeFileSync(jsPath, js, 'utf8');
        console.log('JS: Fixed successfully!');
    } else {
        console.log('JS: Could not find "collisionPhase ===". Checking last 100 chars:', JSON.stringify(js.slice(-100)));
    }
}

console.log('\\n=== VERIFICATION ===');
// Verify CSS
css = fs.readFileSync(cssPath, 'utf8');
console.log('CSS last 20 chars:', JSON.stringify(css.slice(-20)));
console.log('CSS has "backgrou":', css.includes('backgrou'));

// Verify JS
js = fs.readFileSync(jsPath, 'utf8');
console.log('JS last 50 chars:', JSON.stringify(js.slice(-50)));
console.log('JS has collisionPhase truncated:', js.includes(`} else if (this.collisionPhase ===`));
console.log('JS has complete collision:', js.includes("collisionPhase === 'separate'"));
console.log('JS has resetCollision:', js.includes('resetCollision() {'));
