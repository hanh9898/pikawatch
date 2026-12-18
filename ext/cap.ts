import type { Hooks } from "../core/types.ts";

/** Per-run speech budget: at most N new comments per head (resource `maxCommentsPerHead`, default 15). */
export const cap: Hooks = {
	beforePublish(plan, ctx) {
		const max = (ctx.resources.maxCommentsPerHead as number | undefined) ?? 15;
		return { ...plan, post: plan.post.slice(0, max) };
	},
};
