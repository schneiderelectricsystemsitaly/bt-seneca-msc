const MSC = require("../meterApi");
const modbus = require("../modbusRtu");
const senecaMB = require("../senecaModbus");
const utils = require("../utils");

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

	test("Shutdown delay is written as one register", () => {
		const packets = senecaMB.makeSetpointRequest(CommandType.SET_ShutdownDelay, 300);
		expect(packets.length).toBe(1);
		const request = new DataView(packets[0]);
		expect(request.getUint16(2, false)).toBe(senecaMB.MSCRegisters.PowerOffDelay);
		expect(request.getUint16(4, false)).toBe(1);
		expect(request.getUint16(7, false)).toBe(300);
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
		expect(senecaMB.validateSetpoints(CommandType.SET_ShutdownDelay, 300)).toBeNull();
		expect(senecaMB.validateSetpoints(CommandType.SET_ShutdownDelay, 70000)).not.toBeNull();
	});
});

describe("Public API helpers", () => {
	test("Parse is exported", () => {
		expect(typeof MSC.Parse).toBe("function");
		expect(MSC.Parse(CommandType, 3)).toBe(CommandType.V);
		expect(MSC.Parse(CommandType, 99)).toBeNull();
	});
});
