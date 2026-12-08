const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function initStickerPhysics() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const field = document.querySelector(".sticker-field");
  const elements = [...document.querySelectorAll(".sticker")];
  const stickers = elements.map((element, index) => ({
    element,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rotation: 0,
    rotationVelocity: 0,
    pointerX: 0,
    pointerY: 0,
    dragX: 0,
    dragY: 0,
    dragging: false,
    phase: index * 1.73,
    amplitude: 10 + (index % 4) * 4,
    frequency: 0.00055 + (index % 3) * 0.00012,
  }));
  const pointer = { x: -1000, y: -1000, vx: 0, vy: 0, lastX: -1000, lastY: -1000 };
  let animationFrame = 0;
  let cursorFrame = 0;
  let lastTime = 0;
  let isVisible = false;
  const hoverListeners = [];

  function initializeSticker(sticker) {
    sticker.x = 0;
    sticker.y = 0;
    sticker.vx = 0;
    sticker.vy = 0;
    sticker.element.style.transform = "translate3d(0, 0, 0)";
  }

  function updateCursorPosition() {
    cursorFrame = 0;
    const ringX = Number(cursor.dataset.ringX || pointer.x - pointer.vx);
    const ringY = Number(cursor.dataset.ringY || pointer.y - pointer.vy);
    const nextX = ringX + (pointer.x - ringX) * 0.18;
    const nextY = ringY + (pointer.y - ringY) * 0.18;
    cursor.dataset.ringX = String(nextX);
    cursor.dataset.ringY = String(nextY);
    cursorDot.style.transform =
      `translate(${pointer.x}px, ${pointer.y}px) translate(-50%, -50%)`;
    cursorRing.style.transform =
      `translate(${nextX}px, ${nextY}px) translate(-50%, -50%)`;
    cursorLabel.style.transform =
      `translate(${nextX}px, ${nextY}px) translate(-50%, -50%)`;
    if (Math.abs(pointer.x - nextX) + Math.abs(pointer.y - nextY) > 0.25) {
      cursorFrame = requestAnimationFrame(updateCursorPosition);
    }
  }

  function onPointerMove(event) {
    const x = event.clientX;
    const y = event.clientY;
    pointer.vx = x - pointer.lastX;
    pointer.vy = y - pointer.lastY;
    pointer.x = x;
    pointer.y = y;
    pointer.lastX = x;
    pointer.lastY = y;
    if (finePointer && !reducedMotion && !cursorFrame) {
      cursorFrame = requestAnimationFrame(updateCursorPosition);
    }
  }

  let cursor;
  let cursorDot;
  let cursorRing;
  let cursorLabel;
  if (finePointer && !reducedMotion) {
    cursor = document.querySelector(".cursor");
    cursorDot = cursor.querySelector(".cursor__dot");
    cursorRing = cursor.querySelector(".cursor__ring");
    cursorLabel = cursor.querySelector(".cursor__label");
    document.documentElement.classList.add("has-custom-cursor");
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    const onPointerDown = () => cursor.classList.add("is-down");
    const onPointerUp = () => cursor.classList.remove("is-down");
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointerup", onPointerUp);
    document.querySelectorAll("a, button").forEach((element) => {
      const onEnter = () => cursor.classList.add("is-hovering");
      const onLeave = () => cursor.classList.remove("is-hovering");
      element.addEventListener("pointerenter", onEnter);
      element.addEventListener("pointerleave", onLeave);
      hoverListeners.push(() => {
        element.removeEventListener("pointerenter", onEnter);
        element.removeEventListener("pointerleave", onLeave);
      });
    });
    stickers.forEach((sticker) => {
      const onStickerEnter = () => {
        cursor.classList.add("is-hovering");
        cursorLabel.textContent = "MOVER";
      };
      const onStickerLeave = () => {
        cursor.classList.remove("is-hovering");
        cursorLabel.textContent = "VER";
      };
      sticker.element.addEventListener("pointerenter", onStickerEnter);
      sticker.element.addEventListener("pointerleave", onStickerLeave);
      hoverListeners.push(() => {
        sticker.element.removeEventListener("pointerenter", onStickerEnter);
        sticker.element.removeEventListener("pointerleave", onStickerLeave);
      });
    });
    const audioPlayer = document.querySelector(".sound-player");
    if (audioPlayer) {
      const onAudioPlayerEnter = () => cursor.classList.add("is-over-sound-player");
      const onAudioPlayerLeave = () => cursor.classList.remove("is-over-sound-player");
      audioPlayer.addEventListener("pointerenter", onAudioPlayerEnter);
      audioPlayer.addEventListener("pointerleave", onAudioPlayerLeave);
      hoverListeners.push(() => {
        audioPlayer.removeEventListener("pointerenter", onAudioPlayerEnter);
        audioPlayer.removeEventListener("pointerleave", onAudioPlayerLeave);
      });
    }
    hoverListeners.push(() => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerup", onPointerUp);
    });
  }

  function onDragStart(sticker, event) {
    if (reducedMotion) return;
    sticker.dragging = true;
    sticker.pointerX = event.clientX;
    sticker.pointerY = event.clientY;
    sticker.dragX = sticker.x;
    sticker.dragY = sticker.y;
    sticker.element.setPointerCapture(event.pointerId);
    sticker.element.classList.add("is-dragging");
  }

  function onDragMove(sticker, event) {
    if (!sticker.dragging) return;
    sticker.x = sticker.dragX + event.clientX - sticker.pointerX;
    sticker.y = sticker.dragY + event.clientY - sticker.pointerY;
    sticker.vx = 0;
    sticker.vy = 0;
    if (!finePointer) {
      sticker.element.style.transform = `translate3d(${sticker.x}px, ${sticker.y}px, 0)`;
    }
  }

  function releaseSticker(sticker) {
    sticker.dragging = false;
    sticker.element.classList.remove("is-dragging");
  }

  stickers.forEach((sticker) => {
    const element = sticker.element;
    initializeSticker(sticker);
    element.addEventListener("pointerdown", (event) => onDragStart(sticker, event));
    element.addEventListener("pointermove", (event) => onDragMove(sticker, event));
    element.addEventListener("pointerup", () => releaseSticker(sticker));
    element.addEventListener("pointercancel", () => releaseSticker(sticker));
    element.addEventListener("lostpointercapture", () => releaseSticker(sticker));
    element.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 20 : 8;
      const moves = {
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
      };
      if (event.key === "Escape" || event.key === "Enter") {
        initializeSticker(sticker);
        return;
      }
      if (!moves[event.key]) return;
      event.preventDefault();
      sticker.x += moves[event.key][0];
      sticker.y += moves[event.key][1];
    });
  });

  function animate(time) {
    animationFrame = 0;
    if (!isVisible || document.hidden || reducedMotion || !finePointer) return;
    const delta = Math.min(32, time - (lastTime || time));
    lastTime = time;
    const response = Math.min(1, delta / 16.67);

    stickers.forEach((sticker) => {
      if (sticker.dragging) {
        sticker.rotation = clamp(sticker.vx * 0.08, -12, 12);
        sticker.element.style.transform =
          `translate3d(${sticker.x}px, ${sticker.y}px, 0) rotate(${sticker.rotation}deg)`;
        return;
      }

      const bounds = sticker.element.getBoundingClientRect();
      const dx = bounds.left + bounds.width / 2 - pointer.x;
      const dy = bounds.top + bounds.height / 2 - pointer.y;
      const distance = Math.hypot(dx, dy);
      const influence = distance < 330 ? (1 - distance / 330) ** 2 : 0;
      const pushX = distance ? (dx / distance) * influence * 72 : 0;
      const pushY = distance ? (dy / distance) * influence * 72 : 0;
      const windX = clamp(pointer.vx * 0.12, -16, 16) * influence;
      const windY = clamp(pointer.vy * 0.08, -12, 12) * influence;
      const floatY = Math.sin(time * sticker.frequency + sticker.phase) * sticker.amplitude;
      const floatX =
        Math.cos(time * sticker.frequency * 0.71 + sticker.phase) * sticker.amplitude * 0.35;
      const targetX = floatX + pushX + windX;
      const targetY = floatY + pushY + windY;
      const spring = 0.035 * response;
      const damping = Math.pow(0.84, response);
      sticker.vx = (sticker.vx + (targetX - sticker.x) * spring) * damping;
      sticker.vy = (sticker.vy + (targetY - sticker.y) * spring) * damping;
      sticker.x += sticker.vx * response;
      sticker.y += sticker.vy * response;

      const targetRotation = clamp(
        sticker.vx * 0.32 + (pointer.x - bounds.left) * influence * 0.012,
        -13,
        13,
      );
      sticker.rotationVelocity =
        (sticker.rotationVelocity + (targetRotation - sticker.rotation) * spring) * damping;
      sticker.rotation += sticker.rotationVelocity * response;
      const depth = 1 + influence * 0.075;
      sticker.element.style.transform =
        `translate3d(${sticker.x}px, ${sticker.y}px, 0) rotate(${sticker.rotation}deg) scale(${depth})`;
    });

    pointer.vx *= 0.86;
    pointer.vy *= 0.86;
    animationFrame = requestAnimationFrame(animate);
  }

  function setVisible(visible) {
    isVisible = visible;
    if (visible && !reducedMotion && finePointer && !document.hidden && !animationFrame) {
      lastTime = 0;
      animationFrame = requestAnimationFrame(animate);
    } else if ((!visible || document.hidden) && animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }
  }

  const onResize = () => stickers.forEach(initializeSticker);
  const onVisibilityChange = () => setVisible(isVisible);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    setVisible(entry.isIntersecting);
  }, { threshold: 0 });
  visibilityObserver.observe(field);
  window.addEventListener("resize", onResize, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
  if (field.getBoundingClientRect().bottom > 0 && field.getBoundingClientRect().top < window.innerHeight) {
    setVisible(true);
  }

  return () => {
    setVisible(false);
    visibilityObserver.disconnect();
    window.removeEventListener("resize", onResize);
    document.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    hoverListeners.forEach((removeListener) => removeListener());
    if (cursorFrame) cancelAnimationFrame(cursorFrame);
  };
}
