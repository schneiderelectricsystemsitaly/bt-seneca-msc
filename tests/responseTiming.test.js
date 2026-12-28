import * as bluetooth from "../bluetooth.js";
import * as modbus from "../modbusRtu.js";
import * as senecaMB from "../senecaModbus.js";
import * as utils from "../utils.js";
import * as constants from "../constants.js";
import { btState } from "../classes/APIState.js";

const TIMEOUT_MS = bluetooth.RESPONSE_TIMEOUT_MS;
const MODE_REQUEST = senecaMB.makeCurrentMode();
const MODE_ANSWER = "19 03 02 00 64 99 ad"; // mode OFF
const SERIAL_ANSWER = "19 03 04 5f 43 3a 90 93 3e";
const WRITE_REQUEST = senecaMB.makeModeRequest(constants.CommandType.OFF);
const WRITE_ANSWER = "19 10 00 6b 00 02 33 cc";

/**
 * Simulates the notification of some bytes by the meter
 * @param {string} hex
 */
function notify(hex) {
	bluetooth.handleNotifications({ target: { value: new DataView(utils.hex2buf(hex)) } });
}

/**
 * Makes the meter answer to the next request
 * @param {Array} schedule list of [delay in ms since the request, hex bytes notified]
 */
function meterAnswers(schedule) {
	btState.charWrite = {
		writeValueWithoutResponse: async () => {
			for (const [delay, hex] of schedule) {
				setTimeout(() => notify(hex), delay);
			}
		}
	};
}

/**
 * Sends a request and lets the time pass
 * @returns {Promise} outcome of the request : {answer} or {error}
 */
async function send(request, elapsedMs) {
	const outcome = bluetooth.SendAndResponse(request).then(
		(answer) => ({ answer: utils.buf2hex(answer) }),
		(error) => ({ error: error }));
	await elapse(elapsedMs);
	return outcome;
}

/**
 * Lets the fake time pass, running timers and promises on the way
 * @param {number} ms
 */
async function elapse(ms) {
	for (let t = 0; t < ms; t += 5) {
		jest.advanceTimersByTime(5);
		for (let i = 0; i < 10; i++) await Promise.resolve();
	}
}

describe("Timing of the answers from the meter", () => {
	beforeEach(() => {
		jest.useFakeTimers();
		bluetooth.SetSimulation(false);
		btState.state = constants.State.BUSY;
		btState.response = null;
	});

	afterEach(() => {
		jest.useRealTimers();
		btState.state = constants.State.NOT_CONNECTED;
		btState.charWrite = null;
		btState.response = null;
	});

	test.each([0, 20, 150, 400, 1000, 2500, TIMEOUT_MS - 200])("Answer after %i ms is returned", async (delay) => {
		meterAnswers([[delay, MODE_ANSWER]]);
		const outcome = await send(MODE_REQUEST, delay + 100);
		expect(outcome.answer).toBe(MODE_ANSWER);
		expect(senecaMB.parseCurrentMode(utils.hex2buf(outcome.answer), 0)).toBe(constants.CommandType.OFF);
	});

	test("Answer is not returned before it arrives", async () => {
		meterAnswers([[1000, MODE_ANSWER]]);
		let settled = false;
		const pending = bluetooth.SendAndResponse(MODE_REQUEST).then(() => { settled = true; });
		await elapse(900);
		expect(settled).toBeFalsy();
		await elapse(200);
		await pending;
		expect(settled).toBeTruthy();
	});

	test("Missing answer is a modbus error after the timeout", async () => {
		meterAnswers([]);
		const outcome = await send(MODE_REQUEST, TIMEOUT_MS + 200);
		expect(outcome.error).toBeInstanceOf(modbus.ModbusError);
	});

	test("Answer arriving after the timeout is too late", async () => {
		meterAnswers([[TIMEOUT_MS + 1000, MODE_ANSWER]]);
		const outcome = await send(MODE_REQUEST, TIMEOUT_MS + 200);
		expect(outcome.error).toBeInstanceOf(modbus.ModbusError);
	});

	test("Late answer to a previous request is not taken for the answer to the next one", async () => {
		// The mode request times out, its answer arrives while the next request is waiting
		meterAnswers([[TIMEOUT_MS + 300, MODE_ANSWER]]);
		const first = await send(MODE_REQUEST, TIMEOUT_MS + 200);
		expect(first.error).toBeInstanceOf(modbus.ModbusError);

		btState.charWrite.writeValueWithoutResponse = async () => {
			setTimeout(() => notify(SERIAL_ANSWER), 400);
		};
		const second = await send(senecaMB.makeSerialNumber(), 600);
		expect(second.answer).toBe(SERIAL_ANSWER);
	});

	test("Late answer to a previous write is not taken for the answer to a read", async () => {
		meterAnswers([[50, WRITE_ANSWER], [300, MODE_ANSWER]]);
		const outcome = await send(MODE_REQUEST, 500);
		expect(outcome.answer).toBe(MODE_ANSWER);
	});

	test("Answer to another write is not taken for the confirmation of this one", async () => {
		meterAnswers([[50, "19 10 00 d4 00 02 02 11"], [300, WRITE_ANSWER]]);
		const outcome = await send(WRITE_REQUEST, 500);
		expect(outcome.answer).toBe(WRITE_ANSWER);
		expect(modbus.parseFC16checked(utils.hex2buf(outcome.answer), 2)).toBeTruthy();
	});

	test("Answer split in notifications close to each other is reassembled", async () => {
		meterAnswers([[100, "19 03 04 5f"], [110, "43 3a 90"], [120, "93 3e"]]);
		const outcome = await send(senecaMB.makeSerialNumber(), 300);
		expect(outcome.answer).toBe(SERIAL_ANSWER);
	});

	test("Answer split in notifications far from each other is reassembled", async () => {
		meterAnswers([[100, "19"], [400, "03 04 5f 43"], [900, "3a 90 93"], [1500, "3e"]]);
		const outcome = await send(senecaMB.makeSerialNumber(), 1700);
		expect(outcome.answer).toBe(SERIAL_ANSWER);
	});

	test("Write confirmation split in two notifications is reassembled", async () => {
		meterAnswers([[100, "19 10 00 6b"], [350, "00 02 33 cc"]]);
		const outcome = await send(WRITE_REQUEST, 500);
		expect(outcome.answer).toBe(WRITE_ANSWER);
	});

	test("Answer never completed is an error, not a truncated answer", async () => {
		meterAnswers([[100, "19 03 04 5f"]]);
		const outcome = await send(senecaMB.makeSerialNumber(), TIMEOUT_MS + 200);
		expect(outcome.error).toBeInstanceOf(modbus.ModbusError);
	});

	test("Modbus exception from the meter is returned at once", async () => {
		meterAnswers([[100, "19 83 02 d1 30"]]);
		const outcome = await send(MODE_REQUEST, 300);
		expect(outcome.answer).toBe("19 83 02 d1 30");
		expect(() => modbus.parseFC3(utils.hex2buf(outcome.answer))).toThrow(modbus.ModbusError);
	});

	test("Waiting stops when the connection is lost", async () => {
		meterAnswers([]);
		const pending = send(MODE_REQUEST, 500);
		setTimeout(() => { btState.state = constants.State.DEVICE_PAIRED; }, 200);
		const outcome = await pending;
		expect(outcome.error).toBeUndefined();
		expect(outcome.answer).toBe("");
	});
});
