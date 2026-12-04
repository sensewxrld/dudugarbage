const trackTitle = "Swimming in Fountains";

export function initAudioPlayer() {
  const player = document.querySelector(".sound-player");
  const audio = player.querySelector(".sound-player__audio");
  const toggle = player.querySelector(".sound-player__toggle");
  const state = player.querySelector(".sound-player__state");
  let pointerDrag = null;
  let suppressNextClick = false;
  let suppressClickTimer = 0;

  function updateDetailsPlacement() {
    const bounds = player.getBoundingClientRect();
    const leftSpace = Math.max(0, bounds.left - 10);
    const rightSpace = Math.max(0, window.innerWidth - bounds.right - 10);
    const showDetailsOnRight = rightSpace > leftSpace;
    const availableSpace = Math.max(leftSpace, rightSpace);

    player.classList.toggle("sound-player--details-right", showDetailsOnRight);
    player.style.setProperty(
      "--sound-player-details-width",
      `${Math.max(100, Math.min(205, availableSpace))}px`,
    );
  }

  function movePlayer(left, top) {
    const bounds = player.getBoundingClientRect();
    const margin = 8;
    const maxLeft = Math.max(margin, window.innerWidth - bounds.width - margin);
    const maxTop = Math.max(margin, window.innerHeight - bounds.height - margin);
    player.style.right = "auto";
    player.style.bottom = "auto";
    player.style.left = `${Math.min(maxLeft, Math.max(margin, left))}px`;
    player.style.top = `${Math.min(maxTop, Math.max(margin, top))}px`;
    updateDetailsPlacement();
  }

  function onPointerDown(event) {
    if (event.button !== 0 || !event.isPrimary) return;
    const bounds = player.getBoundingClientRect();
    const toggleBounds = toggle.getBoundingClientRect();
    pointerDrag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      left: bounds.right - toggleBounds.width - 12,
      top: bounds.top,
      moved: false,
    };
    if (event.isTrusted) toggle.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (!pointerDrag || pointerDrag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - pointerDrag.startX;
    const deltaY = event.clientY - pointerDrag.startY;
    if (!pointerDrag.moved && Math.hypot(deltaX, deltaY) < 6) return;

    pointerDrag.moved = true;
    player.classList.add("is-dragging");
    movePlayer(pointerDrag.left + deltaX, pointerDrag.top + deltaY);
    event.preventDefault();
  }

  function onPointerEnd(event) {
    if (!pointerDrag || pointerDrag.pointerId !== event.pointerId) return;
    const wasDragged = pointerDrag.moved;
    pointerDrag = null;
    player.classList.remove("is-dragging");
    if (!wasDragged) return;

    suppressNextClick = true;
    window.clearTimeout(suppressClickTimer);
    suppressClickTimer = window.setTimeout(() => {
      suppressNextClick = false;
    }, 0);
  }

  function onToggleKeyDown(event) {
    const directions = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const bounds = player.getBoundingClientRect();
    const step = event.shiftKey ? 32 : 12;
    movePlayer(
      bounds.left + direction[0] * step,
      bounds.top + direction[1] * step,
    );
  }

  function updatePlaybackState() {
    if (audio.paused && player.classList.contains("is-awaiting-gesture")) return;

    const isPlaying = !audio.paused && !audio.ended;
    player.classList.toggle("is-playing", isPlaying);
    toggle.setAttribute("aria-pressed", String(isPlaying));
    toggle.setAttribute(
      "aria-label",
      `${isPlaying ? "Pausar" : "Tocar"} música — ${trackTitle}. Arraste para mover.`,
    );
    state.textContent = isPlaying ? "TOCANDO" : "PAUSADO";
  }

  function reportPlaybackError(error) {
    if (error && error.name === "NotAllowedError") {
      player.classList.add("is-awaiting-gesture");
      state.textContent = "TOQUE PARA OUVIR";
      toggle.setAttribute("aria-label", `Tocar música — ${trackTitle}. Arraste para mover.`);
      return;
    }

    if (player.classList.contains("has-error")) return;
    player.classList.add("has-error");
    state.textContent = "ÁUDIO INDISPONÍVEL";
    toggle.setAttribute("aria-label", `Áudio indisponível — ${trackTitle}. Player arrastável.`);
    console.error("Não foi possível reproduzir a faixa de áudio.", error);
  }

  function togglePlayback(event) {
    if (suppressNextClick) {
      suppressNextClick = false;
      event.preventDefault();
      return;
    }

    if (!audio.paused) {
      audio.pause();
      return;
    }

    player.classList.remove("has-error");
    player.classList.remove("is-awaiting-gesture");
    state.textContent = "CARREGANDO";
    audio.play().catch(reportPlaybackError);
  }

  function handleAudioError() {
    reportPlaybackError(audio.error);
  }

  toggle.addEventListener("click", togglePlayback);
  toggle.addEventListener("pointerdown", onPointerDown);
  toggle.addEventListener("pointermove", onPointerMove);
  toggle.addEventListener("pointerup", onPointerEnd);
  toggle.addEventListener("pointercancel", onPointerEnd);
  toggle.addEventListener("lostpointercapture", onPointerEnd);
  toggle.addEventListener("keydown", onToggleKeyDown);
  audio.addEventListener("play", updatePlaybackState);
  audio.addEventListener("pause", updatePlaybackState);
  audio.addEventListener("ended", updatePlaybackState);
  audio.addEventListener("error", handleAudioError);
  window.addEventListener("resize", updateDetailsPlacement);
  updateDetailsPlacement();
  audio.play().catch(reportPlaybackError);

  return () => {
    toggle.removeEventListener("click", togglePlayback);
    toggle.removeEventListener("pointerdown", onPointerDown);
    toggle.removeEventListener("pointermove", onPointerMove);
    toggle.removeEventListener("pointerup", onPointerEnd);
    toggle.removeEventListener("pointercancel", onPointerEnd);
    toggle.removeEventListener("lostpointercapture", onPointerEnd);
    toggle.removeEventListener("keydown", onToggleKeyDown);
    audio.removeEventListener("play", updatePlaybackState);
    audio.removeEventListener("pause", updatePlaybackState);
    audio.removeEventListener("ended", updatePlaybackState);
    audio.removeEventListener("error", handleAudioError);
    window.removeEventListener("resize", updateDetailsPlacement);
    audio.pause();
    window.clearTimeout(suppressClickTimer);
  };
}
