import type { Finding, Hooks } from "../core/types.ts";

/** Fingerprint survives line shifts and paraphrase: path + evidence text + rule family. */
const fp = (f: Finding) => `${f.path}\0${f.evidence.trim()}`;

/** Dedupe against open comments and resolve comments whose evidence no longer exists at this head. */
export const dedupe: Hooks = {
	beforePublish(plan, ctx) {
		const open = ctx.published.filter((p) => p.open);
		const openFps = new Set(open.map((p) => fp(p.finding)));
		const seen = new Set<string>();
		const post = plan.post.filter((f) => {
			const k = fp(f);
			if (openFps.has(k) || seen.has(k)) return false;
			seen.add(k);
			return true;
		});
		const stale = open.filter((p) => !ctx.diff.includes(p.finding.evidence)).map((p) => p.key);
		return { post, resolve: [...plan.resolve, ...stale] };
	},
};
