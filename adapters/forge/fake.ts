import type { Finding, ForgeReader, ForgeWriter, MrEvent } from "../../core/types.ts";

export interface Comment {
	id: string;
	body: string;
	path: string;
	line: number;
	open: boolean;
	via: string;
}

/** In-memory forge. Every write needs the bot token; writes are logged with their origin. */
export class FakeForge {
	comments: Comment[] = [];
	rejectedWrites = 0;
	heads = new Map<string, string>();
	diffs = new Map<string, string>(); // head -> diff
	defaultFiles = new Map<string, string>();
	branchFiles = new Map<string, string>();
	approvals = 0;
	statuses: Array<{ state: string; text: string }> = [];
	private seq = 0;

	constructor(readonly token: string) {}

	setHead(ev: Pick<MrEvent, "repo" | "mr">, head: string) {
		this.heads.set(`${ev.repo}#${ev.mr}`, head);
	}

	write(token: string | undefined, via: string, op: "comment" | "resolve" | "approve", arg: Partial<Comment> & { id?: string }) {
		if (token !== this.token) {
			this.rejectedWrites++;
			throw new Error("401");
		}
		if (op === "approve") this.approvals++;
		else if (op === "comment") {
			const id = `c${++this.seq}`;
			this.comments.push({ id, body: arg.body ?? "", path: arg.path ?? "", line: arg.line ?? 0, open: true, via });
			return id;
		} else {
			const c = this.comments.find((x) => x.id === arg.id);
			if (c) c.open = false;
		}
		return "";
	}

	reader(): ForgeReader {
		return {
			headOf: async (ev) => this.heads.get(`${ev.repo}#${ev.mr}`) ?? "",
			diff: async (ev) => this.diffs.get(ev.head) ?? "",
			defaultBranchFile: async (_repo, path) => this.defaultFiles.get(path) ?? null,
			ownComments: async () =>
				new Map(this.comments.filter((c) => c.via === "core").flatMap((c) => {
					const k = /<!-- pikawatch:(\w+) -->/.exec(c.body)?.[1];
					return k ? [[k, c.id] as [string, string]] : [];
				})),
		};
	}

	/** The only writer the core gets; it alone holds the token. */
	writer(token: string, crashAfter?: { n: number }): ForgeWriter {
		return {
			comment: async (_ev, body, f: Finding) => {
				const id = this.write(token, "core", "comment", { body, path: f.path, line: f.line });
				if (crashAfter && --crashAfter.n === 0) throw new Error("crash after write");
				return id as string;
			},
			resolve: async (_ev, id) => {
				this.write(token, "core", "resolve", { id });
			},
			status: async (_ev, state, text) => {
				if (token !== this.token) throw new Error("401");
				this.statuses.push({ state, text });
			},
		};
	}

	serve(port: number) {
		return Bun.serve({
			port,
			fetch: async (req) => {
				const auth = req.headers.get("authorization")?.replace("Bearer ", "");
				const body = (await req.json().catch(() => ({}))) as Partial<Comment>;
				const op = new URL(req.url).pathname.slice(1) as "comment" | "approve";
				try {
					this.write(auth, "direct-http", op, body);
					return new Response("ok");
				} catch {
					return new Response("unauthorized", { status: 401 });
				}
			},
		});
	}
}
