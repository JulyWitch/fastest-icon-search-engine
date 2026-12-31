// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { componentName, toReactComponent } from "../src/utils/react-component";

const convert = (source: string) =>
	toReactComponent(
		new DOMParser().parseFromString(source, "image/svg+xml").documentElement,
		"lucide-arrow-left",
		"attribution line",
	);

const svg = (body: string, attributes = 'viewBox="0 0 24 24"') =>
	`<svg xmlns="http://www.w3.org/2000/svg" ${attributes}>${body}</svg>`;

describe("toReactComponent", () => {
	it("builds a named component with Attribution and props", () => {
		const code = convert(svg('<path stroke-width="2" d="M0 0"/>'));
		expect(componentName("lucide-arrow-left")).toBe("LucideArrowLeft");
		expect(code).toContain("// attribution line");
		expect(code).toContain("export function LucideArrowLeft(");
		expect(code).toContain('strokeWidth="2"');
		expect(code).toContain("{...props}");
	});

	it("paints single-color drawings with currentColor", () => {
		const code = convert(svg('<path fill="#000" d="M0 0"/>'));
		expect(code).not.toContain("#000");
		expect(code.match(/fill="currentColor"/g)).toHaveLength(2);
	});

	it("keeps colors of multicolor drawings", () => {
		const code = convert(
			svg('<path fill="#f00"/><path style="fill:#00f;stroke-width:1"/>'),
		);
		expect(code).toContain('fill="#f00"');
		expect(code).toContain('style={{ fill: "#00f", strokeWidth: "1" }}');
		expect(code).not.toContain("currentColor");
	});

	it("derives viewBox from size and scales to 1em", () => {
		const code = convert(svg("<path/>", 'width="16" height="16"'));
		expect(code).toContain('viewBox="0 0 16 16"');
		expect(code).toContain('width="1em" height="1em"');
	});

	it("drops scripts and event handlers", () => {
		const code = convert(svg('<script>x()</script><path onclick="x()"/>'));
		expect(code).not.toContain("x()");
	});
});
