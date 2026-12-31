// Pre-commit hook: sets `updatedAt` in the frontmatter of every staged post,
// snippet or cheatsheet whose body changed. Frontmatter-only changes are
// ignored, and an `updatedAt` edited by hand in the same commit is kept.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const CONTENT_FILE = /^src\/(posts|snippets|cheatsheets)\/[^/]+\/[^/]+\.mdx$/;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

const git = (args, input) =>
  execFileSync("git", args, { encoding: "utf-8", input });

function parse(text) {
  const match = FRONTMATTER.exec(text);
  if (!match) return null;
  const field = (name) =>
    new RegExp(`^${name}:\\s*['"]?([^'"\\r\\n]*)`, "m")
      .exec(match[1])?.[1]
      .trim();
  return {
    body: text.slice(match[0].length).replace(/\r\n/g, "\n").trim(),
    publishedAt: field("publishedAt"),
    updatedAt: field("updatedAt"),
  };
}

function stamp(text, date) {
  return text.replace(FRONTMATTER, (block) =>
    /^updatedAt:/m.test(block)
      ? block.replace(/^updatedAt:[^\r\n]*/m, `updatedAt: "${date}"`)
      : block.replace(
          /^(publishedAt:[^\r\n]*)(\r?\n)/m,
          `$1$2updatedAt: "${date}"$2`,
        ),
  );
}

// Local date, as YYYY-MM-DD
const today = new Date().toLocaleDateString("sv-SE");
process.chdir(git(["rev-parse", "--show-toplevel"]).trim());

let changes = "";
try {
  git(["rev-parse", "--verify", "--quiet", "HEAD"]);
  changes = git([
    "diff",
    "--cached",
    "--name-status",
    "-z",
    "-M",
    "--diff-filter=MR",
    "HEAD",
  ]);
} catch {
  process.exit(0); // First commit: nothing was edited yet
}

const fields = changes.split("\0").filter(Boolean);
while (fields.length > 0) {
  const status = fields.shift();
  const oldFile = fields.shift();
  const file = status.startsWith("R") ? fields.shift() : oldFile;

  // A rename across directories is a new translation, not an edit
  if (!CONTENT_FILE.test(file)) continue;
  if (path.dirname(file) !== path.dirname(oldFile)) continue;

  const stagedText = git(["show", `:${file}`]);
  const before = parse(git(["show", `HEAD:${oldFile}`]));
  const after = parse(stagedText);
  if (!before || !after?.publishedAt) continue;
  if (before.body === after.body) continue;
  if (before.updatedAt !== after.updatedAt) continue;
  if (after.publishedAt >= today || after.updatedAt === today) continue;

  // Update the index directly so unstaged changes stay out of the commit
  const mode = git(["ls-files", "-s", "--", file]).split(" ")[0];
  const hash = git(
    ["hash-object", "-w", "--stdin"],
    stamp(stagedText, today),
  ).trim();
  git(["update-index", "--cacheinfo", `${mode},${hash},${file}`]);
  if (fs.existsSync(file)) {
    fs.writeFileSync(file, stamp(fs.readFileSync(file, "utf-8"), today));
  }
  console.log(`updatedAt: ${today} → ${file}`);
}
