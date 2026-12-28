import * as MSC from "../meterApi.js";
import * as bluetooth from "../bluetooth.js";
import FakeDevice from "./fakeDevice.js";
import { btState } from "../classes/APIState.js";

// The real timings of the state machine are used here
jest.setTimeout(60 * 1000);
bluetooth.SetSimulation(false);

const device = new FakeDevice();
device.install();

describe("Connection time", () => {
	afterAll(async () => {
		await MSC.Stop();
	});

	test("Connection steps follow each other without waiting for the polling period", async () => {
		device.delayMs = () => 10;
		const start = Date.now();
		expect(await MSC.Pair(true)).toBeTruthy();
		const elapsed = Date.now() - start;

		// Three steps : with one 750 ms period after each, and the former pauses, it took about 3 s
		expect(elapsed).toBeLessThan(1500);
		const state = await MSC.GetState();
		expect(state.ready).toBeTruthy();
		expect(state.deviceFirmware).toBe("1.0.0.44");
	});

	test("Reconnection after a lost link is fast too", async () => {
		// As the browser does on a GATT disconnection
		device.gatt.connected = false;
		btState.state = MSC.State.DEVICE_PAIRED;
		const start = Date.now();
		while ((await MSC.GetState()).status !== MSC.State.IDLE) {
			await new Promise((resolve) => setTimeout(resolve, 20));
			expect(Date.now() - start).toBeLessThan(5000);
		}
		// One polling period at most before the reconnection starts, then no pause between the steps
		expect(Date.now() - start).toBeLessThan(1500);
	});
});
