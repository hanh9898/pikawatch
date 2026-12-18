import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { MrEvent, Published } from "./types.ts";

export interface MrState {
	lastHead?: string;
	published: Published[];
}

export class FileStore {
	constructor(private dir: string) {
		mkdirSync(dir, { recursive: true });
	}

	private file(ev: MrEvent): string {
		return join(this.dir, `${ev.repo.replaceAll("/", "__")}#${ev.mr}.json`);
	}

	load(ev: MrEvent): MrState {
		try {
			return JSON.parse(readFileSync(this.file(ev), "utf8"));
		} catch {
			return { published: [] };
		}
	}

	save(ev: MrEvent, st: MrState): void {
		const f = this.file(ev);
		writeFileSync(`${f}.tmp`, JSON.stringify(st, null, 1));
		renameSync(`${f}.tmp`, f);
	}
}
