    const menuToggle = document.querySelector(".menu-toggle");
    const mainNav = document.querySelector("#mainNav");

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Открыть меню" : "Закрыть меню");
      mainNav.classList.toggle("nav--open", !isOpen);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Открыть меню");
        mainNav.classList.remove("nav--open");
        menuToggle.focus();
      }
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Открыть меню");
        mainNav.classList.remove("nav--open");
      });
    });


    // Обратный отсчёт до концерта в Омске
    // 14 февраля 2027 года, 19:00 (UTC+6)

    const concertDate = new Date('2027-02-14T19:00:00+06:00').getTime();

    const daysElement = document.querySelector('[data-countdown-days]');
    const hoursElement = document.querySelector('[data-countdown-hours]');
    const minutesElement = document.querySelector('[data-countdown-minutes]');
    const secondsElement = document.querySelector('[data-countdown-seconds]');
    const finishedElement = document.querySelector('[data-countdown-finished]');

    function updateTimer() {
      const now = Date.now();
      const distance = concertDate - now;

      if (distance <= 0) {
        daysElement.textContent = '000';
        hoursElement.textContent = '00';
        minutesElement.textContent = '00';
        secondsElement.textContent = '00';

        if (finishedElement) {
          finishedElement.hidden = false;
        }

        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      daysElement.textContent = String(days).padStart(3, '0');
      hoursElement.textContent = String(hours).padStart(2, '0');
      minutesElement.textContent = String(minutes).padStart(2, '0');
      secondsElement.textContent = String(seconds).padStart(2, '0');
    }

    updateTimer();
    setInterval(updateTimer, 1000);


    // Демонстрационная форма: реальная отправка появится после подключения сервера.
    const leadForm = document.querySelector("#leadForm");
    const formMessage = document.querySelector("#formMessage");
    const thanksDialog = document.querySelector("#thanksDialog");

    leadForm.addEventListener("submit", (event) => {
      event.preventDefault();
      formMessage.textContent = "";
      if (thanksDialog) {
        thanksDialog.showModal();
      }
      leadForm.reset();
    });

    if (thanksDialog) {
      const closeBtn = thanksDialog.querySelector(".thanks-dialog__close");
      closeBtn?.addEventListener("click", () => thanksDialog.close());
      thanksDialog.addEventListener("click", (event) => {
        if (event.target === thanksDialog) thanksDialog.close();
      });
    }

    (() => {
      const film = document.querySelector(".band-film");
      const dialog = document.querySelector(".band-photo-dialog");
      if (!film) return;

      const track = film.querySelector(".band-film__track");
      if (track && track.dataset.cloned !== "true") {
        // Два набора клонов для бесшовной бесконечной ленты
        const originals = [...track.children];
        for (let i = 0; i < 2; i++) {
          originals.forEach((item) => {
            const clone = item.cloneNode(true);
            clone.setAttribute("aria-hidden", "true");
            clone.tabIndex = -1;
            clone.querySelectorAll("img").forEach((image) => {
              image.alt = "";
              image.loading = "lazy";
            });
            track.append(clone);
          });
        }
        track.dataset.cloned = "true";
      }

      // Свайп / перетаскивание пальцем или мышью
      let isDragging = false;
      let startX = 0;
      let currentTranslate = 0;
      let animationPaused = false;

      const pauseAnim = () => {
        if (!animationPaused) {
          track.style.animationPlayState = "paused";
          animationPaused = true;
        }
      };
      const resumeAnim = () => {
        if (animationPaused && !isDragging) {
          track.style.animationPlayState = "";
          animationPaused = false;
        }
      };

      const onStart = (clientX) => {
        isDragging = true;
        startX = clientX;
        pauseAnim();
        const style = window.getComputedStyle(track);
        const matrix = new DOMMatrixReadOnly(style.transform);
        currentTranslate = matrix.m41;
        track.style.animation = "none";
        track.style.transform = `translateX(${currentTranslate}px)`;
      };

      const onMove = (clientX) => {
        if (!isDragging) return;
        const dx = clientX - startX;
        track.style.transform = `translateX(${currentTranslate + dx}px)`;
      };

      const onEnd = () => {
        if (!isDragging) return;
        isDragging = false;
        // Возвращаем CSS-анимацию
        track.style.transform = "";
        track.style.animation = "";
        resumeAnim();
      };

      film.addEventListener("touchstart", (e) => {
        if (e.touches.length === 1) onStart(e.touches[0].clientX);
      }, { passive: true });
      film.addEventListener("touchmove", (e) => {
        if (e.touches.length === 1) onMove(e.touches[0].clientX);
      }, { passive: true });
      film.addEventListener("touchend", onEnd);
      film.addEventListener("touchcancel", onEnd);

      film.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        onStart(e.clientX);
      });
      window.addEventListener("mousemove", (e) => onMove(e.clientX));
      window.addEventListener("mouseup", onEnd);

      if (!dialog) return;
      const dialogImage = dialog.querySelector(".band-photo-dialog__image");
      const dialogCaption = dialog.querySelector(".band-photo-dialog__caption");
      const closeButton = dialog.querySelector(".band-photo-dialog__close");

      film.addEventListener("click", (event) => {
        if (Math.abs((event.clientX || 0) - startX) > 8 && startX) return;
        const item = event.target.closest(".band-film__item");
        if (!item || item.getAttribute("aria-hidden") === "true") return;

        const image = item.querySelector("img");
        if (!item.dataset.image || !image) return;

        dialogImage.src = item.dataset.image;
        dialogImage.alt = image.alt || item.dataset.caption || "Фотография группы";
        dialogCaption.textContent = item.dataset.caption || "";
        dialog.showModal();
      });

      closeButton?.addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener("close", () => {
        dialogImage.removeAttribute("src");
        dialogImage.alt = "";
      });
    })();

    // Интерактивный снег вокруг ёлки в секции #concert
    (() => {
      const section = document.querySelector(".concert-section");
      const canvas = document.querySelector("#concertSnow");
      if (!section || !canvas) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const ctx = canvas.getContext("2d");
      let width = 0;
      let height = 0;
      let flakes = [];
      const mouse = { x: -9999, y: -9999 };
      const REPEL_RADIUS = 85; // Радиус, в котором снег разлетается от курсора

      const resize = () => {
        width = canvas.width = canvas.offsetWidth;
        height = canvas.height = canvas.offsetHeight;
        const count = Math.max(35, Math.floor((width * height) / 4800));
        flakes = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 2.2 + 1,
          speedY: Math.random() * 0.65 + 0.35,
          speedX: (Math.random() - 0.5) * 0.35,
          vx: 0,
          vy: 0,
          alpha: Math.random() * 0.55 + 0.25
        }));
      };

      section.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      });

      section.addEventListener("mouseleave", () => {
        mouse.x = -9999;
        mouse.y = -9999;
      });

      window.addEventListener("resize", resize);
      resize();

      let animationFrame = 0;
      const render = () => {
        if (document.hidden) {
          animationFrame = 0;
          return;
        }
        ctx.clearRect(0, 0, width, height);

        for (const f of flakes) {
          const dx = f.x - mouse.x;
          const dy = f.y - mouse.y;
          const dist = Math.hypot(dx, dy);

          // Отталкивание от курсора
          if (dist < REPEL_RADIUS && dist > 0) {
            const force = (REPEL_RADIUS - dist) / REPEL_RADIUS;
            f.vx += (dx / dist) * force * 0.9;
            f.vy += (dy / dist) * force * 0.9;
          }

          // Плавное затухание инерции
          f.vx *= 0.92;
          f.vy *= 0.92;

          f.x += f.speedX + f.vx;
          f.y += f.speedY + f.vy;

           // Возврат снежинок, улетевших за границы экрана
          if (f.y > height + 10) {
            f.y = -10;
            f.x = Math.random() * width;
          }
          if (f.x > width + 10) f.x = -10;
          if (f.x < -10) f.x = width + 10;

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
          ctx.fill();
        }

        animationFrame = requestAnimationFrame(render);
      };

      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && !animationFrame) {
          render();
        }
      });

      render();
    })();

    // Запуск локального видео только когда секция попадает в область просмотра.
    const scrollVideos = document.querySelectorAll("video[data-scroll-autoplay]");
    if ("IntersectionObserver" in window) {
      const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
            video.muted = true;
            const playback = video.play();
            if (playback && typeof playback.catch === "function") {
              playback.catch(() => { /* Браузер может отложить запуск до следующего жеста. */ });
            }
          } else {
            video.pause();
          }
        });
      }, { threshold: [0, 0.35, 0.6] });

      scrollVideos.forEach((video) => videoObserver.observe(video));
    } else {
      // Резервный вариант для старых браузеров.
      scrollVideos.forEach((video) => {
        video.muted = true;
        video.play().catch(() => {});
      });
    }

    // Кнопка плавного возврата в начало страницы.
    const backToTop = document.querySelector("#backToTop");
    const privacyLink = document.querySelector(".site-footer__policy");
    const privacyDialog = document.querySelector("#privacyDialog");

    if (privacyLink && privacyDialog) {
      privacyLink.addEventListener("click", (event) => {
        event.preventDefault();
        privacyDialog.showModal();
      });

      const privacyClose = privacyDialog.querySelector(".privacy-dialog__close");
      privacyClose?.addEventListener("click", () => privacyDialog.close());
      privacyDialog.addEventListener("click", (event) => {
        if (event.target === privacyDialog) privacyDialog.close();
      });
    }

    if (backToTop) {
      const firstSection = document.querySelector("#home");
      let lastScrollY = window.scrollY;
      let hasPassedFirstSection = firstSection
        ? window.scrollY > firstSection.offsetTop + firstSection.offsetHeight
        : window.scrollY > 350;

      const handleBackToTopVisibility = () => {
        const currentScrollY = window.scrollY;
        const firstSectionBottom = firstSection
          ? firstSection.offsetTop + firstSection.offsetHeight
          : 350;
        const scrollDifference = currentScrollY - lastScrollY;

        if (currentScrollY > firstSectionBottom) {
          hasPassedFirstSection = true;
        }

        // Показываем стрелку только при движении вверх после первой секции.
        if (currentScrollY <= firstSectionBottom) {
          backToTop.classList.remove("back-to-top--visible");
          hasPassedFirstSection = false;
        } else if (hasPassedFirstSection && scrollDifference < -2) {
          backToTop.classList.add("back-to-top--visible");
        } else if (scrollDifference > 2) {
          backToTop.classList.remove("back-to-top--visible");
        }

        lastScrollY = currentScrollY;
      };

      window.addEventListener("scroll", handleBackToTopVisibility, { passive: true });

      backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || window.innerWidth <= 768) return;

    const rect = link.getBoundingClientRect();

    // Положение курсора относительно центра пункта меню
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);

    // Максимальное смещение — 5 пикселей
    const moveX = (x / (rect.width / 2)) * 5;
    const moveY = (y / (rect.height / 2)) * 4;

    link.style.transform =
      `translate3d(${moveX}px, ${moveY}px, 0) scale(1.06)`;
  });

  link.addEventListener("pointerleave", () => {
    link.style.transform = "translate3d(0, 0, 0) scale(1)";
  });
});

document.querySelectorAll("button, input[type='submit']").forEach((button) => {
  const buttonText = button.tagName === "INPUT"
    ? button.value
    : button.textContent;

  if (!buttonText.toUpperCase().includes("ОТПРАВИТЬ ЗАЯВКУ")) return;

  button.classList.add("magnetic-submit");

  button.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;

    const rect = button.getBoundingClientRect();

    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);

    const moveX = (x / (rect.width / 2)) * 5;
    const moveY = (y / (rect.height / 2)) * 4;

    button.style.transform =
      `translate3d(${moveX}px, ${moveY}px, 0) scale(1.04)`;
  });

  button.addEventListener("pointerleave", () => {
    button.style.transform = "translate3d(0, 0, 0) scale(1)";
  });
});
const countdownSection = document.querySelector(".countdown-section");

if (countdownSection) {
  const updateCountdownParallax = () => {
    const rect = countdownSection.getBoundingClientRect();
    const sectionHeight = rect.height;
    const windowHeight = window.innerHeight;

    // Прогресс прокрутки именно во время прохождения секции
    const progress = Math.max(
      0,
      Math.min(1, (windowHeight - rect.top) / (windowHeight + sectionHeight))
    );

    // Смещение изображения сверху вниз
    const imageHeight = sectionHeight * 0.3;
    const offset = (progress - 0.5) * imageHeight;

    countdownSection.style.setProperty(
      "--countdown-image-offset",
      `${offset}px`
    );
  };

  window.addEventListener("scroll", updateCountdownParallax, {
    passive: true
  });

  window.addEventListener("resize", updateCountdownParallax);
  updateCountdownParallax();
}

// Плавное появление секций при прокрутке
(() => {
  const sections = document.querySelectorAll(
    ".countdown-section, .about-section, .music-section, .concert-section, .tour-section"
  );

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  if (!("IntersectionObserver" in window)) {
    return;
  }

  sections.forEach((section) => {
    section.classList.add("scroll-reveal");
  });

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        sectionObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  sections.forEach((section) => {
    sectionObserver.observe(section);
  });
})();

/* Управление воспроизведением музыки */
(() => {
  const buttons = document.querySelectorAll(".music-play");

  let currentAudio = null;
  let currentButton = null;

  function resetButton(button) {
    button.querySelector("span").textContent = "▶";
    button.classList.remove("is-playing");
    button.setAttribute("aria-label", "Воспроизвести песню");
  }

  buttons.forEach((button) => {
    button.addEventListener("click", async () => {
      // Если нажали на уже играющую песню — ставим на паузу
      if (currentButton === button && currentAudio && !currentAudio.paused) {
        currentAudio.pause();
        resetButton(button);
        return;
      }

      // Останавливаем предыдущую песню
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        resetButton(currentButton);
      }

      // Создаём аудио для выбранной песни
      if (!button.audio) {
        button.audio = new Audio(button.dataset.audio);

        button.audio.addEventListener("ended", () => {
          resetButton(button);

          if (currentButton === button) {
            currentAudio = null;
            currentButton = null;
          }
        });
      }

      currentAudio = button.audio;
      currentButton = button;

      try {
        await currentAudio.play();

        button.querySelector("span").textContent = "Ⅱ";
        button.classList.add("is-playing");
        button.setAttribute("aria-label", "Поставить песню на паузу");
      } catch (error) {
        resetButton(button);
        currentAudio = null;
        currentButton = null;
        console.error("Не удалось воспроизвести аудио:", error);
      }
    });
  });
})();
