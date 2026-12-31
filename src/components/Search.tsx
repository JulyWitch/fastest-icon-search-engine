import React from "react";
import { Github } from "lucide-react";
import { Logo } from "./Logo";
import { IconSearcher } from "../utils/search";
import { Icon } from "../types/icons";
import { IconDetails } from "./IconDetails/index";
import { useUrlState } from "../hooks/useUrlState";

const PackFilter = ({
	packs,
	selected,
	onToggle,
	onClear,
}: {
	packs: Array<{ name: string; count: number }>;
	selected: string[];
	onToggle: (name: string) => void;
	onClear: () => void;
}) => (
	<aside className="packs" aria-label="Filter by pack">
		<div className="packs__head">
			<span>
				{selected.length === 0
					? `${packs.length} packs`
					: `${selected.length} of ${packs.length} packs`}
			</span>
			{selected.length > 0 && (
				<button className="text-button" onClick={onClear}>
					Clear filters
				</button>
			)}
		</div>
		<div className="packs__list">
			{packs.map(({ name, count }) => (
				<button
					key={name}
					className="pack"
					aria-pressed={selected.includes(name)}
					onClick={() => onToggle(name)}
				>
					<span>{name}</span>
					<span>{count.toLocaleString("en-US")}</span>
				</button>
			))}
		</div>
	</aside>
);

const IconGrid = ({
	icons,
	selected,
	onIconSelect,
}: {
	icons: Icon[];
	selected: Icon | null;
	onIconSelect: (icon: Icon) => void;
}) => (
	<div className="grid">
		{icons.map((icon) => {
			const file = icon.path.split("/").pop()!.replace(/\.svg$/, "");
			const dash = file.indexOf("-");
			const name = file.slice(dash + 1);
			const pack = file.slice(0, dash);
			return (
				<button
					key={icon.path}
					className="tile"
					title={`${name} (${pack})`}
					aria-current={selected?.path === icon.path}
					onClick={() => onIconSelect(icon)}
				>
					<span className="chip">
						<img src={icon.path} alt="" loading="lazy" />
					</span>
					<span className="tile__name">{name}</span>
					<span className="tile__pack">{pack}</span>
				</button>
			);
		})}
	</div>
);

export function Search({ searcher }: { searcher: IconSearcher }) {
	const [packs, setPacks] = useUrlState<string[]>("packs", []);
	const [searchQuery, setSearchQuery] = useUrlState("query", "");
	const [selectedIcon, setSelectedIcon] = useUrlState<Icon | null>(
		"selected",
		null,
	);
	const [icons, setIcons] = React.useState<Icon[]>([]);
	const packageNames = searcher.getPackageNames();

	const getSelectedPackageCount = React.useMemo(
		() =>
			packs.length === 0
				? searcher.count
				: packageNames
						.filter((v) =>
							packs.includes(v.name),
						)
						.reduce(
							(acc, curr) =>
								acc +
								curr.count,
							0,
						),
		[packs, packageNames, searcher.count],
	);

	React.useEffect(() => {
		setIcons(searcher.search(searchQuery, packs));
	}, [searchQuery, packs, searcher]);

	const handlePackageToggle = React.useCallback(
		(packageName: string) => {
			setPacks(
				packs.includes(packageName)
					? packs.filter((p) => p !== packageName)
					: [...packs, packageName],
			);
		},
		[packs, setPacks],
	);

	return (
		<>
			<header className="top">
				<Logo />
				<input
					type="search"
					className="search"
					aria-label="Search icons"
					placeholder={`Search ${getSelectedPackageCount.toLocaleString("en-US")} icons...`}
					value={searchQuery}
					onInput={(e) => setSearchQuery(e.currentTarget.value)}
				/>
				<a
					className="top__link"
					href="https://github.com/julywitch/fastest-icon-search-engine"
					target="_blank"
					rel="noopener noreferrer"
				>
					<Github size={18} aria-hidden="true" />
					GitHub
				</a>
			</header>
			<div className="layout">
				<PackFilter
					packs={packageNames}
					selected={packs}
					onToggle={handlePackageToggle}
					onClear={() => setPacks([])}
				/>

				<main className="results">
					<h1 className="sr-only">Search icons</h1>
					<p className="results__count" role="status">
						{icons.length === 0
							? "No icon matches. Try a shorter word or clear the pack filters."
							: searchQuery.trim()
								? `${icons.length} best matches`
								: `First ${icons.length} icons. Type to search.`}
					</p>
					<IconGrid
						icons={icons}
						selected={selectedIcon}
						onIconSelect={setSelectedIcon}
					/>
				</main>

				<IconDetails
					icon={selectedIcon}
					onClose={() => setSelectedIcon(null)}
				/>
			</div>
		</>
	);
}
