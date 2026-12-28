/******************************* MODBUS RTU FUNCTIONS FOR SENECA **********************/

import * as modbus from "./modbusRtu.js";
import * as constants from "./constants.js";
import * as utils from "./utils.js";
import { btState } from "./classes/APIState.js";

const CommandType = constants.CommandType;
const SENECA_MB_SLAVE_ID = modbus.SENECA_MB_SLAVE_ID; // Modbus RTU slave ID

// Generation uses 20 kHz ticks, one tick minimum for each half period
const MAX_GEN_FREQUENCY_HZ = 10000;
const GEN_TICKS_PER_SECOND = 20000;

// Values of the CMD register used to apply settings
const CMD_SET_FLAGS = 2; // AUX1 = FLAGS_SET or FLAGS_CLEAR, AUX2 = mask
const CMD_SET_POWER_OFF_DELAY = 7; // AUX1 = delay in seconds
const CMD_SET_TRIGGER_LEVEL = 8; // AUX3 = level
const FLAGS_SET = 1;
const FLAGS_CLEAR = 2;
const FLAG_ERROR_BEEP_MUTE = 0x0010; // set = no beep while a measurement error is active
const FLAG_MANUAL_COLD_JUNCTION_MEAS = 0x1000;
const FLAG_MANUAL_COLD_JUNCTION_GEN = 0x0001;

// Auto power off delays accepted by the meter : 0 (disabled) or this range
const MIN_POWER_OFF_DELAY_S = 60;
const MAX_POWER_OFF_DELAY_S = 3600;

/*
 * Modbus registers map. Each register is 2 bytes wide.
 */
const MSCRegisters = {
	MachineId: 0,
	FirmwareVersion: 1,
	SerialNumber: 10,
	CurrentMode: 100,
	MeasureFlags: 102,
	AUX3: 104,
	MainFlags: 106,
	CMD: 107,
	AUX1: 108,
	LoadCellMeasure: 114,
	TempMeasure: 120,
	RtdTemperatureMeasure: 128,
	RtdResistanceMeasure: 130,
	FrequencyMeasure: 164,
	MinMeasure: 132,
	MaxMeasure: 134,
	InstantMeasure: 136,
	PowerOffDelay: 142,
	PowerOffRemaining: 146,
	PulseOFFMeasure: 150,
	PulseONMeasure: 152,
	Sensibility_uS_OFF: 166,
	Sensibility_uS_ON: 168,
	BatteryMeasure: 174,
	ColdJunction: 190,
	ThresholdU_Freq: 192,
	GenerationFlags: 202,
	GEN_CMD: 207,
	GEN_AUX1: 208,
	CurrentSetpoint: 210,
	VoltageSetpoint: 212,
	LoadCellSetpoint: 214,
	ThermoTemperatureSetpoint: 220,
	RTDTemperatureSetpoint: 228,
	GenColdJunction: 240,
	PulsesCount: 252,
	FrequencyTICK1: 254,
	FrequencyTICK2: 256,
	GenUhighPerc: 262,
	GenUlowPerc: 264
};

/**
 * Generate the modbus RTU packet to read the serial number
 * */
function makeSerialNumber() {
	return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.SerialNumber);
}

/**
 * Generate the modbus RTU packet to read the identity of the meter : machine ID then firmware version.
 * It is the request captured from a real meter, so the simulation answers it from the traces.
 * */
function makeFirmwareVersion() {
	return modbus.makeFC3(SENECA_MB_SLAVE_ID, 4, MSCRegisters.MachineId);
}

/**
 * Parses the firmware version of the meter
 * @param {ArrayBuffer} buffer FC3 answer to makeFirmwareVersion
 * @returns {string} version as shown by the Seneca application, for example 1.0.0.44
 */
function parseFirmwareVersion(buffer) {
	const registers = modbus.parseFC3(buffer);
	if (registers == null || registers.byteLength < 6) {
		throw new modbus.ModbusError("No firmware version in the answer", 3);
	}
	// One register for the machine ID, then one byte for each number of the version
	return [2, 3, 4, 5].map((offset) => registers.getUint8(offset)).join(".");
}

/**
 * Generate the modbus RTU packet to read the current mode
 * */
function makeCurrentMode() {
	return modbus.makeFC3(SENECA_MB_SLAVE_ID, 1, MSCRegisters.CurrentMode);
}

/**
 * Generate the modbus RTU packet to read the current battery level
 * */
function makeBatteryLevel() {
	return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.BatteryMeasure);
}

/**
 * Parses the register with battery level
 * @param {ArrayBuffer} buffer FC3 answer 
 * @returns {number} battery level in V
 */
function parseBattery(buffer) {
	const registers = modbus.parseFC3(buffer);
	return modbus.getFloat32LEBS(registers, 0);
}

/**
 * Generate the modbus RTU packet to read the main flags (options of the meter)
 * */
function makeMainFlagsRequest() {
	return modbus.makeFC3(SENECA_MB_SLAVE_ID, 1, MSCRegisters.MainFlags);
}

/**
 * Tells if the meter beeps while a measurement error is active
 * @param {ArrayBuffer} buffer FC3 answer to makeMainFlagsRequest
 * @returns {boolean} true if the error beep is active
 */
function parseErrorBeep(buffer) {
	const registers = modbus.parseFC3(buffer);
	if (registers == null || registers.byteLength < 2) {
		throw new modbus.ModbusError("No main flags in the answer", 3);
	}
	return (registers.getUint16(0, false) & FLAG_ERROR_BEEP_MUTE) === 0;
}

/**
 * Parse the Seneca MSC serial as per the UI interface
 * @param {ArrayBuffer} buffer modbus answer packet (FC3)
 */
function parseSerialNumber(buffer) {
	const registers = modbus.parseFC3(buffer);
	if (registers == null || registers.byteLength < 4) {
		throw new Error("Invalid serial number response");
	}
	const val1 = registers.getUint16(0, false);
	const val2 = registers.getUint16(2, false);
	const serial = ((val2 << 16) + val1).toString();
	if (serial.length > 5) {
		return serial.substr(0, 5) + "_" + serial.substr(5, serial.length - 5);
	}
	return serial;
}

/**
 * Parses the state of the meter. May throw.
 * @param {ArrayBuffer} buffer modbus answer packet (FC3)
 * @param {CommandType} currentMode if the registers contains an IGNORE value, returns the current mode
 * @returns {CommandType} meter mode
 */
function parseCurrentMode(buffer, currentMode) {
	const registers = modbus.parseFC3(buffer);
	if (registers == null || registers.byteLength < 2) {
		throw new Error("Invalid mode response");
	}
	const val1 = registers.getUint16(0, false);

	if (val1 === CommandType.RESERVED || val1 === CommandType.GEN_RESERVED || val1 === CommandType.RESERVED_2) { // Must be ignored, internal states of the meter
		return currentMode;
	}
	const value = utils.Parse(CommandType, val1);
	if (value == null)
		throw new Error("Unknown meter mode : " + val1);

	if (val1 === constants.ContinuityImpl && btState.continuity)
	{
		return CommandType.Continuity;
	}
	return val1;
}
/**
 * Sets the current mode.
 * @param {number} mode
 * @returns {ArrayBuffer|null}
 */
function makeModeRequest(mode) {
	const value = utils.Parse(CommandType, mode);
	const CHANGE_STATUS = 1;

	// Filter invalid commands
	if (value == null || value === CommandType.NONE_UNKNOWN) {
		return null;
	}

	btState.continuity = false;

	if (mode > CommandType.NONE_UNKNOWN && mode <= CommandType.OFF) { // Measurements
		if (Number(mode) === CommandType.Continuity)
		{
			mode = constants.ContinuityImpl;
			btState.continuity = true;
		}
		return modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.CMD, [CHANGE_STATUS, mode]);
	}
	else if (mode > CommandType.OFF && mode < CommandType.GEN_RESERVED) { // Generations
		switch (mode) {
		case CommandType.GEN_THERMO_B:
		case CommandType.GEN_THERMO_E:
		case CommandType.GEN_THERMO_J:
		case CommandType.GEN_THERMO_K:
		case CommandType.GEN_THERMO_L:
		case CommandType.GEN_THERMO_N:
		case CommandType.GEN_THERMO_R:
		case CommandType.GEN_THERMO_S:
		case CommandType.GEN_THERMO_T:
			// Cold junction not configured
			return modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.GEN_CMD, [CHANGE_STATUS, mode]);
		case CommandType.GEN_Cu50_3W:
		case CommandType.GEN_Cu50_2W:
		case CommandType.GEN_Cu100_2W:
		case CommandType.GEN_Ni100_2W:
		case CommandType.GEN_Ni120_2W:
		case CommandType.GEN_PT100_2W:
		case CommandType.GEN_PT500_2W:
		case CommandType.GEN_PT1000_2W:
		default:
			// All the simple cases 
			return modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.GEN_CMD, [CHANGE_STATUS, mode]);
		}

	}
	return null;
}

/**
 * When the meter is measuring, make the modbus request of the value
 * @param {CommandType} mode
 * @returns {ArrayBuffer} modbus RTU packet
 */
function makeMeasureRequest(mode) {
	switch (mode) {
	case CommandType.OFF:
		return null;
	case CommandType.THERMO_B:
	case CommandType.THERMO_E:
	case CommandType.THERMO_J:
	case CommandType.THERMO_K:
	case CommandType.THERMO_L:
	case CommandType.THERMO_N:
	case CommandType.THERMO_R:
	case CommandType.THERMO_S:
	case CommandType.THERMO_T:
		return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.TempMeasure);
	case CommandType.Continuity:
	case CommandType.Cu50_2W:
	case CommandType.Cu50_3W:
	case CommandType.Cu50_4W:
	case CommandType.Cu100_2W:
	case CommandType.Cu100_3W:
	case CommandType.Cu100_4W:
	case CommandType.Ni100_2W:
	case CommandType.Ni100_3W:
	case CommandType.Ni100_4W:
	case CommandType.Ni120_2W:
	case CommandType.Ni120_3W:
	case CommandType.Ni120_4W:
	case CommandType.PT100_2W:
	case CommandType.PT100_3W:
	case CommandType.PT100_4W:
	case CommandType.PT500_2W:
	case CommandType.PT500_3W:
	case CommandType.PT500_4W:
	case CommandType.PT1000_2W:
	case CommandType.PT1000_3W:
	case CommandType.PT1000_4W:
		return modbus.makeFC3(SENECA_MB_SLAVE_ID, 4, MSCRegisters.RtdTemperatureMeasure); // Temp-Ohm
	case CommandType.Frequency:
		return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.FrequencyMeasure);
	case CommandType.PulseTrain:
		return modbus.makeFC3(SENECA_MB_SLAVE_ID, 4, MSCRegisters.PulseOFFMeasure); // ON-OFF
	case CommandType.LoadCell:
		return modbus.makeFC3(SENECA_MB_SLAVE_ID, 4, MSCRegisters.LoadCellMeasure);
	case CommandType.mA_passive:
	case CommandType.mA_active:
	case CommandType.V:
	case CommandType.mV:
		return modbus.makeFC3(SENECA_MB_SLAVE_ID, 6, MSCRegisters.MinMeasure); // Min-Max-Meas
	default:
		throw new Error("Mode not managed :" + btState.meter.mode);
	}
}

/**
 * Parse the measure read from the meter
 * @param {ArrayBuffer} buffer modbus rtu answer (FC3)
 * @param {CommandType} mode current mode of the meter
 * @returns {array} an array with first element "Measure name (units)":Value, second Timestamp:acquisition
 */
function parseMeasure(buffer, mode) {
	const responseFC3 = modbus.parseFC3(buffer);
	let meas = 0, meas2, min, max, value;

	// All measures are float
	if (responseFC3 == null)
		return {};

	switch (mode) {
	case CommandType.THERMO_B:
	case CommandType.THERMO_E:
	case CommandType.THERMO_J:
	case CommandType.THERMO_K:
	case CommandType.THERMO_L:
	case CommandType.THERMO_N:
	case CommandType.THERMO_R:
	case CommandType.THERMO_S:
	case CommandType.THERMO_T:
		meas = modbus.getFloat32LEBS(responseFC3, 0);
		value = Math.round(meas * 100) / 100;
		return {
			"Description": "Temperature",
			"Value": value,
			"Unit": "°C",
			"Timestamp": new Date().toISOString()
		};
	case CommandType.Cu50_2W:
	case CommandType.Cu50_3W:
	case CommandType.Cu50_4W:
	case CommandType.Cu100_2W:
	case CommandType.Cu100_3W:
	case CommandType.Cu100_4W:
	case CommandType.Ni100_2W:
	case CommandType.Ni100_3W:
	case CommandType.Ni100_4W:
	case CommandType.Ni120_2W:
	case CommandType.Ni120_3W:
	case CommandType.Ni120_4W:
	case CommandType.PT100_2W:
	case CommandType.PT100_3W:
	case CommandType.PT100_4W:
	case CommandType.PT500_2W:
	case CommandType.PT500_3W:
	case CommandType.PT500_4W:
	case CommandType.PT1000_2W:
	case CommandType.PT1000_3W:
	case CommandType.PT1000_4W:
		meas = modbus.getFloat32LEBS(responseFC3, 0);
		meas2 = modbus.getFloat32LEBS(responseFC3, 4);
		return {
			"Description": "Temperature",
			"Value": Math.round(meas * 10) / 10,
			"Unit": "°C",
			"SecondaryDescription": "Resistance",
			"SecondaryValue": Math.round(meas2 * 10) / 10,
			"SecondaryUnit": "Ohms",
			"Timestamp": new Date().toISOString()
		};
	case CommandType.Continuity:
		meas2 = modbus.getFloat32LEBS(responseFC3, 4);
		return {
			"Description": "Continuity",
			"Value": (meas2 < btState.continuityThreshold) ? 1 : 0,
			"Unit": "None",
			"SecondaryDescription": "Resistance",
			"SecondaryValue": Math.round(meas2 * 10) / 10,
			"SecondaryUnit": "Ohms",
			"Timestamp": new Date().toISOString()
		};
	case CommandType.Frequency:
		meas = modbus.getFloat32LEBS(responseFC3, 0);
		// Sensibilità mancanti
		return {
			"Description": "Frequency",
			"Value": Math.round(meas * 10) / 10,
			"Unit": "Hz",
			"Timestamp": new Date().toISOString()
		};
	case CommandType.mA_active:
	case CommandType.mA_passive:
		min = modbus.getFloat32LEBS(responseFC3, 0);
		max = modbus.getFloat32LEBS(responseFC3, 4);
		meas = modbus.getFloat32LEBS(responseFC3, 8);
		return {
			"Description": "Current",
			"Value": Math.round(meas * 100) / 100,
			"Unit": "mA",
			"Minimum": Math.round(min * 100) / 100,
			"Maximum": Math.round(max * 100) / 100,
			"Timestamp": new Date().toISOString()
		};
	case CommandType.V:
		min = modbus.getFloat32LEBS(responseFC3, 0);
		max = modbus.getFloat32LEBS(responseFC3, 4);
		meas = modbus.getFloat32LEBS(responseFC3, 8);
		return {
			"Description": "Voltage",
			"Value": Math.round(meas * 100) / 100,
			"Unit": "V",
			"Minimum": Math.round(min * 100) / 100,
			"Maximum": Math.round(max * 100) / 100,
			"Timestamp": new Date().toISOString()
		};
	case CommandType.mV:
		min = modbus.getFloat32LEBS(responseFC3, 0);
		max = modbus.getFloat32LEBS(responseFC3, 4);
		meas = modbus.getFloat32LEBS(responseFC3, 8);
		return {
			"Description": "Voltage",
			"Value": Math.round(meas * 100) / 100,
			"Unit": "mV",
			"Minimum": Math.round(min * 100) / 100,
			"Maximum": Math.round(max * 100) / 100,
			"Timestamp": new Date().toISOString()
		};
	case CommandType.PulseTrain:
		// The meter gives the count of falling edges first, then the count of rising edges
		meas = modbus.getUint32LEBS(responseFC3, 4);
		meas2 = modbus.getUint32LEBS(responseFC3, 0);
		// Soglia e sensibilità mancanti
		return {
			"Description": "Pulse ON",
			"Value": meas,
			"Unit": "",
			"SecondaryDescription": "Pulse OFF",
			"SecondaryValue": meas2,
			"SecondaryUnit": "",
			"Timestamp": new Date().toISOString()
		};
	case CommandType.LoadCell:
		meas = Math.round(modbus.getFloat32LEBS(responseFC3, 0) * 1000) / 1000;
		// Kg mancanti
		// Sensibilità, tara, portata mancanti
		return {
			"Description": "Imbalance",
			"Value": meas,
			"Unit": "mV/V",
			"Timestamp": new Date().toISOString()
		};
	default:
		return {
			"Description": "Unknown",
			"Value": Math.round(meas * 1000) / 1000,
			"Unit": "?",
			"Timestamp": new Date().toISOString()
		};
	}
}

/**
 * Reads the status flags from measurement mode
 * @returns {ArrayBuffer} modbus RTU request to send
 */
function makeQualityBitRequest() {
	return modbus.makeFC3(SENECA_MB_SLAVE_ID, 1, MSCRegisters.MeasureFlags);
}

/**
 * Checks if the error bit status
 * @param {ArrayBuffer} buffer
 * @returns {boolean} true if there is no error
 */
function isQualityValid(buffer) {
	const responseFC3 = modbus.parseFC3(buffer);
	return ((responseFC3.getUint16(0, false) & (1 << 13)) === 0);
}

/**
 * Reads the generation flags status from the meter
 * @returns {ArrayBuffer} modbus RTU request to send
 */
function makeGenStatusRead() {
	return modbus.makeFC3(SENECA_MB_SLAVE_ID, 1, MSCRegisters.GenerationFlags);
}

/**
 * Checks if the error bit is NOT set in the generation flags
 * @param {ArrayBuffer} responseFC3
 * @returns {boolean} true if there is no error
 */
function parseGenStatus(buffer, mode) {
	const responseFC3 = modbus.parseFC3(buffer);
	switch (mode) {
	case CommandType.GEN_mA_active:
	case CommandType.GEN_mA_passive:
		return ((responseFC3.getUint16(0, false) & (1 << 15)) === 0) && // Gen error
                ((responseFC3.getUint16(0, false) & (1 << 14)) === 0); // Self generation I check
	default:
		return (responseFC3.getUint16(0, false) & (1 << 15)) === 0; // Gen error
	}
}


/**
 * Checks that the setpoints of a command make sense for the meter.
 * The result is advisory : the command is still executed, as it always was.
 * @param {CommandType} mode generation or setting command
 * @param {number} setpoint first setpoint
 * @param {number} setpoint2 second setpoint (frequency in Hz for pulses)
 * @returns {string|null} description of the problem, or null if the setpoints are valid
 */
function validateSetpoints(mode, setpoint, setpoint2) {
	const isPositive = (v) => typeof v === "number" && Number.isFinite(v) && v > 0;
	const isInRange = (v, min, max) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;

	switch (mode) {
	case CommandType.GEN_Frequency:
		if (!isPositive(setpoint) || setpoint > MAX_GEN_FREQUENCY_HZ)
			return "Frequency must be above 0 and at most " + MAX_GEN_FREQUENCY_HZ + " Hz";
		break;
	case CommandType.GEN_PulseTrain:
		if (!isInRange(setpoint, 0, 0x7FFFFFFF))
			return "Pulses count must be a positive number";
		if (!isPositive(setpoint2) || setpoint2 > MAX_GEN_FREQUENCY_HZ)
			return "Pulses frequency must be above 0 and at most " + MAX_GEN_FREQUENCY_HZ + " Hz";
		break;
	case CommandType.SET_Ulow:
	case CommandType.SET_Uhigh:
	case CommandType.SET_UThreshold_F:
		if (!isInRange(setpoint, 0, constants.MAX_U_GEN))
			return "Voltage must be between 0 and " + constants.MAX_U_GEN + " V";
		break;
	case CommandType.SET_ShutdownDelay:
		if (setpoint !== 0 && !isInRange(setpoint, MIN_POWER_OFF_DELAY_S, MAX_POWER_OFF_DELAY_S))
			return "Delay must be 0 (no auto power off) or between " + MIN_POWER_OFF_DELAY_S + " and " + MAX_POWER_OFF_DELAY_S + " s";
		break;
	case CommandType.SET_ContinuityThreshold:
		if (!isPositive(setpoint))
			return "Continuity threshold must be above 0 Ohm";
		break;
	case CommandType.SET_ERROR_BEEP:
		if (setpoint !== 0 && setpoint !== 1)
			return "Error beep must be 0 (muted) or 1 (active)";
		break;
	default:
		break;
	}
	return null;
}

/**
 * Splits the period of a frequency into the durations of the two levels.
 * The meter counts 50 µs ticks and a duration of 0 tick freezes its output for hours,
 * so each level lasts one tick at least when the frequency is a usable number.
 * @param {number} frequency in Hz
 * @returns {number[]} TICK1 and TICK2
 */
function makeGenTicks(frequency) {
	let total = Math.round(GEN_TICKS_PER_SECOND / frequency);
	if (typeof frequency === "number" && Number.isFinite(frequency) && frequency > 0) {
		total = Math.max(total, 2);
	}
	const tick1 = Math.floor(total / 2);
	return [tick1, total - tick1];
}

/**
 * Returns a buffer with the modbus-rtu request to be sent to Seneca
 * @param {CommandType} mode generation mode
 * @param {number} setpoint the value to set (mV/V/A/Hz/°C) except for pulses num_pulses
 * @param {number} setpoint2 frequency in Hz
 */
function makeSetpointRequest(mode, setpoint, setpoint2) {
	let ticks, registers, p1, p2, sp2, sp3;
	let dt = new ArrayBuffer(4);
	let dv = new DataView(dt);

	modbus.setFloat32LEBS(dv, 0, setpoint);
	const sp = [dv.getUint16(0, false), dv.getUint16(2, false)];

	const dtInt = new ArrayBuffer(4);
	const dvInt = new DataView(dtInt);
	modbus.setUint32LEBS(dvInt, 0, setpoint);
	const spInt = [dvInt.getUint16(0, false), dvInt.getUint16(2, false)];

	switch (mode) {
	case CommandType.GEN_V:
	case CommandType.GEN_mV:
		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.VoltageSetpoint, sp)]; // V / mV setpoint
	case CommandType.GEN_mA_active:
	case CommandType.GEN_mA_passive:
		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.CurrentSetpoint, sp)]; // I setpoint
	case CommandType.GEN_Cu50_3W:
	case CommandType.GEN_Cu50_2W:
	case CommandType.GEN_Cu100_2W:
	case CommandType.GEN_Ni100_2W:
	case CommandType.GEN_Ni120_2W:
	case CommandType.GEN_PT100_2W:
	case CommandType.GEN_PT500_2W:
	case CommandType.GEN_PT1000_2W:
		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.RTDTemperatureSetpoint, sp)]; // °C setpoint
	case CommandType.GEN_THERMO_B:
	case CommandType.GEN_THERMO_E:
	case CommandType.GEN_THERMO_J:
	case CommandType.GEN_THERMO_K:
	case CommandType.GEN_THERMO_L:
	case CommandType.GEN_THERMO_N:
	case CommandType.GEN_THERMO_R:
	case CommandType.GEN_THERMO_S:
	case CommandType.GEN_THERMO_T:
		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.ThermoTemperatureSetpoint, sp)]; // °C setpoint
	case CommandType.GEN_LoadCell:
		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.LoadCellSetpoint, sp)]; // mV/V setpoint
	case CommandType.GEN_Frequency:
		dt = new ArrayBuffer(8); // 2 Uint32
		dv = new DataView(dt);

		ticks = makeGenTicks(setpoint);
		dv.setUint32(0, ticks[0], false); // TICK1
		dv.setUint32(4, ticks[1], false); // TICK2

		// Byte-swapped little endian
		registers = [dv.getUint16(2, false), dv.getUint16(0, false),
			dv.getUint16(6, false), dv.getUint16(4, false)];

		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.FrequencyTICK1, registers)];

	case CommandType.GEN_PulseTrain:
		dt = new ArrayBuffer(12); // 3 Uint32 
		dv = new DataView(dt);

		ticks = makeGenTicks(setpoint2);

		// The meter counts the level changes : two for each pulse
		dv.setUint32(0, 2 * setpoint, false); // NUM_PULSES
		dv.setUint32(4, ticks[0], false); // TICK1
		dv.setUint32(8, ticks[1], false); // TICK2

		registers = [dv.getUint16(2, false), dv.getUint16(0, false)];
		p1 = modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.PulsesCount, registers); // must split in two to stay <= 20 bytes for the full rtu packet
            
		registers = [ dv.getUint16(6, false), dv.getUint16(4, false),
			dv.getUint16(10, false), dv.getUint16(8, false)];
		p2 = modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.FrequencyTICK1, registers);
		return [p1, p2];
	case CommandType.SET_UThreshold_F:
		// U min for freq measurement. The command makes the meter load the level, a write to ThresholdU_Freq does not.
		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.AUX3, sp),
			modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.CMD, [CMD_SET_TRIGGER_LEVEL])];
	case CommandType.SET_Sensitivity_uS:
		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.Sensibility_uS_OFF,
			[spInt[0], spInt[1], spInt[0], spInt[1]])]; // uV for pulse train measurement to ON / OFF
	case CommandType.SET_ColdJunction:
		// Voltage of the thermocouple at the cold junction temperature, in mV.
		// The meter only uses it when the manual cold junction flags are set.
		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.ColdJunction, sp),
			modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.GenColdJunction, sp),
			modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.CMD,
				[CMD_SET_FLAGS, FLAGS_SET, FLAG_MANUAL_COLD_JUNCTION_MEAS | FLAG_MANUAL_COLD_JUNCTION_GEN])];
	case CommandType.SET_Ulow:
		modbus.setFloat32LEBS(dv, 0, setpoint / constants.MAX_U_GEN); // Must convert V into a % 0..MAX_U_GEN
		sp2 = [dv.getUint16(0, false), dv.getUint16(2, false)];
		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.GenUlowPerc, sp2)]; // U low for freq / pulse gen
	case CommandType.SET_Uhigh:
		modbus.setFloat32LEBS(dv, 0, setpoint / constants.MAX_U_GEN); // Must convert V into a % 0..MAX_U_GEN
		sp3 = [dv.getUint16(0, false), dv.getUint16(2, false)];
		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.GenUhighPerc, sp3)]; // U high for freq / pulse gen            
	case CommandType.SET_ShutdownDelay:
		// Delay in sec. The command also restarts the countdown : writing PowerOffDelay alone
		// can switch the meter off, when the previous countdown has already expired.
		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.CMD, [CMD_SET_POWER_OFF_DELAY, Math.round(setpoint)])];
	case CommandType.SET_ContinuityThreshold:
		return []; // Kept by the library, see SenecaMSC.writeSetpoints
	case CommandType.SET_ERROR_BEEP:
		// The flag of the meter is a mute : only 0 sets it, any other value gives the beep back.
		// The meter keeps the flag in its flash memory, and only writes it when it changes.
		return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.CMD,
			[CMD_SET_FLAGS, setpoint === 0 ? FLAGS_SET : FLAGS_CLEAR, FLAG_ERROR_BEEP_MUTE])];
	case CommandType.OFF:
		return []; // No setpoint
	default:
		throw new Error("Not handled");
	}
}

/**
 * Reads the setpoint
 * @param {CommandType} mode
 * @returns {ArrayBuffer} modbus RTU request
 */
function makeSetpointRead(mode) {
	switch (mode) {
	case CommandType.GEN_V:
	case CommandType.GEN_mV:
		return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.VoltageSetpoint); // mV or V setpoint
	case CommandType.GEN_mA_active:
	case CommandType.GEN_mA_passive:
		return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.CurrentSetpoint); // A setpoint
	case CommandType.GEN_Cu50_3W:
	case CommandType.GEN_Cu50_2W:
	case CommandType.GEN_Cu100_2W:
	case CommandType.GEN_Ni100_2W:
	case CommandType.GEN_Ni120_2W:
	case CommandType.GEN_PT100_2W:
	case CommandType.GEN_PT500_2W:
	case CommandType.GEN_PT1000_2W:
		return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.RTDTemperatureSetpoint); // °C setpoint
	case CommandType.GEN_THERMO_B:
	case CommandType.GEN_THERMO_E:
	case CommandType.GEN_THERMO_J:
	case CommandType.GEN_THERMO_K:
	case CommandType.GEN_THERMO_L:
	case CommandType.GEN_THERMO_N:
	case CommandType.GEN_THERMO_R:
	case CommandType.GEN_THERMO_S:
	case CommandType.GEN_THERMO_T:
		return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.ThermoTemperatureSetpoint); // °C setpoint
	case CommandType.GEN_Frequency:
	case CommandType.GEN_PulseTrain:
		return modbus.makeFC3(SENECA_MB_SLAVE_ID, 4, MSCRegisters.FrequencyTICK1); // Frequency setpoint (TICKS)
	case CommandType.GEN_LoadCell:
		return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.LoadCellSetpoint); // mV/V setpoint
	case CommandType.NONE_UNKNOWN:
	case CommandType.OFF:
		return null;
	}
	throw new Error("Not handled");
}

/**
 * Parses the answer about SetpointRead
 * @param {ArrayBuffer} registers FC3 parsed answer
 * @returns {number} the last setpoint
 */
function parseSetpointRead(buffer, mode) {
	// Round to two digits
	const registers = modbus.parseFC3(buffer);
	const rounded = Math.round(modbus.getFloat32LEBS(registers, 0) * 100) / 100;
	let tick1, tick2, fON, fOFF;

	switch (mode) {
	case CommandType.GEN_mA_active:
	case CommandType.GEN_mA_passive:
		return {
			"Description": "Current",
			"Value": rounded,
			"Unit": "mA",
			"Timestamp": new Date().toISOString()
		};
	case CommandType.GEN_V:
		return {
			"Description": "Voltage",
			"Value": rounded,
			"Unit": "V",
			"Timestamp": new Date().toISOString()
		};
	case CommandType.GEN_mV:
		return {
			"Description": "Voltage",
			"Value": rounded,
			"Unit": "mV",
			"Timestamp": new Date().toISOString()
		};
	case CommandType.GEN_LoadCell:
		return {
			"Description": "Imbalance",
			"Value": rounded,
			"Unit": "mV/V",
			"Timestamp": new Date().toISOString()
		};
	case CommandType.GEN_Frequency:
	case CommandType.GEN_PulseTrain:
		tick1 = modbus.getUint32LEBS(registers, 0);
		tick2 = modbus.getUint32LEBS(registers, 4);
		fON = 0.0;
		fOFF = 0.0;
		if (tick1 !== 0)
			fON = Math.round(1 / (tick1 * 2 / 20000.0) * 10.0) / 10; // Need one decimal place for HZ
		if (tick2 !== 0)
			fOFF = Math.round(1 / (tick2 * 2 / 20000.0) * 10.0) / 10; // Need one decimal place for HZ
		return {
			"Description": "Frequency ON",
			"Value": fON,
			"Unit": "Hz",
			"SecondaryDescription": "Frequency OFF",
			"SecondaryValue": fOFF,
			"SecondaryUnit": "Hz",
			"Timestamp": new Date().toISOString()
		};
	case CommandType.GEN_Cu50_2W:
	case CommandType.GEN_Cu100_2W:
	case CommandType.GEN_Ni100_2W:
	case CommandType.GEN_Ni120_2W:
	case CommandType.GEN_PT100_2W:
	case CommandType.GEN_PT500_2W:
	case CommandType.GEN_PT1000_2W:
	case CommandType.GEN_THERMO_B:
	case CommandType.GEN_THERMO_E:
	case CommandType.GEN_THERMO_J:
	case CommandType.GEN_THERMO_K:
	case CommandType.GEN_THERMO_L:
	case CommandType.GEN_THERMO_N:
	case CommandType.GEN_THERMO_R:
	case CommandType.GEN_THERMO_S:
	case CommandType.GEN_THERMO_T:
		return {
			"Description": "Temperature",
			"Value": rounded,
			"Unit": "°C",
			"Timestamp": new Date().toISOString()
		};
	default:
		return {
			"Description": "Unknown",
			"Value": rounded,
			"Unit": "?",
			"Timestamp": new Date().toISOString()
		};
	}

}

export {
	MSCRegisters, makeSerialNumber, makeCurrentMode, makeBatteryLevel, parseBattery, parseSerialNumber,
	makeMainFlagsRequest, parseErrorBeep, makeFirmwareVersion, parseFirmwareVersion,
	parseCurrentMode, makeModeRequest, makeMeasureRequest, parseMeasure, makeQualityBitRequest, isQualityValid,
	makeGenStatusRead, parseGenStatus, validateSetpoints, makeSetpointRequest, makeSetpointRead, parseSetpointRead,
	MAX_GEN_FREQUENCY_HZ, MIN_POWER_OFF_DELAY_S, MAX_POWER_OFF_DELAY_S
};