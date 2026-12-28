import * as MSC from "../meterApi.js";
import * as bluetooth from "../bluetooth.js";
import FakeDevice from "./fakeDevice.js";
import { btState } from "../classes/APIState.js";

// The real pairing and state machine are used here
jest.setTimeout(60 * 1000);
bluetooth.SetSimulation(false);

const device = new FakeDevice();

/**
 * Installs a browser Bluetooth API which records whether the device chooser was requested
 * before the calling function returned, which is the strictest reading of "during a user gesture".
 * @param {object} options getDevices : also provide this function, reject : error of requestDevice
 * @returns {object} gesture.active is set by the test around the call, gesture.inGesture is the record
 */
function installBluetooth(options = {}) {
	const gesture = { active: false, inGesture: null, requests: 0 };
	const api = {
		getAvailability: async () => true,
		requestDevice: async () => {
			gesture.requests++;
			gesture.inGesture = gesture.active;
			if (options.reject != null)
				throw options.reject;
			return device;
		}
	};
	if (options.getDevices) {
		api.getDevices = async () => [];
	}
	Object.defineProperty(global.navigator, "bluetooth", { configurable: true, value: api });
	return gesture;
}

/**
 * Calls Pair() as a click handler does : the gesture ends when the handler returns
 */
function pairInGesture(gesture, forceSelection) {
	gesture.active = true;
	const result = MSC.Pair(forceSelection);
	gesture.active = false;
	return result;
}

describe("Pairing", () => {
	afterEach(async () => {
		await MSC.Stop();
		device.viewPadding = 0;
	});

	test("The device chooser is requested inside the user gesture", async () => {
		const gesture = installBluetooth({ getDevices: true });
		expect(await pairInGesture(gesture, true)).toBeTruthy();
		expect(gesture.inGesture).toBe(true);
		expect((await MSC.GetState()).lastError).toBe("");
	});

	test("Also without a list of the permitted devices, when the selection is not forced", async () => {
		const gesture = installBluetooth();
		expect(await pairInGesture(gesture, false)).toBeTruthy();
		expect(gesture.inGesture).toBe(true);
	});

	test("Pair() after an error requests the chooser inside the gesture too", async () => {
		const cancelled = new Error("User cancelled the requestDevice() chooser.");
		cancelled.name = "NotFoundError";
		installBluetooth({ reject: cancelled });
		const first = MSC.Pair(true);
		// The state machine stays in error until its next tick
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(btState.state).toBe(MSC.State.ERROR);
		expect((await MSC.GetState()).lastError).toBe("NotFoundError: User cancelled the requestDevice() chooser.");

		const gesture = installBluetooth();
		expect(await pairInGesture(gesture, true)).toBeTruthy();
		expect(gesture.inGesture).toBe(true);
		expect(gesture.requests).toBe(1);
		expect(await first).toBeTruthy();
		expect((await MSC.GetState()).lastError).toBe("");
	});

	test("A browser without Web Bluetooth is reported", async () => {
		Object.defineProperty(global.navigator, "bluetooth", { configurable: true, value: undefined });
		expect(await MSC.Pair(true)).toBeFalsy();
		const state = await MSC.GetState();
		expect(state.lastError).toBe(bluetooth.BLUETOOTH_UNSUPPORTED);
		expect(JSON.parse(await MSC.GetStateJSON()).lastError).toBe(bluetooth.BLUETOOTH_UNSUPPORTED);
	});

	test("A failed connection to the meter is reported, then cleared when it succeeds", async () => {
		installBluetooth();
		const connect = device.gatt.connect;
		device.gatt.connect = async () => { throw new Error("Connection attempt failed."); };
		const pairing = MSC.Pair(true);
		await new Promise((resolve) => setTimeout(resolve, 100));
		expect((await MSC.GetState()).lastError).toBe("Connection attempt failed.");

		// The state machine retries by itself
		device.gatt.connect = connect;
		expect(await pairing).toBeTruthy();
		expect((await MSC.GetState()).lastError).toBe("");
	});

	test("Notifications delivered as a part of a larger buffer are read correctly", async () => {
		installBluetooth();
		device.viewPadding = 3;
		device.fragments = 2;
		expect(await MSC.Pair(true)).toBeTruthy();
		device.fragments = 1;
		const state = await MSC.GetState();
		expect(state.deviceFirmware).toBe("1.0.0.44");
		expect(btState.stats["modbus_errors"]).toBe(0);
	});
});
