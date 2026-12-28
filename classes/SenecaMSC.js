/**
 *  This module contains the SenecaMSC object, which provides the main operations for bluetooth module.
 *  It uses the modbus helper functions from senecaModbus / modbusRtu to interact with the meter with SendAndResponse function
 */
import log from "loglevel";
import * as utils from "../utils.js";
import * as senecaMB from "../senecaModbus.js";
import * as modbus from "../modbusRtu.js";
import * as constants from "../constants.js";
import { btState } from "./APIState.js";

const CommandType = constants.CommandType;
const ResultCode = constants.ResultCode;

const RESET_POWER_OFF = 6;
const CLEAR_AVG_MIN_MAX = 5;
const PULSE_CMD = 9;

// Measurements whose statistics are cleared by a new command
const STATISTICS_MODES = [CommandType.V, CommandType.mV, CommandType.mA_active, CommandType.mA_passive, CommandType.PulseTrain];
const STATISTICS_CLEAR_DELAY_MS = 400; // Time left to the meter to clear its statistics, see clearStatistics()

class SenecaMSC {
	constructor(fnSendAndResponse) {
		this.SendAndResponse = fnSendAndResponse;
	}
	/**
     * Gets the meter serial number (12345_1234)
     * May throw ModbusError
     * @returns {string}
     */
	async getSerialNumber() {
		log.debug("\t\tReading serial number");
		const response = await this.SendAndResponse(senecaMB.makeSerialNumber());
		return senecaMB.parseSerialNumber(response);
	}

	/**
     * Gets the firmware version of the meter (1.0.0.44)
     * May throw ModbusError
     * @returns {string}
     */
	async getFirmwareVersion() {
		log.debug("\t\tReading firmware version");
		const response = await this.SendAndResponse(senecaMB.makeFirmwareVersion());
		return senecaMB.parseFirmwareVersion(response);
	}

	/**
     * Gets the current mode set on the MSC device
     * May throw ModbusError
     * @returns {CommandType} active mode
     */
	async getCurrentMode() {
		log.debug("\t\tReading current mode");
		const response = await this.SendAndResponse(senecaMB.makeCurrentMode());
		return senecaMB.parseCurrentMode(response, CommandType.NONE_UNKNOWN);
	}

	/**
     * Gets the battery voltage from the meter for battery level indication
     * May throw ModbusError
     * @returns {number} voltage (V)
     */
	async getBatteryVoltage() {
		log.debug("\t\tReading battery voltage");
		const response = await this.SendAndResponse(senecaMB.makeBatteryLevel());
		return Math.round(senecaMB.parseBattery(response) * 100) / 100;
	}

	/**
     * Tells if the meter beeps while a measurement error is active (see SET_ERROR_BEEP)
     * May throw ModbusError
     * @returns {boolean} true if the beep is active
     */
	async getErrorBeep() {
		log.debug("\t\tReading main flags");
		const response = await this.SendAndResponse(senecaMB.makeMainFlagsRequest());
		return senecaMB.parseErrorBeep(response);
	}

	/**
     * Check measurement error flags from meter
     * May throw ModbusError
     * @returns {boolean}
     */
	async getQualityValid() {
		log.debug("\t\tReading measure quality bit");
		const response = await this.SendAndResponse(senecaMB.makeQualityBitRequest());
		return senecaMB.isQualityValid(response);
	}

	/**
     * Check generation error flags from meter
     * May throw ModbusError
     * @returns {boolean}
     */
	async getGenQualityValid(current_mode) {
		log.debug("\t\tReading generation quality bit");
		const response = await this.SendAndResponse(senecaMB.makeGenStatusRead());
		return senecaMB.parseGenStatus(response, current_mode);
	}

	/**
     * Reads the measurements from the meter, including error flags
     * May throw ModbusError
     * May throw if the answer is lost : the caller never gets a null measurement
     * @param {CommandType} mode current meter mode 
     * @returns {object} measurement (description, value, unit, error flag)
     */
	async getMeasures(mode) {
		log.debug("\t\tReading measures");
		const valid = await this.getQualityValid();
		const response = await this.SendAndResponse(senecaMB.makeMeasureRequest(mode));
		if (response == null) {
			throw new Error("No answer to the measure request");
		}
		const meas = senecaMB.parseMeasure(response, mode);
		if (Number(mode) === CommandType.Continuity) {
			// The meter's error flag is a temperature range check of the RTD used to read the resistance.
			// It is raised by a short circuit, which is a good continuity : only the resistance value counts.
			meas["error"] = !Number.isFinite(meas["SecondaryValue"]);
		} else {
			meas["error"] = !valid;
		}
		return meas;
	}

	/**
     * Reads the active setpoints from the meter, including error flags
     * May throw ModbusError
     * May throw if the answer is lost : the caller never gets a null setpoint
     * @param {CommandType} mode current meter mode 
     * @returns {object} setpoint (description, value, unit, error flag)
     */
	async getSetpoints(mode) {
		log.debug("\t\tReading setpoints");
		const valid = await this.getGenQualityValid(mode);
		const response = await this.SendAndResponse(senecaMB.makeSetpointRead(mode));
		if (response == null) {
			throw new Error("No answer to the setpoint request");
		}
		const results = senecaMB.parseSetpointRead(response, mode);
		results["error"] = !valid;
		return results;
	}

	/**
     * Puts the meter in OFF mode
     * May throw ModbusError
     * @returns {ResultCode} result of the operation
     */
	async switchOff() {
		log.debug("\t\tSetting meter to OFF");
		const packet = senecaMB.makeModeRequest(CommandType.OFF);
		if (packet == null)
			return ResultCode.FAILED_NO_RETRY;

		const response = await this.SendAndResponse(packet);
		if (!modbus.parseFC16checked(response, 0)) {
			return ResultCode.FAILED_SHOULD_RETRY;
		}
		await utils.sleep(100);

		return ResultCode.SUCCESS;
	}

	/**
     * Write the setpoints to the meter
     * May throw ModbusError
     * @param {CommandType} command_type type of generation command
     * @param {number} setpoint setpoint of generation
     * @param {number} setpoint2 facultative, second setpoint
     * @returns {ResultCode} result of the operation
     */
	async writeSetpoints(command_type, setpoint, setpoint2) {
		log.debug("\t\tSetting command:"+ command_type + ", setpoint: " + setpoint + ", setpoint 2: " + setpoint2);
		if (Number(command_type) === CommandType.SET_ContinuityThreshold) {
			// Not a meter setting : the continuity is decided by the library, from the resistance read.
			// A threshold that cannot be used keeps the previous one.
			if (senecaMB.validateSetpoints(command_type, setpoint) == null) {
				btState.continuityThreshold = setpoint;
			}
			return ResultCode.SUCCESS;
		}
		const packets = senecaMB.makeSetpointRequest(command_type, setpoint, setpoint2);

		for(const p of packets) {
			const response = await this.SendAndResponse(p);
			if (!modbus.parseFC16checked(response, 0)) {
				return ResultCode.FAILED_SHOULD_RETRY;
			}
		}
		return ResultCode.SUCCESS;
	}

	/**
     * Clear Avg/Min/Max statistics
     * May throw ModbusError
     * @returns {ResultCode} result of the operation
     */
	async clearStatistics() {
		log.debug("\t\tResetting statistics");
		const startGen = modbus.makeFC16(modbus.SENECA_MB_SLAVE_ID, senecaMB.MSCRegisters.CMD, [CLEAR_AVG_MIN_MAX]);
		const response = await this.SendAndResponse(startGen);
		if (!modbus.parseFC16checked(response, 1)) {
			return ResultCode.FAILED_NO_RETRY;
		}
		// The meter clears them in its main loop, after it has answered : measured between 250 and 360 ms
		// on firmware 1.0.0.43. Without this wait, the measure read next still holds the old minimum and maximum.
		await utils.sleep(STATISTICS_CLEAR_DELAY_MS);
		return ResultCode.SUCCESS;
	}

	/**
     * Begins the pulse generation
     * May throw ModbusError
     * @returns {ResultCode} result of the operation
     */
	async startPulseGen() {
		log.debug("\t\tStarting pulse generation");
		const startGen = modbus.makeFC16(modbus.SENECA_MB_SLAVE_ID, senecaMB.MSCRegisters.GEN_CMD, [PULSE_CMD, 2]); // Start with low
		const response = await this.SendAndResponse(startGen);
		if (!modbus.parseFC16checked(response, 2)) {
			return ResultCode.FAILED_NO_RETRY;
		}
		return ResultCode.SUCCESS;
	}

	/**
     * Begins the frequency generation
     * May throw ModbusError
     * @returns {ResultCode} result of the operation
     */
	async startFreqGen() {
		log.debug("\t\tStarting freq gen");
		const startGen = modbus.makeFC16(modbus.SENECA_MB_SLAVE_ID, senecaMB.MSCRegisters.GEN_CMD, [PULSE_CMD, 1]); // start gen
		const response = await this.SendAndResponse(startGen);
		if (!modbus.parseFC16checked(response, 2)) {
			return ResultCode.FAILED_NO_RETRY;
		}
		return ResultCode.SUCCESS;
	}

	/**
     * Restarts the auto power off countdown of the meter. It does not disable it.
     * May throw ModbusError
     * @returns {ResultCode} result of the operation
     */
	async disablePowerOff() {
		log.debug("\t\tDisabling power off");
		const startGen = modbus.makeFC16(modbus.SENECA_MB_SLAVE_ID, senecaMB.MSCRegisters.CMD, [RESET_POWER_OFF]);
		await this.SendAndResponse(startGen);
		return ResultCode.SUCCESS;
	}

	/**
     * Changes the current mode on the meter
     * May throw ModbusError
     * @param {CommandType} command_type the new mode to set the meter in
     * @returns {ResultCode} result of the operation
     */
	async changeMode(command_type) {
		log.debug("\t\tSetting meter mode to :" + command_type);
		const packet = senecaMB.makeModeRequest(command_type);
		if (packet == null) {
			log.error("Could not generate modbus packet for command type", command_type);
			return ResultCode.FAILED_NO_RETRY;
		}

		const response = await this.SendAndResponse(packet);

		if (!modbus.parseFC16checked(response, 0)) {
			log.error("Meter did not confirm the mode change for command type", command_type);
			return ResultCode.FAILED_NO_RETRY;
		}

		let result = ResultCode.SUCCESS;

		// Some commands require additional command to be given to work properly, after a slight delay
		switch (command_type) {
		case CommandType.Continuity:
			btState.continuity = true;
			break;
		case CommandType.GEN_PulseTrain:
			await utils.sleep(1000);
			result = await this.startPulseGen();
			break;
		case CommandType.GEN_Frequency:
			await utils.sleep(1000);
			result = await this.startFreqGen();
			break;
		}
		if (STATISTICS_MODES.includes(command_type)) {
			// After a mode change the meter reports wrong values for a while (-224 V for 0.8 s when entering V,
			// measured on firmware 1.0.0.43) : they must be over before the statistics are cleared.
			await utils.sleep(1000);
			result = await this.clearStatistics();
		}

		if (result === ResultCode.SUCCESS) {
			result = await this.disablePowerOff();
		}

		return result;
	}

	/**
     * Used in place of changeMode when the meter is already in the measurement mode of the command.
     * The mode is not written again : only what a new command is expected to reset is done.
     * The pause of changeMode is not needed, since the meter does not change its mode.
     * May throw ModbusError
     * @param {CommandType} command_type the measurement mode the meter is already in
     * @returns {ResultCode} result of the operation
     */
	async keepMode(command_type) {
		log.debug("\t\tMeter already in mode " + command_type + ", not switched");
		let result = ResultCode.SUCCESS;
		if (STATISTICS_MODES.includes(command_type)) {
			result = await this.clearStatistics();
		}
		if (result === ResultCode.SUCCESS) {
			result = await this.disablePowerOff();
		}
		return result;
	}
}

export { SenecaMSC };