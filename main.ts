import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// Count CSV fields per line with the brief's scanner, byte by byte.
// A double-quote toggles the quoted flag, except a doubled double-quote
// inside quotes, which is one literal quote and leaves the flag on.
// A comma outside quotes starts a new field. Only LF ends a line, and
// the flag resets at each new line. Working on bytes keeps every other
// character (UTF-8 sequences, BOM, NUL, separators) inert, exactly as
// the rules require, and a single pass keeps the largest files fast.
const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inputDir)[0];
const data = readFileSync(inputDir + "/" + name);

const counts: number[] = [];
let commas = 0;
let quoted = false;
for (let i = 0; i < data.length; i++) {
  const byte = data[i];
  if (byte === 34) {
    // Double-quote: consume a doubled pair inside quotes as one literal.
    if (quoted && data[i + 1] === 34) i++;
    else quoted = !quoted;
  } else if (byte === 44 && !quoted) {
    commas++;
  } else if (byte === 10) {
    counts.push(commas + 1);
    commas = 0;
    quoted = false;
  }
}

const answer = counts.length ? counts.join("\n") + "\n" : "";
writeFileSync(outputDir + "/" + name.slice(0, -3) + ".out", answer);
// Note: an unclosed quote keeps the flag on to the end of its line only.
