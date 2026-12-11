/* =========================================================
   WILDVADI HOMEPAGE - INTERACTIVE MOTION & CAROUSELS
   ========================================================= */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Floating Header Scroll State & Mobile Nav
  const header = document.querySelector('.site-header');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  if (navToggle && navLinks) {
    const closeOutingDropdown = () => {
      navLinks.querySelectorAll('.nav-dropdown.is-open').forEach((dropdown) => {
        dropdown.classList.remove('is-open');
        dropdown.querySelector('.nav-dropdown-trigger').setAttribute('aria-expanded', 'false');
      });
    };

    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
      if (!open) closeOutingDropdown();
    });

    navLinks.querySelectorAll('.nav-dropdown').forEach((dropdown) => {
      const trigger = dropdown.querySelector('.nav-dropdown-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        const open = dropdown.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(open));
      });

      dropdown.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        dropdown.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus();
      });
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        closeOutingDropdown();
      });
    });

    document.addEventListener('click', (event) => {
      navLinks.querySelectorAll('.nav-dropdown.is-open').forEach((dropdown) => {
        if (dropdown.contains(event.target)) return;
        dropdown.classList.remove('is-open');
        dropdown.querySelector('.nav-dropdown-trigger').setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Cinematic Hero Slider with Vertical Nav, Next-3 Thumbnails & Animated Progress
  const heroSlides = Array.from(document.querySelectorAll('#heroSlides .hero-slide'));
  const vertDots = Array.from(document.querySelectorAll('#heroVertDots .hero-vdot'));
  const slideCurrentEl = document.getElementById('heroSlideCurrent');
  const prevBtn = document.getElementById('heroPrevBtn');
  const nextBtn = document.getElementById('heroNextBtn');
  const thumbsRow = document.getElementById('heroThumbsRow');
  const progressFill = document.getElementById('heroProgressFill');
  const ringProgress = document.getElementById('heroRingProgress');
  const exploreBtn = document.getElementById('heroExploreBtn');

  if (heroSlides.length > 0) {
    const SLIDE_DURATION = 6500;
    const RING_CIRCUMFERENCE = 352;
    let activeIdx = 0;
    let slideStart = performance.now();
    let rafId = null;

    const renderNextThreeThumbs = (currentIdx) => {
      if (!thumbsRow) return;
      const cards = [];
      for (let offset = 1; offset <= 3; offset += 1) {
        const idx = (currentIdx + offset) % heroSlides.length;
        const slide = heroSlides[idx];
        const title = slide.getAttribute('data-title') || `Slide ${idx + 1}`;
        const thumb = slide.getAttribute('data-thumb') || 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260922-WA0078.jpg';
        const num = String(idx + 1).padStart(2, '0');
        cards.push(`
          <button type="button" class="hero-thumb-card" data-goto="${idx}" aria-label="Go to slide ${num}: ${title}">
            <img src="${thumb}" alt="${title}" />
            <div class="hero-thumb-meta">
              <small>${num} / NEXT</small>
              <strong>${title}</strong>
            </div>
          </button>
        `);
      }
      thumbsRow.innerHTML = cards.join('');
      thumbsRow.querySelectorAll('.hero-thumb-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = Number(btn.getAttribute('data-goto'));
          goToSlide(target);
        });
      });
    };

    const goToSlide = (nextIdx) => {
      activeIdx = ((nextIdx % heroSlides.length) + heroSlides.length) % heroSlides.length;
      heroSlides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === activeIdx);
      });
      vertDots.forEach((dot, i) => {
        const isCurrent = i === activeIdx;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-selected', String(isCurrent));
      });
      if (slideCurrentEl) {
        slideCurrentEl.textContent = String(activeIdx + 1).padStart(2, '0');
      }
      if (exploreBtn) {
        const href = heroSlides[activeIdx].getAttribute('data-href') || '#attractions';
        exploreBtn.setAttribute('href', href);
      }
      renderNextThreeThumbs(activeIdx);
      slideStart = performance.now();
    };

    const tickProgress = (now) => {
      const elapsed = now - slideStart;
      const ratio = prefersReducedMotion ? 0 : Math.min(elapsed / SLIDE_DURATION, 1);

      if (progressFill) {
        progressFill.style.width = `${ratio * 100}%`;
      }
      if (ringProgress) {
        ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
      }

      if (!prefersReducedMotion && elapsed >= SLIDE_DURATION) {
        goToSlide(activeIdx + 1);
      }
      rafId = requestAnimationFrame(tickProgress);
    };

    vertDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        goToSlide(Number(dot.getAttribute('data-goto')));
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => goToSlide(activeIdx - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => goToSlide(activeIdx + 1));
    }

    goToSlide(0);
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tickProgress);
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
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 4. 3D Tilt Cards
  if (!prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(800px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-9px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    // 5. Magnetic Pill Buttons
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px) scale(1.03)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // 6. Interactive "Your Day at WildVadi" Trail & Live Spotlight
  const dayStories = [
    {
      badge: '01 • WELCOME GATE',
      img: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260208-WA0042.jpg',
      alt: 'Morning arrival at WildVadi Gurugram',
      text: 'Check in, grab your adventure wristband, and stroll into 15+ acres of sunlit greenery in Gurugram.'
    },
    {
      badge: '02 • SKY & ACTION ZONES',
      img: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260922-WA0078.jpg',
      alt: 'Flying Fox zipline and sky adventures at WildVadi',
      text: 'Soar on the Flying Fox zipline, race ATVs on rugged trails, and challenge your crew at Paintball.'
    },
    {
      badge: '03 • CULINARY SAFARI',
      img: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260615-WA0045.jpg',
      alt: 'Fresh Maharaja Thali and meals at Culinary Safari',
      text: 'Recharge with fresh park meals, cool off in the Splash Zone, and dance under the open-air Rain Dance.'
    },
    {
      badge: '04 • GOLDEN HOUR MEMORIES',
      img: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261121-WA0028.jpg',
      alt: 'Golden hour sunset over WildVadi forest',
      text: 'Capture sunset Polaroid moments by the wooden towers and head home with unforgettable stories.'
    }
  ];

  const journeySteps = Array.from(document.querySelectorAll('#dayJourney .journey-step'));
  const dayTrailFill = document.getElementById('dayTrailFill');
  const daySpotCard = document.getElementById('daySpotlightCard');
  const daySpotBadge = document.getElementById('daySpotBadge');
  const daySpotText = document.getElementById('daySpotText');
  const dayStageImg = document.getElementById('dayStageImg');

  if (journeySteps.length > 0) {
    let activeStep = 0;
    let stepTimer = null;

    const setLitStep = (idx) => {
      activeStep = idx;
      journeySteps.forEach((step, i) => {
        const isCurrent = i === activeStep;
        step.classList.toggle('is-lit', isCurrent);
        step.setAttribute('aria-pressed', String(isCurrent));
      });

      if (dayTrailFill) {
        const pct = (activeStep / (journeySteps.length - 1)) * 100;
        dayTrailFill.style.width = `${pct}%`;
      }

      if (daySpotCard && daySpotBadge && daySpotText && dayStories[activeStep]) {
        daySpotCard.classList.add('is-switching');
        window.setTimeout(() => {
          daySpotBadge.textContent = dayStories[activeStep].badge;
          daySpotText.textContent = dayStories[activeStep].text;
          if (dayStageImg && dayStories[activeStep].img) {
            dayStageImg.src = dayStories[activeStep].img;
            dayStageImg.alt = dayStories[activeStep].alt || '';
          }
          daySpotCard.classList.remove('is-switching');
        }, 160);
      }
    };

    const startStepCycle = () => {
      clearInterval(stepTimer);
      if (prefersReducedMotion) return;
      stepTimer = setInterval(() => {
        setLitStep((activeStep + 1) % journeySteps.length);
      }, 3200);
    };

    journeySteps.forEach((step, idx) => {
      step.addEventListener('click', () => {
        clearInterval(stepTimer);
        setLitStep(idx);
        startStepCycle();
      });
      step.addEventListener('mouseenter', () => {
        clearInterval(stepTimer);
        setLitStep(idx);
      });
      step.addEventListener('mouseleave', startStepCycle);
    });

    setLitStep(0);
    startStepCycle();
  }

  // 7. Polaroid & Big Bento Gallery Lightbox + Scroll-Down Cascade & Parallax
  const allGalleryPhotos = [
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260922-WA0078.jpg', caption: 'Sky & Thrills — High Ropes Challenge' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261023-WA0089.jpg', caption: 'Splash & Play — Inflatable Water Fun' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260705-WA0026.jpg', caption: 'Splash & Play — Splash Zone Pool' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261121-WA0028.jpg', caption: 'Groups & Nature — A Place to Pause' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260208-WA0042.jpg', caption: 'Groups & Nature — Park Entrance' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260922-WA0078.jpg', caption: 'Sky & Thrills — High Ropes Course' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261023-WA0056.jpg', caption: 'Family Fun — Mini Safari Ride' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261010-WA0030.jpg', caption: 'Sky & Thrills — Paintball Arena' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261010-WA0025.jpg', caption: 'Indoor Play — Young Explorers' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261023-WA0091.jpg', caption: 'Groups & Nature — School Trips' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261010-WA0031.jpg', caption: 'Groups & Nature — Corporate Team Day' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261003-WA0079.jpg', caption: 'Groups & Nature — Birthday Bashes' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260705-WA0026.jpg', caption: 'Splash & Play — Splash Zone Pool' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261010-WA0025.jpg', caption: 'Groups & Nature — Friends & Games' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20260922-WA0078.jpg', caption: 'Sky & Thrills — Park Highlights' },
    { src: 'assets/Photo%20Clips%20-20261211T060533Z-1-001/IMG-20261024-WA0088.jpg', caption: 'Groups & Nature — Shared Moments' }
  ];

  const polaroidMap = [14, 5, 2, 6, 7];

  const photoModal = document.getElementById('photoModal');
  const photoModalImg = document.getElementById('photoModalImg');
  const photoModalCaption = document.getElementById('photoModalCaption');
  const photoModalClose = document.getElementById('photoModalClose');
  const photoModalBackdrop = document.getElementById('photoModalBackdrop');
  const photoModalPrev = document.getElementById('photoModalPrev');
  const photoModalNext = document.getElementById('photoModalNext');
  let modalIdx = 0;

  function showModalPhoto(idx) {
    modalIdx = (idx + allGalleryPhotos.length) % allGalleryPhotos.length;
    const item = allGalleryPhotos[modalIdx];
    if (photoModalImg) {
      photoModalImg.src = item.src;
      photoModalImg.alt = item.caption;
    }
    if (photoModalCaption) photoModalCaption.textContent = item.caption;
  }

  function openModal(idx) {
    if (!photoModal) return;
    showModalPhoto(idx);
    photoModal.hidden = false;
  }

  function closeModal() {
    if (!photoModal) return;
    photoModal.hidden = true;
  }

  document.querySelectorAll('.polaroid-tile[data-index]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const pIdx = Number(tile.dataset.index) || 0;
      openModal(polaroidMap[pIdx] ?? 0);
    });
  });

  const bigGalGrid = document.getElementById('bigGalGrid');
  const bentoItems = Array.from(document.querySelectorAll('.bento-item'));

  bentoItems.forEach((item) => {
    item.addEventListener('click', () => {
      openModal(Number(item.dataset.galIdx) || 0);
    });
  });

  // Scroll-down cascade reveal for Bento Gallery
  if (bentoItems.length > 0) {
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const galObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-shown');
              galObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
      );
      bentoItems.forEach((el) => galObserver.observe(el));
    } else {
      bentoItems.forEach((el) => el.classList.add('is-shown'));
    }
  }

  // Subtle scroll-linked parallax drift on alternating Bento tiles
  if (bigGalGrid && !prefersReducedMotion) {
    let ticking = false;
    const updateGalleryParallax = () => {
      const rect = bigGalGrid.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom > 0 && rect.top < vh) {
        const progress = (vh - rect.top) / (vh + rect.height) - 0.5;
        bentoItems.forEach((item, idx) => {
          if (!item.classList.contains('is-shown')) return;
          const dir = idx % 2 === 0 ? -1 : 1;
          item.style.setProperty('--scroll-y', `${(progress * 18 * dir).toFixed(1)}px`);
        });
      }
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(updateGalleryParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // Category filter buttons for Big Gallery
  document.querySelectorAll('.gal-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat || 'all';
      document.querySelectorAll('.gal-filter-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      bentoItems.forEach((item) => {
        const match = cat === 'all' || item.dataset.cat === cat;
        item.classList.toggle('is-hidden-cat', !match);
        if (match) item.classList.add('is-shown');
      });
    });
  });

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

  // 8. Verified Google & TripAdvisor Reviews Carousel (Exact wildvadi.com data)
  const GOOGLE_REVIEW_URL = 'https://shorturl.at/1l2ru';
  const TRIPADVISOR_REVIEW_URL = 'https://www.tripadvisor.in/Attraction_Review-g297615-d33256722-Reviews-Wildvadi_Theme_Park-Gurugram_Gurgaon_Gurgaon_District_Haryana.html';

  const reviewsData = [
    {
      platform: 'google',
      name: 'Shruti Agarwal',
      date: '5 months ago',
      headline: '',
      text: 'Wildvadi Theme Park, Gurugram, is a perfect adventure getaway! The zip-lining, rock climbing, and rope courses were thrilling and tested our endurance. The ATV rides and archery added an extra dose of excitement. Swimming pool and rain dance is amazing and has my heart. The park is well-maintained, with friendly staff and great food options. A must-visit for adventure lovers looking for a fun-filled day!'
    },
    {
      platform: 'tripadvisor',
      name: 'Cruiser10888635552',
      date: 'Jul 2025',
      headline: 'This place is amazing for a school picnic in Delhi NCR.',
      text: "This place is amazing for a school picnic in Delhi NCR. As a teacher, I appreciated how clean, safe, and engaging the park was. The puppet shows, splash zone, and jungle safari were the kids' favorites!"
    },
    {
      platform: 'google',
      name: 'Kiran Dagar',
      date: '5 months ago',
      headline: '',
      text: 'Today I visit wildvaid theme park on Gurgaon sec59 ..My experience was so good , today is a fantastic day with lots of fun filled adventures 😜Me nd my hubby enjoyed very much … full paisa vasool 🤘🏻 nd one more thing ..food was ver delicious,🤤 i love it 😍 You go with you family friends and kids also everyone can have fun there I high recommend to go🤘🏻'
    },
    {
      platform: 'tripadvisor',
      name: 'Journey39667174163',
      date: 'Jul 2025',
      headline: 'I love it ❤️',
      text: "A hidden gem for adventure lovers! If you're looking for an adventure park near Gurgaon or Delhi NCR, Wildvadi offers an unbeatable mix of fun, thrill, and nature. Don't miss the sky roller -it's a must-try!"
    },
    {
      platform: 'google',
      name: 'Vikash Goswami',
      date: '4 months ago',
      headline: '',
      text: 'My experience was to much good , And I really thankful for the staff members who guide us very excellently. There are lots of activities I have ever seen , Like Zip lines , hanuman zip line , cycle , rolling , and my favourite one colour ball fight and many more ❤️. And the quality of food 😍 I really love it . I suggest the all of that must have to visit in this adventure park ( wildvadi park ) and share your experience.'
    },
    {
      platform: 'google',
      name: 'Dharmendra Kumar',
      date: '2 weeks ago',
      headline: '',
      text: "Let the little ones run free in a jungle-themed play area filled with slides, sand pits, and painting activities. It's the ultimate playground for your young adventurers!"
    },
    {
      platform: 'tripadvisor',
      name: 'Sumit C',
      date: 'Jul 2025',
      headline: 'Nice',
      text: 'The best adventure park in Gurgaon where we can visit with family and enjoy the best place family for best enjoy and life and we can enjoy so many adventures park'
    }
  ];

  const reviewQuote = document.getElementById('reviewQuote');
  const reviewAuthor = document.getElementById('reviewAuthor');
  const reviewAvatar = document.getElementById('reviewAvatar');
  const reviewDate = document.getElementById('reviewDate');
  const reviewHeadline = document.getElementById('reviewHeadline');
  const reviewPlatformTag = document.getElementById('reviewPlatformTag');
  const reviewVerifiedLogo = document.getElementById('reviewVerifiedLogo');
  const reviewSlideBox = document.getElementById('reviewSlideBox');
  const reviewDots = document.getElementById('reviewDots');
  const revPrev = document.getElementById('revPrev');
  const revNext = document.getElementById('revNext');
  const writeReviewBtn = document.getElementById('writeReviewBtn');
  const scoreBadgeLink = document.getElementById('scoreBadgeLink');
  const scorePlatLogo = document.getElementById('scorePlatLogo');
  const scorePlatNum = document.getElementById('scorePlatNum');
  const scorePlatCount = document.getElementById('scorePlatCount');

  if (reviewQuote && reviewAuthor && reviewDots) {
    let activePlatform = 'all';
    let filteredReviews = reviewsData.slice();
    let revIdx = 0;
    let revTimer = null;

    function rebuildDots() {
      reviewDots.innerHTML = '';
      filteredReviews.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Show review ${idx + 1}`);
        dot.classList.toggle('is-active', idx === revIdx);
        dot.addEventListener('click', () => {
          goReview(idx);
          restartRevTimer();
        });
        reviewDots.appendChild(dot);
      });
    }

    function updateSummaryBox(platformForBox) {
      const isTrip = platformForBox === 'tripadvisor';
      if (scoreBadgeLink) scoreBadgeLink.href = isTrip ? TRIPADVISOR_REVIEW_URL : GOOGLE_REVIEW_URL;
      if (writeReviewBtn) writeReviewBtn.href = isTrip ? TRIPADVISOR_REVIEW_URL : GOOGLE_REVIEW_URL;
      if (scorePlatLogo) {
        scorePlatLogo.src = isTrip
          ? 'https://www.wildvadi.com/assets/images/google/tripads.png'
          : 'https://www.wildvadi.com/assets/images/google/google-rating.png';
        scorePlatLogo.alt = isTrip ? 'Tripadvisor' : 'Google';
      }
      if (scorePlatNum) scorePlatNum.textContent = isTrip ? '5.0' : '4.6';
      if (scorePlatCount) {
        scorePlatCount.textContent = isTrip ? 'Based on 3 TripAdvisor reviews' : 'Based on 63 Google reviews';
      }
    }

    function renderReviewContent(idx) {
      const item = filteredReviews[idx];
      if (!item) return;
      const isTrip = item.platform === 'tripadvisor';

      reviewQuote.textContent = `"${item.text}"`;
      reviewAuthor.textContent = item.name;
      if (reviewDate) reviewDate.textContent = item.date;

      if (reviewHeadline) {
        if (item.headline) {
          reviewHeadline.textContent = item.headline;
          reviewHeadline.hidden = false;
        } else {
          reviewHeadline.hidden = true;
        }
      }

      if (reviewPlatformTag) {
        reviewPlatformTag.textContent = isTrip ? 'TripAdvisor Review' : 'Google Review';
        reviewPlatformTag.classList.toggle('is-trip', isTrip);
      }

      if (reviewAvatar) {
        const initial = item.name.trim().charAt(0).toUpperCase();
        reviewAvatar.textContent = initial;
      }

      if (reviewVerifiedLogo) {
        reviewVerifiedLogo.innerHTML = isTrip
          ? '<span class="trip-verified-chip">★ TripAdvisor</span>'
          : '<img src="https://www.wildvadi.com/assets/images/google/posted-on-google.png" alt="Posted on Google" />';
      }

      if (activePlatform === 'all') {
        updateSummaryBox(item.platform);
      }

      reviewDots.querySelectorAll('button').forEach((d, i) => {
        d.classList.toggle('is-active', i === idx);
      });
    }

    function goReview(nextIdx) {
      revIdx = (nextIdx + filteredReviews.length) % filteredReviews.length;
      if (!reviewSlideBox || prefersReducedMotion) {
        renderReviewContent(revIdx);
        return;
      }
      reviewSlideBox.classList.add('is-fading');
      window.setTimeout(() => {
        renderReviewContent(revIdx);
        reviewSlideBox.classList.remove('is-fading');
      }, 200);
    }

    function restartRevTimer() {
      clearInterval(revTimer);
      if (prefersReducedMotion) return;
      revTimer = setInterval(() => goReview(revIdx + 1), 5400);
    }

    document.querySelectorAll('.plat-pill[data-plat]').forEach((pill) => {
      pill.addEventListener('click', () => {
        activePlatform = pill.dataset.plat || 'all';
        document.querySelectorAll('.plat-pill[data-plat]').forEach((p) => {
          const active = p === pill;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-selected', String(active));
        });
        filteredReviews =
          activePlatform === 'all'
            ? reviewsData.slice()
            : reviewsData.filter((r) => r.platform === activePlatform);
        revIdx = 0;
        rebuildDots();
        updateSummaryBox(activePlatform === 'tripadvisor' ? 'tripadvisor' : 'google');
        renderReviewContent(0);
        restartRevTimer();
      });
    });

    if (revPrev) {
      revPrev.addEventListener('click', () => {
        goReview(revIdx - 1);
        restartRevTimer();
      });
    }
    if (revNext) {
      revNext.addEventListener('click', () => {
        goReview(revIdx + 1);
        restartRevTimer();
      });
    }

    rebuildDots();
    updateSummaryBox('google');
    renderReviewContent(0);
    restartRevTimer();
  }

  // 9. Animated Count-Up for Highlighted Park-at-a-Glance Stats
  const glanceStats = document.getElementById('glanceStats');
  if (glanceStats && !prefersReducedMotion && 'IntersectionObserver' in window) {
    const statEls = glanceStats.querySelectorAll('.stat-num[data-count]');
    const statObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          statEls.forEach((el) => {
            const target = parseFloat(el.dataset.count || '0');
            const decimals = parseInt(el.dataset.decimals || '0', 10);
            const suffix = el.dataset.suffix || '';
            const duration = 1100;
            const start = performance.now();

            const tick = (now) => {
              const progress = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              const val = (target * eased).toFixed(decimals);
              el.textContent = `${val}${suffix}`;
              if (progress < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          });
          statObserver.disconnect();
        });
      },
      { threshold: 0.35 }
    );
    statObserver.observe(glanceStats);
  }
  // 10. Big "Find Your Kind of Adventure" Interactive Slider
  const advViewport = document.getElementById('advViewport');
  const advTrack = document.getElementById('advTrack');
  const advPrev = document.getElementById('advPrev');
  const advNext = document.getElementById('advNext');
  const advCounter = document.getElementById('advCounter');
  const advSlides = Array.from(document.querySelectorAll('.adv-slide-card'));
  const advPills = Array.from(document.querySelectorAll('.adv-pill'));

  if (advViewport && advTrack && advSlides.length > 0) {
    let advIdx = 0;
    let advTimer = null;

    function updateAdvSlider(nextIdx) {
      advIdx = (nextIdx + advSlides.length) % advSlides.length;

      advSlides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === advIdx);
      });
      advPills.forEach((pill, i) => {
        pill.classList.toggle('is-active', i === advIdx);
      });
      if (advCounter) {
        advCounter.textContent = `${String(advIdx + 1).padStart(2, '0')} / ${String(advSlides.length).padStart(2, '0')}`;
      }

      const activeCard = advSlides[advIdx];
      const maxScroll = Math.max(0, advTrack.scrollWidth - advViewport.clientWidth);
      const offset = Math.min(maxScroll, Math.max(0, activeCard.offsetLeft - advSlides[0].offsetLeft));
      advTrack.style.transform = `translateX(${-offset}px)`;
    }

    function restartAdvTimer() {
      clearInterval(advTimer);
      if (prefersReducedMotion) return;
      advTimer = setInterval(() => updateAdvSlider(advIdx + 1), 4600);
    }

    if (advPrev) {
      advPrev.addEventListener('click', () => {
        updateAdvSlider(advIdx - 1);
        restartAdvTimer();
      });
    }

    if (advNext) {
      advNext.addEventListener('click', () => {
        updateAdvSlider(advIdx + 1);
        restartAdvTimer();
      });
    }

    advPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        updateAdvSlider(Number(pill.dataset.slide) || 0);
        restartAdvTimer();
      });
    });

    let touchStartX = 0;
    advViewport.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    advViewport.addEventListener('touchend', (e) => {
      const delta = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 45) {
        updateAdvSlider(delta < 0 ? advIdx + 1 : advIdx - 1);
        restartAdvTimer();
      }
    }, { passive: true });

    advViewport.addEventListener('mouseenter', () => clearInterval(advTimer));
    advViewport.addEventListener('mouseleave', restartAdvTimer);
    window.addEventListener('resize', () => updateAdvSlider(advIdx));

    updateAdvSlider(0);
    restartAdvTimer();
  }

  // 11. Culinary Safari Meal-Time Highlight & Menu Board Filter
  const mealTabs = document.querySelectorAll('.meal-tab[data-meal]');
  const foodCards = document.querySelectorAll('.food-card[data-meal]');
  const foodMenuItems = document.querySelectorAll('.food-menu-item[data-meal]');
  if (mealTabs.length > 0 && (foodCards.length > 0 || foodMenuItems.length > 0)) {
    mealTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const meal = tab.dataset.meal || 'all';
        mealTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        foodCards.forEach((card) => {
          const match = meal === 'all' || card.dataset.meal === meal;
          card.classList.toggle('is-dimmed', !match);
          card.classList.toggle('is-highlighted', meal !== 'all' && match);
        });
        foodMenuItems.forEach((item) => {
          const match = meal === 'all' || item.dataset.meal === meal;
          item.classList.toggle('is-hidden', !match);
        });
      });
    });
  }
})();


/* ================= FAQ TOPIC FILTER & ACCORDION ================= */
(() => {
  const topicBtns = document.querySelectorAll('#faqTopicPills .faq-topic-btn');
  const faqItems = document.querySelectorAll('#faqProList .faq-pro-item');
  if (!topicBtns.length || !faqItems.length) return;

  topicBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const topic = btn.dataset.topic || 'all';
      topicBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      let openedFirst = false;
      faqItems.forEach((item) => {
        const match = topic === 'all' || item.dataset.topic === topic;
        item.classList.toggle('is-hidden', !match);
        if (match && !openedFirst) {
          item.open = true;
          openedFirst = true;
        } else if (!match) {
          item.open = false;
        }
      });
    });
  });

  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
})();


/* ================= EXPANDING ADVENTURE ZONE BLADES ================= */
(() => {
  const blades = Array.from(document.querySelectorAll('#advBladesStage .adv-blade'));
  if (!blades.length) return;

  const activateBlade = (target) => {
    blades.forEach((b) => b.classList.toggle('is-active', b === target));
  };

  blades.forEach((blade) => {
    blade.addEventListener('mouseenter', () => activateBlade(blade));
    blade.addEventListener('click', () => activateBlade(blade));
  });
})();
