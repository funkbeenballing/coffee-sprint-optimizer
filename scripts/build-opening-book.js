// Computes the sprint-1 "opening book" and the exact results of all 27 dice
// sequences for each strategy. Takes about 4 minutes on a laptop.
// Usage: node scripts/build-opening-book.js
const fs = require("fs");
const path = require("path");
const C = require("../src/engine.js").CoffeeSim;

let t = Date.now();
const B1 = C.B1(); // mode B: best sprint-1 set for each roll band (low, mid, high)
console.log(`Mode B opening book: ${((Date.now() - t) / 1000).toFixed(1)} s`);

t = Date.now();
const A1 = C.planA1(8); // mode A: ranked sprint-1 backlog committed before the roll
console.log(`Mode A opening plan: [${A1.order.join(", ")}] expected ${A1.value.toFixed(1)} (${((Date.now() - t) / 1000).toFixed(1)} s)`);

const book = { B1: B1.map(b => ({ mask: b.mask, used: b.used, value: b.value })), A1 };
fs.writeFileSync(path.join(__dirname, "../data/opening-book.json"), JSON.stringify(book));
C.setBook(book);

const stats = {};
for (const mode of ["A", "B", "G"]) {
  const r = C.allSequences(mode);
  stats[mode] = r;
  const s = r.map(x => x.score);
  console.log(`${mode}: average ${(s.reduce((a, b) => a + b, 0) / 27).toFixed(1)}, worst ${Math.min(...s)}, best ${Math.max(...s)}`);
}
fs.writeFileSync(path.join(__dirname, "../data/all-sequences.json"), JSON.stringify(stats));
