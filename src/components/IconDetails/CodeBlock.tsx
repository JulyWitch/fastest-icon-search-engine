import { CopyButton } from "./CopyButton";

export function CodeBlock({ code }: { code: string }) {
	return (
		<>
			<div className="code__bar">
				<CopyButton text={code} />
			</div>
			<pre className="code">
				<code>{code}</code>
			</pre>
		</>
	);
}
