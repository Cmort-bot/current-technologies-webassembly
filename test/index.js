import assert from "node:assert/strict";
import { describe, it } from "node:test";
import * as wasm from "../build/debug.js";
import * as wasmUnchecked from "../build/unchecked.js";
import * as js from "../js/benchmarks.js";
import * as variants from "../js/collatz-variants.js";

describe("kleines Beispiel", () => {
  it("add", () => {
    assert.equal(wasm.add(1, 2), 3);
    assert.equal(wasm.add(-5, 12), 7);
  });
});

describe("bekannte Ergebnisse", () => {
  it("fibonacci(20) = 6765", () => {
    assert.equal(wasm.fibonacci(20), 6765);
    assert.equal(js.fibonacci(20), 6765);
  });

  it("25 Primzahlen bis 100", () => {
    assert.equal(wasm.countPrimes(100), 25);
    assert.equal(js.countPrimes(100), 25);
  });

  it("längste Collatz-Folge unter 10 startet bei 9", () => {
    assert.equal(wasm.collatzLongest(10), 9);
    assert.equal(js.collatzLongest(10), 9);
  });
});

describe("Wasm und JavaScript liefern dasselbe Ergebnis", () => {
  const cases = [
    ["countPrimes", [100_000]],
    ["mandelbrot", [80, 60, 200]],
    ["matrixMultiply", [40]],
    // Ab Startwert 113383 übersteigen die Zwischenwerte 2^31, ab 159487 auch 2^32.
    // Bei 700_000 liefert eine Version mit 32-Bit-Zahlen ein falsches Ergebnis (511935).
    ["collatzLongest", [700_000]],
    ["sumArray", [Float64Array.from({ length: 1000 }, (_, i) => i / 7)]],
  ];
  for (const [name, args] of cases) {
    it(name, () => {
      const expected = js[name](...args);
      assert.equal(wasm[name](...args), expected);
      assert.equal(wasmUnchecked[name](...args), expected);
    });
  }
});

describe("Zusatzversuche", () => {
  it("Collatz-Varianten liefern dasselbe Ergebnis", () => {
    const expected = js.collatzLongest(700_000);
    assert.equal(variants.collatzLongestFloor(700_000), expected);
    assert.equal(variants.collatzLongestBigInt(700_000), expected);
  });

  it("arrayLength gibt die Länge des übergebenen Arrays zurück", () => {
    assert.equal(wasm.arrayLength(new Float64Array(1234)), 1234);
  });
});
