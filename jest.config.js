/*
 * https://jestjs.io/docs/configuration
 */
export default {
	clearMocks: true,
	collectCoverage: true,
	coverageDirectory: "coverage",
	coverageProvider: "v8",
	maxWorkers: "50%",
	testEnvironment: "jsdom",
	// The sources and the tests are ES modules : Jest runs them as CommonJS, converted by esbuild
	transform: {
		"\\.js$": "<rootDir>/scripts/jest-esm-transform.cjs"
	},
	verbose: true,
	silent: false,
};
