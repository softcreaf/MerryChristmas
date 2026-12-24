/* =====================================================================
   Interactividad: Sobre, nieve sutil, scroll reveal, galería lightbox
   y sorpresa de regalo con confeti dorado
   ===================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------------------
     1. Apertura del sobre + música de fondo
     ------------------------------------------------------------------- */
  const envelopeScreen = document.getElementById("envelope-screen");
  const envelope = document.getElementById("envelope");
  const openBtn = document.getElementById("open-letter-btn");
  const mainContent = document.getElementById("main-content");
  const floatingControls = document.getElementById("floating-controls");
  const snowToggle = document.getElementById("snow-toggle");
  const musicToggle = document.getElementById("music-toggle");
  const bgMusic = document.getElementById("bg-music");

  const TARGET_VOLUME = 0.5;
  let fadeTimer = null;
  let isOpened = false;

  function fadeVolume(to, durationMs = 2200) {
    if (!bgMusic) return;
    clearInterval(fadeTimer);
    const steps = 28;
    const stepMs = durationMs / steps;
    const start = bgMusic.volume;
    const delta = (to - start) / steps;
    let count = 0;

    fadeTimer = setInterval(() => {
      count += 1;
      const next = start + delta * count;
      bgMusic.volume = Math.max(0, Math.min(1, next));
      if (count >= steps) {
        bgMusic.volume = Math.max(0, Math.min(1, to));
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, stepMs);
  }

  function updateMusicUI(playing) {
    if (!musicToggle) return;
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.classList.toggle("paused", !playing);
    musicToggle.setAttribute("aria-pressed", String(playing));
    musicToggle.setAttribute(
      "aria-label",
      playing ? "Pausar música de fondo" : "Reproducir música de fondo"
    );
  }

  function startMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          updateMusicUI(true);
          fadeVolume(TARGET_VOLUME, 2400);
        })
        .catch(() => {
          updateMusicUI(false);
        });
    } else {
      updateMusicUI(true);
      fadeVolume(TARGET_VOLUME, 2400);
    }
  }

  if (musicToggle && bgMusic) {
    updateMusicUI(false);
    musicToggle.addEventListener("click", () => {
      if (bgMusic.paused) {
        startMusic();
      } else {
        clearInterval(fadeTimer);
        bgMusic.pause();
        updateMusicUI(false);
      }
    });
  }

  function openEnvelope() {
    if (isOpened) return;
    isOpened = true;

    // Inicia la canción justo en el clic del usuario (compatible con móvil)
    startMusic();

    envelopeScreen.classList.add("opening");
    envelope.classList.add("is-open");

    // Muestra el contenido principal suavemente
    mainContent.hidden = false;
    floatingControls.hidden = false;

    setTimeout(() => {
      envelopeScreen.classList.add("hidden");
      document.body.classList.remove("locked");
      window.scrollTo({ top: 0, behavior: "instant" });
      triggerVisibleReveals();
    }, 950);

    setTimeout(() => {
      envelopeScreen.remove();
    }, 1900);
  }

  openBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openEnvelope();
  });

  envelope.addEventListener("click", openEnvelope);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });

  /* -------------------------------------------------------------------
     2. Nieve sutil en canvas
     ------------------------------------------------------------------- */
  const snowCanvas = document.getElementById("snow-canvas");
  const snowCtx = snowCanvas.getContext("2d");
  let snowActive = !prefersReducedMotion;
  let snowRaf = null;
  let flakes = [];

  function resizeSnow() {
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
  }

  function initFlakes() {
    const count = Math.min(72, Math.floor(window.innerWidth / 18));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * snowCanvas.width,
      y: Math.random() * snowCanvas.height,
      r: 0.9 + Math.random() * 2.4,
      speedY: 0.35 + Math.random() * 0.85,
      speedX: (Math.random() - 0.5) * 0.35,
      alpha: 0.25 + Math.random() * 0.55,
      drift: Math.random() * Math.PI * 2,
      warm: Math.random() < 0.22,
    }));
  }

  function drawSnow() {
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    if (!snowActive) return;

    for (const f of flakes) {
      f.drift += 0.01;
      f.y += f.speedY;
      f.x += f.speedX + Math.sin(f.drift) * 0.25;

      if (f.y > snowCanvas.height + 6) {
        f.y = -6;
        f.x = Math.random() * snowCanvas.width;
      }
      if (f.x > snowCanvas.width + 6) f.x = -6;
      if (f.x < -6) f.x = snowCanvas.width + 6;

      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fillStyle = f.warm
        ? `rgba(242, 213, 148, ${f.alpha})`
        : `rgba(255, 250, 240, ${f.alpha})`;
      snowCtx.fill();
    }

    snowRaf = requestAnimationFrame(drawSnow);
  }

  function updateSnowToggleUI() {
    snowToggle.classList.toggle("paused", !snowActive);
    snowToggle.setAttribute("aria-pressed", String(snowActive));
  }

  snowToggle.addEventListener("click", () => {
    snowActive = !snowActive;
    updateSnowToggleUI();
    if (snowActive) {
      drawSnow();
    } else {
      cancelAnimationFrame(snowRaf);
      snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    }
  });

  window.addEventListener("resize", () => {
    resizeSnow();
    initFlakes();
  });

  resizeSnow();
  initFlakes();
  updateSnowToggleUI();
  if (snowActive) drawSnow();

  /* -------------------------------------------------------------------
     3. Reveal suave al hacer scroll
     ------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  revealEls.forEach((el) => observer.observe(el));

  function triggerVisibleReveals() {
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add("is-visible");
        observer.unobserve(el);
      }
    });
  }

  /* -------------------------------------------------------------------
     4. Lightbox de la galería
     ------------------------------------------------------------------- */
  const photos = [
    { src: "./assets/img/foto-1.jpg", caption: "Noches de risas y mascarillas · Enero 2024" },
    { src: "./assets/img/foto-2.jpg", caption: "Bajo los árboles y las lucecitas · Enero 2024" },
    { src: "./assets/img/foto-3.jpg", caption: "Mi lugar y mi sonrisa favorita · Octubre 2024" },
    { src: "./assets/img/foto-4.jpg", caption: "Mi mona hermosa en cada viaje · Julio 2025" },
    { src: "./assets/img/foto-5.jpg", caption: "Aventuras juntos en el mar · Abril 2026" },
  ];

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  let currentPhoto = 0;

  function showPhoto(index) {
    currentPhoto = (index + photos.length) % photos.length;
    const item = photos[currentPhoto];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption;
    lightboxCaption.textContent = item.caption;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".polaroid").forEach((card) => {
    const idx = Number(card.dataset.index || 0);
    card.querySelector(".polaroid-btn").addEventListener("click", () => showPhoto(idx));
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => showPhoto(currentPhoto - 1));
  lightboxNext.addEventListener("click", () => showPhoto(currentPhoto + 1));
  lightbox.querySelector(".lightbox-backdrop").addEventListener("click", closeLightbox);

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showPhoto(currentPhoto - 1);
    if (e.key === "ArrowRight") showPhoto(currentPhoto + 1);
  });

  /* -------------------------------------------------------------------
     5. Sorpresa del regalo + confeti dorado
     ------------------------------------------------------------------- */
  const giftBox = document.getElementById("gift-box");
  const giftRevealCard = document.getElementById("gift-reveal-card");
  const giftInstruction = document.getElementById("gift-instruction");
  const replayBtn = document.getElementById("replay-confetti-btn");
  const confettiCanvas = document.getElementById("confetti-canvas");
  const confettiCtx = confettiCanvas.getContext("2d");

  let particles = [];
  let confettiRaf = null;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  window.addEventListener("resize", resizeConfetti);
  resizeConfetti();

  function launchConfetti(originX, originY) {
    if (prefersReducedMotion) return;
    const colors = ["#f2d594", "#d9b26a", "#fff6e0", "#c44557", "#8c2635", "#2d6a54"];
    const count = 110;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8.5;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.2,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        life: 1,
        decay: 0.008 + Math.random() * 0.007,
        shape: Math.random() > 0.35 ? "rect" : "circle",
      });
    }

    if (!confettiRaf) animateConfetti();
  }

  function animateConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.985;
      p.rotation += p.vRot;
      p.life -= p.decay;

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rotation);
      confettiCtx.fillStyle = p.color;
      if (p.shape === "rect") {
        confettiCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      } else {
        confettiCtx.beginPath();
        confettiCtx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
        confettiCtx.fill();
      }
      confettiCtx.restore();
    }

    if (particles.length > 0) {
      confettiRaf = requestAnimationFrame(animateConfetti);
    } else {
      confettiRaf = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  giftBox.addEventListener("click", () => {
    const rect = giftBox.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    giftBox.classList.add("opened");
    giftBox.setAttribute("aria-expanded", "true");
    launchConfetti(cx, cy);

    setTimeout(() => {
      giftBox.classList.add("opened-fade");
      giftRevealCard.hidden = false;
      giftInstruction.textContent = "¡Corre a buscar tu regalo!";
    }, 480);
  });

  replayBtn.addEventListener("click", () => {
    const rect = giftRevealCard.getBoundingClientRect();
    launchConfetti(rect.left + rect.width / 2, rect.top + rect.height * 0.25);
  });
})();
