(() => {
  const mount = document.getElementById('reference-header');
  if (!mount) return;

  const assets = './assets/__header';

  const menu = [
    {
      id: 'thu-vien', label: 'Thư viện', href: '#thu-vien', route: 'thu-vien',
      links: [
        ['IELTS Listening Tests', '#thu-vien/Listening'],
        ['IELTS Reading Tests', '#thu-vien/Reading'],
        ['IELTS Writing Tests', '#thu-vien/Writing'],
        ['IELTS Speaking Tests', '#thu-vien/Speaking'],
        ['IELTS Test Collection', '#thu-vien'],
        ['Lịch sử làm bài', '#lich-su', 'lich-su']
      ]
    },
    {
      id: 'tips', label: 'IELTS Tips', href: '#meo-luyen-thi', route: 'meo-luyen-thi',
      links: [
        ['Tin tức', '#thong-tin/tin-tuc'],
        ['Listening Tips', '#meo/don-dap-an-khi-nghe'],
        ['Reading Tips', '#meo/tim-bang-chung-khi-doc'],
        ['Speaking Tips', '#meo/luyen-noi-hai-phut'],
        ['Writing Tips', '#meo/lap-dan-y-writing'],
        ['IELTS Grammar', '#thong-tin/hoc-lieu'],
        ['Thông báo', '#thong-tin/tin-tuc']
      ]
    },
    {
      id: 'prep', label: 'IELTS Prep', href: '#thong-tin/chuan-bi-ielts',
      links: [
        ['IELTS AI Test', '#thong-tin/cham-bai'],
        ['Luyện thi IELTS Writing', '#thu-vien/Writing'],
        ['Luyện thi IELTS Speaking', '#thu-vien/Speaking'],
        ['Luyện thi IELTS Listening', '#thu-vien/Listening'],
        ['Luyện thi IELTS Reading', '#thu-vien/Reading'],
        ['Video bài giảng IELTS', '#thong-tin/hoc-lieu'],
        ['Đăng ký thi IELTS', '#thong-tin/dang-ky-thi']
      ]
    },
    {
      id: 'live', label: 'Lớp trực tuyến', href: '#lop-truc-tuyen', route: 'lop-truc-tuyen',
      links: [
        ['Listening', '#lop-truc-tuyen/Listening'],
        ['Reading', '#lop-truc-tuyen/Reading'],
        ['Speaking', '#lop-truc-tuyen/Speaking'],
        ['Writing', '#lop-truc-tuyen/Writing'],
        ['Study abroad', '#thong-tin/du-hoc'],
        ['Vocabulary', '#thong-tin/hoc-lieu']
      ]
    },
    {
      id: 'courses', label: 'IELTS Courses', href: '#thong-tin/khoa-hoc',
      links: [
        ['IELTS MasterClass', '#thong-tin/khoa-hoc'],
        ['IELTS Intensive Speaking & Writing', '#thong-tin/khoa-hoc'],
        ['Lịch khai giảng', '#thong-tin/khoa-hoc'],
        ['IELTS 1V1', '#thong-tin/khoa-hoc'],
        ['Lộ trình tự học', '#lo-trinh', 'lo-trinh']
      ]
    }
  ];

  const cities = [
    { label: 'Hà Nội', slug: 'ha-noi', centers: [
      'Cô Nancy IELTS', 'Cô Phạm Phương', 'IECV English',
      'Ms Giang Bích Ngọc', 'Thầy Hoàng Ngọc (M.A)', 'Tiếng Anh Cô Na'
    ] },
    { label: 'An Giang', slug: 'an-giang', centers: ['Tiếng Anh Cô Sinh'] },
    { label: 'Bắc Ninh', slug: 'bac-ninh', centers: [
      'EMASTER Language Academy', 'Ms. Huấn Nguyễn'
    ] },
    { label: 'Hưng Yên', slug: 'hung-yen', centers: ['Cô Thắm Đồng Hành'] },
    { label: 'Hải Phòng', slug: 'hai-phong', centers: [
      'ETA Education Center', 'Hệ thống Anh ngữ Quốc tế Sun Academy',
      'Mion English Kinh Môn', 'Ms Vũ Thị Thành Dinh'
    ] },
    { label: 'Nghệ An', slug: 'nghe-an', centers: ['LINGLOT Academy'] },
    { label: 'Ninh Bình', slug: 'ninh-binh', centers: ['Văn phòng tuyển sinh IELTS Nam Định'] }
  ];

  function menuItems(links) {
    return links.map(([label, href, route]) => `
      <li><a href="${href}"${route ? ` data-nav="${route}"` : ''}>${label}</a></li>
    `).join('');
  }

  function navigationGroup({ id, label, href, route, links }) {
    return `
      <li class="iot-nav-group" data-iot-hover>
        <div class="iot-nav-primary">
          <a class="iot-nav-link" href="${href}"${route ? ` data-nav="${route}"` : ''}>${label}</a>
          <button class="iot-nav-disclosure" type="button" aria-expanded="false"
            aria-controls="iot-nav-${id}" aria-label="Mở mục ${label}" data-iot-disclosure>
            <span class="iot-chevron" aria-hidden="true"></span>
          </button>
        </div>
        <ul class="iot-nav-submenu" id="iot-nav-${id}" hidden>${menuItems(links)}</ul>
      </li>
    `;
  }

  function languageMenu(id, className) {
    return `
      <div class="iot-language ${className}">
        <button class="iot-language-trigger" type="button" aria-label="Chọn ngôn ngữ, Tiếng Việt"
          data-iot-disclosure aria-expanded="false" aria-controls="${id}">
          <img class="iot-flag" src="${assets}/flag-vn.svg" width="24" height="24" alt="">
          <span class="iot-chevron" aria-hidden="true"></span>
        </button>
        <ul class="iot-nav-submenu" id="${id}" hidden>
          <li><a href="#thong-tin/ngon-ngu"><img class="iot-flag" src="${assets}/flag-gb.svg" width="21" height="21" alt=""> Tiếng Anh</a></li>
          <li><a href="#trang-chu" hreflang="vi" lang="vi"><img class="iot-flag" src="${assets}/flag-vn.svg" width="21" height="21" alt=""> Tiếng Việt</a></li>
          <li><a href="#thong-tin/ngon-ngu" lang="zh-Hans"><img class="iot-flag" src="${assets}/flag-cn.svg" width="21" height="21" alt=""> 中文</a></li>
        </ul>
      </div>
    `;
  }

  function accountMenu() {
    return `
      <div class="iot-user-menu" data-iot-user-menu hidden>
        <button class="iot-user-trigger" type="button" aria-expanded="false"
          aria-controls="iot-user-panel" data-iot-disclosure>
          <span class="iot-user-avatar bandstep-default-avatar" aria-hidden="true"></span>
          <span class="iot-user-name"></span>
          <span class="iot-chevron" aria-hidden="true"></span>
        </button>
        <div class="iot-user-panel" id="iot-user-panel" hidden>
          <ul class="iot-user-options" aria-label="Tài khoản của bạn">
            <li><a href="#hoc-vien" data-nav="hoc-vien">Dashboard học viên</a></li>
            <li><a href="#ho-so" data-nav="ho-so">Hồ sơ tài khoản</a></li>
            <li><a href="#lich-su" data-nav="lich-su">Lịch sử làm bài</a></li>
            <li><a href="#hoc-vien/saved">Đề thi đã lưu <small>(mẫu)</small></a></li>
            <li><a href="#lop-hoc-cua-toi" data-nav="lop-hoc-cua-toi">Lớp học của tôi</a></li>
            <li><a href="#hoc-vien/courses">Khóa học của tôi <small>(mẫu)</small></a></li>
            <li><a href="#cai-dat-tai-khoan" data-nav="cai-dat-tai-khoan">Cài đặt tài khoản</a></li>
            <li><button type="button" data-iot-logout>Đăng xuất</button></li>
          </ul>
          <p class="iot-user-error" role="status"></p>
        </div>
      </div>
    `;
  }

  function centerPicker() {
    const total = cities.reduce((count, city) => count + city.centers.length, 0);
    const cityButtons = cities.map(({ label, slug, centers }, index) => `
      <li><button type="button" data-iot-city="${slug}" aria-pressed="${index === 0}">
        <span>${label}</span><span class="iot-city-count">${centers.length}</span><span class="iot-chevron" aria-hidden="true"></span>
      </button></li>
    `).join('');
    const cityPanels = cities.map(({ label, slug, centers }, index) => `
      <div class="iot-center-panel" data-iot-city-panel="${slug}"${index ? ' hidden' : ''}>
        <p class="iot-branch-title">${label}</p>
        <ul>${menuItems(centers.map(name => [name, '#thong-tin/trung-tam']))}</ul>
        <a class="iot-branch-all" href="#thong-tin/trung-tam">Tất cả trung tâm</a>
      </div>
    `).join('');

    return `
      <div class="iot-centers">
        <button class="iot-centers-trigger" type="button" data-iot-disclosure aria-expanded="false" aria-controls="iot-branch-menu">
          <span class="iot-centers-shine" aria-hidden="true"></span>
          <img class="iot-centers-symbol" src="${assets}/branch-users.svg" width="20" height="16" alt="">
          <span class="iot-centers-label">Danh sách trung tâm</span>
          <span class="iot-centers-total">${total}</span>
          <img class="iot-centers-arrow" src="${assets}/branch-chevron.svg" width="11" height="6" alt="">
        </button>
        <div class="iot-center-flyout" id="iot-branch-menu" aria-label="Danh sách trung tâm" hidden>
          <div class="iot-center-cities">
            <ul>${cityButtons}</ul>
            <a class="iot-branch-all" href="#thong-tin/trung-tam">Tất cả tỉnh thành</a>
          </div>
          <div class="iot-center-panels">${cityPanels}</div>
        </div>
      </div>
    `;
  }

  mount.innerHTML = `
    <header class="iot-header site-header">
      <div class="iot-header-top">
        <div class="iot-header-shell iot-header-masthead">
          <a class="iot-brand iot-brand-desktop" href="#trang-chu" aria-label="Về trang chủ Bandstep">
            <span class="bandstep-home-brand"><img class="bandstep-home-mark" src="./assets/__header/bandstep-logo.png" width="58" height="58" alt=""><span>Bandstep<span class="bandstep-home-brand-caption">Luyện thi IELTS</span></span></span>
          </a>
          <a class="iot-brand iot-brand-mobile" href="#trang-chu" aria-label="Về trang chủ Bandstep">
            <img class="bandstep-home-mark" src="./assets/__header/bandstep-logo.png" width="36" height="36" alt="">
          </a>
          ${centerPicker()}
          <a class="iot-header-banner" id="promo-practice" href="#thu-vien/Reading" aria-label="Làm bài Reading thử, xem số câu đúng">
            <img class="bandstep-home-mark" src="./assets/__header/bandstep-logo.png" width="50" height="50" alt="">
            <span class="iot-banner-title"><span class="bandstep-reference-banner-title">Bạn đang ở band mấy?</span><span class="bandstep-home-banner-title">Thử sức với đề Reading</span></span>
            <span class="iot-banner-action">Làm bài ngay <span aria-hidden="true">➜</span></span>
          </a>
          ${languageMenu('iot-mobile-language', 'iot-language-mobile')}
          <div class="iot-user-mobile" data-iot-user-mobile hidden></div>
          <button class="menu-toggle iot-mobile-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Mở menu">
            <i class="iot-menu-icon" aria-hidden="true"></i><em>Menu</em>
          </button>
        </div>
      </div>
      <nav class="iot-main-nav" id="site-nav" aria-label="Điều hướng chính">
        <div class="iot-header-shell iot-nav-shell">
          <ul class="iot-nav-items">
            <li class="iot-nav-home"><a class="iot-nav-link" href="#trang-chu" data-nav="trang-chu" aria-label="Trang chủ"><i class="iot-home-icon" aria-hidden="true"></i></a></li>
            ${menu.map(navigationGroup).join('')}
            <li class="iot-nav-hsk"><a class="iot-nav-link" href="#thong-tin/hsk">HSK AI Test <span>NEW</span></a></li>
          </ul>
          <div class="iot-nav-account">
            ${languageMenu('iot-desktop-language', 'iot-language-desktop')}
            <a class="iot-nav-link" href="#dang-ky" data-nav="dang-ky" data-iot-guest>Đăng ký</a>
            <a class="iot-nav-link" href="#dang-nhap" data-nav="dang-nhap" data-iot-guest>Đăng nhập</a>
            ${accountMenu()}
          </div>
        </div>
      </nav>
    </header>
  `;

  const disclosures = [...mount.querySelectorAll('[data-iot-disclosure]')];
  const userMenu = mount.querySelector('[data-iot-user-menu]');
  const userTrigger = userMenu.querySelector('[data-iot-disclosure]');
  const userName = userMenu.querySelector('.iot-user-name');
  const logoutButton = userMenu.querySelector('[data-iot-logout]');
  const accountError = userMenu.querySelector('.iot-user-error');
  const guestLinks = mount.querySelectorAll('[data-iot-guest]');
  const desktopAccount = mount.querySelector('.iot-nav-account');
  const mobileAccount = mount.querySelector('[data-iot-user-mobile]');
  const mobileNav = window.matchMedia('(width < 992px)');

  function setDisclosure(trigger, isOpen) {
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    trigger.setAttribute('aria-expanded', String(isOpen));
    panel.hidden = !isOpen;
  }

  function closeDisclosures(except) {
    for (const trigger of disclosures) {
      if (trigger !== except && trigger.getAttribute('aria-expanded') === 'true') {
        setDisclosure(trigger, false);
      }
    }
  }

  function placeAccountMenu() {
    setDisclosure(userTrigger, false);
    if (mobileNav.matches) mobileAccount.append(userMenu);
    else desktopAccount.append(userMenu);
    mobileAccount.hidden = !mobileNav.matches || userMenu.hidden;
  }

  function showAccount(user) {
    const signedIn = Boolean(user);
    for (const link of guestLinks) link.hidden = signedIn;
    userMenu.hidden = !signedIn;
    desktopAccount.hidden = signedIn && mobileNav.matches;
    mobileAccount.hidden = !signedIn || !mobileNav.matches;
    if (!signedIn) {
      setDisclosure(userTrigger, false);
      accountError.textContent = '';
    }
    const name = user?.name || 'Tài khoản';
    userName.textContent = name;
    userTrigger.setAttribute('aria-label', `Mở mục tài khoản của ${name}`);
    userTrigger.title = name;
  }

  function updateAccountPlacement() {
    placeAccountMenu();
    showAccount(window.accountPages?.getCurrentUser());
  }

  mobileNav.addEventListener('change', updateAccountPlacement);
  window.addEventListener('bandstep:account-change', event => showAccount(event.detail.user));
  updateAccountPlacement();

  logoutButton.addEventListener('click', async () => {
    logoutButton.disabled = true;
    accountError.textContent = '';
    try {
      await window.accountPages.logout();
      closeDisclosures();
    } catch (error) {
      accountError.textContent = error.message || 'Chưa thể đăng xuất. Hãy thử lại.';
    } finally {
      logoutButton.disabled = false;
    }
  });

  function selectCity(slug) {
    for (const button of mount.querySelectorAll('[data-iot-city]')) {
      button.setAttribute('aria-pressed', String(button.dataset.iotCity === slug));
    }
    for (const panel of mount.querySelectorAll('[data-iot-city-panel]')) {
      panel.hidden = panel.dataset.iotCityPanel !== slug;
    }
  }

  mount.addEventListener('click', event => {
    const trigger = event.target.closest('[data-iot-disclosure]');
    if (trigger) {
      closeDisclosures(trigger);
      setDisclosure(trigger, trigger.getAttribute('aria-expanded') !== 'true');
      return;
    }

    const city = event.target.closest('[data-iot-city]');
    if (city) selectCity(city.dataset.iotCity);
    if (event.target.closest('a, .iot-mobile-toggle')) closeDisclosures();
  });

  for (const group of mount.querySelectorAll('[data-iot-hover]')) {
    const trigger = group.querySelector('[data-iot-disclosure]');
    group.querySelector('.iot-nav-link').addEventListener('pointerenter', () => {
      if (!window.matchMedia('(min-width: 992px) and (hover: hover)').matches) return;
      closeDisclosures(trigger);
      setDisclosure(trigger, true);
    });
    group.addEventListener('pointerleave', () => {
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      if (window.matchMedia('(min-width: 992px) and (hover: hover)').matches && !panel.contains(document.activeElement)) {
        setDisclosure(trigger, false);
      }
    });
  }

  mount.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const trigger = disclosures.find(button => button.getAttribute('aria-expanded') === 'true');
    if (!trigger) return;
    event.stopPropagation();
    setDisclosure(trigger, false);
    trigger.focus();
  });

  document.addEventListener('click', event => {
    if (!mount.contains(event.target)) closeDisclosures();
    else if (!userMenu.contains(event.target) && userTrigger.getAttribute('aria-expanded') === 'true') {
      setDisclosure(userTrigger, false);
    }
  });
  window.addEventListener('hashchange', () => closeDisclosures());
})();
