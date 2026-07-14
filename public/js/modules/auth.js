/**
 * Auth Module V2 - Premium
 * Handles login, register, user state, profile management, password toggle
 */
const Auth = (() => {
  let currentUser = null;

  function init() {
    const token = API.getToken();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        currentUser = {
          id: payload.id,
          username: payload.username,
          fullname: payload.fullname,
        };
        updateUI();
      } catch {
        API.setToken(null);
      }
    }
  }

  function updateUI() {
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    const dashboardLink = document.getElementById('dashboardLink');
    const userAvatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    const dropdownName = document.getElementById('dropdownName');
    const dropdownUsername = document.getElementById('dropdownUsername');

    if (currentUser) {
      if (authButtons) authButtons.style.display = 'none';
      if (userMenu) userMenu.style.display = 'flex';
      if (dashboardLink) dashboardLink.style.display = 'flex';
      if (userAvatar) userAvatar.textContent = (currentUser.fullname || currentUser.username || 'U')[0].toUpperCase();
      if (userName) userName.textContent = currentUser.fullname || currentUser.username;
      if (dropdownName) dropdownName.textContent = currentUser.fullname || currentUser.username;
      if (dropdownUsername) dropdownUsername.textContent = `@${currentUser.username}`;
    } else {
      if (authButtons) authButtons.style.display = 'flex';
      if (userMenu) userMenu.style.display = 'none';
      if (dashboardLink) dashboardLink.style.display = 'none';
    }
  }

  function isLoggedIn() {
    return currentUser !== null;
  }

  function getUser() {
    return currentUser;
  }

  async function login(username, password) {
    const result = await API.login(username, password);
    API.setToken(result.token);
    currentUser = result.user;
    updateUI();
    App.showToast('Đăng nhập thành công! 🎉', 'success');
    App.navigate('/');
    return result;
  }

  async function register(data) {
    const result = await API.register(data);
    API.setToken(result.token);
    currentUser = result.user;
    updateUI();
    App.showToast('Đăng ký thành công! 🎉', 'success');
    App.navigate('/');
    return result;
  }

  function logout() {
    API.setToken(null);
    currentUser = null;
    updateUI();
    App.showToast('Đã đăng xuất', 'info');
    App.navigate('/');
    closeMenu();
  }

  function closeMenu() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) dropdown.classList.remove('show');
  }

  function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    btn.textContent = isPassword ? '🙈' : '👁️';
  }

  function renderLoginPage() {
    const content = document.getElementById('appContent');
    if (!content) return;

    content.innerHTML = `
      <div class="auth-page">
        <div class="auth-card glass-2">
          <div class="auth-header">
            <div class="auth-icon">🔐</div>
            <h2>Đăng nhập</h2>
            <p>Chào mừng bạn quay trở lại!</p>
          </div>
          <form id="loginForm" class="auth-form" onsubmit="return false;" novalidate>
            <div class="form-group">
              <label for="loginUsername">Tên đăng nhập</label>
              <div class="input-wrapper">
                <input type="text" id="loginUsername" class="form-input" placeholder="Nhập tên đăng nhập" required autocomplete="username" />
              </div>
            </div>
            <div class="form-group">
              <label for="loginPassword">Mật khẩu</label>
              <div class="input-wrapper">
                <input type="password" id="loginPassword" class="form-input" placeholder="Nhập mật khẩu" required autocomplete="current-password" />
                <button type="button" class="form-toggle-password" onclick="Auth.togglePassword('loginPassword', this)" tabindex="-1">👁️</button>
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-full" id="loginBtn">
              <span class="btn-text">Đăng nhập</span>
              <span class="btn-loading" style="display:none">
                <span class="spinner-sm"></span>
              </span>
            </button>
          </form>
          <div class="auth-error" id="loginError" style="display:none"></div>
          <div class="auth-footer">
            Chưa có tài khoản? <a href="#" onclick="App.navigate('/register')">Đăng ký ngay</a>
          </div>
        </div>
      </div>
    `;

    const form = document.getElementById('loginForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('loginBtn');
      const btnText = btn.querySelector('.btn-text');
      const btnLoading = btn.querySelector('.btn-loading');
      const errorEl = document.getElementById('loginError');
      const username = document.getElementById('loginUsername').value.trim();
      const password = document.getElementById('loginPassword').value;

      // Client-side validation
      if (!username) {
        errorEl.textContent = 'Vui lòng nhập tên đăng nhập';
        errorEl.style.display = 'block';
        document.getElementById('loginUsername').focus();
        return;
      }
      if (!password) {
        errorEl.textContent = 'Vui lòng nhập mật khẩu';
        errorEl.style.display = 'block';
        document.getElementById('loginPassword').focus();
        return;
      }

      btn.disabled = true;
      btnText.style.display = 'none';
      btnLoading.style.display = 'inline';
      errorEl.style.display = 'none';

      try {
        await login(username, password);
      } catch (err) {
        errorEl.textContent = err.message || 'Đăng nhập thất bại. Vui lòng thử lại.';
        errorEl.style.display = 'block';
        btn.disabled = false;
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
      }
    });

    // Enter key support
    document.getElementById('loginPassword').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') form.dispatchEvent(new Event('submit'));
    });
  }

  function renderRegisterPage() {
    const content = document.getElementById('appContent');
    if (!content) return;

    content.innerHTML = `
      <div class="auth-page">
        <div class="auth-card glass-2">
          <div class="auth-header">
            <div class="auth-icon">📝</div>
            <h2>Đăng ký</h2>
            <p>Tạo tài khoản mới để bắt đầu học tập!</p>
          </div>
          <form id="registerForm" class="auth-form" onsubmit="return false;" novalidate>
            <div class="form-group">
              <label for="regUsername">Tên đăng nhập *</label>
              <div class="input-wrapper">
                <input type="text" id="regUsername" class="form-input" placeholder="Chọn tên đăng nhập" required autocomplete="username" minlength="3" />
              </div>
              <small class="form-hint">Tối thiểu 3 ký tự, chỉ gồm chữ và số</small>
            </div>
            <div class="form-group">
              <label for="regFullname">Họ và tên</label>
              <div class="input-wrapper">
                <input type="text" id="regFullname" class="form-input" placeholder="Nhập họ và tên của bạn" />
              </div>
            </div>
            <div class="form-group">
              <label for="regEmail">Email</label>
              <div class="input-wrapper">
                <input type="email" id="regEmail" class="form-input" placeholder="Nhập email (không bắt buộc)" />
              </div>
            </div>
            <div class="form-group">
              <label for="regPassword">Mật khẩu *</label>
              <div class="input-wrapper">
                <input type="password" id="regPassword" class="form-input" placeholder="Tối thiểu 4 ký tự" required minlength="4" autocomplete="new-password" />
                <button type="button" class="form-toggle-password" onclick="Auth.togglePassword('regPassword', this)" tabindex="-1">👁️</button>
              </div>
              <small class="form-hint">Tối thiểu 4 ký tự</small>
            </div>
            <div class="form-group">
              <label for="regConfirm">Xác nhận mật khẩu</label>
              <div class="input-wrapper">
                <input type="password" id="regConfirm" class="form-input" placeholder="Nhập lại mật khẩu" required autocomplete="new-password" />
                <button type="button" class="form-toggle-password" onclick="Auth.togglePassword('regConfirm', this)" tabindex="-1">👁️</button>
              </div>
              <small class="form-hint" id="confirmHint"></small>
            </div>
            <button type="submit" class="btn btn-primary btn-full" id="registerBtn">
              <span class="btn-text">Đăng ký</span>
              <span class="btn-loading" style="display:none">
                <span class="spinner-sm"></span>
              </span>
            </button>
          </form>
          <div class="auth-error" id="registerError" style="display:none"></div>
          <div class="auth-footer">
            Đã có tài khoản? <a href="#" onclick="App.navigate('/login')">Đăng nhập</a>
          </div>
        </div>
      </div>
    `;

    // Real-time password match check
    const regPassword = document.getElementById('regPassword');
    const regConfirm = document.getElementById('regConfirm');
    const confirmHint = document.getElementById('confirmHint');

    function checkPasswordMatch() {
      if (!regConfirm.value) {
        confirmHint.textContent = '';
        return;
      }
      if (regPassword.value === regConfirm.value) {
        confirmHint.textContent = '✅ Mật khẩu khớp';
        confirmHint.style.color = 'var(--success)';
      } else {
        confirmHint.textContent = '❌ Mật khẩu không khớp';
        confirmHint.style.color = 'var(--danger)';
      }
    }

    regPassword.addEventListener('input', checkPasswordMatch);
    regConfirm.addEventListener('input', checkPasswordMatch);

    const form = document.getElementById('registerForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('registerBtn');
      const btnText = btn.querySelector('.btn-text');
      const btnLoading = btn.querySelector('.btn-loading');
      const errorEl = document.getElementById('registerError');

      const username = document.getElementById('regUsername').value.trim();
      const fullname = document.getElementById('regFullname').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const password = regPassword.value;
      const confirm = regConfirm.value;

      // Validation
      if (!username || username.length < 3) {
        errorEl.textContent = 'Tên đăng nhập phải có ít nhất 3 ký tự';
        errorEl.style.display = 'block';
        return;
      }
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        errorEl.textContent = 'Tên đăng nhập chỉ gồm chữ, số và dấu gạch dưới';
        errorEl.style.display = 'block';
        return;
      }
      if (password.length < 4) {
        errorEl.textContent = 'Mật khẩu phải có ít nhất 4 ký tự';
        errorEl.style.display = 'block';
        return;
      }
      if (password !== confirm) {
        errorEl.textContent = 'Mật khẩu xác nhận không khớp';
        errorEl.style.display = 'block';
        return;
      }

      btn.disabled = true;
      btnText.style.display = 'none';
      btnLoading.style.display = 'inline';
      errorEl.style.display = 'none';

      try {
        await register({
          username,
          fullname: fullname || username,
          email: email || undefined,
          password,
        });
      } catch (err) {
        errorEl.textContent = err.message || 'Đăng ký thất bại. Vui lòng thử lại.';
        errorEl.style.display = 'block';
        btn.disabled = false;
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
      }
    });
  }

  return {
    init,
    isLoggedIn,
    getUser,
    login,
    register,
    logout,
    closeMenu,
    togglePassword,
    renderLoginPage,
    renderRegisterPage,
    updateUI,
  };
})();
