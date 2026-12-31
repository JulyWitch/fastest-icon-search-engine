import { defineConfig } from "vite";
import * as visualizer from "rollup-plugin-visualizer";
import preact from "@preact/preset-vite";

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [
		preact(),
		visualizer.visualizer({
			filename: "./dist/bundle-analysis.html",
			open: false,
			template: "treemap",
		}),
	],
	optimizeDeps: {
		exclude: ["lucide-react"],
	},
	build: {
		// public/assets holds the landing page's kit, so bundles go elsewhere.
		assetsDir: "bundle",
		rollupOptions: {
			// The landing page and the search app.
			input: ["index.html", "search/index.html"],
		},
	},
});
