// Copy the live store into the committed snapshot that a hosted deployment
// serves when `.data/` (gitignored, machine-local) is not present.
//
//   bun run snapshot   →   .data/jobs.json + .data/articles.json
//                          →   src/data/snapshot/*.json
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const from = path.join(root, ".data");
const to = path.join(root, "src", "data", "snapshot");

const files = ["jobs.json", "articles.json"];

fs.mkdirSync(to, { recursive: true });
for (const file of files) {
  const source = path.join(from, file);
  if (!fs.existsSync(source)) {
    console.warn(`skip ${file}: not in .data`);
    continue;
  }
  const items = JSON.parse(fs.readFileSync(source, "utf8"));
  fs.writeFileSync(path.join(to, file), JSON.stringify(items, null, 2), "utf8");
  console.log(`${file}: ${items.length} items → src/data/snapshot/${file}`);
}
