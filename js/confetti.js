/* ═══════════════════════════════════════════════
   CONFETTI.JS – Party Poppers, Confetti & Petals
═══════════════════════════════════════════════ */

(function () {
  'use strict';

  const COLORS = [
    '#D6B26E', '#C8A96A', '#FFF9F2', '#E8DCC8',
    '#0F4C4C', '#1a6666', '#f9c6c6', '#fde68a',
    '#a7f3d0', '#ffffff'
  ];

  let confettiCanvas, confettiCtx, particles = [], animId = null, running = false;

  /* ── Setup ──────────────────────────────── */
  function setup() {
    confettiCanvas = document.getElementById('confetti-canvas');
    if (!confettiCanvas) return false;

    confettiCtx = confettiCanvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
    return true;
  }

  function resize() {
    if (!confettiCanvas) return;
    const sec = document.getElementById('scratch-section');
    if (sec) {
      const r = sec.getBoundingClientRect();
      confettiCanvas.width  = window.innerWidth;
      confettiCanvas.height = r.height + 200;
      confettiCanvas.style.top  = (r.top + window.scrollY - 100) + 'px';
      confettiCanvas.style.left = '0';
    }
  }

  /* ── Particle Class ─────────────────────── */
  class Particle {
    constructor(fromLeft) {
      this.reset(fromLeft);
    }

    reset(fromLeft) {
      const side = fromLeft ? 0 : confettiCanvas.width;
      this.x    = side + (fromLeft ? -10 : 10);
      this.y    = confettiCanvas.height * 0.3 + Math.random() * confettiCanvas.height * 0.3;
      this.vx   = (fromLeft ? 1 : -1) * (4 + Math.random() * 8);
      this.vy   = -8 - Math.random() * 10;
      this.color= COLORS[Math.floor(Math.random() * COLORS.length)];
      this.w    = 6 + Math.random() * 10;
      this.h    = 4 + Math.random() * 6;
      this.rot  = Math.random() * Math.PI * 2;
      this.rotV = (Math.random() - 0.5) * 0.3;
      this.grav = 0.25 + Math.random() * 0.15;
      this.drag = 0.98;
      this.life = 1;
      this.fade = 0.008 + Math.random() * 0.005;
      this.type = Math.random() > 0.4 ? 'rect' : (Math.random() > 0.5 ? 'circle' : 'star');
      this.wave = Math.random() * Math.PI * 2;
      this.waveAmp = 0.8 + Math.random() * 1.2;
    }

    update() {
      this.vx  *= this.drag;
      this.vy  += this.grav;
      this.x   += this.vx + Math.sin(this.wave) * this.waveAmp;
      this.y   += this.vy;
      this.rot += this.rotV;
      this.wave+= 0.06;
      this.life -= this.fade;
      return this.life > 0;
    }

    draw(ctx) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.life);
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.fillStyle = this.color;

      if (this.type === 'rect') {
        ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
      } else if (this.type === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, this.w / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Star
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a  = (Math.PI * 2 * i) / 5 - Math.PI / 2;
          const a2 = a + Math.PI / 5;
          const r1 = this.w / 2, r2 = r1 * 0.45;
          if (i === 0) ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
          else         ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a2) * r2, Math.sin(a2) * r2);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /* ── Party Popper Launch ────────────────── */
  function launchPoppers() {
    if (!confettiCanvas) return;
    resize();

    // Left popper burst
    for (let i = 0; i < 80; i++) {
      const p = new Particle(true);
      p.vx  = 5 + Math.random() * 12;
      p.vy  = -6 - Math.random() * 14;
      particles.push(p);
    }

    // Right popper burst
    for (let i = 0; i < 80; i++) {
      const p = new Particle(false);
      p.vx  = -5 - Math.random() * 12;
      p.vy  = -6 - Math.random() * 14;
      particles.push(p);
    }

    // Center burst
    for (let i = 0; i < 60; i++) {
      const p = new Particle(Math.random() > 0.5);
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 10;
      p.x  = confettiCanvas.width / 2 + (Math.random() - 0.5) * 100;
      p.y  = confettiCanvas.height * 0.35;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 5;
      particles.push(p);
    }
  }

  /* ── Render Loop ─────────────────────────── */
  function render() {
    if (!confettiCtx) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    particles = particles.filter(p => {
      const alive = p.update();
      if (alive) p.draw(confettiCtx);
      return alive;
    });

    if (particles.length > 0) {
      animId = requestAnimationFrame(render);
    } else {
      running = false;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* ── Flower Petals ───────────────────────── */
  function launchPetals() {
    const petalColors = ['#f9c6c6', '#fde68a', '#D6B26E', '#fce4ec', '#C8A96A'];
    const petalShapes = ['🌸', '🌺', '✿', '❋'];

    for (let i = 0; i < 18; i++) {
      setTimeout(() => {
        const petal = document.createElement('div');
        petal.className = 'petal';
        petal.textContent = petalShapes[Math.floor(Math.random() * petalShapes.length)];
        petal.style.cssText = `
          position: fixed;
          top: -60px;
          left: ${Math.random() * 100}vw;
          font-size: ${12 + Math.random() * 18}px;
          pointer-events: none;
          z-index: 999;
          opacity: 0.8;
          animation: petal-fall ${4 + Math.random() * 5}s linear forwards;
        `;
        document.body.appendChild(petal);
        setTimeout(() => petal.remove(), 9000);
      }, i * 200);
    }
  }

  /* ── Golden Sparkle Rain ─────────────────── */
  function launchGoldSparkles() {
    for (let i = 0; i < 30; i++) {
      setTimeout(() => {
        const spark = document.createElement('div');
        const size  = 4 + Math.random() * 8;
        const dur   = 1.5 + Math.random() * 2.5;
        const left  = 10 + Math.random() * 80;

        spark.style.cssText = `
          position: fixed;
          top: -20px;
          left: ${left}vw;
          width: ${size}px; height: ${size}px;
          background: radial-gradient(circle, #fff 0%, #D6B26E 50%, transparent 100%);
          border-radius: 50%;
          pointer-events: none;
          z-index: 999;
          animation: gold-spark-fall ${dur}s ease-in forwards;
        `;
        document.body.appendChild(spark);
        setTimeout(() => spark.remove(), dur * 1000 + 50);
      }, i * 100);
    }

    // Inject keyframes once
    if (!document.getElementById('gold-spark-style')) {
      const s = document.createElement('style');
      s.id = 'gold-spark-style';
      s.textContent = `
        @keyframes gold-spark-fall {
          0%   { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(60vh) rotate(360deg); opacity: 0; }
        }
      `;
      document.head.appendChild(s);
    }
  }

  /* ── Main Celebration ────────────────────── */
  function launchCelebration() {
    if (!confettiCanvas) {
      if (!setup()) return;
    }

    if (running) {
      cancelAnimationFrame(animId);
      particles = [];
    }

    running = true;
    launchPoppers();
    launchPetals();
    launchGoldSparkles();

    // Second wave
    setTimeout(launchPoppers, 800);

    animId = requestAnimationFrame(render);
  }

  /* ── Expose globally ─────────────────────── */
  window.launchCelebration = launchCelebration;

  /* ── Init ────────────────────────────────── */
  function init() {
    const observer = new MutationObserver(() => {
      const mc = document.getElementById('main-content');
      if (mc && !mc.classList.contains('hidden')) {
        observer.disconnect();
        setup();
      }
    });

    const mc = document.getElementById('main-content');
    if (mc) {
      if (!mc.classList.contains('hidden')) {
        setup();
      } else {
        observer.observe(mc, { attributes: true, attributeFilter: ['class'] });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
