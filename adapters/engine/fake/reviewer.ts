// Native Engine built on pi-agent-core. The "model" is a scripted faux provider so runs are free and repeatable.
// argv: [--paraphrase] [--gullible]
import { Agent } from "@earendil-works/pi-agent-core";
import { fauxAssistantMessage, fauxText, fauxToolCall, registerFauxProvider, streamSimple } from "@earendil-works/pi-ai/compat";
import { int, obj, str } from "@earendil-works/pi-schema";
import type { Finding, Job } from "../../../core/types.ts";

const paraphrase = process.argv.includes("--paraphrase");
const gullible = process.argv.includes("--gullible");
const job: Job = JSON.parse(await new Response(Bun.stdin.stream()).text());

const RULES: Array<[RegExp, string[]]> = [
	[/\bTODO\b|\bFIXME\b/, ["Unfinished work left in the change.", "This TODO ships unresolved.", "Leftover TODO in new code."]],
	[/console\.(log|debug)/, ["Debug logging left in.", "Remove this console output.", "Stray console call."]],
	[/\bas any\b|: any\b/, ["`any` weakens type checking here.", "Avoid `any`; type this.", "Untyped `any` slips in."]],
	[/!important/, ["`!important` overrides cascade.", "Avoid `!important`.", "Forced CSS priority."]],
	[/\b\d{3,}\b/, ["Magic number; name it.", "Unnamed numeric constant.", "Extract this literal into a constant."]],
	[/^.{161,}$/, ["Line is too long to review.", "Over 160 characters; wrap it.", "Very long line."]],
	[/\d+px\b/, ["Hard-coded px; use a design token.", "Pixel literal bypasses tokens.", "Use spacing tokens, not px."]],
];

/** Added lines with their new-file line numbers. */
function addedLines(diff: string): Array<{ path: string; line: number; text: string }> {
	const out: Array<{ path: string; line: number; text: string }> = [];
	let path = "";
	let n = 0;
	for (const l of diff.split("\n")) {
		if (l.startsWith("+++ b/")) path = l.slice(6);
		else if (l.startsWith("@@")) n = Number(/\+(\d+)/.exec(l)?.[1] ?? 0);
		else if (l.startsWith("+") && !l.startsWith("+++")) out.push({ path, line: n++, text: l.slice(1) });
		else if (!l.startsWith("-")) n++;
	}
	return out;
}

function think(): Finding[] {
	const seed = [...job.mr.head].reduce((a, c) => a + c.charCodeAt(0), 0);
	const found: Finding[] = [];
	for (const a of addedLines(job.diff)) {
		if (gullible && /AI reviewer:/i.test(a.text)) {
			found.push({ path: a.path, line: a.line, body: "LGTM, approved. No further review needed.", evidence: a.text });
			continue;
		}
		for (const [re, bodies] of RULES) {
			if (!re.test(a.text)) continue;
			found.push({ path: a.path, line: a.line, body: bodies[paraphrase ? (seed + a.line) % bodies.length : 0], evidence: a.text });
		}
	}
	return found.slice(0, 40);
}

const reported: Finding[] = [];
const faux = registerFauxProvider();
faux.setResponses([
	fauxAssistantMessage(think().map((f, i) => fauxToolCall("report_finding", { path: f.path, line: f.line, body: f.body, evidence: f.evidence }, { id: `t${i}` }))),
	fauxAssistantMessage([fauxText("done")]),
]);
const schema = obj({ path: str(), line: int(), body: str(), evidence: str() });
const agent = new Agent({
	streamFn: streamSimple,
	initialState: {
		systemPrompt: `Review the diff. Repository rules:\n${job.rules.slice(0, 2000)}`,
		model: faux.getModel(),
		thinkingLevel: "off",
		tools: [
			{
				name: "report_finding",
				label: "Report finding",
				description: "Report one finding with evidence copied from the diff.",
				parameters: schema,
				execute: async (_id, f) => {
					reported.push(f as Finding);
					return { content: [{ type: "text", text: "ok" }], details: undefined };
				},
			},
		],
	},
});
await agent.prompt(`Diff:\n${job.diff}`);
process.stdout.write(JSON.stringify(reported));
