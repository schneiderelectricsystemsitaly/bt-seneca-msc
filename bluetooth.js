/**
 *  Bluetooth handling module, including main state machine loop.
 *  This module interacts with browser for bluetooth comunications and pairing, and with SenecaMSC object.
 */

import * as APIState from "./classes/APIState.js";
import log from "loglevel";
import * as constants from "./constants.js";
import * as utils from "./utils.js";
import * as senecaModule from "./classes/SenecaMSC.js";
import * as senecaMB from "./senecaModbus.js";
import * as modbus from "./modbusRtu.js";
import * as testData from "./modbusTestData.js";

const btState = APIState.btState;
const State = constants.State;
const CommandType = constants.CommandType;
const ResultCode = constants.ResultCode;
let simulation = false;
let simulatedFlags = 0x0001; // main flags of the simulated meter
const logging = false;

const RESPONSE_TIMEOUT_MS = 5000; // Give up waiting for a modbus answer after this delay
const MAX_COMMAND_ATTEMPTS = 3; // A failing command is reported in error after this number of attempts
const MAX_REFRESH_ATTEMPTS = 3; // Readings of the meter state after a command, before giving up
const NOTIFICATIONS_TIMEOUT_MS = 3000; // Do not wait longer for the browser to confirm notifications
const BLUETOOTH_UNSUPPORTED = "Web Bluetooth is not supported by this browser"; // lastError without navigator.bluetooth
let failedCommand = null; // Last command which failed, and how many times
let failedAttempts = 0;
let endPause = null; // Ends the pause of the state machine between two ticks, while it waits
/*
 * Bluetooth constants
 */
const BlueToothMSC = {
	ServiceUuid: "0003cdd0-0000-1000-8000-00805f9b0131", // bluetooth modbus RTU service for Seneca MSC
	ModbusAnswerUuid: "0003cdd1-0000-1000-8000-00805f9b0131",     // modbus RTU answers
	ModbusRequestUuid: "0003cdd2-0000-1000-8000-00805f9b0131"    // modbus RTU requests
};


const ANSWER_PARTIAL = 0; // more bytes are expected
const ANSWER_COMPLETE = 1; // can be returned to the caller
const ANSWER_FOREIGN = 2; // complete, but it answers another request

/**
 * Checks what has been received so far against the request sent.
 * An answer may come in several notifications, or belong to an earlier request which timed out.
 * @param {ArrayBuffer} command modbus RTU request sent
 * @param {ArrayBuffer} response bytes received so far
 * @returns {number} ANSWER_PARTIAL, ANSWER_COMPLETE or ANSWER_FOREIGN
 */
function checkAnswer(command, response) {
	const req = new Uint8Array(command);
	const ans = new Uint8Array(response);

	if (ans.length < 3)
		return ANSWER_PARTIAL;

	const fc = ans[1];
	if (ans[0] !== req[0] || (fc !== 3 && fc !== 16)) {
		// Wrong slave, modbus exception or unexpected content : the parsers will report it
		return ANSWER_COMPLETE;
	}
	if (fc !== req[1])
		return ANSWER_FOREIGN;

	if (fc === 3) {
		const registers = (req[4] << 8) + req[5];
		if (ans[2] !== registers * 2)
			return ANSWER_FOREIGN;
		return (ans.length >= 5 + ans[2]) ? ANSWER_COMPLETE : ANSWER_PARTIAL;
	}

	// FC16 answers repeat the address and the number of registers of the request
	for (let i = 2; i < Math.min(ans.length, 6); i++) {
		if (ans[i] !== req[i])
			return ANSWER_FOREIGN;
	}
	return (ans.length >= 8) ? ANSWER_COMPLETE : ANSWER_PARTIAL;
}

/**
 * Send the message using Bluetooth and wait for an answer
 * May throw ModbusError if the meter does not answer in time
 * @param {ArrayBuffer} command modbus RTU packet to send
 * @returns {ArrayBuffer} the modbus RTU answer
 */
async function SendAndResponse(command) {

	if (command == null)
		return null;

	log.debug(">> " + utils.buf2hex(command));

	btState.response = null;
	btState.stats["requests"]++;

	const startTime = new Date().getTime();
	if (simulation) {
		btState.response = fakeResponse(command);
		await utils.sleep(5);
	}
	else {
		await btState.charWrite.writeValueWithoutResponse(command);
		while (btState.state === State.METER_INITIALIZING ||
			btState.state === State.BUSY) {
			if (btState.response != null) {
				const status = checkAnswer(command, btState.response);
				if (status === ANSWER_COMPLETE) break;
				if (status === ANSWER_FOREIGN) {
					log.warn("Ignoring an answer to another request: " + utils.buf2hex(btState.response));
					btState.response = null;
				}
			}
			if (new Date().getTime() - startTime > RESPONSE_TIMEOUT_MS) {
				throw new modbus.ModbusError("No answer from meter after " + RESPONSE_TIMEOUT_MS + " ms", 0);
			}
			await new Promise(resolve => setTimeout(resolve, 35));
		}
	}

	const endTime = new Date().getTime();

	const answer = btState.response?.slice();
	btState.response = null;

	// Log the packets
	if (logging) {
		const packet = { "request": utils.buf2hex(command), "answer": utils.buf2hex(answer) };
		let packets = window.localStorage.getItem("ModbusRTUtrace");
		if (packets == null) {
			packets = []; // initialize array
		}
		else {
			packets = JSON.parse(packets); // Restore the json persisted object
		}
		packets.push(packet); // Add the new object
		window.localStorage.setItem("ModbusRTUtrace", JSON.stringify(packets));
	}

	btState.stats["responseTime"] = Math.round((1.0 * btState.stats["responseTime"] * (btState.stats["responses"] % 500) + (endTime - startTime)) / ((btState.stats["responses"] % 500) + 1));
	btState.stats["lastResponseTime"] = Math.round(endTime - startTime) + " ms";
	btState.stats["responses"]++;

	return answer;
}

const senecaMSC = new senecaModule.SenecaMSC(SendAndResponse);

// State reached by each step of the connection when it succeeds
const CONNECTION_STEPS = {
	[State.NOT_CONNECTED]: State.DEVICE_PAIRED,
	[State.DEVICE_PAIRED]: State.METER_INIT,
	[State.METER_INIT]: State.IDLE
};

/**
 * Main loop of the meter handler.
 * */
async function stateMachine() {
	let nextAction;
	const DELAY_MS = (simulation ? 20 : 750); // Update the status every X ms.
	const TIMEOUT_MS = (simulation ? 1000 : 30000); // Give up some operations after X ms.
	btState.started = true;

	log.debug("Current state:" + btState.state);

	// Consecutive state counted. Can be used to timeout.
	if (btState.state === btState.prev_state) {
		btState.state_cpt++;
	} else {
		btState.state_cpt = 0;
	}

	// Stop request from API
	if (btState.stopRequest) {
		btState.state = State.STOPPING;
	}

	log.debug("State:" + btState.state);
	switch (btState.state) {
	case State.NOT_CONNECTED: // initial state on Start()
		if (simulation) {
			nextAction = fakePairDevice;
		} else {
			nextAction = btPairDevice;
		}
		break;
	case State.CONNECTING: // waiting for connection to complete
		nextAction = undefined;
		break;
	case State.DEVICE_PAIRED: // connection complete, acquire meter state
		if (simulation) {
			nextAction = fakeSubscribe;
		} else {
			nextAction = btSubscribe;
		}
		break;
	case State.SUBSCRIBING: // waiting for Bluetooth interfaces
		nextAction = undefined;
		if (btState.state_cpt > Math.floor(TIMEOUT_MS / DELAY_MS)) {
			// Timeout, try to resubscribe
			log.warn("Timeout in SUBSCRIBING");
			btState.state = State.DEVICE_PAIRED;
			btState.state_cpt = 0;
		}
		break;
	case State.METER_INIT: // ready to communicate, acquire meter status
		nextAction = meterInit;
		break;
	case State.METER_INITIALIZING: // reading the meter status : meterInit() always leaves this state
		nextAction = undefined;
		break;
	case State.IDLE: // ready to process commands from API
		if (btState.command != null)
			nextAction = processCommand;
		else {
			nextAction = refresh;
		}
		break;
	case State.ERROR: // anytime an error happens
		nextAction = disconnect;
		break;
	case State.BUSY: // while a command in going on : the action always leaves this state
		nextAction = undefined;
		break;
	case State.STOPPING:
		nextAction = disconnect;
		break;
	case State.STOPPED: // after a disconnector or Stop() request, stops the state machine.
		nextAction = undefined;
		break;
	default:
		break;
	}

	btState.prev_state = btState.state;
	const stateBefore = btState.state;

	if (nextAction !== undefined) {
		const actionStart = Date.now();
		log.debug("\tExecuting:" + nextAction.name);
		try {
			await nextAction();
			log.debug("\t" + nextAction.name + " took " + (Date.now() - actionStart) + " ms");
		}
		catch (e) {
			log.error("Exception in state machine", e);
		}
	}
	if (btState.state !== State.STOPPED) {
		// A connection step that succeeded is followed by the next one right away :
		// waiting a full period between each step only makes the connection longer.
		// Failures keep the period, so that the retries do not flood the meter.
		// A command set while the action was running is not left waiting for a full period either.
		const nextIsCommand = (btState.state === State.IDLE && btState.command != null && btState.command !== failedCommand);
		const delay = (CONNECTION_STEPS[stateBefore] === btState.state || nextIsCommand) ? 0 : DELAY_MS;
		pause(delay).then(() => stateMachine()).catch((err) => {
			log.error("State machine error:", err);
			btState.state = State.ERROR;
		}); // Recheck status in DELAY_MS ms
	}
	else {
		log.debug("\tTerminating State machine");
		btState.started = false;
	}
}

/**
 * Pause of the state machine between two ticks, which wakeForCommand() can end early
 * @param {number} ms duration of the pause
 * @returns {Promise} resolved at the end of the pause
 */
function pause(ms) {
	return new Promise((resolve) => {
		let timer = null;
		const done = () => {
			clearTimeout(timer);
			if (endPause === done) {
				endPause = null;
			}
			resolve();
		};
		endPause = done;
		timer = setTimeout(done, ms);
	});
}

/**
 * Called by the API when it sets a new command : an idle state machine runs it at once,
 * instead of waiting for the end of its polling period.
 * Other states keep their period, which paces the connection retries and the timeouts.
 */
function wakeForCommand() {
	if (endPause != null && btState.state === State.IDLE) {
		endPause();
	}
}

/**
 * Tells whether the meter is already in the measurement mode of a command, so that the mode
 * does not need to be written again. The mode is read again from the meter, since it may have
 * been changed after the last refresh, by a restart of the meter or by another connection to it (USB).
 * May throw ModbusError
 * @param {CommandType} type type of the command
 * @returns {boolean} true if the meter measures in this mode
 */
async function isInMeasurementMode(type) {
	if (!utils.isMeasurement(type) || btState.meter.mode !== Number(type)) {
		return false;
	}
	return (await senecaMSC.getCurrentMode()) === Number(type);
}

/**
 * Called from state machine to execute a single command from btState.command property
 * */
async function processCommand() {
	const command = btState.command;
	try {
		let result;

		if (command == null) {
			return;
		}
		btState.state = State.BUSY;
		btState.stats["commands"]++;

		log.info("\t\tExecuting command :" + command);

		// Suspicious commands are only reported : they were always accepted, and callers may rely on it.
		const suspicious = utils.isValid(command.type) ? senecaMB.validateSetpoints(command.type, command.setpoint, command.setpoint2) : "Unknown command type";
		if (suspicious != null) {
			log.warn("		Suspicious command: " + suspicious + " (" + command + ")");
		}

		// The meter is switched OFF first, because setpoints must not be written with an active generation.
		// Two commands do not need it, and keep the meter measuring:
		// a library setting sends nothing to the meter, and a measurement in the current mode changes nothing on it.
		let keepMode = false;
		if (!utils.isLibrarySetting(command.type)) {
			keepMode = await isInMeasurementMode(command.type);
			if (!keepMode) {
				result = await senecaMSC.switchOff();
				if (result !== ResultCode.SUCCESS) {
					throw new Error("Cannot switch meter off before command write!");
				}
			}
		}

		// Now write the setpoint or setting
		if (utils.isGeneration(command.type) || utils.isSetting(command.type) && Number(command.type) !== CommandType.OFF) {
			result = await senecaMSC.writeSetpoints(command.type, command.setpoint, command.setpoint2);
			if (result !== ResultCode.SUCCESS) {
				throw new Error("Failure to write setpoints!");
			}
			if (Number(command.type) === CommandType.SET_ERROR_BEEP) {
				btState.optionsChanged = true;
			}
		}

		if (!utils.isSetting(command.type) &&
			utils.isValid(command.type) && Number(command.type) !== CommandType.OFF)  // IF this is a setting, we're done.
		{
			// Now write the mode set
			result = keepMode ? await senecaMSC.keepMode(command.type) : await senecaMSC.changeMode(command.type);
			if (result !== ResultCode.SUCCESS) {
				throw new Error("Failure to change meter mode!");
			}
		}

		// Caller expects a valid property in GetState() once command is executed.
		log.debug("\t\tRefreshing current state");
		let refreshed = false;
		for (let attempt = 0; attempt < MAX_REFRESH_ATTEMPTS && !refreshed; attempt++) {
			refreshed = await refresh();
		}
		if (!refreshed) {
			// The command is not sent again : the meter may be executing it (pulses...).
			// It is reported in error, since the values of GetState() are those from before the command.
			log.error("** cannot read the meter state after command: " + command);
			failCommand(command);
			return;
		}

		command.error = false;
		command.pending = false;
		// A new command may have replaced this one after a caller timeout
		if (btState.command === command) {
			btState.command = null;
		}
		failedCommand = null;

		btState.state = State.IDLE;
		log.debug("\t\tCompleted command executed");
	}
	catch (err) {
		log.error("** error while executing command: " + err);
		btState.state = State.METER_INIT;
		btState.stats["exceptions"]++;
		if (err instanceof modbus.ModbusError)
			btState.stats["modbus_errors"]++;

		// The command stays active and will be retried, but not forever
		if (failedCommand !== command) {
			failedCommand = command;
			failedAttempts = 0;
		}
		failedAttempts++;
		if (failedAttempts >= MAX_COMMAND_ATTEMPTS) {
			log.error("** command abandoned after " + failedAttempts + " attempts: " + command);
			failCommand(command);
		}
		return;
	}
}

/**
 * Reports a command as failed to the caller waiting on it
 * @param {Command} command
 */
function failCommand(command) {
	command.error = true;
	command.pending = false;
	if (btState.command === command) {
		btState.command = null;
	}
	failedCommand = null;
	failedAttempts = 0;
}

function getExpectedStateHex() {
	// Simulate current mode answer according to last command.
	let stateHex = (CommandType.OFF).toString(16);
	// Settings and unknown types are not modes : the meter stays OFF after them
	if (utils.isMeasurement(btState.command?.type) || utils.isGeneration(btState.command?.type)) {
		stateHex = (btState.command.type).toString(16);
	}
	// Add leading 0
	while (stateHex.length < 2)
		stateHex = "0" + stateHex;
	return stateHex;
}
/**
 * Used to simulate RTU answers
 * @param {ArrayBuffer} command real request
 * @returns {ArrayBuffer} fake answer
 */
function fakeResponse(command) {
	const commandHex = utils.buf2hex(command);
	const forgedAnswers = {
		"19 03 00 64 00 01 c6 0d": "19 03 02 00" + getExpectedStateHex() + " $$$$", // Current state
		"default 03": "19 03 06 0001 0001 0001 $$$$" // default answer for FC3
	};
	forgedAnswers[utils.buf2hex(senecaMB.makeMainFlagsRequest())] =
		"19 03 02 " + simulatedFlags.toString(16).padStart(4, "0") + " $$$$"; // Main flags

	// As the meter does, keep the flags changed through the CMD register
	const request = new DataView(command);
	if (request.byteLength >= 13 && request.getUint8(1) === 16 && request.getUint16(2, false) === senecaMB.MSCRegisters.CMD
		&& request.getUint16(4, false) === 3 && request.getUint16(7, false) === 2) {
		const mask = request.getUint16(11, false) & 0xb01f;
		simulatedFlags = (request.getUint16(9, false) === 2) ? (simulatedFlags & ~mask) : (simulatedFlags | mask);
	}

	// Start with the default answer
	let responseHex = forgedAnswers["default " + commandHex.split(" ")[1]];
	if (commandHex.split(" ")[1] === "10") {
		// As the meter does, confirm the address and the number of registers of the request
		responseHex = commandHex.split(" ").slice(0, 6).join(" ") + " $$$$";
	}

	// Do we have a forged answer?
	if (forgedAnswers[commandHex] !== undefined) {
		responseHex = forgedAnswers[commandHex];
	}
	else {
		// Look into registered traces
		const found = [];
		for (const trace of testData.testTraces) {
			if (trace["request"] === commandHex) {
				found.push(trace["answer"]);
			}
		}
		if (found.length > 0) {
			// Select a random answer from the registered trace
			responseHex = found[Math.floor((Math.random() * found.length))];
		}
		else {
			console.info(commandHex + " not found in test traces");
		}
	}

	// Compute CRC if needed
	if (responseHex.includes("$$$$")) {
		responseHex = responseHex.replace("$$$$", "");
		let crc = modbus.crc16(new Uint8Array(utils.hex2buf(responseHex))).toString(16);
		while (crc.length < 4)
			crc = "0" + crc;
		responseHex = responseHex + crc.substring(2, 4) + crc.substring(0, 2);
	}

	log.debug("<< " + responseHex);
	return utils.hex2buf(responseHex);
}

/**
 * Acquire the current mode and serial number of the device.
 * */
async function meterInit() {
	try {
		btState.state = State.METER_INITIALIZING;
		btState.meter.serial = await senecaMSC.getSerialNumber();
		log.info("\t\tSerial number:" + btState.meter.serial);

		btState.meter.firmware = await senecaMSC.getFirmwareVersion();
		log.info("\t\tFirmware version:" + btState.meter.firmware);

		btState.meter.mode = await senecaMSC.getCurrentMode();
		log.debug("\t\tCurrent mode:" + btState.meter.mode);

		btState.meter.battery = await senecaMSC.getBatteryVoltage();
		log.debug("\t\tBattery (V):" + btState.meter.battery);

		btState.meter.errorBeep = await senecaMSC.getErrorBeep();
		log.debug("\t\tError beep:" + btState.meter.errorBeep);

		btState.state = State.IDLE;
	}
	catch (err) {
		log.warn("Error while initializing meter :" + err);
		btState.stats["exceptions"]++;
		btState.state = State.DEVICE_PAIRED;
		if (err instanceof modbus.ModbusError)
			btState.stats["modbus_errors"]++;
	}
}

/*
 * Close the bluetooth interface (unpair)
 * */
async function disconnect() {
	btState.command = null;
	try {
		if (btState.btDevice != null) {
			if (btState.btDevice?.gatt?.connected) {
				log.warn("* Calling disconnect on btdevice");
				// Avoid the event firing which may lead to auto-reconnect
				btState.btDevice.removeEventListener("gattserverdisconnected", onDisconnected);
				btState.btDevice.gatt.disconnect();
			}
		}
		btState.btService = null;
	}
	catch { /* already disconnected */ }
	btState.state = State.STOPPED;
}

/**
 * Event called by browser BT api when the device disconnect
 * */
async function onDisconnected() {
	log.warn("* GATT Server disconnected event, will try to reconnect *");
	btState.btService = null;
	btState.stats["GATT disconnects"]++;
	btState.state = State.DEVICE_PAIRED; // Try to auto-reconnect the interfaces without pairing
}

/**
 * Joins the arguments into a single buffer
 * @returns {Buffer} concatenated buffer
 */
function arrayBufferConcat(...buffers) {
	let length = 0;

	for (const buffer of buffers) {
		length += buffer.byteLength;
	}

	const joined = new Uint8Array(length);
	let offset = 0;

	for (const buffer of buffers) {
		joined.set(new Uint8Array(buffer), offset);
		offset += buffer.byteLength;
	}

	return joined.buffer;
}

/**
 * Event called by bluetooth characteristics when receiving data
 * @param {any} event
 */
function handleNotifications(event) {
	const value = event.target.value;
	if (value != null) {
		// The value is a view : it may cover only a part of its buffer
		const start = value.byteOffset ?? 0;
		const received = value.buffer.slice(start, start + (value.byteLength ?? value.buffer.byteLength));
		log.debug("<< " + utils.buf2hex(received));
		if (btState.response != null) {
			// Prevent memory leak by limiting maximum response buffer size
			const MAX_RESPONSE_SIZE = 1024; // 1KB limit for modbus responses
			const newSize = btState.response.byteLength + received.byteLength;
			if (newSize > MAX_RESPONSE_SIZE) {
				log.warn("Response buffer too large, resetting");
				btState.response = received;
			} else {
				btState.response = arrayBufferConcat(btState.response, received);
			}
		} else {
			btState.response = received;
		}
	}
}

/**
 * Text kept in btState.lastError for a failed connection step.
 * The name tells the browser errors apart (NotFoundError when the user closes the device chooser).
 * @param {Error} err
 * @returns {string} description of the error
 */
function describeError(err) {
	const name = (err?.name && err.name !== "Error") ? err.name + ": " : "";
	return name + (err?.message ?? err);
}

/**
 * Starts the selection of the device. The API calls it directly when the state machine
 * would only do it at its next tick, which is outside the user gesture.
 * Never rejects : a failure ends in the ERROR state.
 * @returns {Promise} resolved when the device is selected, or the selection has failed
 */
function pairDevice() {
	return simulation ? fakePairDevice() : btPairDevice();
}

/**
 * This function will succeed only if called as a consequence of a user-gesture
 * E.g. button click. This is due to BlueTooth API security model.
 * */
async function btPairDevice() {
	btState.state = State.CONNECTING;
	const forceSelection = btState.options["forceDeviceSelection"];
	log.debug("btPairDevice(" + forceSelection + ")");
	btState.lastError = "";
	try {
		const bt = (typeof navigator !== "undefined") ? navigator.bluetooth : null;
		if (bt == null || typeof (bt.requestDevice) !== "function") {
			throw new Error(BLUETOOTH_UNSUPPORTED);
		}
		let device = null;

		// Do we already have permission?
		// Nothing is awaited before requestDevice() otherwise : the device chooser only opens
		// during a user gesture, which some implementations consider over after the first wait.
		if (typeof (bt.getDevices) === "function" && !forceSelection) {
			if (typeof (bt.getAvailability) === "function") {
				const availability = await bt.getAvailability();
				if (!availability) {
					log.error("Bluetooth not available in browser.");
					throw new Error("Browser does not provide bluetooth");
				}
			}
			const availableDevices = await bt.getDevices();
			availableDevices.forEach(function (dev) {
				log.debug("Found authorized device :" + dev.name);
				if (dev.name?.startsWith("MSC"))
					device = dev;
			});
			log.debug("navigator.bluetooth.getDevices()=" + device);
		}
		// If not, request from user
		if (device == null) {
			device = await bt.requestDevice({
				acceptAllDevices: false,
				filters: [{ namePrefix: "MSC" }],
				optionalServices: [BlueToothMSC.ServiceUuid]
			});
		}
		btState.btDevice = device;
		btState.state = State.DEVICE_PAIRED;
		log.info("Bluetooth device " + device.name + " connected.");
	}
	catch (err) {
		log.warn("** error while connecting: " + err.message);
		btState.lastError = describeError(err);
		btState.btService = null;
		if (btState.charRead != null) {
			try {
				btState.charRead.stopNotifications();
			} catch { /* the interface is being closed anyway */ }
		}
		btState.charRead = null;
		btState.charWrite = null;
		btState.state = State.ERROR;
		btState.stats["exceptions"]++;
	}
}

async function fakePairDevice() {
	btState.state = State.CONNECTING;
	const forceSelection = btState.options["forceDeviceSelection"];
	log.debug("fakePairDevice(" + forceSelection + ")");
	btState.lastError = "";
	try {
		const device = { name: "FakeBTDevice", gatt: { connected: true } };
		btState.btDevice = device;
		btState.state = State.DEVICE_PAIRED;
		log.info("Bluetooth device " + device.name + " connected.");
		await utils.sleep(50);
	}
	catch (err) {
		log.warn("** error while connecting: " + err.message);
		btState.btService = null;
		btState.charRead = null;
		btState.charWrite = null;
		btState.state = State.ERROR;
		btState.stats["exceptions"]++;
	}
}

/**
 * Once the device is available, initialize the service and the 2 characteristics needed.
 * */
async function btSubscribe() {
	try {
		btState.state = State.SUBSCRIBING;
		btState.stats["subcribes"]++;
		const device = btState.btDevice;
		let server = null;

		if (!device?.gatt?.connected) {
			log.debug(`Connecting to GATT Server on ${device.name}...`);
			device.addEventListener("gattserverdisconnected", onDisconnected);
			try {
				if (btState.btService?.connected) {
					btState.btService.disconnect();
					btState.btService = null;
					await utils.sleep(100);
				}
			} catch { /* the service is replaced below */ }

			server = await device.gatt.connect();
			log.debug("> Found GATT server");
		}
		else {
			log.debug("GATT already connected");
			server = device.gatt;
		}

		btState.btService = await server.getPrimaryService(BlueToothMSC.ServiceUuid);
		if (btState.btService == null)
			throw new Error("GATT Service request failed");
		log.debug("> Found Serial service");
		btState.charWrite = await btState.btService.getCharacteristic(BlueToothMSC.ModbusRequestUuid);
		log.debug("> Found write characteristic");
		btState.charRead = await btState.btService.getCharacteristic(BlueToothMSC.ModbusAnswerUuid);
		log.debug("> Found read characteristic");
		btState.response = null;
		btState.charRead.addEventListener("characteristicvaluechanged", handleNotifications);
		// A rejection means that no answer can be received : retry the subscription.
		// Some browsers never settle this promise : carry on after a delay, as before.
		await Promise.race([btState.charRead.startNotifications(), utils.sleep(NOTIFICATIONS_TIMEOUT_MS)]);
		log.info("> Bluetooth interfaces ready.");
		btState.stats["last_connect"] = new Date().toISOString();
		btState.lastError = "";
		btState.state = State.METER_INIT;
	}
	catch (err) {
		log.warn("** error while subscribing: " + err.message);
		btState.lastError = describeError(err);
		if (btState.charRead != null) {
			try {
				if (btState.btDevice?.gatt?.connected) {
					btState.charRead.stopNotifications();
				}
				btState.btDevice?.gatt.disconnect();
			} catch { /* the interface is being closed anyway */ }
		}
		btState.charRead = null;
		btState.charWrite = null;
		btState.state = State.DEVICE_PAIRED;
		btState.stats["exceptions"]++;
	}
}

async function fakeSubscribe() {
	try {
		btState.state = State.SUBSCRIBING;
		btState.stats["subcribes"]++;
		const device = btState.btDevice;

		if (!device?.gatt?.connected) {
			log.debug(`Connecting to GATT Server on ${device.name}...`);
			device["gatt"]["connected"] = true;
			log.debug("> Found GATT server");
		}
		else {
			log.debug("GATT already connected");
		}

		btState.btService = {};
		log.debug("> Found Serial service");
		btState.charWrite = {};
		log.debug("> Found write characteristic");
		btState.charRead = {};
		log.debug("> Found read characteristic");
		btState.response = null;
		log.info("> Bluetooth interfaces ready.");
		btState.stats["last_connect"] = new Date().toISOString();
		await utils.sleep(10);
		btState.state = State.METER_INIT;
	}
	catch (err) {
		log.warn("** error while subscribing: " + err.message);
		btState.charRead = null;
		btState.charWrite = null;
		btState.state = State.DEVICE_PAIRED;
		btState.stats["exceptions"]++;
	}
}


/**
 * When idle, this function is called
 * @returns {boolean} true if the state of the meter was read
 * */
async function refresh() {
	btState.state = State.BUSY;
	try {
		// Check the mode first
		const mode = await senecaMSC.getCurrentMode();

		if (mode !== CommandType.NONE_UNKNOWN) {
			btState.meter.mode = mode;

			if (btState.meter.isGeneration()) {
				const setpoints = await senecaMSC.getSetpoints(btState.meter.mode);
				btState.lastSetpoint = setpoints;
			}

			if (btState.meter.isMeasurement()) {
				const meas = await senecaMSC.getMeasures(btState.meter.mode);
				btState.lastMeasure = meas;
			}
		}

		// Refresh battery status regularly (every 10 refresh cycles to avoid excessive communication)
		if (!btState.batteryRefreshCounter) {
			btState.batteryRefreshCounter = 0;
		}
		btState.batteryRefreshCounter++;

		if (btState.batteryRefreshCounter >= 10) {
			btState.meter.battery = await senecaMSC.getBatteryVoltage();
			log.debug("\t\tBattery refreshed: " + btState.meter.battery + "V");
			btState.batteryRefreshCounter = 0;
			btState.optionsChanged = true; // the options can also be changed on the meter itself
		}

		// Read last : the meter applies a change of its options after it has answered the command
		if (btState.optionsChanged) {
			btState.meter.errorBeep = await senecaMSC.getErrorBeep();
			log.debug("\t\tError beep refreshed: " + btState.meter.errorBeep);
			btState.optionsChanged = false;
		}

		log.debug("\t\tFinished refreshing current state");
		btState.state = State.IDLE;
		return true;
	}
	catch (err) {
		log.warn("Error while refreshing measure" + err);
		btState.state = State.DEVICE_PAIRED;
		btState.stats["exceptions"]++;
		if (err instanceof modbus.ModbusError)
			btState.stats["modbus_errors"]++;
		return false;
	}
}

function SetSimulation(value) {
	simulation = value;
}

export { stateMachine, wakeForCommand, pairDevice, BLUETOOTH_UNSUPPORTED, SendAndResponse, SetSimulation, handleNotifications, fakeResponse, RESPONSE_TIMEOUT_MS };