// Führt alle Benchmarks in Node.js aus und speichert das Ergebnis in results/node.json.
// Aufruf: npm run bench (optional: npm run bench -- 20 für 20 Messungen pro Fall)
import { mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import { cases, formatFactor, runCase } from "./suite.js";

const runs = Number(process.argv[2]) || 10;
const environment = {
  node: process.version,
  v8: process.versions.v8,
  cpu: os.cpus()[0]?.model ?? "unbekannt",
  platform: `${os.platform()} ${os.arch()}`,
  date: new Date().toISOString(),
  runs,
};

console.log(`Node ${environment.node} (V8 ${environment.v8}), ${environment.cpu}, ${runs} Messungen pro Fall, Median\n`);

const results = [];
for (const benchmark of cases) {
  const r = runCase(benchmark, { runs });
  results.push(r);
  console.log(
    `${r.name.padEnd(32)} JS ${r.ms.js.toFixed(1).padStart(8)} ms` +
      `   Wasm ${r.ms.wasm.toFixed(1).padStart(8)} ms` +
      `   ohne Checks ${r.ms.wasmUnchecked.toFixed(1).padStart(8)} ms` +
      (r.sameResult ? "" : "   ACHTUNG: unterschiedliche Ergebnisse!")
  );
}

console.log("\n| Benchmark | Schwerpunkt | JavaScript | Wasm | Wasm ohne Bounds-Checks |");
console.log("|---|---|---:|---:|---:|");
for (const r of results) {
  const wasm = `${r.ms.wasm.toFixed(1)} ms (${formatFactor(r.ms.js, r.ms.wasm)})`;
  const unchecked = `${r.ms.wasmUnchecked.toFixed(1)} ms (${formatFactor(r.ms.js, r.ms.wasmUnchecked)})`;
  console.log(`| ${r.name} | ${r.focus} | ${r.ms.js.toFixed(1)} ms | ${wasm} | ${unchecked} |`);
}

mkdirSync(new URL("../results/", import.meta.url), { recursive: true });
writeFileSync(new URL("../results/node.json", import.meta.url), JSON.stringify({ environment, results }, null, 2) + "\n");
console.log("\nGespeichert in results/node.json");
