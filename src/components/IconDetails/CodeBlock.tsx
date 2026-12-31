import { CopyButton } from "./CopyButton";

export function CodeBlock({ code }: { code: string }) {
	return (
		<>
			<div className="flex justify-end mb-2">
				<CopyButton text={code} />
			</div>
			<pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto text-sm">
				<code>{code}</code>
			</pre>
		</>
	);
}
