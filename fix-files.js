const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, 'public/css/style.css');
const jsPath = path.join(__dirname, 'public/js/app.js');

// ===== FIX CSS =====
let css = fs.readFileSync(cssPath, 'utf8');
if (css.endsWith('    backgrou\n')) {
    css = css.replace(
        '    backgrou\n',
        `    background: radial-gradient(circle at center, rgba(99,102,241,0.12) 0%, transparent 70%);\n    opacity: 0;\n    transition: opacity 0.3s ease;\n    z-index: -1;\n    pointer-events: none;\n}\n.element-cell:not(.empty):hover::after {\n    opacity: 1;\n}\n`
    );
    fs.writeFileSync(cssPath, css, 'utf8');
    console.log('✅ CSS fixed: backgrou replaced with complete background rule');
} else {
    console.log('⚠️ CSS does not end with "backgrou" - checking...');
    console.log('Last 80 chars:', JSON.stringify(css.slice(-80)));
}

// ===== FIX JS =====
let js = fs.readFileSync(jsPath, 'utf8');
const target = '} else if (this.collisionPhase ===';
const index = js.lastIndexOf(target);

if (index !== -1 && js.slice(index + target.length).trim().length < 5) {
    // Find the exact end and append the missing code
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
`;

    js = js.slice(0, index + target.length) + missingCode;
    fs.writeFileSync(jsPath, js, 'utf8');
    console.log('✅ JS fixed: collisionPhase completed and resetCollision added');
} else {
    console.log('⚠️ Could not find truncated collisionPhase - checking...');
    const idx = js.lastIndexOf('collisionPhase');
    console.log('Last collisionPhase at:', idx);
    console.log('Last 100 chars:', JSON.stringify(js.slice(-100)));
}

console.log('\n✅ Done fixing both files!');
