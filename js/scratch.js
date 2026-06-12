/* ═══════════════════════════════════════════════
   SCRATCH.JS – Scratch-to-Reveal Wedding Date
═══════════════════════════════════════════════ */

(function () {
  'use strict';

  const SCRATCH_THRESHOLD = 0.52; // 52% scratched triggers auto-complete

  let canvas, ctx, isDrawing = false, revealTriggered = false;

  /* ── Setup scratch canvas ───────────────── */
  function initScratch() {
    canvas = document.getElementById('scratch-canvas');
    if (!canvas) return;

    ctx = canvas.getContext('2d');
    resizeCanvas();

    // Paint gold foil layer
    paintGoldFoil();

    // Events – mouse
    canvas.addEventListener('mousedown',  startDraw);
    canvas.addEventListener('mousemove',  draw);
    canvas.addEventListener('mouseup',    stopDraw);
    canvas.addEventListener('mouseleave', stopDraw);

    // Events – touch
    canvas.addEventListener('touchstart', e => { e.preventDefault(); startDraw(e.touches[0]); }, { passive: false });
    canvas.addEventListener('touchmove',  e => { e.preventDefault(); draw(e.touches[0]); },      { passive: false });
    canvas.addEventListener('touchend',   stopDraw);

    window.addEventListener('resize', () => {
      if (!revealTriggered) {
        resizeCanvas();
        paintGoldFoil();
      }
    });
  }

  function resizeCanvas() {
    const wrap = document.getElementById('scratch-card-wrap');
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    canvas.width  = rect.width;
    canvas.height = rect.height;
  }

  /* ── Gold Foil Texture ──────────────────── */
  function paintGoldFoil() {
    const w = canvas.width, h = canvas.height;

    // Base gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0,   '#b8912a');
    grad.addColorStop(0.2, '#D6B26E');
    grad.addColorStop(0.4, '#C8A96A');
    grad.addColorStop(0.6, '#e8c87e');
    grad.addColorStop(0.8, '#C8A96A');
    grad.addColorStop(1,   '#a07820');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Shimmer streaks
    for (let i = 0; i < 14; i++) {
      const x = Math.random() * w;
      const streak = ctx.createLinearGradient(x - 20, 0, x + 20, h);
      streak.addColorStop(0,   'transparent');
      streak.addColorStop(0.5, 'rgba(255,255,255,0.18)');
      streak.addColorStop(1,   'transparent');
      ctx.fillStyle = streak;
      ctx.fillRect(0, 0, w, h);
    }

    // Embossed text
    ctx.globalAlpha = 0.35;
    ctx.fillStyle   = '#7a5a10';
    ctx.font        = `bold ${Math.min(w * 0.08, 32)}px 'Cormorant Garamond', serif`;
    ctx.textAlign   = 'center';
    ctx.textBaseline= 'middle';
    ctx.fillText('✦  Scratch to Reveal  ✦', w / 2, h / 2 - 16);
    ctx.font        = `${Math.min(w * 0.055, 22)}px 'Cormorant Garamond', serif`;
    ctx.fillText('Use your finger or mouse', w / 2, h / 2 + 20);
    ctx.globalAlpha = 1;

    // Fine grain noise
    const imgData = ctx.getImageData(0, 0, w, h);
    const data    = imgData.data;
    for (let p = 0; p < data.length; p += 4) {
      const noise = (Math.random() - 0.5) * 18;
      data[p]   = Math.min(255, Math.max(0, data[p]   + noise));
      data[p+1] = Math.min(255, Math.max(0, data[p+1] + noise));
      data[p+2] = Math.min(255, Math.max(0, data[p+2] + noise));
    }
    ctx.putImageData(imgData, 0, 0);
  }

  /* ── Drawing ────────────────────────────── */
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width  / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top)  * scaleY,
    };
  }

  function startDraw(e) {
    if (revealTriggered) return;
    isDrawing = true;
    const pos = getPos(e);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
    ctx.fill();
    spawnScratchParticles(pos.x, pos.y);
  }

  function draw(e) {
    if (!isDrawing || revealTriggered) return;
    const pos = getPos(e);

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth   = 48;
    ctx.lineCap     = 'round';
    ctx.lineJoin    = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);

    // Particle trail
    if (Math.random() > 0.6) spawnScratchParticles(pos.x, pos.y);

    // Check progress
    checkScratchProgress();
  }

  function stopDraw() {
    if (!isDrawing) return;
    isDrawing = false;
    ctx.beginPath();
    checkScratchProgress();
  }

  /* ── Progress Check ─────────────────────── */
  function checkScratchProgress() {
    if (revealTriggered) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels    = imageData.data;
    let transparent = 0;

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 128) transparent++;
    }

    const total    = (canvas.width * canvas.height);
    const progress = transparent / total;

    if (progress >= SCRATCH_THRESHOLD) {
      revealTriggered = true;
      autoCompleteReveal();
    }
  }

  /* ── Auto Complete ──────────────────────── */
  function autoCompleteReveal() {
    // Fade canvas out
    let alpha = 1;
    const fade = setInterval(() => {
      alpha -= 0.05;
      canvas.style.opacity = Math.max(0, alpha);
      if (alpha <= 0) {
        clearInterval(fade);
        canvas.style.display = 'none';
        onRevealComplete();
      }
    }, 30);
  }

  /* ── Reveal Complete Callback ───────────── */
  function onRevealComplete() {
    // Show the badge inside the revealed card
    const badge = document.getElementById('rev-std-badge');
    if (badge) {
      badge.style.display = 'inline-block';
      badge.style.animation = 'badge-bounce 0.6s ease, badge-shimmer 3s 0.8s ease-in-out infinite';
    }

    // Glow pulse the card
    const card = document.getElementById('scratch-card-wrap');
    if (card) {
      card.style.transition = 'box-shadow 0.5s ease';
      card.style.boxShadow  = '0 0 60px rgba(214,178,110,0.6), 0 0 120px rgba(214,178,110,0.25)';
      setTimeout(() => {
        card.style.boxShadow = '0 20px 60px rgba(0,0,0,0.4), 0 0 40px rgba(214,178,110,0.2)';
      }, 1200);
    }

    // Hide pre-message
    const preMsg = document.getElementById('scratch-pre-msg');
    if (preMsg) preMsg.style.opacity = '0';

    // Trigger confetti & poppers
    if (window.launchCelebration) {
      setTimeout(window.launchCelebration, 300);
    }

    // Show typewriter message
    setTimeout(showTypewriter, 1600);
  }

  /* ── Typewriter Effect ──────────────────── */
  function showTypewriter() {
    const wrap = document.getElementById('typewriter-wrap');
    const el   = document.getElementById('typewriter-text');
    if (!wrap || !el) return;

    wrap.classList.remove('hidden');

    const text = 'The countdown to our forever begins… We can\'t wait to celebrate with you. ✨';
    let   i    = 0;
    el.textContent = '';

    const interval = setInterval(() => {
      el.textContent += text[i];
      i++;
      if (i >= text.length) clearInterval(interval);
    }, 42);
  }

  /* ── Scratch Sparkle Particles ──────────── */
  function spawnScratchParticles(x, y) {
    const wrap = document.getElementById('scratch-card-wrap');
    if (!wrap) return;

    const rect = wrap.getBoundingClientRect();

    for (let i = 0; i < 5; i++) {
      const p = document.createElement('div');
      const size   = 2 + Math.random() * 5;
      const tx     = (Math.random() - 0.5) * 60;
      const ty     = -20 - Math.random() * 60;
      const colors = ['#D6B26E', '#FFF9F2', '#C8A96A', '#ffffff'];
      const color  = colors[Math.floor(Math.random() * colors.length)];
      const dur    = 0.4 + Math.random() * 0.5;
      const id     = 'sp-' + Date.now() + '-' + i;

      p.style.cssText = `
        position: fixed;
        width: ${size}px; height: ${size}px;
        background: ${color};
        border-radius: 50%;
        pointer-events: none;
        z-index: 50;
        left: ${rect.left + (x * rect.width / (canvas.width || 1))}px;
        top:  ${rect.top  + (y * rect.height / (canvas.height || 1))}px;
        animation: ${id} ${dur}s ease-out forwards;
      `;

      const style = document.createElement('style');
      style.textContent = `
        @keyframes ${id} {
          0%   { opacity: 1; transform: translate(0,0) scale(1); }
          100% { opacity: 0; transform: translate(${tx}px,${ty}px) scale(0); }
        }
      `;
      document.head.appendChild(style);
      document.body.appendChild(p);
      setTimeout(() => { p.remove(); style.remove(); }, dur * 1000 + 50);
    }
  }

  /* ── Init ───────────────────────────────── */
  function init() {
    // Wait until main content is visible before setting up
    const observer = new MutationObserver(() => {
      if (!document.getElementById('main-content')?.classList.contains('hidden')) {
        observer.disconnect();
        setTimeout(initScratch, 600);
      }
    });

    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      if (!mainContent.classList.contains('hidden')) {
        setTimeout(initScratch, 600);
      } else {
        observer.observe(mainContent, { attributes: true, attributeFilter: ['class'] });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
