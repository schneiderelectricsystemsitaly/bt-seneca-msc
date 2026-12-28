import * as MSC from "../meterApi.js";
import * as modbus from "../modbusRtu.js";
import * as senecaMB from "../senecaModbus.js";
import * as utils from "../utils.js";
import { testTraces } from "../modbusTestData.js";

const CommandType = MSC.CommandType;

/**
 * Builds a valid modbus answer from its hex content, adding the CRC
 * @param {string} hex packet without CRC
 * @returns {ArrayBuffer}
 */
function withCrc(hex) {
	const crc = modbus.crc16(new Uint8Array(utils.hex2buf(hex)));
	const low = (crc & 0xFF).toString(16).padStart(2, "0");
	const high = (crc >> 8).toString(16).padStart(2, "0");
	return utils.hex2buf(hex + " " + low + " " + high);
}

/**
 * Builds a FC3 answer containing one float
 * @param {number} value
 * @returns {ArrayBuffer}
 */
function floatAnswer(value) {
	const dv = new DataView(new ArrayBuffer(4));
	modbus.setFloat32LEBS(dv, 0, value);
	return withCrc("19 03 04 " + utils.buf2hex(dv.buffer));
}

describe("Modbus RTU framing", () => {
	test("FC3 request is well formed", () => {
		expect(utils.buf2hex(modbus.makeFC3(25, 1, 100))).toBe("19 03 00 64 00 01 c6 0d");
	});

	test("FC3 answer is parsed", () => {
		const registers = modbus.parseFC3(floatAnswer(25.5));
		expect(registers.byteLength).toBe(4);
		expect(modbus.getFloat32LEBS(registers, 0)).toBe(25.5);
	});

	test("Truncated FC3 answers are modbus errors", () => {
		expect(() => modbus.parseFC3(new ArrayBuffer(1))).toThrow(modbus.ModbusError);
		expect(() => modbus.parseFC3(new ArrayBuffer(4))).toThrow(modbus.ModbusError);
		// Announces 4 bytes of data but carries only 2
		expect(() => modbus.parseFC3(withCrc("19 03 04 00 01"))).toThrow(modbus.ModbusError);
	});

	test("FC3 answers with a wrong CRC are modbus errors", () => {
		expect(() => modbus.parseFC3(utils.hex2buf("19 03 02 00 64 00 00"))).toThrow(modbus.ModbusError);
	});

	test("FC16 answers are checked", () => {
		const ok = withCrc("19 10 00 6b 00 02");
		expect(modbus.parseFC16(ok)).toEqual([0x6b, 2]);
		expect(modbus.parseFC16checked(ok, 0)).toBeTruthy();
		expect(modbus.parseFC16checked(ok, 2)).toBeTruthy();
		expect(modbus.parseFC16checked(ok, 1)).toBeFalsy();
	});

	test("Missing, truncated or foreign FC16 answers are rejected", () => {
		expect(modbus.parseFC16checked(null, 0)).toBeFalsy();
		expect(modbus.parseFC16checked(undefined, 0)).toBeFalsy();
		expect(modbus.parseFC16checked(new ArrayBuffer(2), 0)).toBeFalsy();
		expect(modbus.parseFC16checked(withCrc("19 10 00 6b"), 0)).toBeFalsy();
		expect(modbus.parseFC16checked(withCrc("18 10 00 6b 00 02"), 0)).toBeFalsy();
		expect(modbus.parseFC16checked(withCrc("19 90 02"), 0)).toBeFalsy();
	});
});

describe("Seneca requests and answers", () => {
	test("All thermocouples measurements are parsed as temperatures", () => {
		for (const name of ["B", "E", "J", "K", "L", "N", "R", "S", "T"]) {
			const meas = senecaMB.parseMeasure(floatAnswer(25.5), CommandType["THERMO_" + name]);
			expect(meas.Description).toBe("Temperature");
			expect(meas.Value).toBe(25.5);
			expect(meas.Unit).toBe("°C");
		}
	});

	test("Load cell measurement reads the load cell register", () => {
		const request = new DataView(senecaMB.makeMeasureRequest(CommandType.LoadCell));
		expect(request.getUint16(2, false)).toBe(senecaMB.MSCRegisters.LoadCellMeasure);
	});

	test("Every measurement has a request", () => {
		for (const name in CommandType) {
			const command = MSC.Command.CreateNoSP(CommandType[name]);
			if (command.isMeasurement()) {
				const request = new DataView(senecaMB.makeMeasureRequest(command.type));
				expect(request.getUint16(2, false)).toBeGreaterThan(0);
			}
		}
	});

	test("Shutdown delay is set by one command, which also restarts the countdown", () => {
		// A write of the delay register followed by another request can switch the meter off in between
		const packets = senecaMB.makeSetpointRequest(CommandType.SET_ShutdownDelay, 300);
		expect(packets.length).toBe(1);
		const request = new DataView(packets[0]);
		expect(request.getUint16(2, false)).toBe(senecaMB.MSCRegisters.CMD);
		expect(request.getUint16(4, false)).toBe(2);
		expect(request.getUint16(7, false)).toBe(7); // set power off delay
		expect(request.getUint16(9, false)).toBe(300);
	});

	test("Load cell generation writes and reads the load cell setpoint", () => {
		expect(senecaMB.MSCRegisters.LoadCellSetpoint).toBe(214);
		const packets = senecaMB.makeSetpointRequest(CommandType.GEN_LoadCell, 1.5);
		expect(packets.length).toBe(1);
		expect(new DataView(packets[0]).getUint16(2, false)).toBe(214);
		expect(modbus.getFloat32LEBS(new DataView(packets[0]), 7)).toBe(1.5);
		expect(new DataView(senecaMB.makeSetpointRead(CommandType.GEN_LoadCell)).getUint16(2, false)).toBe(214);
	});

	test("Pulse train writes two level changes for each pulse", () => {
		const packets = senecaMB.makeSetpointRequest(CommandType.GEN_PulseTrain, 5, 10);
		expect(packets.length).toBe(2);
		const count = new DataView(packets[0]);
		expect(count.getUint16(2, false)).toBe(senecaMB.MSCRegisters.PulsesCount);
		expect(modbus.getUint32LEBS(count, 7)).toBe(10);
		const ticks = new DataView(packets[1]);
		expect(ticks.getUint16(2, false)).toBe(senecaMB.MSCRegisters.FrequencyTICK1);
		expect(modbus.getUint32LEBS(ticks, 7)).toBe(1000); // 10 Hz : 2000 ticks of 50 µs
		expect(modbus.getUint32LEBS(ticks, 11)).toBe(1000);
	});

	test("Generated frequencies never have a level of 0 tick", () => {
		// 0 tick makes the meter hold one level for 2^32 ticks
		for (const frequency of [0.5, 100, 9999, 10000, 13333, 13334, 20000, 50000, 1e9]) {
			const ticks = new DataView(senecaMB.makeSetpointRequest(CommandType.GEN_Frequency, frequency)[0]);
			const tick1 = modbus.getUint32LEBS(ticks, 7);
			const tick2 = modbus.getUint32LEBS(ticks, 11);
			expect(tick1).toBeGreaterThanOrEqual(1);
			expect(tick2).toBeGreaterThanOrEqual(1);
			if (frequency <= senecaMB.MAX_GEN_FREQUENCY_HZ) {
				expect(tick1 + tick2).toBe(Math.round(20000 / frequency));
			}
			const pulses = new DataView(senecaMB.makeSetpointRequest(CommandType.GEN_PulseTrain, 3, frequency)[1]);
			expect(modbus.getUint32LEBS(pulses, 7)).toBe(tick1);
			expect(modbus.getUint32LEBS(pulses, 11)).toBe(tick2);
		}
	});

	test("Unusable frequencies are still written as before", () => {
		for (const frequency of [0, null, undefined, NaN, -5]) {
			const packets = senecaMB.makeSetpointRequest(CommandType.GEN_PulseTrain, 10, frequency);
			expect(packets.length).toBe(2);
			expect(senecaMB.makeSetpointRequest(CommandType.GEN_Frequency, frequency).length).toBe(1);
		}
		const ticks = new DataView(senecaMB.makeSetpointRequest(CommandType.GEN_Frequency, 0)[0]);
		expect(modbus.getUint32LEBS(ticks, 7)).toBe(0);
		expect(modbus.getUint32LEBS(ticks, 11)).toBe(0);
	});

	test("Frequency threshold is sent with the trigger level command", () => {
		const packets = senecaMB.makeSetpointRequest(CommandType.SET_UThreshold_F, 2.5);
		expect(packets.length).toBe(2);
		const level = new DataView(packets[0]);
		expect(level.getUint16(2, false)).toBe(senecaMB.MSCRegisters.AUX3);
		expect(level.getUint16(4, false)).toBe(2);
		expect(modbus.getFloat32LEBS(level, 7)).toBe(2.5);
		const command = new DataView(packets[1]);
		expect(command.getUint16(2, false)).toBe(senecaMB.MSCRegisters.CMD);
		expect(command.getUint16(4, false)).toBe(1);
		expect(command.getUint16(7, false)).toBe(8); // set trigger level
	});

	test("Cold junction is written for measurement and generation, then made active", () => {
		const packets = senecaMB.makeSetpointRequest(CommandType.SET_ColdJunction, 1.25);
		expect(packets.length).toBe(3);
		expect(new DataView(packets[0]).getUint16(2, false)).toBe(senecaMB.MSCRegisters.ColdJunction);
		expect(modbus.getFloat32LEBS(new DataView(packets[0]), 7)).toBe(1.25);
		expect(new DataView(packets[1]).getUint16(2, false)).toBe(senecaMB.MSCRegisters.GenColdJunction);
		expect(modbus.getFloat32LEBS(new DataView(packets[1]), 7)).toBe(1.25);
		const flags = new DataView(packets[2]);
		expect(flags.getUint16(2, false)).toBe(senecaMB.MSCRegisters.CMD);
		expect(flags.getUint16(4, false)).toBe(3);
		expect(flags.getUint16(7, false)).toBe(2); // change flags
		expect(flags.getUint16(9, false)).toBe(1); // set
		expect(flags.getUint16(11, false)).toBe(0x1001); // manual cold junction, measurement and generation
	});

	test("Error beep is the inverse of the mute flag of the meter", () => {
		const mute = new DataView(senecaMB.makeSetpointRequest(CommandType.SET_ERROR_BEEP, 0)[0]);
		expect(mute.getUint16(2, false)).toBe(senecaMB.MSCRegisters.CMD);
		expect(mute.getUint16(4, false)).toBe(3);
		expect(mute.getUint16(7, false)).toBe(2); // change flags
		expect(mute.getUint16(9, false)).toBe(1); // set
		expect(mute.getUint16(11, false)).toBe(0x0010);

		for (const active of [1, 5, NaN, null, undefined]) {
			const packets = senecaMB.makeSetpointRequest(CommandType.SET_ERROR_BEEP, active);
			expect(packets).toHaveLength(1);
			expect(new DataView(packets[0]).getUint16(9, false)).toBe(2); // clear
			expect(new DataView(packets[0]).getUint16(11, false)).toBe(0x0010);
		}

		const read = new DataView(senecaMB.makeMainFlagsRequest());
		expect(read.getUint8(1)).toBe(3);
		expect(read.getUint16(2, false)).toBe(106);
		expect(read.getUint16(4, false)).toBe(1);

		expect(senecaMB.parseErrorBeep(withCrc("19 03 02 30 0f"))).toBe(true);
		expect(senecaMB.parseErrorBeep(withCrc("19 03 02 00 10"))).toBe(false);
		expect(() => senecaMB.parseErrorBeep(undefined)).toThrow();
		expect(() => senecaMB.parseErrorBeep(withCrc("19 03 00"))).toThrow();

		expect(senecaMB.validateSetpoints(CommandType.SET_ERROR_BEEP, 0)).toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ERROR_BEEP, 1)).toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ERROR_BEEP, 2)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ERROR_BEEP, NaN)).not.toBeNull();
	});

	test("Firmware version is read with the request captured on a real meter", () => {
		const request = utils.buf2hex(senecaMB.makeFirmwareVersion());
		const traces = testTraces.filter((t) => t.request === request);
		expect(traces.length).toBeGreaterThan(0);
		for (const trace of traces) {
			expect(senecaMB.parseFirmwareVersion(utils.hex2buf(trace.answer))).toBe("1.0.0.44");
		}
		expect(senecaMB.parseFirmwareVersion(withCrc("19 03 08 7f 00 01 00 00 2d 00 01"))).toBe("1.0.0.45");
		expect(() => senecaMB.parseFirmwareVersion(undefined)).toThrow();
		expect(() => senecaMB.parseFirmwareVersion(withCrc("19 03 02 7f 00"))).toThrow();
	});

	test("Every request fits in one Bluetooth packet", () => {
		const requests = [
			[CommandType.SET_ColdJunction, 1.25], [CommandType.SET_UThreshold_F, 2.5], [CommandType.SET_ShutdownDelay, 300],
			[CommandType.GEN_PulseTrain, 5, 10], [CommandType.GEN_Frequency, 100], [CommandType.GEN_LoadCell, 1.5],
			[CommandType.SET_Sensitivity_uS, 5]
		];
		for (const [type, setpoint, setpoint2] of requests) {
			for (const packet of senecaMB.makeSetpointRequest(type, setpoint, setpoint2)) {
				expect(packet.byteLength).toBeLessThanOrEqual(20);
			}
		}
	});

	test("Pulse counting reports rising edges as ON and falling edges as OFF", () => {
		// The meter gives the falling edges first (registers 150-151), then the rising edges (152-153)
		const meas = senecaMB.parseMeasure(withCrc("19 03 08 00 07 00 00 00 09 00 00"), CommandType.PulseTrain);
		expect(meas.Description).toBe("Pulse ON");
		expect(meas.Value).toBe(9);
		expect(meas.SecondaryDescription).toBe("Pulse OFF");
		expect(meas.SecondaryValue).toBe(7);
	});

	test("Short serial number and mode answers are rejected", () => {
		expect(() => senecaMB.parseSerialNumber(withCrc("19 03 02 00 01"))).toThrow();
		expect(() => senecaMB.parseCurrentMode(withCrc("19 03 00"), CommandType.NONE_UNKNOWN)).toThrow();
		expect(() => senecaMB.parseCurrentMode(withCrc("19 03 02 00 63"), CommandType.NONE_UNKNOWN)).toThrow("99");
	});

	test("Setpoints are validated", () => {
		expect(senecaMB.validateSetpoints(CommandType.GEN_V, 5)).toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.GEN_Frequency, 1000)).toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.GEN_Frequency, 0)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.GEN_Frequency, -5)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.GEN_Frequency, null)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.GEN_Frequency, senecaMB.MAX_GEN_FREQUENCY_HZ + 1)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.GEN_PulseTrain, 10, 100)).toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.GEN_PulseTrain, 10, null)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.GEN_PulseTrain, 10, NaN)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.GEN_PulseTrain, -1, 100)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_Uhigh, 5)).toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_Uhigh, 28)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_Ulow, -1)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.GEN_PulseTrain, 0x80000000, 100)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ShutdownDelay, 300)).toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ContinuityThreshold, 30)).toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ContinuityThreshold, 0)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ContinuityThreshold, NaN)).not.toBeNull();
		expect(senecaMB.makeSetpointRequest(CommandType.SET_ContinuityThreshold, 30)).toHaveLength(0);
		expect(senecaMB.validateSetpoints(CommandType.SET_ShutdownDelay, 0)).toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ShutdownDelay, senecaMB.MIN_POWER_OFF_DELAY_S)).toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ShutdownDelay, senecaMB.MAX_POWER_OFF_DELAY_S)).toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ShutdownDelay, 30)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ShutdownDelay, 3601)).not.toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ShutdownDelay, 70000)).not.toBeNull();
	});
});

describe("Public API helpers", () => {
	test("A command type given as a string is classified as the number", () => {
		expect(utils.isMeasurement(String(CommandType.Continuity))).toBe(true);
		expect(utils.isMeasurement(String(CommandType.V))).toBe(true);
		expect(utils.isSetting(String(CommandType.OFF))).toBe(true);
		expect(utils.isLibrarySetting(String(CommandType.SET_ContinuityThreshold))).toBe(true);
		expect(utils.isSetting(null)).toBe(false);
		expect(utils.isLibrarySetting(undefined)).toBe(false);
		expect(utils.Parse(CommandType, String(CommandType.GEN_V))).toBe(CommandType.GEN_V);
		expect(utils.Parse(MSC.State, MSC.State.IDLE)).toBe(MSC.State.IDLE);
	});

	test("Parse is exported", () => {
		expect(typeof MSC.Parse).toBe("function");
		expect(MSC.Parse(CommandType, 3)).toBe(CommandType.V);
		expect(MSC.Parse(CommandType, 99)).toBeNull();
	});
});
