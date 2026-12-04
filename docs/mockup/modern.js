// Modern notation view: the MEI from mei.js engraved by Verovio (LGPL, loaded from a CDN on first use).
const VRV = "https://cdn.jsdelivr.net/npm/verovio@6.3.0/dist/";
let toolkit = null, loading = null;

async function getToolkit() {
  if (toolkit) return toolkit;
  loading ??= (async () => {
    const [{ default: createVerovioModule }, { VerovioToolkit }] = await Promise.all([
      import(VRV + "verovio-module.mjs"), import(VRV + "verovio.mjs"),
    ]);
    toolkit = new VerovioToolkit(await createVerovioModule());
    return toolkit;
  })();
  return loading;
}

/** Engrave `mei` into `el`; returns the number of pages. Throws if Verovio cannot be loaded. */
export async function renderModern(el, mei) {
  const tk = await getToolkit();
  const width = Math.max(320, el.clientWidth || 800);
  const scale = width < 560 ? 30 : 38;
  tk.setOptions({
    pageWidth: Math.round((width * 100) / scale), adjustPageHeight: true, breaks: "auto", scale,
    header: "none", footer: "none", pageMarginLeft: 30, pageMarginRight: 30, pageMarginTop: 20, pageMarginBottom: 20,
    lyricSize: 4.2, spacingStaff: 10, spacingSystem: 14,
  });
  tk.loadData(mei);
  const pages = tk.getPageCount();
  el.innerHTML = Array.from({ length: pages }, (_, i) => tk.renderToSVG(i + 1)).join("");
  return pages;
}
