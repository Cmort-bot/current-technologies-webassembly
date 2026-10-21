# WebAssembly mit AssemblyScript

Abgabe für **Current Technologies (CUT), WS 2026**, Aufgabe Webassembly

Autor: **Julian-Alexander Amort**

Das Projekt enthält ein kleines AssemblyScript-Beispiel und sechs rechenintensive Funktionen, die es jeweils in AssemblyScript und in JavaScript gibt. Ein Benchmark vergleicht die Ausführungszeiten in Node.js und im Browser.

## WebAssembly in Kürze

- **WebAssembly (Wasm)** ist ein binäres Befehlsformat für eine stackbasierte virtuelle Maschine. Browser und Node.js führen es neben JavaScript in derselben Sandbox aus.
- Wasm schreibt man normalerweise nicht von Hand, sondern kompiliert andere Sprachen dorthin, zum Beispiel C/C++ mit Emscripten, Rust oder AssemblyScript.
- Die `.wasm`-Datei ist der Binärcode, die `.wat`-Datei dessen lesbare Textform.
- **AssemblyScript** sieht aus wie TypeScript, verwendet aber statt `number` eigene Zahltypen wie `i32`, `u64` oder `f64`, die direkt auf die Wasm-Typen `i32`, `i64` und `f64` abgebildet werden. Der Compiler `asc` erzeugt die `.wasm`-Datei und dazu JavaScript-Bindings (`build/release.js`), über die man die Funktionen wie normale JavaScript-Funktionen importiert.

## Kleines Beispiel

[assembly/index.ts](assembly/index.ts):

```ts
export function add(a: i32, b: i32): i32 {
  return a + b;
}
```

Daraus erzeugt der Compiler in `build/release.wat`:

```wat
(func $assembly/index/add (param $0 i32) (param $1 i32) (result i32)
  local.get $0
  local.get $1
  i32.add
)
```

Hier sieht man die Stackmaschine: Beide Parameter werden auf den Stack gelegt, `i32.add` nimmt sie herunter und legt die Summe zurück. Verwendet wird die Funktion in JavaScript ganz normal:

```js
import { add } from "./build/release.js";
add(1, 2); // 3
```

In der Browser-Demo ([index.html](index.html)) kann man zwei Zahlen eingeben und sie per Button in Wasm addieren lassen.

## Starten

Voraussetzung: Node.js 20 oder neuer.

```bash
npm install
npm run asbuild      # baut die Varianten debug, release und unchecked nach build/
npm test             # prüft, dass Wasm und JavaScript dieselben Ergebnisse liefern
npm run bench        # Hauptbenchmark in Node.js, Ergebnis landet in results/node.json
npm run bench:extra  # Zusatzversuche zu Collatz und zur Datenübergabe
npm start            # Browser-Demo unter http://localhost:3000
```

## Die Benchmarks

| Funktion | Was sie macht | Schwerpunkt |
|---|---|---|
| `fibonacci(35)` | Fibonacci-Zahl rekursiv, rund 30 Mio. Funktionsaufrufe | Funktionsaufrufe |
| `countPrimes(10 Mio.)` | Sieb des Eratosthenes auf einem Byte-Array | Schleifen, Speicherzugriffe |
| `mandelbrot(800, 600, 500)` | Iterationen der Mandelbrot-Menge für jedes Pixel | Gleitkomma-Rechnung |
| `matrixMultiply(300)` | zwei 300 x 300 Matrizen multiplizieren, 27 Mio. Multiplikationen | Gleitkomma, Arrays |
| `collatzLongest(1 Mio.)` | Startwert mit der längsten Collatz-Folge, Zwischenwerte über 32 Bit | 64-Bit-Ganzzahlen |
| `sumArray(5 Mio. Werte)` | Summe eines Arrays, das aus JavaScript übergeben wird | Datenübergabe JS zu Wasm |

**Messmethode:**

- Beide Seiten verwenden denselben Algorithmus ([assembly/benchmarks.ts](assembly/benchmarks.ts) und [js/benchmarks.js](js/benchmarks.js)). JavaScript arbeitet mit Typed Arrays (`Uint8Array`, `Float64Array`), damit die Datenstrukturen vergleichbar sind.
- Gemessen werden drei Varianten: **JavaScript**, **Wasm** (normaler Release-Build mit `optimizeLevel 3`) und **Wasm unchecked**. Die dritte Variante kompiliert denselben Quellcode mit der Compiler-Option `uncheckedBehavior: "always"` (Build-Target `unchecked` in [asconfig.json](asconfig.json)). Array-Zugriffe werden dann zu direkten Speicherzugriffen ohne Indexprüfung.
- Pro Fall gibt es 3 Aufwärmläufe, danach 10 Messungen mit `performance.now()`. Angegeben ist der Median. Die Reihenfolge der Varianten wechselt bei jeder Messung, damit Störungen alle gleich treffen.
- Bei jedem Fall wird geprüft, dass alle drei Varianten exakt dasselbe Ergebnis liefern.

## Ergebnisse

**Node.js 26.12 (V8 14.6), Apple M4, 16 GB RAM, Median aus 10 Messungen** (`npm run bench`):

| Benchmark | JavaScript | Wasm | Wasm unchecked |
|---|---:|---:|---:|
| Fibonacci rekursiv (n = 35) | 49.0 ms | 41.9 ms (1.17x schneller) | 41.8 ms (1.17x schneller) |
| Primzahlsieb bis 10 Mio. | 24.0 ms | 42.5 ms (1.77x langsamer) | 15.4 ms (1.55x schneller) |
| Mandelbrot 800 x 600 | 102.9 ms | 107.4 ms (1.04x langsamer) | 107.6 ms (1.04x langsamer) |
| Matrixmultiplikation 300 x 300 | 24.3 ms | 146.5 ms (6.03x langsamer) | 16.1 ms (1.51x schneller) |
| Collatz bis 1 Mio. | 1363.2 ms | 115.0 ms (11.85x schneller) | 114.3 ms (11.93x schneller) |
| Array-Summe, 5 Mio. Werte | 2.8 ms | 12.7 ms (4.54x langsamer) | 8.8 ms (3.15x langsamer) |

**Browser (Chromium 152), gleicher Rechner, Median aus 5 Messungen** (`npm start`, Button „Benchmarks starten“):

| Benchmark | JavaScript | Wasm | Wasm unchecked |
|---|---:|---:|---:|
| Fibonacci rekursiv (n = 35) | 49.5 ms | 42.2 ms (1.17x schneller) | 42.1 ms (1.18x schneller) |
| Primzahlsieb bis 10 Mio. | 25.5 ms | 42.6 ms (1.67x langsamer) | 15.8 ms (1.61x schneller) |
| Mandelbrot 800 x 600 | 102.9 ms | 107.0 ms (1.04x langsamer) | 107.1 ms (1.04x langsamer) |
| Matrixmultiplikation 300 x 300 | 24.2 ms | 159.2 ms (6.58x langsamer) | 16.0 ms (1.51x schneller) |
| Collatz bis 1 Mio. | 429.3 ms | 114.2 ms (3.76x schneller) | 113.5 ms (3.78x schneller) |
| Array-Summe, 5 Mio. Werte | 2.9 ms | 12.5 ms (4.31x langsamer) | 8.6 ms (2.97x langsamer) |

Die genauen Zahlen hängen von Rechner und Engine ab, das Muster war bei mehreren Durchläufen aber gleich.

### Zusatzversuche

Zwei Ergebnisse habe ich mit `npm run bench:extra` genauer untersucht ([bench/extra.js](bench/extra.js), Node.js 26.12):

| Collatz bis 1 Mio. | Zeit |
|---|---:|
| JavaScript, Doubles mit `%` (wie im Hauptbenchmark) | 1378.2 ms |
| JavaScript, Doubles mit `Math.floor` statt `%` ([js/collatz-variants.js](js/collatz-variants.js)) | 493.5 ms |
| JavaScript, `BigInt` | 945.2 ms |
| Wasm, `u64` | 117.7 ms |

| Array-Summe, 5 Mio. Werte | Zeit |
|---|---:|
| Wasm `arrayLength`: nur die Übergabe des Arrays, keine Schleife | 1.1 ms |
| JavaScript `sumArray` | 2.8 ms |
| Wasm `sumArray` (Übergabe und Schleife) | 12.5 ms |
| Wasm unchecked `sumArray` (Übergabe und Schleife) | 9.0 ms |

## Auswertung

1. **Wasm ist nicht automatisch schneller.** Im normalen Build ist Wasm nur bei Fibonacci und Collatz schneller, in den anderen vier Fällen gleich schnell oder langsamer. Der JIT-Compiler von V8 übersetzt einfache, gleichbleibend typisierte JavaScript-Schleifen in sehr guten Maschinencode.
2. **Bei Arrays entscheidet, wie AssemblyScript die Zugriffe übersetzt.** Im normalen Build läuft ein Zugriff wie `c[i]` auf ein `StaticArray` über die Methoden `__get` und `__set`. Sie prüfen den Index und legen bei jedem Zugriff einen eigenen Rahmen auf dem Shadow Stack an, über den der Garbage Collector von AssemblyScript Referenzen findet. Die Array-Länge wird dabei jedes Mal neu aus dem Speicher gelesen. Bei der Matrixmultiplikation werden `__get` und `__set` nicht einmal inlined, die innerste Schleife macht also drei Funktionsaufrufe pro Durchlauf (siehe `build/release.wat`). Mit `uncheckedBehavior: "always"` wird daraus ein direkter Speicherzugriff (`f64.load`, `f64.store`), Indexprüfung, Funktionsaufruf und Shadow-Stack-Rahmen fallen gemeinsam weg. Die Matrixmultiplikation sinkt dadurch von 147 auf 16 ms und das Primzahlsieb von 43 auf 15 ms, beide sind dann rund 1,5x schneller als JavaScript. Der Preis: Ein falscher Index löst keinen Fehler mehr aus, sondern liest oder überschreibt andere Daten im Wasm-Speicher. Die Sandbox bleibt zwar dicht, das Programm kann aber falsch rechnen. In der Praxis würde man deshalb nur einzelne, geprüfte Zugriffe in heißen Schleifen mit `unchecked()` markieren.
3. **Bei 64-Bit-Ganzzahlen spielt Wasm seine Stärke aus.** Wasm hat mit `i64` echte 64-Bit-Ganzzahlen (in AssemblyScript `u64`). Bitoperationen auf normalen JavaScript-Zahlen arbeiten dagegen nur mit 32 Bit, deshalb rechnet die JavaScript-Version mit Doubles (`%` und `/`). Das ergibt in Node.js Faktor 12, im Browser 3,8. Der Zusatzversuch zeigt aber, dass ein großer Teil davon am `%`-Operator auf Doubles liegt: Mit `Math.floor` braucht dieselbe JavaScript-Funktion nur 494 statt 1378 ms, mit `BigInt` 945 ms. Wasm bleibt mit 118 ms trotzdem rund 4x schneller als die beste JavaScript-Variante. Dass die JavaScript-Version im Browser (429 ms) so viel schneller ist als in Node.js, zeigt außerdem, wie stark JavaScript-Ergebnisse von der Engine abhängen (andere V8-Version, andere Build-Einstellungen), während die Wasm-Zeiten fast gleich bleiben.
4. **Ohne Array-Zugriffe ist Wasm gleich schnell oder schneller.** Bei Mandelbrot (reine Gleitkomma-Rechnung) liegen JavaScript und Wasm nur 4 % auseinander, bei Fibonacci (Funktionsaufrufe) ist Wasm 1,17x schneller. Beide Funktionen greifen auf kein Array zu, deshalb fehlt dort der Aufwand aus Punkt 2.
5. **Bei `sumArray` ist vor allem die Schleife langsam, nicht die Übergabe.** Die Bindings kopieren bei jedem Aufruf 5 Mio. Werte (40 MB) in den Wasm-Speicher. Laut Zusatzversuch kostet das aber nur rund 1,1 ms. Teuer ist die Schleife: Die Bedingung `i < values.length` ruft in jedem Durchlauf die Funktion `Float64Array#get:length` auf, und dazu kommt wieder die Shadow-Stack-Verwaltung. Das bleibt auch im unchecked-Build so (siehe `build/unchecked.wat`), deshalb ist Wasm dort immer noch rund 3x langsamer. Ganz gratis ist die Übergabe trotzdem nicht: 1,1 ms sind fast die Hälfte der gesamten JavaScript-Rechnung (2,8 ms). Bei so wenig Arbeit pro Wert lohnt sich der Weg nach Wasm also nicht.

## Fazit

WebAssembly lohnt sich für rechenintensive Teile mit viel Arithmetik und wenig Datenaustausch, besonders wenn echte 64-Bit-Ganzzahlen gebraucht werden. Außerdem schwankten die Wasm-Zeiten zwischen Node.js und Chromium kaum, die JavaScript-Zeiten dagegen deutlich (beide verwenden allerdings V8, andere Engines wurden nicht gemessen). AssemblyScript ist durch die TypeScript-Syntax schnell gelernt. Damit der Code wirklich schnell wird, muss man aber wissen, was der Compiler daraus macht: Derselbe unscheinbare Array-Zugriff war je nach Build rund 9x schneller oder langsamer. Für normalen Code ist modernes JavaScript oft genauso schnell. Die wichtigste Erkenntnis ist deshalb: messen statt raten, und im Zweifel in die `.wat`-Datei schauen.

## Projektstruktur

```
.
├── assembly/
│   ├── index.ts            # Einstiegsdatei: add-Beispiel und Exporte
│   └── benchmarks.ts       # rechenintensive Funktionen in AssemblyScript
├── js/
│   ├── benchmarks.js       # dieselben Funktionen in JavaScript
│   └── collatz-variants.js # weitere Collatz-Varianten für den Zusatzversuch
├── bench/
│   ├── suite.js            # Messlogik, wird von Node und Browser genutzt
│   ├── run.js              # Hauptbenchmark für die Kommandozeile
│   └── extra.js            # Zusatzversuche
├── test/
│   └── index.js            # Tests: gleiche Ergebnisse in Wasm und JS
├── results/
│   └── node.json           # letzte Messung inkl. Umgebung
├── index.html              # Browser-Demo
├── asconfig.json           # Build-Targets debug, release, unchecked
└── package.json
```
