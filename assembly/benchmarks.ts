// Rechenintensive Funktionen in AssemblyScript.
// Jede Funktion gibt es mit identischem Algorithmus auch in js/benchmarks.js.

// Rekursive Fibonacci-Zahl: sehr viele Funktionsaufrufe, kaum Speicher
export function fibonacci(n: i32): i32 {
  return n < 2 ? n : fibonacci(n - 1) + fibonacci(n - 2);
}

// Sieb des Eratosthenes: zählt alle Primzahlen bis einschließlich limit
export function countPrimes(limit: i32): i32 {
  const composite = new StaticArray<u8>(limit + 1);
  let count = 0;
  for (let i = 2; i <= limit; i++) {
    if (composite[i] == 0) {
      count++;
      if (i <= limit / i) {
        for (let j = i * i; j <= limit; j += i) {
          composite[j] = 1;
        }
      }
    }
  }
  return count;
}

// Mandelbrot-Menge: summiert die Iterationen über alle Pixel (Gleitkomma-Rechnung)
export function mandelbrot(width: i32, height: i32, maxIter: i32): i32 {
  let total = 0;
  for (let py = 0; py < height; py++) {
    const y0 = (<f64>py / <f64>height) * 2.0 - 1.0;
    for (let px = 0; px < width; px++) {
      const x0 = (<f64>px / <f64>width) * 3.5 - 2.5;
      let x = 0.0;
      let y = 0.0;
      let iter = 0;
      while (x * x + y * y <= 4.0 && iter < maxIter) {
        const xTemp = x * x - y * y + x0;
        y = 2.0 * x * y + y0;
        x = xTemp;
        iter++;
      }
      total += iter;
    }
  }
  return total;
}

// Multiplikation zweier n x n Matrizen, Rückgabe ist die Summe aller Einträge
export function matrixMultiply(n: i32): f64 {
  const size = n * n;
  const a = new StaticArray<f64>(size);
  const b = new StaticArray<f64>(size);
  const c = new StaticArray<f64>(size);
  for (let i = 0; i < size; i++) {
    a[i] = <f64>(i % 7) + 0.5;
    b[i] = <f64>(i % 5) - 1.5;
  }
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      const aik = a[i * n + k];
      for (let j = 0; j < n; j++) {
        c[i * n + j] += aik * b[k * n + j];
      }
    }
  }
  let sum = 0.0;
  for (let i = 0; i < size; i++) {
    sum += c[i];
  }
  return sum;
}

// Collatz-Folge: Startwert unter limit mit der längsten Folge.
// Die Zwischenwerte überschreiten 32 Bit, deshalb wird mit u64 gerechnet.
export function collatzLongest(limit: i32): i32 {
  let bestStart = 1;
  let bestLength = 1;
  for (let start = 1; start < limit; start++) {
    let n: u64 = <u64>start;
    let length = 1;
    while (n != 1) {
      n = (n & 1) == 0 ? n >> 1 : 3 * n + 1;
      length++;
    }
    if (length > bestLength) {
      bestLength = length;
      bestStart = start;
    }
  }
  return bestStart;
}

// Summe eines Arrays, das von JavaScript übergeben wird.
// Die generierten Bindings kopieren das Array dabei in den Wasm-Speicher.
export function sumArray(values: Float64Array): f64 {
  let sum = 0.0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
  }
  return sum;
}

// Nur für den Zusatzversuch: rechnet nichts, misst also allein die Übergabe des Arrays
export function arrayLength(values: Float64Array): i32 {
  return values.length;
}
