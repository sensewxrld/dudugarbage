const trackTitle = "Swimming in Fountains";

export function initAudioPlayer() {
  const player = document.querySelector(".sound-player");
  const audio = player.querySelector(".sound-player__audio");
  const toggle = player.querySelector(".sound-player__toggle");
  const state = player.querySelector(".sound-player__state");

  function updatePlaybackState() {
    if (audio.paused && player.classList.contains("is-awaiting-gesture")) return;

    const isPlaying = !audio.paused && !audio.ended;
    player.classList.toggle("is-playing", isPlaying);
    toggle.setAttribute("aria-pressed", String(isPlaying));
    toggle.setAttribute(
      "aria-label",
      `${isPlaying ? "Pausar" : "Tocar"} música — ${trackTitle}`,
    );
    state.textContent = isPlaying ? "TOCANDO" : "PAUSADO";
  }

  function reportPlaybackError(error) {
    if (error && error.name === "NotAllowedError") {
      player.classList.add("is-awaiting-gesture");
      state.textContent = "TOQUE PARA OUVIR";
      toggle.setAttribute("aria-label", `Tocar música — ${trackTitle}`);
      return;
    }

    if (player.classList.contains("has-error")) return;
    player.classList.add("has-error");
    state.textContent = "ÁUDIO INDISPONÍVEL";
    toggle.setAttribute("aria-label", `Áudio indisponível — ${trackTitle}`);
    console.error("Não foi possível reproduzir a faixa de áudio.", error);
  }

  function togglePlayback() {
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
  audio.addEventListener("play", updatePlaybackState);
  audio.addEventListener("pause", updatePlaybackState);
  audio.addEventListener("ended", updatePlaybackState);
  audio.addEventListener("error", handleAudioError);
  audio.play().catch(reportPlaybackError);

  return () => {
    toggle.removeEventListener("click", togglePlayback);
    audio.removeEventListener("play", updatePlaybackState);
    audio.removeEventListener("pause", updatePlaybackState);
    audio.removeEventListener("ended", updatePlaybackState);
    audio.removeEventListener("error", handleAudioError);
    audio.pause();
  };
}
