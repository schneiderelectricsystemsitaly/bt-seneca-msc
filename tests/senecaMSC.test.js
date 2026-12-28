import * as MSC from "../meterApi.js";
import { SenecaMSC } from "../classes/SenecaMSC.js";
import * as utils from "../utils.js";
import * as modbus from "../modbusRtu.js";
import { btState } from "../classes/APIState.js";

const constants = { CommandType: MSC.CommandType };

describe("Answers lost while reading the meter", () => {
	const QUALITY_OK = utils.hex2buf("19 03 02 00 00 98 46");

	/**
	 * Meter answering the status request, then loosing the connection : SendAndResponse returns nothing
	 */
	function meterLoosingSecondAnswer() {
		let count = 0;
		return new SenecaMSC(async () => (count++ === 0) ? QUALITY_OK : undefined);
	}

	test("Lost measure is an error, never a null measure", async () => {
		await expect(meterLoosingSecondAnswer().getMeasures(constants.CommandType.V)).rejects.toThrow();
	});

	test("Lost setpoint is an error, never a null setpoint", async () => {
		await expect(meterLoosingSecondAnswer().getSetpoints(constants.CommandType.GEN_V)).rejects.toThrow();
	});
});

describe("Continuity", () => {

	/**
	 * Builds a FC3 answer of the meter, with its CRC
	 */
	function answer(fill) {
		const size = fill.byteLength;
		const buf = new ArrayBuffer(3 + size + 2);
		const dv = new DataView(buf);
		dv.setUint8(0, modbus.SENECA_MB_SLAVE_ID);
		dv.setUint8(1, 3);
		dv.setUint8(2, size);
		new Uint8Array(buf).set(new Uint8Array(fill.buffer), 3);
		dv.setUint16(3 + size, modbus.crc16(new Uint8Array(buf.slice(0, -2))), true);
		return buf;
	}

	/**
	 * Meter in the RTD mode used for continuity, reading the given resistance
	 * @param {boolean} outOfRange error flag of the meter (temperature out of the RTD range)
	 * @param {number} ohms resistance read
	 */
	function meterReading(outOfRange, ohms) {
		const status = new DataView(new ArrayBuffer(2));
		status.setUint16(0, outOfRange ? (1 << 13) : 0, false);
		const values = new DataView(new ArrayBuffer(8));
		modbus.setFloat32LEBS(values, 0, -224.3);
		modbus.setFloat32LEBS(values, 4, ohms);
		let count = 0;
		return new SenecaMSC(async () => (count++ === 0) ? answer(status) : answer(values));
	}

	test("Short circuit is a continuity without error, even if the meter flags the range", async () => {
		const meas = await meterReading(true, 0.2).getMeasures(constants.CommandType.Continuity);
		expect(meas.Value).toBe(1);
		expect(meas.SecondaryValue).toBeCloseTo(0.2);
		expect(meas.error).toBe(false);
	});

	test("Open circuit is no continuity, without error", async () => {
		const meas = await meterReading(true, 400).getMeasures(constants.CommandType.Continuity);
		expect(meas.Value).toBe(0);
		expect(meas.error).toBe(false);
	});

	test("A resistance that is not a number is an error and no continuity", async () => {
		const meas = await meterReading(false, NaN).getMeasures(constants.CommandType.Continuity);
		expect(meas.Value).toBe(0);
		expect(meas.error).toBe(true);
	});

	test("The threshold is a setting of the library, nothing is sent to the meter", async () => {
		const sent = jest.fn();
		const meter = new SenecaMSC(sent);
		try {
			expect((await meterReading(false, 40).getMeasures(constants.CommandType.Continuity)).Value).toBe(1);

			expect(await meter.writeSetpoints(constants.CommandType.SET_ContinuityThreshold, 30)).toBe(0);
			expect(sent).not.toHaveBeenCalled();
			expect((await meterReading(false, 40).getMeasures(constants.CommandType.Continuity)).Value).toBe(0);
			expect((await meterReading(false, 20).getMeasures(constants.CommandType.Continuity)).Value).toBe(1);

			// Unusable values keep the previous threshold
			for (const bad of [0, -5, NaN, undefined, "30"]) {
				expect(await meter.writeSetpoints(constants.CommandType.SET_ContinuityThreshold, bad)).toBe(0);
				expect(btState.continuityThreshold).toBe(30);
			}
		} finally {
			btState.continuityThreshold = 75;
		}
	});

	test("Other modes still report the error flag of the meter", async () => {
		const meas = await meterReading(true, 0.2).getMeasures(constants.CommandType.Cu50_2W);
		expect(meas.error).toBe(true);
	});
});
