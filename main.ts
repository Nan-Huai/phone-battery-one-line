import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// A battery at 3% has watched the whole week and keeps its verdict short:
// the plastic plant gets watered, the real one is already gone, and the
// battery knows it is next in the same queue of good intentions.
const verdict =
  "3% left: you watered the plastic plant again; the real one died politely in October, like me.";

type Shape = { characters: number; words: number; bytes: number };

function measure(line: string): Shape {
  return {
    characters: [...line].length,
    words: line.split(/\s+/).filter(Boolean).length,
    bytes: Buffer.byteLength(line, "utf8"),
  };
}

function guard(line: string): Shape {
  if (line.trim().length === 0) {
    throw new Error("a dying battery still says something; blank is not a verdict");
  }
  const shape = measure(line);
  if (shape.characters < 1 || shape.characters > 200) {
    throw new Error(`gate wants 1-200 characters, this line has ${shape.characters}`);
  }
  if (shape.words > 25) {
    throw new Error(`brief wants at most 25 words, this line has ${shape.words}`);
  }
  if (line !== line.trim() || /[\r\n]/.test(line) || /\s{2,}/.test(line)) {
    throw new Error("the verdict must be one clean line, no stray whitespace");
  }
  const stops = line.match(/[.!?](?=\s|$)/g) ?? [];
  if (stops.length !== 1) {
    throw new Error(`one sentence only, found ${stops.length} sentence ends`);
  }
  return shape;
}

function pickOutputDir(): string {
  const asked = process.env.MAKEFUN_OUTPUT_DIR;
  if (asked) {
    mkdirSync(asked, { recursive: true });
    return asked;
  }
  try {
    mkdirSync("/output", { recursive: true });
    return "/output";
  } catch {
    const local = join(process.cwd(), "out");
    mkdirSync(local, { recursive: true });
    return local;
  }
}

const shape = guard(verdict);
const target = join(pickOutputDir(), "entry.txt");
writeFileSync(target, verdict, "utf8");
console.log(verdict);
console.log(
  `${shape.characters} characters, ${shape.words} words, ${shape.bytes} bytes -> ${target}`,
);
