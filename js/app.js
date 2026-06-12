/* ═══════════════════════════════════════════════
   APP.JS – Core Interactions, Animations & UX
   Royal Emerald Bloom Wedding Invitation
═══════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ══════════════════════════════════════════
     1. CUSTOM CURSOR
  ══════════════════════════════════════════ */
  (function initCursor() {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor || window.matchMedia('(pointer:coarse)').matches) {
      if (cursor) cursor.style.display = 'none';
      document.body.style.cursor = 'auto';
      document.querySelectorAll('button,a,[role=button]').forEach(el => el.style.cursor = 'pointer');
      return;
    }

    let mx = -100, my = -100, cx = -100, cy = -100;

    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

    function animateCursor() {
      cx += (mx - cx) * 0.14;
      cy += (my - cy) * 0.14;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover effect on interactive elements
    const hoverEls = 'a, button, [role=button], .event-card, .gallery-item, .family-card, .directions-btn, #open-envelope-btn';
    document.addEventListener('mouseover', e => {
      if (e.target.closest(hoverEls)) document.body.classList.add('cursor-hover');
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(hoverEls)) document.body.classList.remove('cursor-hover');
    });
  })();


  /* ══════════════════════════════════════════
     2. AMBIENT PARTICLES CANVAS
  ══════════════════════════════════════════ */
  (function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, dots = [];

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', () => { resize(); buildDots(); });

    class Dot {
      constructor() { this.reset(); }
      reset() {
        this.x    = Math.random() * W;
        this.y    = Math.random() * H;
        this.r    = 0.5 + Math.random() * 1.5;
        this.vx   = (Math.random() - 0.5) * 0.3;
        this.vy   = -0.1 - Math.random() * 0.4;
        this.life = Math.random();
        this.max  = 0.5 + Math.random() * 0.5;
        this.grow = Math.random() > 0.5;
        this.gold = Math.random() > 0.5;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.grow ? this.life += 0.004 : this.life -= 0.003;
        if (this.life <= 0 || this.y < -10 || this.x < -10 || this.x > W + 10) this.reset();
        if (this.life > this.max) this.grow = false;
      }
      draw() {
        ctx.save();
        ctx.globalAlpha = this.life * 0.7;
        ctx.fillStyle   = this.gold ? '#D6B26E' : '#FFF9F2';
        ctx.shadowColor = this.gold ? '#D6B26E' : '#ffffff';
        ctx.shadowBlur  = 4;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function buildDots() {
      const count = Math.min(Math.floor((W * H) / 8000), 120);
      dots = Array.from({ length: count }, () => new Dot());
    }
    buildDots();

    function loop() {
      ctx.clearRect(0, 0, W, H);
      dots.forEach(d => { d.update(); d.draw(); });
      requestAnimationFrame(loop);
    }
    loop();
  })();


  /* ══════════════════════════════════════════
     3. COUNTDOWN TIMER
  ══════════════════════════════════════════ */
  (function initCountdown() {
    const wedding = new Date('2026-08-10T18:00:00+05:30').getTime();

    function pad(n) { return String(n).padStart(2, '0'); }

    function tick() {
      const now  = Date.now();
      const diff = wedding - now;

      if (diff <= 0) {
        ['cd-days','cd-hours','cd-mins','cd-secs'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.textContent = '00';
        });
        return;
      }

      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000)  / 60000);
      const s = Math.floor((diff % 60000)    / 1000);

      const ids = { 'cd-days': d, 'cd-hours': h, 'cd-mins': m, 'cd-secs': s };
      for (const [id, val] of Object.entries(ids)) {
        const el = document.getElementById(id);
        if (el) {
          const str = pad(val);
          if (el.textContent !== str) {
            el.style.transform = 'translateY(-4px)';
            el.style.opacity   = '0.6';
            setTimeout(() => {
              el.textContent   = str;
              el.style.transform = '';
              el.style.opacity   = '';
              el.style.transition = 'transform 0.25s ease, opacity 0.25s ease';
            }, 120);
          }
        }
      }
    }

    tick();
    setInterval(tick, 1000);
  })();


  /* ══════════════════════════════════════════
     4. SCROLL REVEAL (IntersectionObserver)
  ══════════════════════════════════════════ */
  (function initScrollReveal() {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    function observeAll() {
      document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
        observer.observe(el);
      });
    }

    // Observe immediately if content is visible
    const mc = document.getElementById('main-content');
    if (mc && !mc.classList.contains('hidden')) {
      observeAll();
    }

    // Re-observe when main content revealed
    const mutObs = new MutationObserver(() => {
      if (mc && !mc.classList.contains('hidden')) {
        mutObs.disconnect();
        setTimeout(observeAll, 100);
      }
    });
    if (mc) mutObs.observe(mc, { attributes: true, attributeFilter: ['class'] });
  })();


  /* ══════════════════════════════════════════
     5. STICKY NAV
  ══════════════════════════════════════════ */
  (function initNav() {
    const nav = document.getElementById('main-nav');
    if (!nav) return;

    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });

    // Hamburger
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');

    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', () => {
        mobileMenu.classList.toggle('open');
        const spans = hamburger.querySelectorAll('span');
        if (mobileMenu.classList.contains('open')) {
          spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
          spans[1].style.opacity   = '0';
          spans[2].style.transform = 'translateY(-6.5px) rotate(-45deg)';
        } else {
          spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
        }
      });

      // Close on link click
      mobileMenu.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
          mobileMenu.classList.remove('open');
          hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
        });
      });
    }
  })();


  /* ══════════════════════════════════════════
     6. SMOOTH ANCHOR SCROLL
  ══════════════════════════════════════════ */
  document.addEventListener('click', e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const id = anchor.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const navH = document.getElementById('main-nav')?.offsetHeight || 70;
    const top  = el.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top, behavior: 'smooth' });
  });


  /* ══════════════════════════════════════════
     7. MUSIC PLAYER — HTML5 Audio (full play)
  ══════════════════════════════════════════ */
  (function initMusic() {
    const musicPlayer = document.getElementById('music-player');
    const toggle      = document.getElementById('music-toggle');
    const musicLabel  = musicPlayer ? musicPlayer.querySelector('.music-label') : null;
    const audio       = document.getElementById('wedding-audio');

    if (!toggle || !audio) return;

    let playing = false;

    const iconNote  = `<svg viewBox="0 0 24 24" fill="var(--emerald-dark)"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg>`;
    const iconPause = `<svg viewBox="0 0 24 24" fill="var(--emerald-dark)"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;

    function setPlayingUI() {
      playing = true;
      if (musicLabel) musicLabel.textContent = '♫ Now Playing';
      toggle.innerHTML = iconPause;
      if (musicPlayer) musicPlayer.style.borderColor = 'rgba(30,215,96,0.5)';
    }

    function setPausedUI() {
      playing = false;
      if (musicLabel) musicLabel.textContent = '♫ Play Music';
      toggle.innerHTML = iconNote;
      if (musicPlayer) musicPlayer.style.borderColor = '';
    }

    function doPlay() {
      const p = audio.play();
      if (p !== undefined) {
        p.then(setPlayingUI).catch(err => {
          console.warn('Audio play failed:', err);
          setPausedUI();
        });
      } else {
        setPlayingUI();
      }
    }

    function doPause() {
      audio.pause();
      setPausedUI();
    }

    function togglePlayback() {
      playing ? doPause() : doPlay();
    }

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlayback();
    });

    musicPlayer.addEventListener('click', togglePlayback);

    // Keyboard shortcut: M key
    document.addEventListener('keydown', (e) => {
      if ((e.key === 'm' || e.key === 'M') && document.activeElement.tagName !== 'INPUT') {
        togglePlayback();
      }
    });

    audio.addEventListener('error', (e) => {
      console.warn('Wedding audio could not be loaded:', e);
    });
  })();


  /* ══════════════════════════════════════════
     8. GALLERY LIGHTBOX
  ══════════════════════════════════════════ */
  (function initGallery() {
    const lightbox    = document.getElementById('lightbox');
    const lightboxContent = document.getElementById('lightbox-img-content');
    const closeBtn    = document.getElementById('lightbox-close');

    document.querySelectorAll('.gallery-item').forEach(item => {
      item.addEventListener('click', () => {
        if (!lightbox) return;
        const idx = item.dataset.index;
        const ph  = item.querySelector('.gallery-ph');
        const bg  = ph ? getComputedStyle(ph).background : '#0F4C4C';
        const label = ph?.querySelector('span')?.textContent || `Memory ${+idx + 1}`;

        if (lightboxContent) {
          lightboxContent.style.background = bg;
          lightboxContent.innerHTML = `
            <div style="text-align:center;padding:20px">
              <div style="font-family:'Great Vibes',cursive;font-size:3rem;color:var(--gold);text-shadow:0 0 20px rgba(214,178,110,0.5)">${label}</div>
              <div style="font-family:'Cormorant Garamond',serif;font-size:0.9rem;color:var(--beige);opacity:0.7;margin-top:12px;letter-spacing:0.15em">Replace with your photo</div>
            </div>
          `;
        }
        lightbox.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      });
    });

    function closeLightbox() {
      if (lightbox) lightbox.classList.add('hidden');
      document.body.style.overflow = '';
    }

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (lightbox) {
      lightbox.addEventListener('click', e => {
        if (e.target === lightbox) closeLightbox();
      });
    }

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeLightbox();
    });
  })();


  /* ══════════════════════════════════════════
     9. EVENT CARD 3D TILT
  ══════════════════════════════════════════ */
  (function initCardTilt() {
    document.querySelectorAll('.event-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect  = card.getBoundingClientRect();
        const cx    = rect.left + rect.width  / 2;
        const cy    = rect.top  + rect.height / 2;
        const dx    = (e.clientX - cx) / (rect.width  / 2);
        const dy    = (e.clientY - cy) / (rect.height / 2);
        const rotX  = -dy * 6;
        const rotY  =  dx * 6;
        card.style.transform = `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
        card.style.boxShadow = `
          ${-rotY * 2}px ${rotX * 2}px 40px rgba(0,0,0,0.4),
          0 0 24px rgba(214,178,110,0.15)
        `;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform  = '';
        card.style.boxShadow  = '';
        card.style.transition = 'transform 0.4s ease, box-shadow 0.4s ease';
        setTimeout(() => card.style.transition = '', 400);
      });
    });
  })();


  /* ══════════════════════════════════════════
     10. BUTTON RIPPLE EFFECTS
  ══════════════════════════════════════════ */
  (function initRipple() {
    document.querySelectorAll('button, .directions-btn, #open-envelope-btn').forEach(btn => {
      btn.addEventListener('click', function (e) {
        const rect = this.getBoundingClientRect();
        const x    = e.clientX - rect.left;
        const y    = e.clientY - rect.top;
        const ripple = document.createElement('span');

        ripple.style.cssText = `
          position: absolute;
          border-radius: 50%;
          background: rgba(255,255,255,0.25);
          pointer-events: none;
          width: 4px; height: 4px;
          left: ${x}px; top: ${y}px;
          transform: translate(-50%,-50%) scale(0);
          animation: ripple-expand 0.55s ease-out forwards;
        `;

        if (!document.getElementById('ripple-style')) {
          const s = document.createElement('style');
          s.id = 'ripple-style';
          s.textContent = `
            @keyframes ripple-expand {
              to { transform: translate(-50%,-50%) scale(30); opacity: 0; }
            }
          `;
          document.head.appendChild(s);
        }

        const computed = getComputedStyle(this).position;
        if (computed === 'static') this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 560);
      });
    });
  })();


  /* ══════════════════════════════════════════
     11. FLOATING PETALS (periodic)
  ══════════════════════════════════════════ */
  (function initPeriodicPetals() {
    const petals  = ['🌸', '🌺', '✿', '🌼', '❋', '✦'];
    let   active  = false;

    function dropPetal() {
      if (!active) return;
      const p = document.createElement('div');
      p.className = 'petal';
      p.textContent = petals[Math.floor(Math.random() * petals.length)];
      const dur = 6 + Math.random() * 6;
      p.style.cssText = `
        position: fixed;
        top: -40px;
        left: ${Math.random() * 100}vw;
        font-size: ${10 + Math.random() * 14}px;
        pointer-events: none;
        z-index: 2;
        opacity: 0.5;
        animation: petal-fall ${dur}s linear forwards;
      `;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), dur * 1000 + 100);
    }

    // Start petals when hero is visible
    const mc = document.getElementById('main-content');
    const startPetals = () => {
      active = true;
      setInterval(dropPetal, 1800);
    };

    if (mc) {
      const obs = new MutationObserver(() => {
        if (!mc.classList.contains('hidden')) { obs.disconnect(); startPetals(); }
      });
      mc.classList.contains('hidden')
        ? obs.observe(mc, { attributes: true, attributeFilter: ['class'] })
        : startPetals();
    }
  })();


  /* ══════════════════════════════════════════
     12. PARALLAX SCROLL EFFECT
  ══════════════════════════════════════════ */
  (function initParallax() {
    const floralLeft  = document.querySelector('.floral-left');
    const floralRight = document.querySelector('.floral-right');
    const heroBg      = document.querySelector('.hero-bg-layer');

    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (floralLeft)  floralLeft.style.transform  = `translateY(${y * 0.12}px)`;
      if (floralRight) floralRight.style.transform = `translateY(${y * 0.12}px)`;
      if (heroBg)      heroBg.style.transform      = `translateY(${y * 0.06}px)`;
    }, { passive: true });
  })();


  /* ══════════════════════════════════════════
     13. DRAW-ON-SCROLL FLORAL PATHS
  ══════════════════════════════════════════ */
  (function initDrawFloral() {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('path, circle').forEach((el, i) => {
            setTimeout(() => {
              el.style.strokeDashoffset = '0';
            }, i * 120);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    document.querySelectorAll('.draw-floral').forEach(svg => observer.observe(svg));
  })();


  /* ══════════════════════════════════════════
     14. PORTRAIT HOVER QUOTE
  ══════════════════════════════════════════ */
  (function initPortraitHover() {
    document.querySelectorAll('.person-card').forEach(card => {
      const quote = card.querySelector('.person-quote');
      const frame = card.querySelector('.portrait-frame');
      if (!quote || !frame) return;

      frame.addEventListener('mouseenter', () => {
        quote.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        quote.style.opacity    = '1';
        quote.style.transform  = 'translateY(0)';
      });
    });
  })();


  /* ══════════════════════════════════════════
     15. FAMILY CARD ENTRANCE STAGGER
  ══════════════════════════════════════════ */
  (function initFamilyStagger() {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.family-card').forEach((card, i) => {
            card.style.transitionDelay = `${i * 0.1}s`;
            setTimeout(() => {
              card.style.opacity   = '1';
              card.style.transform = 'translateY(0)';
            }, i * 100);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    document.querySelectorAll('.family-col').forEach(col => {
      col.querySelectorAll('.family-card').forEach(card => {
        card.style.opacity   = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      });
      observer.observe(col);
    });
  })();


  /* ══════════════════════════════════════════
     16. SECTION TITLE GOLD LETTER SPLIT
  ══════════════════════════════════════════ */
  (function initGoldTitles() {
    document.querySelectorAll('.section-title em').forEach(em => {
      em.style.backgroundImage = 'linear-gradient(135deg, #D6B26E 0%, #fff8ee 40%, #C8A96A 60%, #D6B26E 100%)';
      em.style.webkitBackgroundClip = 'text';
      em.style.backgroundClip      = 'text';
      em.style.webkitTextFillColor = 'transparent';
      em.style.backgroundSize      = '200% auto';
      em.style.animation           = 'gold-shimmer-text 3s linear infinite';
    });

    if (!document.getElementById('gold-text-style')) {
      const s = document.createElement('style');
      s.id = 'gold-text-style';
      s.textContent = `
        @keyframes gold-shimmer-text {
          0%   { background-position: 0% center; }
          100% { background-position: 200% center; }
        }
      `;
      document.head.appendChild(s);
    }
  })();


  /* ══════════════════════════════════════════
     17. SAVE THE DATE BADGE PULSE
  ══════════════════════════════════════════ */
  (function initBadgePulse() {
    const badges = document.querySelectorAll('.save-date-badge');
    badges.forEach(badge => {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            badge.style.animation = 'badge-bounce 0.6s ease, shimmer-pulse 2.5s 0.7s ease-in-out infinite';
            observer.unobserve(badge);
          }
        });
      }, { threshold: 0.5 });
      observer.observe(badge);
    });
  })();


  /* ══════════════════════════════════════════
     18. FLOATING GLOW ORBS
  ══════════════════════════════════════════ */
  (function initGlowOrbs() {
    const hero = document.getElementById('hero');
    if (!hero) return;

    for (let i = 0; i < 5; i++) {
      const orb = document.createElement('div');
      const size  = 80 + Math.random() * 200;
      const left  = 5  + Math.random() * 90;
      const top   = 5  + Math.random() * 90;
      const dur   = 6  + Math.random() * 8;
      const delay = Math.random() * 5;
      const isGold = Math.random() > 0.5;

      orb.style.cssText = `
        position: absolute;
        width: ${size}px; height: ${size}px;
        border-radius: 50%;
        background: radial-gradient(circle, ${isGold ? 'rgba(214,178,110,0.08)' : 'rgba(15,76,76,0.25)'} 0%, transparent 70%);
        left: ${left}%; top: ${top}%;
        transform: translate(-50%,-50%);
        pointer-events: none;
        z-index: 0;
        animation: orb-float ${dur}s ${delay}s ease-in-out infinite;
      `;
      hero.appendChild(orb);
    }

    if (!document.getElementById('orb-style')) {
      const s = document.createElement('style');
      s.id = 'orb-style';
      s.textContent = `
        @keyframes orb-float {
          0%,100% { transform: translate(-50%,-50%) scale(1); opacity: 0.5; }
          50%      { transform: translate(-50%,-50%) scale(1.3); opacity: 1; }
        }
      `;
      document.head.appendChild(s);
    }
  })();


  /* ══════════════════════════════════════════
     19. HERO NAME ENTRANCE ANIMATION
  ══════════════════════════════════════════ */
  (function initHeroNames() {
    const mc = document.getElementById('main-content');
    if (!mc) return;

    const observer = new MutationObserver(() => {
      if (!mc.classList.contains('hidden')) {
        observer.disconnect();
        const groom  = document.querySelector('.groom-name');
        const bride  = document.querySelector('.bride-name');
        const andDiv = document.querySelector('.hero-and');

        [groom, bride, andDiv].forEach(el => {
          if (el) {
            el.style.opacity   = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
          }
        });

        setTimeout(() => { if (groom)  { groom.style.opacity = '1';  groom.style.transform  = ''; } }, 400);
        setTimeout(() => { if (andDiv) { andDiv.style.opacity = '1'; andDiv.style.transform = ''; } }, 650);
        setTimeout(() => { if (bride)  { bride.style.opacity = '1';  bride.style.transform  = ''; } }, 900);
      }
    });

    mc.classList.contains('hidden')
      ? observer.observe(mc, { attributes: true, attributeFilter: ['class'] })
      : null;
  })();


  /* ══════════════════════════════════════════
     20. WHATSAPP INVITATION SHARE
  ══════════════════════════════════════════ */
  (function initWhatsAppShare() {
    const btn = document.getElementById('whatsapp-btn');
    if (!btn) return;

    btn.addEventListener('click', function (e) {
      e.preventDefault();

      // Build the invitation message
      const pageUrl  = window.location.href.split('?')[0].split('#')[0];
      const message  =
        `🌿✨ *Wedding Invitation* ✨🌿\n\n` +
        `You are cordially invited to the wedding celebration of\n\n` +
        `💍 *Aryan & Zara* 💍\n\n` +
        `📅 *10 August 2026 · Monday*\n` +
        `🕕 *6:00 PM onwards*\n` +
        `📍 *Madavoor Palace, Kozhikode, Kerala*\n\n` +
        `Open your exclusive digital invitation here:\n` +
        `🔗 ${pageUrl}\n\n` +
        `_With love & blessings_ 🌸`;

      const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  })();


  /* ══════════════════════════════════════════
     21. SCROLL PROGRESS INDICATOR
  ══════════════════════════════════════════ */
  (function initScrollProgress() {
    const bar = document.createElement('div');
    bar.style.cssText = `
      position: fixed;
      top: 0; left: 0;
      height: 2px;
      background: linear-gradient(90deg, var(--gold), var(--gold-antique));
      z-index: 9999;
      width: 0%;
      transition: width 0.1s linear;
      pointer-events: none;
    `;
    document.body.appendChild(bar);

    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      const total    = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = Math.min(100, (scrolled / total) * 100) + '%';
    }, { passive: true });
  })();

})();
