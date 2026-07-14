const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'public', 'css', 'style.css');
let content = fs.readFileSync(filePath, 'utf8');

// Check for the broken 'backgrou' pattern
if (content.includes('backgrou')) {
  // Replace the broken CSS block with a complete one
  content = content.replace(
    /\.element-cell:not\(\.empty\)::after \{\s*[\s\S]*?backgrou\s*$/m,
    `.element-cell:not(.empty)::after {
    content: '';
    position: absolute;
    inset: -2px;
    border-radius: 8px;
    background: inherit;
    opacity: 0;
    z-index: -1;
    transition: opacity 0.3s ease;
}
.element-cell:not(.empty):hover::after {
    opacity: 0.4;
}

/* ========== END OF STYLESHEET ========== */`
  );
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('✅ Fixed broken CSS!');
  console.log('File size:', content.length, 'chars');
  
  // Verify
  if (!content.includes('backgrou')) {
    console.log('✅ No more broken "backgrou" property found!');
  } else {
    console.log('❌ Still has broken property!');
  }
} else {
  console.log('No broken "backgrou" property found - already fixed.');
}
