import { gunzipSync } from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { IconIndexer } from "../lib/icon-indexer.js";
import { IconSearcher } from "../src/utils/search";

const searcher = new IconSearcher();

const names = (query: string, packs: string[] = []) =>
	searcher
		.search(query, packs)
		.map((icon) => icon.path.replace(/^\/icons\/|\.svg$/g, ""));

beforeAll(() => {
	const indexer = new IconIndexer();
	const add = (file: string, text: string) =>
		indexer.addDocument(`public/icons/${file}.svg`, text);

	add("ant-home-filled", "Ant Design home filled");
	add("lucide-arrow-left", "lucide arrow-left");
	add("lucide-arrow-up", "lucide arrow-up");
	add("lucide-home", "lucide home");
	add("lucide-home-plus", "lucide home-plus");
	add("lucide-smart-home", "lucide smart-home");
	add("simple-esphome", "Simple Icons esphome");
	add("tabler-trash-filled", "tabler trash filled");

	searcher.load(new Uint8Array(gunzipSync(indexer.createCompressedBinaryIndex())));
});

describe("IconSearcher", () => {
	it("orders exact name, prefix, whole word, then substring", () => {
		expect(names("home")).toEqual([
			"ant-home-filled",
			"lucide-home",
			"lucide-home-plus",
			"lucide-smart-home",
			"simple-esphome",
		]);
	});

	it("requires every query word to match", () => {
		expect(names("arrow left")).toEqual(["lucide-arrow-left"]);
	});

	it("matches keywords such as Pack name and Variant", () => {
		expect(names("design")).toEqual(["ant-home-filled"]);
		expect(names("tabler")).toEqual(["tabler-trash-filled"]);
		expect(names("home ant")).toEqual(["ant-home-filled"]);
	});

	it("tolerates one typo when nothing matches as typed", () => {
		expect(names("arow")).toEqual(["lucide-arrow-up", "lucide-arrow-left"]);
		expect(names("trahs")).toEqual(["tabler-trash-filled"]);
		expect(names("zzzz")).toEqual([]);
	});

	it("does not match across the middle of two name words", () => {
		expect(names("arrowle")).toEqual(["lucide-arrow-left"]);
		expect(names("rtho")).toEqual([]);
	});

	it("filters by Pack", () => {
		expect(names("home", ["simple"])).toEqual(["simple-esphome"]);
		expect(names("", ["tabler"])).toEqual(["tabler-trash-filled"]);
	});

	it("counts Icons per Pack and ignores duplicate files", () => {
		expect(searcher.count).toBe(8);
		expect(searcher.getPackageNames()[1]).toEqual({ name: "lucide", count: 5 });
	});
});
