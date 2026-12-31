import {
	readFileSync,
	mkdirSync,
	existsSync,
	rmSync,
	copyFileSync,
	writeFileSync,
} from "fs";
import { basename, join, parse } from "path";
import { execSync } from "child_process";
import { globSync } from "glob";
import { IconIndexer } from "./lib/icon-indexer.js";
import { env } from "process";

const config = JSON.parse(
	readFileSync(
		env.NODE_ENV === "DEVELOPMENT"
			? "./public/icons-config-dev.json"
			: "./public/icons-config.json",
	),
);

mkdirSync("public/icons", { recursive: true });
mkdirSync("temp", { recursive: true });

const indexer = new IconIndexer();

config.forEach((source) => {
	const {
		name: sourceName,
		repository: repoUrl,
		sources: sourceConfigs,
	} = source;
	const repoName = basename(repoUrl).replace(".git", "");
	const repoPath = `temp/${repoName}`;

	console.log(`Processing ${sourceName} icons...`);

	if (existsSync(repoPath)) {
		rmSync(repoPath, { recursive: true, force: true });
	}
	execSync(`git clone --depth 1 ${repoUrl} ${repoPath}`, {
		stdio: "ignore",
	});

	sourceConfigs.forEach(
		({ path: sourcePath, prefix, postfix, keywords = [] }) => {
			const iconPath = join(repoPath, sourcePath);
			// Fail loudly: a silent skip would publish the site without the Pack.
			const svgFiles = existsSync(iconPath)
				? globSync("*.svg", { cwd: iconPath }).sort()
				: [];
			if (svgFiles.length === 0) {
				throw new Error(
					`${sourceName}: no icons found in ${sourcePath}`,
				);
			}

			svgFiles.forEach(
				(svgFile) => {
					const baseName = parse(svgFile).name;
					const sanitizedName =
						`${prefix}-${baseName}${postfix ? `-${postfix}` : ""}.svg`
							.replace(
								/[^a-zA-Z0-9.-]/g,
								"-",
							)
							.toLowerCase();
					const targetPath = `public/icons/${sanitizedName}`;

					copyFileSync(
						join(iconPath, svgFile),
						targetPath,
					);

					const docText = `${sourceName} ${baseName} ${postfix ?? ""} ${keywords.join(" ")}`;
					indexer.addDocument(
						targetPath,
						docText,
					);
				},
			);
		},
	);
});

const searchIndex = indexer.createSearchIndex();
const binaryIndex = indexer.createCompressedBinaryIndex();

writeFileSync(
	"public/icon-search-index.json",
	JSON.stringify(searchIndex, null, 2),
);

writeFileSync("public/icon-search-index.gz", binaryIndex);

const jsonSize = Buffer.byteLength(JSON.stringify(searchIndex));
const binarySize = binaryIndex.length;

console.log(`JSON size: ${jsonSize} bytes`);
console.log(`Compressed binary size: ${binarySize} bytes`);
console.log(
	`Compression ratio: ${((1 - binarySize / jsonSize) * 100).toFixed(1)}%`,
);

rmSync("temp", { recursive: true, force: true });
console.log(
	"Process completed. Icons downloaded and compressed indices created.",
);
