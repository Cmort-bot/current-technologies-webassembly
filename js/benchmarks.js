// Dieselben Funktionen wie in assembly/benchmarks.ts, in normalem JavaScript.
// Arrays sind Typed Arrays, damit beide Seiten mit vergleichbaren Datenstrukturen arbeiten.

export function fibonacci(n) {
  return n < 2 ? n : fibonacci(n - 1) + fibonacci(n - 2);
}

export function countPrimes(limit) {
  const composite = new Uint8Array(limit + 1);
  let count = 0;
  for (let i = 2; i <= limit; i++) {
    if (composite[i] === 0) {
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

export function mandelbrot(width, height, maxIter) {
  let total = 0;
  for (let py = 0; py < height; py++) {
    const y0 = (py / height) * 2.0 - 1.0;
    for (let px = 0; px < width; px++) {
      const x0 = (px / width) * 3.5 - 2.5;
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

export function matrixMultiply(n) {
  const size = n * n;
  const a = new Float64Array(size);
  const b = new Float64Array(size);
  const c = new Float64Array(size);
  for (let i = 0; i < size; i++) {
    a[i] = (i % 7) + 0.5;
    b[i] = (i % 5) - 1.5;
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

// JavaScript hat keinen 64-Bit-Ganzzahltyp für normale Rechnungen.
// Die Zwischenwerte sind deshalb Doubles (exakt bis 2^53, das reicht hier).
export function collatzLongest(limit) {
  let bestStart = 1;
  let bestLength = 1;
  for (let start = 1; start < limit; start++) {
    let n = start;
    let length = 1;
    while (n !== 1) {
      n = n % 2 === 0 ? n / 2 : 3 * n + 1;
      length++;
    }
    if (length > bestLength) {
      bestLength = length;
      bestStart = start;
    }
  }
  return bestStart;
}

export function sumArray(values) {
  let sum = 0.0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
  }
  return sum;
}
