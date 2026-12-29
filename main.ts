import fs from 'node:fs';
import path from 'node:path';

const INPUT_DIR = '/input';
const OUTPUT_DIR = '/output';
const LF = 10;
const TRUE = 'true\n';
const FALSE = 'false\n';

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const stack = new Uint8Array(65536);
const stackSize = stack.length;

for (const name of fs.readdirSync(INPUT_DIR)) {
  if (!name.endsWith('.in')) continue;

  const id = name.slice(0, -3);
  const inputPath = path.join(INPUT_DIR, name);
  const outputPath = path.join(OUTPUT_DIR, `${id}.out`);
  const data = fs.readFileSync(inputPath);
  const out: string[] = [];

  let depth = 0;
  let valid = true;

  for (let i = 0; i < data.length; i++) {
    const b = data[i];

    if (b === LF) {
      out.push(valid && depth === 0 ? TRUE : FALSE);
      depth = 0;
      valid = true;
      continue;
    }

    if (!valid) continue;

    if (b === 40) { // (
      if (depth < stackSize) stack[depth++] = 41;
      else valid = false;
    } else if (b === 91) { // [
      if (depth < stackSize) stack[depth++] = 93;
      else valid = false;
    } else if (b === 123) { // {
      if (depth < stackSize) stack[depth++] = 125;
      else valid = false;
    } else if (b === 41 || b === 93 || b === 125) { // ) ] }
      if (depth > 0 && stack[depth - 1] === b) {
        depth--;
      } else {
        valid = false;
      }
    }
  }

  // Defensive: flush a final line that lacks a trailing LF.
  if (data.length > 0 && data[data.length - 1] !== LF) {
    out.push(valid && depth === 0 ? TRUE : FALSE);
  }

  fs.writeFileSync(outputPath, out.join(''));
}
