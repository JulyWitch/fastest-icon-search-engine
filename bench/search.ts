// Usage: npm run bench [path to icon-search-index.gz]
import { readFileSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
import { IconSearcher } from "../src/utils/search";

const file = process.argv.slice(2).pop()?.endsWith(".gz")
	? process.argv.at(-1)!
	: "public/icon-search-index.gz";
const index = gunzipSync(readFileSync(file));
const searcher = new IconSearcher();

const median = (run: () => void, rounds = 15) =>
	Array.from({ length: rounds }, () => {
		const start = performance.now();
		run();
		return performance.now() - start;
	}).sort((a, b) => a - b)[rounds >> 1];

console.log(`download: ${Math.round(gzipSync(index, { level: 9 }).length / 1000)} KB`);
console.log(`load: ${median(() => searcher.load(new Uint8Array(index))).toFixed(0)} ms`);
console.log(`icons: ${searcher.count}`);
for (const query of ["a", "home", "arrow left", "arow"]) {
	console.log(`"${query}": ${median(() => searcher.search(query, [])).toFixed(1)} ms`);
}
