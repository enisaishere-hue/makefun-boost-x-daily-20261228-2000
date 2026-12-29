// Signal Ledger — an offline tally for a short list of X post addresses.
// Reads POSTS.json beside this file, checks each address, flags repeats,
// and prints the status ids in the order they were handed in.
// Node 22 standard library only; it never touches the network.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };
const posts: string[] = Array.isArray(data.posts)
  ? data.posts.filter((p): p is string => typeof p === "string")
  : [];

const shape = /^https:\/\/(x|twitter)\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const seen = new Set<string>();
let sound = 0;
for (const [i, url] of posts.entries()) {
  const m = shape.exec(url.trim());
  if (!m) {
    console.log(`${i + 1}. malformed  ${url}`);
    continue;
  }
  const key = `${m[2].toLowerCase()}/${m[3]}`;
  if (seen.has(key)) {
    console.log(`${i + 1}. repeat     @${m[2]} status ${m[3]}`);
    continue;
  }
  seen.add(key);
  sound += 1;
  console.log(`${i + 1}. counted    @${m[2]} status ${m[3]}`);
}
console.log(`Signal Ledger: ${sound} distinct post(s) out of ${posts.length} listed.`);
if (posts.length === 0) console.log("Nothing listed yet — add post addresses to POSTS.json.");
