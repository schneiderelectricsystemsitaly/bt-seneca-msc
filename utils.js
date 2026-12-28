import * as constants from "./constants.js";
const CommandType = constants.CommandType;

const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async function waitFor(f) {
	while (!f()) await sleep(100 + Math.random() * 25);
	return f();
};

const waitForTimeout = async function waitFor(f, timeoutSec) {
	let totalTimeMs = 0;
	while (!f() && totalTimeMs < timeoutSec * 1000) {
		const delayMs = 100 + Math.random() * 25;
		totalTimeMs += delayMs;
		await sleep(delayMs);
	}
	return f();
};

// These functions must exist stand-alone outside Command object as this object may come from JSON without them!
function isGeneration(ctype) {
	return (ctype > CommandType.OFF && ctype < CommandType.GEN_RESERVED);
}
function isMeasurement(ctype) {
	return (ctype > CommandType.NONE_UNKNOWN && ctype < CommandType.RESERVED || Number(ctype) === CommandType.Continuity);
}
function isSetting(ctype) {
	return (Number(ctype) === CommandType.OFF || ctype > CommandType.SETTING_RESERVED);
}
// Settings kept by the library : nothing is written to the meter for them
function isLibrarySetting(ctype) {
	return (Number(ctype) === CommandType.SET_ContinuityThreshold);
}
function isValid(ctype) {
	return (isMeasurement(ctype) || isGeneration(ctype) || isSetting(ctype));
}

/**
 * Helper function to convert a value into an enum value
 * 
 * @param {Record<string, any>} enumtype enumeration, such as CommandType or State
 * @param {number|string} enumvalue
 * @returns {any} the value of the enumeration, or null if it has no such value
 */
function Parse(enumtype, enumvalue) {
	for (const enumName in enumtype) {
		// Loose on purpose : the value may be the string of a numeric enum value
		// eslint-disable-next-line eqeqeq
		if (enumtype[enumName] == enumvalue) {
			return enumtype[enumName];
		}
	}
	return null;
}

/**
 * Helper function to dump arraybuffer as hex string
 * @param {ArrayBuffer} buffer
 */
function buf2hex(buffer) { // buffer is an ArrayBuffer
	return [...new Uint8Array(buffer)]
		.map(x => x.toString(16).padStart(2, "0"))
		.join(" ");
}

function hex2buf(input) {
	if (typeof input !== "string") {
		throw new TypeError("Expected input to be a string");
	}
	const hexstr = input.replace(/\s+/g, "");
	if ((hexstr.length % 2) !== 0) {
		throw new RangeError("Expected string to be an even number of characters");
	}

	const view = new Uint8Array(hexstr.length / 2);

	for (let i = 0; i < hexstr.length; i += 2) {
		view[i / 2] = parseInt(hexstr.substring(i, i + 2), 16);
	}

	return view.buffer;
}

export { sleep, waitFor, waitForTimeout, isGeneration, isMeasurement, isSetting, isLibrarySetting, isValid, Parse, buf2hex, hex2buf };