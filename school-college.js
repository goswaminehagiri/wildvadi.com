/* =========================================================
   WILDVADI SCHOOL & COLLEGE EVENTS - INTERACTIVITY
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

  // 2. Age & Campus Track Tabs
  const trackTabs = document.querySelectorAll('.sc-track-tab[data-track]');
  const trackPanels = document.querySelectorAll('.sc-track-panel[data-track-panel]');

  const activateTrack = (trackName) => {
    trackTabs.forEach((btn) => {
      const active = btn.dataset.track === trackName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    trackPanels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.trackPanel === trackName);
    });
  };

  trackTabs.forEach((btn) => {
    btn.addEventListener('click', () => activateTrack(btn.dataset.track));
  });

  // Hero quick-jump pills can also pre-select the matching track
  document.querySelectorAll('[data-jump-track]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetTrack = link.dataset.jumpTrack;
      if (targetTrack) activateTrack(targetTrack);
    });
  });

  // 3. FAQ Accordion
  const faqItems = document.querySelectorAll('.sc-faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.sc-faq-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.sc-faq-btn');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 4. Student & Complimentary Faculty Pass Estimator
  const studentRange = document.getElementById('scStudentRange');
  const studentOut = document.getElementById('scStudentOut');
  const freeStaffOut = document.getElementById('scFreeStaffOut');
  const busEstOut = document.getElementById('scBusEstOut');
  const studentInput = document.getElementById('scStudentCountInput');

  const updateEstimator = (count) => {
    const num = Math.max(25, Math.min(600, Number(count) || 80));
    if (studentOut) studentOut.textContent = `${num} Students`;
    if (freeStaffOut) freeStaffOut.textContent = String(Math.max(1, Math.floor(num / 15)));
    if (busEstOut) busEstOut.textContent = String(Math.max(1, Math.ceil(num / 45)));
    if (studentInput && document.activeElement !== studentInput) {
      studentInput.value = String(num);
    }
  };

  if (studentRange) {
    studentRange.addEventListener('input', () => updateEstimator(studentRange.value));
    updateEstimator(studentRange.value);
  }

  // 5. Excursion Enquiry Form Validation & Feedback
  const form = document.getElementById('scEnquiryForm');
  const statusEl = document.getElementById('scFormStatus');

  if (form && statusEl) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const institution = form.institution.value.trim();
      const coordinator = form.coordinator.value.trim();
      const phone = form.phone.value.trim();

      if (!institution || !coordinator || !phone) {
        statusEl.hidden = false;
        statusEl.className = 'sc-form-status is-error';
        statusEl.textContent = 'Please fill in Institution Name, Coordinator Name, and Phone Number.';
        return;
      }

      statusEl.hidden = false;
      statusEl.className = 'sc-form-status is-success';
      statusEl.textContent = `Thank you, ${coordinator}! Our School & College Desk has received the excursion request for ${institution} and will call you within 2 hours.`;
      form.reset();
      if (studentRange) updateEstimator(studentRange.value);
    });
  }
})();
