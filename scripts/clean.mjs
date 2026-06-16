import { rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const dirs = [
  path.join(root, ".next"),
  path.join(root, ".turbo"),
  path.join(process.env.LOCALAPPDATA ?? "", "emotion-tracker-next"),
];

for (const dir of dirs) {
  if (!dir || dir === "emotion-tracker-next") continue;
  rmSync(dir, { recursive: true, force: true });
  console.log(`Removed ${dir}`);
}
