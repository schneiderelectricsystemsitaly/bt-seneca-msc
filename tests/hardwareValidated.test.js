import * as MSC from "../meterApi.js";
import * as bluetooth from "../bluetooth.js";
import FakeDevice from "./fakeDevice.js";
import * as senecaMB from "../senecaModbus.js";
import * as modbus from "../modbusRtu.js";

const CommandType = MSC.CommandType;
const REG = senecaMB.MSCRegisters;

/*
 * What the library wrote to a real meter, and what the meter then did.
 * Source : hwtest/results/2026-12-18-fw1.0.0.43-faster-commands.log (MSC firmware 1.0.0.43).
 * The outputs were measured with a second meter (OWON B41T+), the readings by shorting and opening the leads.
 * A change in these sequences is a change of what is sent to the meter : it needs a new run on hardware.
 */

// The real timings of the state machine are used here
jest.setTimeout(120 * 1000);
bluetooth.SetSimulation(false);

const device = new FakeDevice();
device.install();

function modeName(value) {
	return Object.keys(CommandType).find((k) => CommandType[k] === value) + "(" + value + ")";
}

/**
 * Describes a write as the hardware test page does, so that the sequences below are those of its log
 * @param {ArrayBuffer} command modbus request
 * @returns {string|null} description of a FC16 request, null for the other requests
 */
function describeWrite(command) {
	const v = new DataView(command);
	if (v.getUint8(1) !== 16) {
		return null;
	}
	const reg = v.getUint16(2, false), n = v.getUint16(4, false);
	const values = [];
	for (let i = 0; i < n; i++) {
		values.push(v.getUint16(7 + 2 * i, false));
	}
	if ((reg === REG.CMD || reg === REG.GEN_CMD) && values[0] === 1 && n === 2) return "MODE " + modeName(values[1]);
	if (reg === REG.CMD && values[0] === 5) return "CLEAR_STATS";
	if (reg === REG.CMD && values[0] === 6) return "RESET_POWEROFF";
	return "FC16@" + reg + "[" + values.join(",") + "]";
}

/**
 * Executes a command and returns the writes it sent to the meter
 */
async function writesOf(command) {
	const writes = [];
	device.intercept = (request) => {
		const description = describeWrite(request);
		if (description != null) {
			writes.push(description);
		}
		return false;
	};
	const result = await MSC.Execute(command);
	device.intercept = null;
	expect(result.error).toBeFalsy();
	return writes;
}

const noSP = (type) => MSC.Command.CreateNoSP(type);
const oneSP = (type, setpoint) => MSC.Command.CreateOneSP(type, setpoint);

// Requested frequency, ticks written (low level, high level), frequency measured on the output
const FREQUENCIES = [
	[100, 100, 100, 100.00],
	[1000, 10, 10, 1000.00],
	[50, 200, 200, 50.00],
	[3000, 3, 4, 2857.00],
	[10000, 1, 1, 9999.00],
	[7000, 1, 2, 6666.00],
	[10, 1000, 1000, 10.00]
];

describe("Sequences validated on a real meter", () => {
	beforeAll(async () => {
		device.delayMs = () => 10;
		expect(await MSC.Pair(true)).toBeTruthy();
	});

	afterAll(async () => {
		device.intercept = null;
		await MSC.Stop();
	});

	test("Continuity, its threshold and the voltage measurement", async () => {
		expect(await writesOf(noSP(CommandType.OFF))).toEqual(["MODE OFF(100)"]);
		expect(await writesOf(noSP(CommandType.Continuity))).toEqual(["MODE OFF(100)", "MODE Cu50_2W(23)", "RESET_POWEROFF"]);
		expect(await writesOf(noSP(CommandType.Continuity))).toEqual(["RESET_POWEROFF"]);
		expect(await writesOf(oneSP(CommandType.SET_ContinuityThreshold, 50))).toEqual([]);
		expect(await writesOf(oneSP(CommandType.SET_ContinuityThreshold, 75))).toEqual([]);
		expect(await writesOf(noSP(CommandType.V))).toEqual(["MODE OFF(100)", "MODE V(3)", "CLEAR_STATS", "RESET_POWEROFF"]);
		expect(await writesOf(noSP(CommandType.V))).toEqual(["CLEAR_STATS", "RESET_POWEROFF"]);
		expect(await writesOf(noSP(CommandType.PulseTrain)))
			.toEqual(["MODE OFF(100)", "MODE PulseTrain(37)", "CLEAR_STATS", "RESET_POWEROFF"]);
	});

	test("Current generation : 3.984, 11.955 and 19.926 mA were measured for 4, 12 and 20 mA", async () => {
		// The setpoint is a float : its two registers are 0 and the high word
		for (const [mA, register] of [[4, 16512], [12, 16704], [20, 16800], [0, 0]]) {
			expect(await writesOf(oneSP(CommandType.GEN_mA_active, mA)))
				.toEqual(["MODE OFF(100)", "FC16@210[0," + register + "]", "MODE GEN_mA_active(102)", "RESET_POWEROFF"]);
		}
		// Sent again, the same setpoint still passes through OFF : the output was seen at 0 mA in between
		expect(await writesOf(oneSP(CommandType.GEN_mA_active, 0)))
			.toEqual(["MODE OFF(100)", "FC16@210[0,0]", "MODE GEN_mA_active(102)", "RESET_POWEROFF"]);
		// The threshold of the continuity left the output at 11.955 mA : nothing is written
		expect(await writesOf(oneSP(CommandType.SET_ContinuityThreshold, 75))).toEqual([]);
		expect((await MSC.GetState()).deviceMode).toBe(CommandType.GEN_mA_active);
	});

	test("Voltage generation : 0.9995, 1.999, 4.995, 9.991 and 23.96 V were measured for 1, 2, 5, 10 and 24 V", async () => {
		for (const [volts, register] of [[1, 16256], [2, 16384], [5, 16544], [10, 16672], [24, 16832], [0, 0]]) {
			expect(await writesOf(oneSP(CommandType.GEN_V, volts)))
				.toEqual(["MODE OFF(100)", "FC16@212[0," + register + "]", "MODE GEN_V(103)", "RESET_POWEROFF"]);
		}
	});

	test("Millivolt generation : 9.9, 49.9 and 0.0 mV were measured for 10, 50 and 0 mV", async () => {
		// 100 mV was accepted but not generated (-10.6 mV measured) : it is left out of the validated values
		for (const [millivolts, register] of [[10, 16672], [50, 16968], [0, 0]]) {
			expect(await writesOf(oneSP(CommandType.GEN_mV, millivolts)))
				.toEqual(["MODE OFF(100)", "FC16@212[0," + register + "]", "MODE GEN_mV(104)", "RESET_POWEROFF"]);
		}
	});

	test("Thermocouple K : 0.5, 49.9, 100.5, 199.1 and 298.4 degC were measured for 0, 50, 100, 200 and 300 degC", async () => {
		// Automatic cold junction on both meters (main flags 0x5110), copper leads
		for (const [celsius, register] of [[100, 17096], [200, 17224], [300, 17302], [0, 0], [50, 16968]]) {
			expect(await writesOf(oneSP(CommandType.GEN_THERMO_K, celsius)))
				.toEqual(["MODE OFF(100)", "FC16@220[0," + register + "]", "MODE GEN_THERMO_K(106)", "RESET_POWEROFF"]);
		}
	});

	test("Levels of the pulse output", async () => {
		expect(await writesOf(oneSP(CommandType.SET_Ulow, 0.0))).toEqual(["MODE OFF(100)", "FC16@264[0,0]"]);
		expect(await writesOf(oneSP(CommandType.SET_Uhigh, 2.0))).toEqual(["MODE OFF(100)", "FC16@262[46118,15767]"]);
	});

	test("Frequency generation", async () => {
		for (const [hz, low, high] of FREQUENCIES) {
			expect(await writesOf(oneSP(CommandType.GEN_Frequency, hz))).toEqual(["MODE OFF(100)",
				"FC16@254[" + low + ",0," + high + ",0]", "MODE GEN_Frequency(136)", "FC16@207[9,1]", "RESET_POWEROFF"]);
		}
		expect((await MSC.GetState()).deviceMode).toBe(CommandType.GEN_Frequency);
	});

	test("Pulse trains : twice the count is written, and the burst lasted count / frequency", async () => {
		// 500 pulses at 100 Hz were seen for 5.3 s at least, 300 pulses at 50 Hz for 5.3 s at least :
		// with the count written once, the bursts would have lasted 2.5 s and 3 s.
		for (const [count, hz, ticks] of [[500, 100, 100], [2000, 1000, 10], [300, 50, 200]]) {
			expect(await writesOf(MSC.Command.CreateTwoSP(CommandType.GEN_PulseTrain, count, hz))).toEqual(["MODE OFF(100)",
				"FC16@252[" + (2 * count) + ",0]", "FC16@254[" + ticks + ",0," + ticks + ",0]",
				"MODE GEN_PulseTrain(137)", "FC16@207[9,2]", "RESET_POWEROFF"]);
		}
		expect(await writesOf(noSP(CommandType.OFF))).toEqual(["MODE OFF(100)"]);
	});
});

describe("Frequencies measured on the output of a real meter", () => {
	test.each(FREQUENCIES)("%d Hz requested : ticks %d and %d, %d Hz measured", (hz, low, high, measured) => {
		const ticks = new DataView(senecaMB.makeSetpointRequest(CommandType.GEN_Frequency, hz)[0]);
		expect(modbus.getUint32LEBS(ticks, 7)).toBe(low);
		expect(modbus.getUint32LEBS(ticks, 11)).toBe(high);
		// One tick is 50 us : the meter cannot generate a period which is not a whole number of ticks.
		// The second meter shows whole Hz at these frequencies.
		const generated = 20000 / (low + high);
		expect(Math.abs(generated - measured)).toBeLessThanOrEqual(Math.max(1, generated * 0.001));
	});

	test("The frequency read back is the one generated when both levels last the same", () => {
		// Answer of the meter with 100 ticks for each level : 100 Hz was measured
		const answer = "19 03 08 00 64 00 00 00 64 00 00 8f 6e".split(" ").map((b) => parseInt(b, 16));
		const setpoint = senecaMB.parseSetpointRead(new Uint8Array(answer).buffer, CommandType.GEN_Frequency);
		expect(setpoint.Value).toBe(100);
		expect(setpoint.SecondaryValue).toBe(100);
	});
});
