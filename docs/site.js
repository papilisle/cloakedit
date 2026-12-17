// Shared by the homepage and the privacy policy. The inline script in each page's
// <head> defines themeKey, systemTheme, preference, readPreference and applyPalette.
const toggle = document.getElementById("theme");
const dialog = document.querySelector("dialog");
const large = document.getElementById("large");
const gallery = Array.from(
  document.querySelectorAll('.gallery .preview[lang="' + document.documentElement.lang + '"]'),
);
// Dark screenshots live in assets/screens/dark/ when <body data-dark-screens> is set.
const darkScreens = "darkScreens" in document.body.dataset;
let active = 0;

function displayScreen(index) {
  active = (index + gallery.length) % gallery.length;
  const link = gallery[active];
  large.src = link.href;
  large.alt = link.querySelector("img").alt;
  document.getElementById("image-title").textContent = active + 1 + " / " + gallery.length;
}

if (dialog && dialog.showModal) {
  document.querySelectorAll(".preview").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const index = gallery.findIndex((item) => item.href === link.href);
      displayScreen(Math.max(index, 0));
      dialog.showModal();
    });
  });
  document.getElementById("previous").addEventListener("click", () => displayScreen(active - 1));
  document.getElementById("next").addEventListener("click", () => displayScreen(active + 1));
  document.getElementById("close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") displayScreen(active - 1);
    if (event.key === "ArrowRight") displayScreen(active + 1);
  });
}

const previews = Array.from(document.querySelectorAll(".preview"), (link) => ({
  link,
  light: link.getAttribute("href"),
}));

function swapIcon(url, dark) {
  return dark ? url.replace(/cloakedit\.webp$/, "cloakedit-dark.webp") : url.replace(/-dark\.webp$/, ".webp");
}

function updateTheme() {
  const dark = applyPalette();
  toggle.setAttribute("aria-pressed", String(dark));
  const icon = document.querySelector('link[rel="icon"]');
  icon.href = swapIcon(icon.getAttribute("href"), dark);
  for (const img of document.querySelectorAll(".brand img")) img.src = swapIcon(img.getAttribute("src"), dark);

  // Keep the full-size link and thumbnail in sync, including the hero links.
  if (!darkScreens) return;
  for (const { link, light } of previews) {
    const url = dark ? light.replace("screens/", "screens/dark/") : light;
    if (link.getAttribute("href") !== url) {
      link.href = url;
      link.querySelector("img").src = url;
    }
  }
  if (dialog && dialog.open) displayScreen(active);
}

updateTheme();
toggle.hidden = false;
toggle.addEventListener("click", () => {
  preference = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  updateTheme();
  try {
    localStorage.setItem(themeKey, preference);
  } catch {
    // Browsers that block storage still support switching for this visit.
  }
});

systemTheme.addEventListener("change", updateTheme);
window.addEventListener("storage", (event) => {
  if (event.key === themeKey || event.key === null) {
    readPreference();
    updateTheme();
  }
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    readPreference();
    updateTheme();
  }
});
