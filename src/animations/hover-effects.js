const hoverTargets = [...document.querySelectorAll("[data-hover-effect]")];

export function initHoverEffects() {
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canHover || reducedMotion) return () => {};

  function updateHover(event) {
    const item = event.currentTarget;
    if (!["tilt", "parallax"].includes(item.dataset.hoverEffect)) return;

    const media = item.querySelector(".work-item__image, .gallery-card__media");
    const bounds = media.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1));
    const y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height) * 2 - 1));

    item.style.setProperty("--hover-rotate-x", `${-y * 3.2}deg`);
    item.style.setProperty("--hover-rotate-y", `${x * 3.2}deg`);
    item.style.setProperty("--hover-offset-x", `${-x * 8}px`);
    item.style.setProperty("--hover-offset-y", `${-y * 8}px`);
  }

  function resetHover(event) {
    ["--hover-rotate-x", "--hover-rotate-y", "--hover-offset-x", "--hover-offset-y"]
      .forEach((property) => event.currentTarget.style.removeProperty(property));
  }

  hoverTargets.forEach((item) => {
    item.addEventListener("pointermove", updateHover);
    item.addEventListener("pointerleave", resetHover);
  });

  return () => {
    hoverTargets.forEach((item) => {
      item.removeEventListener("pointermove", updateHover);
      item.removeEventListener("pointerleave", resetHover);
      resetHover({ currentTarget: item });
    });
  };
}
