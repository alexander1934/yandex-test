document.addEventListener("DOMContentLoaded", () => {
  const membersData = [
    {
      photo: "img/member.webp",
      name: "Хозе-Рауль Капабланка",
      desc: "Чемпион мира по шахматам",
      link: "#"
    },
    {
      photo: "img/member.webp",
      name: "Эммануил Ласкер",
      desc: "Чемпион мира по шахматам",
      link: "#"
    },
    {
      photo: "img/member.webp",
      name: "Александр Алехин",
      desc: "Чемпион мира по шахматам",
      link: "#"
    },
    {
      photo: "img/member.webp",
      name: "Арон Нимцович",
      desc: "Чемпион мира по шахматам",
      link: "#"
    },
    {
      photo: "img/member.webp",
      name: "Рихард Рети",
      desc: "Чемпион мира по шахматам",
      link: "#"
    },
    {
      photo: "img/member.webp",
      name: "Остап Бендер",
      desc: "Гроссмейстер",
      link: "#"
    }
  ];

  initRevealAnimations();
  initStepsSlider();
  initMembersSlider(membersData);
});

function initRevealAnimations() {
  const revealNodes = document.querySelectorAll(".reveal");
  if (!revealNodes.length) {
    return;
  }

  if (!("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      });
    },
    {
      threshold: 0.14,
      rootMargin: "0px 0px -8% 0px"
    }
  );

  revealNodes.forEach((node) => observer.observe(node));
}

function initStepsSlider() {
  const slider = document.querySelector("[data-steps-slider]");
  if (!slider) {
    return;
  }

  const viewport = slider.querySelector(".steps__viewport");
  const track = slider.querySelector("[data-steps-track]");
  const prevBtn = slider.querySelector("[data-steps-prev]");
  const nextBtn = slider.querySelector("[data-steps-next]");
  const dots = slider.querySelectorAll(".steps__dots i");

  if (!viewport || !track || !prevBtn || !nextBtn || dots.length === 0) {
    return;
  }

  const totalPages = dots.length;
  let currentPage = 1;

  const isMobile = () => window.matchMedia("(max-width: 768px)").matches;

  const apply = (animated) => {
    if (!isMobile()) {
      track.style.transition = "none";
      track.style.transform = "translate3d(0, 0, 0)";
      dots.forEach((dot, index) => {
        dot.classList.toggle("is-active", index === 0);
      });
      prevBtn.disabled = true;
      nextBtn.disabled = false;
      return;
    }

    const pageWidth = viewport.clientWidth;
    const gap = 24;
    const offset = -((currentPage - 1) * (pageWidth + gap));

    track.style.transition = animated ? "transform 0.7s ease" : "none";
    track.style.transform = `translate3d(${offset}px, 0, 0)`;

    dots.forEach((dot, index) => {
      dot.classList.toggle("is-active", index === currentPage - 1);
    });

    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;
  };

  prevBtn.addEventListener("click", () => {
    if (currentPage <= 1) {
      return;
    }

    currentPage -= 1;
    apply(true);
  });

  nextBtn.addEventListener("click", () => {
    if (currentPage >= totalPages) {
      return;
    }

    currentPage += 1;
    apply(true);
  });

  window.addEventListener(
    "resize",
    debounce(() => {
      if (!isMobile()) {
        currentPage = 1;
      } else {
        currentPage = Math.min(currentPage, totalPages);
      }
      apply(false);
    }, 120)
  );

  apply(false);
}

function initMembersSlider(membersData) {
  const slider = document.querySelector("[data-members-slider]");
  if (!slider) {
    return;
  }

  const viewport = slider.querySelector(".members__viewport");
  const track = slider.querySelector("[data-members-track]");
  const prevBtn = slider.querySelector("[data-members-prev]");
  const nextBtn = slider.querySelector("[data-members-next]");
  const currentNode = slider.querySelector("[data-members-current]");
  const totalNode = slider.querySelector("[data-members-total]");

  if (!viewport || !track || !prevBtn || !nextBtn || !currentNode || !totalNode) {
    return;
  }

  const state = {
    position: 0,
    perView: getPerView(),
    total: membersData.length,
    intervalId: null
  };
  let isSliderVisible = false;

  totalNode.textContent = String(state.total);

  const createCard = (member, isClone) => {
    const card = document.createElement("article");
    card.className = "member-card";

    if (isClone) {
      card.setAttribute("aria-hidden", "true");
    }

    card.innerHTML = `
      <img class="member-card__photo" src="${member.photo}" alt="${member.name}">
      <h3 class="member-card__name">${member.name}</h3>
      <p class="member-card__desc">${member.desc}</p>
      <a class="member-card__link" href="${member.link}">Подробнее</a>
    `;

    if (isClone) {
      const link = card.querySelector(".member-card__link");
      if (link) {
        link.tabIndex = -1;
      }
    }

    return card;
  };

  const getSlideWidth = () => {
    const byViewport = viewport.clientWidth / Math.max(1, state.perView);
    if (Number.isFinite(byViewport) && byViewport > 0) {
      return byViewport;
    }

    const firstCard = track.firstElementChild;
    return firstCard ? firstCard.offsetWidth : 0;
  };

  const setTransform = (animate) => {
    const cardWidth = getSlideWidth();
    if (!cardWidth) {
      return;
    }

    track.style.transition = animate ? "transform 0.7s ease" : "none";
    track.style.transform = `translate3d(${-state.position * cardWidth}px, 0, 0)`;
  };

  const updateCounter = () => {
    const firstVisibleIndex = mod(state.position - state.perView, state.total);
    const current = firstVisibleIndex + 1;
    currentNode.textContent = String(current);
  };

  const stopAutoplay = () => {
    if (state.intervalId) {
      clearInterval(state.intervalId);
      state.intervalId = null;
    }
  };

  const startAutoplay = () => {
    stopAutoplay();
    state.intervalId = window.setInterval(() => {
      move(1);
    }, 4000);
  };

  const syncAutoplay = () => {
    if (isSliderVisible && !document.hidden) {
      startAutoplay();
      return;
    }

    stopAutoplay();
  };

  const move = (step) => {
    state.position += step;
    setTransform(true);
    updateCounter();
    syncAutoplay();
  };

  const rebuild = () => {
    stopAutoplay();

    state.perView = getPerView();

    track.innerHTML = "";

    const headClones = membersData.slice(-state.perView).map((member) => createCard(member, true));
    const original = membersData.map((member) => createCard(member, false));
    const tailClones = membersData.slice(0, state.perView).map((member) => createCard(member, true));

    [...headClones, ...original, ...tailClones].forEach((card) => {
      track.append(card);
    });

    state.position = state.perView;
    setTransform(false);
    updateCounter();
    syncAutoplay();
  };

  prevBtn.addEventListener("click", () => {
    move(-1);
  });

  nextBtn.addEventListener("click", () => {
    move(1);
  });

  viewport.addEventListener("mouseenter", stopAutoplay);
  viewport.addEventListener("mouseleave", syncAutoplay);

  track.addEventListener("transitionend", () => {
    if (state.position >= state.total + state.perView) {
      state.position -= state.total;
      setTransform(false);
    }

    if (state.position < state.perView) {
      state.position += state.total;
      setTransform(false);
    }

    updateCounter();
  });

  document.addEventListener("visibilitychange", () => {
    syncAutoplay();
  });

  window.addEventListener(
    "resize",
    debounce(() => {
      const perView = getPerView();
      if (perView !== state.perView) {
        rebuild();
        return;
      }

      setTransform(false);
      updateCounter();
    }, 120)
  );

  if ("IntersectionObserver" in window) {
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isSliderVisible = entries[0].isIntersecting;
        syncAutoplay();
      },
      {
        threshold: 0.25
      }
    );
    visibilityObserver.observe(slider);
  } else {
    isSliderVisible = true;
  }

  rebuild();
}

function getPerView() {
  return window.matchMedia("(max-width: 768px)").matches ? 1 : 3;
}

function mod(n, base) {
  return ((n % base) + base) % base;
}

function debounce(fn, timeout) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), timeout);
  };
}
