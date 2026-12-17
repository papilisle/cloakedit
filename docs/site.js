// Shared by the homepage and the privacy policy. The inline script in each page's
// <head> defines themeKey, systemTheme, preference, readPreference and applyPalette.
const toggle = document.getElementById("theme");

function swapIcon(url, dark) {
  return dark ? url.replace(/cloakedit\.webp$/, "cloakedit-dark.webp") : url.replace(/-dark\.webp$/, ".webp");
}

function updateTheme() {
  const dark = applyPalette();
  toggle.setAttribute("aria-pressed", String(dark));
  const icon = document.querySelector('link[rel="icon"]');
  icon.href = swapIcon(icon.getAttribute("href"), dark);
  for (const img of document.querySelectorAll(".brand img")) img.src = swapIcon(img.getAttribute("src"), dark);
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
