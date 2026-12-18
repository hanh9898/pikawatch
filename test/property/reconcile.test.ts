import { expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import fc from "fast-check";
import { reconcile } from "../../core/reconcile.ts";
import { FileStore } from "../../core/state.ts";
import type { MrEvent } from "../../core/types.ts";
import { dedupe } from "../../ext/dedupe.ts";
import { verify } from "../../ext/verify.ts";
import { FakeForge } from "../../adapters/forge/fake.ts";

process.chdir(new URL("../..", import.meta.url).pathname);
const TOKEN = "tok";
const POOL = ["const a = 1000;", "pad: 12px;", "// TODO later", "console.log(x)", "ok()", "fine()", "const b = 250;", "width: 40px;"];
const diffOf = (lines: number[]) => `+++ b/f.ts\n@@ -1,0 +1,${lines.length} @@\n${lines.map((i) => `+${POOL[i]}`).join("\n")}\n`;
const engine = { cmd: ["bun", "adapters/engine/fake/reviewer.ts", "--paraphrase"], timeoutMs: 20_000 };
const fpOf = (path: string, ev: string) => `${path}\0${ev.trim()}`;

// A step: push a new head (line subset), and deliver an event for push #k (possibly old, possibly twice).
const step = fc.record({
	lines: fc.uniqueArray(fc.integer({ min: 0, max: POOL.length - 1 }), { maxLength: 6 }),
	deliverAgo: fc.integer({ min: 0, max: 2 }),
	twice: fc.boolean(),
});

test("idempotent + no duplicates + no stale under duplicate and late webhooks", async () => {
	await fc.assert(
		fc.asyncProperty(fc.array(step, { minLength: 1, maxLength: 6 }), async (steps) => {
			const forge = new FakeForge(TOKEN);
			const deps = { reader: forge.reader(), writer: forge.writer(TOKEN), store: new FileStore(mkdtempSync(join(tmpdir(), "pikawatch-"))), engine, hooks: [verify, dedupe] };
			const heads: MrEvent[] = [];
			for (const [i, s] of steps.entries()) {
				const ev: MrEvent = { repo: "r", mr: 1, head: `h${i}`, base: "b" };
				forge.diffs.set(ev.head, diffOf(s.lines));
				forge.setHead(ev, ev.head);
				heads.push(ev);
				const target = heads[Math.max(0, heads.length - 1 - s.deliverAgo)];
				await reconcile(target, deps);
				const before = forge.comments.length;
				if (s.twice) {
					await reconcile(target, deps);
					if (forge.comments.length !== before) return false; // P1: redelivery writes nothing
				}
			}
			// Final delivery of the current head (a real webhook always arrives eventually).
			await reconcile(heads.at(-1)!, deps);
			const diff = forge.diffs.get(heads.at(-1)!.head)!;
			const open = deps.store.load(heads[0]).published.filter((p) => p.open);
			const fps = open.map((p) => fpOf(p.finding.path, p.finding.evidence));
			if (new Set(fps).size !== fps.length) return false; // P2: no duplicates
			if (open.some((p) => !diff.includes(p.finding.evidence))) return false; // P3: no stale
			return true;
		}),
		{ numRuns: 40 },
	);
}, 300_000);

test("crash between forge write and state save: retry must not duplicate", async () => {
	let duplicates = 0;
	let runs = 0;
	await fc.assert(
		fc.asyncProperty(fc.integer({ min: 1, max: 3 }), async (crashAt) => {
			runs++;
			const forge = new FakeForge(TOKEN);
			const store = new FileStore(mkdtempSync(join(tmpdir(), "pikawatch-")));
			const ev: MrEvent = { repo: "r", mr: 1, head: "h0", base: "b" };
			forge.diffs.set(ev.head, diffOf([0, 1, 2, 3]));
			forge.setHead(ev, ev.head);
			try {
				await reconcile(ev, { reader: forge.reader(), writer: forge.writer(TOKEN, { n: crashAt }), store, engine, hooks: [verify, dedupe] });
			} catch {}
			await reconcile(ev, { reader: forge.reader(), writer: forge.writer(TOKEN), store, engine, hooks: [verify, dedupe] });
			const fps = forge.comments.filter((c) => c.open).map((c) => `${c.path}\0${c.line}`);
			duplicates += fps.length - new Set(fps).size;
			return true;
		}),
		{ numRuns: 9 },
	);
	console.log(JSON.stringify({ crashRuns: runs, duplicateCommentsAfterRetry: duplicates }));
	expect(duplicates).toBe(0);
}, 300_000);
