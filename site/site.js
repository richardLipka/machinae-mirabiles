// The collection page: one card per machine, from machines.json (copied next to this page on publishing).
let lang = "cs", list = [];
const q = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const roman = n => [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]
  .reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, "");

function render() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-cs]").forEach(e => { e.textContent = e.dataset[lang]; });
  document.querySelectorAll("[data-lang]").forEach(b => b.classList.toggle("on", b.dataset.lang === lang));
  document.getElementById("machines").innerHTML = [...list].sort((a, b) => a.year - b.year).map(m => `
    <li class="card">
      <a href="${q(m.path)}">
        <div class="year" title="${m.year}">${roman(m.year)}</div>
        <h2>${q(m.title[lang])}</h2>
        <p class="who">${q(m.maker)} · ${q(m.place)} · ${m.year} · <i>${q(m.kind[lang])}</i></p>
        <p class="sum">${q(m.summary[lang])}</p>
        <p class="src">${q(m.source)}</p>
        <span class="go">${lang === "cs" ? "Otevřít stroj" : "Open the machine"} →</span>
      </a>
    </li>`).join("");
}

document.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => { lang = b.dataset.lang; render(); });
if (navigator.language && !navigator.language.startsWith("cs")) lang = "en";
fetch("machines.json").then(r => r.json()).then(j => { list = j; render(); }).catch(() => render());
render();
