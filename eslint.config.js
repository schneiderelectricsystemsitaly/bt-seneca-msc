import js from "@eslint/js";
import globals from "globals";

export default [
	{
		// Build outputs, reports and bundles which are not written here
		ignores: ["dist/", "coverage/", "codeql/", "hwtest/bundle.js", "hwtest/bt-owon-bt.js"]
	},
	js.configs.recommended,
	{
		languageOptions: {
			ecmaVersion: "latest",
			sourceType: "module",
			globals: {
				...globals.browser,
				...globals.node
			}
		},
		rules: {
			"no-var": "error",
			"prefer-const": "error",
			// == null is kept : it also covers undefined
			"eqeqeq": ["error", "always", { "null": "ignore" }]
		}
	},
	{
		// Script of the hardware test page : it uses the globals of the bundles loaded before it
		files: ["hwtest/main.js"],
		languageOptions: {
			sourceType: "script",
			globals: {
				HW: "readonly",
				OwonBT: "readonly",
				PAGE_VERSION: "readonly"
			}
		}
	},
	{
		// Loaded by Jest as CommonJS
		files: ["**/*.cjs"],
		languageOptions: {
			sourceType: "commonjs"
		}
	},
	{
		files: ["tests/**/*.js"],
		languageOptions: {
			globals: globals.jest
		}
	}
];
