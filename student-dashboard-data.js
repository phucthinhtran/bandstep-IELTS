// Dữ liệu minh họa dành cho giao diện hồ sơ học viên.
window.studentDashboardData = {
  profile: {
    name: 'Nguyễn Khánh Linh',
    email: 'khanh.linh@example.test',
    phone: '+1 202 555 0148',
    city: 'TP. Hồ Chí Minh',
    bio: 'Mình đang luyện IELTS Academic, tập trung nâng điểm Writing và Speaking trước kỳ thi.'
  },
  goal: {
    band: 7.5,
    deadline: '2027-03-28',
    testType: 'IELTS Academic'
  },
  summary: {
    practiceCount: 24,
    durationMinutes: 810,
    streakDays: 7
  },
  skills: [
    { id: 'listening', name: 'Listening', band: 7.0, previousBand: 6.5, description: 'Luyện nghe từ khóa và ghi chú ở Part 3.' },
    { id: 'reading', name: 'Reading', band: 7.0, previousBand: 6.5, description: 'Rèn kỹ năng tìm ý chính và nhận ra cách diễn đạt lại.' },
    { id: 'writing', name: 'Writing', band: 6.0, previousBand: 5.5, description: 'Tập viết từng đoạn với luận điểm rõ và ví dụ cụ thể.' },
    { id: 'speaking', name: 'Speaking', band: 6.5, previousBand: 6.0, description: 'Luyện mở rộng câu trả lời và nói liền mạch ở Part 2.' }
  ],
  progress: [
    { date: '2026-09-14', band: 5.0, listening: 5.0, reading: 5.5, writing: 4.5, speaking: 4.5 },
    { date: '2026-09-21', band: 5.0, listening: 5.5, reading: 5.5, writing: 4.5, speaking: 5.0 },
    { date: '2026-09-28', band: 5.5, listening: 5.5, reading: 6.0, writing: 5.0, speaking: 5.0 },
    { date: '2026-10-05', band: 5.5, listening: 6.0, reading: 5.5, writing: 5.0, speaking: 5.0 },
    { date: '2026-10-12', band: 5.5, listening: 6.0, reading: 6.0, writing: 5.0, speaking: 5.5 },
    { date: '2026-10-19', band: 6.0, listening: 6.5, reading: 6.0, writing: 5.5, speaking: 5.5 },
    { date: '2026-10-26', band: 6.0, listening: 6.0, reading: 6.5, writing: 5.5, speaking: 6.0 },
    { date: '2026-11-02', band: 6.0, listening: 6.5, reading: 6.5, writing: 5.5, speaking: 5.5 },
    { date: '2026-11-09', band: 6.0, listening: 6.5, reading: 6.5, writing: 5.5, speaking: 6.0 },
    { date: '2026-11-16', band: 6.5, listening: 7.0, reading: 6.5, writing: 5.5, speaking: 6.0 },
    { date: '2026-11-23', band: 6.0, listening: 6.5, reading: 6.5, writing: 5.5, speaking: 6.0 },
    { date: '2026-11-30', band: 6.5, listening: 7.0, reading: 7.0, writing: 6.0, speaking: 6.5 }
  ],
  attempts: [
    { id: 'attempt-08', title: 'Campus Radio & Community Science', skill: 'listening', date: '2026-11-30', band: 7.0, duration: 11, status: 'completed' },
    { id: 'attempt-07', title: 'The Library of Things', skill: 'reading', date: '2026-11-29', band: 7.0, duration: 14, status: 'completed' },
    { id: 'attempt-06', title: 'Greener Journeys', skill: 'writing', date: '2026-11-28', band: 6.0, duration: 42, status: 'completed' },
    { id: 'attempt-05', title: 'Places That Bring People Together', skill: 'speaking', date: '2026-11-27', band: 6.5, duration: 10, status: 'completed' },
    { id: 'attempt-04', title: 'A Visit to the Repair Café', skill: 'listening', date: '2026-11-25', band: 6.5, duration: 9, status: 'completed' },
    { id: 'attempt-03', title: 'A New Morning Shift', skill: 'reading', date: '2026-11-23', band: 6.5, duration: 12, status: 'completed' },
    { id: 'attempt-02', title: 'Work & Community', skill: 'writing', date: '2026-11-23', band: 5.5, duration: 40, status: 'completed' },
    { id: 'attempt-01', title: 'Learning to Make Something', skill: 'speaking', date: '2026-11-22', band: 6.0, duration: 11, status: 'completed' }
  ],
  savedTests: [
    { id: 'reading-library-of-things', title: 'The Library of Things', skill: 'reading', level: 'Academic', duration: 15, description: 'Luyện xác định thông tin trong bài đọc về thư viện cho mượn đồ dùng.', href: '#lam-bai/reading-library-of-things/practice' },
    { id: 'listening-campus-radio', title: 'Campus Radio & Community Science', skill: 'listening', level: 'Academic', duration: 12, description: 'Nghe hội thoại về đài phát thanh sinh viên và một buổi khảo sát cộng đồng.', href: '#lam-bai/listening-campus-radio/practice' },
    { id: 'writing-greener-journeys', title: 'Greener Journeys', skill: 'writing', level: 'Academic', duration: 45, description: 'Mô tả số liệu về phương tiện đi lại và viết bài nghị luận về giao thông.', href: '#lam-bai/writing-greener-journeys/practice' }
  ],
  classes: [
    { id: 'class-speaking', title: 'Speaking Part 2 và phát triển ý', skill: 'speaking', teacher: 'Cô Mai Phương', date: '2026-12-05', time: '19:30–20:30', status: 'upcoming', description: 'Luyện chuẩn bị trong một phút, sắp xếp ý và kể lại một trải nghiệm cá nhân.' },
    { id: 'class-writing', title: 'Writing Task 2 và lập luận', skill: 'writing', teacher: 'Thầy Minh An', date: '2026-12-09', time: '20:00–21:00', status: 'upcoming', description: 'Phân tích đề, lập dàn ý và viết đoạn thân bài có ví dụ phù hợp.' },
    { id: 'class-reading', title: 'Reading và dạng Matching Headings', skill: 'reading', teacher: 'Cô Hồng Ngọc', date: '2026-11-28', time: '19:30–20:30', status: 'completed', description: 'Ôn cách xác định ý chính của đoạn và phân biệt các tiêu đề gần nghĩa.' }
  ],
  courses: [
    { id: 'course-writing', title: 'IELTS Writing từ 6.0 đến 7.0', skill: 'writing', teacher: 'Thầy Minh An', progress: 58, status: 'in-progress', description: 'Ôn các dạng đề Task 1 và Task 2, kèm bài tập xây dựng lập luận và tự sửa bài.', lessons: 12, completedLessons: 7 },
    { id: 'course-speaking', title: 'Tự tin với IELTS Speaking', skill: 'speaking', teacher: 'Cô Mai Phương', progress: 40, status: 'in-progress', description: 'Luyện câu trả lời theo ba phần thi và tự đánh giá bản ghi âm theo từng chủ đề.', lessons: 10, completedLessons: 4 },
    { id: 'course-listening', title: 'Nền tảng IELTS Listening', skill: 'listening', teacher: 'Cô Hồng Ngọc', progress: 100, status: 'completed', description: 'Luyện nghe ý chính, nghe chi tiết và dự đoán thông tin trước khi nghe.', lessons: 8, completedLessons: 8 }
  ],
  settings: {
    emailNotifications: true,
    studyReminders: true,
    weeklySummary: false
  }
};
