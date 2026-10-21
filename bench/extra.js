// Zusatzversuche zu zwei Ergebnissen des Hauptbenchmarks.
// Aufruf: npm run bench:extra
import * as wasm from "../build/release.js";
import * as wasmUnchecked from "../build/unchecked.js";
import * as js from "../js/benchmarks.js";
import * as variants from "../js/collatz-variants.js";
import { median } from "./suite.js";

// Misst mehrere Funktionen abwechselnd mit denselben Argumenten (Median nach Aufwärmen)
function compare(entries, args, { warmup = 3, runs = 10 } = {}) {
  for (let i = 0; i < warmup; i++) {
    for (const e of entries) e.fn(...args);
  }
  const times = entries.map(() => []);
  const results = entries.map(() => undefined);
  for (let i = 0; i < runs; i++) {
    for (let k = 0; k < entries.length; k++) {
      const idx = (i + k) % entries.length;
      const start = performance.now();
      results[idx] = entries[idx].fn(...args);
      times[idx].push(performance.now() - start);
    }
  }
  for (let k = 0; k < entries.length; k++) {
    const ms = median(times[k]).toFixed(1).padStart(8);
    console.log(`  ${entries[k].label.padEnd(50)} ${ms} ms   Ergebnis ${results[k]}`);
  }
}

console.log(`Node ${process.version}\n`);

console.log("1) Collatz bis 1 Mio.: Wie stark hängt JavaScript von der Formulierung ab?");
compare(
  [
    { label: "JavaScript, Doubles mit % (Hauptbenchmark)", fn: js.collatzLongest },
    { label: "JavaScript, Doubles mit Math.floor", fn: variants.collatzLongestFloor },
    { label: "JavaScript, BigInt", fn: variants.collatzLongestBigInt },
    { label: "Wasm, u64", fn: wasm.collatzLongest },
  ],
  [1_000_000],
  { warmup: 2, runs: 7 }
);

console.log("\n2) Array-Summe, 5 Mio. Werte: Übergabe oder Schleife?");
const values = new Float64Array(5_000_000);
for (let i = 0; i < values.length; i++) values[i] = (i % 1000) / 7;
compare(
  [
    { label: "Wasm arrayLength (nur Übergabe, keine Schleife)", fn: wasm.arrayLength },
    { label: "JavaScript sumArray", fn: js.sumArray },
    { label: "Wasm sumArray (Übergabe + Schleife)", fn: wasm.sumArray },
    { label: "Wasm unchecked sumArray (Übergabe + Schleife)", fn: wasmUnchecked.sumArray },
  ],
  [values]
);
