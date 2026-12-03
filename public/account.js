(() => {
  'use strict';

  const localServerAddress = 'http://127.0.0.1:4173/';
  const usesServer = /^https?:$/.test(location.protocol);
  let currentUser = null;
  let sessionError = '';
  let loginNotice = '';

  const screens = {
    register: { route: 'dang-ky', title: 'CREATE AN ACCOUNT', action: 'Đăng ký', tabPrefix: 'Register' },
    select: { route: 'dang-nhap', title: 'ĐĂNG NHẬP VÀO TÀI KHOẢN CỦA BẠN', action: 'Đăng nhập', tabPrefix: 'Login' }
  };
  const phoneFormats = new Map([
    ['+84', /^[1-9]\d{8}$/],
    ['+1', /^[2-9]\d{9}$/],
    ['+44', /^[1-9]\d{8,9}$/],
    ['+61', /^[1-9]\d{8}$/]
  ]);
  const roles = new Map([['student', 'Học viên'], ['teacher', 'Giáo viên'], ['admin', 'Quản trị viên']]);
  const socialProviders = {
    wechat: { name: 'WeChat', glyph: '\uf1d7' },
    google: { name: 'Google', glyph: '\uf1a0' },
    facebook: { name: 'Facebook', glyph: '\uf09a' }
  };
  const socialErrorMessages = new Map([
    ['cancelled', 'Bạn đã hủy đăng nhập. Hãy chọn lại phương thức nếu muốn thử lại.'],
    ['expired', 'Phiên xác thực đã hết hạn. Hãy bấm lại nút đăng nhập.'],
    ['unconfigured', 'Phương thức này chưa được cấu hình cho địa chỉ Bandstep hiện tại.'],
    ['service', 'Bandstep chưa thể xác minh tài khoản. Hãy thử lại sau.']
  ]);

  function escapeHtml(value) {
    const characters = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value).replace(/[&<>"']/g, character => characters[character]);
  }

  function returnPath(value) {
    return /^(?:lop-truc-tuyen(?:\/(?:(?:lich-tren-may-)?(?:Listening|Reading|Writing|Speaking)|lich-tren-may))?|(?:lop|phong)\/[1-9]\d*|tao-lop)$/.test(value ?? '')
      ? value : '';
  }

  async function authRequest(path, body) {
    const options = { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(8_000) };
    if (body !== undefined) {
      options.method = 'POST';
      options.headers = { 'Content-Type': 'application/json' };
      options.body = JSON.stringify(body);
    }

    let response;
    let data;
    try {
      response = await fetch(`/api/auth/${path}`, options);
      data = await response.json();
    } catch {
      throw new Error('Chưa kết nối được với Bandstep. Hãy tải lại trang sau ít phút.');
    }
    if (!response.ok) {
      const error = new Error(data?.error || 'Bandstep chưa xử lý được yêu cầu.');
      error.status = response.status;
      error.fieldErrors = data?.fieldErrors;
      throw error;
    }
    return data;
  }

  function updateUser(user) {
    currentUser = user ?? null;
    sessionError = '';
    window.dispatchEvent(new CustomEvent('bandstep:account-change', { detail: { user: currentUser } }));
  }

  const ready = usesServer ? authRequest('session').then(data => {
    updateUser(data.user);
  }).catch(error => {
    sessionError = error.message;
  }) : Promise.resolve();

  function localMode(serverLink) {
    return `<section class="profile-page"><div class="container profile-panel">
      <h1 class="profile-heading">Mở trang tài khoản Bandstep</h1>
      <p class="profile-description">Dùng địa chỉ Bandstep đang chạy trên máy để đăng nhập hoặc tạo tài khoản.</p>
      <div class="profile-actions">
        <a class="profile-button profile-primary" href="${serverLink}" rel="noreferrer">Mở Bandstep</a>
        <a class="profile-button profile-secondary" href="#ho-so-tren-may">Hồ sơ của bản mở tệp</a>
      </div>
    </div></section>`;
  }

  function accountLink(route, destination) {
    return `#${route}${destination ? `/${encodeURIComponent(destination)}` : ''}`;
  }

  function icon(glyph) {
    return `<span class="account-register-icon" aria-hidden="true">${glyph}</span>`;
  }

  function fieldError(inputId, name) {
    return `<p class="account-register-error" id="${inputId}-error" data-field-error="${name}" role="alert" hidden></p>`;
  }

  function passwordField(name, label, placeholder, isNew) {
    const inputId = `account-register-${name}`;
    const description = label.toLocaleLowerCase('vi');
    return `<div class="account-register-field">
      <label class="account-register-label" for="${inputId}">${label}</label>
      <div class="account-register-password">
        <input class="account-register-input" id="${inputId}" name="${name}" type="password" placeholder="${placeholder}"
          autocomplete="${isNew ? 'new-password' : 'current-password'}"${isNew ? ' minlength="8"' : ''} maxlength="128"
          aria-describedby="${inputId}-error" required>
        <button class="account-register-eye" type="button" data-toggle-password="${inputId}" data-password-description="${description}"
          aria-label="Hiện ${description}" aria-controls="${inputId}">${icon('\uf070')}</button>
      </div>
      ${fieldError(inputId, name)}
    </div>`;
  }

  function authSwitch(mode, destination) {
    if (mode === 'select') {
      return `Chưa đăng ký? <a href="${accountLink('dang-ky', destination)}">Đăng ký tại đây.</a>`;
    }
    return `Nếu bạn đã có tài khoản <a href="${accountLink('dang-nhap', destination)}">Vui lòng đăng nhập tại đây</a>`;
  }

  function authForm(mode, destination) {
    const screen = screens[mode];
    const isRegister = mode === 'register';
    const isLogin = mode === 'select';
    const notice = isLogin ? loginNotice : '';
    return `<section class="account-register${isLogin ? ' account-login' : ''}">
      <a class="account-register-brand" href="#trang-chu" aria-label="Về trang chủ Bandstep">
        <img src="./assets/__header/bandstep-logo.png" width="65" height="65" alt="">
      </a>
      <h1 class="account-register-title"${isRegister ? ' lang="en"' : ''}>${screen.title}</h1>
      <div class="account-register-grid">
        <div class="account-register-main">
          <div class="account-register-tabs" role="tablist" aria-label="Chọn cách nhập tài khoản">
            <button class="account-register-tab" id="account-tab-phone" type="button" role="tab" lang="en" data-auth-tab="phone"
              aria-controls="account-panel-phone" aria-selected="false" tabindex="-1">${icon('\uf095')} ${screen.tabPrefix} by phone</button>
            <button class="account-register-tab" id="account-tab-email" type="button" role="tab" lang="en" data-auth-tab="email"
              aria-controls="account-panel-email" aria-selected="true">${icon('\uf0e0')} ${screen.tabPrefix} by email</button>
          </div>
          <form class="account-register-form" method="post" data-account-form novalidate>
            <fieldset class="account-register-fields">
              <input type="hidden" name="method" value="email">
              ${isRegister ? `<div class="account-register-field">
                <label class="account-register-label" for="account-register-name">Họ và tên</label>
                <input class="account-register-input" id="account-register-name" name="name" type="text" autocomplete="name"
                  maxlength="60" placeholder="Nhập họ và tên" aria-describedby="account-register-name-error" required>
                ${fieldError('account-register-name', 'name')}
              </div>` : ''}
              <div class="account-register-field" id="account-panel-phone" role="tabpanel" aria-labelledby="account-tab-phone" data-auth-method="phone" hidden>
                <label class="account-register-label" for="account-register-phone">Số điện thoại</label>
                <div class="account-register-phone">
                  <select class="account-register-country" name="countryCode" aria-label="Mã quốc gia" disabled>
                    <option value="+84">VN +84</option><option value="+1">US/CA +1</option><option value="+44">UK +44</option><option value="+61">AU +61</option>
                  </select>
                  <input class="account-register-input" id="account-register-phone" name="identifier" type="tel" autocomplete="tel"
                    placeholder="Nhập số điện thoại" maxlength="32" aria-describedby="account-register-phone-error" disabled required>
                </div>
                ${fieldError('account-register-phone', 'identifier')}
              </div>
              <div class="account-register-field" id="account-panel-email" role="tabpanel" aria-labelledby="account-tab-email" data-auth-method="email">
                <label class="account-register-label" for="account-register-email">Thư điện tử</label>
                <input class="account-register-input" id="account-register-email" name="identifier" type="${isRegister ? 'email' : 'text'}"
                  autocomplete="${isRegister ? 'email' : 'username'}" autocapitalize="none" spellcheck="false" maxlength="254"
                  placeholder="${isRegister ? 'Please enter your email' : 'Please enter Username/Email'}"
                  aria-describedby="account-register-email-error" required>
                ${fieldError('account-register-email', 'identifier')}
              </div>
              ${passwordField('password', 'Mật khẩu', 'Nhập mật khẩu của bạn', isRegister)}
              ${isRegister ? passwordField('confirmPassword', 'Xác nhận mật khẩu', 'Vui lòng nhập lại mật khẩu', true) : ''}
              ${isRegister ? `<div class="account-register-field">
                <div class="account-register-checkbox">
                  <input type="checkbox" id="account-register-terms" name="acceptTerms" aria-labelledby="account-terms-label account-terms-link"
                    aria-describedby="account-register-terms-error" required>
                  <div><label id="account-terms-label" for="account-register-terms">Tôi đồng ý với</label> <a id="account-terms-link" href="#thong-tin/dieu-khoan" target="_blank" rel="noopener">điều khoản sử dụng</a>.</div>
                </div>
                ${fieldError('account-register-terms', 'acceptTerms')}
              </div>` : `<label class="account-register-checkbox">
                <input type="checkbox" name="remember"> Ghi nhớ đăng nhập
              </label>`}
              <p class="account-register-hint" data-account-notice role="status"${notice ? '' : ' hidden'}>${escapeHtml(notice)}</p>
              <p class="account-register-error" data-account-error role="alert"${sessionError ? '' : ' hidden'}>${escapeHtml(sessionError)}</p>
              <button class="account-register-primary" type="submit">${screen.action}</button>
            </fieldset>
          </form>
          ${isLogin ? `<p class="account-register-switch account-register-recovery-link"><a href="${accountLink('quen-mat-khau', destination)}">Quên mật khẩu?</a></p>` : ''}
          <p class="account-register-switch">${authSwitch(mode, destination)}</p>
        </div>
        <div class="account-register-divider" aria-hidden="true"><span>Hoặc</span></div>
        <aside class="account-register-social" aria-label="Các cách đăng nhập khác" data-account-social-options>
          ${Object.entries(socialProviders).map(([provider, { name, glyph }]) =>
            `<button class="account-register-social-button -${provider}" type="button" data-account-social="${provider}">${icon(glyph)} Đăng nhập bằng ${name}</button>`
          ).join('')}
          <p class="account-register-social-note" role="status" aria-atomic="true" data-account-social-status><span data-account-social-message></span></p>
        </aside>
      </div>
    </section>`;
  }

  function summary(destination) {
    const isTeacher = currentUser?.role === 'teacher';
    return `<section class="profile-page"><div class="container profile-panel">
      <h1 class="profile-heading">Hồ sơ cá nhân</h1>
      ${currentUser ? `<p class="profile-name account-profile-name"><span class="bandstep-default-avatar" aria-hidden="true"></span>${escapeHtml(currentUser.name)}</p>
        <dl class="account-profile-details">
          <dt>Quyền tài khoản</dt><dd>${roles.get(currentUser.role) ?? 'Học viên'}</dd>
          ${currentUser.identifier ? `
            <dt>${currentUser.method === 'phone' ? 'Số điện thoại' : 'Email'}</dt>
            <dd>${escapeHtml(currentUser.identifier)} <span class="account-profile-verification">${currentUser.identifierVerified ? 'Đã xác minh' : 'Chưa xác minh'}</span></dd>
          ` : ''}
          ${profileDate('Ngày tạo', currentUser.createdAt)}
          ${profileDate('Cập nhật', currentUser.updatedAt)}
        </dl>
        <div class="profile-actions">
          ${isTeacher ? '<a class="profile-button profile-primary" href="#tao-lop">Tạo lớp</a>' : ''}
          <a class="profile-button profile-secondary" href="#${destination || 'lop-truc-tuyen'}">${destination ? 'Quay lại lớp đã chọn' : 'Xem lớp trực tuyến'}</a>
          <a class="profile-link" href="#lich-su">Xem lịch sử luyện tập</a>
          <a class="profile-link" href="#cai-dat-tai-khoan">Cài đặt tài khoản</a>
        </div>
        <p class="profile-error" data-account-error role="alert" hidden></p>
        <button class="profile-link" type="button" data-account-logout>Đăng xuất</button>` : `
        <p class="profile-description">Đăng nhập để ghi danh và vào phòng học.</p>
        <div class="profile-actions">
          <a class="profile-button profile-primary" href="#dang-nhap">Đăng nhập</a>
          <a class="profile-button profile-secondary" href="#dang-ky">Đăng ký</a>
          <a class="profile-link" href="#ho-so-tren-may">Hồ sơ bằng biệt danh</a>
        </div>`}
    </div></section>`;
  }

  function profileDate(label, value) {
    if (!value) return '';
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return '';
    return `<dt>${label}</dt><dd>${new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date)}</dd>`;
  }

  function settings() {
    return `<section class="profile-page"><div class="container profile-panel account-settings">
      <h1 class="profile-heading">Cài đặt tài khoản</h1>
      ${currentUser.hasPassword ? `
        <form class="account-settings-form" method="post" data-password-form novalidate>
          <fieldset class="account-register-fields">
            ${passwordField('currentPassword', 'Mật khẩu hiện tại', 'Nhập mật khẩu hiện tại', false)}
            ${passwordField('newPassword', 'Mật khẩu mới', 'Nhập mật khẩu mới', true)}
            ${passwordField('confirmPassword', 'Xác nhận mật khẩu mới', 'Vui lòng nhập lại mật khẩu mới', true)}
            <p class="account-register-error" data-account-error role="alert" hidden></p>
            <p class="account-register-hint" data-account-notice role="status" hidden></p>
            <button class="account-register-primary" type="submit">Đổi mật khẩu</button>
          </fieldset>
        </form>` : `
        <p class="profile-description">Bạn dùng nút đăng nhập của nhà cung cấp để truy cập tài khoản này.</p>`}
      <div class="profile-actions"><a class="profile-link" href="#ho-so">Về hồ sơ cá nhân</a></div>
    </div></section>`;
  }

  function recoveryInfo(destination) {
    return `<section class="account-register account-recovery">
      <a class="account-register-brand" href="#trang-chu" aria-label="Về trang chủ Bandstep">
        <img src="./assets/__header/bandstep-logo.png" width="65" height="65" alt="">
      </a>
      <h1 class="account-register-title">Quên mật khẩu</h1>
      <div class="account-register-notice">
        <p>Khôi phục mật khẩu hiện chưa khả dụng. Bạn có thể đổi mật khẩu trong Cài đặt tài khoản khi đã đăng nhập.</p>
        <a href="${accountLink('dang-nhap', destination)}">Quay lại đăng nhập</a>
      </div>
    </section>`;
  }

  function showMessage(root, selector, message) {
    const element = root.querySelector(selector);
    if (!element) return;
    if (element.textContent !== message) element.textContent = message;
    element.hidden = !message;
  }

  function showError(root, message) {
    showMessage(root, '[data-account-error]', message);
  }

  function updateFieldError(form, error, message) {
    const control = form.querySelector(`[aria-describedby="${error.id}"]`);
    error.textContent = message;
    error.hidden = !message;
    if (message) control.setAttribute('aria-invalid', 'true');
    else control.removeAttribute('aria-invalid');
    return control;
  }

  function showFieldErrors(form, errors = {}) {
    let firstInvalid;
    for (const error of form.querySelectorAll('[data-field-error]')) {
      const methodPanel = error.closest('[data-auth-method]');
      const reason = errors && Object.hasOwn(errors, error.dataset.fieldError) && !methodPanel?.hidden
        ? errors[error.dataset.fieldError] : '';
      const message = typeof reason === 'string' ? reason : '';
      const control = updateFieldError(form, error, message);
      if (message && !firstInvalid) firstInvalid = control;
    }
    firstInvalid?.focus();
    return Boolean(firstInvalid);
  }

  function bindFieldErrors(form) {
    form.addEventListener('input', event => {
      const error = document.getElementById(event.target.getAttribute('aria-describedby'));
      if (error?.hasAttribute('data-field-error') && form.contains(error)) {
        updateFieldError(form, error, '');
      }
      showError(form, '');
    });
  }

  function bindSocialLogin(root, mode, destination) {
    const options = root.querySelector('[data-account-social-options]');
    const message = options.querySelector('[data-account-social-message]');
    let checking = false;

    const pageUrl = new URL(location.href);
    if (pageUrl.searchParams.has('social_error')) {
      const code = pageUrl.searchParams.get('social_error');
      message.textContent = socialErrorMessages.get(code) || socialErrorMessages.get('service');
      pageUrl.searchParams.delete('social_error');
      history.replaceState(history.state, '', pageUrl);
    }

    for (const button of options.querySelectorAll('[data-account-social]')) {
      button.addEventListener('click', async () => {
        if (checking) return;
        const provider = button.dataset.accountSocial;
        const { name } = socialProviders[provider];
        const initialHash = location.hash;
        checking = true;
        message.textContent = `Đang kiểm tra kết nối với ${name}…`;
        try {
          const { providers } = await authRequest('social/providers');
          if (!options.isConnected || options.closest('[hidden]') || location.hash !== initialHash) return;
          if (providers?.[provider] !== true) {
            message.textContent = provider === 'wechat'
              ? 'Chưa cấu hình WeChat. Phương thức này cần ứng dụng WeChat đã được xác minh và tên miền phù hợp.'
              : `Chưa cấu hình ${name} cho địa chỉ Bandstep hiện tại.`;
            return;
          }

          const params = new URLSearchParams({ mode: mode === 'register' ? 'register' : 'login' });
          if (destination) params.set('destination', destination);
          message.textContent = `Đang chuyển tới ${name}…`;
          location.assign(`/api/auth/social/${provider}/start?${params}`);
        } catch (error) {
          message.textContent = error.status === 404
            ? 'Bandstep chưa tải chức năng đăng nhập này. Hãy tải lại trang sau ít phút.'
            : 'Bandstep chưa kiểm tra được phương thức đăng nhập. Hãy tải lại trang và thử lại.';
        } finally {
          checking = false;
        }
      });
    }
  }

  function bindTabs(root, form) {
    const tabs = [...root.querySelectorAll('[data-auth-tab]')];
    const fields = [...form.querySelectorAll('[data-auth-method]')];

    function activate(tab) {
      if (form.getAttribute('aria-busy') === 'true') return;
      const method = tab.dataset.authTab;
      form.elements.method.value = method;
      for (const button of tabs) {
        const selected = button === tab;
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
      }
      for (const field of fields) {
        const hidden = field.dataset.authMethod !== method;
        field.hidden = hidden;
        for (const element of field.querySelectorAll('input, select, button')) element.disabled = hidden;
      }
      showError(form, '');
      showFieldErrors(form);
    }

    for (const tab of tabs) {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', event => {
        const index = {
          ArrowLeft: 1 - tabs.indexOf(tab),
          ArrowRight: 1 - tabs.indexOf(tab),
          Home: 0,
          End: tabs.length - 1
        }[event.key];
        if (index === undefined) return;
        event.preventDefault();
        activate(tabs[index]);
        tabs[index].focus();
      });
    }
  }

  function bindPasswordVisibility(root, form) {
    for (const button of form.querySelectorAll('[data-toggle-password]')) {
      const input = root.querySelector(`#${button.dataset.togglePassword}`);
      button.addEventListener('click', () => {
        const visible = input.type === 'password';
        input.type = visible ? 'text' : 'password';
        button.setAttribute('aria-label', `${visible ? 'Ẩn' : 'Hiện'} ${button.dataset.passwordDescription}`);
        button.querySelector('.account-register-icon').textContent = visible ? '\uf06e' : '\uf070';
      });
    }
  }

  function validEmail(identifier) {
    const [local, domain, ...extra] = identifier.split('@');
    const namePattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}$/i;
    const domainPattern = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
    return !extra.length && identifier.length <= 254 && namePattern.test(local) && domainPattern.test(domain ?? '')
      && !local.startsWith('.') && !local.endsWith('.') && !local.includes('..');
  }

  function validPhone(identifier, countryCode) {
    if (identifier.length > 32 || !/^\+?[0-9\s().-]+$/.test(identifier)) return false;
    const compact = identifier.replace(/[\s().-]/g, '');
    if (compact.startsWith('+')) {
      for (const [prefix, pattern] of phoneFormats) {
        if (compact.startsWith(prefix)) return pattern.test(compact.slice(prefix.length));
      }
      return /^\+[1-9]\d{6,14}$/.test(compact);
    }
    const nationalNumber = countryCode === '+1' ? compact : compact.replace(/^0/, '');
    return phoneFormats.get(countryCode)?.test(nationalNumber) ?? false;
  }

  function validateCredentials(data, mode) {
    const errors = {};
    if (mode === 'register' && (!data.name || data.name.length > 60 || !/\p{L}/u.test(data.name) || /\p{Cc}/u.test(data.name))) {
      errors.name = 'Hãy nhập họ và tên từ 1–60 ký tự.';
    }
    if (mode !== 'settings') {
      if (!data.identifier) {
        errors.identifier = data.method === 'phone' ? 'Hãy nhập số điện thoại.' : 'Hãy nhập địa chỉ email.';
      } else if (data.method === 'phone' && !validPhone(data.identifier, data.countryCode)) {
        errors.identifier = 'Hãy nhập số điện thoại hợp lệ và chọn đúng mã quốc gia.';
      } else if (data.method === 'email' && !validEmail(data.identifier)
        && (mode === 'register' || !/^[a-z0-9._-]{3,32}$/i.test(data.identifier))) {
        errors.identifier = 'Hãy nhập địa chỉ email hợp lệ.';
      }
    }

    if (mode === 'select') {
      if (!data.password) errors.password = 'Hãy nhập mật khẩu.';
    } else {
      const passwordField = mode === 'settings' ? 'newPassword' : 'password';
      const password = data[passwordField];
      if (mode === 'settings' && (!data.currentPassword || data.currentPassword.length < 8 || data.currentPassword.length > 128)) {
        errors.currentPassword = 'Hãy nhập mật khẩu hiện tại.';
      }
      if (!password || password.length < 8 || password.length > 128) errors[passwordField] = 'Mật khẩu cần có 8–128 ký tự.';
      else if (mode === 'settings' && password === data.currentPassword) {
        errors[passwordField] = 'Hãy chọn mật khẩu mới khác mật khẩu hiện tại.';
      }
      if (!data.confirmPassword) errors.confirmPassword = 'Hãy nhập lại mật khẩu.';
      else if (password !== data.confirmPassword) errors.confirmPassword = 'Hai mật khẩu chưa giống nhau.';
      if (mode === 'register' && !data.acceptTerms) errors.acceptTerms = 'Hãy đồng ý với điều khoản sử dụng.';
    }
    return errors;
  }

  function bindAccountSubmit(form, mode, destination) {
    const button = form.querySelector('[type="submit"]');
    const fields = form.querySelector('fieldset');
    const buttonLabel = button.textContent;
    const endpoints = { register: 'register', select: 'login', settings: 'change-password' };

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (button.disabled) return;

      showError(form, '');
      showMessage(form, '[data-account-notice]', '');
      const values = Object.fromEntries(new FormData(form));
      const data = mode === 'settings' ? values : {
        ...values,
        name: values.name?.trim().replace(/\s+/gu, ' ').normalize('NFC'),
        identifier: values.identifier?.trim(),
        ...(mode === 'register' ? { acceptTerms: form.elements.acceptTerms.checked } : { remember: form.elements.remember.checked })
      };
      if (showFieldErrors(form, validateCredentials(data, mode))) return;

      const startingHash = location.hash;
      fields.disabled = true;
      form.setAttribute('aria-busy', 'true');
      button.disabled = true;
      button.textContent = 'Đang xử lý…';
      let result;
      let failure;
      try {
        result = await authRequest(endpoints[mode], data);
      } catch (error) {
        failure = error;
      } finally {
        fields.disabled = false;
        form.removeAttribute('aria-busy');
        button.disabled = false;
        button.textContent = buttonLabel;
      }

      if (mode !== 'register' && result?.user) updateUser(result.user);
      if (!form.isConnected || form.closest('[hidden]') || location.hash !== startingHash) return;

      if (failure) {
        const errors = failure.fieldErrors ?? (mode === 'select' && failure.status === 401 ? { password: failure.message } : {});
        if (!showFieldErrors(form, errors)) showError(form, failure.message);
        return;
      }
      if (mode === 'register') {
        loginNotice = 'Đăng ký thành công. Bạn có thể đăng nhập ngay.';
        location.hash = accountLink('dang-nhap', destination);
      } else if (mode === 'select') {
        loginNotice = '';
        location.hash = 'trang-chu';
      } else {
        for (const toggle of form.querySelectorAll('[data-toggle-password]')) {
          if (document.getElementById(toggle.dataset.togglePassword).type === 'text') toggle.click();
        }
        form.reset();
        showMessage(form, '[data-account-notice]', 'Đã đổi mật khẩu.');
      }
    });
  }

  function bindForm(root, mode, destination) {
    const form = root.querySelector('[data-account-form]');
    bindTabs(root, form);
    bindPasswordVisibility(root, form);
    bindFieldErrors(form);
    bindSocialLogin(root, mode, destination);
    bindAccountSubmit(form, mode, destination);
  }

  let logoutTask;
  async function logout() {
    if (!logoutTask) {
      logoutTask = authRequest('logout', {}).then(() => {
        updateUser(null);
        loginNotice = '';
        location.hash = 'trang-chu';
      }).finally(() => {
        logoutTask = undefined;
      });
    }
    return logoutTask;
  }

  function bindLogout(root) {
    const button = root.querySelector('[data-account-logout]');
    button?.addEventListener('click', async () => {
      button.disabled = true;
      try {
        await logout();
      } catch (error) {
        if (button.isConnected) showError(root, error.message);
      } finally {
        button.disabled = false;
      }
    });
  }

  function render(root, mode, next) {
    const destination = returnPath(next);
    if (!usesServer && screens[mode]) {
      const serverLink = localServerAddress + accountLink(screens[mode].route, destination);
      root.innerHTML = localMode(serverLink);
      if (location.protocol === 'file:') location.replace(serverLink);
      return;
    }

    if (!usesServer && (mode === 'profile' || mode === 'settings')) {
      const route = mode === 'settings' ? 'cai-dat-tai-khoan' : 'ho-so';
      root.innerHTML = localMode(localServerAddress + accountLink(route, destination));
    } else if (mode === 'settings' && currentUser) {
      root.innerHTML = settings();
      const form = root.querySelector('[data-password-form]');
      if (form) {
        bindPasswordVisibility(root, form);
        bindFieldErrors(form);
        bindAccountSubmit(form, mode);
      }
    } else if (mode === 'profile' || mode === 'settings' || currentUser) {
      root.innerHTML = summary(destination);
      bindLogout(root);
    } else if (mode === 'recovery') {
      root.innerHTML = recoveryInfo(destination);
    } else {
      root.innerHTML = authForm(mode, destination);
      bindForm(root, mode, destination);
    }
  }

  function activeId() {
    return currentUser ? `account-${currentUser.id}` : '';
  }

  function getCurrentUser() {
    return currentUser;
  }

  window.accountPages = { ready, render, activeId, getCurrentUser, logout };
})();
