import type { Hooks } from "../core/types.ts";

/** Deterministic Verify: the evidence must be an added line at the claimed path and line. */
export const verify: Hooks = {
	afterEngine(findings, ctx) {
		const added = new Set<string>();
		let path = "";
		let n = 0;
		for (const l of ctx.diff.split("\n")) {
			if (l.startsWith("+++ b/")) path = l.slice(6);
			else if (l.startsWith("@@")) n = Number(/\+(\d+)/.exec(l)?.[1] ?? 0);
			else if (l.startsWith("+")) added.add(`${path}\0${n++}\0${l.slice(1)}`);
			else if (!l.startsWith("-")) n++;
		}
		return findings.filter((f) => added.has(`${f.path}\0${f.line}\0${f.evidence}`));
	},
};
