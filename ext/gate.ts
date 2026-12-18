import type { Hooks } from "../core/types.ts";

/** Policy gate as a hook: fail when a finding touches a protected path (resource `protectedPaths`). Pure function of plan + resources. */
export const gate: Hooks = {
	beforePublish(plan, ctx) {
		const protectedPaths = (ctx.resources.protectedPaths as string[] | undefined) ?? [];
		const hit = [...plan.post, ...ctx.published.filter((p) => p.open).map((p) => p.finding)].filter((f) =>
			protectedPaths.some((p) => f.path.startsWith(p)),
		);
		return { ...plan, status: hit.length ? { state: "failure", text: `${hit.length} finding(s) in protected paths` } : { state: "success", text: "no blocking findings" } };
	},
};
