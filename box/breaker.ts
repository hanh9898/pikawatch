// Circuit breaker as an outer process around any engine (no core hook needed).
// argv: <stateFile> <maxConsecutiveFailures> -- <engine argv...>
import { readFileSync, writeFileSync } from "node:fs";

const [stateFile, maxRaw, sep, ...inner] = process.argv.slice(2);
if (sep !== "--" || inner.length === 0) throw new Error("usage: breaker <state> <max> -- <engine...>");
const max = Number(maxRaw);
let failures = 0;
try {
	failures = Number(readFileSync(stateFile, "utf8")) || 0;
} catch {}
if (failures >= max) {
	process.stdout.write("[]");
	process.exit(0);
}
const input = await new Response(Bun.stdin.stream()).text();
const p = Bun.spawn(inner, { stdin: new Blob([input]), stdout: "pipe", stderr: "ignore" });
const out = await new Response(p.stdout).text();
const code = await p.exited;
let ok = code === 0;
try {
	JSON.parse(out);
} catch {
	ok = false;
}
writeFileSync(stateFile, String(ok ? 0 : failures + 1));
process.stdout.write(ok ? out : "[]");
