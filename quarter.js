const quarter = document.querySelector("#quarter");
const period = document.querySelector("#cash-period");
const cashRows = [...document.querySelectorAll("#cash-data tr")];
const quarterNames = ["第一", "第二", "第三", "第四"];

function showQuarter() {
  const date = quarter.value;
  const records = cashRows.filter(row => row.dataset.date === date);
  const quarterIndex = Number(date.slice(5, 7)) / 3 - 1;
  period.textContent = date.slice(0, 4) + " 年" + quarterNames[quarterIndex] + "季度";
  const targets = {"CoreWeave": "#cw-value", "微软": "#ms-value"};
  for (const row of records) {
    const [operatingCash, capex] = [...row.querySelectorAll("[data-millions]")]
      .map(cell => Number(cell.dataset.millions));
    const gap = (operatingCash - capex) / 100;
    const sign = gap < 0 ? "−" : "+";
    document.querySelector(targets[row.dataset.company]).textContent = sign + Math.abs(gap).toFixed(2);
  }
}
quarter.addEventListener("change", showQuarter);
quarter.parentElement.hidden = false;
showQuarter();

function openLinkedTopic() {
  const section = document.getElementById(location.hash.slice(1));
  if (section instanceof HTMLDetailsElement) section.open = true;
}
window.addEventListener("hashchange", openLinkedTopic);
openLinkedTopic();
