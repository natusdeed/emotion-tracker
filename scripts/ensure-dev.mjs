import { accessSync, constants, existsSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextDir = path.join(root, ".next");
const traceFile = path.join(nextDir, "trace");

function isCorruptedNextCache() {
  if (!existsSync(nextDir)) return false;

  try {
    if (existsSync(traceFile)) {
      accessSync(traceFile, constants.R_OK | constants.W_OK);
    }
    return false;
  } catch {
    return true;
  }
}

if (isCorruptedNextCache()) {
  rmSync(nextDir, { recursive: true, force: true });
  console.log("Removed corrupted .next cache (OneDrive lock detected).");
}
