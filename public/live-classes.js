(() => {
  'use strict';

  const skills = ['Listening', 'Reading', 'Writing', 'Speaking'];
  const statusInfo = {
    scheduled: { label: 'Sắp diễn ra', order: 1 },
    live: { label: 'Đang diễn ra', order: 0 },
    ended: { label: 'Đã kết thúc', order: 2 }
  };
  const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' });
  const timeFormat = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const vietnamDate = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' });
  const vietnamTime = new Intl.DateTimeFormat('vi-VN', { timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' });
  const localListRoute = 'lich-tren-may';
  const localListLink = `#lop-truc-tuyen/${localListRoute}`;
  const sampleRegistrations = new Set();
  let activeVisit = null;

  function escapeHtml(value) {
    const characters = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value ?? '').replace(/[&<>"']/g, character => characters[character]);
  }

  function formatDate(value, formatter = dateFormat) {
    const date = new Date(value);
    return !value || Number.isNaN(date.getTime()) ? '' : formatter.format(date);
  }

  function classLink(id) {
    return `#lop/${encodeURIComponent(id)}`;
  }

  function roomLink(id) {
    return `#phong/${encodeURIComponent(id)}`;
  }

  function signInLink(path) {
    return `#dang-nhap/${encodeURIComponent(path)}`;
  }

  function classApi(id, suffix = '') {
    return `/api/classes/${encodeURIComponent(id)}${suffix}`;
  }

  async function request(visit, path, body) {
    const options = { credentials: 'same-origin', signal: visit.controller.signal, headers: { Accept: 'application/json' } };
    if (body !== undefined) {
      options.method = 'POST';
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
    const response = await fetch(path, options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = typeof data.error === 'string' ? data.error : data.message;
      const error = new Error(typeof message === 'string' ? message : 'Tạm thời không tải được dữ liệu lớp học.');
      error.status = response.status;
      throw error;
    }
    return data;
  }

  function renderPage(visit, content, back = '') {
    if (activeVisit !== visit) return;
    visit.root.innerHTML = `<section class="live-page${visit.demo ? ' live-demo' : ''}"><div class="container live-container">
      ${back ? `<a class="live-back" href="${back}">Về danh sách lớp</a>` : ''}
      ${content}
    </div></section>`;
  }

  function renderMessage(visit, title, message, href, label) {
    renderPage(visit, `<div class="live-empty">
      <h1>${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p>
      ${href ? `<a class="live-button live-primary" href="${href}">${escapeHtml(label)}</a>` : ''}
    </div>`);
  }

  function statusBadge(status) {
    const info = statusInfo[status];
    return info ? `<span class="live-status live-status--${status}">${info.label}</span>` : '';
  }

  function sampleStatus(lesson) {
    const now = Date.now();
    const start = Date.parse(lesson.startsAt);
    if (now < start) return 'scheduled';
    return now < start + lesson.durationMinutes * 60_000 ? 'live' : 'ended';
  }

  function sampleLessonActions(lesson, inDetail = false) {
    const action = (name, label, style = 'primary') =>
      `<button class="live-button live-${style}" type="button" data-live-demo-action="${name}">${label}</button>`;
    if (lesson.status === 'ended') {
      return `${inDetail ? '' : `<a class="live-link" href="${classLink(lesson.id)}">Chi tiết</a>`}
        ${action('replay', 'Xem lại', 'secondary')}`;
    }
    if (!sampleRegistrations.has(lesson.id)) return action('register', 'Đăng ký mô phỏng');
    const cancel = action('cancel', 'Hủy đăng ký', 'secondary');
    return lesson.status === 'live'
      ? `${action('room', 'Vào phòng mô phỏng')}${inDetail ? cancel : ''}`
      : `<span class="live-demo-registered">Đã đăng ký mô phỏng</span>${cancel}`;
  }

  function sampleActionsPanel(lesson, inDetail = false) {
    return `<div class="live-actions live-demo-actions" data-live-demo-lesson="${escapeHtml(lesson.id)}"${inDetail ? ' data-live-demo-detail' : ''}>
      ${sampleLessonActions(lesson, inDetail)}
    </div>`;
  }

  function sampleInstructor(instructor) {
    return `<div class="live-demo-instructor">
      <span class="live-demo-portrait" data-portrait="${escapeHtml(instructor.portrait)}" aria-hidden="true"></span>
      <div><strong>${escapeHtml(instructor.name)}</strong><span>${escapeHtml(instructor.speciality)}</span></div>
    </div>`;
  }

  function sampleTime(lesson) {
    const end = Date.parse(lesson.startsAt) + lesson.durationMinutes * 60_000;
    return `${formatDate(lesson.startsAt, vietnamTime)} – ${formatDate(end, vietnamTime)}`;
  }

  function sampleCard(lesson, featured) {
    const date = formatDate(lesson.startsAt, vietnamDate);
    const [day, month] = date.split('/');
    return `<article class="live-card live-demo-card${featured ? ' live-demo-card--featured' : ''}" data-skill="${escapeHtml(lesson.skill)}">
      ${featured ? '' : `<time class="live-demo-calendar" datetime="${lesson.startsAt}">
        <strong>${day}</strong><span>Tháng ${Number(month)}</span><small>${formatDate(lesson.startsAt, vietnamTime)}</small>
      </time>`}
      <div class="live-demo-card-content">
        <div class="live-card-top"><span class="live-demo-skill">${escapeHtml(lesson.skill)}</span>${statusBadge(lesson.status)}</div>
        <h3><a href="${classLink(lesson.id)}">${escapeHtml(lesson.title)}</a></h3>
        ${sampleInstructor(lesson.instructor)}
        ${featured ? '' : `<p class="live-card-description">${escapeHtml(lesson.description)}</p>`}
        <p class="live-demo-time"><time datetime="${lesson.startsAt}">${date} · ${sampleTime(lesson)}</time>
          <span>${lesson.durationMinutes} phút</span><span>${escapeHtml(lesson.language)}</span></p>
      </div>
      ${sampleActionsPanel(lesson)}
    </article>`;
  }

  function sampleGroup(title, id, lessons, limit, featured = false) {
    if (!lessons.length) return '';
    const extra = lessons.slice(limit);
    return `<section class="live-demo-group" aria-labelledby="${id}">
      <h2 id="${id}">${title}</h2>
      <div class="${featured ? 'live-class-grid' : 'live-demo-list'}">${lessons.slice(0, limit).map(lesson => sampleCard(lesson, featured)).join('')}</div>
      ${extra.length ? `<div id="${id}-all" class="live-demo-list live-demo-extra" hidden>${extra.map(lesson => sampleCard(lesson, false)).join('')}</div>
        <button class="live-button live-secondary live-demo-more" type="button" data-live-demo-expand aria-controls="${id}-all" aria-expanded="false">Xem toàn bộ</button>` : ''}
    </section>`;
  }

  function showSampleList(visit, id) {
    const selected = skills.find(skill => skill.toLowerCase() === id?.toLowerCase());
    const visible = (window.bandstepLiveLessonSamples ?? [])
      .filter(lesson => !selected || lesson.skill === selected)
      .map(lesson => ({ ...lesson, status: sampleStatus(lesson) }))
      .sort((first, second) => statusInfo[first.status].order - statusInfo[second.status].order
        || first.startsAt.localeCompare(second.startsAt));
    const featured = visible.filter(lesson => lesson.status !== 'ended').slice(0, 3);
    const upcoming = visible.filter(lesson => lesson.status === 'scheduled' && !featured.includes(lesson));
    const ended = visible.filter(lesson => lesson.status === 'ended').reverse();
    const filters = ['', ...skills].map(skill => {
      const href = skill ? `#lop-truc-tuyen/${skill}` : '#lop-truc-tuyen';
      return `<a class="live-filter" href="${href}"${skill === (selected ?? '') ? ' aria-current="page"' : ''}>${skill || 'Tất cả'}</a>`;
    }).join('');
    renderPage(visit, `<header class="live-page-heading">
      <div><h1>Lớp học trực tuyến IELTS</h1><p>Dữ liệu mô phỏng · Giờ Việt Nam (GMT+7)</p></div>
      <a class="live-link" href="${localListLink}">Lịch lớp trên máy</a>
    </header>
    <nav class="live-filters" aria-label="Lọc lớp theo kỹ năng">${filters}</nav>
    ${sampleGroup('Lớp học nổi bật', 'live-demo-featured', featured, 3, true)}
    ${sampleGroup('Sắp diễn ra', 'live-demo-upcoming', upcoming, 3)}
    ${sampleGroup('Đã kết thúc', 'live-demo-ended', ended, 4)}
    ${visible.length ? '' : '<div class="live-empty live-empty--compact"><p>Chưa có lớp mẫu cho kỹ năng này.</p><a class="live-link" href="#lop-truc-tuyen">Xem tất cả lớp</a></div>'}`);
    connectSampleActions(visit);
  }

  function showSampleDetail(visit, id) {
    const entry = (window.bandstepLiveLessonSamples ?? []).find(lesson => lesson.id === id);
    if (!entry) {
      renderMessage(visit, 'Không tìm thấy lớp mẫu', 'Bạn có thể chọn một lớp khác trong lịch.', '#lop-truc-tuyen', 'Về lịch lớp');
      return;
    }
    const lesson = { ...entry, status: sampleStatus(entry) };
    renderPage(visit, `<header class="live-page-heading">
      <div><div class="live-detail-top"><span class="live-demo-skill">${escapeHtml(lesson.skill)}</span>${statusBadge(lesson.status)}</div>
      <h1>${escapeHtml(lesson.title)}</h1><p>Dữ liệu mô phỏng</p></div>
    </header>
    <div class="live-detail-grid">
      <article class="live-panel">
        <h2>Giới thiệu buổi học</h2><p class="live-description">${escapeHtml(lesson.description)}</p>
        <h3>Nội dung chính</h3><ul class="live-demo-topics">${lesson.topics.map(topic => `<li>${escapeHtml(topic)}</li>`).join('')}</ul>
      </article>
      <aside class="live-panel live-detail-summary">
        <h2>Thông tin lớp học</h2>
        ${sampleInstructor(lesson.instructor)}
        <dl class="live-meta">
          <div><dt>Lịch học (GMT+7)</dt><dd><time datetime="${lesson.startsAt}">${formatDate(lesson.startsAt, vietnamDate)} · ${sampleTime(lesson)}</time></dd></div>
          <div><dt>Thời lượng</dt><dd>${lesson.durationMinutes} phút</dd></div>
          <div><dt>Ngôn ngữ</dt><dd>${escapeHtml(lesson.language)}</dd></div>
        </dl>
        ${sampleActionsPanel(lesson, true)}
      </aside>
    </div>`, '#lop-truc-tuyen');
    connectSampleActions(visit);
  }

  function connectSampleActions(visit) {
    visit.root.querySelector('.live-demo').addEventListener('click', event => {
      const expand = event.target.closest('[data-live-demo-expand]');
      if (expand) {
        const extra = document.getElementById(expand.getAttribute('aria-controls'));
        extra.hidden = !extra.hidden;
        expand.setAttribute('aria-expanded', String(!extra.hidden));
        expand.textContent = extra.hidden ? 'Xem toàn bộ' : 'Thu gọn';
        if (!extra.hidden) extra.querySelector('a')?.focus();
        return;
      }
      const button = event.target.closest('[data-live-demo-action]');
      if (button) showSampleDialog(visit, button);
    }, { signal: visit.controller.signal });
  }

  function showSampleDialog(visit, button) {
    const panel = button.closest('[data-live-demo-lesson]');
    const entry = (window.bandstepLiveLessonSamples ?? []).find(lesson => lesson.id === panel.dataset.liveDemoLesson);
    if (!entry || visit.demoDialog) return;
    const action = button.dataset.liveDemoAction;
    const dialogs = {
      register: ['Đăng ký mô phỏng', 'Lựa chọn này được giữ cho đến khi tải lại trang. Đây là lớp minh họa.', 'Xác nhận đăng ký'],
      cancel: ['Hủy đăng ký mô phỏng', 'Bạn có thể đăng ký lại trong phiên xem trang.', 'Xác nhận hủy'],
      room: ['Phòng học mô phỏng', 'Đây là màn hình tham gia mẫu. Camera, micrô và video đang tắt.'],
      replay: ['Xem lại buổi học', 'Lớp mẫu này có phần nội dung trong trang chi tiết. Bản ghi chưa có.']
    };
    const [title, message, confirmLabel] = dialogs[action];
    const dialog = document.createElement('dialog');
    dialog.className = 'live-end-dialog live-demo-dialog';
    dialog.setAttribute('aria-labelledby', 'live-demo-dialog-title');
    dialog.innerHTML = `<h2 id="live-demo-dialog-title">${title}</h2>
      <p><strong>${escapeHtml(entry.title)}</strong></p>
      ${action === 'room' ? '<div class="live-demo-room-preview" aria-hidden="true"><span>Bandstep IELTS</span></div>' : ''}
      <p>${message}</p>
      <form method="dialog" class="live-actions">
        <button class="live-button live-secondary" value="close" autofocus>${action === 'room' ? 'Rời phòng' : 'Đóng'}</button>
        ${confirmLabel ? `<button class="live-button live-primary" value="confirm">${confirmLabel}</button>` : ''}
      </form>`;
    panel.append(dialog);
    visit.demoDialog = dialog;
    dialog.addEventListener('close', () => {
      const confirmed = dialog.returnValue === 'confirm';
      dialog.remove();
      visit.demoDialog = null;
      if (activeVisit !== visit) return;
      if (confirmed) {
        const updated = { ...entry, status: sampleStatus(entry) };
        if (action === 'register' && updated.status !== 'ended') sampleRegistrations.add(entry.id);
        if (action === 'cancel') sampleRegistrations.delete(entry.id);
        panel.innerHTML = sampleLessonActions(updated, panel.hasAttribute('data-live-demo-detail'));
        panel.querySelector('button')?.focus();
      }
    }, { once: true });
    dialog.showModal();
  }

  function classCard(lesson) {
    const title = escapeHtml(lesson.title);
    return `<article class="live-card">
      <div class="live-card-top">${escapeHtml(lesson.skill)} ${statusBadge(lesson.status)}</div>
      <h2><a href="${classLink(lesson.id)}">${title}</a></h2>
      <p class="live-card-description">${escapeHtml(lesson.description)}</p>
      <dl class="live-meta">
        <div><dt>Người hướng dẫn</dt><dd>${escapeHtml(lesson.hostName)}</dd></div>
        <div><dt>Thời gian</dt><dd>${escapeHtml(formatDate(lesson.startsAt))} · ${escapeHtml(lesson.durationMinutes)} phút</dd></div>
      </dl>
      <div class="live-card-footer">
        <span>${lesson.registered ? 'Bạn đã đăng ký' : `${escapeHtml(lesson.registeredCount)} lượt đăng ký`}</span>
        <a class="live-button live-secondary" href="${classLink(lesson.id)}" aria-label="Xem lớp ${title}">Xem lớp</a>
      </div>
    </article>`;
  }

  async function showList(visit, id) {
    const [{ classes }, { user }] = await Promise.all([
      request(visit, '/api/classes'),
      request(visit, '/api/auth/session')
    ]);
    if (activeVisit !== visit) return;
    const ownClasses = visit.view === 'mine';
    if (ownClasses && !user) {
      renderMessage(visit, 'Lớp học của tôi', 'Hãy đăng nhập để xem các lớp của bạn.', '#dang-nhap', 'Đăng nhập');
      return;
    }
    const selectedSkill = skills.find(skill => skill.toLowerCase() === id?.toLowerCase());
    const visible = classes.filter(lesson => ownClasses
      ? lesson.registered || lesson.canManage
      : !selectedSkill || lesson.skill === selectedSkill);
    visible.sort((first, second) => statusInfo[first.status].order - statusInfo[second.status].order
      || first.startsAt.localeCompare(second.startsAt));
    const links = ownClasses ? '' : ['', ...skills].map(skill => {
      const href = skill ? `${localListLink}-${skill}` : localListLink;
      const active = skill === (selectedSkill ?? '');
      return `<a class="live-filter" href="${href}"${active ? ' aria-current="page"' : ''}>${skill || 'Tất cả'}</a>`;
    }).join('');
    const action = user?.role === 'teacher'
      ? '<a class="live-button live-primary" href="#tao-lop">Tạo lớp</a>'
      : !user ? `<a class="live-button live-secondary" href="${signInLink(`lop-truc-tuyen/${localListRoute}${selectedSkill ? `-${selectedSkill}` : ''}`)}">Đăng nhập</a>` : '';
    const empty = ownClasses ? 'Bạn chưa đăng ký hoặc phụ trách lớp nào.'
      : selectedSkill ? 'Chưa có lớp cho kỹ năng này.' : 'Chưa có lớp trong lịch.';
    renderPage(visit, `<header class="live-page-heading">
      <div>
        <h1>${ownClasses ? 'Lớp học của tôi' : 'Lịch lớp trên máy'}</h1>
        <p>${ownClasses ? 'Xem các lớp bạn đã đăng ký hoặc đang phụ trách.' : 'Xem lịch, đăng ký buổi học và vào phòng khi lớp bắt đầu.'}</p>
      </div>
      ${ownClasses ? `<a class="live-button live-secondary" href="${localListLink}">Xem lịch lớp</a>` : action}
    </header>
    ${ownClasses ? '' : `<nav class="live-filters" aria-label="Lọc lớp theo kỹ năng">${links}<a class="live-link" href="#lop-truc-tuyen">Lịch mô phỏng</a></nav>`}
    ${visible.length
      ? `<div class="live-class-grid">${visible.map(classCard).join('')}</div>`
      : `<div class="live-empty live-empty--compact"><p>${empty}</p>${selectedSkill ? `<a class="live-link" href="${localListLink}">Xem tất cả lớp</a>` : ''}</div>`}`);
  }

  function lessonActions(lesson, user) {
    const id = lesson.id;
    if (lesson.status === 'ended') return '<p>Lớp này đã kết thúc.</p>';
    if (!user) return `<a class="live-button live-primary" href="${signInLink(`lop/${id}`)}">Đăng nhập để đăng ký</a>`;
    if (lesson.canManage) {
      if (lesson.status === 'scheduled') return '<button class="live-button live-primary" type="button" data-live-action="start">Mở lớp</button>';
      return `<a class="live-button live-primary" href="${roomLink(id)}">Vào phòng học</a>
        <button class="live-button live-secondary" type="button" data-live-action="end">Kết thúc lớp</button>`;
    }
    if (lesson.registered) {
      if (lesson.status === 'live') return `<a class="live-button live-primary" href="${roomLink(id)}">Vào phòng học</a>`;
      return '<button class="live-button live-secondary" type="button" data-live-action="unregister">Hủy đăng ký</button>';
    }
    return '<button class="live-button live-primary" type="button" data-live-action="register">Đăng ký lớp</button>';
  }

  function statusHint(lesson, user) {
    if (lesson.status === 'scheduled' && lesson.registered && !lesson.canManage) return 'Bạn đã đăng ký. Phòng học sẽ mở khi người hướng dẫn bắt đầu lớp.';
    if (lesson.status === 'scheduled' && user && !lesson.canManage) return 'Bạn có thể đăng ký trước để vào phòng khi lớp bắt đầu.';
    return '';
  }

  function confirmEndClass(visit, trigger, performEnd) {
    if (visit.endDialog) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'live-end-dialog';
    dialog.setAttribute('aria-labelledby', 'live-end-title');
    dialog.setAttribute('aria-describedby', 'live-end-description');
    dialog.innerHTML = `
      <h2 id="live-end-title">Kết thúc lớp học?</h2>
      <p id="live-end-description">Người tham gia sẽ rời phòng và lớp sẽ kết thúc.</p>
      <div class="live-actions">
        <button class="live-button live-secondary" type="button" data-live-end-cancel>Hủy</button>
        <button class="live-button live-primary" type="button" data-live-end-confirm>Xác nhận kết thúc</button>
      </div>`;

    function finish(confirmed) {
      if (dialog.open && typeof dialog.close === 'function') dialog.close();
      dialog.remove();
      visit.endDialog = null;
      if (activeVisit !== visit) return;
      trigger.focus();
      if (confirmed) performEnd();
    }

    const cancel = dialog.querySelector('[data-live-end-cancel]');
    cancel.addEventListener('click', () => finish(false));
    dialog.querySelector('[data-live-end-confirm]').addEventListener('click', () => finish(true));
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      finish(false);
    });
    visit.endDialog = dialog;
    visit.root.querySelector('.live-page').append(dialog);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    cancel.focus();
  }

  function renderDetail(visit, lesson, user, notice = '') {
    const hint = statusHint(lesson, user);
    renderPage(visit, `<header class="live-page-heading">
      <div><div class="live-detail-top"><span>${escapeHtml(lesson.skill)}</span> ${statusBadge(lesson.status)}</div>
      <h1>${escapeHtml(lesson.title)}</h1></div>
    </header>
    <div class="live-detail-grid">
      <article class="live-panel"><h2>Nội dung buổi học</h2><p class="live-description">${escapeHtml(lesson.description)}</p></article>
      <aside class="live-panel live-detail-summary">
        <h2>Thông tin lớp</h2>
        <dl class="live-meta">
          <div><dt>Người hướng dẫn</dt><dd>${escapeHtml(lesson.hostName)}</dd></div>
          <div><dt>Bắt đầu</dt><dd>${escapeHtml(formatDate(lesson.startsAt))}</dd></div>
          <div><dt>Thời lượng</dt><dd>${escapeHtml(lesson.durationMinutes)} phút</dd></div>
          <div><dt>Lượt đăng ký</dt><dd data-live-registered-count>${escapeHtml(lesson.registeredCount)}</dd></div>
        </dl>
        <div class="live-actions">${lessonActions(lesson, user)}</div>
        ${hint ? `<p class="live-muted">${hint}</p>` : ''}
        <p class="live-notice" role="status">${escapeHtml(notice)}</p>
      </aside>
    </div>`, localListLink);
    visit.root.querySelectorAll('[data-live-action]').forEach(button => {
      button.addEventListener('click', () => {
        const change = () => changeLesson(visit, lesson, user, button);
        if (button.dataset.liveAction === 'end') confirmEndClass(visit, button, change);
        else change();
      });
    });
  }

  async function changeLesson(visit, lesson, user, button) {
    const detail = visit.detail;
    if (detail.busy) return;
    detail.busy = true;
    detail.revision += 1;
    window.clearTimeout(detail.timer);
    const action = button.dataset.liveAction;
    const changeStatus = action === 'start' || action === 'end';
    const path = classApi(lesson.id, changeStatus ? '/status' : '/register');
    const body = changeStatus ? { status: action === 'start' ? 'live' : 'ended' } : { registered: action === 'register' };
    const notice = visit.root.querySelector('.live-notice');
    button.disabled = true;
    notice.textContent = 'Đang lưu…';
    try {
      const { class: updated } = await request(visit, path, body);
      if (activeVisit !== visit) return;
      detail.lesson = updated;
      if (action === 'start') {
        window.location.hash = roomLink(lesson.id);
        return;
      }
      const messages = { register: 'Đã đăng ký lớp.', unregister: 'Đã hủy đăng ký.', end: 'Lớp đã kết thúc.' };
      renderDetail(visit, updated, user, messages[action]);
    } catch (error) {
      if (activeVisit === visit) notice.textContent = error.message;
    } finally {
      button.disabled = false;
      detail.busy = false;
      scheduleDetailRefresh(visit);
    }
  }

  function scheduleDetailRefresh(visit) {
    const detail = visit.detail;
    window.clearTimeout(detail.timer);
    if (activeVisit !== visit || detail.busy || detail.lesson.canManage || detail.lesson.status === 'ended') return;
    detail.timer = window.setTimeout(() => refreshDetail(visit, detail), 3000);
  }

  async function refreshDetail(visit, detail) {
    const revision = detail.revision;
    try {
      const { class: updated } = await request(visit, classApi(detail.lesson.id));
      if (activeVisit !== visit || revision !== detail.revision) return;
      const previous = detail.lesson;
      detail.lesson = updated;
      if (previous.status !== updated.status || previous.registered !== updated.registered || previous.canManage !== updated.canManage) {
        const actions = visit.root.querySelector('.live-detail-summary .live-actions');
        const focusInActions = actions?.contains(document.activeElement);
        const notice = updated.status === 'live' ? 'Phòng học đã mở.' : '';
        renderDetail(visit, updated, detail.user, notice);
        if (focusInActions) visit.root.querySelector('.live-detail-summary .live-actions :is(a, button)')?.focus();
      } else if (previous.registeredCount !== updated.registeredCount) {
        visit.root.querySelector('[data-live-registered-count]').textContent = updated.registeredCount;
      }
    } catch {
      // Keep the current page usable during a temporary connection issue.
    } finally {
      if (revision === detail.revision) scheduleDetailRefresh(visit);
    }
  }

  async function showDetail(visit, id) {
    const [{ class: lesson }, { user }] = await Promise.all([
      request(visit, classApi(id)),
      request(visit, '/api/auth/session')
    ]);
    if (activeVisit !== visit) return;
    visit.detail = { lesson, user, timer: 0, revision: 0, busy: false };
    renderDetail(visit, lesson, user);
    scheduleDetailRefresh(visit);
  }

  function inputTime() {
    const nextHour = new Date(Date.now() + 60 * 60_000);
    nextHour.setMinutes(0, 0, 0);
    return new Date(nextHour.getTime() - nextHour.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  }

  async function showCreate(visit) {
    const { user } = await request(visit, '/api/auth/session');
    if (activeVisit !== visit) return;
    if (!user) {
      renderMessage(visit, 'Tạo lớp học', 'Đăng nhập bằng tài khoản người hướng dẫn để tạo lớp.', signInLink('tao-lop'), 'Đăng nhập');
      return;
    }
    if (user.role !== 'teacher') {
      renderMessage(visit, 'Tạo lớp học', 'Tài khoản người hướng dẫn có thể tạo lịch lớp. Bạn có thể đăng ký các lớp có sẵn.', '#lop-truc-tuyen', 'Xem lịch lớp');
      return;
    }
    renderPage(visit, `<header class="live-page-heading"><div><h1>Tạo lớp học</h1><p>Đặt lịch để học viên xem thông tin và đăng ký trước.</p></div></header>
      <form class="live-panel live-form">
        <label for="live-title">Tên lớp</label>
      <input id="live-title" name="title" required maxlength="100">
        <label for="live-skill">Kỹ năng</label>
        <select id="live-skill" name="skill">${skills.map(skill => `<option>${skill}</option>`).join('')}</select>
        <div class="live-form-row">
          <div><label for="live-start">Ngày và giờ bắt đầu</label>
            <input id="live-start" type="datetime-local" name="startsAt" value="${inputTime()}" required></div>
          <div><label for="live-duration">Thời lượng (phút)</label>
            <input id="live-duration" name="durationMinutes" type="number" min="5" max="240" value="60" required></div>
        </div>
        <label for="live-description">Nội dung buổi học</label>
        <textarea id="live-description" name="description" maxlength="2000" rows="5"></textarea>
        <div class="live-actions"><button class="live-button live-primary" type="submit">Lưu lớp</button>
          <a class="live-link" href="${localListLink}">Hủy</a></div>
        <p class="live-notice" role="status"></p>
      </form>`, localListLink);
    visit.root.querySelector('.live-form').addEventListener('submit', event => saveClass(visit, event));
  }

  async function saveClass(visit, event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const start = new Date(data.get('startsAt'));
    const notice = form.querySelector('.live-notice');
    const button = form.querySelector('button[type="submit"]');
    const title = String(data.get('title')).trim();
    const description = String(data.get('description')).trim();
    if (!title || Number.isNaN(start.getTime())) {
      notice.textContent = 'Điền tên lớp và thời gian bắt đầu.';
      return;
    }
    button.disabled = true;
    notice.textContent = 'Đang lưu lớp…';
    try {
      const { class: lesson } = await request(visit, '/api/classes', {
        title, description, skill: data.get('skill'), startsAt: start.toISOString(), durationMinutes: Number(data.get('durationMinutes'))
      });
      if (activeVisit === visit) window.location.hash = classLink(lesson.id);
    } catch (error) {
      if (activeVisit === visit) notice.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  }

  function roomOpen(room) {
    return activeVisit === room.visit && !room.closed;
  }

  function setText(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }

  async function showRoom(visit, id) {
    const [{ class: lesson }, { user }] = await Promise.all([
      request(visit, classApi(id)),
      request(visit, '/api/auth/session')
    ]);
    if (activeVisit !== visit) return;
    if (!user) {
      renderMessage(visit, 'Phòng học', 'Đăng nhập để vào phòng học.', signInLink(`lop/${id}`), 'Đăng nhập');
      return;
    }
    if (lesson.status !== 'live' || (!lesson.canManage && !lesson.registered)) {
      const description = lesson.status === 'ended' ? 'Lớp này đã kết thúc.'
        : lesson.status === 'scheduled' ? 'Phòng chưa mở. Hãy xem thông tin lớp để biết lịch.'
          : 'Bạn cần đăng ký lớp trước khi vào phòng.';
      renderMessage(visit, 'Phòng học', description, classLink(id), 'Xem thông tin lớp');
      return;
    }
    const mediaAvailable = Boolean(window.RTCPeerConnection && navigator.mediaDevices?.getUserMedia);
    renderPage(visit, `<header class="live-page-heading live-room-heading">
      <div><h1>${escapeHtml(lesson.title)}</h1><p id="live-room-status" role="status">Đang kết nối phòng học…</p></div>
      <div class="live-actions">
        <a class="live-button live-secondary" href="${classLink(id)}">Rời phòng</a>
        ${lesson.canManage ? '<button type="button" class="live-button live-primary" data-live-room-end>Kết thúc lớp</button>' : ''}
      </div>
    </header>
    <div class="live-room-grid">
      <section class="live-panel live-media" aria-labelledby="live-media-title">
        <h2 id="live-media-title">Hình ảnh và âm thanh</h2>
        ${mediaAvailable ? `<div id="live-video-grid" class="live-video-grid"></div>
          <div class="live-actions live-media-actions">
            <button class="live-button live-secondary" type="button" data-live-media="audio" aria-pressed="false">Bật micro</button>
            <button class="live-button live-secondary" type="button" data-live-media="video" aria-pressed="false">Bật camera</button>
            <button class="live-button live-secondary" type="button" id="live-play-media">Nghe âm thanh</button>
          </div>
          <p class="live-muted" id="live-media-status" role="status">Camera và micro tắt khi bạn mới vào phòng.</p>`
          : '<p class="live-muted">Thiết bị này vẫn có thể dùng phần trò chuyện bằng văn bản.</p>'}
        <h3>Người trong phòng</h3>
        <ul id="live-participants" class="live-participants" aria-label="Người trong phòng"></ul>
      </section>
      <section class="live-panel live-chat" aria-labelledby="live-chat-title">
        <h2 id="live-chat-title">Trò chuyện</h2>
        <ol class="live-message-list" id="live-messages" role="log" aria-label="Tin nhắn trong phòng" aria-live="polite" aria-relevant="additions"></ol>
        <form id="live-chat-form">
          <label for="live-message">Tin nhắn</label>
          <div class="live-compose">
            <input id="live-message" name="message" maxlength="800" required autocomplete="off" placeholder="Nhập tin nhắn…">
            <button class="live-button live-primary" type="submit" disabled>Gửi</button>
          </div>
          <p class="live-notice" id="live-chat-status" role="status"></p>
        </form>
      </section>
    </div>`);

    const room = {
      visit, id, mediaAvailable,
      peerId: window.crypto?.randomUUID?.() ?? `peer-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
      afterMessage: 0, afterSignal: 0, timer: 0, connected: false, closed: false,
      tracks: new Map(), remotePeers: new Map(),
      participants: visit.root.querySelector('#live-participants'),
      messages: visit.root.querySelector('#live-messages'),
      form: visit.root.querySelector('#live-chat-form'),
      chatStatus: visit.root.querySelector('#live-chat-status'),
      videoGrid: visit.root.querySelector('#live-video-grid'),
      mediaStatus: visit.root.querySelector('#live-media-status'),
      status: visit.root.querySelector('#live-room-status')
    };
    visit.room = room;
    room.form.addEventListener('submit', event => sendMessage(room, event));
    visit.root.querySelectorAll('[data-live-media]').forEach(button => {
      button.addEventListener('click', () => toggleMedia(room, button));
    });
    visit.root.querySelector('#live-play-media')?.addEventListener('click', () => playRemoteMedia(room));
    visit.root.querySelector('[data-live-room-end]')?.addEventListener('click', event => {
      const trigger = event.currentTarget;
      confirmEndClass(visit, trigger, () => endRoom(room, trigger));
    });
    if (mediaAvailable) room.preview = mediaTile(room, 'Bạn', true, new window.MediaStream());
    pollRoom(room);
  }

  async function pollRoom(room) {
    if (!roomOpen(room)) return;
    try {
      const update = await request(room.visit, classApi(room.id, '/room/poll'), {
        peerId: room.peerId, afterMessage: room.afterMessage, afterSignal: room.afterSignal
      });
      if (!roomOpen(room)) return;
      room.connected = true;
      if (!room.sending) room.form.querySelector('button').disabled = false;
      setText(room.status, 'Đã kết nối phòng học');
      updateMessages(room, update.messages);
      await updatePeers(room, update.peers);
      for (const packet of update.signals) {
        if (!roomOpen(room)) return;
        room.afterSignal = Math.max(room.afterSignal, packet.id);
        if (!room.mediaAvailable) continue;
        const peer = room.remotePeers.get(packet.from);
        if (peer) await receiveSignal(room, peer, packet);
      }
    } catch (error) {
      if (!roomOpen(room)) return;
      if ([401, 403, 404, 409, 410].includes(error.status)) {
        disconnectRoom(room);
        const href = error.status === 401 ? signInLink(`lop/${room.id}`) : classLink(room.id);
        renderMessage(room.visit, 'Phòng học', error.message, href, error.status === 401 ? 'Đăng nhập' : 'Xem thông tin lớp');
        return;
      }
      room.connected = false;
      room.form.querySelector('button').disabled = true;
      setText(room.status, 'Đang kết nối lại phòng học…');
    }
    if (roomOpen(room)) room.timer = window.setTimeout(() => pollRoom(room), 1100);
  }

  function updateMessages(room, messages) {
    if (!messages.length) return;
    const log = room.messages;
    const nearBottom = log.scrollHeight - log.scrollTop - log.clientHeight <= 60;
    for (const message of messages) {
      if (message.id <= room.afterMessage) continue;
      room.afterMessage = message.id;
      const item = document.createElement('li');
      const name = document.createElement('strong');
      const time = document.createElement('time');
      const text = document.createElement('p');
      name.textContent = message.name;
      time.textContent = formatDate(message.createdAt, timeFormat);
      text.textContent = message.text;
      item.append(name, time, text);
      log.append(item);
    }
    while (log.children.length > 120) log.firstElementChild.remove();
    if (nearBottom) log.scrollTop = log.scrollHeight;
  }

  async function sendMessage(room, event) {
    event.preventDefault();
    if (!room.connected || room.sending) return;
    const input = room.form.elements.namedItem('message');
    const text = input.value.trim();
    if (!text) return;
    const button = room.form.querySelector('button');
    button.disabled = true;
    room.sending = true;
    setText(room.chatStatus, '');
    try {
      await request(room.visit, classApi(room.id, '/room/messages'), { peerId: room.peerId, text });
      if (roomOpen(room) && input.value.trim() === text) input.value = '';
    } catch (error) {
      if (roomOpen(room)) setText(room.chatStatus, error.message);
    } finally {
      room.sending = false;
      if (roomOpen(room)) button.disabled = !room.connected;
    }
  }

  async function endRoom(room, button) {
    button.disabled = true;
    try {
      await request(room.visit, classApi(room.id, '/status'), { status: 'ended' });
      if (roomOpen(room)) window.location.hash = classLink(room.id);
    } catch (error) {
      if (roomOpen(room)) setText(room.status, error.message);
    } finally {
      button.disabled = false;
    }
  }

  function mediaTile(room, name, isLocal, stream) {
    const tile = document.createElement('figure');
    const video = document.createElement('video');
    const caption = document.createElement('figcaption');
    tile.className = 'live-video-tile';
    video.autoplay = true;
    video.playsInline = true;
    video.muted = isLocal;
    video.srcObject = stream;
    video.setAttribute('aria-label', name);
    caption.textContent = name;
    tile.append(video, caption);
    room.videoGrid.append(tile);
    return { tile, video };
  }

  async function updatePeers(room, participants) {
    const list = participants.map(person =>
      `<li>${escapeHtml(person.name)}${person.id === room.peerId ? ' (Bạn)' : ''}</li>`).join('');
    if (room.participantList !== list) {
      room.participantList = list;
      room.participants.innerHTML = list;
    }
    if (!room.mediaAvailable) return;
    const remote = participants.filter(person => person.id !== room.peerId);
    const expected = new Set(remote.map(person => person.id));
    for (const [id, peer] of room.remotePeers) {
      if (!expected.has(id)) removePeer(room, peer);
    }
    for (const person of remote) {
      if (!roomOpen(room)) return;
      if (room.remotePeers.has(person.id)) continue;
      try {
        await createPeer(room, person);
      } catch {
        if (roomOpen(room)) setText(room.mediaStatus, 'Chưa kết nối được hình và tiếng. Bạn vẫn có thể nhắn tin.');
      }
    }
  }

  function sendSignal(room, peer, type, payload) {
    return request(room.visit, classApi(room.id, '/room/signal'), { from: room.peerId, to: peer.id, type, payload });
  }

  async function syncPeerTracks(room, peer) {
    for (const transceiver of peer.connection.getTransceivers()) {
      const kind = transceiver.receiver.track.kind;
      const track = room.tracks.get(kind) ?? null;
      if (transceiver.sender.track !== track) await transceiver.sender.replaceTrack(track);
    }
  }

  async function createPeer(room, person) {
    const connection = new window.RTCPeerConnection({ iceServers: [] });
    const stream = new window.MediaStream();
    const peer = { ...mediaTile(room, person.name, false, stream), id: person.id, connection, stream, candidates: [] };
    room.remotePeers.set(person.id, peer);

    connection.addEventListener('track', ({ track }) => {
      if (roomOpen(room) && !stream.getTracks().includes(track)) stream.addTrack(track);
    });
    connection.addEventListener('icecandidate', ({ candidate }) => {
      if (!candidate || !roomOpen(room)) return;
      sendSignal(room, peer, 'ice', candidate.toJSON()).catch(() => {
        if (roomOpen(room)) setText(room.mediaStatus, 'Hình và tiếng đang chờ kết nối.');
      });
    });
    connection.addEventListener('connectionstatechange', () => {
      if (!roomOpen(room) || connection.connectionState !== 'failed') return;
      setText(room.mediaStatus, 'Kết nối hình và tiếng bị gián đoạn. Phần trò chuyện vẫn hoạt động.');
    });

    if (room.peerId > person.id) return;
    try {
      connection.addTransceiver('audio', { direction: 'sendrecv' });
      connection.addTransceiver('video', { direction: 'sendrecv' });
      await syncPeerTracks(room, peer);
      await connection.setLocalDescription(await connection.createOffer());
      if (roomOpen(room)) await sendSignal(room, peer, 'offer', connection.localDescription.toJSON());
    } catch (error) {
      removePeer(room, peer);
      throw error;
    }
  }

  async function receiveSignal(room, peer, packet) {
    const connection = peer.connection;
    try {
      if (packet.type === 'ice') {
        if (connection.remoteDescription) await connection.addIceCandidate(packet.payload);
        else if (peer.candidates.length < 64) peer.candidates.push(packet.payload);
        return;
      }
      if (packet.type !== 'offer' && packet.type !== 'answer') return;
      await connection.setRemoteDescription(packet.payload);
      for (const candidate of peer.candidates.splice(0)) {
        await connection.addIceCandidate(candidate).catch(() => {});
      }
      if (packet.type === 'offer') {
        for (const transceiver of connection.getTransceivers()) transceiver.direction = 'sendrecv';
        await syncPeerTracks(room, peer);
        await connection.setLocalDescription(await connection.createAnswer());
        if (roomOpen(room)) await sendSignal(room, peer, 'answer', connection.localDescription.toJSON());
      }
    } catch {
      if (roomOpen(room)) setText(room.mediaStatus, 'Chưa kết nối được hình và tiếng với một người trong phòng.');
    }
  }

  function playRemoteMedia(room) {
    const playback = [...room.remotePeers.values()].map(peer => peer.video.play());
    Promise.allSettled(playback).then(results => {
      if (!roomOpen(room)) return;
      if (results.some(result => result.status === 'rejected')) {
        setText(room.mediaStatus, 'Âm thanh chưa sẵn sàng. Hãy thử lại khi có người bật micro.');
      } else {
        setText(room.mediaStatus, 'Âm thanh phòng học đã sẵn sàng.');
      }
    });
  }

  async function syncRoomTracks(room) {
    const tracks = [...room.tracks.values()].filter(track => track.kind === 'video');
    room.preview.video.srcObject = new window.MediaStream(tracks);
    await Promise.allSettled([...room.remotePeers.values()].map(peer => syncPeerTracks(room, peer)));
  }

  async function toggleMedia(room, button) {
    const kind = button.dataset.liveMedia;
    const label = kind === 'audio' ? 'micro' : 'camera';
    button.disabled = true;
    try {
      const existingTrack = room.tracks.get(kind);
      if (existingTrack) {
        room.tracks.delete(kind);
        existingTrack.stop();
      } else {
        const stream = await navigator.mediaDevices.getUserMedia({ [kind]: true });
        if (!roomOpen(room)) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        const track = stream.getTracks()[0];
        room.tracks.set(kind, track);
        track.addEventListener('ended', async () => {
          if (!roomOpen(room) || room.tracks.get(kind) !== track) return;
          room.tracks.delete(kind);
          button.setAttribute('aria-pressed', 'false');
          button.textContent = `Bật ${label}`;
          setText(room.mediaStatus, `Đã ngắt ${label}.`);
          await syncRoomTracks(room);
        }, { once: true });
      }
      await syncRoomTracks(room);
      if (!roomOpen(room)) return;
      const enabled = room.tracks.has(kind);
      button.setAttribute('aria-pressed', String(enabled));
      button.textContent = `${enabled ? 'Tắt' : 'Bật'} ${label}`;
      setText(room.mediaStatus, `${enabled ? 'Đã bật' : 'Đã tắt'} ${label}.`);
      if (enabled) [...room.remotePeers.values()].forEach(peer => peer.video.play().catch(() => {}));
    } catch {
      if (roomOpen(room)) setText(room.mediaStatus, `Chưa mở được ${label}. Bạn vẫn có thể tham gia bằng tin nhắn.`);
    } finally {
      button.disabled = false;
    }
  }

  function removePeer(room, peer) {
    room.remotePeers.delete(peer.id);
    peer.connection.close();
    peer.video.srcObject = null;
    peer.tile.remove();
  }

  function disconnectRoom(room) {
    if (room.closed) return;
    room.closed = true;
    window.clearTimeout(room.timer);
    for (const track of room.tracks.values()) track.stop();
    for (const peer of room.remotePeers.values()) removePeer(room, peer);
    if (room.preview) room.preview.video.srcObject = null;
    fetch(classApi(room.id, '/room/leave'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', keepalive: true,
      body: JSON.stringify({ peerId: room.peerId })
    }).catch(() => {});
  }

  function close() {
    const visit = activeVisit;
    if (!visit) return;
    activeVisit = null;
    visit.controller.abort();
    if (visit.detail) window.clearTimeout(visit.detail.timer);
    if (visit.endDialog) {
      visit.endDialog.close?.();
      visit.endDialog.remove();
    }
    visit.demoDialog?.close();
    if (visit.room) disconnectRoom(visit.room);
  }

  function render(root, view, id) {
    close();
    if (!root) return;
    const visit = { root, view, controller: new AbortController(), room: null };
    activeVisit = visit;
    const isLocalList = id === localListRoute || id?.startsWith(`${localListRoute}-`);
    if ((view === 'list' && !isLocalList) || (view === 'detail' && id?.startsWith('mau-'))) {
      visit.demo = true;
      if (view === 'list') showSampleList(visit, id);
      else showSampleDetail(visit, id);
      return;
    }
    if (window.location.protocol === 'file:') {
      renderMessage(visit, 'Lớp học trực tuyến', 'Khởi động máy chủ Bandstep trong thư mục dự án, rồi mở trang lớp học tại địa chỉ bên dưới.',
        `http://127.0.0.1:4173/${escapeHtml(window.location.hash || '#lop-truc-tuyen')}`, 'Mở trên máy chủ cục bộ');
      return;
    }
    const title = view === 'mine' ? 'Lớp học của tôi' : 'Lớp học trực tuyến';
    renderMessage(visit, title, 'Đang tải lớp học…');
    const pages = { list: showList, mine: showList, detail: showDetail, create: showCreate, room: showRoom };
    const selectedSkill = view === 'list' ? id.slice(localListRoute.length + 1) : id;
    pages[view](visit, selectedSkill).catch(error => {
      if (activeVisit === visit) renderMessage(visit, title, error.message, localListLink, 'Về lịch lớp');
    });
  }

  window.addEventListener('pagehide', close);
  window.liveClasses = { render, close };
})();
