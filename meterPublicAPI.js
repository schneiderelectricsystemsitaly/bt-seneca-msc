/*
 * This file contains the public API of the meter, i.e. the functions designed
 * to be called from third party code.
 * 1- Pair() : bool
 * 2- Execute(Command) : bool + JSON version
 * 3- Stop() : bool
 * 4- GetState() : array + JSON version
 * 5- SimpleExecute(Command) : returns the updated measurement or null
 */

import CommandResult from "./classes/CommandResult.js";
import * as APIState from "./classes/APIState.js";
import * as constants from "./constants.js";
import * as bluetooth from "./bluetooth.js";
import * as utils from "./utils.js";
import log from "loglevel";
import Command from "./classes/Command.js";

const btState = APIState.btState;
const State = constants.State;

/**
 * State of the meter and of the connection, as returned by GetState()
 * @typedef {object} MeterStatus
 * @property {Record<string, any>} lastSetpoint last setpoint read from the meter (Description, Value, Unit, Timestamp...), empty before the first one
 * @property {Record<string, any>} lastMeasure last measure read from the meter (Description, Value, Unit, Timestamp...), empty before the first one
 * @property {string} deviceName Bluetooth name of the meter, empty when none is selected
 * @property {string} deviceSerial serial number of the meter
 * @property {string} deviceFirmware firmware version of the meter, empty until it is read
 * @property {Record<string, any>} stats statistics for debugging
 * @property {number} deviceMode current mode of the meter, a CommandType value
 * @property {string} status state of the state machine, a State value
 * @property {number} batteryLevel battery voltage
 * @property {boolean|null} errorBeep true if the meter beeps on a measurement error, null until it is read
 * @property {string} lastError why the last connection attempt failed, empty when it succeeded
 * @property {boolean} ready true when commands can be executed
 * @property {boolean} initializing true while the connection is being established
 */

/**
 * Returns the current state
 * @returns {Promise<MeterStatus>} status of meter
 */
async function GetState() {
	let ready;
	let initializing;
	switch (btState.state) {
	// States requiring user input
	case State.ERROR:
	case State.STOPPED:
	case State.NOT_CONNECTED:
		ready = false;
		initializing = false;
		break;
	case State.BUSY:
	case State.IDLE:
		ready = true;
		initializing = false;
		break;
	case State.CONNECTING:
	case State.DEVICE_PAIRED:
	case State.METER_INIT:
	case State.METER_INITIALIZING:
	case State.SUBSCRIBING:
		initializing = true;
		ready = false;
		break;
	default:
		ready = false;
		initializing = false;
	}
	return {
		"lastSetpoint": btState.lastSetpoint,
		"lastMeasure": btState.lastMeasure,
		"deviceName": btState.btDevice ? btState.btDevice.name : "",
		"deviceSerial": btState.meter?.serial,
		"deviceFirmware": btState.meter?.firmware,
		"stats": btState.stats,
		"deviceMode": btState.meter?.mode,
		"status": btState.state,
		"batteryLevel": btState.meter?.battery,
		"errorBeep": btState.meter?.errorBeep ?? null,
		"lastError": btState.lastError ?? "",
		"ready": ready,
		"initializing": initializing
	};
}

/**
 * Provided for compatibility with Blazor
 * @returns {Promise<string>} JSON state object
 */
async function GetStateJSON() {
	return JSON.stringify(await GetState());
}

/**
 * Execute command with setpoints, JSON version
 * @param {string} jsonCommand the command to execute
 * @returns {Promise<string>} JSON command object
 */
async function ExecuteJSON(jsonCommand) {
	const command = JSON.parse(jsonCommand);
	// deserialized object has lost its methods, let's recreate a complete one.
	const command2 = Command.CreateTwoSP(command.type, command.setpoint, command.setpoint2);
	return JSON.stringify(await Execute(command2));
}

/**
 * Execute a command and returns the result, JSON version
 * @param {string} jsonCommand the command to execute
 * @returns {Promise<string>} JSON CommandResult object
 */
async function SimpleExecuteJSON(jsonCommand) {
	const command = JSON.parse(jsonCommand);
	// deserialized object has lost its methods, let's recreate a complete one.
	const command2 = Command.CreateTwoSP(command.type, command.setpoint, command.setpoint2);
	return JSON.stringify(await SimpleExecute(command2));
}

/**
 * Execute a command and returns the measurement or setpoint with error flag and message
 * @param {Command} command
 * @returns {Promise<CommandResult>} result of the command
 */
async function SimpleExecute(command) {
	const SIMPLE_EXECUTE_TIMEOUT_S = 5;
	const cr = new CommandResult();

	log.info("SimpleExecute called...");

	if (command == null) {
		cr.success = false;
		cr.message = "Invalid command";
		return cr;
	}

	command.pending = true; // In case caller does not set pending flag

	// Fail immediately if not paired.
	if (!btState.started) {
		cr.success = false;
		cr.message = "Device is not paired";
		log.warn(cr.message);
		return cr;
	}

	// Another command may be pending.
	if (btState.command != null && btState.command.pending) {
		cr.success = false;
		cr.message = "Another command is pending";
		log.warn(cr.message);
		return cr;
	}

	// Wait for completion of the command, or halt of the state machine
	btState.command = command;
	bluetooth.wakeForCommand();
	await utils.waitForTimeout(() => !command.pending || btState.state === State.STOPPED, SIMPLE_EXECUTE_TIMEOUT_S);

	// Check if error or timeouts
	if (command.error || command.pending) {
		cr.success = false;
		cr.message = "Error while executing the command.";
		log.warn(cr.message);

		// Reset the active command, unless another one took its place
		if (btState.command === command) {
			btState.command = null;
		}
		return cr;
	}

	// State is updated by execute command, so we can use btState right away
	if (utils.isGeneration(command.type)) {
		cr.value = btState.lastSetpoint["Value"];
		cr.unit = btState.lastSetpoint["Unit"];
	}
	else if (utils.isMeasurement(command.type)) {
		cr.value = btState.lastMeasure["Value"];
		cr.unit = btState.lastMeasure["Unit"];
		cr.secondary_value = btState.lastMeasure["SecondaryValue"];
		cr.secondary_unit = btState.lastMeasure["SecondaryUnit"];
	}
	else {
		cr.value = 0.0; // Settings commands;
	}

	cr.success = true;
	cr.message = "Command executed successfully";
	return cr;
}

/**
 * External interface to require a command to be executed.
 * The bluetooth device pairing window will open if device is not connected.
 * This may fail if called outside a user gesture.
 * @param {Command} command
 * @returns {Promise<Command|null>} the command, with its error and pending flags updated
 */
async function Execute(command) {
	log.info("Execute called...");

	if (command == null)
		return null;

	command.pending = true;

	let cpt = 0;
	while (btState.command != null && btState.command.pending && cpt < 300) {
		log.debug("Waiting for current command to complete...");
		await utils.sleep(100);
		cpt++;
	}

	log.info("Setting new command :" + command);
	btState.command = command;

	// Start the regular state machine
	if (!btState.started) {
		btState.state = State.NOT_CONNECTED;
		try {
			await bluetooth.stateMachine();
		} catch (err) {
			log.error("Failed to start state machine:", err);
			command.error = true;
			command.pending = false;
			return command;
		}
	}
	else {
		bluetooth.wakeForCommand();
	}

	// Wait for completion of the command, or halt of the state machine
	await utils.waitFor(() => !command.pending || btState.state === State.STOPPED);

	// Return the command object result
	return command;
}

/**
 * MUST BE CALLED FROM A USER GESTURE EVENT HANDLER
 * @param {boolean} [forceSelection] true to always show the device chooser of the browser
 * @returns {Promise<boolean>} true if meter is ready to execute command
 * */
async function Pair(forceSelection = false) {
	log.info("Pair(" + forceSelection + ") called...");

	btState.options["forceDeviceSelection"] = forceSelection;

	if (!btState.started) {
		btState.state = State.NOT_CONNECTED;
		bluetooth.stateMachine().catch((err) => {
			log.error("State machine failed during pairing:", err);
			btState.state = State.ERROR;
		}); // Start it
	}
	else if (btState.state === State.ERROR) {
		// Try to restart. The state machine would only open the device chooser at its next tick,
		// from a timer : it is opened here, while the user gesture is still valid.
		bluetooth.pairDevice();
	}
	await utils.waitFor(() => btState.state === State.IDLE || btState.state === State.STOPPED);
	log.info("Pairing completed, state :", btState.state);
	return (btState.state !== State.STOPPED);
}

/**
 * Stops the state machine and disconnects bluetooth.
 * @returns {Promise<boolean>} true when stopped
 * */
async function Stop() {
	log.info("Stop request received");

	btState.stopRequest = true;
	await utils.sleep(100);

	while (btState.started || (btState.state !== State.STOPPED && btState.state !== State.NOT_CONNECTED)) {
		btState.stopRequest = true;
		await utils.sleep(100);
	}
	btState.command = null;
	btState.stopRequest = false;
	log.warn("Stopped on request.");
	return true;
}

export { Stop, Pair, Execute, ExecuteJSON, SimpleExecute, SimpleExecuteJSON, GetState, GetStateJSON, log };