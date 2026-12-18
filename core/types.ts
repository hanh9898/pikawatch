// Narrow waist: the only shapes shared by engines, hooks and forges.
export interface Finding {
	path: string;
	line: number;
	body: string;
	/** Exact text copied from the diff that supports the finding. */
	evidence: string;
	/** Free-form extension fields (severity, rule id, fingerprint...). Core never reads them. */
	ext?: Record<string, unknown>;
}

export interface MrEvent {
	repo: string;
	mr: number;
	head: string;
	base: string;
}

export interface Job {
	mr: MrEvent;
	diff: string;
	rules: string;
}

export interface Published {
	key: string;
	commentId: string;
	head: string;
	finding: Finding;
	open: boolean;
}

export interface Plan {
	post: Finding[];
	/** Keys of published comments to resolve. */
	resolve: string[];
	/** Optional MR verdict published as a commit status. */
	status?: { state: "success" | "failure"; text: string };
}

export interface HookCtx {
	event: MrEvent;
	diff: string;
	rules: string;
	published: readonly Published[];
	resources: Readonly<Record<string, unknown>>;
}

export interface Hooks {
	afterEngine?(findings: Finding[], ctx: HookCtx): Finding[] | Promise<Finding[]>;
	beforePublish?(plan: Plan, ctx: HookCtx): Plan | Promise<Plan>;
}

export interface ForgeReader {
	headOf(ev: MrEvent): Promise<string>;
	diff(ev: MrEvent): Promise<string>;
	/** File content on the repository's default branch, never the MR branch. */
	defaultBranchFile(repo: string, path: string): Promise<string | null>;
	/** Keys → comment ids of every comment the bot already posted, open or resolved by a human (read back from hidden markers). */
	ownComments(ev: MrEvent): Promise<Map<string, string>>;
}

export interface ForgeWriter {
	comment(ev: MrEvent, body: string, f: Finding): Promise<string>;
	resolve(ev: MrEvent, commentId: string): Promise<void>;
	status(ev: MrEvent, state: "success" | "failure", text: string): Promise<void>;
}
