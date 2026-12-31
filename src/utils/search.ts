import { Icon } from "../types/icons";

const RESULT_LIMIT = 100;
const DEFAULT_LIMIT = 200;
const MIN_TYPO_LENGTH = 3;

// Trailing name words that describe a Variant, ignored when matching a name exactly.
const VARIANT_WORDS = new Set(
	"filled fill outlined outline line solid regular thin light bold duotone sharp pencil pop print o".split(
		" ",
	),
);

/** Lower is better. */
enum Level {
	ExactName,
	NamePrefix,
	NameWords,
	NameSubstring,
	Keyword,
}

interface IconRecord {
	pack: string;
	/** Name inside its Pack, e.g. "arrow-left-filled". */
	name: string;
	words: string[];
	/** Words joined without separators. */
	squashed: string;
	/** Squashed name without trailing Variant words. */
	base: string;
}

const splitWords = (text: string): string[] =>
	text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

function toRecord(pack: string, name: string): IconRecord {
	const words = splitWords(name);
	let end = words.length;
	while (end > 1 && VARIANT_WORDS.has(words[end - 1])) end--;
	return {
		pack,
		name,
		words,
		squashed: words.join(""),
		base: words.slice(0, end).join(""),
	};
}

/** Substring of one name word, or of joined words starting at a word. */
function nameContains({ words, squashed }: IconRecord, text: string): boolean {
	if (!squashed.includes(text)) return false;
	return words.some(
		(word, i) =>
			word.includes(text) || words.slice(i).join("").startsWith(text),
	);
}

const toIcon = ({ pack, name }: IconRecord): Icon => ({
	path: `/icons/${pack}-${name}.svg`,
	keywords: [],
});

/** True when one insert, delete, substitution or adjacent swap turns a into b. */
export function isOneEditApart(a: string, b: string): boolean {
	if (a === b || Math.abs(a.length - b.length) > 1) return false;
	let i = 0;
	while (i < a.length && a[i] === b[i]) i++;
	if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
	if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
	return (
		a.slice(i + 1) === b.slice(i + 1) ||
		(a[i] === b[i + 1] &&
			a[i + 1] === b[i] &&
			a.slice(i + 2) === b.slice(i + 2))
	);
}

export class IconSearcher {
	private records: IconRecord[] = [];
	private invertedIndex = new Map<string, number[]>();
	private packCounts = new Map<string, number>();
	private vocabulary: string[] = [];
	public count = 0;

	public async initialize(url: string): Promise<void> {
		const response = await fetch(url);
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}
		this.load(new Uint8Array(await response.arrayBuffer()));
	}

	/** Parses the decompressed binary index. */
	public load(buffer: Uint8Array): void {
		const decoder = new TextDecoder("ascii");
		let offset = 0;

		const readVarInt = (): number => {
			let result = 0;
			for (let shift = 0; shift <= 28; shift += 7) {
				const byte = buffer[offset++];
				result |= (byte & 0x7f) << shift;
				if ((byte & 0x80) === 0) return result;
			}
			throw new Error("VarInt is too large");
		};
		const readString = (): string => {
			const end = buffer.indexOf(0, offset);
			if (end === -1) throw new Error("Null terminator not found");
			const text = decoder.decode(buffer.subarray(offset, end));
			offset = end + 1;
			return text;
		};

		const records: IconRecord[] = [];
		const invertedIndex = new Map<string, number[]>();
		const packCounts = new Map<string, number>();

		const docCount = readVarInt();
		while (records.length < docCount) {
			const count = readVarInt();
			const pack = readString();
			for (let i = 0; i < count; i++) {
				records.push(toRecord(pack, readString()));
			}
			packCounts.set(pack, (packCounts.get(pack) ?? 0) + count);
		}
		offset++;

		while (offset < buffer.length) {
			const term = readString();
			const ids: number[] = [];
			let last = 0;
			for (let remaining = readVarInt(); remaining > 0; remaining--) {
				last += readVarInt();
				ids.push(last);
			}
			invertedIndex.set(term, ids);
		}

		this.records = records;
		this.invertedIndex = invertedIndex;
		this.packCounts = packCounts;
		this.count = records.length;
		this.vocabulary = [
			...new Set([
				...invertedIndex.keys(),
				...records.flatMap((record) => record.words),
			]),
		];
	}

	public search(query: string, packs: string[]): Icon[] {
		const words = splitWords(query);
		const selected = new Set(packs);
		if (words.length === 0) return this.defaultResults(selected);

		const exact = this.match(
			words.map((word) => [word]),
			selected,
		);
		if (exact.length > 0) return exact;

		// Typo fallback, only reached when nothing matched as typed.
		const alternatives = words.map((word) => {
			if (word.length < MIN_TYPO_LENGTH) return [word];
			return [
				word,
				...this.vocabulary.filter((known) =>
					isOneEditApart(word, known),
				),
			];
		});
		return this.match(alternatives, selected);
	}

	/**
	 * Returns Icons where every query word matches through at least one of
	 * its alternatives, best Level first.
	 */
	private match(alternatives: string[][], packs: Set<string>): Icon[] {
		const keywordHits = alternatives.map((options) =>
			this.iconsWithKeyword(options),
		);
		const typed = alternatives.map((options) => options[0]).join("");
		const results: { record: IconRecord; level: Level }[] = [];

		this.records.forEach((record, id) => {
			if (packs.size > 0 && !packs.has(record.pack)) return;

			let inName = true;
			let wholeWords = true;
			for (let i = 0; i < alternatives.length; i++) {
				const options = alternatives[i];
				if (options.some((o) => record.words.includes(o))) continue;
				wholeWords = false;
				if (options.some((o) => nameContains(record, o))) continue;
				inName = false;
				if (!keywordHits[i].has(id)) return;
			}

			let level = Level.Keyword;
			if (record.base === typed || record.squashed === typed) {
				level = Level.ExactName;
			} else if (record.squashed.startsWith(typed)) {
				level = Level.NamePrefix;
			} else if (wholeWords) {
				level = Level.NameWords;
			} else if (inName) {
				level = Level.NameSubstring;
			}
			results.push({ record, level });
		});

		return results
			.sort(
				(a, b) =>
					a.level - b.level ||
					a.record.base.length - b.record.base.length ||
					a.record.pack.localeCompare(b.record.pack) ||
					a.record.name.localeCompare(b.record.name),
			)
			.slice(0, RESULT_LIMIT)
			.map(({ record }) => toIcon(record));
	}

	private iconsWithKeyword(words: string[]): Set<number> {
		const ids = new Set<number>();
		for (const [term, docs] of this.invertedIndex) {
			const hit = words.some(
				(word) => word.length > 1 && term.startsWith(word),
			);
			if (hit) docs.forEach((id) => ids.add(id));
		}
		return ids;
	}

	private defaultResults(packs: Set<string>): Icon[] {
		const results: Icon[] = [];
		for (const record of this.records) {
			if (packs.size > 0 && !packs.has(record.pack)) continue;
			results.push(toIcon(record));
			if (results.length === DEFAULT_LIMIT) break;
		}
		return results;
	}

	public getPackageNames(): { name: string; count: number }[] {
		return Array.from(this.packCounts, ([name, count]) => ({
			name,
			count,
		})).sort((a, b) => a.name.localeCompare(b.name));
	}
}
