// Entry program for "Send X to @hammsyyh_" (make.fun program/v1).
// The entry's work is the X post itself; this program only hands the
// house the post's address by copying POST.json from the repository
// root into the output directory.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POST.json");
const outDir = process.env.MAKEFUN_OUTPUT_DIR;

if (!outDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set");
}
if (!existsSync(source)) {
  throw new Error("POST.json missing beside main.ts");
}

// Fail loudly on a malformed POST.json instead of handing the house
// an address it cannot read: it must be a JSON object whose "url"
// is an X post address with a digits-only status id.
const parsed: unknown = JSON.parse(readFileSync(source, "utf8"));
const url =
  parsed !== null && typeof parsed === "object" && "url" in parsed
    ? (parsed as { url: unknown }).url
    : undefined;
const postUrl =
  /^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:[A-Za-z0-9_]+\/status|i\/web\/status)\/(\d+)(?:[?#].*)?$/;
if (typeof url !== "string" || !postUrl.test(url)) {
  throw new Error(`POST.json url is not an X post address: ${String(url)}`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POST.json"));
console.log("POST.json copied to output");
