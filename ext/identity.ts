import type { Hooks } from "../core/types.ts";

/** Identity as a hook: optional prefix/footer from resources. Default adds nothing. */
export const identity: Hooks = {
	beforePublish(plan, ctx) {
		const prefix = (ctx.resources.commentPrefix as string | undefined) ?? "";
		const footer = (ctx.resources.commentFooter as string | undefined) ?? "";
		if (!prefix && !footer) return plan;
		return { ...plan, post: plan.post.map((f) => ({ ...f, body: `${prefix}${f.body}${footer}` })) };
	},
};
