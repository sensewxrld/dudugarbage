const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function initScrollEffects() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let compactLayout = window.matchMedia("(max-width: 800px)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const revealItems = [...document.querySelectorAll("[data-reveal]")];
  const hero = document.querySelector(".hero");
  const heroLockup = document.querySelector(".hero__lockup");
  const stickerField = document.querySelector(".sticker-field");
  const horizontalGallery = document.querySelector(".horizontal-gallery");
  const monumentalSections = [...document.querySelectorAll(".monumental-art")];
  const parallaxItems = [...document.querySelectorAll("[data-parallax]")];
  const galleryTrack = horizontalGallery.querySelector(".horizontal-gallery__track");
  const galleryViewport = horizontalGallery.querySelector(".horizontal-gallery__viewport");
  const galleryProgress = horizontalGallery.querySelector(".horizontal-gallery__progress");
  let frameRequested = false;
  let pendingFrame = 0;
  let galleryDistance = 0;
  const revealObserver = !reducedMotion && "IntersectionObserver" in window
    ? new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" })
    : null;

  function revealVisibleItems() {
    if (reducedMotion) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    if (revealObserver) {
      revealItems.forEach((item) => revealObserver.observe(item));
      return;
    }

    revealItems.forEach((item) => {
      const bounds = item.getBoundingClientRect();
      if (bounds.top < window.innerHeight * 0.92 && bounds.bottom > 0) {
        item.classList.add("is-visible");
      }
    });
  }

  function updateScrollState() {
    frameRequested = false;
    pendingFrame = 0;
    updateHorizontalGallery();

    const viewportHeight = window.innerHeight;
    const heroBounds = hero.getBoundingClientRect();
    if (heroBounds.bottom > 0 && heroBounds.top < viewportHeight) {
      const heroRange = Math.max(1, hero.offsetHeight - viewportHeight);
      const heroProgress = reducedMotion
        ? 0
        : clamp(-heroBounds.top / heroRange, 0, 1);
      heroLockup.style.transform =
        `translate(-50%, calc(-50% + ${heroProgress * 27}vh)) scale(${1 - heroProgress * 0.61})`;
      heroLockup.style.opacity = String(1 - heroProgress * 0.14);
      stickerField.style.opacity = String(1 - heroProgress * 0.74);
    }

    monumentalSections.forEach((section) => {
      const bounds = section.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < viewportHeight) {
        updateMonumentalArt(section, viewportHeight);
      }
    });
    if (finePointer) updateParallaxItems(viewportHeight);
  }

  function getProgress(section, viewportHeight) {
    if (reducedMotion) return 1;
    const range = Math.max(1, section.offsetHeight - viewportHeight);
    return clamp(-section.getBoundingClientRect().top / range, 0, 1);
  }

  function updateMonumentalArt(section, viewportHeight) {
    const frame = section.querySelector(".monumental-art__frame");
    const artwork = frame.querySelector("img");
    const word = section.querySelector(".monumental-art__word");

    if (reducedMotion) {
      frame.style.removeProperty("clip-path");
      frame.style.removeProperty("transform");
      artwork.style.removeProperty("transform");
      word.style.removeProperty("transform");
      word.style.removeProperty("opacity");
      return;
    }

    const progress = getProgress(section, viewportHeight);
    if (section.dataset.artMotion === "wipe") {
      frame.style.clipPath = `inset(0 ${100 * (1 - progress)}% 0 0)`;
      frame.style.transform =
        `translate3d(${(1 - progress) * 5}vw, ${(1 - progress) * 2}vh, 0) scale(${0.94 + progress * 0.06})`;
      artwork.style.transform =
        `scale(${1.12 - progress * 0.12}) translateX(${(progress - 1) * 3}%)`;
      word.style.transform =
        `translate(-50%, -50%) translate3d(${progress * 3}vw, ${(1 - progress) * 4}vh, 0) scale(${0.94 + progress * 0.06})`;
    } else if (section.dataset.artMotion === "radial") {
      frame.style.clipPath = `circle(${progress * 120}% at 50% 50%)`;
      frame.style.transform =
        `translate3d(0, ${(1 - progress) * 3}vh, 0) scale(${0.88 + progress * 0.12})`;
      artwork.style.transform =
        `scale(${1.18 - progress * 0.18}) translateY(${(1 - progress) * 2}%)`;
      word.style.transform =
        `translate(-50%, -50%) translate3d(0, ${(1 - progress) * 5}vh, 0) scale(${1.06 - progress * 0.06})`;
    } else {
      const verticalInset = 16 * (1 - progress);
      const horizontalInset = 18 * (1 - progress);
      frame.style.clipPath = `inset(${verticalInset}% ${horizontalInset}% ${verticalInset * 0.94}%)`;
      frame.style.transform =
        `translate3d(0, ${(1 - progress) * 4}vh, 0) scale(${0.86 + progress * 0.14})`;
      artwork.style.transform =
        `scale(${1.12 - progress * 0.12}) translateY(${(1 - progress) * 2}%)`;
      word.style.transform =
        `translate(-50%, -50%) translate3d(${-progress * 3}vw, ${(1 - progress) * 3}vh, 0) scale(${0.94 + progress * 0.06})`;
    }

    word.style.opacity = String(0.58 + progress * 0.42);
  }

  function updateParallaxItems(viewportHeight) {
    parallaxItems.forEach((item) => {
      if (reducedMotion) {
        item.style.setProperty("--scroll-parallax", "0px");
        return;
      }

      const bounds = item.getBoundingClientRect();
      const progress = clamp(
        (viewportHeight - bounds.top) / (viewportHeight + bounds.height),
        0,
        1,
      );
      const distance = Number(item.dataset.parallax) || 0;
      item.style.setProperty("--scroll-parallax", `${((0.5 - progress) * 2 * distance).toFixed(2)}px`);
    });
  }

  function measureHorizontalGallery() {
    if (reducedMotion || compactLayout) {
      galleryDistance = 0;
      horizontalGallery.style.removeProperty("height");
      return;
    }

    galleryDistance = Math.max(0, galleryTrack.scrollWidth - galleryViewport.clientWidth);
    horizontalGallery.style.height = `${window.innerHeight + galleryDistance}px`;
  }

  function updateHorizontalGallery() {
    if (compactLayout) {
      const maxScroll = galleryViewport.scrollWidth - galleryViewport.clientWidth;
      const progress = maxScroll > 0
        ? clamp(galleryViewport.scrollLeft / maxScroll, 0, 1)
        : 0;
      galleryProgress.style.transform = `scaleX(${progress})`;
      galleryProgress.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
      return;
    }

    const progress = reducedMotion || galleryDistance === 0
      ? 0
      : clamp(-horizontalGallery.getBoundingClientRect().top / galleryDistance, 0, 1);
    galleryTrack.style.transform = `translate3d(${-galleryDistance * progress}px, 0, 0)`;
    galleryProgress.style.transform = `scaleX(${progress})`;
    galleryProgress.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
  }

  function handleResize() {
    const shouldUseCompactLayout = window.matchMedia("(max-width: 800px)").matches;
    if (compactLayout !== shouldUseCompactLayout) {
      compactLayout = shouldUseCompactLayout;
      if (compactLayout) {
        galleryViewport.addEventListener("scroll", updateHorizontalGallery, { passive: true });
      } else {
        galleryViewport.removeEventListener("scroll", updateHorizontalGallery);
      }
    }

    measureHorizontalGallery();
    requestUpdate();
  }

  function requestUpdate() {
    if (frameRequested) return;
    frameRequested = true;
    pendingFrame = requestAnimationFrame(updateScrollState);
  }

  revealVisibleItems();
  measureHorizontalGallery();
  updateHorizontalGallery();
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", handleResize, { passive: true });
  if (compactLayout) {
    galleryViewport.addEventListener("scroll", updateHorizontalGallery, { passive: true });
  }
  updateScrollState();

  return () => {
    window.removeEventListener("scroll", requestUpdate);
    window.removeEventListener("resize", handleResize);
    if (compactLayout) {
      galleryViewport.removeEventListener("scroll", updateHorizontalGallery);
    }
    if (revealObserver) revealObserver.disconnect();
    if (pendingFrame) cancelAnimationFrame(pendingFrame);
  };
}
