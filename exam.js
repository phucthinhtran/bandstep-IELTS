(() => {
  'use strict';

  const storagePrefix = 'viet-ielts-practice:';
  const memory = new Map();
  const attachedRoots = new WeakSet();
  const modeLabels = { practice: 'Luyện tập', simulation: 'Thi mô phỏng' };
  const objectiveTypes = new Set(['choice', 'text']);
  let attempt = null;

  function root() {
    return document.getElementById('room-root');
  }

  function escape(value = '') {
    const characters = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value).replace(/[&<>"']/g, character => characters[character]);
  }

  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? memory.get(key) ?? fallback;
    } catch {
      return memory.get(key) ?? fallback;
    }
  }

  function write(key, value) {
    memory.set(key, value);
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function remove(key) {
    memory.delete(key);
    try {
      localStorage.removeItem(key);
    } catch {
      // The active room still works when storage is denied.
    }
  }

  function paragraphs(text) {
    return String(text ?? '').trim().split(/\n\s*\n/).filter(Boolean)
      .map(paragraph => `<p>${escape(paragraph)}</p>`).join('');
  }

  function questions(test) {
    return test.sections.flatMap((section, sectionIndex) => section.questions.map((question, questionIndex) => ({
      ...question,
      sectionIndex,
      key: `${sectionIndex}:${questionIndex}`,
    })));
  }

  function routeFor(testId, mode) {
    return `#lam-bai/${encodeURIComponent(testId)}/${mode}`;
  }

  function profileStoragePrefix() {
    const profileId = window.accountPages?.activeId() || window.personalProfiles?.activeId();
    return profileId ? `${storagePrefix}profile:${profileId}:` : storagePrefix;
  }

  function saveDraft(session) {
    if (session.finished) return;
    write(session.draftKey, {
      answers: session.answers,
      activeQuestion: session.activeQuestion,
      deadline: session.deadline,
      startedAt: session.startedAt,
      playedSections: [...session.playedSections],
    });
  }

  function start(test, mode = 'practice') {
    const container = root();
    close();
    if (!container || !test || !test.sections?.length) return;
    attachEvents(container);
    mode = mode === 'simulation' ? mode : 'practice';
    const profilePrefix = profileStoragePrefix();
    const key = `${profilePrefix}draft:${test.id}:${mode}`;
    const entries = questions(test);
    const draft = read(key, {});
    const now = Date.now();
    const startedAt = draft.startedAt ?? now;
    const deadline = draft.deadline ?? (now + test.minutes * 60_000);

    attempt = {
      test, mode, questions: entries, deadline, startedAt, draftKey: key,
      historyKey: `${profilePrefix}history`,
      hash: window.location.hash,
      answers: draft.answers ?? {},
      activeQuestion: Math.max(0, Math.min(draft.activeQuestion ?? 0, entries.length - 1)),
      recordings: {},
      playedSections: new Set(draft.playedSections ?? []),
      recordingMessage: '',
    };
    saveDraft(attempt);
    renderRoom();
    attempt.timer = window.setInterval(updateTimer, 250);
    updateTimer();
  }

  function formatTime(seconds) {
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function secondsLeft(session) {
    return Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000));
  }

  function updateTimer() {
    const session = attempt;
    if (!session || session.finished) return;
    const remaining = secondsLeft(session);
    const output = root()?.querySelector('#exam-timer');
    if (output) {
      output.textContent = formatTime(remaining);
      output.classList.toggle('exam-timer-low', remaining < 60);
    }
    if (remaining === 0 && session.mode === 'simulation') finish(true);
  }

  function hasAnswer(entry, session) {
    if (entry.type === 'recording') return Boolean(session.recordings[entry.key]);
    return Boolean(String(session.answers[entry.key] ?? '').trim());
  }

  function wordCount(answer) {
    return answer.trim().match(/\S+/g)?.length ?? 0;
  }

  function contentFor(section) {
    const session = attempt;
    const isListening = Boolean(section.transcript);
    const voiceSupported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    const playbackUsed = session.playedSections.has(session.questions[session.activeQuestion].sectionIndex);
    const listening = isListening ? `
      <div class="exam-listening">
        <div><strong>Audio bài nghe</strong><p>Giọng đọc tiếng Anh tổng hợp của trình duyệt. Bản chép lời ở trang kết quả.</p></div>
        ${voiceSupported ? `<button class="exam-button exam-secondary" type="button" data-exam-action="play"${session.mode === 'simulation' && playbackUsed ? ' disabled' : ''}>${session.mode === 'simulation' && playbackUsed ? 'Đã phát audio' : 'Phát audio'}</button>` : '<p>Trình duyệt này chưa hỗ trợ phát giọng đọc.</p>'}
        <span class="exam-audio-status" role="status"></span>
      </div>` : '';

    return `<aside class="exam-source" aria-label="Nội dung đề">
      <span class="exam-kicker">${escape(session.test.skill)}</span>
      <h2>${escape(section.title)}</h2>
      <div class="exam-source-copy" lang="en">${paragraphs(section.prompt)}${paragraphs(section.passage)}</div>
      ${listening}
    </aside>`;
  }

  function answerControl(entry) {
    const session = attempt;
    const value = String(session.answers[entry.key] ?? '');
    if (entry.type === 'choice') {
      return `<fieldset class="exam-options"><legend class="exam-sr">Chọn một đáp án</legend>${entry.options.map((option, index) => `
        <label class="exam-option">
          <input type="radio" name="exam-answer" value="${escape(option)}" data-exam-answer="${escape(entry.key)}"${value === String(option) ? ' checked' : ''}>
          <span lang="en"><strong>${String.fromCharCode(65 + index)}.</strong> ${escape(option)}</span>
        </label>`).join('')}</fieldset>`;
    }
    if (entry.type === 'essay') {
      return `<label class="exam-sr" for="exam-entry">Bài viết của bạn</label>
        <textarea id="exam-entry" data-exam-answer="${escape(entry.key)}" placeholder="Viết câu trả lời bằng tiếng Anh…" rows="11" lang="en">${escape(value)}</textarea>
        <p class="exam-word-count"><span id="exam-word-count">${wordCount(value)}</span> từ</p>`;
    }
    if (entry.type === 'recording') {
      return '<div id="exam-recording"></div>';
    }
    return `<label class="exam-sr" for="exam-entry">Đáp án của bạn</label>
      <input id="exam-entry" data-exam-answer="${escape(entry.key)}" type="text" value="${escape(value)}" placeholder="Nhập đáp án bằng tiếng Anh" autocapitalize="off" autocomplete="off" spellcheck="false" lang="en">`;
  }

  function renderRoom(focusQuestion = false) {
    const session = attempt;
    const container = root();
    const entry = session.questions[session.activeQuestion];
    if (!entry || !container) return;
    const section = session.test.sections[entry.sectionIndex];
    const questionNumber = session.activeQuestion + 1;
    container.innerHTML = `<section class="exam-shell">
      <a class="exam-back" href="#thu-vien">Quay về kho đề</a>
      <section class="exam-head" aria-label="Thông tin bài làm">
        <div><span class="exam-kicker">${escape(session.test.category)} · ${modeLabels[session.mode]}</span><h1>${escape(session.test.title)}</h1></div>
        <div class="exam-timer"><span>${session.mode === 'simulation' ? 'Thời gian còn lại' : 'Thời gian gợi ý còn lại'}</span><strong id="exam-timer" role="timer" aria-live="off">${formatTime(secondsLeft(session))}</strong></div>
      </section>
      <nav class="exam-sections" aria-label="Các phần của đề">${session.test.sections.map((part, index) => `
        <button class="exam-section" type="button" data-exam-action="section" data-exam-index="${index}" aria-pressed="${entry.sectionIndex === index}">Phần ${index + 1}</button>`).join('')}</nav>
      <div class="exam-layout">
        ${contentFor(section)}
        <section class="exam-question" aria-labelledby="exam-question-title">
          <span class="exam-kicker">Câu ${questionNumber} / ${session.questions.length}</span>
          <h2 id="exam-question-title" lang="en" tabindex="-1">${escape(entry.prompt)}</h2>
          ${answerControl(entry)}
          <div class="exam-controls">
            <button class="exam-button exam-secondary" type="button" data-exam-action="previous"${questionNumber === 1 ? ' disabled' : ''}>Câu trước</button>
            ${questionNumber < session.questions.length ? '<button class="exam-button exam-primary" type="button" data-exam-action="next">Câu tiếp theo</button>' : '<button class="exam-button exam-primary" type="button" data-exam-action="confirm">Nộp bài</button>'}
          </div>
        </section>
      </div>
      <section class="exam-question-map" aria-label="Điều hướng câu hỏi">
        <div><strong>Danh sách câu</strong><p id="exam-completion"></p></div>
        <div class="exam-question-numbers">${session.questions.map((question, index) => `<button class="exam-number" type="button" data-exam-action="question" data-exam-index="${index}"${index === session.activeQuestion ? ' aria-current="step"' : ''}>${index + 1}</button>`).join('')}</div>
        <button class="exam-button exam-secondary" type="button" data-exam-action="confirm">Nộp bài</button>
      </section>
      <dialog class="exam-dialog" id="exam-submit-dialog" aria-labelledby="exam-dialog-title">
        <h2 id="exam-dialog-title">Nộp bài làm?</h2><p id="exam-dialog-detail"></p>
        <div class="exam-controls"><button class="exam-button exam-secondary" type="button" data-exam-action="cancel-submit">Làm tiếp</button><button class="exam-button exam-primary" type="button" data-exam-action="submit">Xác nhận nộp</button></div>
      </dialog>
    </section>`;
    updateProgress();
    if (entry.type === 'recording') renderRecording();
    if (focusQuestion) container.querySelector('#exam-question-title')?.focus();
  }

  function updateProgress() {
    const session = attempt;
    const container = root();
    if (!session || !container) return;
    const completed = session.questions.filter(entry => hasAnswer(entry, session)).length;
    container.querySelector('#exam-completion').textContent = `${completed}/${session.questions.length} câu đã làm`;
    container.querySelectorAll('.exam-number').forEach((button, index) => {
      const answered = hasAnswer(session.questions[index], session);
      button.classList.toggle('exam-answered', answered);
      button.setAttribute('aria-label', `Câu ${index + 1}${answered ? ', đã làm' : ''}`);
    });
  }

  function updateAnswer(event) {
    const field = event.target;
    const key = field.dataset.examAnswer;
    if (!attempt || attempt.finished || !key) return;
    attempt.answers[key] = field.value;
    saveDraft(attempt);
    updateProgress();
    const count = root().querySelector('#exam-word-count');
    if (count) count.textContent = wordCount(field.value);
  }

  function goToQuestion(index) {
    const session = attempt;
    if (!session || session.finished || index === session.activeQuestion || !session.questions[index]) return;
    const isSameSection = session.questions[index].sectionIndex === session.questions[session.activeQuestion].sectionIndex;
    if (!isSameSection) stopAudio(session);
    stopRecording(session);
    session.recordingMessage = '';
    session.activeQuestion = index;
    saveDraft(session);
    renderRoom(true);
    refreshAudioControl(session);
  }

  function refreshAudioControl(session, message = '') {
    if (attempt !== session || session.finished) return;
    const status = root().querySelector('.exam-audio-status');
    const control = root().querySelector('[data-exam-action="play"]');
    if (!control || !status) return;
    const section = session.questions[session.activeQuestion].sectionIndex;
    const used = session.mode === 'simulation' && session.playedSections.has(section);
    status.textContent = message;
    control.disabled = used || Boolean(session.speaking);
    control.textContent = session.speaking ? 'Đang phát…' : used ? 'Đã phát audio' : 'Phát audio';
  }

  function stopAudio(session) {
    if (!session?.speaking) return;
    session.speaking.onend = null;
    session.speaking.onerror = null;
    session.speaking = null;
    window.speechSynthesis.cancel();
  }

  function playAudio() {
    const session = attempt;
    if (!session || session.finished || session.speaking || !('speechSynthesis' in window)) return;
    const sectionIndex = session.questions[session.activeQuestion].sectionIndex;
    const transcript = session.test.sections[sectionIndex].transcript;
    if (!transcript || (session.mode === 'simulation' && session.playedSections.has(sectionIndex))) return;

    const synthesis = window.speechSynthesis;
    const voices = synthesis.getVoices().filter(voice => voice.localService);
    const voice = voices.find(item => item.lang === 'en-GB') ?? voices.find(item => /^en[-_]/i.test(item.lang));
    const sentences = transcript.trim().split(/(?<=[.!?])\s+/u);

    function speakSentence(index) {
      const utterance = new SpeechSynthesisUtterance(sentences[index]);
      utterance.lang = 'en-GB';
      utterance.rate = 0.94;
      if (voice) utterance.voice = voice;
      session.speaking = utterance;
      utterance.onend = () => {
        if (session.speaking !== utterance) return;
        if (index + 1 < sentences.length) {
          speakSentence(index + 1);
          return;
        }
        session.speaking = null;
        refreshAudioControl(session, 'Đã phát xong.');
      };
      utterance.onerror = () => {
        if (session.speaking !== utterance) return;
        session.speaking = null;
        session.playedSections.delete(sectionIndex);
        saveDraft(session);
        refreshAudioControl(session, 'Không phát được audio. Hãy kiểm tra bộ giọng đọc tiếng Anh của trình duyệt.');
      };
      if (index === 0) refreshAudioControl(session, 'Đang phát audio.');
      synthesis.speak(utterance);
    }

    session.playedSections.add(sectionIndex);
    saveDraft(session);
    speakSentence(0);
  }

  function renderRecording(focusStatus = false) {
    const session = attempt;
    const panel = root()?.querySelector('#exam-recording');
    if (!session || !panel || session.finished) return;
    const entry = session.questions[session.activeQuestion];
    const capture = session.capture;
    const recording = session.recordings[entry.key];
    const supported = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
    panel.innerHTML = `<div class="exam-recording">
      <p>${supported ? 'Cho phép dùng micrô để thu câu trả lời. Bản thu phát lại trong phiên này.' : 'Thiết bị hoặc trình duyệt chưa hỗ trợ ghi âm tại đây. Bạn có thể trả lời thành tiếng để tự luyện.'}</p>
      ${supported ? `<button class="exam-button exam-secondary" type="button" data-exam-action="${capture?.recorder?.state === 'recording' ? 'stop-recording' : 'record'}"${capture && capture.recorder?.state !== 'recording' ? ' disabled' : ''}>${capture?.recorder?.state === 'recording' ? 'Dừng ghi âm' : capture ? 'Đang chuẩn bị…' : recording ? 'Thu lại' : 'Bắt đầu ghi âm'}</button>` : ''}
      <div class="exam-recording-status" role="status" tabindex="-1">${escape(session.recordingMessage)}</div>
      ${recording ? `<audio controls src="${escape(recording)}" aria-label="Bản ghi câu ${session.activeQuestion + 1}"></audio>` : ''}
    </div>`;
    if (focusStatus) panel.querySelector('.exam-recording-status')?.focus();
  }

  async function record() {
    const session = attempt;
    if (!session || session.finished || session.capture || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return;
    const entry = session.questions[session.activeQuestion];
    if (entry.type !== 'recording') return;
    const capture = { key: entry.key };
    session.capture = capture;
    session.recordingMessage = 'Đang chờ quyền truy cập micrô.';
    renderRecording();

    try {
      capture.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (attempt !== session || session.capture !== capture || session.finished) {
        capture.stream.getTracks().forEach(track => track.stop());
        return;
      }
      const chunks = [];
      const recorder = new MediaRecorder(capture.stream);
      capture.recorder = recorder;
      capture.done = new Promise(resolve => {
        recorder.addEventListener('dataavailable', event => {
          if (event.data.size) chunks.push(event.data);
        });
        recorder.addEventListener('stop', () => {
          capture.stream.getTracks().forEach(track => track.stop());
          if (session.capture === capture) session.capture = null;
          if (attempt === session && chunks.length) {
            const previous = session.recordings[capture.key];
            if (previous) URL.revokeObjectURL(previous);
            session.recordings[capture.key] = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || chunks[0].type }));
            if (session.questions[session.activeQuestion].key === capture.key) {
              session.recordingMessage = 'Đã ghi âm.';
            }
            if (!session.finished) {
              renderRecording();
              updateProgress();
            }
          }
          resolve();
        });
        recorder.addEventListener('error', () => {
          capture.stream.getTracks().forEach(track => track.stop());
          if (session.capture === capture) session.capture = null;
          session.recordingMessage = 'Không thu được âm thanh. Bạn có thể tiếp tục trả lời thành tiếng.';
          if (attempt === session) renderRecording(true);
          resolve();
        });
      });
      recorder.start();
      session.recordingMessage = 'Đang ghi âm.';
      renderRecording();
    } catch {
      capture.stream?.getTracks().forEach(track => track.stop());
      if (attempt !== session || session.capture !== capture) return;
      session.capture = null;
      session.recordingMessage = 'Không mở được micrô. Hãy kiểm tra quyền truy cập hoặc tiếp tục trả lời thành tiếng.';
      renderRecording(true);
    }
  }

  function stopRecording(session) {
    const capture = session?.capture;
    if (!capture) return;
    if (capture.recorder?.state === 'recording') {
      capture.recorder.stop();
      return capture.done;
    }
    if (capture.recorder) return capture.done;
    session.capture = null;
    capture.stream?.getTracks().forEach(track => track.stop());
  }

  function normalize(value) {
    return String(value ?? '').normalize('NFKC').trim().toLocaleLowerCase('en')
      .replace(/[\u2018\u2019]/g, "'").replace(/[.]+$/, '').replace(/\s+/g, ' ');
  }

  function score(entry, value) {
    const accepted = [entry.answer, ...(entry.acceptedAnswers ?? [])].filter(answer => answer != null);
    if (entry.type === 'choice') return accepted.some(answer => String(answer) === value);
    return Boolean(value && accepted.some(answer => normalize(answer) === normalize(value)));
  }

  function confirmSubmit() {
    const session = attempt;
    if (!session || session.finished) return;
    const unanswered = session.questions.filter(entry => !hasAnswer(entry, session)).length;
    const dialog = root().querySelector('#exam-submit-dialog');
    dialog.querySelector('#exam-dialog-detail').textContent = unanswered
      ? `Bạn còn ${unanswered} câu chưa làm. Bạn vẫn có thể nộp bài.`
      : 'Bạn có thể xem lại câu trả lời ngay sau khi nộp.';
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  async function finish(timedOut = false) {
    const session = attempt;
    if (!session || session.finished) return;
    session.finished = true;
    clearInterval(session.timer);
    stopAudio(session);
    await stopRecording(session);
    if (attempt !== session) return;
    const objective = session.questions.filter(entry => objectiveTypes.has(entry.type));
    const summary = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      testId: session.test.id,
      title: session.test.title,
      mode: session.mode,
      skill: session.test.skill,
      date: new Date().toISOString(),
      elapsed: Math.max(0, Math.round((Date.now() - session.startedAt) / 1000)),
      completed: session.questions.filter(entry => hasAnswer(entry, session)).length,
      total: session.questions.length,
      graded: objective.length,
      correct: objective.filter(entry => score(entry, session.answers[entry.key])).length,
      answers: session.answers,
      recorded: Object.keys(session.recordings),
      timedOut,
    };
    const history = read(session.historyKey, []);
    const saved = write(session.historyKey, [summary, ...history].slice(0, 60));
    remove(session.draftKey);
    renderResult(summary, session.test, session.recordings, saved);
  }

  function resultEntry(entry, index, summary, recording) {
    const supplied = summary.answers[entry.key];
    const isObjective = objectiveTypes.has(entry.type);
    const answer = supplied ? `<div class="exam-result-text" lang="en">${paragraphs(supplied)}</div>` : '<p>Bỏ trống.</p>';
    const details = isObjective
      ? `<p class="${score(entry, supplied) ? 'exam-correct' : 'exam-incorrect'}"><strong>${score(entry, supplied) ? 'Đúng' : 'Chưa đúng'}</strong></p>
         <p><strong>Bạn trả lời</strong></p>${answer}<p><strong>Đáp án</strong> <span lang="en">${escape(entry.answer)}</span></p>`
      : entry.type === 'essay' ? `<p><strong>Bài viết của bạn</strong></p>${answer}`
        : recording ? `<audio controls src="${escape(recording)}" aria-label="Bản ghi câu ${index + 1}"></audio>`
          : summary.recorded.includes(entry.key) ? '<p>Đã ghi âm trong phiên làm bài.</p>' : '<p>Chưa có bản ghi.</p>';
    return `<article class="exam-result-entry">
      <h3><span>Câu ${index + 1}</span> <span lang="en">${escape(entry.prompt)}</span></h3>
      ${details}
      ${entry.explanation ? `<div class="exam-explanation">${paragraphs(entry.explanation)}</div>` : ''}
      ${entry.sample ? `<details><summary>Bài mẫu tham khảo</summary><div lang="en">${paragraphs(entry.sample)}</div></details>` : ''}
    </article>`;
  }

  function renderResult(summary, test, recordings = {}, saved = true) {
    const container = root();
    const entries = questions(test);
    const result = summary.graded ? `${summary.correct}/${summary.graded} câu đúng` : `${summary.completed}/${summary.total} câu đã làm`;
    const feedback = summary.graded ? 'Điểm trên số câu trong bài luyện.' : 'Đối chiếu câu trả lời với bài mẫu để tự đánh giá.';
    container.innerHTML = `<section class="exam-shell">
      <a class="exam-back" href="#thu-vien">Quay về kho đề</a>
      <section class="exam-result-head" aria-labelledby="exam-result-title">
        <div><span class="exam-kicker">${escape(summary.skill)} · ${modeLabels[summary.mode]}</span><h1 id="exam-result-title" tabindex="-1">Kết quả bài làm</h1><p>${escape(summary.title)}</p></div>
        <div class="exam-score"><strong>${result}</strong><p>${escape(feedback)}</p></div>
      </section>
      ${summary.timedOut ? '<p class="exam-notice" role="status">Hết thời gian. Bài làm đã được nộp tự động.</p>' : ''}
      ${saved ? '' : '<p class="exam-notice" role="status">Trình duyệt không lưu được lịch sử sau khi đóng trang.</p>'}
      <div class="exam-result-actions">
        ${attempt ? '<button class="exam-button exam-primary" type="button" data-exam-action="restart">Làm lại đề</button>' : `<a class="exam-button exam-primary" href="${escape(routeFor(test.id, summary.mode))}">Làm lại đề</a>`}
        ${window.location.hash === '#lich-su' ? '<button class="exam-button exam-secondary" type="button" data-exam-action="history">Về lịch sử làm bài</button>' : '<a class="exam-button exam-secondary" href="#lich-su">Xem lịch sử làm bài</a>'}
      </div>
      <section class="exam-review" aria-label="Xem lại câu trả lời">${test.sections.map((section, sectionIndex) => `
        <div class="exam-review-section"><h2>${escape(section.title)}</h2>
          ${section.transcript ? `<details><summary>Bản chép lời audio</summary><div lang="en">${paragraphs(section.transcript)}</div></details>` : ''}
          ${entries.map((entry, index) => entry.sectionIndex === sectionIndex ? resultEntry(entry, index, summary, recordings[entry.key]) : '').join('')}
        </div>`).join('')}
      </section>
    </section>`;
    container.querySelector('#exam-result-title')?.focus();
  }

  function dateLabel(date) {
    return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(date));
  }

  function showHistory() {
    close();
    const container = root();
    if (!container) return;
    attachEvents(container);
    const history = read(`${profileStoragePrefix()}history`, []);
    container.innerHTML = `<section class="exam-shell">
      <a class="exam-back" href="#thu-vien">Quay về kho đề</a>
      <section class="exam-head"><div><h1 id="exam-history-title" tabindex="-1">Lịch sử làm bài</h1><p>Kết quả các bài đã nộp dưới hồ sơ đang chọn hoặc ở chế độ khách.</p><a href="#ho-so">Xem hồ sơ hiện tại</a></div></section>
      ${history.length ? `<div class="exam-history-list">${history.map(summary => {
        const result = summary.graded ? `${summary.correct}/${summary.graded} câu đúng` : `${summary.completed}/${summary.total} câu đã làm`;
        const testAvailable = window.practiceTests?.some(test => test.id === summary.testId);
        return `<article class="exam-history-item">
          <div><span class="exam-kicker">${escape(summary.skill)} · ${modeLabels[summary.mode]}</span><h2>${escape(summary.title)}</h2><p>${dateLabel(summary.date)} · ${result} · ${formatTime(summary.elapsed)}</p></div>
          ${testAvailable ? `<button class="exam-button exam-secondary" type="button" data-exam-action="result" data-exam-result="${escape(summary.id)}">Xem kết quả</button>` : ''}
        </article>`;
      }).join('')}</div>` : '<section class="exam-empty"><h2>Chưa có bài đã nộp</h2><p>Chọn một bài trong kho đề để bắt đầu luyện tập.</p><a class="exam-button exam-primary" href="#thu-vien">Khám phá kho đề</a></section>'}
    </section>`;
    container.querySelector('#exam-history-title')?.focus();
  }

  function close() {
    if (attempt) {
      const session = attempt;
      attempt = null;
      clearInterval(session.timer);
      stopAudio(session);
      stopRecording(session);
      root()?.querySelectorAll('audio').forEach(audio => audio.pause());
      root()?.querySelector('#exam-submit-dialog[open]')?.close?.();
      Object.values(session.recordings).forEach(url => URL.revokeObjectURL(url));
    }
  }

  function handleClick(event) {
    const button = event.target.closest('[data-exam-action]');
    if (!button || button.disabled) return;
    const { examAction: action, examIndex: index } = button.dataset;
    if (action === 'history') showHistory();
    if (action === 'result') {
      const summary = read(`${profileStoragePrefix()}history`, []).find(entry => entry.id === button.dataset.examResult);
      const test = window.practiceTests?.find(entry => entry.id === summary?.testId);
      if (summary && test) renderResult(summary, test);
    }
    if (!attempt) return;
    if (action === 'restart') start(attempt.test, attempt.mode);
    if (action === 'section') goToQuestion(attempt.questions.findIndex(entry => entry.sectionIndex === Number(index)));
    if (action === 'question') goToQuestion(Number(index));
    if (action === 'previous') goToQuestion(attempt.activeQuestion - 1);
    if (action === 'next') goToQuestion(attempt.activeQuestion + 1);
    if (action === 'play') playAudio();
    if (action === 'record') record();
    if (action === 'stop-recording') stopRecording(attempt);
    if (action === 'confirm') confirmSubmit();
    if (action === 'cancel-submit') {
      const dialog = root().querySelector('#exam-submit-dialog');
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
    if (action === 'submit') finish();
  }

  function attachEvents(container) {
    if (attachedRoots.has(container)) return;
    container.addEventListener('click', handleClick);
    container.addEventListener('input', updateAnswer);
    attachedRoots.add(container);
  }

  window.addEventListener('hashchange', () => {
    if (attempt && attempt.hash !== window.location.hash) close();
  });
  window.addEventListener('pagehide', event => {
    if (!event.persisted) {
      close();
    } else if (attempt) {
      clearInterval(attempt.timer);
      stopAudio(attempt);
      stopRecording(attempt);
      root()?.querySelectorAll('audio').forEach(audio => audio.pause());
    }
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted || !attempt || attempt.finished) return;
    attempt.timer = window.setInterval(updateTimer, 250);
    updateTimer();
    if (attempt?.finished) return;
    refreshAudioControl(attempt);
  });
  window.practiceRoom = { start, showHistory, close };
})();
