export function initNavigation() {
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");

  function closeMenu() {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
    navigation.classList.remove("is-open");
  }

  function toggleMenu() {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
    navigation.classList.toggle("is-open", !isOpen);
  }

  menuToggle.addEventListener("click", toggleMenu);
  navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  return () => {
    menuToggle.removeEventListener("click", toggleMenu);
    navigation.querySelectorAll("a").forEach((link) => link.removeEventListener("click", closeMenu));
  };
}
