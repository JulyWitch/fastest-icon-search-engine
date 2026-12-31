import { SEO } from "./components/SEO";
import { IconSearcher } from "./utils/search";
import { Search } from "./components/Search";
import { LoadStatus } from "./components/LoadStatus";
import { useCallback, useEffect, useMemo, useState } from "react";

export default function App() {
	const [status, setStatus] = useState<"loading" | "error" | "done">(
		"loading",
	);
	const searcher = useMemo(() => new IconSearcher(), []);

	const load = useCallback(() => {
		setStatus("loading");
		searcher.initialize("/icon-search-index.gz").then(
			() => setStatus("done"),
			(error) => {
				console.error("Failed to load search index:", error);
				setStatus("error");
			},
		);
	}, [searcher]);

	useEffect(load, [load]);

	return (
		<>
			<SEO />
			{status === "done" ? (
				<>
					<Search searcher={searcher} />
				</>
			) : (
				<LoadStatus failed={status === "error"} onRetry={load} />
			)}
		</>
	);
}
