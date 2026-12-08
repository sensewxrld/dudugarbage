import { initScrollEffects } from "./animations/scroll-effects.js?v=2";
import { initStickerPhysics } from "./animations/sticker-physics.js?v=3";
import { initHoverEffects } from "./animations/hover-effects.js";
import { initTextFlicker } from "./animations/text-flicker.js";
import { initAudioPlayer } from "./components/audio-player.js?v=4";
import { initNavigation } from "./components/navigation.js";
import { initPortfolio } from "./components/portfolio.js";

const cleanup = [
  initNavigation(),
  initTextFlicker(),
  initAudioPlayer(),
  initScrollEffects(),
  initStickerPhysics(),
  initHoverEffects(),
  initPortfolio(),
];

window.addEventListener("pagehide", () => cleanup.forEach((dispose) => dispose()), { once: true });
