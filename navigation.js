const siteMenu = document.querySelector(".site-menu");
const menuToggle = siteMenu.querySelector("summary");
const tabSwitches = [...document.querySelectorAll("[data-separate-tab]")];
const destinationLinks = [...document.querySelectorAll("a.dest")];
const preferenceKey = "ai-sustainability-directory-new-tab";

function applyPreference(separate) {
  for (const input of tabSwitches) input.checked = separate;
  for (const link of destinationLinks) {
    if (separate) {
      link.target = "_blank";
      link.rel = "noopener";
    } else {
      link.removeAttribute("target");
      link.removeAttribute("rel");
    }
  }
}

function readPreference() {
  try {
    return localStorage.getItem(preferenceKey) === "yes";
  } catch {
    return false;
  }
}
applyPreference(readPreference());
for (const input of tabSwitches) {
  input.parentElement.hidden = false;
  input.addEventListener("change", () => {
    applyPreference(input.checked);
    try {
      localStorage.setItem(preferenceKey, input.checked ? "yes" : "no");
    } catch {
      // File previews may support the current-page preference only.
    }
  });
}
window.addEventListener("storage", event => {
  if (event.key === preferenceKey) applyPreference(readPreference());
});
document.addEventListener("click", event => {
  if (!siteMenu.contains(event.target)) siteMenu.open = false;
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && siteMenu.open) {
    siteMenu.open = false;
    menuToggle.focus();
  }
});
siteMenu.addEventListener("focusout", event => {
  if (event.relatedTarget && !siteMenu.contains(event.relatedTarget)) siteMenu.open = false;
});
for (const link of [...destinationLinks, siteMenu.querySelector(".menu-title a")]) {
  link.addEventListener("click", () => {
    if (link.target === "_blank") return;
    const url = new URL(link.href);
    if (siteMenu.contains(link)) {
      siteMenu.open = false;
      menuToggle.focus({preventScroll:true});
    }
    if (url.pathname === location.pathname && url.hash) {
      const target = document.getElementById(url.hash.slice(1));
      if (target instanceof HTMLDetailsElement) target.open = true;
    }
  });
}
window.addEventListener("pagehide", () => {siteMenu.open = false;});
