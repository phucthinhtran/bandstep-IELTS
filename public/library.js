(() => {
  const skills = ['Listening', 'Reading', 'Writing', 'Speaking'];
  const categories = ['Academic', 'General Training'];
  const coverColors = ['lilac', 'mint', 'peach', 'blue'];
  const assetPath = './assets/__library/';
  const usageCount = new Intl.NumberFormat('vi-VN');
  const allCollections = window.bandstepLibraryCollections ?? [];
  const pageSize = 5;
  const categoryLabels = ['Toàn bộ đề thi', 'Academic Test', 'General Training Test'];
  const categoryIcons = ['\ue98b', '\ue989', '\ue987'];
  const activeCategoryIcons = ['\ue98b', '\ue98a', '\ue908'];
  const skillIcons = ['\ue991', '\ue905', '\ue907', '\ue98e', '\ue98d'];

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]);
  }

  function searchKey(value) {
    return String(value ?? '').toLocaleLowerCase('vi').normalize('NFD')
      .replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd');
  }

  function routeFor(prefix, test, suffix = '') {
    return `#${prefix}/${encodeURIComponent(test.id)}${suffix}`;
  }

  function collectionLink(collection, entry) {
    const suffix = entry ? `/${encodeURIComponent(entry.slug)}` : '';
    return routeFor('bo-de', collection, suffix);
  }

  function card(test) {
    const coverColor = coverColors.includes(test.color) ? test.color : 'lilac';
    const skill = escapeHtml(test.skill);

    return `
      <article class="test-card">
        <a class="test-card-link" href="${routeFor('de', test)}">
          <div class="test-card-cover test-card-cover--${coverColor}">
            <span class="test-card-skill">${skill}</span>
            <span class="test-card-figure" aria-hidden="true"><i></i><i></i><i></i></span>
          </div>
          <div class="test-card-body">
            <p class="test-card-category">${escapeHtml(test.category)}</p>
            <h3>${escapeHtml(test.title)}</h3>
            <p class="test-card-summary"><span>${escapeHtml(test.minutes)} phút</span><span>${escapeHtml(test.level)}</span></p>
            <span class="test-card-action">Xem đề</span>
          </div>
        </a>
      </article>`;
  }

  function filterButtons(choices, labels, icons, filterName, selection) {
    return ['', ...choices].map((value, index) => {
      const icon = filterName === 'category'
        ? `<span class="library-filter-icon" aria-hidden="true">${icons[index]}</span><span class="library-filter-icon-active" aria-hidden="true">${activeCategoryIcons[index]}</span>`
        : `<span class="library-filter-icon" aria-hidden="true">${icons[index]}</span>`;
      return `<button type="button" class="library-filter" data-filter="${filterName}" data-value="${value}" aria-pressed="${value === selection}">${icon}<span>${labels[index]}</span></button>`;
    }).join('');
  }

  function breadcrumb() {
    return '<nav class="library-breadcrumb" aria-label="Đường dẫn trang"><a href="#trang-chu">Trang chủ</a><span aria-hidden="true">/</span><span aria-current="page">Thư viện đề thi IELTS</span></nav>';
  }

  function sidebar() {
    const readingTest = (window.practiceTests ?? []).find(test => test.skill === 'Reading');
    const link = readingTest ? routeFor('de', readingTest) : '#thu-vien/Reading';
    return `<aside class="library-sidebar" aria-label="Luyện IELTS"><a href="${link}"><img src="${assetPath}library-banner.png" width="300" height="600" alt="Còn cách 7.0 bao xa? Mở đề luyện Reading"></a></aside>`;
  }

  function catalogSidebar() {
    return `<aside class="library-sidebar" aria-label="Lộ trình IELTS">
      <a class="library-bandstep-banner" href="#lo-trinh">
        <img src="./assets/__header/bandstep-logo.png" alt="" width="54" height="54">
        <strong>Còn cách band mục tiêu bao xa?</strong>
        <span class="library-banner-scale" aria-hidden="true"><span>5.5</span><span>7.0</span></span>
        <span>Chọn kỹ năng cần cải thiện và lên lịch luyện tập.</span>
        <span class="library-banner-action">Xem lộ trình <span aria-hidden="true">→</span></span>
      </a>
    </aside>`;
  }

  function collectionRow(collection, entries) {
    return `<article class="library-volume">
      <div class="library-volume-book" aria-hidden="true">
        <span class="library-volume-back"></span>
        <span class="library-volume-pages"></span>
        <span class="library-volume-pages library-volume-pages-inner"></span>
        <div class="library-volume-front library-book-cover" data-tone="${escapeHtml(collection.tone)}">
          <span>Bandstep</span>
          <strong>IELTS</strong>
          <span>${escapeHtml(collection.category)}</span>
          <b>${escapeHtml(collection.year)}</b>
        </div>
      </div>
      <div class="library-volume-info">
        <h2><a class="library-volume-title-link" href="${collectionLink(collection)}">${escapeHtml(collection.title)}</a></h2>
        <div class="library-volume-items">${entries.map(entry => `<a href="${collectionLink(collection, entry)}" class="library-volume-item" aria-label="${escapeHtml(`${collection.title}, ${entry.title} · Xem thông tin tham khảo`)}">
          <strong>${escapeHtml(entry.title)}</strong><span>${usageCount.format(entry.count)} lượt làm mẫu</span>
        </a>`).join('')}</div>
      </div>
    </article>`;
  }

  function matchingCollections(selection, queryWords) {
    const collections = allCollections
      .filter(collection => !selection.category || collection.category === selection.category)
      .map(collection => ({
        collection,
        entries: collection.entries.filter(entry => {
          const terms = searchKey([collection.title, collection.category, collection.year, entry.title, ...entry.skills].join(' '));
          return (!selection.skill || entry.skills.includes(selection.skill))
            && queryWords.every(word => terms.includes(word));
        })
      }))
      .filter(group => group.entries.length);

    const latestFirst = (first, second) => second.collection.year - first.collection.year;
    const mostTaken = group => Math.max(...group.entries.map(entry => entry.count));
    const shortest = group => Math.min(...group.entries.map(entry => entry.minutes));
    const order = {
      latest: latestFirst,
      popular: (first, second) => mostTaken(second) - mostTaken(first) || latestFirst(first, second),
      title: (first, second) => first.collection.title.localeCompare(second.collection.title, 'vi'),
      shortest: (first, second) => shortest(first) - shortest(second) || latestFirst(first, second)
    };

    return collections.sort(order[selection.sort]);
  }

  function pagination(current, total) {
    if (total < 2) return '';
    const pages = Array.from({ length: total }, (_, index) => {
      const page = index + 1;
      return page === current
        ? `<span aria-label="Trang ${page}" aria-current="page">${page}</span>`
        : `<button type="button" data-page="${page}" aria-label="Trang ${page}">${page}</button>`;
    });
    return `<button type="button" data-page="${current - 1}" aria-label="Trang trước" ${current === 1 ? 'disabled' : ''}>←</button>
      ${pages.join('')}
      <button type="button" data-page="${current + 1}" aria-label="Trang sau" ${current === total ? 'disabled' : ''}>→</button>`;
  }

  function render(skill) {
    const root = document.getElementById('library-root');
    const selectedSkill = skills.find((name) => name.toLowerCase() === String(skill ?? '').toLowerCase());
    const defaultFilters = { skill: '', category: '', sort: 'latest', query: '', page: 1 };
    const selection = { ...defaultFilters, skill: selectedSkill ?? '' };

    root.innerHTML = `
      <div class="library-page library-catalog-view">
       <div class="container library-columns">
        <div class="library-main">
          <div class="library-top-row">${breadcrumb()}<button type="button" class="library-local-jump" data-local-jump>Luyện đề trên máy</button></div>
          <h1 class="library-page-title">Thư viện đề thi IELTS</h1>
          <div class="library-controls">
            <div class="library-filter-group library-category-filter" role="group" aria-label="Loại đề">${filterButtons(categories, categoryLabels, categoryIcons, 'category', selection.category)}</div>
            <div class="library-filter-group library-skill-filter" role="group" aria-label="Kỹ năng">${filterButtons(skills, ['All Skills', ...skills], skillIcons, 'skill', selection.skill)}</div>
            <div class="library-filter-row">
              <label class="library-search"><span class="library-sr-only">Tìm đề thi</span><input id="library-search" type="search" placeholder="Tìm đề thi…" autocomplete="off"><span class="library-search-icon" aria-hidden="true"></span></label>
              <label class="library-sort"><span class="library-sr-only">Sắp xếp</span><select id="library-sort">
                <option value="latest">Mới nhất</option>
                <option value="popular">Phổ biến</option>
                <option value="title">Tên A–Z</option>
                <option value="shortest">Ngắn nhất</option>
              </select></label>
            </div>
          </div>
          <section aria-label="Kết quả bộ đề" id="library-catalog" tabindex="-1">
            <p class="library-count" id="library-catalog-count" role="status"></p>
            <div class="library-catalog" id="library-collections"></div>
            <nav class="library-pagination" aria-label="Phân trang bộ đề" hidden></nav>
          </section>
          <section class="library-local-section" aria-labelledby="library-local-title">
            <h2 id="library-local-title" tabindex="-1">Luyện đề trên máy</h2>
            <p class="library-count" aria-live="polite" id="library-count"></p>
            <div class="library-grid" id="library-results"></div>
          </section>
        </div>
        ${catalogSidebar()}
       </div>
      </div>`;

    const searchInput = root.querySelector('#library-search');
    const sortInput = root.querySelector('#library-sort');
    const count = root.querySelector('#library-count');
    const grid = root.querySelector('#library-results');
    const catalog = root.querySelector('#library-catalog');
    const catalogCount = root.querySelector('#library-catalog-count');
    const collectionList = root.querySelector('#library-collections');
    const pageNav = root.querySelector('.library-pagination');

    function updateCatalog(queryWords) {
      const collections = matchingCollections(selection, queryWords);
      const totalPages = Math.max(1, Math.ceil(collections.length / pageSize));
      selection.page = Math.min(selection.page, totalPages);
      const offset = (selection.page - 1) * pageSize;
      const visible = collections.slice(offset, offset + pageSize);

      catalogCount.textContent = visible.length
        ? `Hiển thị ${offset + 1}–${offset + visible.length} / ${collections.length} bộ đề · Dữ liệu minh họa`
        : '0 bộ đề phù hợp';
      collectionList.innerHTML = visible.length
        ? visible.map(({ collection, entries }) => collectionRow(collection, entries)).join('')
        : `<div class="library-empty">
            <h2>Chưa tìm thấy bộ đề phù hợp</h2>
            <p>Thử từ khóa khác hoặc xóa bộ lọc.</p>
            <button type="button" class="library-button" data-reset-filters>Xóa bộ lọc</button>
          </div>`;
      pageNav.hidden = totalPages < 2;
      pageNav.innerHTML = pagination(selection.page, totalPages);
    }

    function updateResults() {
      const queryWords = searchKey(selection.query).trim().split(/\s+/).filter(Boolean);
      const matches = (window.practiceTests ?? []).filter((test) => {
        const availableText = searchKey([test.title, test.skill, test.category, test.description, test.level].join(' '));
        return (!selection.skill || test.skill === selection.skill)
          && (!selection.category || test.category === selection.category)
          && queryWords.every((word) => availableText.includes(word));
      });

      if (selection.sort === 'title') {
        matches.sort((first, second) => first.title.localeCompare(second.title, 'vi'));
      } else if (selection.sort === 'shortest') {
        matches.sort((first, second) => first.minutes - second.minutes);
      } else {
        matches.sort((first, second) => second.date.localeCompare(first.date));
      }

      updateCatalog(queryWords);
      count.textContent = `${matches.length} đề phù hợp`;
      grid.innerHTML = matches.length ? matches.map(card).join('') : `
        <div class="library-empty">
          <h2>Chưa tìm thấy đề phù hợp</h2>
          <p>Hãy thử từ khóa khác hoặc bỏ bộ lọc để xem toàn bộ đề.</p>
          <button type="button" class="library-button" data-reset-filters>Xóa bộ lọc</button>
        </div>`;

      root.querySelectorAll('[data-filter]').forEach((button) => {
        button.setAttribute('aria-pressed', String(selection[button.dataset.filter] === button.dataset.value));
      });
    }

    root.onclick = (event) => {
      const filter = event.target.closest('[data-filter]');
      if (filter) {
        selection[filter.dataset.filter] = filter.dataset.value;
        selection.page = 1;
        updateResults();
      }

      if (event.target.closest('[data-reset-filters]')) {
        Object.assign(selection, defaultFilters);
        searchInput.value = '';
        sortInput.value = defaultFilters.sort;
        updateResults();
        searchInput.focus();
      }

      const page = event.target.closest('[data-page]:enabled');
      if (page) {
        selection.page = Number(page.dataset.page);
        updateResults();
        catalog.focus();
      }

      if (event.target.closest('[data-local-jump]')) {
        root.querySelector('#library-local-title').focus();
      }
    };

    searchInput.addEventListener('input', () => {
      selection.query = searchInput.value;
      selection.page = 1;
      updateResults();
    });

    sortInput.addEventListener('change', () => {
      selection.sort = sortInput.value;
      selection.page = 1;
      updateResults();
    });

    updateResults();
  }

  function collectionPage(root, title, content) {
    root.innerHTML = `
      <div class="library-page">
        <div class="container library-columns">
          <div class="library-main">
            <div class="library-top-row"><nav class="library-breadcrumb" aria-label="Đường dẫn trang"><a href="#trang-chu">Trang chủ</a><span aria-hidden="true">/</span><a href="#thu-vien">Thư viện đề</a></nav></div>
            <h1 class="library-page-title">${escapeHtml(title)}</h1>
            ${content}
          </div>
          ${catalogSidebar()}
        </div>
      </div>`;
  }

  function showCollection(collectionId, entryId) {
    const root = document.getElementById('library-root');
    root.onclick = null;

    if (!collectionId) {
      collectionPage(root, 'Danh mục bộ đề tham khảo', `
        <p class="library-catalog-note">Danh mục minh họa theo năm và loại đề. Chọn một bộ đề để xem thông tin.</p>
        <div class="library-catalog">${allCollections.map(collection => collectionRow(collection, collection.entries)).join('')}</div>`);
      return;
    }

    const group = allCollections.find(collection => collection.id === collectionId);
    const collection = group ?? allCollections.find(item => item.entries.some(entry => entry.slug === collectionId));
    const entrySlug = entryId ?? (group ? undefined : collectionId);
    const entry = collection?.entries.find(item => item.slug === entrySlug);
    if (!collection || (entrySlug && !entry)) {
      collectionPage(root, 'Bộ đề này chưa có trong danh mục', `
        <div class="library-empty"><p>Bạn có thể chọn một bộ đề khác hoặc làm các bài luyện có sẵn.</p>
          <a class="library-button" href="#bo-de">Mở danh mục tham khảo</a>
          <a class="library-more" href="#thu-vien">Về thư viện đề</a></div>`);
      return;
    }

    const title = entry ? `${collection.title} · ${entry.title}` : collection.title;
    const practiceTests = (window.practiceTests ?? []).filter(test => test.category === collection.category);
    collectionPage(root, title, `
      <section class="library-detail-panel" aria-labelledby="library-collection-info">
        <h2 id="library-collection-info">${escapeHtml(collection.category)} · Dữ liệu minh họa</h2>
        <p>Câu hỏi và đáp án của bộ đề sẽ được bổ sung sau. Bạn có thể xem các bài luyện Bandstep cùng loại bên dưới.</p>
        ${entry ? `<p>${escapeHtml(entry.skills.join(' · '))} · ${usageCount.format(entry.minutes)} phút · ${usageCount.format(entry.count)} lượt làm mẫu</p>
          <a class="library-more" href="${collectionLink(collection)}">Xem các mục khác của bộ đề</a>` : ''}
      </section>
      ${entry ? '' : collectionRow(collection, collection.entries)}
      <section class="library-local-section" aria-labelledby="library-collection-practice">
        <h2 id="library-collection-practice">Luyện đề trên máy</h2>
        <p class="library-count">Bài luyện tự biên soạn theo dạng ${escapeHtml(collection.category)}.</p>
        ${practiceTests.length ? `<div class="library-grid">${practiceTests.map(card).join('')}</div>` : '<p>Chưa có bài luyện nào cho loại đề này.</p>'}
      </section>`);
  }

  function showTest(id) {
    const root = document.getElementById('library-root');
    const test = (window.practiceTests ?? []).find((entry) => entry.id === id);
    root.onclick = null;

    if (!test) {
      root.innerHTML = `<div class="container library-content"><div class="library-empty">
        <h1>Không tìm thấy đề này</h1>
        <p>Bạn có thể chọn một đề khác trong thư viện.</p>
        <a class="library-button" href="#thu-vien">Mở thư viện đề</a>
      </div></div>`;
      return;
    }

    const totalQuestions = test.sections.reduce((total, section) => total + section.questions.length, 0);
    const review = ['Reading', 'Listening'].includes(test.skill) ? 'xem lại đáp án' : 'đối chiếu với bài mẫu';
    const questionLabel = ['Writing', 'Speaking'].includes(test.skill) ? 'yêu cầu' : 'câu hỏi';
    const coverColor = coverColors.includes(test.color) ? test.color : 'lilac';
    const skillIcon = skillIcons[skills.indexOf(test.skill) + 1] ?? skillIcons[0];

    root.innerHTML = `
      <div class="library-page">
       <div class="container library-columns">
        <div class="library-main">
          <div class="library-top-row"><nav class="library-breadcrumb" aria-label="Đường dẫn trang"><a href="#trang-chu">Trang chủ</a><span aria-hidden="true">/</span><a href="#thu-vien">Bộ sưu tập</a><span aria-hidden="true">/</span><span aria-current="page">${escapeHtml(test.title)}</span></nav></div>
          <div class="library-detail-hero">
            <div class="test-card-cover library-detail-cover test-card-cover--${coverColor}" aria-hidden="true">
              <span class="test-card-skill">${escapeHtml(test.skill)}</span>
              <span class="test-card-figure"><i></i><i></i><i></i></span>
            </div>
            <div>
              <h1>${escapeHtml(test.title)}</h1>
              <p class="library-test-type">${escapeHtml(test.category)} · ${escapeHtml(test.skill)}</p>
              <p>${escapeHtml(test.description)}</p>
              <ul class="library-test-stats" aria-label="Thông tin đề thi">
                <li><strong>${escapeHtml(test.minutes)} phút</strong></li>
                <li><strong>${test.sections.length} phần</strong></li>
                <li><strong>${totalQuestions} ${questionLabel}</strong></li>
                <li>${escapeHtml(test.level)}</li>
              </ul>
            </div>
          </div>
          <section class="library-detail-panel" aria-labelledby="library-mode-title">
            <h2 id="library-mode-title">${escapeHtml(test.skill)}</h2>
            <div class="library-modes" data-library-skill="${escapeHtml(test.skill)}">
              <div class="library-mode">
                <h3><span class="library-filter-icon" aria-hidden="true">${skillIcon}</span>Luyện tập</h3><p>Làm từng phần và ${review} sau khi nộp.</p>
                <a class="library-button" href="${routeFor('lam-bai', test, '/practice')}">Bắt đầu luyện tập</a>
              </div>
              <div class="library-mode">
                <h3><span class="library-filter-icon" aria-hidden="true">${skillIcon}</span>Thi mô phỏng</h3><p>Hệ thống tự nộp bài khi hết giờ.</p>
                <a class="library-button" href="${routeFor('lam-bai', test, '/simulation')}">Bắt đầu thi</a>
              </div>
            </div>
          </section>
          <section class="library-detail-panel" aria-labelledby="library-sections-title">
            <h2 id="library-sections-title">Nội dung đề</h2>
            <ul class="library-section-list">
              ${test.sections.map((section) => `<li><span>${escapeHtml(section.title)}</span><span>${section.questions.length} ${questionLabel}</span></li>`).join('')}
            </ul>
            <p class="library-note">Bài luyện tự biên soạn theo dạng câu hỏi IELTS.</p>
          </section>
        </div>
        ${sidebar()}
       </div>
      </div>`;
  }

  window.practiceLibrary = { render, showCollection, showTest, card };
})();
