import { useEffect, useState } from "react";
import { IconPack } from "../../types/icon-config";
import { getIconPackInfo } from "../../utils/icon-config";

interface IconCreditProps {
	iconPath: string;
}

export function IconCredit({ iconPath }: IconCreditProps) {
	const [packInfo, setPackInfo] = useState<IconPack | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		getIconPackInfo(iconPath)
			.then(setPackInfo)
			.finally(() => setLoading(false));
	}, [iconPath]);

	if (loading || !packInfo) {
		return null;
	}

	return (
		<p className="credit">
			From <strong>{packInfo.name}</strong>,{" "}
			<a href={packInfo.license.url} target="_blank" rel="noopener noreferrer">
				{packInfo.license.type} license
			</a>
			.{" "}
			<a href={packInfo.repository} target="_blank" rel="noopener noreferrer">
				View repository
			</a>
		</p>
	);
}
