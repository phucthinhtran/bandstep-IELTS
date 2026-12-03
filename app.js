(() => {
  const views = {
    home: document.getElementById('home-view'),
    library: document.getElementById('library-root'),
    room: document.getElementById('room-root'),
    resources: document.getElementById('resource-view')
  };
  const nav = document.getElementById('site-nav');
  const menuToggle = document.querySelector('.menu-toggle');
  const promoPractice = document.getElementById('promo-practice');
  const main = document.getElementById('main-content');
  const footerContact = document.getElementById('lien-he-bandstep');

  const tips = [
    {
      id: 'don-dap-an-khi-nghe', skill: 'Listening', title: 'Đoán dạng đáp án trước khi nghe',
      summary: 'Dùng từ đứng trước và sau chỗ trống để biết mình cần nghe tên, số hay danh từ.',
      points: [
        ['Đọc câu hỏi trước', 'Gạch dưới từ khóa và đọc giới hạn từ. Với “the tour starts at ___”, bạn có thể chuẩn bị nghe một mốc giờ.'],
        ['Chú ý đoạn người nói đổi ý', 'Nếu bạn nghe “Thursday, actually Friday”, thông tin cần ghi là Friday. Luyện nhận ra những cụm như actually, instead và sorry.'],
        ['Kiểm tra sau mỗi lượt', 'Xem lại chỗ điền số nhiều, ngày giờ và chính tả. Ghi lại câu bạn nghe nhầm rồi thử nghe lại một lần.']
      ]
    },
    {
      id: 'tim-bang-chung-khi-doc', skill: 'Reading', title: 'Tìm bằng chứng cho từng đáp án',
      summary: 'Đánh dấu câu chứa thông tin và dùng nó để phân biệt False với Not Given.',
      points: [
        ['Xem câu hỏi trước', 'Đọc câu hỏi và nhận ra từ có thể xuất hiện dưới dạng tương đương. Ví dụ, reduce có thể được diễn đạt là cut down on.'],
        ['Đọc cả câu chứa từ khóa', 'Câu lân cận đôi khi chứa điều kiện hoặc ngoại lệ. Đối chiếu ý của cả câu hỏi với đoạn văn trước khi chọn.'],
        ['Phân biệt False và Not Given', 'Chọn False khi đoạn văn cho biết điều ngược lại. Chọn Not Given khi thông tin cần để kết luận vắng mặt trong bài.']
      ]
    },
    {
      id: 'lap-dan-y-writing', skill: 'Writing', title: 'Lập dàn ý Writing Task 2',
      summary: 'Dành vài phút xác định yêu cầu đề, quan điểm và ví dụ trước khi viết.',
      points: [
        ['Xác định phần cần trả lời', 'Nếu đề yêu cầu thảo luận hai quan điểm và nêu ý kiến, hãy dành chỗ trong dàn ý cho cả ba phần.'],
        ['Chọn ví dụ hỗ trợ lập luận', 'Mỗi đoạn thân bài nên có một ý chính và giải thích cụ thể. Ví dụ nên làm sáng tỏ lý do của bạn.'],
        ['Đọc lại trước khi nộp', 'So lại quan điểm trong mở bài và kết luận, kiểm tra câu dài, cách dùng thì và số ít hoặc số nhiều.']
      ]
    },
    {
      id: 'luyen-noi-hai-phut', skill: 'Speaking', title: 'Chuẩn bị Speaking Part 2 trong một phút',
      summary: 'Ghi vài từ khóa để theo được mạch kể khi nói trong hai phút.',
      points: [
        ['Chọn tình huống dễ nhớ', 'Ưu tiên một ví dụ thực tế mà bạn có thể kể lại với những chi tiết cụ thể về người, nơi chốn và thời gian.'],
        ['Ghi từ khóa ngắn', 'Viết một ý cho mở đầu, hai chi tiết cho phần giữa và một cảm nhận ở cuối.'],
        ['Nghe lại và sửa một lỗi', 'Tự ghi âm rồi chọn một điểm để sửa trong lần nói sau, chẳng hạn đoạn bị ngập ngừng hoặc từ bị lặp.']
      ]
    }
  ];

  const plan = [
    ['Chọn kỹ năng cần cải thiện', 'Làm một đề ngắn để tìm các dạng câu hỏi bạn thường bỏ qua hoặc hay sai.', '#thu-vien', 'Chọn đề luyện'],
    ['Ôn Listening', 'Xem chỗ trống trước khi nghe, kiểm tra những từ có thể viết sai rồi nghe lại phần mình bỏ lỡ.', '#thu-vien/Listening', 'Luyện Listening'],
    ['Ôn Reading', 'Tìm câu làm bằng chứng cho mỗi đáp án và ghi lại cách bài đọc diễn đạt lại từ khóa.', '#thu-vien/Reading', 'Luyện Reading'],
    ['Ôn Writing', 'Lập dàn ý cho một đề, viết bài và đối chiếu với bài mẫu để kiểm tra cách triển khai ý.', '#thu-vien/Writing', 'Luyện Writing'],
    ['Ôn Speaking', 'Ghi âm phần trả lời, nghe lại và chọn một chỗ để nói rõ hơn trong lượt tiếp theo.', '#thu-vien/Speaking', 'Luyện Speaking'],
    ['Làm bài có đếm ngược', 'Chọn một đề, mở chế độ thi mô phỏng và làm trong thời gian được giao.', '#thu-vien', 'Chọn đề thi mô phỏng'],
    ['Xem lại tiến độ', 'Mở lịch sử, chọn một bài gần đây và lên kế hoạch luyện lại hai dạng câu còn yếu.', '#lich-su', 'Xem lịch sử']
  ];

  const localTopics = {
    'chuan-bi-ielts': {
      title: 'Chuẩn bị thi IELTS',
      description: 'Chọn một kỹ năng để luyện riêng hoặc làm đề mô phỏng có đồng hồ đếm ngược.',
      links: [['#thu-vien', 'Chọn đề luyện'], ['#lo-trinh', 'Xem lộ trình 7 ngày'], ['#meo-luyen-thi', 'Đọc mẹo luyện thi']]
    },
    'cham-bai': {
      title: 'Xem lại và tự đánh giá bài làm',
      description: 'Listening và Reading có kết quả từng câu. Bạn có thể đối chiếu Writing với bài mẫu và nghe lại bản ghi Speaking trong phiên luyện. Chấm bằng AI hoặc giám khảo chưa có trên website này.',
      links: [['#lich-su', 'Xem kết quả đã lưu'], ['#thu-vien/Writing', 'Luyện Writing'], ['#thu-vien/Speaking', 'Luyện Speaking']]
    },
    'khoa-hoc': {
      title: 'Khóa học và lộ trình',
      description: 'Bạn có thể dùng lộ trình 7 ngày để ôn bốn kỹ năng. Website chưa có hệ thống ghi danh khóa học hoặc học với giáo viên.',
      links: [['#lo-trinh', 'Bắt đầu lộ trình 7 ngày'], ['#thu-vien', 'Chọn một đề để luyện']]
    },
    'dang-ky-thi': {
      title: 'Chuẩn bị trước kỳ thi',
      description: 'Website này dành cho luyện tập cá nhân và chưa có chức năng đặt lịch thi IELTS chính thức. Bạn có thể làm bài có đếm ngược để tập quản lý thời gian.',
      links: [['#thu-vien', 'Chọn đề thi mô phỏng'], ['#lo-trinh', 'Lên lịch tự luyện']]
    },
    'hoc-lieu': {
      title: 'Học liệu tự luyện',
      description: 'Kho đề cục bộ có bài luyện Academic và General Training cho bốn kỹ năng. Bạn có thể mở bài mẫu Writing, transcript Listening và hướng dẫn theo kỹ năng.',
      links: [['#thu-vien', 'Xem kho đề'], ['#meo-luyen-thi', 'Đọc bài hướng dẫn']]
    },
    'trung-tam': {
      title: 'Thông tin trung tâm',
      description: 'Danh sách trung tâm trên đầu trang là thông tin tham khảo từ giao diện mẫu. Website cá nhân này chưa có hệ thống quản lý trung tâm hay đặt lịch hẹn.',
      links: [['#trang-chu', 'Về trang chủ'], ['#thu-vien', 'Luyện đề trên máy']]
    },
    'lien-he': {
      title: 'Liên hệ',
      description: 'Website cá nhân này chưa có hộp thư liên hệ. Các thao tác luyện đề và tạo hồ sơ đều thực hiện ngay trong trình duyệt.',
      links: [['#ho-so', 'Mở hồ sơ trên máy'], ['#trang-chu', 'Về trang chủ']]
    },
    'tin-tuc': {
      title: 'Tin tức và bài hướng dẫn',
      description: 'Các thẻ tin tức trên trang chủ là nội dung tham khảo. Bản cá nhân chưa có mục tin cập nhật tự động, nhưng đã có hướng dẫn tự luyện theo từng kỹ năng.',
      links: [['#meo-luyen-thi', 'Đọc bài hướng dẫn'], ['#our-news-title', 'Về mục tin trên trang chủ']]
    },
    'doi-tac': {
      title: 'Thông tin tham khảo về đối tác',
      description: 'Thông tin đối tác hiển thị theo mẫu tham khảo. Website cá nhân này phục vụ việc tự luyện IELTS.',
      links: [['#trang-chu', 'Về trang chủ']]
    },
    'chinh-sach': {
      title: 'Dữ liệu trên website cá nhân',
      description: 'Tài khoản và lịch lớp được lưu tại máy chạy Bandstep. Bản nháp và lịch sử bài luyện lưu trong trình duyệt bạn dùng.',
      links: [['#ho-so', 'Xem hồ sơ trên máy'], ['#lich-su', 'Xem lịch sử làm bài']]
    },
    'dieu-khoan': {
      title: 'Điều khoản sử dụng Bandstep IELTS',
      description: 'Bandstep phục vụ luyện tập IELTS cá nhân. Khi tạo tài khoản, bạn đồng ý giữ riêng mật khẩu và tôn trọng người học khác trong lớp trực tuyến. Email hoặc số điện thoại đã nhập dùng để đăng nhập và được ghi nhận là chưa xác minh.',
      links: [['#dang-ky', 'Về trang đăng ký'], ['#thong-tin/chinh-sach', 'Xem thông tin lưu trữ dữ liệu']]
    },
    'du-hoc': {
      title: 'Thông tin du học',
      description: 'Website cá nhân này chưa có hồ sơ du học hay dịch vụ tư vấn. Bạn có thể dùng kho đề để chuẩn bị phần tiếng Anh.',
      links: [['#thu-vien', 'Mở kho đề IELTS']]
    },
    'hsk': {
      title: 'Luyện thi HSK',
      description: 'Bản cá nhân hiện có kho đề IELTS. Nội dung luyện HSK chưa được thêm.',
      links: [['#thu-vien', 'Mở kho đề IELTS']]
    },
    'ngon-ngu': {
      title: 'Ngôn ngữ giao diện',
      description: 'Giao diện hiện có tiếng Việt. Các bài luyện IELTS giữ nội dung câu hỏi tiếng Anh.',
      links: [['#trang-chu', 'Tiếp tục bằng tiếng Việt']]
    }
  };

  const profilePages = {
    'dang-ky': { title: 'Tạo tài khoản', mode: 'register' },
    'dang-nhap': { title: 'Đăng nhập', mode: 'select' },
    'quen-mat-khau': { title: 'Khôi phục mật khẩu', mode: 'recovery' },
    'ho-so': { title: 'Tài khoản của tôi', mode: 'profile' },
    'cai-dat-tai-khoan': { title: 'Cài đặt tài khoản', mode: 'settings' }
  };
  const localProfiles = {
    'dang-ky-ho-so': 'register',
    'chon-ho-so': 'select',
    'ho-so-tren-may': 'profile'
  };
  const liveClassPages = {
    'lop-truc-tuyen': { title: 'Lớp trực tuyến', view: 'list' },
    'lop-hoc-cua-toi': { title: 'Lớp học của tôi', view: 'mine' },
    'lop': { title: 'Chi tiết lớp', view: 'detail' },
    'phong': { title: 'Phòng học trực tuyến', view: 'room' },
    'tao-lop': { title: 'Tạo lớp trực tuyến', view: 'create' }
  };

  function tipCard(tip) {
    return `<a class="tip-card" href="#meo/${tip.id}"><small>${tip.skill}</small><strong>${tip.title}</strong><span>${tip.summary}</span></a>`;
  }

  function connectReadingBanner() {
    const readingTest = window.practiceTests.filter(test => test.skill === 'Reading')
      .sort((first, second) => second.date.localeCompare(first.date))[0];
    if (readingTest && promoPractice) promoPractice.href = `#lam-bai/${readingTest.id}/practice`;
  }

  async function refreshHomeClasses() {
    const target = document.getElementById('home-live-classes');
    if (!target || !/^https?:$/.test(location.protocol)) return;

    try {
      const response = await fetch('/api/classes', { cache: 'no-store', signal: AbortSignal.timeout(5_000) });
      if (!response.ok) return;
      const { classes } = await response.json();
      const available = classes.filter(lesson => lesson.status !== 'ended').slice(0, 3);
      if (!available.length) {
        const notice = document.createElement('p');
        notice.textContent = 'Chưa có buổi học sắp tới. Mở lịch lớp để xem hoặc tạo buổi học.';
        target.replaceChildren(notice);
        return;
      }

      const formatter = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
      const cards = available.map(lesson => {
        const link = document.createElement('a');
        const heading = document.createElement('strong');
        const status = document.createElement('span');
        const time = document.createElement('time');
        link.href = `#lop/${encodeURIComponent(lesson.id)}`;
        link.className = 'home-live-card';
        heading.textContent = lesson.title;
        status.textContent = `${lesson.skill} · ${lesson.status === 'live' ? 'Đang diễn ra' : 'Sắp diễn ra'}`;
        time.dateTime = lesson.startsAt;
        time.textContent = formatter.format(new Date(lesson.startsAt));
        link.append(status, heading, time);
        return link;
      });
      target.replaceChildren(...cards);
    } catch {
      // Trang lịch lớp hiển thị chi tiết nếu máy chủ chưa sẵn sàng.
    }
  }

  function renderTips() {
    views.resources.innerHTML = `<section class="container resource-page">
      <h1>Mẹo luyện thi IELTS</h1>
      <p>Cách đọc đề, quản lý thời gian và xem lại lỗi ở từng kỹ năng.</p>
      <div class="tip-grid">${tips.map(tipCard).join('')}</div>
    </section>`;
  }

  function renderArticle(tip) {
    views.resources.innerHTML = `<article class="container resource-page">
      <a class="resource-back" href="#meo-luyen-thi">Tất cả mẹo luyện thi</a>
      <h1>${tip.title}</h1><p>${tip.summary}</p>
      <div class="article-body">
        ${tip.points.map(([title, description]) => `<h2>${title}</h2><p>${description}</p>`).join('')}
        <a class="button button-primary" href="#thu-vien/${tip.skill}">Áp dụng với một đề ${tip.skill}</a>
      </div>
    </article>`;
  }

  function renderPlan() {
    views.resources.innerHTML = `<section class="container resource-page">
      <h1>Lộ trình ôn IELTS trong 7 ngày</h1>
      <p>Mỗi ngày tập trung vào một mục tiêu. Bạn có thể lặp lại những ngày cần thêm thời gian.</p>
      <ol class="study-plan">${plan.map(([title, description, href, label], index) => `
        <li><span class="study-day">Ngày ${index + 1}</span><h2>${title}</h2><p>${description}</p><a href="${href}">${label}</a></li>`).join('')}
      </ol>
    </section>`;
  }

  function renderMissing(title, label, link) {
    views.resources.innerHTML = `<section class="container resource-page">
      <h1>${title}</h1><a class="button button-outline" href="${link}">${label}</a>
    </section>`;
  }

  function renderTopic(topic) {
    views.resources.innerHTML = `<section class="container resource-page local-topic">
      <a class="resource-back" href="#trang-chu">Trang chủ</a>
      <h1>${topic.title}</h1>
      <p>${topic.description}</p>
      <div class="hero-actions">${topic.links.map(([href, label], index) => `
        <a class="button ${index === 0 ? 'button-primary' : 'button-outline'}" href="${href}">${label}</a>`).join('')}
      </div>
    </section>`;
  }

  function connectConsultationForm() {
    const form = document.getElementById('bandstep-consult-form');
    const section = form.closest('section');
    const controls = form.elements;
    const status = section.querySelector('#consult-status');
    const counter = section.querySelector('#consult-words');
    const limits = {
      VN: { code: '84', pattern: /^(?:0)?[35789]\d{8}$/ },
      US: { code: '1', pattern: /^\d{10}$/ },
      GB: { code: '44', pattern: /^(?:0)?\d{10}$/ },
      AU: { code: '61', pattern: /^(?:0)?\d{9}$/ },
      SG: { code: '65', pattern: /^\d{8}$/ },
      JP: { code: '81', pattern: /^(?:0)?\d{9,10}$/ },
      KR: { code: '82', pattern: /^(?:0)?\d{8,10}$/ }
    };
    const maxWords = 500;
    const wordCount = () => controls.message.value.trim().split(/\s+/u).filter(Boolean).length;

    function validPhone(input) {
      const rule = limits[controls.country.value];
      const compact = input.replace(/[\s().-]/gu, '');
      if (compact.startsWith('+')) {
        return compact.startsWith(`+${rule.code}`) && rule.pattern.test(compact.slice(rule.code.length + 1));
      }
      return rule.pattern.test(compact);
    }

    const validators = {
      role: value => value ? '' : 'Hãy chọn một vai trò.',
      name: value => value ? '' : 'Hãy nhập họ và tên.',
      email: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value) && !controls.email.validity.typeMismatch
        ? '' : 'Hãy nhập địa chỉ email hợp lệ.',
      phone: value => validPhone(value) ? '' : 'Hãy nhập số điện thoại hợp lệ theo mã quốc gia đã chọn.',
      message: () => {
        const count = wordCount();
        if (!count) return 'Hãy nhập nội dung tin nhắn.';
        return count > maxWords ? 'Tin nhắn tối đa 500 từ. Hãy rút gọn nội dung.' : '';
      }
    };

    function validate(name) {
      const field = controls.namedItem(name);
      const message = validators[name](field.value.trim());
      const error = section.querySelector(`#consult-${name}-error`);
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
      error.textContent = message;
      error.hidden = !message;
      return !message;
    }

    function updateCounter() {
      const count = wordCount();
      counter.textContent = `${count} / ${maxWords} từ`;
      counter.toggleAttribute('data-over-limit', count > maxWords);
      if (count > maxWords || controls.message.hasAttribute('aria-invalid')) validate('message');
    }

    function clearStatus(event) {
      status.textContent = '';
      const field = event.target;
      if (field === controls.message) updateCounter();
      const name = field === controls.country ? 'phone' : field.name;
      if (Object.hasOwn(validators, name) && controls.namedItem(name).hasAttribute('aria-invalid')) validate(name);
    }

    form.addEventListener('input', clearStatus);
    form.addEventListener('change', clearStatus);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const invalid = Object.keys(validators).filter(name => !validate(name));
      if (invalid.length) {
        status.textContent = 'Hãy kiểm tra các trường được đánh dấu.';
        controls.namedItem(invalid[0]).focus();
        return;
      }
      status.textContent = 'Thông tin hợp lệ. Chức năng gửi đang chờ tích hợp. Dữ liệu chưa được gửi hoặc lưu.';
    });

    updateCounter();
    form.querySelector('button[type="submit"]').disabled = false;
  }

  function connectContactDetails(section, openZalo) {
    const config = window.bandstepContactConfig;
    section.querySelectorAll('[data-contact-field]').forEach(element => {
      element.textContent = config[element.dataset.contactField];
    });

    const list = section.querySelector('[data-social-list]');
    const status = section.querySelector('[data-social-status]');
    const template = document.getElementById('bandstep-social-links');
    list.append(template.content.cloneNode(true));
    list.querySelector('[data-zalo-entry]').addEventListener('click', openZalo);
    list.querySelectorAll('[data-social]').forEach(button => {
      button.addEventListener('click', () => {
        const channel = config.channels[button.dataset.social];
        if (channel.url) window.location.assign(channel.url);
        else status.textContent = `Kênh ${channel.label} đang chờ cấu hình.`;
      });
    });
  }

  function connectHomeShortcuts() {
    const shortcuts = views.home.querySelector('.bandstep-quick');
    const topButton = shortcuts.querySelector('.bandstep-quick__top');
    const zaloButton = shortcuts.querySelector('.bandstep-quick__zalo');
    const dialog = views.home.querySelector('.bandstep-quick-dialog');
    const dialogContact = dialog.querySelector('a');
    const contactSection = document.getElementById('contact-card');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function updateTopButton() {
      topButton.hidden = window.scrollY < 400 && document.activeElement !== topButton;
    }

    function focusContact() {
      contactSection.focus({ preventScroll: true });
      if (window.location.hash === '#contact-card') contactSection.scrollIntoView();
    }

    function openZalo() {
      const channel = window.bandstepContactConfig.channels.zalo;
      if (channel.url) window.location.assign(channel.url);
      else dialog.showModal();
    }

    window.addEventListener('scroll', updateTopButton, { passive: true });
    topButton.addEventListener('blur', updateTopButton);
    topButton.addEventListener('click', () => {
      main.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    });
    shortcuts.querySelector('#quick-contact').addEventListener('click', focusContact);
    zaloButton.addEventListener('click', openZalo);
    dialogContact.addEventListener('click', () => {
      dialog.close();
      focusContact();
    });
    connectContactDetails(contactSection, openZalo);
    connectContactDetails(footerContact, openZalo);
    new IntersectionObserver(([entry]) => {
      shortcuts.toggleAttribute('data-at-footer', entry.isIntersecting);
    }).observe(footerContact);
    updateTopButton();
  }

  const servicePages = {
    'kiem-tra-trinh-do': {
      title: 'Kiểm tra trình độ',
      description: 'Làm bài Reading để xem số câu đúng và những dạng câu hỏi cần luyện thêm. Kết quả này phục vụ tự luyện IELTS.',
      links: [['#lam-bai/reading-library-of-things/practice', 'Làm bài Reading'], ['#thu-vien', 'Xem thư viện đề']]
    },
    'khoa-hoc-ielts': { ...localTopics['khoa-hoc'], title: 'Khóa học IELTS' },
    'lop-hoc-truc-tuyen': {
      title: 'Lớp học trực tuyến',
      description: 'Mở lịch Bandstep để xem các buổi học sắp tới và thông tin ghi danh.',
      links: [['#lop-truc-tuyen', 'Xem lịch lớp']]
    },
    'luyen-de-mien-phi': {
      title: 'Luyện đề miễn phí',
      description: 'Chọn một kỹ năng trong thư viện. Các đề hỗ trợ chế độ luyện tập và thi mô phỏng tùy bài.',
      links: [['#thu-vien', 'Mở thư viện đề']]
    },
    'thi-thu-ai': { ...localTopics['cham-bai'], title: 'Thi thử cùng AI' },
    'ho-tro-dang-ky-thi': { ...localTopics['dang-ky-thi'], title: 'Hỗ trợ đăng ký thi' }
  };

  function setMenu(open) {
    nav.toggleAttribute('data-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  }

  function openView(view, navItem, pageName, moveFocus) {
    for (const element of Object.values(views)) {
      element.hidden = element !== view;
    }
    for (const link of document.querySelectorAll('#reference-header [data-nav]')) {
      if (link.dataset.nav === navItem) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    }
    document.title = pageName ? `${pageName} · Bandstep IELTS` : 'Bandstep IELTS · Website luyện thi cá nhân';
    setMenu(false);
    if (moveFocus) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
  }

  function route(moveFocus = false) {
    const [page = 'trang-chu', id, mode] = window.location.hash.slice(1).split('/').map(part => {
      try { return decodeURIComponent(part); } catch { return part; }
    });

    if (page !== 'lam-bai' && page !== 'lich-su') window.practiceRoom.close();
    window.liveClasses.close();
    window.studentDashboard?.close();

    switch (page) {
      case '':
      case 'trang-chu':
        openView(views.home, 'trang-chu', '', moveFocus);
        void refreshHomeClasses();
        break;
      case 'lien-he-bandstep':
        openView(views.home, 'trang-chu', '', false);
        footerContact.scrollIntoView();
        if (moveFocus) footerContact.focus({ preventScroll: true });
        break;
      case 'thu-vien':
        openView(views.library, 'thu-vien', 'Thư viện đề', moveFocus);
        window.practiceLibrary.render(id);
        break;
      case 'de':
        openView(views.library, 'thu-vien', 'Chi tiết đề', moveFocus);
        window.practiceLibrary.showTest(id);
        break;
      case 'bo-de':
        openView(views.library, 'thu-vien', 'Danh mục bộ đề', moveFocus);
        window.practiceLibrary.showCollection(id, mode);
        break;
      case 'lam-bai': {
        const test = window.practiceTests.find(item => item.id === id);
        if (test) {
          openView(views.room, 'thu-vien', test.title, moveFocus);
          window.practiceRoom.start(test, mode === 'simulation' ? 'simulation' : 'practice');
        } else {
          window.practiceRoom.close();
          renderMissing('Không tìm thấy đề này', 'Về thư viện đề', '#thu-vien');
          openView(views.resources, 'thu-vien', 'Không tìm thấy đề', moveFocus);
        }
        break;
      }
      case 'lich-su':
        openView(views.room, 'lich-su', 'Tiến độ của tôi', moveFocus);
        window.practiceRoom.showHistory();
        break;
      case 'hoc-vien':
        openView(views.resources, 'hoc-vien', 'Dashboard học viên', moveFocus);
        if (window.studentDashboard) {
          window.studentDashboard.render(views.resources, id);
        } else {
          renderMissing('Chưa tải được dashboard', 'Về trang chủ', '#trang-chu');
        }
        break;
      case 'meo-luyen-thi':
        renderTips();
        openView(views.resources, 'meo-luyen-thi', 'Mẹo luyện thi', moveFocus);
        break;
      case 'meo': {
        const tip = tips.find(item => item.id === id);
        if (tip) renderArticle(tip);
        else renderMissing('Không tìm thấy bài hướng dẫn', 'Xem các bài hướng dẫn', '#meo-luyen-thi');
        openView(views.resources, 'meo-luyen-thi', tip?.title ?? 'Mẹo luyện thi', moveFocus);
        break;
      }
      case 'lo-trinh':
        renderPlan();
        openView(views.resources, 'lo-trinh', 'Lộ trình', moveFocus);
        break;
      case 'dang-ky':
      case 'dang-nhap':
      case 'quen-mat-khau':
      case 'cai-dat-tai-khoan':
      case 'ho-so': {
        const profilePage = profilePages[page];
        window.accountPages.render(views.resources, profilePage.mode, id);
        openView(views.resources, page, profilePage.title, moveFocus);
        break;
      }
      case 'ho-so-tren-may':
      case 'dang-ky-ho-so':
      case 'chon-ho-so':
        openView(views.resources, null, 'Hồ sơ bằng biệt danh', moveFocus);
        window.personalProfiles.render(views.resources, localProfiles[page]);
        break;
      case 'lop-truc-tuyen':
      case 'lop-hoc-cua-toi':
      case 'lop':
      case 'phong':
      case 'tao-lop': {
        const classroomPage = liveClassPages[page];
        openView(views.resources, page === 'lop-hoc-cua-toi' ? page : 'lop-truc-tuyen', classroomPage.title, moveFocus);
        window.liveClasses.render(views.resources, classroomPage.view, id);
        break;
      }
      case 'thong-tin': {
        if (id === 'lop-truc-tuyen') {
          openView(views.resources, 'lop-truc-tuyen', 'Lớp trực tuyến', moveFocus);
          window.liveClasses.render(views.resources, 'list');
          break;
        }
        const topic = Object.hasOwn(localTopics, id) ? localTopics[id] : null;
        if (topic) renderTopic(topic);
        else renderMissing('Không tìm thấy trang này', 'Về trang chủ', '#trang-chu');
        openView(views.resources, page, topic?.title ?? 'Thông tin', moveFocus);
        break;
      }
      case 'dich-vu': {
        const service = Object.hasOwn(servicePages, id) ? servicePages[id] : null;
        if (service) renderTopic(service);
        else renderMissing('Không tìm thấy dịch vụ', 'Về khu vực dịch vụ', '#dich-vu-ielts');
        openView(views.resources, null, service?.title ?? 'Dịch vụ IELTS', moveFocus);
        break;
      }
      default: {
        const anchor = document.getElementById(page);
        if (anchor && views.home.contains(anchor)) {
          openView(views.home, 'trang-chu', '', false);
          anchor.scrollIntoView();
          break;
        }
        renderMissing('Không tìm thấy trang này', 'Về trang chủ', '#trang-chu');
        openView(views.resources, null, 'Không tìm thấy trang', moveFocus);
      }
    }
  }

  connectConsultationForm();
  connectHomeShortcuts();
  menuToggle.addEventListener('click', () => setMenu(!nav.hasAttribute('data-open')));
  document.querySelector('.iot-user-trigger').addEventListener('click', () => setMenu(false));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.hasAttribute('data-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
  document.querySelector('.skip-link').addEventListener('click', event => {
    event.preventDefault();
    main.focus();
  });
  window.accountPages.ready.then(() => {
    window.addEventListener('hashchange', () => route(true));
    connectReadingBanner();
    route();
  });
})();
