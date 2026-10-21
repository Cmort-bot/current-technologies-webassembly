// Gemeinsame Benchmark-Logik für Node.js (bench/run.js) und den Browser (index.html).
import * as wasm from "../build/release.js";
import * as wasmUnchecked from "../build/unchecked.js";
import * as js from "../js/benchmarks.js";

// Die drei Varianten, die gegeneinander gemessen werden
export const variants = [
  { id: "js", label: "JavaScript", module: js },
  { id: "wasm", label: "Wasm", module: wasm },
  { id: "wasmUnchecked", label: "Wasm ohne Bounds-Checks", module: wasmUnchecked },
];

function makeValues(length) {
  const values = new Float64Array(length);
  for (let i = 0; i < length; i++) {
    values[i] = (i % 1000) / 7;
  }
  return values;
}

// setup liefert die Argumente; sie werden einmal pro Fall erzeugt und nicht mitgemessen
export const cases = [
  { key: "fibonacci", name: "Fibonacci rekursiv (n = 35)", focus: "Funktionsaufrufe", setup: () => [35] },
  { key: "countPrimes", name: "Primzahlsieb bis 10 Mio.", focus: "Schleifen, Speicherzugriffe", setup: () => [10_000_000] },
  { key: "mandelbrot", name: "Mandelbrot 800 x 600", focus: "Gleitkomma-Rechnung", setup: () => [800, 600, 500] },
  { key: "matrixMultiply", name: "Matrixmultiplikation 300 x 300", focus: "Gleitkomma, Arrays", setup: () => [300] },
  { key: "collatzLongest", name: "Collatz bis 1 Mio.", focus: "64-Bit-Ganzzahlen", setup: () => [1_000_000] },
  { key: "sumArray", name: "Array-Summe, 5 Mio. Werte", focus: "Datenübergabe JS zu Wasm", setup: () => [makeValues(5_000_000)] },
];

function median(numbers) {
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function runCase(benchmark, { warmup = 3, runs = 10 } = {}) {
  const args = benchmark.setup();
  const fns = variants.map((v) => v.module[benchmark.key]);

  // Aufwärmen: V8 optimiert JavaScript und Wasm erst nach ein paar Aufrufen
  for (let i = 0; i < warmup; i++) {
    for (const fn of fns) fn(...args);
  }

  const times = variants.map(() => []);
  const results = variants.map(() => undefined);
  for (let i = 0; i < runs; i++) {
    // Startvariante reihum wechseln, damit Störungen alle Varianten gleich treffen
    for (let k = 0; k < fns.length; k++) {
      const v = (i + k) % fns.length;
      const start = performance.now();
      results[v] = fns[v](...args);
      times[v].push(performance.now() - start);
    }
  }

  const ms = Object.fromEntries(variants.map((v, idx) => [v.id, median(times[idx])]));
  return {
    key: benchmark.key,
    name: benchmark.name,
    focus: benchmark.focus,
    ms,
    sameResult: results.every((r) => r === results[0]),
    result: results[0],
  };
}

// Faktor relativ zu JavaScript: > 1 heißt, die Wasm-Variante ist schneller
export function formatFactor(jsMs, otherMs) {
  const factor = jsMs / otherMs;
  return factor >= 1 ? `${factor.toFixed(2)}x schneller` : `${(1 / factor).toFixed(2)}x langsamer`;
}
