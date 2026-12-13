(() => {
  'use strict';

  /* =========================================================
     1. BACKGROUND WEDDING SONG PLAYER
  ========================================================= */
  const bgAudio = document.getElementById('bgWeddingAudio');
  const musicFab = document.getElementById('musicFab');
  const musicIconOn = document.getElementById('musicIconOn');
  const musicIconOff = document.getElementById('musicIconOff');
  let fadeTimer = null;

  function syncMusicButton(playing) {
    if (!musicFab) return;
    musicFab.classList.toggle('playing', playing);
    musicFab.setAttribute('aria-pressed', String(playing));
    if (musicIconOn && musicIconOff) {
      musicIconOn.hidden = !playing;
      musicIconOff.hidden = playing;
    }
  }

  function fadeVolumeTo(targetVolume) {
    if (!bgAudio) return;
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
    fadeTimer = window.setInterval(() => {
      const next = Math.min(targetVolume, bgAudio.volume + 0.08);
      bgAudio.volume = next;
      if (next >= targetVolume) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, 60);
  }

  async function startMusic() {
    if (!bgAudio) return;
    try {
      bgAudio.volume = 0.15;
      await bgAudio.play();
      fadeVolumeTo(0.85);
      syncMusicButton(true);
    } catch (_) {
      syncMusicButton(false);
    }
  }

  function pauseMusic() {
    if (!bgAudio) return;
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
    bgAudio.pause();
    syncMusicButton(false);
  }

  if (musicFab) {
    musicFab.addEventListener('click', async () => {
      if (bgAudio && !bgAudio.paused) {
        pauseMusic();
      } else {
        await startMusic();
      }
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && bgAudio && !bgAudio.paused) {
      pauseMusic();
    }
  });

  /* =========================================================
     2. SCROLL REVEAL & ENVELOPE OPENING
  ========================================================= */
  function initScrollReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
    els.forEach((el) => observer.observe(el));
  }

  const envelopeOverlay = document.getElementById('envelopeOverlay');
  const waxSealBtn = document.getElementById('waxSealBtn');
  const openBtnPill = document.getElementById('openBtnPill');
  let envelopeOpened = false;

  function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;

    if (envelopeOverlay) {
      envelopeOverlay.classList.add('opening');
    }
    document.body.classList.remove('envelope-locked');
    startMusic();

    window.setTimeout(() => {
      if (envelopeOverlay) {
        envelopeOverlay.classList.add('opened');
      }
      initScrollReveal();
    }, 900);
  }

  if (waxSealBtn) waxSealBtn.addEventListener('click', openEnvelope);
  if (openBtnPill) openBtnPill.addEventListener('click', openEnvelope);
  if (!envelopeOverlay) initScrollReveal();

  /* =========================================================
     3. SAVE THE DATE — 3 INTERACTIVE GOLDEN HEARTS
  ========================================================= */
  const heartCards = Array.from(document.querySelectorAll('.heart-card'));
  const revealAllHeartsBtn = document.getElementById('revealAllHeartsBtn');

  function revealHeart(card) {
    if (!card || card.classList.contains('revealed')) return;
    card.classList.add('revealed');
    if (heartCards.every((c) => c.classList.contains('revealed')) && revealAllHeartsBtn) {
      revealAllHeartsBtn.textContent = '14 February 2027 — Save the Date!';
    }
  }

  heartCards.forEach((card) => {
    card.addEventListener('click', () => revealHeart(card));
    card.addEventListener('pointermove', (e) => {
      if (e.buttons === 1 || e.pointerType === 'touch') {
        revealHeart(card);
      }
    });
  });

  if (revealAllHeartsBtn) {
    revealAllHeartsBtn.addEventListener('click', () => {
      heartCards.forEach((card, idx) => {
        window.setTimeout(() => revealHeart(card), idx * 140);
      });
    });
  }

  /* =========================================================
     4. LIVE COUNTDOWN (14 FEB 2027, 8:00 PM IST)
  ========================================================= */
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');

  const weddingTime = new Date('2027-02-14T20:00:00+05:30').getTime();

  function updateCountdown() {
    const diff = Math.max(0, weddingTime - Date.now());
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = String(d).padStart(2, '0');
    if (cdHours) cdHours.textContent = String(h).padStart(2, '0');
    if (cdMinutes) cdMinutes.textContent = String(m).padStart(2, '0');
    if (cdSeconds) cdSeconds.textContent = String(s).padStart(2, '0');
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* =========================================================
     5. SAVE TO CALENDAR (.ICS) & COPY VENUE ADDRESS
  ========================================================= */
  const saveCalendarBtn = document.getElementById('saveCalendarBtn');
  if (saveCalendarBtn) {
    saveCalendarBtn.addEventListener('click', () => {
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Fenil & Shivani Wedding//EN',
        'BEGIN:VEVENT',
        'UID:fenil-shivani-20270214@surat',
        'DTSTAMP:20261211T070000Z',
        'DTSTART:20270214T143000Z',
        'DTEND:20270214T183000Z',
        'SUMMARY:Fenil & Shivani Wedding Celebration',
        'LOCATION:Jogani Nagar Party Plot, Near Jyotindra Dave Garden, Adajan, Surat, Gujarat 395004',
        'DESCRIPTION:With the blessings of our families, we joyfully invite you to celebrate our special day.',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Fenil-Shivani-Wedding-14Feb2027.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  const copyAddressBtn = document.getElementById('copyAddressBtn');
  const copyToast = document.getElementById('copyToast');
  const venueAddress =
    'Jogani Nagar Party Plot, Near Jyotindra Dave Garden, Adajan, Surat, Gujarat 395004';

  if (copyAddressBtn && copyToast) {
    copyAddressBtn.addEventListener('click', async () => {
      let ok = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(venueAddress);
          ok = true;
        }
      } catch (_) {
        ok = false;
      }

      if (!ok) {
        const tmp = document.createElement('textarea');
        tmp.value = venueAddress;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        try {
          ok = document.execCommand('copy');
        } catch (_) {
          ok = false;
        }
        document.body.removeChild(tmp);
      }

      copyToast.textContent = ok ? 'Venue address copied!' : venueAddress;
      window.setTimeout(() => {
        copyToast.textContent = '';
      }, 3000);
    });
  }

  /* =========================================================
     6. PHOTO GALLERY LIGHTBOX
  ========================================================= */
  const galleryTriggers = Array.from(document.querySelectorAll('.gallery-trigger'));
  const lightboxModal = document.getElementById('lightboxModal');
  const lbImage = document.getElementById('lbImage');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  const galleryPhotos = galleryTriggers.map((btn) => {
    const img = btn.querySelector('img');
    const cap = btn.querySelector('figcaption');
    return {
      src: img ? img.getAttribute('src') : '',
      alt: img ? img.getAttribute('alt') : '',
      caption: cap ? cap.textContent : ''
    };
  });

  let currentIdx = 0;

  function openLightbox(idx) {
    if (!galleryPhotos.length || !lightboxModal) return;
    currentIdx = (idx + galleryPhotos.length) % galleryPhotos.length;
    const item = galleryPhotos[currentIdx];
    lbImage.src = item.src;
    lbImage.alt = item.alt;
    lbCaption.textContent = item.caption;
    lightboxModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.hidden = true;
    document.body.style.overflow = '';
  }

  galleryTriggers.forEach((btn, idx) => {
    btn.addEventListener('click', () => openLightbox(idx));
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => openLightbox(currentIdx - 1));
  if (lbNext) lbNext.addEventListener('click', () => openLightbox(currentIdx + 1));
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightboxModal || lightboxModal.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(currentIdx - 1);
    if (e.key === 'ArrowRight') openLightbox(currentIdx + 1);
  });

  /* =========================================================
     7. FALLING GOLD & MAROON CONFETTI PETALS (LIKE VIDEO)
  ========================================================= */
  const canvas = document.getElementById('confettiCanvas');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const colors = ['#d4a238', '#f0cf7b', '#9d1b22', '#e89d6c'];
    const flakes = Array.from({ length: 28 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      w: Math.random() * 5 + 3,
      h: Math.random() * 3 + 2,
      vy: Math.random() * 0.65 + 0.3,
      vx: (Math.random() - 0.5) * 0.4,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.04,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.45 + 0.25
    }));

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    function animateConfetti() {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.rot) * 0.25;
        f.rot += f.vRot;

        if (f.y > h + 10) {
          f.y = -10;
          f.x = Math.random() * w;
        }
        if (f.x > w + 10) f.x = -10;
        if (f.x < -10) f.x = w + 10;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = f.color;
        ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h);
        ctx.restore();
      }
      window.requestAnimationFrame(animateConfetti);
    }

    animateConfetti();
  }

  /* =========================================================
     8. STICKY PILL NAVBAR, MOBILE DRAWER & PASS / PDF ACTIONS
  ========================================================= */
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const navLinksAll = Array.from(document.querySelectorAll('.nav-pill-item, .drawer-tile'));

  function setActiveSection(sectionId) {
    navLinksAll.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === sectionId);
    });
  }

  function closeMobileDrawer() {
    if (!mobileNavDrawer || !mobileMenuToggle) return;
    mobileNavDrawer.classList.remove('open');
    mobileMenuToggle.setAttribute('aria-expanded', 'false');
    mobileNavDrawer.setAttribute('aria-hidden', 'true');
  }

  if (mobileMenuToggle && mobileNavDrawer) {
    mobileMenuToggle.addEventListener('click', () => {
      const open = mobileNavDrawer.classList.toggle('open');
      mobileMenuToggle.setAttribute('aria-expanded', String(open));
      mobileNavDrawer.setAttribute('aria-hidden', String(!open));
    });
  }

  navLinksAll.forEach((link) => {
    link.addEventListener('click', () => {
      if (link.dataset.section) setActiveSection(link.dataset.section);
      closeMobileDrawer();
    });
  });

  // Scroll-spy for desktop pill bar and mobile drawer tiles
  const trackedIds = ['hero', 'functions', 'gallery', 'blessings', 'venue', 'contact'];
  const trackedEls = trackedIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (trackedEls.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.01 }
    );
    trackedEls.forEach((el) => navObserver.observe(el));
  }

  // QR Pass modal
  const qrPassModal = document.getElementById('qrPassModal');
  const openPassBtn = document.getElementById('openPassBtn');
  const closePassBtn = document.getElementById('closePassBtn');

  function openPassModal() {
    if (!qrPassModal) return;
    closeMobileDrawer();
    qrPassModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closePassModal() {
    if (!qrPassModal) return;
    qrPassModal.hidden = true;
    document.body.style.overflow = '';
  }

  if (openPassBtn) openPassBtn.addEventListener('click', openPassModal);
  if (closePassBtn) closePassBtn.addEventListener('click', closePassModal);
  if (qrPassModal) {
    qrPassModal.addEventListener('click', (e) => {
      if (e.target === qrPassModal) closePassModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && qrPassModal && !qrPassModal.hidden) {
      closePassModal();
    }
  });
})();
