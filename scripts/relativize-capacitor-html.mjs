import { readFileSync, writeFileSync } from "node:fs";

/**
 * TanStack Start joins router basepath "/" with Vite base "./" and emits
 * `/./assets/...`. Browsers normalize that to an absolute `/assets/...`,
 * which breaks once the document URL is not the site root. Hash routing
 * keeps the document on `/`, and these URLs must stay relative to it.
 */
const file = new URL("../dist/client/index.html", import.meta.url);
const html = readFileSync(file, "utf8");
const next = html.replaceAll("/./assets/", "./assets/");
if (next === html || !next.includes("./assets/index-")) {
  console.error("relativize-capacitor-html: expected /./assets/ module URLs in dist/client/index.html");
  process.exit(1);
}
writeFileSync(file, next);
console.log("relativize-capacitor-html: wrote relative module URLs");
