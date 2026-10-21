// Weitere JavaScript-Varianten von collatzLongest für den Zusatzversuch (bench/extra.js).
// Algorithmus wie in js/benchmarks.js, nur die Rechnung mit großen Zahlen ist anders gelöst.

// Doubles wie im Hauptbenchmark, aber Gerade-Test mit Math.floor statt mit %
export function collatzLongestFloor(limit) {
  let bestStart = 1;
  let bestLength = 1;
  for (let start = 1; start < limit; start++) {
    let n = start;
    let length = 1;
    while (n !== 1) {
      const half = Math.floor(n / 2);
      n = n === 2 * half ? half : 3 * n + 1;
      length++;
    }
    if (length > bestLength) {
      bestLength = length;
      bestStart = start;
    }
  }
  return bestStart;
}

// BigInt: echte Ganzzahlen beliebiger Größe, dafür Bitoperationen wie in der Wasm-Version
export function collatzLongestBigInt(limit) {
  let bestStart = 1;
  let bestLength = 1;
  for (let start = 1; start < limit; start++) {
    let n = BigInt(start);
    let length = 1;
    while (n !== 1n) {
      n = (n & 1n) === 0n ? n >> 1n : 3n * n + 1n;
      length++;
    }
    if (length > bestLength) {
      bestLength = length;
      bestStart = start;
    }
  }
  return bestStart;
}
