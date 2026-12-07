const MSC = require("../meterApi");
const bluetooth = require("../bluetooth");

/*
// This prevents jest from adding verbose headers to the logs when the --verbose is set
if (global.console.constructor.name === 'CustomConsole') {
    // you can also override the global.console with another CustomConsole of yours, like https://stackoverflow.com/a/57443150
    global.console = require('console');
}
log.info = console.info;
log.debug = console.debug;
log.trace = console.trace;
log.error = console.error;
log.warn = console.warn;
*/
var CommandType = MSC.CommandType;
bluetooth.SetSimulation(true);

jest.setTimeout(60 * 1000);

describe("Executing commands with simulated device", () => {
	test("Pair succeeds", async () => {
		const result = await MSC.Pair(false);
		// Will fail without navigator object
		expect(result).toBeTruthy();

		const data = await MSC.GetState();
		expect(data.status).not.toBe(MSC.State.STOPPED);
		expect(data.ready).toBeTruthy();
		expect(data.initializing).toBeFalsy();

		const result2 = await MSC.Pair(true);
		// Will fail without navigator object
		expect(result2).toBeTruthy();

		const data2 = await MSC.GetState();
		expect(data2.status).not.toBe(MSC.State.STOPPED);
		expect(data2.ready).toBeTruthy();
		expect(data2.initializing).toBeFalsy();
	});

	test("JSON Execute works with Command returned", async () => {
		// Now loop through all possible commands
		for (let ctype in MSC.CommandType) {
			var comm = MSC.Command.CreateTwoSP(MSC.CommandType[ctype], 5.0, 1.2);
			if (comm.isGeneration() || comm.isMeasurement())
			{
				if (comm.type == MSC.CommandType.GEN_Frequency)
					continue; // Missing trace

				let result = JSON.parse(await MSC.ExecuteJSON(JSON.stringify(comm)));

				expect(result).toHaveProperty("error");
				expect(result).toHaveProperty("pending");
				expect(result).toHaveProperty("setpoint");
				expect(result.pending).toBeFalsy();
				expect(result.error).toBeFalsy();
				console.log("command=%s -> %s", comm, result);
				if (comm.isGeneration()) {
					expect(result.setpoint).toBe(5);
					expect(result.setpoint2).toBe(1.2);
				}
			}
		}
	});


	test("SimpleExecuteJSON test will all commands", async () => {
		for (let ctype in MSC.CommandType) {
			var comm = MSC.Command.CreateOneSP(MSC.CommandType[ctype], 5.0);

			if (comm.isGeneration() || comm.isMeasurement())
			{
				if (comm.type == MSC.CommandType.GEN_Frequency)
					continue; // Missing trace

				let result = JSON.parse(await MSC.SimpleExecuteJSON(JSON.stringify(comm)));
				expect(result).not.toBeNull();
				expect(result).toHaveProperty("success");
				expect(result).toHaveProperty("message");
				expect(result).toHaveProperty("value");
				expect(result).toHaveProperty("unit");
				if (comm.isGeneration()) {
					expect(result).toHaveProperty("secondary_unit");
					expect(result).toHaveProperty("secondary_value");
				}
				expect(result.success).toBeTruthy();
				expect(result.message).not.toBeNull();
				console.log("SimpleExecuteJSON=%s -> %s", comm, result);
			}
		}
	});

	test("Setting commands are executed", async () => {
		const settings = [
			[CommandType.SET_Ulow, 5.0], [CommandType.SET_Uhigh, 5.0], [CommandType.SET_UThreshold_F, 5.0],
			[CommandType.SET_Sensitivity_uS, 5.0], [CommandType.SET_ColdJunction, 1.25],
			[CommandType.SET_ShutdownDelay, 300], [CommandType.SET_ShutdownDelay, 0],
			[CommandType.SET_ContinuityThreshold, 75]
		];
		for (const [ctype, setpoint] of settings) {
			const result = await MSC.Execute(MSC.Command.CreateOneSP(ctype, setpoint));
			expect(result.pending).toBeFalsy();
			expect(result.error).toBeFalsy();
		}
		const state = await MSC.GetState();
		expect(state.ready).toBeTruthy();
	});

	test("Firmware version is reported by GetState", async () => {
		expect((await MSC.GetState()).deviceFirmware).toBe("1.0.0.44");
		expect(JSON.parse(await MSC.GetStateJSON()).deviceFirmware).toBe("1.0.0.44");
	});

	test("Error beep is muted, restored and reported by GetState", async () => {
		expect((await MSC.GetState()).errorBeep).toBe(true);

		var result = await MSC.Execute(MSC.Command.CreateOneSP(CommandType.SET_ERROR_BEEP, 0));
		expect(result.error).toBeFalsy();
		expect((await MSC.GetState()).errorBeep).toBe(false);
		expect(JSON.parse(await MSC.GetStateJSON()).errorBeep).toBe(false);

		// Another command does not change it
		result = await MSC.Execute(MSC.Command.CreateOneSP(CommandType.SET_ColdJunction, 1.25));
		expect(result.error).toBeFalsy();
		expect((await MSC.GetState()).errorBeep).toBe(false);

		result = JSON.parse(await MSC.ExecuteJSON(JSON.stringify(MSC.Command.CreateOneSP(CommandType.SET_ERROR_BEEP, 1))));
		expect(result.error).toBeFalsy();
		expect((await MSC.GetState()).errorBeep).toBe(true);
	});

	test("Commands accepted by previous versions are still accepted", async () => {
		const lenient = [
			new MSC.Command(CommandType.NONE_UNKNOWN),
			new MSC.Command(39),
			MSC.Command.CreateOneSP(CommandType.GEN_PulseTrain, 10),
			MSC.Command.CreateOneSP(CommandType.SET_Uhigh, 100),
			MSC.Command.CreateOneSP(CommandType.SET_ShutdownDelay, 5),
			MSC.Command.CreateOneSP(CommandType.SET_ShutdownDelay, 65535),
			MSC.Command.CreateOneSP(CommandType.GEN_Frequency, 20000),
			new MSC.Command(CommandType.OFF)
		];
		for (const command of lenient) {
			const result = await MSC.Execute(command);
			expect(result.pending).toBeFalsy();
			expect(result.error).toBeFalsy();
		}
	});

	test("Commands that cannot be executed fail without blocking the API", async () => {
		// Used to be retried forever, and Execute never returned
		const impossible = MSC.Command.CreateOneSP(2000, 1.0);
		const result = await MSC.Execute(impossible);
		expect(result.pending).toBeFalsy();
		expect(result.error).toBeTruthy();

		const simple = await MSC.SimpleExecute(MSC.Command.CreateOneSP(2000, 1.0));
		expect(simple.success).toBeFalsy();

		// The API still works afterwards
		const after = await MSC.Execute(MSC.Command.CreateOneSP(CommandType.GEN_V, 1.0));
		expect(after.pending).toBeFalsy();
		expect(after.error).toBeFalsy();
	});

	test("Stop succeeds after commands", async () => {
		expect(await MSC.Stop()).toBeTruthy();
		const state = await MSC.GetState();
		expect(state.ready).toBeFalsy();
	});
});
