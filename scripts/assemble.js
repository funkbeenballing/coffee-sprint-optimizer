// Builds the single-file index.html from the template, engine and precomputed data.
// Usage: node scripts/assemble.js
const fs = require("fs");
const path = require("path");
const r = p => fs.readFileSync(path.join(__dirname, "..", p), "utf8");
const html = r("src/template.html")
  .replace("__ENGINE__", () => r("src/engine.js"))
  .replace("__BOOK__", () => r("data/opening-book.json"))
  .replace("__STATS__", () => r("data/all-sequences.json"));
fs.writeFileSync(path.join(__dirname, "../index.html"), html);
console.log("index.html written");
