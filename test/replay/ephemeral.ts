// CI-like runs: every run starts with an empty state cache (ephemeral runner).
// Scenario: bot posts, a human resolves one comment ("won't fix"), then a new head
// arrives with the same code. Does the bot post the dismissed finding again?
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { reconcile } from "../../core/reconcile.ts";
import { FileStore } from "../../core/state.ts";
import type { MrEvent } from "../../core/types.ts";
import { dedupe } from "../../ext/dedupe.ts";
import { verify } from "../../ext/verify.ts";
import { FakeForge } from "../../adapters/forge/fake.ts";

process.chdir(new URL("../..", import.meta.url).pathname);
const TOKEN = "tok";
const diff = "+++ b/f.ts\n@@ -1,0 +1,3 @@\n+const a = 1000;\n+pad: 12px;\n+console.log(x)\n";
const engine = { cmd: ["bun", "adapters/engine/fake/reviewer.ts"], timeoutMs: 20_000 };

async function run(cache: "ephemeral" | "persistent", marker = true) {
	const forge = new FakeForge(TOKEN);
	const persistent = new FileStore(mkdtempSync(join(tmpdir(), "pikawatch-")));
	const store = () => (cache === "persistent" ? persistent : new FileStore(mkdtempSync(join(tmpdir(), "pikawatch-"))));
	const deps = () => ({ reader: forge.reader(), writer: forge.writer(TOKEN), store: store(), engine, hooks: [verify, dedupe], marker });
	const ev = (head: string): MrEvent => ({ repo: "r", mr: 1, head, base: "b" });

	for (const h of ["h0"]) {
		forge.diffs.set(h, diff);
		forge.setHead(ev(h), h);
		await reconcile(ev(h), deps());
	}
	const firstPost = forge.comments.length;
	forge.comments[0].open = false; // human resolves one bot comment
	let reposted = 0;
	for (const h of ["h1", "h2", "h3"]) {
		forge.diffs.set(h, diff);
		forge.setHead(ev(h), h);
		const before = forge.comments.length;
		await reconcile(ev(h), deps());
		reposted += forge.comments.length - before;
	}
	return { cache, marker, firstPost, repostedAfterHumanResolve: reposted };
}

console.log(JSON.stringify([await run("persistent"), await run("ephemeral"), await run("ephemeral", false)]));
