import { useIconSource } from "../../hooks/useIconSource";
import {
	attributionText,
	toReactComponent,
} from "../../utils/react-component";
import { CodeBlock } from "./CodeBlock";

export function ReactTab({ iconPath }: { iconPath: string }) {
	const { source, failed, fileName, iconName } = useIconSource(iconPath);

	if (failed) return <p role="alert">Could not load this icon.</p>;
	if (!source) return <p role="status">Loading…</p>;

	const document = new DOMParser().parseFromString(
		source.svg,
		"image/svg+xml",
	);
	if (document.querySelector("parsererror")) {
		return <p role="alert">This SVG could not be converted.</p>;
	}

	return (
		<CodeBlock
			code={toReactComponent(
				document.documentElement,
				fileName,
				attributionText(source.pack, iconName),
			)}
		/>
	);
}
