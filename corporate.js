/* =========================================================
   WILDVADI CORPORATE EVENTS - INTERACTIVITY & ANIMATIONS
   ========================================================= */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  // 2. Hero Sun Motes & Subtle Parallax
  const particlesHost = document.getElementById('heroParticles');
  const corpImg = document.getElementById('corpParallaxImg');
  if (particlesHost && !prefersReducedMotion) {
    for (let i = 0; i < 12; i += 1) {
      const mote = document.createElement('span');
      mote.className = 'sun-mote';
      const size = 6 + Math.random() * 10;
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.left = `${10 + Math.random() * 82}%`;
      mote.style.top = `${18 + Math.random() * 68}%`;
      mote.style.setProperty('--dur', `${7 + Math.random() * 6}s`);
      mote.style.setProperty('--del', `${Math.random() * 4}s`);
      particlesHost.appendChild(mote);
    }
  }

  const corpHero = document.querySelector('.corp-hero');
  if (corpHero && corpImg && !prefersReducedMotion) {
    corpHero.addEventListener('mousemove', (e) => {
      const rect = corpHero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      corpImg.style.transform = `scale(1.05) translate(${nx * -12}px, ${ny * -8}px)`;
    });
    corpHero.addEventListener('mouseleave', () => {
      corpImg.style.transform = 'scale(1.04)';
    });
  }

  // 3. Scroll Reveal Observer
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 4. Activity Filter Tabs
  const actTabs = document.querySelectorAll('.act-tab[data-act]');
  const actCards = document.querySelectorAll('.corp-act-card[data-act]');
  actTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.dataset.act || 'all';
      actTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
      actCards.forEach((card) => {
        const match = cat === 'all' || card.dataset.act === cat;
        card.classList.toggle('is-hidden-act', !match);
      });
    });
  });

  // 5. Big Corporate Gallery Scroll Reveal, Parallax & Lightbox
  const corpGalleryPhotos = [
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261010-WA0031.jpg', caption: 'Team Spirit — Corporate Offsite Crew' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260922-WA0078.jpg', caption: 'Sky Thrills — Flying Fox Challenge' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261010-WA0030.jpg', caption: 'Strategy — Paintball Arena' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260423-WA0088.jpg', caption: 'The Park — A Welcoming Entrance' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261121-WA0028.jpg', caption: 'Atmosphere — 15+ Acres of Green' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261023-WA0056.jpg', caption: 'Family Fun — Mini Safari Ride' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260705-WA0026.jpg', caption: 'Celebration — Rain Dance & DJ' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261010-WA0025.jpg', caption: 'Indoor Play — A Break Between Adventures' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260423-WA0088.jpg', caption: 'Welcome — Park Entrance' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261003-WA0014.jpg', caption: 'Adventure — Explore Together' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261010-WA0027.jpg', caption: 'Team Time — Shared Memories' },
    { src: 'assets/banner.jfif', caption: 'WildVadi — Step Out. Live Wild.' }
  ];

  const bentoItems = Array.from(document.querySelectorAll('#corpGalGrid .bento-item'));
  if (bentoItems.length > 0) {
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const galObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-shown');
              galObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      bentoItems.forEach((el) => galObs.observe(el));
    } else {
      bentoItems.forEach((el) => el.classList.add('is-shown'));
    }
  }

  const photoModal = document.getElementById('photoModal');
  const photoModalImg = document.getElementById('photoModalImg');
  const photoModalCaption = document.getElementById('photoModalCaption');
  const photoModalClose = document.getElementById('photoModalClose');
  const photoModalBackdrop = document.getElementById('photoModalBackdrop');
  const photoModalPrev = document.getElementById('photoModalPrev');
  const photoModalNext = document.getElementById('photoModalNext');
  let modalIdx = 0;

  function showModalPhoto(idx) {
    modalIdx = (idx + corpGalleryPhotos.length) % corpGalleryPhotos.length;
    const item = corpGalleryPhotos[modalIdx];
    if (photoModalImg) {
      photoModalImg.src = item.src;
      photoModalImg.alt = item.caption;
    }
    if (photoModalCaption) photoModalCaption.textContent = item.caption;
  }

  bentoItems.forEach((item) => {
    item.addEventListener('click', () => {
      if (!photoModal) return;
      showModalPhoto(Number(item.dataset.galIdx) || 0);
      photoModal.hidden = false;
    });
  });

  const closeModal = () => { if (photoModal) photoModal.hidden = true; };
  if (photoModalClose) photoModalClose.addEventListener('click', closeModal);
  if (photoModalBackdrop) photoModalBackdrop.addEventListener('click', closeModal);
  if (photoModalPrev) photoModalPrev.addEventListener('click', () => showModalPhoto(modalIdx - 1));
  if (photoModalNext) photoModalNext.addEventListener('click', () => showModalPhoto(modalIdx + 1));

  document.addEventListener('keydown', (e) => {
    if (!photoModal || photoModal.hidden) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') showModalPhoto(modalIdx - 1);
    if (e.key === 'ArrowRight') showModalPhoto(modalIdx + 1);
  });

  // 6. Corporate Enquiry Form Validation & Confirmation
  const corpForm = document.getElementById('corpEnquiryForm');
  const corpStatus = document.getElementById('corpFormStatus');
  if (corpForm && corpStatus) {
    corpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const company = corpForm.company.value.trim();
      const name = corpForm.name.value.trim();
      const email = corpForm.email.value.trim();
      const phone = corpForm.phone.value.trim();

      corpStatus.hidden = false;
      if (!company || !name || !email || !phone) {
        corpStatus.className = 'form-status-msg is-error';
        corpStatus.textContent = 'Please fill in your company name, contact name, email, and phone number.';
        return;
      }

      corpStatus.className = 'form-status-msg is-success';
      corpStatus.textContent = `Thank you, ${name}! Our corporate events team has received your enquiry for ${company} and will reach out shortly.`;
      corpForm.reset();
    });
  }
})();
