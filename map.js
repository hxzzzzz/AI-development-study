const mapRegion = document.querySelector("#map-region");
const mapSite = document.querySelector("#map-site");
const mapStage = document.querySelector("#map-stage");
const markerLayer = document.querySelector("#markers");
const dossier = document.querySelector("#dossier");
const leaders = document.querySelector("#leaders");
const profiles = [...mapSite.options];
const sections = ["投资与资金", "用水", "用电"];
let selected = "abilene";
let activeSection = 0;

function regionSites() {
  return profiles.filter(site => !mapRegion.value || site.dataset.region === mapRegion.value);
}

function evidenceTab(index) {
  activeSection = index;
  dossier.querySelectorAll(".evidence-group").forEach((group, i) => {
    group.hidden = i !== index;
  });
  dossier.querySelectorAll(".evidence-nav button").forEach((button, i) => {
    button.setAttribute("aria-pressed", String(i === index));
  });
}

function renderEvidence() {
  const template = document.getElementById("dossier-" + selected);
  dossier.replaceChildren(template.content.cloneNode(true));
  const nav = document.createElement("div");
  nav.className = "evidence-nav";
  nav.setAttribute("role", "group");
  nav.setAttribute("aria-label", "园区证据类别");
  sections.forEach((label, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => evidenceTab(i));
    nav.append(button);
  });
  dossier.querySelector("header").after(nav);
  const back = document.createElement("button");
  back.type = "button";
  back.className = "back-map";
  back.textContent = "返回选点";
  back.addEventListener("click", () => {mapSite.focus(); mapSite.scrollIntoView({block:"center"});});
  dossier.append(back);
  evidenceTab(activeSection);
}

function selectSite(id, updateLink, scrollToEvidence = false) {
  selected = id;
  mapSite.value = id;
  if (updateLink && location.hash !== "#site-" + id) location.hash = "site-" + id;
  renderEvidence();
  markerLayer.querySelectorAll("button").forEach(pin => {
    pin.setAttribute("aria-pressed", String(pin.dataset.site === id));
  });
  if (scrollToEvidence && window.matchMedia("(max-width:820px)").matches) {
    dossier.focus({preventScroll:true});
    dossier.scrollIntoView({block:"start"});
  }
}

// Place nearby city markers without overlapping their click targets.
// The leader line ties each displaced marker to its regional map position.
function markerPosition(origin, used, width, height) {
  for (let radius = 0; radius <= 180; radius += 13) {
    const steps = Math.max(1, Math.ceil(radius * Math.PI / 9));
    for (let i = 0; i < steps; i++) {
      const angle = i / steps * 2 * Math.PI;
      const x = Math.min(width - 13, Math.max(13, origin.x + radius * Math.cos(angle)));
      const y = Math.min(height - 13, Math.max(13, origin.y + radius * Math.sin(angle)));
      if (used.every(p => Math.hypot(x - p.x, y - p.y) >= 25)) return {x, y};
    }
  }
  return origin;
}

function drawMap() {
  const width = mapStage.clientWidth;
  const height = mapStage.clientHeight;
  if (!width || !height) return;
  const [west, south, east, north] = mapRegion.selectedOptions[0].dataset.bounds.split(",").map(Number);
  const scale = Math.min((width - 32) / (east - west), (height - 36) / (north - south));
  const tx = width / 2 - scale * (east + west) / 2;
  const ty = height / 2 + scale * (north + south) / 2;
  document.querySelector("#geo").setAttribute("transform", "translate(" + tx + " " + ty + ") scale(" + scale + ")");
  const used = [];
  const sites = regionSites();
  markerLayer.replaceChildren();
  leaders.replaceChildren();
  sites.forEach(site => {
    const origin = {x:tx + scale * Number(site.dataset.x), y:ty - scale * Number(site.dataset.y)};
    const point = markerPosition(origin, used, width, height);
    used.push(point);
    if (Math.hypot(origin.x - point.x, origin.y - point.y) > 2) {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      Object.entries({x1:origin.x,y1:origin.y,x2:point.x,y2:point.y}).forEach(([k,v]) => line.setAttribute(k,v));
      leaders.append(line);
    }
    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = "pin " + site.dataset.stage;
    pin.dataset.site = site.value;
    pin.setAttribute("aria-label", site.textContent);
    pin.setAttribute("aria-pressed", String(selected === site.value));
    pin.style.left = point.x + "px";
    pin.style.top = point.y + "px";
    const hint = document.createElement("span");
    hint.className = "pin-hint";
    hint.textContent = site.textContent;
    pin.append(hint);
    pin.addEventListener("click", () => selectSite(site.value, true, true));
    markerLayer.append(pin);
  });
  document.querySelector("#map-count").textContent = sites.length + " 条园区档案";
}

function syncOptions() {
  for (const site of profiles) site.disabled = site.hidden = Boolean(mapRegion.value && site.dataset.region !== mapRegion.value);
}
function fromHash() {
  const site = profiles.find(option => location.hash === "#site-" + option.value);
  const target = site || profiles.find(option => option.value === "abilene");
  if (selected === target.value && dossier.hasChildNodes()) return;
  if (mapRegion.value && mapRegion.value !== target.dataset.region) mapRegion.value = "";
  syncOptions();
  if (selected !== target.value || !dossier.hasChildNodes()) selectSite(target.value, false);
  drawMap();
}

mapRegion.addEventListener("change", () => {
  syncOptions();
  const available = regionSites();
  if (!available.some(site => site.value === selected)) selectSite(available[0].value, true);
  drawMap();
});
mapSite.addEventListener("change", () => selectSite(mapSite.value, true, true));
window.addEventListener("hashchange", fromHash);
new ResizeObserver(drawMap).observe(mapStage);
fromHash();
