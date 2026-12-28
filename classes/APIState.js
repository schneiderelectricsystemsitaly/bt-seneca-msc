import * as constants from "../constants.js";
import MeterState from "./MeterState.js";

// Current state of the bluetooth
class APIState {
	constructor() {
		this.state = constants.State.NOT_CONNECTED;
		this.prev_state = constants.State.NOT_CONNECTED;
		this.state_cpt = 0;

		this.started = false; // State machine status
		this.stopRequest = false; // To request disconnect
		this.lastMeasure = {}; // Array with "MeasureName" : value
		this.lastSetpoint = {}; // Array with "SetpointType" : value

		// state of connected meter
		this.meter = new MeterState();

		// last modbus RTU command
		this.command = null;

		// last modbus RTU answer
		this.response = null;

		// bluetooth properties
		this.charRead = null;
		this.charWrite = null;
		this.btService = null;
		this.btDevice = null;

		// why the last connection attempt failed, empty when it succeeded
		this.lastError = "";

		// emulated continuity checker
		this.continuity = false;
		// resistance (Ohms) below which the circuit is reported as continuous
		this.continuityThreshold = constants.ContinuityThresholdOhms;

		// battery refresh counter for regular battery status updates
		this.batteryRefreshCounter = 0;
		// set when a command has changed the options of the meter : the next refresh reads them again
		this.optionsChanged = false;

		// general statistics for debugging
		this.stats = {
			"requests": 0,
			"responses": 0,
			"modbus_errors": 0,
			"GATT disconnects": 0,
			"exceptions": 0,
			"subcribes": 0,
			"commands": 0,
			"responseTime": 0.0,
			"lastResponseTime": "",
			"last_connect": new Date(2020, 1, 1).toISOString()
		};

		this.options = {
			"forceDeviceSelection": true
		};
	}
}

const btState = new APIState();

export { APIState, btState };