/**
 * Experiments Module - 8 Physics Experiments
 * Interactive simulations for learning physics
 */
const Experiments = (() => {
  // Internal state
  let pendulumInterval = null;
  let pendulumAngle = 0;
  let pendulumVelocity = 0;
  let pendulumAmplitude = 30;
  let circuitOn = false;
  let objectDropped = false;
  let newtonInterval = null;
  let newtonPosition = 10;
  let newtonVelocity = 0;
  let projectileInterval = null;
  let projTrailDots = [];
  let collisionInterval = null;
  let collisionRunning = false;
  let collisionPhase = '';

  function init() {
    const container = document.getElementById('experimentsContainer');
    if (!container) return;

    container.innerHTML = `
      <!-- 1. Pendulum -->
      <div class="experiment-card">
        <div class="experiment-header">
          <span class="experiment-icon">🔄</span>
          <h3>Con lắc đơn</h3>
        </div>
        <p class="experiment-desc">Mô phỏng dao động với vật lý thực. Điều chỉnh biên độ và xem dao động tắt dần!</p>
        <div class="experiment-sim">
          <div class="pendulum-sim">
            <div class="pendulum-pivot"></div>
            <div class="pendulum-string" id="pendulum-string"><div class="pendulum-bob"></div></div>
            <div class="pendulum-angle-label" id="pendulum-angle-display">0°</div>
          </div>
        </div>
        <div class="experiment-controls">
          <div class="exp-slider-container">
            <label>Biên độ:</label>
            <input type="range" class="exp-slider" id="pendulum-amplitude" min="10" max="60" value="30" oninput="App.setPendulumAmplitude(this.value)">
            <span class="exp-slider-value" id="pendulum-amp-value">30°</span>
          </div>
          <button class="btn-exp" onclick="App.startPendulum()">▶ Chạy</button>
          <button class="btn-exp-outline" onclick="App.stopPendulum()">⏹ Dừng</button>
        </div>
      </div>

      <!-- 2. Light Reflection -->
      <div class="experiment-card">
        <div class="experiment-header">
          <span class="experiment-icon">🔦</span>
          <h3>Định luật phản xạ ánh sáng</h3>
        </div>
        <p class="experiment-desc">Góc tới = Góc phản xạ. Điều chỉnh góc tới để kiểm chứng!</p>
        <div class="experiment-sim">
          <svg class="reflection-canvas" width="340" height="240" viewBox="0 0 340 240">
            <line x1="170" y1="10" x2="170" y2="230" stroke="#475569" stroke-width="4" stroke-dasharray="10,5"/>
            <rect x="164" y="10" width="12" height="220" fill="#E2E8F0" opacity="0.5" rx="2"/>
            <line x1="30" y1="200" x2="170" y2="110" stroke="#F59E0B" stroke-width="3.5" id="incident-ray-r" stroke-linecap="round"/>
            <line x1="170" y1="110" x2="310" y2="200" stroke="#EF4444" stroke-width="3.5" id="reflected-ray-r" stroke-linecap="round"/>
            <line x1="170" y1="110" x2="255" y2="110" stroke="#6366F1" stroke-width="2" stroke-dasharray="6,3"/>
            <text x="235" y="105" fill="#6366F1" font-size="11" font-weight="700">Pháp tuyến</text>
            <path d="M 135 110 A 35 35 0 0 1 114.1 87.3" fill="none" stroke="#F59E0B" stroke-width="2" id="arc-incident"/>
            <path d="M 205 110 A 35 35 0 0 0 225.9 87.3" fill="none" stroke="#EF4444" stroke-width="2" id="arc-reflected"/>
            <text x="38" y="218" fill="#F59E0B" font-size="13" font-weight="800">Tia tới</text>
            <text x="235" y="218" fill="#EF4444" font-size="13" font-weight="800">Tia phản xạ</text>
            <text id="label-angle-i" x="115" y="98" fill="#F59E0B" font-size="14" font-weight="900" text-anchor="middle">40°</text>
            <text id="label-angle-r" x="210" y="98" fill="#EF4444" font-size="14" font-weight="900" text-anchor="middle">40°</text>
            <text x="174" y="135" fill="#475569" font-size="11" font-weight="700">Gương phẳng</text>
          </svg>
        </div>
        <div class="experiment-controls">
          <div class="exp-slider-container">
            <label>Góc tới:</label>
            <input type="range" class="exp-slider" id="reflection-angle" min="10" max="80" value="40" oninput="App.updateReflection(this.value)">
            <span class="exp-slider-value" id="reflection-angle-value">40°</span>
          </div>
        </div>
      </div>

      <!-- 3. Simple Circuit -->
      <div class="experiment-card">
        <div class="experiment-header">
          <span class="experiment-icon">💡</span>
          <h3>Mạch điện đơn giản</h3>
        </div>
        <p class="experiment-desc">Pin + Bóng đèn + Công tắc. Bật để thấy bóng đèn sáng!</p>
        <div class="experiment-sim">
          <div class="circuit-sim">
            <div class="circuit-battery"><span class="battery-plus">+</span><span class="battery-minus">−</span></div>
            <div class="circuit-wire" id="wire-1"></div>
            <div class="circuit-bulb" id="circuit-bulb"><div class="bulb-light" id="bulb-light"></div></div>
            <div class="circuit-wire" id="wire-2"></div>
            <div class="circuit-switch" id="circuit-switch" onclick="App.toggleCircuit()"><div class="switch-lever"></div></div>
            <div class="circuit-wire" id="wire-3"></div>
            <div class="circuit-battery"><span class="battery-plus">+</span><span class="battery-minus">−</span></div>
          </div>
        </div>
        <div class="experiment-controls">
          <button class="btn-exp" onclick="App.toggleCircuit()">🔘 Bật/Tắt</button>
          <span id="circuit-status" style="font-size:14px;font-weight:600;color:var(--text-secondary)">Mạch đang tắt</span>
        </div>
      </div>

      <!-- 4. Archimedes -->
      <div class="experiment-card">
        <div class="experiment-header">
          <span class="experiment-icon">🏊</span>
          <h3>Định luật Archimedes</h3>
        </div>
        <p class="experiment-desc">Lực đẩy Archimedes tác dụng lên vật trong chất lỏng!</p>
        <div class="experiment-sim">
          <div class="archimedes-sim">
            <div class="archimedes-tank">
              <div class="archimedes-water" id="archimedes-water"></div>
              <div class="archimedes-object" id="archimedes-object"></div>
            </div>
            <div class="archimedes-info">
              <div>🏋️ Trọng lượng: <strong>2N</strong></div>
              <div>📏 Thể tích: <strong>50cm³</strong></div>
              <div>🌊 Lực đẩy: <span class="info-value" id="archimedes-force">0N</span></div>
              <div>📊 Vật: <span id="archimedes-status" style="font-weight:700">Đang ở trên</span></div>
            </div>
          </div>
        </div>
        <div class="experiment-controls">
          <button class="btn-exp" onclick="App.dropObject()">🔽 Thả vật</button>
          <button class="btn-exp-outline" onclick="App.resetObject()">🔄 Reset</button>
        </div>
      </div>

      <!-- 5. Liquid Pressure -->
      <div class="experiment-card">
        <div class="experiment-header">
          <span class="experiment-icon">🌊</span>
          <h3>Áp suất chất lỏng</h3>
        </div>
        <p class="experiment-desc">Áp suất tăng theo độ sâu. Lỗ sâu phun nước xa hơn!</p>
        <div class="experiment-sim">
          <div class="liquid-pressure-sim">
            <div class="liquid-pressure-tank" id="pressure-tank">
              <div class="liquid-pressure-water" id="pressure-water" style="height:60%"></div>
              <div class="liquid-pressure-hole" id="hole-1" style="bottom:20%"></div>
              <div class="liquid-pressure-hole" id="hole-2" style="bottom:45%"></div>
              <div class="liquid-pressure-hole" id="hole-3" style="bottom:70%"></div>
              <div class="liquid-pressure-jet" id="jet-1" style="bottom:calc(20% + 6px)"></div>
              <div class="liquid-pressure-jet" id="jet-2" style="bottom:calc(45% + 6px)"></div>
              <div class="liquid-pressure-jet" id="jet-3" style="bottom:calc(70% + 6px)"></div>
            </div>
            <div class="liquid-pressure-info">
              <div class="info-item"><span>Đáy</span><span class="info-value" id="pressure-bottom">540 Pa</span></div>
              <div class="info-item"><span>Giữa</span><span class="info-value" id="pressure-middle">270 Pa</span></div>
              <div class="info-item"><span>Mặt</span><span class="info-value" id="pressure-top">0 Pa</span></div>
            </div>
            <div class="exp-slider-container" style="max-width:260px">
              <label>Mực nước:</label>
              <input type="range" class="exp-slider" id="pressure-slider" min="30" max="90" value="60" oninput="App.updatePressure(this.value)">
              <span class="exp-slider-value" id="pressure-level">60%</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 6. Newton II -->
      <div class="experiment-card">
        <div class="experiment-header">
          <span class="experiment-icon">🏎️</span>
          <h3>Định luật II Newton</h3>
        </div>
        <p class="experiment-desc">a = F/m. Gia tốc tỷ lệ thuận với lực, tỷ lệ nghịch với khối lượng!</p>
        <div class="experiment-sim">
          <div class="newton-sim">
            <div class="newton-surface">
              <div class="newton-cart" id="newton-cart" style="left:10px">🧊</div>
              <div class="newton-arrow" id="newton-arrow" style="left:10px;width:50px"></div>
            </div>
            <div class="newton-chart">
              <div class="newton-chart-bar" id="chart-bar-force" style="left:30px;height:40px"></div>
              <div class="newton-chart-bar" id="chart-bar-accel" style="left:80px;height:20px;background:linear-gradient(to top,var(--success),#34D399)"></div>
              <div class="newton-chart-label" style="left:30px">Lực (N)</div>
              <div class="newton-chart-label" style="left:80px">Gia tốc</div>
            </div>
          </div>
        </div>
        <div class="experiment-controls">
          <div class="exp-slider-container"><label>Lực (N):</label><input type="range" class="exp-slider" id="newton-force" min="1" max="10" value="5" oninput="App.updateNewton()"><span class="exp-slider-value" id="newton-force-value">5N</span></div>
          <div class="exp-slider-container"><label>Khối lượng (kg):</label><input type="range" class="exp-slider" id="newton-mass" min="1" max="10" value="2" oninput="App.updateNewton()"><span class="exp-slider-value" id="newton-mass-value">2kg</span></div>
          <button class="btn-exp" onclick="App.startNewton()">▶ Chạy</button>
          <button class="btn-exp-outline" onclick="App.resetNewton()">⬅ Reset</button>
        </div>
        <div style="text-align:center;margin-top:8px;font-size:14px;color:var(--text-secondary)">
          Gia tốc: <strong id="newton-result" style="color:var(--primary);font-size:18px">2.50 m/s²</strong>
        </div>
      </div>

      <!-- 7. Projectile Motion -->
      <div class="experiment-card">
        <div class="experiment-header">
          <span class="experiment-icon">🎯</span>
          <h3>Chuyển động ném ngang</h3>
        </div>
        <p class="experiment-desc">Quỹ đạo parabol. Điều chỉnh vận tốc và góc bắn!</p>
        <div class="experiment-sim">
          <div class="projectile-sim">
            <div class="projectile-area">
              <div class="projectile-ground"></div>
              <div class="projectile-cannon" id="projectile-cannon" style="transform:rotate(-30deg)">🔫</div>
              <div class="projectile-ball" id="projectile-ball"></div>
            </div>
          </div>
        </div>
        <div class="experiment-controls">
          <div class="exp-slider-container"><label>Vận tốc:</label><input type="range" class="exp-slider" id="proj-velocity" min="5" max="30" value="15" oninput="App.updateProjectileInfo()"><span class="exp-slider-value" id="proj-velocity-value">15</span></div>
          <div class="exp-slider-container"><label>Góc bắn:</label><input type="range" class="exp-slider" id="proj-angle" min="15" max="75" value="30" oninput="App.updateProjectileInfo()"><span class="exp-slider-value" id="proj-angle-value">30°</span></div>
          <button class="btn-exp" onclick="App.fireProjectile()">🚀 Bắn</button>
          <button class="btn-exp-outline" onclick="App.resetProjectile()">🔄 Reset</button>
        </div>
        <div class="projectile-info">
          <div class="info-item"><span>📏 Tầm xa</span><span class="info-value" id="proj-range">0 m</span></div>
          <div class="info-item"><span>📐 Cao max</span><span class="info-value" id="proj-maxh">0 m</span></div>
          <div class="info-item"><span>⏱ Thời gian</span><span class="info-value" id="proj-time">0 s</span></div>
        </div>
      </div>

      <!-- 8. Elastic Collision -->
      <div class="experiment-card">
        <div class="experiment-header">
          <span class="experiment-icon">🎱</span>
          <h3>Va chạm đàn hồi</h3>
        </div>
        <p class="experiment-desc">Bảo toàn động lượng và động năng!</p>
        <div class="experiment-sim">
          <div class="collision-sim">
            <div class="collision-surface" id="collision-surface">
              <div class="collision-ball b1" id="ball-1" style="left:20px;bottom:8px">m₁</div>
              <div class="collision-ball b2" id="ball-2" style="left:340px;bottom:8px">m₂</div>
            </div>
          </div>
        </div>
        <div class="experiment-controls">
          <div class="exp-slider-container" style="max-width:140px"><label>m₁:</label><input type="range" class="exp-slider" id="coll-mass1" min="1" max="10" value="3" oninput="App.updateCollisionInfo()"><span class="exp-slider-value" id="coll-mass1-value">3</span></div>
          <div class="exp-slider-container" style="max-width:140px"><label>v₁:</label><input type="range" class="exp-slider" id="coll-vel1" min="1" max="8" value="4" oninput="App.updateCollisionInfo()"><span class="exp-slider-value" id="coll-vel1-value">4</span></div>
          <div class="exp-slider-container" style="max-width:140px"><label>m₂:</label><input type="range" class="exp-slider" id="coll-mass2" min="1" max="10" value="2" oninput="App.updateCollisionInfo()"><span class="exp-slider-value" id="coll-mass2-value">2</span></div>
          <div class="exp-slider-container" style="max-width:140px"><label>v₂:</label><input type="range" class="exp-slider" id="coll-vel2" min="-4" max="4" value="0" oninput="App.updateCollisionInfo()"><span class="exp-slider-value" id="coll-vel2-value">0</span></div>
        </div>
        <div class="collision-info">
          <div class="info-item"><span>Động lượng trước</span><span class="info-value" id="coll-p-before">12 kg·m/s</span></div>
          <div class="info-item"><span>Động lượng sau</span><span class="info-value" id="coll-p-after">12 kg·m/s</span></div>
          <div class="info-item"><span>v₁' sau</span><span class="info-value" id="coll-v1-after">0 m/s</span></div>
          <div class="info-item"><span>v₂' sau</span><span class="info-value" id="coll-v2-after">0 m/s</span></div>
        </div>
        <div style="text-align:center;margin-top:8px">
          <button class="btn-exp" onclick="App.startCollision()">⚡ Va chạm!</button>
          <button class="btn-exp-outline" onclick="App.resetCollision()">🔄 Reset</button>
        </div>
      </div>
    `;

    // Initialize experiment values after DOM is ready
    setTimeout(() => {
      updateReflection(40);
      updateNewton();
      updateCollisionInfo();
      updateProjectileInfo();
      updatePressure(60);
    }, 100);
  }

  // ===== 1. PENDULUM =====
  function setPendulumAmplitude(val) {
    pendulumAmplitude = parseInt(val);
    const display = document.getElementById('pendulum-amp-value');
    if (display) display.textContent = val + '°';
    stopPendulum();
    pendulumAngle = 0;
    const string = document.getElementById('pendulum-string');
    if (string) string.style.transform = 'rotate(0deg)';
    const angleDisplay = document.getElementById('pendulum-angle-display');
    if (angleDisplay) angleDisplay.textContent = '0°';
  }

  function startPendulum() {
    stopPendulum();
    const string = document.getElementById('pendulum-string');
    if (!string) return;
    pendulumAngle = pendulumAmplitude * Math.PI / 180;
    pendulumVelocity = 0;
    const g = 9.81, L = 1.2, damping = 0.997;
    pendulumInterval = setInterval(() => {
      const alpha = -(g / L) * Math.sin(pendulumAngle);
      pendulumVelocity += alpha * 0.02;
      pendulumAngle += pendulumVelocity * 0.02;
      pendulumVelocity *= damping;
      const deg = pendulumAngle * 180 / Math.PI;
      string.style.transform = `rotate(${deg}deg)`;
      const angleDisplay = document.getElementById('pendulum-angle-display');
      if (angleDisplay) angleDisplay.textContent = Math.round(Math.abs(deg)) + '°';
      if (Math.abs(pendulumVelocity) < 0.001 && Math.abs(pendulumAngle) < 0.01) stopPendulum();
    }, 20);
  }

  function stopPendulum() {
    if (pendulumInterval) { clearInterval(pendulumInterval); pendulumInterval = null; }
  }

  // ===== 2. LIGHT REFLECTION =====
  function updateReflection(angle) {
    angle = parseInt(angle);
    const display = document.getElementById('reflection-angle-value');
    if (display) display.textContent = angle + '°';
    const centerX = 160, centerY = 100, len = 140;
    const rad = angle * Math.PI / 180;
    const incX = centerX - len * Math.cos(rad);
    const incY = centerY + len * Math.sin(rad);
    const refX = centerX + len * Math.cos(rad);
    const refY = centerY + len * Math.sin(rad);
    ['incident-ray-r', 'reflected-ray-r'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (id === 'incident-ray-r') { el.setAttribute('x1', incX); el.setAttribute('y1', incY); el.setAttribute('x2', centerX); el.setAttribute('y2', centerY); }
      else { el.setAttribute('x1', centerX); el.setAttribute('y1', centerY); el.setAttribute('x2', refX); el.setAttribute('y2', refY); }
    });
    const arcI = document.getElementById('arc-incident');
    if (arcI) { const endX = centerX - 35 * Math.cos(rad), endY = centerY - 35 * Math.sin(rad); arcI.setAttribute('d', `M ${centerX - 35} ${centerY} A 35 35 0 0 1 ${endX} ${endY}`); }
    const arcR = document.getElementById('arc-reflected');
    if (arcR) { const endX = centerX + 35 * Math.cos(rad), endY = centerY - 35 * Math.sin(rad); arcR.setAttribute('d', `M ${centerX + 35} ${centerY} A 35 35 0 0 0 ${endX} ${endY}`); }
    const labelI = document.getElementById('label-angle-i');
    const labelR = document.getElementById('label-angle-r');
    if (labelI) { labelI.textContent = angle + '°'; labelI.setAttribute('x', centerX - 45 * Math.cos(rad/2)); labelI.setAttribute('y', centerY - 45 * Math.sin(rad/2) + 4); }
    if (labelR) { labelR.textContent = angle + '°'; labelR.setAttribute('x', centerX + 45 * Math.cos(rad/2)); labelR.setAttribute('y', centerY - 45 * Math.sin(rad/2) + 4); }
  }

  // ===== 3. CIRCUIT =====
  function toggleCircuit() {
    circuitOn = !circuitOn;
    const sw = document.getElementById('circuit-switch');
    const bulb = document.getElementById('circuit-bulb');
    const status = document.getElementById('circuit-status');
    const wires = document.querySelectorAll('.circuit-wire');
    if (sw) sw.classList.toggle('on', circuitOn);
    if (bulb) {
      bulb.classList.toggle('on', circuitOn);
      if (circuitOn) {
        const light = document.getElementById('bulb-light');
        if (light) light.style.animation = 'bulbGlow 1.5s ease-in-out infinite';
      }
    }
    wires.forEach(w => w.classList.toggle('on', circuitOn));
    if (status) {
      status.textContent = circuitOn ? '⚡ Mạch đang bật' : '⛔ Mạch đang tắt';
      status.style.color = circuitOn ? 'var(--success)' : 'var(--text-secondary)';
    }
  }

  // ===== 4. ARCHIMEDES =====
  function dropObject() {
    const obj = document.getElementById('archimedes-object');
    const water = document.getElementById('archimedes-water');
    const force = document.getElementById('archimedes-force');
    const status = document.getElementById('archimedes-status');
    if (!obj || !water || !force || !status) return;
    objectDropped = true;
    obj.classList.add('dropped');
    water.style.height = '80%';
    force.textContent = '0.5N';
    status.textContent = 'Vật nổi trong nước';
    status.style.color = 'var(--success)';
  }

  function resetObject() {
    const obj = document.getElementById('archimedes-object');
    const water = document.getElementById('archimedes-water');
    const force = document.getElementById('archimedes-force');
    const status = document.getElementById('archimedes-status');
    if (!obj || !water || !force || !status) return;
    objectDropped = false;
    obj.classList.remove('dropped');
    water.style.height = '70%';
    force.textContent = '0N';
    status.textContent = 'Đang ở trên';
    status.style.color = 'var(--text)';
  }

  // ===== 5. LIQUID PRESSURE =====
  function updatePressure(val) {
    const pct = parseInt(val);
    const water = document.getElementById('pressure-water');
    const level = document.getElementById('pressure-level');
    const bottom = document.getElementById('pressure-bottom');
    const middle = document.getElementById('pressure-middle');
    const top = document.getElementById('pressure-top');
    if (water) water.style.height = pct + '%';
    if (level) level.textContent = pct + '%';
    const pBottom = Math.round(pct * pct * 0.15);
    const pMid = Math.round(pct * (pct/2) * 0.15);
    if (bottom) bottom.textContent = pBottom + ' Pa';
    if (middle) middle.textContent = pMid + ' Pa';
    if (top) top.textContent = '0 Pa';
    for (let i = 1; i <= 3; i++) {
      const hole = document.getElementById(`hole-${i}`);
      const jet = document.getElementById(`jet-${i}`);
      if (hole && jet) {
        const holePct = i === 1 ? 20 : i === 2 ? 45 : 70;
        const isUnderwater = holePct <= pct;
        hole.style.display = isUnderwater ? 'block' : 'none';
        jet.style.display = isUnderwater ? 'block' : 'none';
        if (isUnderwater) {
          const depth = (pct - holePct) / 100;
          const jetLen = Math.round(depth * 120);
          jet.style.width = jetLen + 'px';
          jet.style.opacity = Math.min(0.3 + depth * 1.5, 0.8);
          jet.style.animation = 'none';
          jet.offsetHeight;
          jet.style.animation = 'jetFlow ' + (0.5 + depth * 2) + 's ease-in-out infinite';
        }
      }
    }
  }

  // ===== 6. NEWTON =====
  function updateNewton() {
    const force = document.getElementById('newton-force');
    const mass = document.getElementById('newton-mass');
    if (!force || !mass) return;
    const f = parseInt(force.value);
    const m = parseInt(mass.value);
    const a = f / m;
    const forceVal = document.getElementById('newton-force-value');
    const massVal = document.getElementById('newton-mass-value');
    const result = document.getElementById('newton-result');
    if (forceVal) forceVal.textContent = f + 'N';
    if (massVal) massVal.textContent = m + 'kg';
    if (result) result.textContent = a.toFixed(2) + ' m/s²';
    const barF = document.getElementById('chart-bar-force');
    const barA = document.getElementById('chart-bar-accel');
    if (barF) barF.style.height = (f * 8) + 'px';
    if (barA) barA.style.height = Math.min(a * 10, 80) + 'px';
    const arrow = document.getElementById('newton-arrow');
    if (arrow) arrow.style.width = Math.min(f * 10, 100) + 'px';
  }

  function startNewton() {
    stopNewton();
    const force = document.getElementById('newton-force')?.value || 5;
    const mass = document.getElementById('newton-mass')?.value || 2;
    const accel = parseInt(force) / parseInt(mass);
    newtonPosition = 10;
    newtonVelocity = 0;
    const cart = document.getElementById('newton-cart');
    if (!cart) return;
    const maxPos = 320;
    newtonInterval = setInterval(() => {
      newtonVelocity += accel * 0.05;
      newtonPosition += newtonVelocity;
      if (newtonPosition > maxPos) { newtonPosition = maxPos; stopNewton(); }
      cart.style.left = newtonPosition + 'px';
    }, 30);
  }

  function stopNewton() { if (newtonInterval) { clearInterval(newtonInterval); newtonInterval = null; } }
  function resetNewton() { stopNewton(); newtonPosition = 10; newtonVelocity = 0; const cart = document.getElementById('newton-cart'); if (cart) cart.style.left = '10px'; }

  // ===== 7. PROJECTILE =====
  function updateProjectileInfo() {
    const vel = document.getElementById('proj-velocity');
    const ang = document.getElementById('proj-angle');
    if (!vel || !ang) return;
    const v = parseInt(vel.value), a = parseInt(ang.value);
    const rad = a * Math.PI / 180, g = 9.81;
    const velVal = document.getElementById('proj-velocity-value');
    const angVal = document.getElementById('proj-angle-value');
    if (velVal) velVal.textContent = v;
    if (angVal) angVal.textContent = a + '°';
    const vx = v * Math.cos(rad), vy = v * Math.sin(rad);
    const time = (2 * vy) / g, range = vx * time, maxH = (vy * vy) / (2 * g);
    ['proj-range', 'proj-maxh', 'proj-time'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (id === 'proj-range') el.textContent = range.toFixed(1) + ' m';
      else if (id === 'proj-maxh') el.textContent = maxH.toFixed(1) + ' m';
      else el.textContent = time.toFixed(2) + ' s';
    });
    const cannon = document.getElementById('projectile-cannon');
    if (cannon) cannon.style.transform = `rotate(${-a}deg)`;
    drawPredictedTrajectory(v, a);
  }

  function drawPredictedTrajectory(v, a) {
    const area = document.querySelector('.projectile-area');
    if (!area) return;
    const old = document.getElementById('proj-prediction');
    if (old) old.remove();
    const rad = a * Math.PI / 180, g = 9.81;
    const vx = v * Math.cos(rad), vy = v * Math.sin(rad);
    const totalTime = (2 * vy) / g, range = vx * totalTime, maxH = (vy * vy) / (2 * g);
    const areaW = area.offsetWidth - 80, areaH = area.offsetHeight - 60;
    const posScale = Math.min(areaW / Math.max(range, 1), areaH / Math.max(maxH, 1), 7);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('id', 'proj-prediction');
    svg.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:2';
    area.appendChild(svg);
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    let d = '';
    for (let i = 0; i <= 30; i++) {
      const t = (i / 30) * totalTime;
      const x = vx * t * posScale, y = vy * t * posScale - 0.5 * g * t * t * posScale;
      if (y < 0) break;
      d += i === 0 ? `M ${60 + x} ${40 + Math.max(y, 0)}` : `L ${60 + x} ${40 + Math.max(y, 0)}`;
    }
    path.setAttribute('d', d);
    path.setAttribute('stroke', 'rgba(255,200,50,0.3)');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-dasharray', '5,5');
    path.setAttribute('fill', 'none');
    svg.appendChild(path);
  }

  function fireProjectile() {
    if (projectileInterval) { clearInterval(projectileInterval); projectileInterval = null; }
    const vel = document.getElementById('proj-velocity');
    const ang = document.getElementById('proj-angle');
    if (!vel || !ang) return;
    const v = parseInt(vel.value), a = parseInt(ang.value);
    const rad = a * Math.PI / 180, g = 9.81;
    const ball = document.getElementById('projectile-ball');
    const area = document.querySelector('.projectile-area');
    if (!ball || !area) return;
    area.querySelectorAll('.projectile-trail-dot').forEach(el => el.remove());
    const pred = document.getElementById('proj-prediction');
    if (pred) pred.remove();
    ball.style.display = 'block';
    ball.style.left = '60px';
    ball.style.bottom = '40px';
    const vx = v * Math.cos(rad), vy = v * Math.sin(rad);
    const totalTime = (2 * vy) / g;
    const areaW = area.offsetWidth - 80, areaH = area.offsetHeight - 60;
    const posScale = Math.min(areaW / Math.max(vx * totalTime, 1), areaH / Math.max((vy * vy) / (2 * g), 1), 7);
    projTrailDots = [];
    let t = 0;
    projectileInterval = setInterval(() => {
      t += 0.025;
      const x = vx * t, y = vy * t - 0.5 * g * t * t;
      if (y < 0) { clearInterval(projectileInterval); projectileInterval = null; return; }
      const px = 60 + x * posScale, py = 40 + y * posScale;
      ball.style.left = Math.min(px, areaW - 10) + 'px';
      ball.style.bottom = Math.max(py, 0) + 'px';
      if (projTrailDots.length % 2 === 0) {
        const dot = document.createElement('div');
        dot.className = 'projectile-trail-dot';
        dot.style.cssText = `position:absolute;width:4px;height:4px;background:rgba(255,200,50,0.6);border-radius:50%;left:${px}px;bottom:${py}px;z-index:3`;
        area.appendChild(dot);
        projTrailDots.push(dot);
      }
    }, 25);
  }

  function resetProjectile() {
    if (projectileInterval) { clearInterval(projectileInterval); projectileInterval = null; }
    const ball = document.getElementById('projectile-ball');
    const area = document.querySelector('.projectile-area');
    if (ball) ball.style.display = 'none';
    if (area) area.querySelectorAll('.projectile-trail-dot').forEach(d => d.remove());
    projTrailDots = [];
    const pred = document.getElementById('proj-prediction');
    if (pred) pred.remove();
  }

  // ===== 8. COLLISION =====
  function updateCollisionInfo() {
    const m1 = document.getElementById('coll-mass1'), v1 = document.getElementById('coll-vel1');
    const m2 = document.getElementById('coll-mass2'), v2 = document.getElementById('coll-vel2');
    if (!m1 || !v1 || !m2 || !v2) return;
    const mass1 = parseInt(m1.value), vel1 = parseInt(v1.value), mass2 = parseInt(m2.value), vel2 = parseInt(v2.value);
    ['coll-mass1-value', 'coll-vel1-value', 'coll-mass2-value', 'coll-vel2-value'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (id === 'coll-mass1-value') el.textContent = mass1;
      else if (id === 'coll-vel1-value') el.textContent = vel1;
      else if (id === 'coll-mass2-value') el.textContent = mass2;
      else el.textContent = vel2;
    });
    const totalM = mass1 + mass2;
    const v1After = ((mass1 - mass2) * vel1 + 2 * mass2 * vel2) / totalM;
    const v2After = ((mass2 - mass1) * vel2 + 2 * mass1 * vel1) / totalM;
    ['coll-p-before', 'coll-p-after', 'coll-v1-after', 'coll-v2-after'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (id === 'coll-p-before') el.textContent = (mass1 * vel1 + mass2 * vel2) + ' kg·m/s';
      else if (id === 'coll-p-after') el.textContent = (mass1 * v1After + mass2 * v2After).toFixed(2) + ' kg·m/s';
      else if (id === 'coll-v1-after') el.textContent = v1After.toFixed(2) + ' m/s';
      else el.textContent = v2After.toFixed(2) + ' m/s';
    });
  }

  function startCollision() {
    if (collisionInterval) { clearInterval(collisionInterval); collisionInterval = null; }
    if (collisionRunning) return;
    collisionRunning = true; collisionPhase = 'approach';
    const m1 = parseInt(document.getElementById('coll-mass1').value);
    const v1 = parseInt(document.getElementById('coll-vel1').value);
    const m2 = parseInt(document.getElementById('coll-mass2').value);
    const v2 = parseInt(document.getElementById('coll-vel2').value);
    const ball1 = document.getElementById('ball-1');
    const ball2 = document.getElementById('ball-2');
    if (!ball1 || !ball2) return;
    const totalM = m1 + m2;
    const v1After = ((m1 - m2) * v1 + 2 * m2 * v2) / totalM;
    const v2After = ((m2 - m1) * v2 + 2 * m1 * v1) / totalM;
    const surface = document.getElementById('collision-surface');
    const surfaceW = surface ? surface.offsetWidth : 420;
    const padding = 15, ball1W = 36, ball2W = 46;
    let pos1 = padding, pos2 = surfaceW - padding - ball2W;
    const speedScale = 2.5;
    let v1px = v1 * speedScale, v2px = -v2 * speedScale;
    const v1pxA = v1After * speedScale, v2pxA = -v2After * speedScale;

    collisionInterval = setInterval(() => {
      if (collisionPhase === 'approach') {
        pos1 += v1px; pos2 += v2px;
        if (pos1 + ball1W >= pos2) {
          pos1 = pos2 - ball1W;
          collisionPhase = 'separate';
          v1px = v1pxA; v2px = v2pxA;
          ball1.style.transition = 'box-shadow 0.1s';
          ball2.style.transition = 'box-shadow 0.1s';
          ball1.style.boxShadow = '0 0 40px rgba(255,200,50,0.9)';
          ball2.style.boxShadow = '0 0 40px rgba(255,200,50,0.9)';
          setTimeout(() => { ball1.style.transition = ''; ball2.style.transition = ''; }, 200);
          setTimeout(() => { ball1.style.boxShadow = ''; ball2.style.boxShadow = ''; }, 300);
          updateCollisionInfo();
        }
      } else {
        pos1 += v1px; pos2 += v2px;
        if (pos2 > surfaceW || pos1 + ball1W < 0) { 
          clearInterval(collisionInterval); 
          collisionInterval = null; 
          collisionRunning = false; 
          return; 
        }
      }
      ball1.style.left = Math.max(pos1, -ball1W) + 'px';
      ball2.style.left = Math.min(pos2, surfaceW) + 'px';
    }, 20);
  }

  function resetCollision() {
    if (collisionInterval) { clearInterval(collisionInterval); collisionInterval = null; }
    collisionRunning = false;
    const ball1 = document.getElementById('ball-1');
    const ball2 = document.getElementById('ball-2');
    const surface = document.getElementById('collision-surface');
    if (ball1) ball1.style.left = '20px';
    if (ball2 && surface) ball2.style.left = (surface.offsetWidth - 46) + 'px';
    if (ball1) ball1.style.boxShadow = '';
    if (ball2) ball2.style.boxShadow = '';
    if (surface) surface.querySelectorAll('.collision-particle, .collision-flash').forEach(el => el.remove());
    updateCollisionInfo();
  }

  return {
    init,
    setPendulumAmplitude, startPendulum, stopPendulum,
    updateReflection,
    toggleCircuit,
    dropObject, resetObject,
    updatePressure,
    updateNewton, startNewton, stopNewton, resetNewton,
    updateProjectileInfo, fireProjectile, resetProjectile,
    updateCollisionInfo, startCollision, resetCollision
  };
})();

// Make Experiments globally available
if (typeof window !== 'undefined') {
  window.Experiments = Experiments;
}
