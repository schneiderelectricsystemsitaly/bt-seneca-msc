import * as MSC from "../meterApi.js";
import * as bluetooth from "../bluetooth.js";
import FakeDevice from "./fakeDevice.js";
import * as senecaMB from "../senecaModbus.js";

const CommandType = MSC.CommandType;

// The real timings of the state machine are used here
jest.setTimeout(60 * 1000);
bluetooth.SetSimulation(false);

const device = new FakeDevice();
device.install();

const MODE_CHANGE = 1; // first value of a mode write on the CMD register
const CLEAR_AVG_MIN_MAX = 5;
const CLEAR_APPLIED_MS = 360; // longest time seen on a real meter (1.0.0.43) between the clear command and its effect

/**
 * Records the requests written to the meter until stop() is called
 */
function recordWrites() {
	const writes = [];
	let clearedAt = null; // time of the last clear of the statistics
	let readAfterClearMs = null; // time between this clear and the next reading of the measure
	const isClear = (r) => r.getUint8(1) === 16 && r.getUint16(2, false) === senecaMB.MSCRegisters.CMD
		&& r.getUint16(4, false) === 1 && r.getUint16(7, false) === CLEAR_AVG_MIN_MAX;
	device.intercept = (command) => {
		const request = new DataView(command);
		if (request.getUint8(1) === 16) {
			writes.push(request);
		}
		if (isClear(request)) {
			clearedAt = Date.now();
			readAfterClearMs = null;
		}
		else if (clearedAt != null && readAfterClearMs == null
			&& request.getUint8(1) === 3 && request.getUint16(2, false) === senecaMB.MSCRegisters.MinMeasure) {
			readAfterClearMs = Date.now() - clearedAt;
		}
		return false;
	};
	return {
		stop: () => { device.intercept = null; },
		modes: () => writes.filter((r) => [senecaMB.MSCRegisters.CMD, senecaMB.MSCRegisters.GEN_CMD].includes(r.getUint16(2, false))
			&& r.getUint16(4, false) === 2 && r.getUint16(7, false) === MODE_CHANGE).map((r) => r.getUint16(9, false)),
		clears: () => writes.filter(isClear).length,
		readAfterClearMs: () => readAfterClearMs,
		count: () => writes.length
	};
}

async function timedSimpleExecute(command) {
	const start = Date.now();
	const result = await MSC.SimpleExecute(command);
	return { result, elapsed: Date.now() - start };
}

describe("Commands that do not need a mode change", () => {
	beforeAll(async () => {
		device.delayMs = () => 10;
		expect(await MSC.Pair(true)).toBeTruthy();
	});

	afterAll(async () => {
		device.intercept = null;
		await MSC.Stop();
	});

	test("A first continuity command switches the meter OFF, then to its RTD mode", async () => {
		const rec = recordWrites();
		const { result } = await timedSimpleExecute(MSC.Command.CreateNoSP(CommandType.Continuity));
		rec.stop();
		expect(result.success).toBeTruthy();
		expect(rec.modes()).toEqual([CommandType.OFF, CommandType.Cu50_2W]);
		expect(device.mode).toBe(CommandType.Cu50_2W);
		expect((await MSC.GetState()).deviceMode).toBe(CommandType.Continuity);
	});

	test("Repeating the measurement mode writes no mode, and starts without waiting for the polling period", async () => {
		for (let i = 0; i < 5; i++) {
			const rec = recordWrites();
			const { result, elapsed } = await timedSimpleExecute(MSC.Command.CreateNoSP(CommandType.Continuity));
			rec.stop();
			expect(result.success).toBeTruthy();
			expect(rec.modes()).toEqual([]);
			expect(device.mode).toBe(CommandType.Cu50_2W);
			// A wait for the 750 ms polling period, or the OFF switch and its pause, would not fit
			expect(elapsed).toBeLessThan(600);
		}
		expect((await MSC.GetState()).deviceMode).toBe(CommandType.Continuity);
	});

	test("The continuity threshold sends nothing to the meter, which keeps measuring", async () => {
		const rec = recordWrites();
		const { result } = await timedSimpleExecute(MSC.Command.CreateOneSP(CommandType.SET_ContinuityThreshold, 50));
		rec.stop();
		expect(result.success).toBeTruthy();
		expect(rec.count()).toBe(0);
		expect(device.mode).toBe(CommandType.Cu50_2W);
		expect((await MSC.GetState()).deviceMode).toBe(CommandType.Continuity);
	});

	test("A mode changed outside the library is detected, and the mode is written again", async () => {
		device.mode = CommandType.V; // changed by another connection : the library still believes it is in continuity
		const rec = recordWrites();
		const { result } = await timedSimpleExecute(MSC.Command.CreateNoSP(CommandType.Continuity));
		rec.stop();
		expect(result.success).toBeTruthy();
		expect(rec.modes()).toEqual([CommandType.OFF, CommandType.Cu50_2W]);
		expect(device.mode).toBe(CommandType.Cu50_2W);
	});

	test("The RTD mode chosen explicitly is a mode change, not the continuity mode kept", async () => {
		const rec = recordWrites();
		const { result } = await timedSimpleExecute(MSC.Command.CreateNoSP(CommandType.Cu50_2W));
		rec.stop();
		expect(result.success).toBeTruthy();
		expect(rec.modes()).toEqual([CommandType.OFF, CommandType.Cu50_2W]);
		expect((await MSC.GetState()).deviceMode).toBe(CommandType.Cu50_2W);
	});

	test("Repeating a voltage measurement clears its statistics without writing the mode", async () => {
		let rec = recordWrites();
		const first = await MSC.Execute(MSC.Command.CreateNoSP(CommandType.V));
		rec.stop();
		expect(first.error).toBeFalsy();
		expect(rec.modes()).toEqual([CommandType.OFF, CommandType.V]);
		expect(rec.clears()).toBe(1);
		// The meter needs time to clear : read sooner, the minimum and maximum are those from before
		expect(rec.readAfterClearMs()).toBeGreaterThan(CLEAR_APPLIED_MS);

		rec = recordWrites();
		const { result, elapsed } = await timedSimpleExecute(MSC.Command.CreateNoSP(CommandType.V));
		rec.stop();
		expect(result.success).toBeTruthy();
		expect(rec.modes()).toEqual([]);
		expect(rec.clears()).toBe(1);
		expect(rec.readAfterClearMs()).toBeGreaterThan(CLEAR_APPLIED_MS);
		// No pause of 1 s before clearing the statistics : the mode did not change.
		// With it, and the wait after the clear, the command would take more than 1400 ms.
		expect(elapsed).toBeLessThan(1100);
	});

	test("Generation commands still switch the meter OFF before the setpoint", async () => {
		const rec = recordWrites();
		const first = await MSC.Execute(MSC.Command.CreateOneSP(CommandType.GEN_V, 5.0));
		const second = await MSC.Execute(MSC.Command.CreateOneSP(CommandType.GEN_V, 6.0));
		rec.stop();
		expect(first.error).toBeFalsy();
		expect(second.error).toBeFalsy();
		expect(rec.modes()).toEqual([CommandType.OFF, CommandType.GEN_V, CommandType.OFF, CommandType.GEN_V]);
	});
});
