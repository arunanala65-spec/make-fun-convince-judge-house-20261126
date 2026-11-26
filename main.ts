import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const dest = join(outputDir, "entry.png");

if (!existsSync(source)) {
  throw new Error(`Source image not found: ${source}`);
}

const size = statSync(source).size;
if (size > 1_048_576) {
  throw new Error(`Source image too large: ${size} bytes (max 1048576)`);
}

const header = readFileSync(source).subarray(0, 8);
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (header.length < 8 || !header.equals(pngSignature)) {
  throw new Error("Source image is not a valid PNG (bad signature)");
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, dest);
console.log(`Wrote ${dest}`);
