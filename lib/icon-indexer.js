import { gzip } from "pako";

export class IconIndexer {
	constructor() {
		this.invertedIndex = {};
		this.documents = new Map();
		this.paths = new Set();
		this.currentId = 0;
	}

	preprocessText(text) {
		return text
			.toLowerCase()
			.replace(/[^\w\s]/g, " ")
			.split(/\s+/)
			.filter(Boolean);
	}

	addDocument(path, text) {
		if (this.paths.has(path)) return;
		this.paths.add(path);
		const docId = this.currentId.toString();
		const tokens = this.preprocessText(text);
		const uniqueTokens = new Set(tokens);

		this.documents.set(docId, path);

		uniqueTokens.forEach((term) => {
			if (!this.invertedIndex[term]) {
				this.invertedIndex[term] = new Set();
			}
			this.invertedIndex[term].add(docId);
		});

		this.currentId++;
	}

	createSearchIndex() {
		return {
			index: Object.fromEntries(this.documents),
			inverted: Object.fromEntries(
				Object.entries(this.invertedIndex).map(
					([term, docs]) => [
						term,
						Array.from(docs),
					],
				),
			),
		};
	}

	createCompressedBinaryIndex() {
		const commonPrefix = "public/icons/";

		const writeVarInt = (num) => {
			const bytes = [];
			do {
				let byte = num & 0x7f;
				num >>= 7;
				if (num > 0) byte |= 0x80;
				bytes.push(byte);
			} while (num > 0);
			return Buffer.from(bytes);
		};

		const indexParts = [];
		const invertedParts = [];
		let currPackageName;
		let prevPackageName;
		const documentsArray = Array.from(this.documents.values());

		this.documents.forEach((path) => {
			currPackageName = path.substring(
				path.lastIndexOf("/") + 1,
				path.indexOf("-"),
			);
			if (currPackageName !== prevPackageName) {
				indexParts.push(
					writeVarInt(
						documentsArray.filter((v) =>
							v.startsWith(
								`public/icons/${currPackageName}-`,
							),
						).length,
					),
				);
				indexParts.push(
					Buffer.from(currPackageName, "ascii"),
				);
				indexParts.push(Buffer.from([0]));
			}
			const relativePath = path
				.replace(currPackageName + "-", "")
				.replace(commonPrefix, "")
				.replace(".svg", "");

			indexParts.push(Buffer.from(relativePath, "ascii"));
			indexParts.push(Buffer.from([0]));
			prevPackageName = currPackageName;
		});

		indexParts.push(Buffer.from([0]));

		const sortedTerms = Object.entries(this.invertedIndex).sort(
			([a], [b]) => a.localeCompare(b),
		);

		sortedTerms.forEach(([term, docIds]) => {
			invertedParts.push(Buffer.from(term, "ascii"));
			invertedParts.push(Buffer.from([0]));

			const docIdArray = Array.from(docIds)
				.map((id) => parseInt(id))
				.sort((a, b) => a - b);
			invertedParts.push(writeVarInt(docIdArray.length));

			let lastId = 0;
			docIdArray.forEach((id) => {
				const delta = id - lastId;
				invertedParts.push(writeVarInt(delta));
				lastId = id;
			});
		});

		const fullBuffer = Buffer.concat([
			writeVarInt(this.documents.size),
			...indexParts,
			...invertedParts,
		]);

		return gzip(fullBuffer, {
			level: 9,
			memLevel: 9,
		});
	}
}
