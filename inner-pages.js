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

  const gallery = document.getElementById('galleryLightbox');
  const galleryImage = document.getElementById('galleryLightboxImage');

  if (!gallery || !galleryImage) return;

  document.querySelectorAll('[data-gallery-image]').forEach((button) => {
    button.addEventListener('click', () => {
      const image = button.querySelector('img');
      if (!image) return;
      galleryImage.src = button.dataset.galleryImage;
      galleryImage.alt = image.alt;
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
