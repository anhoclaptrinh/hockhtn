/* ============================================
   Bổ sung tính năng - KHTN Premium V4.0
   Periodic Table search, Quiz keyboard, 
   Chapter progress, SVG tooltips,
   Filter pt legend, Study mode features
   ============================================ */

(function() {

// ======================================================
//  Periodic Table — Search, Filter & Legend (App compatible)
// ======================================================
window.filterPeriodicTable = function(query) {
    const q = (query || '').toString().toLowerCase().trim();
    document.querySelectorAll('.element-cell:not(.empty)').forEach(cell => {
        const symbol = (cell.getAttribute('data-symbol') || '').toLowerCase();
        const name = (cell.getAttribute('data-name') || '').toLowerCase();
        const z = cell.getAttribute('data-z') || '';
        const match = !q || symbol.includes(q) || name.includes(q) || z === q;
        cell.classList.toggle('hidden', !match);
    });
};

window.selectCategoryFilter = function(category) {
    document.querySelectorAll('.pt-filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === category);
    });
    document.querySelectorAll('.element-cell:not(.empty)').forEach(cell => {
        if (category === 'all') cell.classList.remove('hidden');
        else cell.classList.toggle('hidden', cell.getAttribute('data-category') !== category);
    });
};

window.renderPTLegend = function() {
    const container = document.getElementById('pt-legend');
    if (!container) return;
    const cats = [
        {c:'alkali-metal',n:'Kim loại kiềm'},{c:'alkaline-earth',n:'Kiềm thổ'},
        {c:'transition',n:'Chuyển tiếp'},{c:'post-transition',n:'Kim loại yếu'},
        {c:'metalloid',n:'Á kim'},{c:'nonmetal',n:'Phi kim'},
        {c:'halogen',n:'Halogen'},{c:'noble-gas',n:'Khí hiếm'},
        {c:'lanthanide',n:'Lanthanide'},{c:'actinide',n:'Actinide'},
    ];
    container.innerHTML = cats.map(c => `
        <div class="pt-legend-item" onclick="selectCategoryFilter('${c.c}')">
            <div class="pt-legend-dot el-${c.c}"></div>
            <span>${c.n}</span>
        </div>`).join('');
    
    const fc = document.getElementById('pt-category-filters');
    if (!fc) return;
    fc.innerHTML = '<button class="pt-filter-btn active" data-category="all" onclick="selectCategoryFilter(\'all\')">Tất cả</button>' +
        cats.map(c => `<button class="pt-filter-btn" data-category="${c.c}" onclick="selectCategoryFilter('${c.c}')">${c.n}</button>`).join('');
};

// Element category class mapping
window.elementCategoryClass = {
    'noble-gas': 'el-noble-gas',
    'alkali-metal': 'el-alkali-metal',
    'alkaline-earth': 'el-alkaline-earth',
    'transition': 'el-transition',
    'post-transition': 'el-post-transition',
    'metalloid': 'el-metalloid',
    'nonmetal': 'el-nonmetal',
    'halogen': 'el-halogen',
    'lanthanide': 'el-lanthanide',
    'actinide': 'el-actinide',
    'unknown': 'el-unknown',
};

// ======================================================
//  SVG Human Body Organ Tooltips (App compatible)
// ======================================================
window.setupBodyTooltips = function() {
    const c = document.querySelector('.human-body-svg-container');
    if (!c) return;
    let t = c.querySelector('.body-svg-tooltip');
    if (!t) { 
        t = document.createElement('div'); 
        t.className = 'body-svg-tooltip'; 
        c.appendChild(t); 
    }
    const names = {
        'tuần hoàn':'Tim — Bơm máu đi khắp cơ thể (hệ tuần hoàn)',
        'hô hấp':'Phổi — Trao đổi oxy và CO₂ (hệ hô hấp)',
        'tiêu hóa':'Dạ dày & Ruột — Tiêu hóa thức ăn (hệ tiêu hóa)',
        'thần kinh':'Não bộ — Trung tâm điều khiển (hệ thần kinh)',
        'bài tiết':'Thận — Lọc máu, bài tiết (hệ bài tiết)',
        'xương':'Xương — Nâng đỡ và bảo vệ (hệ xương)',
        'cơ':'Cơ bắp — Vận động cơ thể (hệ cơ)',
        'nội tiết':'Tuyến nội tiết — Sản xuất hormone (hệ nội tiết)',
        'sinh dục':'Cơ quan sinh dục — Sinh sản (hệ sinh dục)',
        'bạch huyết':'Hạch bạch huyết — Hệ miễn dịch (hệ bạch huyết)',
    };
    const svg = c.querySelector('svg');
    if (!svg) return;
    svg.querySelectorAll('.organ[data-system]').forEach(function(el) {
        el.addEventListener('mouseenter', function(e) {
            const sys = el.getAttribute('data-system');
            const txt = names[sys];
            if (!txt) return;
            t.textContent = txt;
            t.classList.add('show');
            const r = c.getBoundingClientRect();
            t.style.left = Math.min(e.clientX - r.left + 12, r.width - t.offsetWidth - 10) + 'px';
            t.style.top = Math.max(e.clientY - r.top - 10, 4) + 'px';
        });
        el.addEventListener('mousemove', function(e) {
            const r = c.getBoundingClientRect();
            t.style.left = Math.min(e.clientX - r.left + 12, r.width - t.offsetWidth - 10) + 'px';
            t.style.top = Math.max(e.clientY - r.top - 10, 4) + 'px';
        });
        el.addEventListener('mouseleave', function() { 
            t.classList.remove('show'); 
        });
    });
};

// ======================================================
//  Element Detail Panel (for periodic table)
// ======================================================
window.showElementDetail = function(element) {
    const overlay = document.querySelector('.element-detail-overlay');
    const panel = document.querySelector('.element-detail-panel');
    if (!overlay || !panel || !element) return;

    const catClass = window.elementCategoryClass[element.category] || 'el-unknown';
    
    panel.querySelector('.element-detail-symbol').className = 'element-detail-symbol ' + catClass;
    panel.querySelector('.detail-el-num').textContent = element.z;
    panel.querySelector('.detail-el-symbol-main').textContent = element.symbol;
    panel.querySelector('.detail-el-name').textContent = element.name;
    panel.querySelector('.detail-el-subtitle').textContent = element.meaning || '';

    const body = panel.querySelector('.element-detail-body');
    body.innerHTML = `
        <div class="element-detail-item">
            <div class="detail-label">Số hiệu</div>
            <div class="detail-value">${element.z}</div>
        </div>
        <div class="element-detail-item">
            <div class="detail-label">Khối lượng</div>
            <div class="detail-value">${element.mass}</div>
        </div>
        <div class="element-detail-item">
            <div class="detail-label">Chu kỳ</div>
            <div class="detail-value">${element.period || '-'}</div>
        </div>
        <div class="element-detail-item">
            <div class="detail-label">Nhóm</div>
            <div class="detail-value">${element.group || '-'}</div>
        </div>
        <div class="element-detail-item" style="grid-column: 1/-1">
            <div class="detail-label">Cấu hình electron</div>
            <div class="detail-value" style="font-family: monospace;font-size:14px">${element.electronConfig || '-'}</div>
        </div>
        <div class="element-detail-item" style="grid-column: 1/-1">
            <div class="detail-label">Mô tả</div>
            <div class="detail-value" style="font-size:13px;font-weight:400">${element.description || element.meaning || element.name}</div>
        </div>
    `;

    overlay.classList.add('show');
    panel.classList.add('show');
};

window.closeElementDetail = function() {
    const overlay = document.querySelector('.element-detail-overlay');
    const panel = document.querySelector('.element-detail-panel');
    if (overlay) overlay.classList.remove('show');
    if (panel) panel.classList.remove('show');
};

// Close with Escape
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const panel = document.querySelector('.element-detail-panel.show');
        if (panel) closeElementDetail();
    }
});

// ======================================================
//  Confetti Effect
// ======================================================
window.showConfettiEffect = function(count = 60) {
    const container = document.createElement('div');
    container.className = 'confetti-container';
    document.body.appendChild(container);

    const colors = ['#FF6B6B', '#FF9F43', '#FECA57', '#48DBFB', '#FF9FF3', '#54A0FF', '#1DD1A1', '#F368E0'];
    const shapes = ['circle', 'square', 'triangle'];

    for (let i = 0; i < count; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 10 + 6;
        const left = Math.random() * 100;
        const delay = Math.random() * 1.5;
        const duration = Math.random() * 2 + 2;
        const shape = shapes[Math.floor(Math.random() * shapes.length)];

        piece.style.cssText = `
            left: ${left}%;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            border-radius: ${shape === 'circle' ? '50%' : shape === 'square' ? '2px' : '0'};
            animation-duration: ${duration}s;
            animation-delay: ${delay}s;
            transform: rotate(${Math.random() * 360}deg);
            box-shadow: 0 0 6px ${color}40;
        `;
        container.appendChild(piece);
    }

    setTimeout(() => {
        if (container.parentNode) container.parentNode.removeChild(container);
    }, 5000);
};

// ======================================================
//  Toast helper
// ======================================================
window.showQuickToast = function(message, type = 'info', duration = 3000) {
    if (typeof App !== 'undefined' && App.Toast && App.Toast.show) {
        App.Toast.show(message, type, duration);
    } else {
        // Fallback simple toast
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `<span>${type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : '💡'}</span><span>${message}</span>`;
        toast.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:9999;animation:toastIn 0.3s ease';
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('toast-out');
            setTimeout(() => { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 300);
        }, duration);
    }
};

console.log('🔧 Features module loaded (App compatible)');
})();
