(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const slideDelay = 6500;

  function connectControl(control, label, activate) {
    if (!control) return;

    control.setAttribute('aria-label', label);
    control.addEventListener('click', activate);
    if (control.tagName !== 'BUTTON') {
      control.setAttribute('role', 'button');
      control.tabIndex = 0;
      control.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate();
        }
      });
    }
  }

  function paginationButtons(pagination, count, label, activate) {
    if (!pagination) return [];

    const buttons = Array.from({ length: count }, (_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'swiper-pagination-bullet';
      button.setAttribute('aria-label', `${label} ${index + 1}`);
      button.addEventListener('click', () => activate(index));
      return button;
    });
    pagination.classList.add('swiper-pagination-clickable', 'swiper-pagination-bullets', 'swiper-pagination-horizontal');
    pagination.replaceChildren(...buttons);
    return buttons;
  }

  function updatePagination(buttons, selected) {
    buttons.forEach((button, index) => {
      const current = index === selected;
      button.classList.toggle('swiper-pagination-bullet-active', current);
      if (current) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  function enableSwipe(viewport, move, allowMouseDrag = false) {
    let gesture = null;
    let lastSwipe = -Infinity;

    viewport.addEventListener('pointerdown', event => {
      if (!event.isPrimary || (event.pointerType === 'mouse' && (!allowMouseDrag || event.button !== 0))) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    viewport.addEventListener('pointerup', event => {
      if (gesture?.id !== event.pointerId) return;

      const horizontal = event.clientX - gesture.x;
      const vertical = event.clientY - gesture.y;
      gesture = null;
      if (Math.abs(horizontal) > 42 && Math.abs(horizontal) > Math.abs(vertical) * 1.25) {
        lastSwipe = performance.now();
        move(horizontal > 0 ? -1 : 1);
      }
    });
    viewport.addEventListener('pointercancel', () => { gesture = null; });
    viewport.addEventListener('click', event => {
      if (event.detail > 0 && performance.now() - lastSwipe < 325) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, { capture: true });
  }

  function mountCarousel(viewport, options = {}) {
    if (viewport.dataset.referenceCarousel) return;

    const track = viewport.querySelector(':scope > .swiper-wrapper');
    const slides = Array.from(track?.children ?? []).filter(child => child.classList.contains('swiper-slide'));
    if (slides.length === 0) return;

    const hero = viewport.classList.contains('home-hero-slider');
    const next = options.next ?? viewport.querySelector('.swiper-button-next');
    const previous = options.previous ?? viewport.querySelector('.swiper-button-prev');
    const pagination = viewport.querySelector(':scope > .swiper-pagination');
    let current = 0;
    let autoTimer = 0;
    let pointerInside = false;
    let paused = false;

    viewport.dataset.referenceCarousel = 'slides';
    viewport.classList.add('reference-carousel', 'swiper-initialized', 'swiper-horizontal', 'swiper-backface-hidden');
    viewport.setAttribute('aria-roledescription', 'trình chiếu');
    if (!viewport.hasAttribute('aria-label')) viewport.setAttribute('aria-label', 'Banner trang chủ');

    const dots = paginationButtons(pagination, slides.length, 'Chuyển đến mục', show);

    function updateOffset() {
      const active = slides[current];
      const offset = hero
        ? -viewport.clientWidth * current
        : (viewport.clientWidth - active.offsetWidth) / 2 - (active.offsetLeft - slides[0].offsetLeft);
      track.style.setProperty('--reference-offset', `${offset}px`);
    }

    function schedule() {
      window.clearTimeout(autoTimer);
      if (!hero || slides.length < 2 || paused || pointerInside || reducedMotion.matches
        || document.hidden || viewport.matches(':focus-within') || viewport.clientWidth === 0) return;

      autoTimer = window.setTimeout(() => show(current + 1), slideDelay);
    }

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, position) => {
        const active = position === current;
        slide.classList.toggle('swiper-slide-active', active);
        slide.classList.toggle('swiper-slide-prev', position === (current + slides.length - 1) % slides.length);
        slide.classList.toggle('swiper-slide-next', position === (current + 1) % slides.length);
        if (hero) {
          slide.inert = !active;
          slide.setAttribute('aria-hidden', String(!active));
        }
      });
      if (hero) {
        viewport.classList.toggle('home-hero-slider--hsk-active', slides[current].classList.contains('home-hero-slider__slide--hsk-ai'));
      }
      updateOffset();
      updatePagination(dots, current);
      options.onChange?.(slides[current]);
      schedule();
    }

    connectControl(previous, 'Mục trước', () => show(current - 1));
    connectControl(next, 'Mục tiếp theo', () => show(current + 1));
    viewport.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      show(current + (event.key === 'ArrowLeft' ? -1 : 1));
    });
    enableSwipe(viewport, delta => show(current + delta));

    if (hero && slides.length > 1) {
      const pauseButton = document.createElement('button');
      pauseButton.type = 'button';
      pauseButton.className = 'reference-carousel-pause visually-hidden focusable';
      pauseButton.textContent = 'Dừng tự chuyển banner';
      pauseButton.addEventListener('click', () => {
        paused = !paused;
        pauseButton.textContent = paused ? 'Bật tự chuyển banner' : 'Dừng tự chuyển banner';
        schedule();
      });
      viewport.append(pauseButton);

      viewport.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') { pointerInside = true; schedule(); }
      });
      viewport.addEventListener('pointerleave', event => {
        if (event.pointerType === 'mouse') { pointerInside = false; schedule(); }
      });
      viewport.addEventListener('focusin', schedule);
      viewport.addEventListener('focusout', () => queueMicrotask(schedule));
      document.addEventListener('visibilitychange', schedule);
      reducedMotion.addEventListener('change', schedule);
    }

    const sizing = new ResizeObserver(() => { updateOffset(); schedule(); });
    sizing.observe(viewport);
    if (!hero) sizing.observe(slides[0]);
    show(0);
  }

  function mountScrollCarousel(viewport) {
    if (viewport.dataset.referenceCarousel) return;

    const track = viewport.querySelector(':scope > .swiper-wrapper');
    const pagination = viewport.querySelector(':scope > .swiper-pagination');
    const slides = Array.from(track?.children ?? []).filter(child => child.classList.contains('swiper-slide'));
    if (!track || !pagination || slides.length < 2) return;

    viewport.dataset.referenceCarousel = 'scroll';
    viewport.classList.add('reference-scroll-carousel');

    let positions = [];
    let dots = [];

    function updateCurrent() {
      let closest = 0;
      for (let index = 1; index < positions.length; index += 1) {
        if (Math.abs(track.scrollLeft - positions[index]) < Math.abs(track.scrollLeft - positions[closest])) {
          closest = index;
        }
      }
      updatePagination(dots, closest);
    }

    function updatePages() {
      const distance = track.scrollWidth - track.clientWidth;
      const left = slides[0].offsetLeft;
      positions = [...new Set(slides.map(slide => Math.max(0, Math.min(distance, slide.offsetLeft - left))))];
      pagination.hidden = positions.length < 2;
      if (dots.length !== positions.length) {
        dots = paginationButtons(pagination, positions.length, 'Chuyển đến mục', index => {
          track.scrollTo({ left: positions[index], behavior: reducedMotion.matches ? 'auto' : 'smooth' });
        });
      }
      updateCurrent();
    }

    track.addEventListener('scroll', updateCurrent, { passive: true });
    const sizing = new ResizeObserver(updatePages);
    sizing.observe(track);
    sizing.observe(slides[0]);
    updatePages();
  }

  function mountTutorShowcase(section) {
    const tutors = window.bandstepReferenceTutors;
    if (!tutors?.length || section.dataset.referenceTutor) return;
    section.dataset.referenceTutor = 'true';

    const carousel = section.querySelector('.bandstep-tutors__carousel');
    const portraits = section.querySelector('.bandstep-tutors__portraits');
    const template = section.querySelector('#bandstep-tutor-card');
    const profile = section.querySelector('.bandstep-tutors__profile');
    const position = section.querySelector('.bandstep-tutors__position');
    const title = profile.querySelector('h3');
    const facts = profile.querySelector('.bandstep-tutors__facts');
    const skills = { reading: 'Reading', listening: 'Listening', writing: 'Writing', speaking: 'Speaking' };
    const count = tutors.length;
    const half = Math.floor(count / 2);
    let current = Math.max(0, tutors.findIndex(tutor => tutor.id === section.dataset.featuredTutor));
    let movement;

    const cards = tutors.map((tutor, index) => {
      const card = template.content.firstElementChild.cloneNode(true);
      card.dataset.tutorId = tutor.id;
      card.querySelector('.bandstep-tutor-card__name').textContent = tutor.name;
      card.querySelector('img').src = `./assets/reference/${tutor.photo}`;
      card.addEventListener('click', () => show(index));
      portraits.append(card);
      return card;
    });

    function show(index, animate = true) {
      const next = (index + count) % count;
      const tutor = tutors[next];
      const changed = next !== current;
      current = next;
      cards.forEach((card, cardIndex) => {
        const distance = (cardIndex - current + count + half) % count - half;
        const previous = Number(card.style.getPropertyValue('--tutor-offset'));
        const side = Math.sign(distance);
        // Reposition cards that wrap behind the rail without crossing the center.
        card.toggleAttribute('data-tutor-wrap', !animate || Math.abs(distance - previous) > half);
        card.toggleAttribute('data-tutor-outside', Math.abs(distance) > 3);
        card.toggleAttribute('data-tutor-distant', Math.abs(distance) > 1);
        card.style.setProperty('--tutor-offset', distance);
        card.style.setProperty('--tutor-side', side);
        card.style.setProperty('--tutor-angle', `${-side * 24}deg`);
        card.style.setProperty('--tutor-layer', count - Math.abs(distance));
        card.setAttribute('aria-pressed', String(cardIndex === current));
        card.tabIndex = cardIndex === current ? 0 : -1;
      });
      title.textContent = tutor.name;
      const skillLine = Object.entries(tutor.scores ?? {})
        .filter(([skill, score]) => skills[skill] && Number.isFinite(score))
        .map(([skill, score]) => `${score.toFixed(1)} ${skills[skill]}`)
        .join(' - ');
      const lines = [
        Number.isFinite(tutor.scores?.overall) && `${tutor.scores.overall.toFixed(1)} IELTS Overall`,
        skillLine,
        tutor.toeic && `TOEIC ${tutor.toeic}`,
        ...tutor.details
      ];
      facts.replaceChildren(...lines.filter(Boolean).map(line => {
        const item = document.createElement('li');
        item.textContent = line;
        return item;
      }));
      position.textContent = `${current + 1} / ${count} · ${tutor.name}`;
      if (changed && animate && !reducedMotion.matches) {
        movement?.cancel();
        movement = profile.animate([{ opacity: .45, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], {
          duration: 200, easing: 'ease-out'
        });
      }
    }

    carousel.querySelectorAll('[data-tutor-step]').forEach(button => {
      button.addEventListener('click', () => show(current + Number(button.dataset.tutorStep)));
    });
    enableSwipe(portraits, step => show(current + step), true);
    carousel.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const keepFocusOnPortrait = portraits.contains(document.activeElement);
      show(current + (event.key === 'ArrowLeft' ? -1 : 1));
      if (keepFocusOnPortrait) cards[current].focus({ preventScroll: true });
    });
    show(current, false);
  }

  function mountFaq(group) {
    if (group.dataset.referenceFaq) return;

    const panels = Array.from(group.querySelectorAll('a[data-toggle="collapse"][href^="#"]')).flatMap(link => {
      const id = link.getAttribute('href').slice(1);
      const panel = document.getElementById(id);
      return panel && group.contains(panel) ? [{ link, panel }] : [];
    });
    group.dataset.referenceFaq = 'true';

    function toggle(current) {
      panels.forEach(entry => {
        const expanded = entry === current;
        entry.link.setAttribute('aria-expanded', String(expanded));
        entry.link.classList.toggle('collapsed', !expanded);
        entry.panel.classList.toggle('in', expanded);
        entry.panel.classList.toggle('show', expanded);
        entry.panel.hidden = !expanded;
      });
    }

    panels.forEach(entry => {
      const { link, panel } = entry;
      link.setAttribute('aria-controls', panel.id);
      link.setAttribute('role', 'button');
      link.addEventListener('click', event => {
        event.preventDefault();
        toggle(panel.hidden ? entry : null);
      });
      link.addEventListener('keydown', event => {
        if (event.key === ' ') {
          event.preventDefault();
          toggle(panel.hidden ? entry : null);
        }
      });
    });
    toggle(panels.find(entry => entry.link.getAttribute('aria-expanded') === 'true'));
  }

  function mountHomeImageFallback(home) {
    const pending = new WeakSet();
    const icon = './assets/reference/library-icon-27680e5b8.svg';

    function useFallback(image) {
      if (image.tagName !== 'IMG') return;
      const defaultImage = image.closest('.news-card__thumb') ? './hero-study.jpg' : icon;
      const fallback = new URL(image.dataset.fallbackSrc || defaultImage, document.baseURI).href;
      if (pending.has(image) || image.currentSrc === fallback || image.src === fallback) {
        image.classList.add('home-image-unavailable');
        return;
      }

      pending.add(image);
      image.removeAttribute('srcset');
      image.src = fallback;
    }

    home.addEventListener('error', event => useFallback(event.target), true);
    home.querySelectorAll('img').forEach(image => {
      if (image.complete && !image.naturalWidth) useFallback(image);
    });
  }

  function initializeReferenceCarousels(root = document) {
    root.querySelectorAll('.home-hero-slider').forEach(viewport => mountCarousel(viewport));
    root.querySelectorAll('.bandstep-tutors').forEach(mountTutorShowcase);
    root.querySelectorAll('.live-lessons__contents, .our-news__swiper').forEach(mountScrollCarousel);
    root.querySelectorAll('#accordion-faq').forEach(mountFaq);
  }

  const home = document.getElementById('home-view');
  if (home) mountHomeImageFallback(home);

  window.initializeReferenceCarousels = initializeReferenceCarousels;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initializeReferenceCarousels(), { once: true });
  } else {
    initializeReferenceCarousels();
  }
})();
