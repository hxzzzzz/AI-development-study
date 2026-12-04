const keyword = document.querySelector("#site-search");
const region = document.querySelector("#region");
const stage = document.querySelector("#stage");
const records = [...document.querySelectorAll(".site-entry")];
const statusLine = document.querySelector("#results");
const epochSearch = document.querySelector("#epoch-search");
const epochRows = [...document.querySelectorAll("#epoch-table tbody tr")];

function filterProjects() {
  const term = keyword.value.trim().toLowerCase();
  let count = 0;
  for (const record of records) {
    const match = (!region.value || region.value === record.dataset.region)
      && (!stage.value || stage.value === record.dataset.stage)
      && record.textContent.toLowerCase().includes(term);
    record.hidden = !match;
    if (match) count++;
  }
  statusLine.textContent = count ? "显示 " + count + " 条" : "未找到项目，可清除筛选。";
}
function resetProjects() {
  keyword.value = "";
  region.value = "";
  stage.value = "";
  filterProjects();
}
function followAnchor() {
  if (location.hash === "#cn") {
    resetProjects();
    region.value = "cn";
    filterProjects();
  }
  const record = document.getElementById(location.hash.slice(1));
  if (record instanceof HTMLDetailsElement) {
    resetProjects();
    record.open = true;
    record.scrollIntoView();
  }
}
function filterEpoch() {
  const term = epochSearch.value.trim().toLowerCase();
  let count = 0;
  for (const row of epochRows) {
    row.hidden = !row.textContent.toLowerCase().includes(term);
    if (!row.hidden) count++;
  }
  document.querySelector("#epoch-count").textContent = count ? "显示 " + count + " 个场址" : "未找到场址，可修改关键词。";
}
keyword.addEventListener("input", filterProjects);
region.addEventListener("change", filterProjects);
stage.addEventListener("change", filterProjects);
document.querySelector("#reset").addEventListener("click", resetProjects);
epochSearch.addEventListener("input", filterEpoch);
window.addEventListener("hashchange", followAnchor);
for (const control of document.querySelectorAll(".filters")) control.hidden = false;
filterProjects();
filterEpoch();
followAnchor();
