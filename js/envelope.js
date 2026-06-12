/* ═══════════════════════════════════════════════
   ENVELOPE.JS – 3D Envelope Opening Animation
═══════════════════════════════════════════════ */

(function () {
  'use strict';

  const envelopeSection = document.getElementById('envelope-section');
  const envelopeWrap    = document.getElementById('envelope-wrap');
  const openBtn         = document.getElementById('open-envelope-btn');
  const mainContent     = document.getElementById('main-content');
  const loadingScreen   = document.getElementById('loading-screen');
  const musicPlayer     = document.getElementById('music-player');

  let opened = false;

  /* ── Loading Screen ─────────────────────── */
  function hideLoader() {
    setTimeout(() => {
      loadingScreen.classList.add('fade-out');
      setTimeout(() => {
        loadingScreen.style.display = 'none';
        document.body.classList.remove('loading');
        spawnEnvSparks();
        if (musicPlayer) musicPlayer.classList.remove('hidden');
      }, 800);
    }, 2800);
  }

  /* ── Envelope Sparks ────────────────────── */
  function spawnEnvSparks() {
    const container = document.getElementById('env-sparks');
    if (!container) return;

    function createSpark() {
      const s = document.createElement('div');
      s.style.cssText = `
        position: absolute;
        width: ${2 + Math.random() * 4}px;
        height: ${2 + Math.random() * 4}px;
        background: ${Math.random() > 0.5 ? '#D6B26E' : '#FFF9F2'};
        border-radius: 50%;
        pointer-events: none;
        left: ${(Math.random() - 0.5) * 500}px;
        top:  ${(Math.random() - 0.5) * 400}px;
        opacity: 0;
        animation: spark-float ${2 + Math.random() * 3}s ${Math.random() * 2}s ease-in-out infinite;
      `;
      container.appendChild(s);
    }

    // Inject keyframes once
    if (!document.getElementById('spark-style')) {
      const style = document.createElement('style');
      style.id = 'spark-style';
      style.textContent = `
        @keyframes spark-float {
          0%   { opacity: 0; transform: translateY(0) scale(0); }
          30%  { opacity: 1; transform: translateY(-20px) scale(1); }
          70%  { opacity: 0.6; }
          100% { opacity: 0; transform: translateY(-60px) scale(0.3); }
        }
      `;
      document.head.appendChild(style);
    }

    for (let i = 0; i < 28; i++) createSpark();
  }

  /* ── Open Animation ─────────────────────── */
  function openEnvelope() {
    if (opened) return;
    opened = true;

    openBtn.style.pointerEvents = 'none';

    // Step 1 – flap opens
    envelopeWrap.classList.add('open');

    // Step 2 – float up envelope
    setTimeout(() => {
      envelopeWrap.style.transition = 'transform 0.8s cubic-bezier(0.4,0,0.2,1), opacity 0.8s ease';
      envelopeWrap.style.transform  = 'translateY(-40px) scale(1.06)';
    }, 600);

    // Step 3 – burst sparks
    burstSparks();

    // Step 4 – fade envelope out, reveal main content
    setTimeout(() => {
      envelopeSection.style.transition = 'opacity 0.9s ease';
      envelopeSection.style.opacity    = '0';
    }, 1600);

    setTimeout(() => {
      envelopeSection.classList.add('done');
      mainContent.classList.remove('hidden');

      // Trigger hero entrance
      document.querySelectorAll('#hero .reveal-up').forEach((el, i) => {
        setTimeout(() => el.classList.add('revealed'), i * 200);
      });

      // Scroll to top smoothly
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 2500);
  }

  /* ── Burst Sparks ───────────────────────── */
  function burstSparks() {
    const container = document.getElementById('env-sparks');
    if (!container) return;

    for (let i = 0; i < 40; i++) {
      const s = document.createElement('div');
      const angle  = (Math.PI * 2 / 40) * i;
      const dist   = 80 + Math.random() * 160;
      const tx     = Math.cos(angle) * dist;
      const ty     = Math.sin(angle) * dist;
      const size   = 3 + Math.random() * 5;
      const colors = ['#D6B26E', '#FFF9F2', '#C8A96A', '#E8DCC8'];
      const color  = colors[Math.floor(Math.random() * colors.length)];

      s.style.cssText = `
        position: absolute;
        width: ${size}px; height: ${size}px;
        background: ${color};
        border-radius: 50%;
        pointer-events: none;
        left: 50%; top: 50%;
        transform: translate(-50%,-50%);
        animation: burst-${i} 0.8s ease-out forwards;
      `;

      const style = document.createElement('style');
      style.textContent = `
        @keyframes burst-${i} {
          0%   { opacity: 1; transform: translate(-50%,-50%) scale(1); }
          100% { opacity: 0; transform: translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0); }
        }
      `;
      document.head.appendChild(style);
      container.appendChild(s);

      setTimeout(() => { s.remove(); style.remove(); }, 900);
    }
  }

  /* ── Init ───────────────────────────────── */
  function init() {
    if (openBtn) openBtn.addEventListener('click', openEnvelope);
    hideLoader();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
