import * as MSC from "../meterApi.js";
import * as bluetooth from "../bluetooth.js";
import FakeDevice from "./fakeDevice.js";
import * as senecaMB from "../senecaModbus.js";
import { btState } from "../classes/APIState.js";

const CommandType = MSC.CommandType;

// The real timings of the state machine are used here : these tests are slow.
jest.setTimeout(180 * 1000);
bluetooth.SetSimulation(false);

const device = new FakeDevice();
device.install();

/**
 * Deterministic variable delays, to keep the test reproducible
 * @param {number} min ms
 * @param {number} max ms
 */
function variableDelays(min, max) {
	let seed = 12345;
	return () => {
		seed = (seed * 1103515245 + 12345) % 2147483648;
		return min + (seed % (max - min + 1));
	};
}

describe("Device answering with real life timings", () => {
	afterAll(async () => {
		await MSC.Stop();
	});

	test("Pairing succeeds with variable answer delays", async () => {
		device.delayMs = variableDelays(5, 400);
		expect(await MSC.Pair(true)).toBeTruthy();
		const state = await MSC.GetState();
		expect(state.ready).toBeTruthy();
		expect(state.deviceName).toBe("MSC-TEST");
	});

	test("Commands succeed with variable answer delays", async () => {
		device.delayMs = variableDelays(5, 400);
		for (const command of [
			MSC.Command.CreateNoSP(CommandType.V),
			MSC.Command.CreateOneSP(CommandType.GEN_V, 5.0),
			MSC.Command.CreateNoSP(CommandType.PT100_2W),
			MSC.Command.CreateOneSP(CommandType.GEN_mA_active, 12.0)]) {
			const result = await MSC.Execute(command);
			expect(result.pending).toBeFalsy();
			expect(result.error).toBeFalsy();
			expect((await MSC.GetState()).deviceMode).toBe(command.type);
		}
	});

	test("Commands succeed with slow answers split in several notifications", async () => {
		device.delayMs = variableDelays(800, 1500);
		device.fragments = 3;
		device.fragmentDelayMs = 120;
		const result = await MSC.Execute(MSC.Command.CreateNoSP(CommandType.mV));
		expect(result.pending).toBeFalsy();
		expect(result.error).toBeFalsy();

		const simple = await MSC.SimpleExecute(MSC.Command.CreateOneSP(CommandType.GEN_V, 2.0));
		// 5 s are not enough for a meter this slow : the result is a clean failure
		expect(simple.success).toBeFalsy();
		device.fragments = 1;
		device.fragmentDelayMs = 0;
	});

	test("Command succeeds when the meter misses one request", async () => {
		device.delayMs = () => 50;
		// Let the previous command finish before
		await MSC.Execute(MSC.Command.CreateNoSP(CommandType.V));

		const before = (await MSC.GetState()).stats["modbus_errors"];
		device.silentRequests = 1;
		const result = await MSC.Execute(MSC.Command.CreateOneSP(CommandType.GEN_V, 3.0));
		expect(result.pending).toBeFalsy();
		expect(result.error).toBeFalsy();
		const state = await MSC.GetState();
		expect(state.stats["modbus_errors"]).toBeGreaterThan(before);
		expect(state.deviceMode).toBe(CommandType.GEN_V);
	});

	test("Command succeeds when one answer comes too late", async () => {
		let late = true;
		device.delayMs = () => {
			if (late) {
				late = false;
				return bluetooth.RESPONSE_TIMEOUT_MS + 1500;
			}
			return 50;
		};
		const result = await MSC.Execute(MSC.Command.CreateNoSP(CommandType.mA_passive));
		expect(result.pending).toBeFalsy();
		expect(result.error).toBeFalsy();
		expect((await MSC.GetState()).deviceMode).toBe(CommandType.mA_passive);
	});

	test("Measure and setpoint are never null when the connection drops during a reading", async () => {
		device.delayMs = () => 50;
		for (const command of [MSC.Command.CreateNoSP(CommandType.V), MSC.Command.CreateOneSP(CommandType.GEN_V, 4.0)]) {
			expect((await MSC.Execute(command)).error).toBeFalsy();

			// As the browser does on a disconnection, while the meter is asked for its values
			let drops = 2;
			device.intercept = (request) => {
				const register = new DataView(request).getUint16(2, false);
				const reading = (register === senecaMB.MSCRegisters.MinMeasure || register === senecaMB.MSCRegisters.VoltageSetpoint);
				if (reading && new DataView(request).getUint8(1) === 3 && drops > 0) {
					drops--;
					btState.state = MSC.State.DEVICE_PAIRED;
					return true;
				}
				return false;
			};

			const end = new Date().getTime() + 8000;
			while (new Date().getTime() < end) {
				const state = await MSC.GetState();
				expect(state.lastMeasure).not.toBeNull();
				expect(state.lastSetpoint).not.toBeNull();
				expect(typeof state.lastMeasure.Value).toBe("number");
				expect(typeof state.lastSetpoint.Value).toBe("number");
				await new Promise((resolve) => setTimeout(resolve, 50));
			}
			expect(drops).toBe(0);
			device.intercept = null;

			const simple = await MSC.SimpleExecute(command);
			expect(simple.success).toBeTruthy();
			expect(typeof simple.value).toBe("number");
		}
	});

	test("Command waits for a silent meter and is executed when it answers again", async () => {
		device.delayMs = () => 50;
		device.silentRequests = 100000;

		// SimpleExecute gives up after its own timeout, without blocking
		const simple = await MSC.SimpleExecute(MSC.Command.CreateOneSP(CommandType.GEN_V, 1.0));
		expect(simple.success).toBeFalsy();

		// Execute keeps the command until the meter is back, as it always did
		const command = MSC.Command.CreateOneSP(CommandType.GEN_V, 1.5);
		let done = false;
		const pending = MSC.Execute(command).then((result) => { done = true; return result; });
		await new Promise((resolve) => setTimeout(resolve, 15000));
		expect(done).toBeFalsy();
		expect((await MSC.GetState()).ready).toBeFalsy();

		device.silentRequests = 0;
		const result = await pending;
		expect(result.pending).toBeFalsy();
		expect(result.error).toBeFalsy();
		const state = await MSC.GetState();
		expect(state.deviceMode).toBe(CommandType.GEN_V);
		expect(state.lastSetpoint).not.toBeNull();
	});

	test("Stop returns while the meter is silent", async () => {
		device.silentRequests = 1000;
		const started = new Date().getTime();
		expect(await MSC.Stop()).toBeTruthy();
		expect(new Date().getTime() - started).toBeLessThan(2 * bluetooth.RESPONSE_TIMEOUT_MS);
		expect((await MSC.GetState()).ready).toBeFalsy();
		device.silentRequests = 0;
	});
});
