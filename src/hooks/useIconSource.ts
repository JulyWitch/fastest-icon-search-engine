import { useEffect, useState } from "react";
import { IconPack } from "../types/icon-config";
import { getIconPackInfo } from "../utils/icon-config";

/** SVG code of an Icon together with the Pack it needs for Attribution. */
export function useIconSource(iconPath: string) {
	const [source, setSource] = useState<{
		path: string;
		svg: string;
		pack: IconPack | null;
	} | null>(null);
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		let stale = false;
		setFailed(false);
		Promise.all([
			fetch(iconPath).then((response) => {
				if (!response.ok) throw new Error(`HTTP ${response.status}`);
				return response.text();
			}),
			getIconPackInfo(iconPath),
		]).then(
			([svg, pack]) => !stale && setSource({ path: iconPath, svg, pack }),
			(error) => {
				console.error(error);
				if (!stale) setFailed(true);
			},
		);
		return () => {
			stale = true;
		};
	}, [iconPath]);

	const fileName = iconPath.split("/").pop()!.replace(/\.svg$/, "");
	return {
		// Never hand out the previously selected Icon while the next one loads.
		source: source?.path === iconPath ? source : null,
		failed,
		fileName,
		iconName: fileName.slice(fileName.indexOf("-") + 1),
	};
}
