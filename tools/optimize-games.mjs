#!/usr/bin/env node
/*
  optimize-games.mjs – felles Godot-motor for alle spillene på porteføljesiden.

  Hver vanlige Godot Web-eksport har sin egen kopi av motoren (~40 MB .wasm).
  Dette skriptet flytter motoren til en felles mappe, engine/<versjon>-<hash>/,
  og gjør hvert spill om slik at det bare har sin lille .pck-fil, HTML-filen og ikonene.
  Spill laget med samme Godot-versjon deler da én motor.

  Bruk (fra Portfolio-mappen):
    node tools/optimize-games.mjs            gjør endringene
    node tools/optimize-games.mjs --dry-run  viser bare hva som ville skjedd

  Skriptet kan trygt kjøres flere ganger. Spill som allerede er optimalisert, hoppes over.
  Det krever bare Node.js og ingen andre pakker.
*/
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const DRY = process.argv.includes("--dry-run");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GAMES_DIR = path.join(ROOT, "games");
const ENGINE_DIR = path.join(ROOT, "engine");

// Motorfilene en Godot-eksport lager, med <exe> som prefiks.
const ENGINE_SUFFIXES = [".js", ".wasm", ".audio.worklet.js", ".audio.position.worklet.js"];

const mb = (bytes) => (bytes / 1024 / 1024).toFixed(1) + " MB";
const sha256 = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const toUrl = (p) => p.split(path.sep).join("/");

function log(msg) { console.log(msg); }
function act(desc, fn) { log((DRY ? "  [dry-run] " : "  ") + desc); if (!DRY) fn(); }

function findGodotHtml(dir) {
  for (const name of fs.readdirSync(dir)) {
    if (!name.toLowerCase().endsWith(".html")) continue;
    const full = path.join(dir, name);
    const text = fs.readFileSync(full, "utf8");
    if (/const GODOT_CONFIG = \{/.test(text)) return { file: full, text };
  }
  return null;
}

function readConfig(text) {
  const m = text.match(/const GODOT_CONFIG = (\{.*?\});/);
  if (!m) throw new Error("Fant ikke GODOT_CONFIG i HTML-filen.");
  return { raw: m[0], config: JSON.parse(m[1]) };
}

function godotVersion(wasmFile) {
  // Versjonsteksten ligger i motoren, f.eks. "v4.7.stable.official".
  const buf = fs.readFileSync(wasmFile);
  const m = buf.toString("latin1").match(/v(\d+\.\d+(?:\.\d+)?)\.(stable|rc\d*|beta\d*|alpha\d*|dev\d*)/);
  return m ? `${m[1]}-${m[2]}` : "ukjent";
}

if (!fs.existsSync(GAMES_DIR)) {
  console.error("Fant ikke mappen games/. Kjør skriptet fra Portfolio-mappen.");
  process.exit(1);
}

let saved = 0;
const usage = new Map(); // engineId -> [spill]
const planned = new Set(); // motorer som lages i denne kjøringen (for --dry-run)

log(DRY ? "Tørrkjøring – ingenting endres.\n" : "Optimaliserer spill …\n");

for (const id of fs.readdirSync(GAMES_DIR).sort()) {
  const gameDir = path.join(GAMES_DIR, id);
  if (!fs.statSync(gameDir).isDirectory()) continue;

  const html = findGodotHtml(gameDir);
  if (!html) { log(`• ${id}: ingen Godot-HTML funnet – hoppet over.`); continue; }

  const { raw, config } = readConfig(html.text);
  const exe = config.executable;

  // Allerede optimalisert?
  if (exe.includes("/")) {
    const engineId = exe.split("/").slice(-2, -1)[0];
    const exists = fs.existsSync(path.join(gameDir, exe + ".wasm"));
    log(`• ${id}: allerede optimalisert (bruker ${engineId})${exists ? "" : " – ADVARSEL: motoren finnes ikke!"}`);
    if (!usage.has(engineId)) usage.set(engineId, []);
    usage.get(engineId).push(id);
    continue;
  }

  if (/GODOT_THREADS_ENABLED = true/.test(html.text)) {
    log(`• ${id}: ADVARSEL – eksportert med Thread Support PÅ. Slå det av i Godot og eksporter på nytt.`);
  }
  if (Array.isArray(config.gdextensionLibs) && config.gdextensionLibs.length) {
    log(`• ${id}: bruker GDExtensions – hoppet over (støttes ikke av dette skriptet).`);
    continue;
  }

  const wasm = path.join(gameDir, exe + ".wasm");
  const js = path.join(gameDir, exe + ".js");
  if (!fs.existsSync(wasm) || !fs.existsSync(js)) {
    log(`• ${id}: fant ikke ${exe}.wasm / ${exe}.js – hoppet over.`);
    continue;
  }

  // Motoren identifiseres av innholdet i både .wasm og .js.
  const hash = crypto.createHash("sha256").update(sha256(wasm)).update(sha256(js)).digest("hex").slice(0, 8);
  const engineId = `godot-${godotVersion(wasm)}-${hash}`;
  const engineDir = path.join(ENGINE_DIR, engineId);

  log(`• ${id}: Godot-motor ${engineId}`);
  if (fs.readFileSync(js, "latin1").includes("template_debug")) {
    log(`  ADVARSEL: ${id} er eksportert med «Export With Debug» PÅ. Den får da en egen debug-motor (~38 MB)`);
    log(`  i stedet for å dele med de andre spillene. Eksporter på nytt med debug AV og kjør skriptet igjen.`);
  }

  if (!fs.existsSync(engineDir) && !planned.has(engineId)) {
    planned.add(engineId);
    act(`ny felles motor: engine/${engineId}/`, () => fs.mkdirSync(engineDir, { recursive: true }));
    for (const suf of ENGINE_SUFFIXES) {
      const src = path.join(gameDir, exe + suf);
      if (fs.existsSync(src)) act(`kopierer ${exe + suf} → engine/${engineId}/godot${suf}`,
        () => fs.copyFileSync(src, path.join(engineDir, "godot" + suf)));
    }
  } else {
    log(`  bruker eksisterende motor engine/${engineId}/`);
  }

  // Oppdater HTML: last motoren fra den felles mappen.
  const rel = toUrl(path.relative(gameDir, engineDir)) + "/godot";
  const newConfig = { ...config, executable: rel, mainPack: config.mainPack || `${exe}.pck` };
  if (config.fileSizes && config.fileSizes[`${exe}.wasm`] !== undefined) {
    const sizes = { ...config.fileSizes };
    sizes[`${rel}.wasm`] = sizes[`${exe}.wasm`];
    delete sizes[`${exe}.wasm`];
    newConfig.fileSizes = sizes;
  }
  let text = html.text.replace(raw, `const GODOT_CONFIG = ${JSON.stringify(newConfig)};`);
  const scriptTag = new RegExp(`<script src="${exe.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.js"></script>`);
  if (!scriptTag.test(text)) throw new Error(`${id}: fant ikke <script src="${exe}.js"> i HTML-filen.`);
  text = text.replace(scriptTag, `<script src="${rel}.js"></script>`);
  act(`oppdaterer ${path.basename(html.file)} til å bruke den felles motoren`, () => fs.writeFileSync(html.file, text));

  // Slett spillets egen kopi av motoren.
  for (const suf of ENGINE_SUFFIXES) {
    const f = path.join(gameDir, exe + suf);
    if (fs.existsSync(f)) {
      const size = fs.statSync(f).size;
      act(`sletter ${exe + suf} (${mb(size)})`, () => fs.unlinkSync(f));
      saved += size;
    }
  }

  if (!usage.has(engineId)) usage.set(engineId, []);
  usage.get(engineId).push(id);
}

// Oppsummering
log("\nFelles motorer:");
const engines = fs.existsSync(ENGINE_DIR) ? fs.readdirSync(ENGINE_DIR) : [];
const all = new Set([...engines, ...usage.keys()]);
if (!all.size) log("  (ingen)");
for (const e of [...all].sort()) {
  const users = usage.get(e) || [];
  const wasm = path.join(ENGINE_DIR, e, "godot.wasm");
  const size = fs.existsSync(wasm) ? mb(fs.statSync(wasm).size) : "?";
  log(`  ${e} (${size}): ${users.length ? users.join(", ") : "BRUKES IKKE – kan slettes"}`);
}
log(`\n${DRY ? "Ville spart" : "Spart"}: ${mb(saved)}`);
if (!DRY && saved > 0) log("Test lokalt (npx http-server -p 8000 -c-1), og commit + push i GitHub Desktop.");
