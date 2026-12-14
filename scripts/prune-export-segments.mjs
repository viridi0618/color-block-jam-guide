import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve("out");

if (!fs.existsSync(outDir)) {
  console.error("out/ directory does not exist.");
  process.exit(1);
}

let removedFiles = 0;
let removedDirs = 0;

function prune(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) {
      if (entry.isDirectory()) {
        fs.rmSync(fullPath, { recursive: true, force: true });
        removedDirs++;
      } else {
        fs.unlinkSync(fullPath);
        removedFiles++;
      }
      continue;
    }
    if (entry.isDirectory()) {
      prune(fullPath);
      // Remove directory if it became empty (e.g., out/level/123/ after removing __next.* files)
      if (fs.readdirSync(fullPath).length === 0) {
        fs.rmdirSync(fullPath);
        removedDirs++;
      }
    }
  }
}

prune(outDir);
console.log(`Pruned Next.js segment prefetch files: ${removedFiles} files, ${removedDirs} dirs removed.`);
