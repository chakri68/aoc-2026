import fs from "fs";
import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const ROOT = import.meta.dirname;

type Part = (lines: string[]) => unknown;
type DayModule = { part1?: Part; part2?: Part };

// Reads data/day-N.txt (or data/day-N-test.txt for a dry run) and returns its lines,
// dropping the trailing newline so there's no empty last line.
export function getData(day: number, dry = false): string[] {
  const file = path.join(ROOT, "data", `day-${day}${dry ? "-test" : ""}.txt`);
  if (!fs.existsSync(file)) {
    throw new Error(`No input file found at ${file}`);
  }
  return fs
    .readFileSync(file, "utf8")
    .replace(/\r\n/g, "\n")
    .trimEnd()
    .split("\n");
}

// Loads day-N.ts, runs whichever of part1/part2 it exports on the day's input,
// and returns the answers as strings.
export function runDay(day: number, dry = false): string[] {
  const file = path.join(ROOT, `day-${day}.ts`);
  if (!fs.existsSync(file)) {
    throw new Error(`No solution file found at ${file}`);
  }
  const mod: DayModule = require(file);
  const lines = getData(day, dry);

  const answers: string[] = [];
  for (const part of [mod.part1, mod.part2]) {
    if (typeof part !== "function") continue;
    // Give each part its own copy so one can't mutate the other's input.
    answers.push(String(part([...lines])));
  }
  if (answers.length === 0) {
    throw new Error(`day-${day}.ts must export a part1 and/or part2 function`);
  }
  return answers;
}

// Takes the day from CLI input and runs it
// Takes day number and whether or not it's a dry run as input
// Usage: node wrapper.ts <day> [--dry | -d]
function main() {
  const args = process.argv.slice(2);
  const dry = args.some((a) => a === "--dry" || a === "-d");
  const dayArg = args.find((a) => !a.startsWith("-"));
  const day = Number(dayArg);

  if (!dayArg || !Number.isInteger(day) || day < 1 || day > 25) {
    console.error("Usage: node wrapper.ts <day> [--dry | -d]");
    process.exit(1);
  }

  console.log(`Day ${day}${dry ? " (test input)" : ""}`);
  const start = performance.now();
  const answers = runDay(day, dry);
  const elapsed = (performance.now() - start).toFixed(2);

  answers.forEach((answer, i) => console.log(`  Part ${i + 1}: ${answer}`));
  console.log(`  (${elapsed} ms)`);
}

// Only run main when executed directly, not when imported.
if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  main();
}
