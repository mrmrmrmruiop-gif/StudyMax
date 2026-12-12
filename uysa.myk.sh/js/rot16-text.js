(function () {
  function rotate(value, shift) {
    return String(value).replace(/[a-z]/gi, character => {
      const base = character <= "Z" ? 65 : 97;
      return String.fromCharCode(base + (character.charCodeAt(0) - base + shift) % 26);
    });
  }
  const helper = window.XyloraRot16 = {
    fontFailed: false,
    encode: value => rotate(value, 16),
    decode: value => rotate(value, 10),
    label(element, text) {
      element.setAttribute("aria-label", text);
      element.classList.toggle("rot16-label", !this.fontFailed);
      element.textContent = this.fontFailed ? text : this.encode(text);
    }
  };
  function restore() {
    helper.fontFailed = true;
    document.querySelectorAll(".rot16-label").forEach(element => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) walker.currentNode.data = helper.decode(walker.currentNode.data);
      element.classList.remove("rot16-label");
    });
    document.querySelectorAll(".rot16-placeholder").forEach(element => {
      element.placeholder = helper.decode(element.placeholder);
      element.classList.remove("rot16-placeholder");
    });
  }
  document.fonts.load("16px XyloraRot16", "Q").then(fonts => {
    if (!fonts.length) throw new Error("ROT16 font unavailable");
  }).catch(error => {
    console.error("Font loading failed; restoring readable labels.", error);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", restore, { once: true });
    else restore();
  });
  try {
    if (localStorage.getItem("gx") === null) {
      const old = localStorage.getItem(String.fromCharCode(117, 118));
      if (old !== null) localStorage.setItem("gx", old);
    }
  } catch (error) {
    console.warn("Browser preference migration unavailable.", error);
  }
})();
