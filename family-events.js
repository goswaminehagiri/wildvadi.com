/* =========================================================
   WILDVADI FAMILY EVENTS & CELEBRATIONS - INTERACTIVITY
   ========================================================= */

(() => {
  // 1. Header Scroll State & Mobile Nav
  const header = document.querySelector('.site-header');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  const syncHeader = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Ambient Celebration Confetti in Hero
  const confettiHost = document.getElementById('famConfetti');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (confettiHost && !prefersReducedMotion) {
    const colors = ['#d6336c', '#f59f00', '#2b8a3e', '#ff8fb3', '#ffd43b'];
    for (let i = 0; i < 16; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'fam-spark';
      const size = 8 + Math.random() * 10;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${5 + Math.random() * 90}%`;
      dot.style.top = `${10 + Math.random() * 78}%`;
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty('--dur', `${6 + Math.random() * 5}s`);
      dot.style.setProperty('--del', `${Math.random() * 3}s`);
      confettiHost.appendChild(dot);
    }
  }

  // 3. Occasion Quick-Select Cards -> Sync with Enquiry Select
  const occCards = document.querySelectorAll('.fam-occ-card[data-occ]');
  const occasionSelect = document.getElementById('famOccasionSelect');
  const blueprintTitle = document.getElementById('famBlueprintTitle');

  occCards.forEach((card) => {
    card.addEventListener('click', () => {
      occCards.forEach((c) => c.classList.remove('is-selected'));
      card.classList.add('is-selected');
      const occ = card.dataset.occ;
      const label = card.querySelector('h3')?.textContent || 'Family Celebration';
      if (occasionSelect && occ) occasionSelect.value = occ;
      if (blueprintTitle) blueprintTitle.textContent = label;
    });
  });

  // 4. Interactive Party Vibe Builder
  const addonBtns = document.querySelectorAll('.fam-addon-btn[data-addon]');
  const blueprintList = document.getElementById('famBlueprintList');
  const notesField = document.getElementById('famNotes');

  const syncBlueprint = () => {
    const selected = Array.from(addonBtns)
      .filter((btn) => btn.classList.contains('is-active'))
      .map((btn) => btn.dataset.addon);

    if (blueprintList) {
      blueprintList.innerHTML = '';
      if (selected.length === 0) {
        const li = document.createElement('li');
        li.textContent = '✨ Standard All-Day Adventure & Buffet Access';
        blueprintList.appendChild(li);
      } else {
        selected.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = `✓ ${item}`;
          blueprintList.appendChild(li);
        });
      }
    }

    if (notesField && selected.length > 0) {
      notesField.placeholder = `Selected add-ons: ${selected.join(', ')}`;
    }
  };

  addonBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('is-active');
      syncBlueprint();
    });
  });
  syncBlueprint();

  // 5. Big Family Photos Slider
  const sliderShell = document.getElementById('famPhotoSlider');
  const sliderTrack = document.getElementById('famSliderTrack');
  const prevBtn = document.getElementById('famSlidePrev');
  const nextBtn = document.getElementById('famSlideNext');
  const counterEl = document.getElementById('famSlideCounter');
  const thumbBtns = Array.from(document.querySelectorAll('#famSliderThumbs .fam-thumb'));
  const totalSlides = thumbBtns.length;

  if (sliderTrack && totalSlides > 0) {
    let activeIdx = 0;
    let autoTimer = null;

    const goToSlide = (idx) => {
      activeIdx = (idx + totalSlides) % totalSlides;
      sliderTrack.style.transform = `translateX(-${activeIdx * 100}%)`;
      if (counterEl) counterEl.textContent = `${activeIdx + 1} / ${totalSlides}`;
      thumbBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === activeIdx));
    };

    const startAuto = () => {
      if (prefersReducedMotion) return;
      clearInterval(autoTimer);
      autoTimer = setInterval(() => goToSlide(activeIdx + 1), 4500);
    };

    const stopAuto = () => clearInterval(autoTimer);

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToSlide(activeIdx - 1);
        startAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToSlide(activeIdx + 1);
        startAuto();
      });
    }

    thumbBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        goToSlide(Number(btn.dataset.slideIdx) || 0);
        startAuto();
      });
    });

    if (sliderShell) {
      sliderShell.addEventListener('mouseenter', stopAuto);
      sliderShell.addEventListener('mouseleave', startAuto);

      let touchStartX = 0;
      sliderShell.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });
      sliderShell.addEventListener('touchend', (e) => {
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) > 40) {
          goToSlide(diff < 0 ? activeIdx + 1 : activeIdx - 1);
          startAuto();
        }
      }, { passive: true });
    }

    goToSlide(0);
    startAuto();
  }

  // 6. Family Enquiry Form Validation
  const form = document.getElementById('famEnquiryForm');
  const statusEl = document.getElementById('famFormStatus');

  if (form && statusEl) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const hostName = form.hostName.value.trim();
      const phone = form.phone.value.trim();

      if (!hostName || !phone) {
        statusEl.hidden = false;
        statusEl.className = 'fam-form-status is-error';
        statusEl.textContent = 'Please enter your Name and Phone / WhatsApp number.';
        return;
      }

      statusEl.hidden = false;
      statusEl.className = 'fam-form-status is-success';
      statusEl.textContent = `Wonderful, ${hostName}! Our Family Celebrations host will reach out within 2 hours with cabana options and custom pricing.`;
      form.reset();
    });
  }
})();
