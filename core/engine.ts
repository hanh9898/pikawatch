import type { Finding, Job } from "./types.ts";

export interface EngineSpec {
	/** argv of the engine process. */
	cmd: string[];
	/** Optional OS wrapper, e.g. ["sandbox-exec", "-f", profile]. */
	wrap?: string[];
	timeoutMs: number;
}

/** Runs an engine as a separate process with an empty environment; the engine never sees forge credentials. */
export async function runEngine(job: Job, spec: EngineSpec): Promise<Finding[]> {
	const proc = Bun.spawn([...(spec.wrap ?? []), ...spec.cmd], {
		stdin: new Blob([JSON.stringify(job)]),
		stdout: "pipe",
		stderr: "ignore",
		env: { PATH: process.env.PATH ?? "/usr/bin:/bin", HOME: "/nonexistent" },
	});
	const timer = setTimeout(() => proc.kill(9), spec.timeoutMs);
	const out = await new Response(proc.stdout).text();
	clearTimeout(timer);
	await proc.exited;
	let raw: unknown;
	try {
		raw = JSON.parse(out);
	} catch {
		return [];
	}
	return Array.isArray(raw) ? raw.flatMap(toFinding) : [];
}

function toFinding(x: unknown): Finding[] {
	const f = x as Partial<Finding>;
	if (typeof f?.path !== "string" || !Number.isInteger(f.line) || typeof f.body !== "string" || typeof f.evidence !== "string") return [];
	return [{ path: f.path, line: f.line as number, body: f.body, evidence: f.evidence, ext: typeof f.ext === "object" && f.ext ? f.ext : undefined }];
}
