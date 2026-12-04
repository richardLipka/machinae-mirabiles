// Assembles the published site: the collection page (site/) and machines.json at the root, and every
// machine's page <machine>/app at /<machine>/, without tests and node tooling. No build step otherwise.
//   node tools/build-site.mjs [outDir=_site]
// Fails if a machine folder is not listed in machines.json or an entry has no folder.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const out = resolve(root, process.argv[2] ?? "_site");
const SKIP = new Set(["tests", "node_modules", "package.json", "package-lock.json"]);

const machines = JSON.parse(readFileSync(join(root, "machines.json"), "utf8"));
const folders = readdirSync(root).filter(d => !d.startsWith(".") && existsSync(join(root, d, "app", "index.html")));

const errors = [];
for (const d of folders) if (!machines.some(m => m.path === `${d}/`)) errors.push(`${d}/app is not listed in machines.json`);
for (const m of machines) {
  if (!/^[a-z0-9-]+\/$/.test(m.path)) errors.push(`${m.id}: path must be "<folder>/"`);
  else if (!folders.includes(m.path.slice(0, -1))) errors.push(`${m.id}: no folder ${m.path}app/index.html`);
  for (const f of ["id", "maker", "year", "source"]) if (!m[f]) errors.push(`${m.id}: missing ${f}`);
  for (const f of ["title", "summary", "kind"]) if (!m[f]?.cs || !m[f]?.en) errors.push(`${m.id}: ${f} needs cs and en`);
}
if (existsSync(join(root, "site")) && readdirSync(join(root, "site")).some(f => folders.includes(f)))
  errors.push("a file in site/ has the name of a machine folder");
if (errors.length) { console.error(errors.map(e => `error: ${e}`).join("\n")); process.exit(1); }

if (out === root) throw new Error("refusing to build into the repository root");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, "site"), out, { recursive: true });
cpSync(join(root, "machines.json"), join(out, "machines.json"));
for (const d of folders) {
  const src = join(root, d, "app");
  cpSync(src, join(out, d), { recursive: true, filter: p => !SKIP.has(p.slice(src.length + 1).split(/[\\/]/)[0]) });
}
const count = dir => readdirSync(dir).reduce((n, f) => n + (statSync(join(dir, f)).isDirectory() ? count(join(dir, f)) : 1), 0);
console.log(`site: ${out} — ${folders.length} machines (${folders.join(", ")}), ${count(out)} files`);
