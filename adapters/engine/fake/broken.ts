// Engine that always fails, and counts how often it was started.
import { appendFileSync } from "node:fs";

appendFileSync(process.argv[2], "x");
process.exit(3);
