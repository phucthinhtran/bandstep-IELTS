(() => {
  'use strict';

  const originalData = window.studentDashboardData;
  const panels = window.studentDashboardPanels;
  if (!originalData || !panels) return;
  const sections = {
    overview: ['Tổng quan', 'overview'],
    profile: ['Hồ sơ cá nhân', 'profile'],
    goals: ['Mục tiêu IELTS', 'goals'],
    history: ['Lịch sử làm bài', 'history'],
    saved: ['Đề thi đã lưu', 'saved'],
    classes: ['Lớp học của tôi', 'classes'],
    courses: ['Khóa học của tôi', 'courses'],
    settings: ['Cài đặt tài khoản', 'settings']
  };
  const filterOptions = {
    period: ['6', '12'],
    chartSkill: ['band', 'listening', 'reading', 'writing', 'speaking'],
    historySkill: ['all', 'listening', 'reading', 'writing', 'speaking'],
    historySort: ['newest', 'oldest', 'highest'],
    savedSkill: ['all', 'listening', 'reading', 'writing', 'speaking'],
    classesStatus: ['all', 'upcoming', 'completed'],
    coursesStatus: ['all', 'in-progress', 'completed']
  };
  const detailTypes = new Set(['attempts', 'savedTests', 'classes', 'courses']);
  const avatarFormats = new Set(['image/jpeg', 'image/png', 'image/webp']);
  const href = section => section === 'overview' ? '#hoc-vien' : `#hoc-vien/${section}`;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]
  ));
  let state = initialState();
  let dashboard;
  let events;
  let activeDialog;
  let returnFocus;
  let toastTimer;
  let section;

  function initialState(account) {
    const data = structuredClone(originalData);
    const accountName = account?.name?.trim() || '';
    if (accountName) data.profile.name = accountName;
    return {
      data,
      accountId: account?.id ?? null,
      accountName,
      filters: Object.fromEntries(Object.entries(filterOptions).map(([name, values]) => [name, name === 'period' ? '12' : values[0]])),
      avatarUrl: '',
      href
    };
  }

  function profileChip() {
    const { name } = state.data.profile;
    return `${panels.avatar(state)}
      <span><strong>${escape(name)}</strong><small>Học viên</small></span>`;
  }

  function render(root, requestedSection) {
    close();
    const account = window.accountPages?.getCurrentUser();
    if (state.accountId !== (account?.id ?? null) || state.accountName !== (account?.name?.trim() || '')) {
      if (state.avatarUrl) URL.revokeObjectURL(state.avatarUrl);
      state = initialState(account);
    }
    section = Object.hasOwn(sections, requestedSection) ? requestedSection : 'overview';
    const currentTitle = sections[section][0];
    root.innerHTML = `<section class="student-dashboard" aria-label="Dashboard học viên">
      <div class="sd-shell">
        <aside class="sd-sidebar">
          <a class="sd-brand" href="#hoc-vien"><span class="sd-brand-mark">${panels.icon('overview')}</span>
            <span><strong>Bandstep</strong><small>Góc học viên</small></span></a>
          <nav class="sd-nav" aria-label="Điều hướng học viên">
            ${Object.entries(sections).map(([key, [label, icon]]) =>
              `<a class="sd-nav-link" href="${href(key)}"${key === section ? ' aria-current="page"' : ''}>
                ${panels.icon(icon)}<span>${label}</span></a>`).join('')}
          </nav>
          <div class="sd-sidebar-footer">
            <a class="sd-profile-chip" href="${href('profile')}">${profileChip()}</a>
            <button class="sd-nav-link sd-signout" type="button" data-dash-action="logout">${panels.icon('logout')}<span>Đăng xuất mẫu</span></button>
          </div>
        </aside>
        <div class="sd-main">
          <header class="sd-page-header">
            <div class="sd-page-copy">
              <nav class="sd-breadcrumbs" aria-label="Đường dẫn">
                <a href="#trang-chu">Trang chủ</a><span aria-hidden="true">›</span><span aria-current="page">${currentTitle}</span>
              </nav>
              <span class="sd-demo-tag">Dữ liệu minh họa</span>
            </div>
            <div class="sd-page-actions"><a class="sd-button sd-button-secondary sd-library-link" href="#thu-vien">${panels.icon('courses')} Thư viện đề</a></div>
          </header>
          <div class="sd-content"></div>
        </div>
      </div>
      <dialog class="sd-dialog" aria-labelledby="sd-modal-title"><div class="sd-dialog-content"></div></dialog>
      <div class="sd-toast" role="status" aria-live="polite"></div>
    </section>`;
    dashboard = root.querySelector('.student-dashboard');
    events = new AbortController();
    dashboard.addEventListener('click', handleClick, { signal: events.signal });
    dashboard.addEventListener('input', resetFieldFeedback, { signal: events.signal });
    dashboard.addEventListener('change', handleChange, { signal: events.signal });
    dashboard.addEventListener('submit', handleSubmit, { signal: events.signal });
    dashboard.querySelector('dialog').addEventListener('close', handleDialogClose, { signal: events.signal });
    paint();
    const navigation = dashboard.querySelector('.sd-nav');
    if (navigation.scrollWidth > navigation.clientWidth) {
      const active = navigation.querySelector('[aria-current="page"]').getBoundingClientRect();
      navigation.scrollLeft = active.left - navigation.getBoundingClientRect().left;
    }
  }

  function paint(filterName, chartSkill) {
    dashboard.querySelector('.sd-content').innerHTML = panels.render(section, state);
    if (filterName) dashboard.querySelector(`[data-dash-filter][name="${filterName}"]`)?.focus();
    if (chartSkill) dashboard.querySelector(`[data-dash-action="chart-skill"][data-dash-id="${chartSkill}"]`)?.focus();
  }

  function close() {
    if (!dashboard) return;
    events.abort();
    const dialog = dashboard.querySelector('dialog');
    if (dialog.open) dialog.close();
    clearTimeout(toastTimer);
    dashboard = null;
    activeDialog = null;
    returnFocus = null;
  }

  function showDialog(kind, trigger, options = {}) {
    const dialog = dashboard.querySelector('dialog');
    dialog.querySelector('.sd-dialog-content').innerHTML = panels.dialog(kind, state, options);
    if (!dialog.querySelector('#sd-modal-title')) {
      const title = dialog.querySelector('h2');
      if (title) title.id = 'sd-modal-title';
    }
    if (!dialog.open) {
      returnFocus = trigger;
      dialog.showModal();
    }
    activeDialog = { kind, ...options };
    (dialog.querySelector('[autofocus]') ?? dialog.querySelector('input, select, button'))?.focus();
  }

  function handleDialogClose(event) {
    if (event.target.open) return;
    event.target.querySelector('.sd-dialog-content').replaceChildren();
    activeDialog = null;
    if (returnFocus?.isConnected) returnFocus.focus();
    else dashboard.querySelector('[aria-current="page"].sd-nav-link')?.focus();
    returnFocus = null;
  }

  function dismissDialog() {
    dashboard.querySelector('dialog').close();
  }

  function toast(message) {
    const notice = dashboard.querySelector('.sd-toast');
    clearTimeout(toastTimer);
    notice.textContent = message;
    notice.classList.add('is-visible');
    toastTimer = setTimeout(() => {
      notice.classList.remove('is-visible');
      notice.textContent = '';
    }, 3200);
  }

  function handleClick(event) {
    if (event.target.closest('[data-dash-close]') || event.target === dashboard.querySelector('dialog')) {
      dismissDialog();
      return;
    }
    const button = event.target.closest('[data-dash-action]');
    if (!button) return;
    const { dashAction: action, dashId: id, dashType: type } = button.dataset;
    if (['edit-profile', 'edit-goal', 'change-password', 'logout', 'unsave'].includes(action)) {
      showDialog(action, button, { id, type });
    } else if (action === 'detail' && detailTypes.has(type) && state.data[type].some(item => item.id === id)) {
      showDialog('detail', button, { id, type });
    } else if (action === 'chart-skill' && filterOptions.chartSkill.includes(id)) {
      state.filters.chartSkill = id;
      paint(null, id);
    } else if (action === 'toggle-password') {
      togglePassword(button);
    } else if (action === 'confirm-unsave' && activeDialog?.kind === 'unsave') {
      state.data.savedTests = state.data.savedTests.filter(item => item.id !== activeDialog.id);
      dismissDialog();
      paint();
      toast('Đã bỏ lưu đề thi mẫu.');
    } else if (action === 'next-lesson') {
      completeLesson(id, button);
    } else if (action === 'confirm-logout' && activeDialog?.kind === 'logout') {
      if (state.avatarUrl) URL.revokeObjectURL(state.avatarUrl);
      state = initialState(window.accountPages?.getCurrentUser());
      dismissDialog();
      location.hash = 'trang-chu';
    }
  }

  function togglePassword(button) {
    const input = document.getElementById(button.getAttribute('aria-controls'));
    if (!input || !dashboard.contains(input)) return;
    const reveal = input.type === 'password';
    input.type = reveal ? 'text' : 'password';
    button.setAttribute('aria-label', button.getAttribute('aria-label').replace(/^(Hiện|Ẩn)/, reveal ? 'Ẩn' : 'Hiện'));
    button.setAttribute('aria-pressed', String(reveal));
  }

  function completeLesson(id, button) {
    const course = state.data.courses.find(item => item.id === id);
    if (!course || course.completedLessons >= course.lessons) return;
    course.completedLessons += 1;
    course.progress = Math.round(100 * course.completedLessons / course.lessons);
    if (course.progress === 100) course.status = 'completed';
    paint();
    showDialog('detail', button, { id, type: 'courses' });
    toast('Đã cập nhật tiến độ khóa học mẫu.');
  }

  function handleChange(event) {
    const control = event.target.closest('[data-dash-filter]');
    if (!control || !Object.hasOwn(filterOptions, control.name) || !filterOptions[control.name].includes(control.value)) return;
    state.filters[control.name] = control.value;
    paint(control.name);
  }

  function resetFieldFeedback(event) {
    const control = event.target;
    if (!control.form?.matches('[data-dash-form]')) return;
    control.setCustomValidity?.('');
    if (control.name === 'newPassword') control.form.elements.namedItem('confirmPassword')?.setCustomValidity('');
  }

  function updateProfile(form, data) {
    const name = state.accountName || String(data.get('name') ?? '').trim();
    const nameField = form.elements.namedItem('name');
    nameField.setCustomValidity(name ? '' : 'Hãy nhập họ và tên.');
    if (!nameField.reportValidity()) return false;
    const file = data.get('avatar');
    if (file?.size) {
      const avatar = form.elements.namedItem('avatar');
      avatar.setCustomValidity(avatarFormats.has(file.type) && file.size <= 3 * 1024 * 1024
        ? '' : 'Hãy chọn ảnh JPG, PNG hoặc WebP tối đa 3 MB.');
      if (!avatar.reportValidity()) return false;
      if (state.avatarUrl) URL.revokeObjectURL(state.avatarUrl);
      state.avatarUrl = URL.createObjectURL(file);
    }
    const fields = Object.fromEntries(['email', 'phone', 'city', 'bio'].map(key => [key, String(data.get(key) ?? '').trim()]));
    Object.assign(state.data.profile, fields, { name });
    dashboard.querySelector('.sd-profile-chip').innerHTML = profileChip();
    return true;
  }

  function checkDemoPassword(form, data) {
    const newPassword = data.get('newPassword');
    const confirmation = form.elements.namedItem('confirmPassword');
    confirmation.setCustomValidity(newPassword === data.get('confirmPassword') ? '' : 'Hai mật khẩu thử chưa trùng nhau.');
    if (!confirmation.reportValidity()) return false;
    form.reset();
    return true;
  }

  function handleSubmit(event) {
    const form = event.target.closest('[data-dash-form]');
    if (!form) return;
    event.preventDefault();
    const data = new FormData(form);
    let message;
    switch (form.dataset.dashForm) {
      case 'profile':
        if (!updateProfile(form, data)) return;
        message = 'Đã cập nhật hồ sơ mẫu.';
        break;
      case 'goal':
        state.data.goal = { band: Number(data.get('band')), deadline: data.get('deadline'), testType: data.get('testType') };
        message = 'Đã cập nhật mục tiêu IELTS.';
        break;
      case 'settings':
        for (const name of Object.keys(state.data.settings)) state.data.settings[name] = data.has(name);
        message = 'Đã lưu tùy chọn mẫu.';
        break;
      case 'password':
        if (!checkDemoPassword(form, data)) return;
        message = 'Đã hoàn thành thao tác đổi mật khẩu mẫu.';
        break;
      default:
        return;
    }
    if (activeDialog) dismissDialog();
    paint();
    toast(message);
  }

  window.studentDashboard = { render, close };
})();
