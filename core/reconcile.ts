import { createHash } from "node:crypto";
import { type EngineSpec, runEngine } from "./engine.ts";
import type { FileStore } from "./state.ts";
import type { Finding, ForgeReader, ForgeWriter, HookCtx, Hooks, MrEvent, Plan } from "./types.ts";

export interface Deps {
	reader: ForgeReader;
	writer: ForgeWriter;
	store: FileStore;
	engine: EngineSpec;
	hooks: Hooks[];
	resources?: Record<string, unknown>;
	rulesPath?: string;
	/** Hidden marker for crash-safe and cache-free dedupe; off means duplicates after a crash or on an ephemeral runner are accepted. */
	marker?: boolean;
}

export type Outcome = { skipped: "not-current-head" | "already-done" } | { posted: number; resolved: number };

export const keyOf = (f: Finding): string => createHash("sha256").update(`${f.path}\0${f.line}\0${f.body}`).digest("hex").slice(0, 16);

/** Core invariant: nothing is said on the forge without evidence copied from the diff under review. */
const hasEvidence = (f: Finding, diff: string): boolean => f.evidence.trim().length > 0 && diff.includes(f.evidence);

export async function reconcile(ev: MrEvent, d: Deps): Promise<Outcome> {
	if ((await d.reader.headOf(ev)) !== ev.head) return { skipped: "not-current-head" };
	const st = d.store.load(ev);
	if (st.lastHead === ev.head) return { skipped: "already-done" };

	const rules = (await d.reader.defaultBranchFile(ev.repo, d.rulesPath ?? "AGENTS.md")) ?? "";
	const diff = await d.reader.diff(ev);
	const ctx: HookCtx = { event: ev, diff, rules, published: st.published, resources: d.resources ?? {} };

	let findings = (await runEngine({ mr: ev, diff, rules }, d.engine)).filter((f) => hasEvidence(f, diff));
	for (const h of d.hooks) if (h.afterEngine) findings = await h.afterEngine(findings, ctx);

	const open = new Set(st.published.filter((p) => p.open).map((p) => p.key));
	let plan: Plan = { post: findings.filter((f) => !open.has(keyOf(f))), resolve: [] };
	for (const h of d.hooks) if (h.beforePublish) plan = await h.beforePublish(plan, ctx);

	let posted = 0;
	const onForge = await d.reader.ownComments(ev); // forge is the source of truth; the file is a cache
	for (const f of plan.post) {
		if (!hasEvidence(f, diff)) continue; // hooks cannot weaken the invariant
		const key = keyOf(f);
		if (st.published.some((p) => p.open && p.key === key)) continue;
		const known = onForge.get(key);
		if (known) {
			st.published.push({ key, commentId: known, head: ev.head, finding: f, open: true });
			continue;
		}
		const commentId = await d.writer.comment(ev, d.marker === false ? f.body : `${f.body}\n<!-- pikawatch:${key} -->`, f);
		st.published.push({ key, commentId, head: ev.head, finding: f, open: true });
		d.store.save(ev, st);
		posted++;
	}
	let resolved = 0;
	for (const key of plan.resolve) {
		for (const p of st.published) {
			if (p.key !== key || !p.open) continue;
			await d.writer.resolve(ev, p.commentId);
			p.open = false;
			d.store.save(ev, st);
			resolved++;
		}
	}
	if (plan.status) await d.writer.status(ev, plan.status.state, plan.status.text);
	st.lastHead = ev.head;
	d.store.save(ev, st);
	return { posted, resolved };
}
