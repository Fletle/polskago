import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const sourceRoot = fileURLToPath(new URL("../src/", import.meta.url));
const files = [];

function collect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) collect(path);
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(path);
  }
}

collect(sourceRoot);

const rules = [
  [
    "hardcoded-secret",
    /(api_key|secret|password|token|passwd)\s*=\s*["'][^"']{6,}["']/i,
  ],
  ["dynamic-sql", /\.prepare\s*\(\s*`[^`]*\$\{/s],
  ["dangerous-eval", /\b(?:eval|Function)\s*\(/],
  ["debug-console", /console\.(?:log|debug)\s*\(/],
];

const findings = [];
for (const file of files) {
  const source = readFileSync(file, "utf8");
  for (const [rule, pattern] of rules) {
    if (pattern.test(source)) findings.push(`${rule}: ${file}`);
  }
}

if (findings.length > 0) {
  console.error(findings.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`STATIC_SCAN_CLEAN (${files.length} source files)`);
}
