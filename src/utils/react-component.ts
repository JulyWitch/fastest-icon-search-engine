import { IconPack } from "../types/icon-config";

const NEUTRAL_PAINTS = new Set(["", "none", "currentcolor", "transparent", "inherit"]);
const PAINT_PROPERTIES = ["fill", "stroke", "stop-color"];
const DROPPED_ELEMENTS = new Set(["script", "metadata", "foreignObject"]);
const RENAMED = new Map([
	["class", "className"],
	["for", "htmlFor"],
	["xlink:href", "xlinkHref"],
	["xmlns:xlink", "xmlnsXlink"],
	["xml:space", "xmlSpace"],
]);

const camelCase = (name: string) =>
	name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

export const componentName = (fileName: string) =>
	fileName
		.split(/[^a-zA-Z0-9]+/)
		.filter(Boolean)
		.map((part) => part[0].toUpperCase() + part.slice(1))
		.join("");

export const attributionText = (
	pack: IconPack | null,
	iconName: string,
): string =>
	pack
		? `${pack.name} icon "${iconName}", ${pack.license.type} license: ${pack.license.url}`
		: `Icon "${iconName}"`;

function parseStyle(style: string): [string, string][] {
	return style
		.split(";")
		.map((rule) => {
			const colon = rule.indexOf(":");
			return [
				rule.slice(0, colon).trim(),
				rule.slice(colon + 1).trim(),
			] as [string, string];
		})
		.filter(([property, value]) => property && value);
}

const isColor = (value: string) => {
	const paint = value.trim().toLowerCase();
	return !NEUTRAL_PAINTS.has(paint) && !paint.startsWith("url(");
};

/** Distinct hard-coded paint colors used anywhere in the drawing. */
function paintColors(svg: Element): Set<string> {
	const colors = new Set<string>();
	for (const element of [svg, ...Array.from(svg.querySelectorAll("*"))]) {
		const paints = [
			...PAINT_PROPERTIES.map((p) => [p, element.getAttribute(p) ?? ""]),
			...parseStyle(element.getAttribute("style") ?? ""),
		];
		for (const [property, value] of paints) {
			if (PAINT_PROPERTIES.includes(property) && isColor(value)) {
				colors.add(value.trim().toLowerCase());
			}
		}
	}
	return colors;
}

/**
 * Turns a parsed SVG into a dependency-free TSX component. Single-color
 * drawings follow `currentColor`; multicolor drawings keep their colors.
 */
export function toReactComponent(
	svg: Element,
	fileName: string,
	attribution: string,
): string {
	// A <style> element can paint anything, so leave those drawings alone.
	const singleColor =
		!svg.querySelector("style") && paintColors(svg).size <= 1;
	const paint = (property: string, value: string) =>
		singleColor && PAINT_PROPERTIES.includes(property) && isColor(value)
			? "currentColor"
			: value;

	const attributes = (element: Element): [string, string][] => {
		const result: [string, string][] = [];
		for (const { name, value } of Array.from(element.attributes)) {
			// Upstream files are untrusted: never emit event handlers.
			if (/^on/i.test(name)) continue;
			if (name.includes(":") && !RENAMED.has(name)) continue;
			if (name === "style") {
				const entries = parseStyle(value)
					.filter(([property]) => !property.startsWith("-"))
					.map(
						([property, v]) =>
							`${camelCase(property)}: ${JSON.stringify(paint(property, v))}`,
					);
				result.push([name, `{{ ${entries.join(", ")} }}`]);
				continue;
			}
			const key =
				RENAMED.get(name) ??
				(/^(data|aria)-/.test(name) ? name : camelCase(name));
			const text = paint(name, value);
			result.push([
				key,
				/["{}<>&\n]/.test(text)
					? `{${JSON.stringify(text)}}`
					: `"${text}"`,
			]);
		}
		return result;
	};

	const render = (element: Element, depth: number): string => {
		const tag = element.tagName;
		const indent = "  ".repeat(depth);
		let list = attributes(element);

		if (depth === 2) {
			const get = (key: string) => list.find(([k]) => k === key)?.[1];
			const width = parseFloat(get("width")?.slice(1) ?? "");
			const height = parseFloat(get("height")?.slice(1) ?? "");
			const viewBox =
				get("viewBox") ??
				(width && height ? `"0 0 ${width} ${height}"` : undefined);
			list = list.filter(
				([k]) => !["width", "height", "viewBox"].includes(k),
			);
			if (viewBox) list.push(["viewBox", viewBox]);
			list.push(["width", '"1em"'], ["height", '"1em"']);
			// SVG paints black by default, which would ignore the text color.
			if (singleColor && get("fill") === undefined) {
				list.push(["fill", '"currentColor"']);
			}
		}

		const props = list.map(([k, v]) => ` ${k}=${v}`).join("");
		const spread = depth === 2 ? " {...props}" : "";

		const children = Array.from(element.childNodes).flatMap((node) => {
			if (node.nodeType === 1) {
				const child = node as Element;
				const skipped =
					DROPPED_ELEMENTS.has(child.tagName) ||
					child.tagName.includes(":");
				return skipped ? [] : [render(child, depth + 1)];
			}
			const text = node.nodeType === 3 ? node.textContent?.trim() : "";
			return text ? [`${indent}  {${JSON.stringify(text)}}`] : [];
		});

		return children.length
			? `${indent}<${tag}${props}${spread}>\n${children.join("\n")}\n${indent}</${tag}>`
			: `${indent}<${tag}${props}${spread} />`;
	};

	return `// ${attribution}
import type { SVGProps } from "react";

export function ${componentName(fileName)}(props: SVGProps<SVGSVGElement>) {
  return (
${render(svg, 2)}
  );
}
`;
}
