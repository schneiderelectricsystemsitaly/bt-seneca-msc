/**
 * Test helper : a Web Bluetooth device answering as a Seneca MSC, with controllable timings.
 * The answers are the registered traces used by the simulation mode.
 */
import * as bluetooth from "../bluetooth.js";
import * as modbus from "../modbusRtu.js";
import * as senecaMB from "../senecaModbus.js";
import * as constants from "../constants.js";

class FakeDevice {
	constructor() {
		this.name = "MSC-TEST";
		this.mode = constants.CommandType.OFF; // mode of the meter, kept between the commands
		this.requests = 0;
		this.silentRequests = 0; // number of next requests left without answer
		this.fragments = 1; // number of notifications used for each answer
		this.fragmentDelayMs = 0; // delay between two notifications of the same answer
		this.delayMs = () => 10; // delay before the answer to a request
		this.viewPadding = 0; // bytes around each notification in its buffer, as some Web Bluetooth providers deliver them
		this.intercept = null; // function(command) returning true if the request must stay without answer
		this.listener = null;

		const device = this;
		const charWrite = {
			writeValueWithoutResponse: async (command) => device.onRequest(command)
		};
		const charRead = {
			addEventListener: (type, listener) => { device.listener = listener; },
			startNotifications: async () => { },
			stopNotifications: async () => { }
		};
		const service = {
			getCharacteristic: async (uuid) => uuid.startsWith("0003cdd2") ? charWrite : charRead
		};
		this.gatt = {
			connected: false,
			connect: async () => { device.gatt.connected = true; return device.gatt; },
			disconnect: () => { device.gatt.connected = false; },
			getPrimaryService: async () => service
		};
	}

	addEventListener() { }
	removeEventListener() { }

	onRequest(command) {
		this.requests++;
		if (this.intercept != null && this.intercept(command)) {
			return;
		}
		if (this.silentRequests > 0) {
			this.silentRequests--;
			return;
		}
		const answer = this.answerTo(command);
		const size = Math.ceil(answer.byteLength / this.fragments);
		let delay = this.delayMs(this.requests);
		for (let offset = 0; offset < answer.byteLength; offset += size) {
			const part = answer.slice(offset, offset + size);
			// The view covers the answer only, between other bytes of a larger buffer
			const padded = new Uint8Array(part.byteLength + 2 * this.viewPadding).fill(0xEE);
			padded.set(new Uint8Array(part), this.viewPadding);
			const value = new DataView(padded.buffer, this.viewPadding, part.byteLength);
			setTimeout(() => {
				if (this.listener != null)
					this.listener({ target: { value: value } });
			}, delay);
			delay += this.fragmentDelayMs;
		}
	}

	/**
	 * @param {ArrayBuffer} command modbus request
	 * @returns {ArrayBuffer} modbus answer of the meter
	 */
	answerTo(command) {
		const request = new DataView(command);
		const fc = request.getUint8(1);
		const register = request.getUint16(2, false);

		// The meter remembers the last mode written
		if (fc === 16 && (register === senecaMB.MSCRegisters.CMD || register === senecaMB.MSCRegisters.GEN_CMD)
			&& request.getUint16(4, false) === 2 && request.getUint16(7, false) === 1) {
			this.mode = request.getUint16(9, false);
		}
		if (fc === 3 && register === senecaMB.MSCRegisters.CurrentMode) {
			const answer = new DataView(new ArrayBuffer(7));
			answer.setUint8(0, modbus.SENECA_MB_SLAVE_ID);
			answer.setUint8(1, 3);
			answer.setUint8(2, 2);
			answer.setUint16(3, this.mode, false);
			answer.setUint16(5, modbus.crc16(new Uint8Array(answer.buffer, 0, 5)), true);
			return answer.buffer;
		}
		return bluetooth.fakeResponse(command);
	}

	/**
	 * Makes this device the one found by the browser
	 */
	install() {
		const device = this;
		Object.defineProperty(global.navigator, "bluetooth", {
			configurable: true,
			value: {
				getAvailability: async () => true,
				getDevices: async () => [],
				requestDevice: async () => device
			}
		});
	}
}

export default FakeDevice;
