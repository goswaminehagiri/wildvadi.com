(() => {
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const dropdowns = Array.from(document.querySelectorAll('.nav-links .nav-dropdown'));
  const closeAllDropdowns = (except = null) => {
    dropdowns.forEach((d) => {
      if (d === except) return;
      d.classList.remove('is-open');
      const t = d.querySelector('.nav-dropdown-trigger');
      if (t) t.setAttribute('aria-expanded', 'false');
    });
  };

  dropdowns.forEach((dropdown) => {
    const trigger = dropdown.querySelector('.nav-dropdown-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = !dropdown.classList.contains('is-open');
      closeAllDropdowns(dropdown);
      dropdown.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });

    dropdown.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      dropdown.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.focus();
    });
  });

  if (dropdowns.length > 0) {
    document.addEventListener('click', (event) => {
      dropdowns.forEach((dropdown) => {
        if (dropdown.contains(event.target)) return;
        dropdown.classList.remove('is-open');
        const t = dropdown.querySelector('.nav-dropdown-trigger');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.querySelectorAll('.page-zones .site-header, .page-tickets .site-header, .page-offers .site-header, .page-gallery .site-header').forEach((header) => {
    const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 36);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  });

  const contactEnquiryForm = document.getElementById('contactEnquiryForm');
  const contactEnquiryStatus = document.getElementById('contactEnquiryStatus');

  if (contactEnquiryForm && contactEnquiryStatus) {
    contactEnquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const formData = new FormData(contactEnquiryForm);
      const name = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const phone = String(formData.get('phone') || '').trim();
      const enquiryType = String(formData.get('enquiryType') || '').trim();
      const message = String(formData.get('message') || '').trim();

      if (!name || !email || !enquiryType || !message) {
        contactEnquiryStatus.hidden = false;
        contactEnquiryStatus.textContent = 'Please complete your name, email, enquiry topic and message.';
        return;
      }

      const subject = `${enquiryType} enquiry - WildVadi`;
      const body = [
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone / WhatsApp: ${phone || 'Not provided'}`,
        `Enquiry type: ${enquiryType}`,
        '',
        message,
      ].join('\n');

      contactEnquiryStatus.hidden = false;
      contactEnquiryStatus.textContent = 'Your email app should open with the enquiry details. Review and send the message to complete your enquiry.';
      window.location.href = `mailto:info@wildvadi.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  const offerFilters = document.querySelectorAll('[data-offer-filter]');
  const offerCards = document.querySelectorAll('[data-offer-category]');
  let updateOfferCarousel = () => {};

  if (offerFilters.length && offerCards.length) {
    offerFilters.forEach((filter) => {
      filter.addEventListener('click', () => {
        const category = filter.dataset.offerFilter;

        offerFilters.forEach((item) => {
          item.classList.remove('is-active');
          item.setAttribute('aria-selected', 'false');
        });
        filter.classList.add('is-active');
        filter.setAttribute('aria-selected', 'true');

        offerCards.forEach((card) => {
          const shouldShow = category === 'all' || card.dataset.offerCategory === category;
          card.classList.toggle('is-hidden', !shouldShow);
        });
        updateOfferCarousel(true);
      });
    });
  }

  const offerCarousel = document.querySelector('[data-offer-carousel]');
  if (offerCarousel) {
    const viewport = offerCarousel.querySelector('[data-offer-viewport]');
    const track = offerCarousel.querySelector('[data-offer-track]');
    const previous = offerCarousel.querySelector('[data-offer-prev]');
    const next = offerCarousel.querySelector('[data-offer-next]');
    const count = offerCarousel.querySelector('[data-offer-count]');
    const progress = offerCarousel.querySelector('[data-offer-progress]');
    const cards = Array.from(offerCards);

    if (viewport && track && previous && next && count && progress) {
      let activeIndex = 0;
      let touchStartX = 0;
      const getVisibleCards = () => cards.filter((card) => !card.classList.contains('is-hidden'));
      const getGap = () => parseFloat(window.getComputedStyle(track).gap) || 0;
      const getStep = () => {
        const firstCard = getVisibleCards()[0];
        return firstCard ? firstCard.getBoundingClientRect().width + getGap() : 0;
      };
      const getVisibleCount = () => {
        const step = getStep();
        return step ? Math.max(1, Math.floor((viewport.clientWidth + getGap()) / step)) : 1;
      };

      updateOfferCarousel = (reset = false) => {
        const visibleCards = getVisibleCards();
        const visibleCount = getVisibleCount();
        const maxIndex = Math.max(0, visibleCards.length - visibleCount);
        if (reset) activeIndex = 0;
        activeIndex = Math.max(0, Math.min(activeIndex, maxIndex));

        track.style.transform = `translate3d(${-activeIndex * getStep()}px, 0, 0)`;
        previous.disabled = activeIndex === 0;
        next.disabled = activeIndex === maxIndex;
        count.textContent = visibleCards.length
          ? `${activeIndex + 1}–${Math.min(activeIndex + visibleCount, visibleCards.length)} / ${visibleCards.length}`
          : '0 / 0';
        progress.style.transform = `scaleX(${maxIndex ? activeIndex / maxIndex : 1})`;
      };

      previous.addEventListener('click', () => {
        activeIndex -= 1;
        updateOfferCarousel();
      });

      next.addEventListener('click', () => {
        activeIndex += 1;
        updateOfferCarousel();
      });

      viewport.addEventListener('touchstart', (event) => {
        touchStartX = event.changedTouches[0].clientX;
      }, { passive: true });

      viewport.addEventListener('touchend', (event) => {
        const swipeDistance = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(swipeDistance) < 45) return;
        activeIndex += swipeDistance < 0 ? 1 : -1;
        updateOfferCarousel();
      }, { passive: true });

      viewport.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          previous.click();
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          next.click();
        }
      });

      window.addEventListener('resize', () => updateOfferCarousel());
      updateOfferCarousel();
    }
  }

  const zoneFilters = document.querySelectorAll('[data-zone-filter]');
  const zoneCards = document.querySelectorAll('[data-category]');

  if (zoneFilters.length && zoneCards.length) {
    zoneFilters.forEach((filter) => {
      filter.addEventListener('click', () => {
        const category = filter.dataset.zoneFilter;

        zoneFilters.forEach((item) => {
          item.classList.remove('is-active');
          item.setAttribute('aria-pressed', 'false');
        });
        filter.classList.add('is-active');
        filter.setAttribute('aria-pressed', 'true');

        zoneCards.forEach((card) => {
          const shouldShow = category === 'all' || card.dataset.category === category;
          card.classList.toggle('is-hidden', !shouldShow);
        });
      });
    });
  }

  document.querySelectorAll('[data-gallery-slider]').forEach((slider) => {
    const viewport = slider.querySelector('[data-gallery-viewport]');
    const track = slider.querySelector('[data-gallery-track]');
    const previous = slider.querySelector('[data-gallery-prev]');
    const next = slider.querySelector('[data-gallery-next]');
    const counter = slider.querySelector('[data-gallery-counter]');
    const progress = slider.querySelector('[data-gallery-progress]');

    if (!viewport || !track || !previous || !next) return;

    const isCardSlider = slider.dataset.gallerySlider === 'cards';
    const originalSlides = Array.from(track.children);
    const slideCount = originalSlides.length;
    const hasLoopClones = !isCardSlider && slideCount > 1;

    if (hasLoopClones) {
      const lastClone = originalSlides[slideCount - 1].cloneNode(true);
      const firstClone = originalSlides[0].cloneNode(true);
      lastClone.dataset.galleryLoopClone = 'true';
      firstClone.dataset.galleryLoopClone = 'true';
      track.insertBefore(lastClone, originalSlides[0]);
      track.appendChild(firstClone);
    }

    const slides = Array.from(track.children);
    let activeIndex = hasLoopClones ? 1 : 0;
    let loopTransitionPending = false;
    let touchStartX = 0;

    if (!slideCount) return;

    const getGap = () => parseFloat(window.getComputedStyle(track).gap) || 0;
    const getStep = () => slides[0].getBoundingClientRect().width + getGap();
    const getTrackOffset = () => {
      if (isCardSlider) return -activeIndex * getStep();

      const currentTransform = window.getComputedStyle(track).transform;
      const currentX = currentTransform === 'none' ? 0 : new DOMMatrixReadOnly(currentTransform).m41;
      const slideBounds = slides[activeIndex].getBoundingClientRect();
      const viewportBounds = viewport.getBoundingClientRect();
      const centerOffset = slideBounds.left + slideBounds.width / 2 - (viewportBounds.left + viewportBounds.width / 2);
      return currentX - centerOffset;
    };
    const getVisibleCount = () => {
      if (!isCardSlider) return 1;
      return Math.max(1, Math.floor((viewport.clientWidth + getGap()) / getStep()));
    };
    const getMaxIndex = () => isCardSlider
      ? Math.max(0, slides.length - getVisibleCount())
      : slides.length - 1;

    const updateSlider = () => {
      const maxIndex = getMaxIndex();
      if (isCardSlider) {
        activeIndex = Math.max(0, Math.min(activeIndex, maxIndex));
      } else if (!hasLoopClones) {
        activeIndex = (activeIndex + slideCount) % slideCount;
      }

      track.style.transform = `translate3d(${getTrackOffset()}px, 0, 0)`;
      previous.disabled = isCardSlider && activeIndex === 0;
      next.disabled = isCardSlider && activeIndex === maxIndex;

      slides.forEach((slide, index) => {
        const isVisible = isCardSlider
          ? index >= activeIndex && index < activeIndex + getVisibleCount()
          : index === activeIndex;
        slide.setAttribute('aria-hidden', String(!isVisible));
        const imageButton = slide.querySelector('button');
        if (imageButton) imageButton.tabIndex = isVisible ? 0 : -1;
      });

      if (counter) {
        const displayedIndex = hasLoopClones
          ? ((activeIndex - 1 + slideCount) % slideCount) + 1
          : activeIndex + 1;
        counter.textContent = `${String(displayedIndex).padStart(2, '0')} / ${String(slideCount).padStart(2, '0')}`;
      }

      if (progress) {
        const progressValue = isCardSlider
          ? (activeIndex + getVisibleCount()) / slides.length
          : (hasLoopClones
            ? (((activeIndex - 1 + slideCount) % slideCount) + 1) / slideCount
            : (activeIndex + 1) / slideCount);
        progress.style.transform = `scaleX(${Math.min(progressValue, 1)})`;
      }
    };

    if (hasLoopClones) {
      track.addEventListener('transitionend', (event) => {
        if (event.target !== track || event.propertyName !== 'transform') return;

        if (activeIndex === 0 || activeIndex === slideCount + 1) {
          activeIndex = activeIndex === 0 ? slideCount : 1;
          loopTransitionPending = false;
          track.style.transition = 'none';
          track.getBoundingClientRect();
          updateSlider();
          track.getBoundingClientRect();
          requestAnimationFrame(() => {
            track.style.transition = '';
          });
        }
      });
    }

    previous.addEventListener('click', () => {
      if (loopTransitionPending) return;
      activeIndex -= 1;
      if (!isCardSlider && !hasLoopClones && activeIndex < 0) activeIndex = slideCount - 1;
      if (hasLoopClones && activeIndex === 0) loopTransitionPending = true;
      updateSlider();
    });

    next.addEventListener('click', () => {
      if (loopTransitionPending) return;
      activeIndex += 1;
      if (!isCardSlider && !hasLoopClones && activeIndex >= slideCount) activeIndex = 0;
      if (hasLoopClones && activeIndex === slideCount + 1) loopTransitionPending = true;
      updateSlider();
    });

    viewport.addEventListener('touchstart', (event) => {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });

    viewport.addEventListener('touchend', (event) => {
      if (loopTransitionPending) return;
      const swipeDistance = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(swipeDistance) < 45) return;
      activeIndex += swipeDistance < 0 ? 1 : -1;
      if (!isCardSlider && !hasLoopClones) activeIndex = (activeIndex + slideCount) % slideCount;
      if (hasLoopClones && (activeIndex === 0 || activeIndex === slideCount + 1)) loopTransitionPending = true;
      updateSlider();
    }, { passive: true });

    viewport.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        previous.click();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        next.click();
      }
    });

    window.addEventListener('resize', updateSlider);
    updateSlider();
  });

  const galleryRevealItems = document.querySelectorAll('[data-gallery-reveal]');

  if (galleryRevealItems.length && 'IntersectionObserver' in window) {
    const galleryRevealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

    document.body.classList.add('gallery-reveal-ready');
    galleryRevealItems.forEach((item) => galleryRevealObserver.observe(item));
  }

  const gallery = document.getElementById('galleryLightbox');
  const galleryImage = document.getElementById('galleryLightboxImage');
  const galleryCaption = document.getElementById('galleryLightboxCaption');

  if (!gallery || !galleryImage) return;

  document.querySelectorAll('[data-gallery-image]').forEach((button) => {
    button.addEventListener('click', () => {
      const image = button.querySelector('img');
      if (!image) return;
      galleryImage.src = button.dataset.galleryImage;
      galleryImage.alt = image.alt;
      if (galleryCaption) galleryCaption.textContent = button.dataset.galleryCaption || '';
      gallery.showModal();
    });
  });

  gallery.querySelector('[data-gallery-close]').addEventListener('click', () => {
    gallery.close();
  });

  gallery.addEventListener('click', (event) => {
    if (event.target === gallery) gallery.close();
  });
})();
