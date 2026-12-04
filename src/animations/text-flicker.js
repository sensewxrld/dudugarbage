function randomFor(headingIndex, letterIndex, salt) {
  const value = Math.sin(headingIndex * 127.1 + letterIndex * 311.7 + salt * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

export function initTextFlicker() {
  const headings = [...document.querySelectorAll("[data-flicker]")];

  headings.forEach((heading, headingIndex) => {
    const textNodes = [];
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    let letterIndex = 0;
    textNodes.forEach((textNode) => {
      const fragment = document.createDocumentFragment();

      Array.from(textNode.textContent).forEach((character) => {
        if (/\s/.test(character)) {
          fragment.append(document.createTextNode(character));
          return;
        }

        const letter = document.createElement("span");
        const duration = 10 + randomFor(headingIndex + 1, letterIndex + 1, 1) * 6;
        const delay = -randomFor(headingIndex + 1, letterIndex + 1, 2) * duration;
        letter.className = "flicker-letter";
        letter.textContent = character;
        letter.setAttribute("aria-hidden", "true");
        letter.style.setProperty("--flicker-duration", `${duration.toFixed(2)}s`);
        letter.style.setProperty("--flicker-delay", `${delay.toFixed(2)}s`);
        fragment.append(letter);
        letterIndex += 1;
      });

      textNode.replaceWith(fragment);
    });
  });

  return () => {
    headings.forEach((heading) => {
      heading.querySelectorAll(".flicker-letter").forEach((letter) => {
        letter.replaceWith(document.createTextNode(letter.textContent));
      });
    });
  };
}
