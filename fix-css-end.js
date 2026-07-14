const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'learn-web-khtn', 'public', 'css', 'style.css');
let content = fs.readFileSync(filePath, 'utf8');

// Fix the broken 'backgrou' at the end
const brokenEnd = `    border-radius: 8px;\n    backgrou`;
const fixedEnd = `    border-radius: 8px;\n    background: inherit;\n    opacity: 0;\n    z-index: -1;\n    transition: opacity 0.3s ease;\n}\n.element-cell:not(.empty):hover::after {\n    opacity: 0.4;\n}\n\n/* ========== END CSS ========== */\n`;

if (content.includes('    backgrou')) {
    content = content.replace('    backgrou', fixedEnd);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('✅ Fixed broken CSS at end of style.css');
    console.log(`File size: ${content.length} chars`);
} else {
    console.log('❌ Could not find "backgrou" in the file');
    // Check last 50 chars
    console.log('Last 100 chars:', JSON.stringify(content.slice(-100)));
}
