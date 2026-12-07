const MSC = require("../meterApi");
const { SenecaMSC } = require("../classes/SenecaMSC");
const utils = require("../utils");

const constants = { CommandType: MSC.CommandType };

describe("Answers lost while reading the meter", () => {
	const QUALITY_OK = utils.hex2buf("19 03 02 00 00 98 46");

	/**
	 * Meter answering the status request, then loosing the connection : SendAndResponse returns nothing
	 */
	function meterLoosingSecondAnswer() {
		var count = 0;
		return new SenecaMSC(async () => (count++ == 0) ? QUALITY_OK : undefined);
	}

	test("Lost measure is an error, never a null measure", async () => {
		await expect(meterLoosingSecondAnswer().getMeasures(constants.CommandType.V)).rejects.toThrow();
	});

	test("Lost setpoint is an error, never a null setpoint", async () => {
		await expect(meterLoosingSecondAnswer().getSetpoints(constants.CommandType.GEN_V)).rejects.toThrow();
	});
});
