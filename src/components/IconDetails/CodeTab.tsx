import { useIconSource } from "../../hooks/useIconSource";
import { attributionText } from "../../utils/react-component";
import { CodeBlock } from "./CodeBlock";

export function CodeTab({ iconPath }: { iconPath: string }) {
	const { source, failed, iconName } = useIconSource(iconPath);

	if (failed) return <p role="alert">Could not load this icon.</p>;
	if (!source) return <p role="status">Loading…</p>;

	// An XML declaration must stay first, so the comment goes after it.
	const declaration = source.svg.match(/^<\?xml[^>]*\?>\s*/)?.[0] ?? "";
	const comment = `<!-- ${attributionText(source.pack, iconName)} -->\n`;

	return (
		<CodeBlock
			code={declaration + comment + source.svg.slice(declaration.length)}
		/>
	);
}
