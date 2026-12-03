(() => {
  'use strict';

  const profilePrefix = 'viet-ielts-practice:profiles:v1:';
  const activeKey = 'viet-ielts-practice:active-profile:v1';
  const maximumNameLength = 24;
  const profiles = new Map();
  let storageAvailable = true;
  let selectedId = '';

  function normalizeName(value) {
    return value.trim().replace(/\s+/gu, ' ').normalize('NFC');
  }

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function loadStoredProfiles() {
    try {
      const storage = window.localStorage;
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (!key?.startsWith(profilePrefix)) continue;
        const id = key.slice(profilePrefix.length);
        const name = storage.getItem(key);
        if (/^profile-[a-z0-9-]+$/.test(id) && name && name.length <= maximumNameLength && normalizeName(name) === name) {
          profiles.set(id, name);
        }
      }
      return storage.getItem(activeKey) ?? '';
    } catch {
      storageAvailable = false;
      return '';
    }
  }

  function save(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      storageAvailable = false;
    }
  }

  function activeId() {
    if (profiles.has(selectedId)) return selectedId;
    return '';
  }

  function selectProfile(root, id) {
    selectedId = id;
    save(activeKey, id);
    if (window.location.hash !== '#ho-so-tren-may') {
      window.location.hash = '#ho-so-tren-may';
      return;
    }
    render(root, 'profile');
    root.querySelector('.profile-heading').focus({ preventScroll: true });
  }

  function registerForm() {
    return `
      <form class="profile-form" novalidate>
        <label class="profile-label" for="profile-nickname">Tên hồ sơ</label>
        <input class="profile-input" id="profile-nickname" name="nickname" type="text" autocomplete="off"
          maxlength="${maximumNameLength}" required aria-describedby="profile-label-help profile-error">
        <p class="profile-hint" id="profile-label-help">Dùng một biệt danh dễ nhớ, tối đa ${maximumNameLength} ký tự.</p>
        <p class="profile-error" id="profile-error" role="alert" hidden></p>
        <button class="profile-button profile-primary" type="submit">Tạo hồ sơ</button>
      </form>
      <a class="profile-link" href="#chon-ho-so">Chọn hồ sơ đã có</a>`;
  }

  function selectOptions() {
    const options = [...profiles].map(([id, name]) => `
      <li><button class="profile-option" type="button" data-profile-select="${id}">
        <span>${escapeHtml(name)}</span>${id === activeId() ? ' <span class="profile-current">Đang dùng</span>' : ''}
      </button></li>`).join('');
    return `${options ? `<ul class="profile-list">${options}</ul>` : '<p class="profile-empty">Trình duyệt này chưa có hồ sơ luyện tập.</p>'}
      <div class="profile-actions">
        <a class="profile-button profile-primary" href="#dang-ky-ho-so">Tạo hồ sơ mới</a>
        <button class="profile-button profile-secondary" type="button" data-profile-guest>Học với tư cách khách</button>
      </div>`;
  }

  function profileSummary() {
    const name = profiles.get(activeId());
    if (!name) {
      return `<p class="profile-name">Bạn đang học với tư cách khách</p>
        <div class="profile-actions">
          <a class="profile-button profile-primary" href="#dang-ky-ho-so">Tạo hồ sơ</a>
          <a class="profile-button profile-secondary" href="#chon-ho-so">Chọn hồ sơ</a>
          <a class="profile-link" href="#lich-su">Xem lịch sử khách</a>
        </div>`;
    }
    return `<p class="profile-name">${escapeHtml(name)}</p>
      <div class="profile-actions">
        <a class="profile-button profile-primary" href="#thu-vien">Vào thư viện</a>
        <a class="profile-button profile-secondary" href="#lich-su">Xem lịch sử luyện tập</a>
      </div>
      <div class="profile-actions">
        <a class="profile-link" href="#chon-ho-so">Đổi hồ sơ</a>
        <button class="profile-link" type="button" data-profile-guest>Chuyển sang khách</button>
      </div>`;
  }

  function bindRegistration(root, section) {
    const form = section.querySelector('.profile-form');
    const input = form.elements.namedItem('nickname');
    const error = form.querySelector('.profile-error');

    function clearError() {
      input.removeAttribute('aria-invalid');
      error.hidden = true;
      error.textContent = '';
    }

    function showError(message) {
      input.setAttribute('aria-invalid', 'true');
      error.hidden = false;
      error.textContent = message;
      input.focus();
    }

    input.addEventListener('input', clearError);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const name = normalizeName(input.value);
      if (!name || name.length > maximumNameLength) {
        showError(`Bạn hãy nhập tên hồ sơ từ 1 đến ${maximumNameLength} ký tự.`);
        return;
      }

      loadStoredProfiles();
      const nameKey = name.toLocaleLowerCase('vi');
      if ([...profiles.values()].some(existing => existing.toLocaleLowerCase('vi') === nameKey)) {
        showError('Tên này đã có trên trình duyệt. Hãy chọn tên khác hoặc mở hồ sơ đã có.');
        return;
      }

      const suffix = window.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
      const id = `profile-${suffix}`;
      profiles.set(id, name);
      save(profilePrefix + id, name);
      selectProfile(root, id);
    });
  }

  function render(root, mode) {
    loadStoredProfiles();
    const heading = {
      register: 'Tạo hồ sơ luyện tập',
      select: 'Chọn hồ sơ luyện tập',
      profile: 'Hồ sơ luyện tập'
    }[mode];
    const content = {
      register: registerForm,
      select: selectOptions,
      profile: profileSummary
    }[mode];

    root.innerHTML = `
      <section class="profile-page" aria-labelledby="profile-heading">
        <div class="profile-panel container">
          <h1 class="profile-heading" id="profile-heading" tabindex="-1">${heading}</h1>
          <p class="profile-description">${storageAvailable
            ? 'Hồ sơ và lịch sử luyện tập lưu trên trình duyệt này.'
            : 'Trình duyệt chưa lưu được hồ sơ. Hồ sơ mới sẽ chỉ dùng được đến khi tải lại trang.'}</p>
          ${content()}
        </div>
      </section>`;

    const section = root.querySelector('.profile-page');
    if (mode === 'register') bindRegistration(root, section);
    section.addEventListener('click', event => {
      const option = event.target.closest('[data-profile-select]');
      if (option && profiles.has(option.dataset.profileSelect)) {
        selectProfile(root, option.dataset.profileSelect);
      } else if (event.target.closest('[data-profile-guest]')) {
        selectProfile(root, '');
      }
    });
  }

  selectedId = loadStoredProfiles();
  window.personalProfiles = { render, activeId };
})();
