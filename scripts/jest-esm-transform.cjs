"use strict";

// Jest transformer : converts the ES modules of the project to CommonJS with esbuild,
// so that the tests run without the experimental ES module support of Jest.
const { transformSync } = require("esbuild");

module.exports = {
	process(source, filename) {
		const result = transformSync(source, {
			loader: "js",
			format: "cjs",
			target: "node20",
			sourcemap: true,
			sourcefile: filename
		});
		return { code: result.code, map: result.map };
	}
};
