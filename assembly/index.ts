// Einstiegsdatei des WebAssembly-Moduls.

// Kleines Beispiel aus der Vorlesung: zwei 32-Bit-Ganzzahlen addieren
export function add(a: i32, b: i32): i32 {
  return a + b;
}

// Rechenintensive Funktionen für den Laufzeitvergleich mit JavaScript
export {
  fibonacci,
  countPrimes,
  mandelbrot,
  matrixMultiply,
  collatzLongest,
  sumArray,
  arrayLength,
} from "./benchmarks";
