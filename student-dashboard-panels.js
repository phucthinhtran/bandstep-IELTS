(() => {
  'use strict';

  const iconPaths = {
    overview: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    profile: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1.5a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4V20"/>',
    goals: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    history: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    saved: '<path d="M6.5 4h11a1 1 0 0 1 1 1v15l-6.5-4-6.5 4V5a1 1 0 0 1 1-1Z"/>',
    classes: '<rect x="3.5" y="5.5" width="12.5" height="13" rx="2"/><path d="m16 10 4.5-2.5v9L16 14"/>',
    courses: '<path d="m3 9 9-4 9 4-9 4-9-4Zm3 1.4V16c3.5 2.8 8.5 2.8 12 0v-5.6M21 9v6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M9 4h6l.8 2.5 2.6.4 2.9 5.1-1.8 2 .7 2.5-3.3 3.4-2.6-.8-2.3 1.4-4.9-2.8-.4-2.7L4 13.8v-4l2.7-.9 1.1-2.3Z"/>',
    logout: '<path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m5-12 4 4-4 4m4-4H9"/>',
    listening: '<path d="M4 12a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-1.5v-6H20M4 13h3.5v6H6a2 2 0 0 1-2-2v-5"/>',
    reading: '<path d="M12 7c-3-2.3-6-2.6-9-1.4v12c3-1.1 6-.8 9 1.4 3-2.2 6-2.5 9-1.4v-12c-3-1.2-6-.9-9 1.4Zm0 0v12"/>',
    writing: '<path d="m15.8 5.2 3 3m-12 6.9L5 19l3.9-1.1L20 6.8 17.2 4 6.8 15.1ZM5 21h14"/>',
    speaking: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 11v1a6 6 0 1 0 12 0v-1m-6 7v3m-3 0h6"/>',
    calendar: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 4v4m8-4v4M4 11h16"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    edit: '<path d="m14.5 6.5 3 3m-12 6L4.5 20l4.5-1 11-11-3.5-3.5-11 11Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    up: '<path d="m4 16 5-5 4 4 7-7m-5 0h5v5"/>',
    down: '<path d="m4 8 5 5 4-4 7 7m-5 0h5v-5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    eye: '<path d="M2.7 12c2.7-4 5.8-6 9.3-6s6.6 2 9.3 6c-2.7 4-5.8 6-9.3 6s-6.6-2-9.3-6Z"/><circle cx="12" cy="12" r="2.5"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    bell: '<path d="M5 17h14l-2-3.5V10a5 5 0 0 0-10 0v3.5L5 17Zm5 3a2 2 0 0 0 4 0"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    home: '<path d="m3 11 9-7 9 7M5 10v10h5v-5h4v5h5V10"/>',
    chart: '<path d="M4 4v16h16M7 15l4-4 4 2 5-6"/>',
    document: '<path d="M6 4h8l4 4v12H6V4Zm8 0v5h4M9 13h6m-6 3h6"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1.5a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4V20"/>',
  };

  const statusLabels = { completed: 'Đã hoàn thành', 'in-progress': 'Đang học', upcoming: 'Sắp diễn ra' };
  const seriesColors = {
    band: '#087e88', listening: '#087e88', reading: '#6652b7', writing: '#b75817', speaking: '#b03b70',
  };
  const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeZone: 'UTC' });
  const shortDateFormat = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric', timeZone: 'UTC' });

  function icon(name) {
    return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconPaths[name] ?? iconPaths.document}</svg>`;
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }

  function dateText(value, short = false) {
    const date = new Date(value);
    return value && Number.isFinite(date.valueOf()) ? (short ? shortDateFormat : dateFormat).format(date) : 'Chưa đặt';
  }

  function formatBand(value) {
    return typeof value === 'number' && Number.isFinite(value) ? value.toFixed(1) : '—';
  }

  function skillName(data, skill) {
    return data.skills.find(item => item.id === skill)?.name ?? skill;
  }

  function badge(status) {
    return `<span class="sd-badge" data-status="${escapeHtml(status)}">${escapeHtml(statusLabels[status] ?? status)}</span>`;
  }

  function actionButton(action, label, options = {}) {
    const { id, type, glyph, variant = '', ariaLabel } = options;
    return `<button class="sd-button${variant ? ` sd-button-${variant}` : ''}" type="button" data-dash-action="${action}"${id ? ` data-dash-id="${escapeHtml(id)}"` : ''}${type ? ` data-dash-type="${type}"` : ''}${ariaLabel ? ` aria-label="${escapeHtml(ariaLabel)}"` : ''}>${glyph ? icon(glyph) : ''}<span>${escapeHtml(label)}</span></button>`;
  }

  function textLink(href, label) {
    return `<a class="sd-text-link" href="${escapeHtml(href)}">${label}${icon('arrow')}</a>`;
  }

  function screenHeading(title, description, action = '') {
    return `<header class="sd-section-header"><div><h1 class="sd-section-title" tabindex="-1">${title}</h1><p>${description}</p></div>${action}</header>`;
  }

  function cardHeading(title, description = '', action = '') {
    return `<header class="sd-card-header"><div><h2>${title}</h2>${description ? `<p>${description}</p>` : ''}</div>${action}</header>`;
  }

  function selectFilter(name, label, current, choices) {
    return `<label class="sd-filter"><span>${label}</span><select name="${name}" data-dash-filter>${choices.map(([value, text]) => `<option value="${escapeHtml(value)}"${String(current) === value ? ' selected' : ''}>${escapeHtml(text)}</option>`).join('')}</select></label>`;
  }

  function empty(title, description, glyph = 'document') {
    return `<div class="sd-empty"><span class="sd-skill-icon">${icon(glyph)}</span><h3>${title}</h3><p>${description}</p></div>`;
  }

  function avatar(state, profile = false) {
    const classes = `sd-avatar${profile ? ' sd-profile-avatar' : ''}${state.avatarUrl ? '' : ' bandstep-default-avatar'}`;
    const image = state.avatarUrl ? `<img alt="" src="${escapeHtml(state.avatarUrl)}">` : '';
    return `<span class="${classes}" aria-hidden="true">${image}</span>`;
  }

  function skillCards(skills) {
    return `<div class="sd-skill-grid">${skills.map(skill => {
      const difference = Math.round((skill.band - skill.previousBand) * 10) / 10;
      const change = difference === 0 ? 'Giữ nguyên' : `${difference > 0 ? '+' : ''}${difference.toFixed(1)}`;
      return `<article class="sd-card sd-skill-card" data-skill="${escapeHtml(skill.id)}">
        <div class="sd-skill-heading"><span class="sd-skill-icon">${icon(skill.id)}</span><h3 class="sd-skill-label">${escapeHtml(skill.name)}</h3></div>
        <div class="sd-skill-result"><strong class="sd-skill-value">${formatBand(skill.band)}</strong><span> / 9.0</span></div>
        <progress class="sd-skill-track" value="${Math.max(0, Math.min(9, skill.band))}" max="9" aria-label="Band ${escapeHtml(skill.name)}"></progress>
        <p class="sd-skill-caption"><span class="sd-skill-change" data-direction="${difference > 0 ? 'up' : difference < 0 ? 'down' : 'same'}">${difference ? icon(difference > 0 ? 'up' : 'down') : ''}${change}</span> so với lần trước</p>
      </article>`;
    }).join('')}</div>`;
  }

  function progressChart(state) {
    const { data, filters } = state;
    const period = String(filters.period) === '6' ? '6' : '12';
    const key = Object.hasOwn(seriesColors, filters.chartSkill) ? filters.chartSkill : 'band';
    const choices = [['band', 'Tổng quan'], ...data.skills.map(skill => [skill.id, skill.name])];
    const depiction = choices.find(([value]) => value === key)?.[1] ?? 'Tổng quan';
    const samples = data.progress.filter(entry => Number.isFinite(entry[key])).slice(-Number(period));
    const chartColor = seriesColors[key];
    const chartTop = 24;
    const chartBottom = 196;
    const chartLeft = 48;
    const chartRight = 606;
    const low = Math.min(4, ...samples.map(entry => Math.floor(entry[key])));
    const high = Math.min(9, Math.max(8, ...samples.map(entry => Math.ceil(entry[key]))));
    const pointY = value => chartBottom - (value - low) * (chartBottom - chartTop) / (high - low);
    const coords = samples.map((entry, index) => ({
      x: chartLeft + index * (chartRight - chartLeft) / Math.max(1, samples.length - 1), y: pointY(entry[key]), entry,
    }));
    const path = coords.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const last = coords.at(-1);
    const first = coords[0];
    const labels = coords.filter((_, index) => index === 0 || index === coords.length - 1 || index % Math.ceil(coords.length / 3) === 0);
    const overallChange = last && first ? last.entry[key] - first.entry[key] : 0;
    const tickLines = Array.from({ length: high - low + 1 }, (_, index) => high - index);
    return `<article class="sd-card sd-chart-card" style="--chart-color:${chartColor}">
      ${cardHeading('Tiến độ học tập', 'Điểm band theo tuần', selectFilter('period', 'Khoảng thời gian', period, [['6', '6 tuần'], ['12', '12 tuần']]))}
      <div class="sd-chart-summary"><strong>${formatBand(last?.entry[key])}</strong><span>band ${key === 'band' ? 'tổng quan' : escapeHtml(depiction)}</span>${overallChange !== 0 ? `<span class="sd-skill-change" data-direction="${overallChange > 0 ? 'up' : 'down'}">${icon(overallChange > 0 ? 'up' : 'down')}${overallChange > 0 ? '+' : ''}${overallChange.toFixed(1)}</span>` : ''}</div>
      ${coords.length ? `<svg class="sd-chart" viewBox="0 0 636 236" role="img" aria-labelledby="sd-chart-description">
        <title id="sd-chart-description">${escapeHtml(depiction)} trong ${period} tuần. ${samples.map(entry => `${dateText(entry.date, true)}: ${formatBand(entry[key])}`).join(', ')}.</title>
        <defs><linearGradient id="sd-chart-fill" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="var(--chart-color)" stop-opacity=".18"/><stop offset="1" stop-color="var(--chart-color)" stop-opacity=".015"/></linearGradient></defs>
        ${tickLines.map(band => `<line class="sd-chart-grid" x1="${chartLeft}" x2="${chartRight}" y1="${pointY(band)}" y2="${pointY(band)}"/><text class="sd-chart-label" text-anchor="end" dominant-baseline="middle" x="33" y="${pointY(band)}">${formatBand(band)}</text>`).join('')}
        <polygon points="${chartLeft},${chartBottom} ${path} ${last.x},${chartBottom}" fill="url(#sd-chart-fill)" />
        <polyline class="sd-chart-line" points="${path}" fill="none" stroke="${chartColor}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
        ${coords.map(({ x, y, entry }, index) => `<circle class="sd-chart-point" cx="${x}" cy="${y}" r="${index === coords.length - 1 ? 5 : 3.3}" fill="#fff" stroke="${chartColor}" stroke-width="2" vector-effect="non-scaling-stroke"><title>${dateText(entry.date)} · ${formatBand(entry[key])}</title></circle>`).join('')}
        ${labels.map(({ x, entry }) => `<text class="sd-chart-label" text-anchor="middle" x="${x}" y="224">${dateText(entry.date, true)}</text>`).join('')}
      </svg>` : empty('Chưa có điểm', 'Dữ liệu luyện tập sẽ xuất hiện ở đây.', 'chart')}
      <div class="sd-chart-legend" aria-label="Kỹ năng hiển thị trên biểu đồ">${choices.map(([value, label]) => `<button class="sd-legend-button" type="button" data-dash-action="chart-skill" data-dash-id="${value}" aria-pressed="${value === key}"><span class="sd-legend-dot" data-skill="${value}" style="background:${seriesColors[value]}"></span>${escapeHtml(label)}</button>`).join('')}</div>
      ${samples.length ? `<details class="sd-chart-data"><summary>Xem điểm theo tuần</summary>
        <div class="sd-table-wrap"><table class="sd-table"><thead><tr><th scope="col">Tuần</th><th scope="col">Band (${escapeHtml(depiction)})</th></tr></thead>
          <tbody>${[...samples].reverse().map(entry => `<tr><th scope="row">${dateText(entry.date)}</th><td>${formatBand(entry[key])}</td></tr>`).join('')}</tbody></table></div>
      </details>` : ''}
    </article>`;
  }

  function activityList(items, state, type) {
    const classes = type === 'classes';
    return `<ul class="sd-list sd-activity-list">${items.map(item => `<li class="sd-activity-row">
      <span class="sd-skill-icon" data-skill="${escapeHtml(item.skill)}">${icon(classes ? 'calendar' : item.skill)}</span>
      <div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(skillName(state.data, item.skill))} · ${dateText(item.date, true)}${classes ? `, ${escapeHtml(item.time)}` : ''}</small></div>
      ${classes ? actionButton('detail', 'Chi tiết', { id: item.id, type, variant: 'quiet', glyph: 'arrow', ariaLabel: `Xem ${item.title}` }) : `<span class="sd-band-pill">${formatBand(item.band)}</span>`}
    </li>`).join('')}</ul>`;
  }

  function overview(state) {
    const { data } = state;
    const recent = [...data.attempts].sort((left, right) => right.date.localeCompare(left.date)).slice(0, 3);
    const upcoming = data.classes.filter(item => item.status === 'upcoming').sort((left, right) => left.date.localeCompare(right.date)).slice(0, 3);
    const name = state.accountName?.split(/\s+/u).at(-1) || 'bạn';
    return `<div class="sd-overview">
      <section class="sd-overview-hero">
        <div class="sd-hero-copy"><p class="sd-hero-eyebrow">Hành trình IELTS của bạn</p><h1 class="sd-section-title" tabindex="-1">Chào ${escapeHtml(name)}!</h1><p>Theo dõi điểm band và lên kế hoạch cho những buổi luyện tập tiếp theo.</p>
          <a class="sd-button sd-button-hero" href="#thu-vien"><span>Luyện tập ngay</span>${icon('arrow')}</a>
        </div>
        <div class="sd-hero-goal"><span class="sd-hero-goal-icon">${icon('goals')}</span><div><p>Mục tiêu của bạn</p><strong class="sd-hero-band">${formatBand(data.goal.band)} <small>IELTS</small></strong><span class="sd-hero-date">${icon('calendar')}${dateText(data.goal.deadline)}</span></div>
          ${actionButton('edit-goal', 'Sửa mục tiêu', { glyph: 'edit', variant: 'hero-quiet' })}
        </div>
      </section>
      <section class="sd-skills" aria-labelledby="sd-skills-title"><header class="sd-card-header"><div><h2 id="sd-skills-title">Bốn kỹ năng IELTS</h2><p>Điểm band từ lần luyện gần nhất</p></div>${textLink(state.href('goals'), 'Mục tiêu IELTS')}</header>
      ${skillCards(data.skills)}</section>
      ${progressChart(state)}
      <div class="sd-two-columns">
        <section class="sd-card sd-activity-card">${cardHeading('Bài làm gần đây', '', textLink(state.href('history'), 'Xem tất cả'))}${recent.length ? activityList(recent, state, 'attempts') : empty('Chưa có bài làm', 'Các bài đã làm sẽ xuất hiện ở đây.')}</section>
        <section class="sd-card sd-activity-card">${cardHeading('Lớp sắp diễn ra', '', textLink(state.href('classes'), 'Xem tất cả'))}${upcoming.length ? activityList(upcoming, state, 'classes') : empty('Chưa có lịch học', 'Lịch lớp sẽ xuất hiện ở đây.', 'calendar')}</section>
      </div>
    </div>`;
  }

  function definitions(items) {
    return `<dl class="sd-definition">${items.map(([label, value]) => `<div><dt>${label}</dt><dd>${escapeHtml(value || 'Chưa cập nhật')}</dd></div>`).join('')}</dl>`;
  }

  function profile(state) {
    const { profile } = state.data;
    const edit = actionButton('edit-profile', 'Chỉnh sửa hồ sơ', { glyph: 'edit', variant: 'primary' });
    return `<div class="sd-panel">
      ${screenHeading('Hồ sơ cá nhân', 'Xem và chỉnh sửa thông tin học viên.', edit)}
      <section class="sd-card">
        <div class="sd-profile-summary">${avatar(state, true)}<div><h2>${escapeHtml(profile.name)}</h2><p>Học viên IELTS</p></div></div>
        ${definitions([['Họ và tên', profile.name], ['Email', profile.email], ['Số điện thoại', profile.phone], ['Thành phố', profile.city]])}
        <div class="sd-profile-bio"><h3>Giới thiệu</h3><p>${escapeHtml(profile.bio || 'Chưa có giới thiệu.')}</p></div>
      </section>
    </div>`;
  }

  function goals(state) {
    const { data } = state;
    const latest = data.progress.at(-1)?.band;
    const edit = actionButton('edit-goal', 'Chỉnh sửa mục tiêu', { glyph: 'edit', variant: 'primary' });
    const difference = Math.max(0, data.goal.band - (latest ?? 0));
    return `<div class="sd-panel">
      ${screenHeading('Mục tiêu IELTS', 'Đặt band điểm và ngày dự kiến thi.', edit)}
      <div class="sd-goal-grid">
        <section class="sd-card sd-goal-card">${cardHeading('Band hiện tại')}<strong>${formatBand(latest)}</strong><p>Điểm ước tính gần nhất</p></section>
        <section class="sd-card sd-goal-card">${cardHeading('Band mục tiêu')}<strong>${formatBand(data.goal.band)}</strong><p>${escapeHtml(data.goal.testType)}</p></section>
        <section class="sd-card sd-goal-card">${cardHeading('Khoảng cách còn lại')}<strong>${formatBand(difference)}</strong><p>Ngày dự kiến thi ${dateText(data.goal.deadline)}</p></section>
      </div>
      ${progressChart(state)}
    </div>`;
  }

  function history(state) {
    const { data, filters } = state;
    const sort = filters.historySort || 'newest';
    const skill = filters.historySkill || 'all';
    const attempts = data.attempts.filter(item => skill === 'all' || item.skill === skill).sort((left, right) => {
      if (sort === 'highest' && left.band !== right.band) return (right.band ?? -1) - (left.band ?? -1);
      return sort === 'oldest' ? left.date.localeCompare(right.date) : right.date.localeCompare(left.date);
    });
    return `<div class="sd-panel">
      ${screenHeading('Lịch sử làm bài', 'Điểm luyện tập và kết quả của từng bài.', textLink('#lich-su', 'Lịch sử thực tế'))}
      <section class="sd-card">
        <div class="sd-toolbar">
          ${selectFilter('historySkill', 'Kỹ năng', skill, [['all', 'Tất cả kỹ năng'], ...data.skills.map(item => [item.id, item.name])])}
          ${selectFilter('historySort', 'Sắp xếp', sort, [['newest', 'Mới nhất'], ['oldest', 'Cũ nhất'], ['highest', 'Điểm cao nhất']])}
        </div>
        ${attempts.length ? `<div class="sd-table-wrap"><table class="sd-table"><thead><tr><th scope="col">Bài luyện</th><th scope="col">Ngày làm</th><th scope="col">Band</th><th scope="col">Thời gian</th><th scope="col">Kết quả</th></tr></thead>
        <tbody>${attempts.map(item => `<tr><th scope="row"><span class="sd-table-main"><span class="sd-skill-icon" data-skill="${escapeHtml(item.skill)}">${icon(item.skill)}</span><span>${escapeHtml(item.title)}<small>${escapeHtml(skillName(data, item.skill))}</small></span></span></th>
          <td>${dateText(item.date)}</td><td><strong class="sd-band-pill">${formatBand(item.band)}</strong></td><td>${escapeHtml(item.duration)} phút</td>
          <td>${actionButton('detail', 'Chi tiết', { id: item.id, type: 'attempts', variant: 'quiet', ariaLabel: `Xem kết quả ${item.title}` })}</td></tr>`).join('')}</tbody></table></div>` : empty('Không có bài làm phù hợp', 'Hãy chọn kỹ năng khác để xem kết quả.', 'history')}
      </section>
    </div>`;
  }

  function saved(state) {
    const { data, filters } = state;
    const skill = filters.savedSkill || 'all';
    const tests = data.savedTests.filter(item => skill === 'all' || item.skill === skill);
    return `<div class="sd-panel">
      ${screenHeading('Đề thi đã lưu', 'Giữ các bài luyện bạn muốn làm sau.', textLink('#thu-vien', 'Mở thư viện'))}
      <div class="sd-toolbar">${selectFilter('savedSkill', 'Kỹ năng', skill, [['all', 'Tất cả kỹ năng'], ...data.skills.map(item => [item.id, item.name])])}</div>
      ${tests.length ? `<div class="sd-item-grid">${tests.map(item => `<article class="sd-card sd-item-card" data-skill="${escapeHtml(item.skill)}">
        <div class="sd-item-top"><span class="sd-skill-icon">${icon(item.skill)}</span><span class="sd-badge">${escapeHtml(item.level)}</span></div>
        <h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item.description)}</p>
        <div class="sd-item-meta">${icon('clock')} ${escapeHtml(item.duration)} phút <span>· ${escapeHtml(skillName(data, item.skill))}</span></div>
        <div class="sd-card-actions">${actionButton('detail', 'Xem đề', { id: item.id, type: 'savedTests', variant: 'primary' })}${actionButton('unsave', 'Bỏ lưu', { id: item.id, variant: 'quiet', glyph: 'saved', ariaLabel: `Bỏ lưu ${item.title}` })}</div>
      </article>`).join('')}</div>` : `<section class="sd-card">${empty('Chưa có đề thi đã lưu', skill === 'all' ? 'Các đề bạn đã lưu sẽ xuất hiện ở đây.' : 'Hãy chọn kỹ năng khác để xem các đề đã lưu.', 'saved')}</section>`}
    </div>`;
  }

  function studyList(state, type) {
    const { data, filters } = state;
    const classes = type === 'classes';
    const filterName = classes ? 'classesStatus' : 'coursesStatus';
    const current = filters[filterName] || 'all';
    const choices = classes ? ['upcoming', 'completed'] : ['in-progress', 'completed'];
    const items = data[type].filter(item => current === 'all' || item.status === current);
    return `<div class="sd-panel">
      ${screenHeading(classes ? 'Lớp học của tôi' : 'Khóa học của tôi',
        classes ? 'Xem lịch và thông tin các lớp bạn đã đăng ký.' : 'Theo dõi bài học và tiến độ các khóa IELTS.',
        classes ? textLink('#lop-hoc-cua-toi', 'Lớp đã ghi danh') : '')}
      <div class="sd-toolbar">${selectFilter(filterName, 'Trạng thái', current, [['all', 'Tất cả'], ...choices.map(status => [status, statusLabels[status]])])}</div>
      ${items.length ? `<div class="sd-item-grid">${items.map(item => `<article class="sd-card sd-item-card" data-skill="${escapeHtml(item.skill)}">
        <div class="sd-item-top"><span class="sd-skill-icon">${icon(classes ? 'calendar' : item.skill)}</span>${badge(item.status)}</div>
        <h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item.description)}</p>
        <div class="sd-item-meta">${icon('profile')} ${escapeHtml(item.teacher)}</div>
        ${classes ? `<div class="sd-item-meta">${icon('calendar')} ${dateText(item.date)} · ${escapeHtml(item.time)}</div>`
          : `<div class="sd-course-progress"><span>${escapeHtml(item.completedLessons)} / ${escapeHtml(item.lessons)} bài học</span><progress class="sd-skill-track" value="${Math.max(0, Math.min(100, item.progress))}" max="100" aria-label="Tiến độ khóa học"></progress></div>`}
        <div class="sd-card-actions">${actionButton('detail', classes ? 'Thông tin lớp' : 'Xem khóa học', { id: item.id, type, variant: 'primary', glyph: 'arrow' })}</div>
      </article>`).join('')}</div>` : `<section class="sd-card">${empty(classes ? 'Không có lớp phù hợp' : 'Không có khóa học phù hợp', 'Hãy chọn trạng thái khác để xem thêm.', classes ? 'calendar' : 'courses')}</section>`}
    </div>`;
  }

  function settings(state) {
    const preferences = [
      ['emailNotifications', 'Thông báo qua email', 'Nhận tin về hoạt động học tập.'],
      ['studyReminders', 'Nhắc lịch học', 'Nhắc bạn trước buổi học đã lên lịch.'],
      ['weeklySummary', 'Tổng kết hằng tuần', 'Xem lại tiến độ và điểm band mỗi tuần.'],
    ];
    return `<div class="sd-panel">
      ${screenHeading('Cài đặt tài khoản', 'Quản lý thông báo và bảo mật tài khoản.', textLink('#cai-dat-tai-khoan', 'Cài đặt tài khoản thật'))}
      <section class="sd-card">${cardHeading('Thông báo', 'Tùy chọn dùng trong bản xem thử.')}
        <form data-dash-form="settings">
          <div class="sd-switch-list">${preferences.map(([name, title, detail]) => `<label class="sd-switch-row"><span><strong>${title}</strong><small>${detail}</small></span><input name="${name}" type="checkbox" role="switch"${state.data.settings[name] ? ' checked' : ''}></label>`).join('')}</div>
          <div class="sd-card-actions"><button class="sd-button sd-button-primary" type="submit">Lưu cài đặt</button></div>
        </form>
      </section>
      <section class="sd-card">${cardHeading('Bảo mật', 'Thử luồng đổi mật khẩu hoặc thoát khỏi bảng điều khiển.')}
        <div class="sd-card-actions">${actionButton('change-password', 'Đổi mật khẩu', { glyph: 'lock', variant: 'primary' })}${actionButton('logout', 'Đăng xuất', { glyph: 'logout', variant: 'quiet' })}</div>
      </section>
    </div>`;
  }

  function formField(label, name, value, options = {}) {
    const { type = 'text', autocomplete, max, wide = false, required = false, readOnly = false } = options;
    const id = `sd-form-${name}`;
    const attributes = `name="${name}" id="${id}"${required ? ' required' : ''}${max ? ` maxlength="${max}"` : ''}${autocomplete ? ` autocomplete="${autocomplete}"` : ''}${readOnly ? ' readonly' : ''}`;
    const control = type === 'textarea' ? `<textarea ${attributes} rows="3">${escapeHtml(value)}</textarea>`
      : type === 'password' ? `<span class="sd-password-field"><input ${attributes} type="password"><button type="button" data-dash-action="toggle-password" aria-controls="${id}" aria-label="Hiện ${label.toLowerCase()}">${icon('eye')}</button></span>`
        : `<input ${attributes} type="${type}"${type === 'file' ? ' accept="image/png,image/jpeg,image/webp"' : ` value="${escapeHtml(value)}"`}>`;
    return `<div class="sd-field${wide ? ' sd-field-wide' : ''}"><label for="${id}">${label}</label>${control}</div>`;
  }

  function selectField(label, name, value, options) {
    return `<div class="sd-field"><label for="sd-form-${name}">${label}</label><select name="${name}" id="sd-form-${name}" required>
      ${options.map(item => `<option value="${escapeHtml(item)}"${String(value) === item ? ' selected' : ''}>${escapeHtml(item)}</option>`).join('')}
    </select></div>`;
  }

  function modalHeader(title, description = '') {
    return `<header class="sd-dialog-header"><div><h2 id="sd-modal-title" class="sd-dialog-title">${escapeHtml(title)}</h2>${description ? `<p class="sd-dialog-copy">${escapeHtml(description)}</p>` : ''}</div><button type="button" class="sd-dialog-close" data-dash-close aria-label="Đóng">${icon('close')}</button></header>`;
  }

  function formDialog(title, kind, fields, description) {
    return `${modalHeader(title, description)}<form data-dash-form="${kind}">
      <div class="sd-form-grid">${fields}</div><p class="sd-form-error" data-dash-error role="alert" hidden></p>
      <div class="sd-card-actions"><button class="sd-button" type="button" data-dash-close>Hủy</button><button class="sd-button sd-button-primary" type="submit">Lưu thay đổi</button></div>
    </form>`;
  }

  function details(state, options) {
    const { type, id } = options;
    const allowedTypes = ['attempts', 'savedTests', 'classes', 'courses'];
    const entry = allowedTypes.includes(type) && state.data[type].find(item => item.id === id);
    if (!entry) return modalHeader('Chưa tìm thấy nội dung');

    const skill = skillName(state.data, entry.skill);
    let values;
    let action = '';
    if (type === 'attempts') {
      values = [['Kỹ năng', skill], ['Ngày làm', dateText(entry.date)], ['Điểm band', formatBand(entry.band)], ['Thời gian', `${entry.duration} phút`]];
    } else if (type === 'savedTests') {
      values = [['Kỹ năng', skill], ['Cấp độ', entry.level], ['Thời gian', `${entry.duration} phút`]];
      if (/^#lam-bai\/[a-z0-9-]+(?:\/(?:practice|exam))?$/.test(entry.href ?? '')) {
        action = `<a class="sd-button sd-button-primary" href="${entry.href}" data-dash-close>Mở bài luyện${icon('arrow')}</a>`;
      }
    } else if (type === 'classes') {
      values = [['Kỹ năng', skill], ['Giáo viên', entry.teacher], ['Thời gian', `${dateText(entry.date)} · ${entry.time}`], ['Trạng thái', statusLabels[entry.status]]];
    } else {
      values = [['Kỹ năng', skill], ['Giáo viên', entry.teacher], ['Tiến độ', `${entry.completedLessons} / ${entry.lessons} bài học`], ['Trạng thái', statusLabels[entry.status]]];
      if (entry.completedLessons < entry.lessons) {
        action = actionButton('next-lesson', 'Hoàn thành bài tiếp theo', { id: entry.id, glyph: 'check', variant: 'primary' });
      }
    }
    return `${modalHeader(entry.title, entry.description)}${definitions(values)}
      <div class="sd-card-actions"><button class="sd-button" type="button" data-dash-close>Đóng</button>${action}</div>`;
  }

  function confirmation(title, description, action, label, id) {
    return `${modalHeader(title, description)}<div class="sd-card-actions"><button class="sd-button" type="button" data-dash-close>Hủy</button>${actionButton(action, label, { id, variant: 'primary' })}</div>`;
  }

  function dialog(kind, state, options = {}) {
    const { data } = state;
    switch (kind) {
      case 'edit-profile':
        return formDialog('Chỉnh sửa hồ sơ', 'profile',
          formField('Họ và tên', 'name', data.profile.name, { required: true, max: 60, autocomplete: 'name', readOnly: Boolean(state.accountName) }) +
          formField('Email', 'email', data.profile.email, { required: true, type: 'email', max: 254, autocomplete: 'email' }) +
          formField('Số điện thoại', 'phone', data.profile.phone, { type: 'tel', max: 24, autocomplete: 'tel' }) +
          formField('Thành phố', 'city', data.profile.city, { max: 80, autocomplete: 'address-level2' }) +
          formField('Ảnh đại diện', 'avatar', '', { type: 'file', wide: true }) +
          formField('Giới thiệu', 'bio', data.profile.bio, { type: 'textarea', max: 280, wide: true }),
          state.accountName ? 'Họ và tên lấy từ tài khoản Bandstep.' : undefined);
      case 'edit-goal':
        return formDialog('Cập nhật mục tiêu IELTS', 'goal',
          selectField('Band mục tiêu', 'band', formatBand(data.goal.band), Array.from({ length: 15 }, (_, index) => (2 + index / 2).toFixed(1))) +
          formField('Ngày thi dự kiến', 'deadline', data.goal.deadline, { type: 'date', required: true }) +
          selectField('Hình thức thi', 'testType', data.goal.testType, ['IELTS Academic', 'IELTS General Training']));
      case 'change-password':
        return formDialog('Đổi mật khẩu', 'password',
          formField('Mật khẩu hiện tại', 'currentPassword', '', { type: 'password', autocomplete: 'off', required: true, wide: true, max: 128 }) +
          formField('Mật khẩu mới', 'newPassword', '', { type: 'password', autocomplete: 'off', required: true, max: 128 }) +
          formField('Nhập lại mật khẩu mới', 'confirmPassword', '', { type: 'password', autocomplete: 'off', required: true, max: 128 }),
          'Dùng mật khẩu thử, không nhập mật khẩu thật.');
      case 'detail':
        return details(state, options);
      case 'unsave': {
        const entry = data.savedTests.find(item => item.id === options.id);
        return confirmation('Bỏ lưu đề thi?', entry?.title, 'confirm-unsave', 'Bỏ lưu', options.id);
      }
      case 'logout':
        return confirmation('Đăng xuất khỏi bản xem thử?', 'Bạn sẽ trở về trang chủ Bandstep.', 'confirm-logout', 'Đăng xuất');
      default:
        return '';
    }
  }

  const sections = {
    overview, profile, goals, history, saved, settings,
    classes: state => studyList(state, 'classes'),
    courses: state => studyList(state, 'courses'),
  };

  function render(section, state) {
    return (sections[section] ?? overview)(state);
  }

  window.studentDashboardPanels = { render, dialog, icon, avatar };
})();
