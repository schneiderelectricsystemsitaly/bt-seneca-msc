import { buildSync } from "esbuild";
import { writeFileSync } from "node:fs";
import path from "node:path";

const minify = process.argv.includes("--minify");
const root = path.resolve(import.meta.dirname, "..");

// Bundle for a script tag (global MSC), which CommonJS and AMD loaders can also use
buildSync({
	absWorkingDir: root,
	entryPoints: ["meterApi.js"],
	bundle: true,
	platform: "browser",
	format: "iife",
	globalName: "MSC",
	target: "es2021",
	minify,
	sourcemap: minify ? "linked" : "inline",
	// ES modules are strict, and esbuild does not carry that over to a script : keep the bundle strict as before
	banner: { js: "\"use strict\";" },
	outfile: `dist/bt-seneca-msc${minify ? ".min" : ""}.js`,
	footer: {
		js: "if (typeof module === \"object\" && module.exports) module.exports = MSC; else if (typeof define === \"function\" && define.amd) define([], function () { return MSC; });",
	},
});

if (!minify) {
	// The sources are ES modules : this is what require("bt-seneca-msc") loads
	buildSync({
		absWorkingDir: root,
		entryPoints: ["meterApi.js"],
		bundle: true,
		packages: "external",
		platform: "neutral",
		format: "cjs",
		target: "es2021",
		banner: { js: "\"use strict\";" },
		outfile: "dist/bt-seneca-msc.cjs",
	});
	// The package is of type module : the bundles above stay CommonJS for the ones who require them by path
	writeFileSync(path.join(root, "dist/package.json"), "{\n  \"type\": \"commonjs\"\n}\n");
}
