export function initPortfolio() {
  const filterButtons = [...document.querySelectorAll(".filter-button")];
  const workItems = [...document.querySelectorAll(".work-item")];
  const tattooGallery = document.querySelector(".tattoo-gallery");
  const emptyMessage = document.querySelector(".filter-empty");
  const dialog = document.querySelector(".art-dialog");
  const dialogMedia = dialog.querySelector(".art-dialog__media");
  const dialogImage = dialogMedia.querySelector(":scope > img");
  const magnifier = dialog.querySelector(".art-dialog__lens");
  const magnifierImage = dialog.querySelector(".art-dialog__lens-image");
  const dialogTitle = dialog.querySelector(".art-dialog__title");
  const dialogKind = dialog.querySelector(".art-dialog__kind");
  const closeButton = dialog.querySelector(".art-dialog__close");
  const cursor = document.querySelector(".cursor");
  const cursorParent = cursor.parentNode;
  const cursorNextSibling = cursor.nextSibling;

  function updateMagnifier(event) {
    if (event.pointerType === "touch") return;

    const imageBounds = dialogImage.getBoundingClientRect();
    const mediaBounds = dialogMedia.getBoundingClientRect();
    if (
      event.clientX < imageBounds.left ||
      event.clientX > imageBounds.right ||
      event.clientY < imageBounds.top ||
      event.clientY > imageBounds.bottom
    ) {
      magnifier.classList.remove("is-open");
      return;
    }

    const zoom = 2.5;
    const lensSize = magnifier.offsetWidth;
    const pointerX = event.clientX - imageBounds.left;
    const pointerY = event.clientY - imageBounds.top;
    const mediaX = event.clientX - mediaBounds.left;
    const mediaY = event.clientY - mediaBounds.top;
    const preferredLeft = mediaX + 24;
    const preferredTop = mediaY + 24;
    const left = Math.max(0, Math.min(
      preferredLeft + lensSize <= mediaBounds.width ? preferredLeft : mediaX - lensSize - 24,
      mediaBounds.width - lensSize,
    ));
    const top = Math.max(0, Math.min(
      preferredTop + lensSize <= mediaBounds.height ? preferredTop : mediaY - lensSize - 24,
      mediaBounds.height - lensSize,
    ));

    magnifier.style.left = `${left}px`;
    magnifier.style.top = `${top}px`;
    magnifierImage.style.width = `${imageBounds.width * zoom}px`;
    magnifierImage.style.height = `${imageBounds.height * zoom}px`;
    magnifierImage.style.left = `${lensSize / 2 - pointerX * zoom}px`;
    magnifierImage.style.top = `${lensSize / 2 - pointerY * zoom}px`;
    magnifier.classList.add("is-open");
  }

  function hideMagnifier() {
    magnifier.classList.remove("is-open");
  }

  function filterWorks(event) {
    const selectedButton = event.currentTarget;
    const filter = selectedButton.dataset.filter;
    let visibleCount = 0;
    let visibleTattooCount = 0;

    filterButtons.forEach((button) => {
      const isActive = button === selectedButton;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    workItems.forEach((item) => {
      const visible = filter === "all" || item.dataset.categories.split(" ").includes(filter);
      item.hidden = !visible;
      if (visible) {
        visibleCount += 1;
        if (item.classList.contains("tattoo-item")) visibleTattooCount += 1;
      }
    });

    tattooGallery.hidden = visibleTattooCount === 0;
    emptyMessage.hidden = visibleCount > 0;
    window.dispatchEvent(new Event("scroll"));
  }

  function openArtwork(event) {
    const item = event.currentTarget;
    const image = item.querySelector(".work-item__image img");
    const source = image.currentSrc || image.src;
    dialogImage.src = source;
    dialogImage.alt = image.alt;
    magnifierImage.src = source;
    dialogTitle.textContent = item.dataset.title;
    dialogKind.textContent = item.dataset.kind;
    hideMagnifier();
    dialog.showModal();
    document.body.classList.add("dialog-open");
    if (document.documentElement.classList.contains("has-custom-cursor")) {
      dialog.append(cursor);
    }
  }

  function closeDialog() {
    if (dialog.open) dialog.close();
    document.body.classList.remove("dialog-open");
  }

  function closeOnBackdrop(event) {
    if (event.target === dialog) closeDialog();
  }

  function unlockPage() {
    document.body.classList.remove("dialog-open");
    hideMagnifier();
    if (cursor.parentNode === dialog) {
      cursorParent.insertBefore(cursor, cursorNextSibling);
    }
  }

  filterButtons.forEach((button) => button.addEventListener("click", filterWorks));
  workItems.forEach((item) => item.addEventListener("click", openArtwork));
  closeButton.addEventListener("click", closeDialog);
  dialogMedia.addEventListener("pointermove", updateMagnifier);
  dialogMedia.addEventListener("pointerleave", hideMagnifier);
  dialog.addEventListener("click", closeOnBackdrop);
  dialog.addEventListener("close", unlockPage);

  return () => {
    filterButtons.forEach((button) => button.removeEventListener("click", filterWorks));
    workItems.forEach((item) => item.removeEventListener("click", openArtwork));
    closeButton.removeEventListener("click", closeDialog);
    dialogMedia.removeEventListener("pointermove", updateMagnifier);
    dialogMedia.removeEventListener("pointerleave", hideMagnifier);
    dialog.removeEventListener("click", closeOnBackdrop);
    dialog.removeEventListener("close", unlockPage);
  };
}
