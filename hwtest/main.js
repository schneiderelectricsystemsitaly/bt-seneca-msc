"use strict";
const { MSC, bluetooth, btState, senecaMB, modbus, constants } = HW;
const CT = constants.CommandType;
const State = constants.State;
const REG = senecaMB.MSCRegisters;
const t0 = performance.now();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => Math.round(performance.now() - t0);

function log(text) {
	const area = document.getElementById("log");
	area.value += String(now()).padStart(7) + " ms  " + text + "\n";
	area.scrollTop = area.scrollHeight;
}
function prompt_(text) { document.getElementById("prompt").textContent = text; }
function modeName(value) {
	return (Object.keys(CT).find((k) => CT[k] === value) ?? "?") + "(" + value + ")";
}

// ---- Record of what is really written to the meter ----
let writes = [];
let requestCount = 0;
// Every request and its answer, byte for byte, in the format of modbusTestData.testTraces
const traces = [];
const hex = (buffer) => [...new Uint8Array(buffer)].map((x) => x.toString(16).padStart(2, "0")).join(" ");
function hookAnswers() {
	const cr = btState.charRead;
	if (cr == null || cr.__hooked) return;
	cr.addEventListener("characteristicvaluechanged", (event) => {
		const value = event.target.value;
		if (value != null && traces.length > 0) {
			const v = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
			const last = traces[traces.length - 1];
			last.answer = (last.answer + " " + hex(v)).trim(); // an answer may come in several notifications
		}
	});
	cr.__hooked = true;
}
function hookWrites() {
	const cw = btState.charWrite;
	if (cw == null || cw.__hooked) return;
	const original = cw.writeValueWithoutResponse.bind(cw);
	cw.writeValueWithoutResponse = (buffer) => {
		requestCount++;
		traces.push({ request: hex(buffer), answer: "" });
		const v = new DataView(buffer);
		if (v.getUint8(1) === 16) {
			const reg = v.getUint16(2, false), n = v.getUint16(4, false);
			const values = [];
			for (let i = 0; i < n; i++) values.push(v.getUint16(7 + 2 * i, false));
			let label = "FC16@" + reg + "[" + values.join(",") + "]";
			if ((reg === REG.CMD || reg === REG.GEN_CMD) && values[0] === 1 && n === 2) label = "MODE " + modeName(values[1]);
			else if (reg === REG.CMD && values[0] === 5) label = "CLEAR_STATS";
			else if (reg === REG.CMD && values[0] === 6) label = "RESET_POWEROFF";
			writes.push(label);
		}
		return original(buffer);
	};
	cw.__hooked = true;
}
function resetRecord() { hookWrites(); hookAnswers(); writes = []; requestCount = 0; }
function record() { return "writes=[" + writes.join(", ") + "] requests=" + requestCount; }

// ---- Raw access : the state machine is held in BUSY while the page talks to the meter ----
async function exclusive(fn) {
	while (!(btState.state === State.IDLE && btState.command == null)) await sleep(10);
	btState.state = State.BUSY;
	try {
		return await fn();
	} finally {
		if (btState.state === State.BUSY) btState.state = State.IDLE;
	}
}
const raw = (packet) => bluetooth.SendAndResponse(packet);
async function rawMode() {
	return modbus.parseFC3(await raw(senecaMB.makeCurrentMode())).getUint16(0, false);
}
async function rawQualityValid() {
	return senecaMB.isQualityValid(await raw(senecaMB.makeQualityBitRequest()));
}
async function rawFloats(mode, offsets) {
	const reg = modbus.parseFC3(await raw(senecaMB.makeMeasureRequest(mode)));
	return offsets.map((o) => modbus.getFloat32LEBS(reg, o));
}

// ---- API helpers ----
async function simple(type, setpoint) {
	const cmd = (setpoint === undefined) ? MSC.Command.CreateNoSP(type) : MSC.Command.CreateOneSP(type, setpoint);
	resetRecord();
	const start = performance.now();
	const res = await MSC.SimpleExecute(cmd);
	const elapsed = Math.round(performance.now() - start);
	const st = await MSC.GetState();
	log("SimpleExecute(" + modeName(type) + (setpoint === undefined ? "" : ", " + setpoint) + ") " + elapsed + " ms success=" + res.success
		+ " value=" + res.value + " " + (res.unit ?? "") + " secondary=" + res.secondary_value
		+ " | deviceMode=" + modeName(st.deviceMode) + " | " + record());
	log("        lastMeasure=" + JSON.stringify(st.lastMeasure));
	return res;
}
async function execute(type) {
	resetRecord();
	const start = performance.now();
	const cmd = await MSC.Execute(MSC.Command.CreateNoSP(type));
	log("Execute(" + modeName(type) + ") " + Math.round(performance.now() - start) + " ms error=" + cmd.error + " | " + record());
}
async function countdown(text, seconds) {
	for (let s = seconds; s > 0; s--) {
		prompt_(text + " (" + s + ")");
		await sleep(1000);
	}
}

/**
 * Polls as fast as the link allows, and logs a line each time the values change
 * @param {number} durationMs how long
 * @param {function} read async function returning a short string of what was read
 * @param {Array} cues [{at: ms, text: prompt}] instructions shown during the polling
 */
async function pollChanges(durationMs, read, cues) {
	const start = performance.now();
	let previous = null, samples = 0, changes = 0;
	cues = (cues ?? []).slice();
	while (performance.now() - start < durationMs) {
		const t = performance.now() - start;
		if (cues.length > 0 && t >= cues[0].at) {
			const cue = cues.shift();
			prompt_(cue.text);
			log("   ---- cue shown at +" + Math.round(t) + " ms : " + cue.text);
		}
		const value = await read();
		samples++;
		if (value !== previous) {
			changes++;
			log("   +" + String(Math.round(performance.now() - start)).padStart(5) + " ms  " + value);
			previous = value;
		}
	}
	log("   " + samples + " samples in " + durationMs + " ms (" + Math.round(durationMs / samples) + " ms each), " + changes + " changes");
}

async function run(name, fn) {
	document.querySelectorAll("button").forEach((b) => { if (!b.id.startsWith("copy")) b.disabled = true; });
	log("===== " + name + " =====");
	try {
		await fn();
		log("===== end of " + name + " =====");
		prompt_("Done : " + name);
	} catch (err) {
		log("!!!!! " + name + " failed : " + err);
		prompt_("Failed : " + err);
	}
	document.querySelectorAll("button").forEach((b) => { b.disabled = false; });
}

// ---- Steps ----
document.getElementById("pair").onclick = () => run("Pair", async () => {
	MSC.log.setLevel("warn");
	const ok = await MSC.Pair(true);
	const st = await MSC.GetState();
	log("Page version " + PAGE_VERSION);
	log("Pair=" + ok + " serial=" + st.deviceSerial + " firmware=" + st.deviceFirmware + " mode=" + modeName(st.deviceMode)
		+ " battery=" + st.batteryLevel + " userAgent=" + navigator.userAgent);
});

document.getElementById("t1").onclick = () => run("T1 API timing and packets", async () => {
	prompt_("T1 running, nothing to do...");
	await execute(CT.OFF);
	log("-- Continuity, 4 times : expect [MODE OFF, MODE Cu50_2W] then no MODE write");
	for (let i = 0; i < 4; i++) await simple(CT.Continuity);
	log("-- Threshold : expect no write at all, deviceMode still Continuity");
	await simple(CT.SET_ContinuityThreshold, 50);
	await simple(CT.Continuity);
	await simple(CT.SET_ContinuityThreshold, 75);
	log("-- V, 4 times : expect [MODE OFF, MODE V, CLEAR_STATS] then [CLEAR_STATS] only");
	for (let i = 0; i < 4; i++) await simple(CT.V);
	log("-- Commands sent back to back, 10 times, as a caller polling with SimpleExecute would do");
	for (let i = 0; i < 10; i++) await simple(CT.Continuity);
	const st = await MSC.GetState();
	log("stats=" + JSON.stringify(st.stats));
});

document.getElementById("t2").onclick = () => run("T2 continuity step response, mode kept", async () => {
	await countdown("Keep the leads OPEN", 3);
	await simple(CT.Continuity);
	await sleep(1500);
	log("-- Raw polling of the quality bit and the resistance (float, ohms). The mode is never written.");
	await exclusive(() => pollChanges(16000, async () => {
		const valid = await rawQualityValid();
		const [ohms] = await rawFloats(CT.Continuity, [4]);
		return "quality=" + (valid ? "ok " : "ERR") + " ohms=" + ohms;
	}, [
		{ at: 0, text: "Leads OPEN" },
		{ at: 4000, text: ">>> SHORT the leads NOW, and hold" },
		{ at: 8000, text: ">>> OPEN the leads NOW" },
		{ at: 12000, text: ">>> SHORT the leads NOW, and hold until the end" }
	]));
	log("-- Leads still shorted : what a kept-mode command returns right now");
	await simple(CT.Continuity);
	await countdown("OPEN the leads", 3);
	log("-- Leads open : what a kept-mode command returns right now");
	await simple(CT.Continuity);
});

document.getElementById("t3").onclick = () => run("T3 first reading after a mode write", async () => {
	await countdown("SHORT the leads and hold them until the end", 4);
	for (let round = 0; round < 2; round++) {
		log("-- Round " + (round + 1) + " : OFF, 100 ms, MODE Cu50_2W written raw, then fast polling of mode, quality and resistance");
		await exclusive(async () => {
			await raw(senecaMB.makeModeRequest(CT.OFF));
			await sleep(100);
			await raw(senecaMB.makeModeRequest(CT.Continuity));
			log("   mode written");
			await pollChanges(4000, async () => {
				const mode = await rawMode();
				const valid = await rawQualityValid();
				const [ohms] = await rawFloats(CT.Continuity, [4]);
				return "mode=" + mode + " quality=" + (valid ? "ok " : "ERR") + " ohms=" + ohms;
			});
		});
	}
	log("-- Same question through the API : full mode change, then a kept-mode repeat (leads still shorted, expect 1 both times)");
	await execute(CT.OFF);
	await simple(CT.Continuity);
	await simple(CT.Continuity);
	log("-- And for V after a mode write (leads still shorted, expect about 0 V)");
	await exclusive(async () => {
		await raw(senecaMB.makeModeRequest(CT.OFF));
		await sleep(100);
		await raw(senecaMB.makeModeRequest(CT.V));
		log("   mode written");
		await pollChanges(4000, async () => {
			const mode = await rawMode();
			const valid = await rawQualityValid();
			const [min, max, v] = await rawFloats(CT.V, [0, 4, 8]);
			return "mode=" + mode + " quality=" + (valid ? "ok " : "ERR") + " min=" + min + " max=" + max + " V=" + v;
		});
	});
	await execute(CT.OFF);
});

document.getElementById("t4").onclick = () => run("T4 statistics cleared without the pause", async () => {
	await countdown("Leads free, a voltage source (battery) at hand", 3);
	await execute(CT.V);
	const readV = async () => {
		const [min, max, v] = await rawFloats(CT.V, [0, 4, 8]);
		return "min=" + min.toFixed(4) + " max=" + max.toFixed(4) + " V=" + v.toFixed(4);
	};
	log("-- Building a min/max spread");
	await exclusive(() => pollChanges(9000, readV, [
		{ at: 0, text: ">>> TOUCH the voltage source with the leads" },
		{ at: 4000, text: ">>> REMOVE the leads from the source, then SHORT them together" }
	]));
	prompt_("Keep the leads SHORTED together");
	log("-- A: clear statistics sent raw, no mode change, no pause : how fast do min and max follow ?");
	await exclusive(async () => {
		log("   before : " + await readV());
		await raw(modbus.makeFC16(modbus.SENECA_MB_SLAVE_ID, REG.CMD, [5]));
		log("   CLEAR_STATS written");
		await pollChanges(2500, readV);
	});
	log("-- B: same thing through the library, kept-mode path. lastMeasure must not show the old min/max");
	await countdown(">>> TOUCH the voltage source again", 4);
	await countdown(">>> REMOVE, then SHORT the leads together and hold", 4);
	await exclusive(async () => { log("   before : " + await readV()); });
	await simple(CT.V);
	await exclusive(() => pollChanges(1500, readV));
	await execute(CT.OFF);
});

document.getElementById("t5").onclick = () => run("T5 mode changed outside the library", async () => {
	prompt_("T5 part 1 running, nothing to do...");
	await execute(CT.V);
	log("-- Part 1 : mode changed by a raw write while the library still believes V. Expect [MODE OFF, MODE V, ...]");
	await exclusive(async () => {
		await raw(senecaMB.makeModeRequest(CT.mV));
		await sleep(300);
		log("   raw mode now " + modeName(await rawMode()) + ", library believes " + modeName(btState.meter.mode));
	});
	// exclusive() gave the state back to IDLE : the command is set before the next tick can refresh
	await simple(CT.V);
	await execute(CT.OFF);
});

document.getElementById("t6").onclick = () => run("T6 pulse count on a repeated command", async () => {
	await execute(CT.PulseTrain);
	await simple(CT.PulseTrain);
	const readPulses = async () => "lastMeasure " + JSON.stringify((({ Value, SecondaryValue }) => ({ on: Value, off: SecondaryValue }))((await MSC.GetState()).lastMeasure));
	log("-- Counting");
	const startCount = performance.now();
	prompt_(">>> Generate some pulses on the input (10 s)");
	let previous = null;
	while (performance.now() - startCount < 10000) {
		const v = await readPulses();
		if (v !== previous) { log("   " + v); previous = v; }
		await sleep(200);
	}
	prompt_("Stop the pulses");
	await sleep(1500);
	log("-- Kept-mode repeat : does the count go back to 0, as it did when the mode was written again ?");
	await simple(CT.PulseTrain);
	await sleep(1500);
	log("   1.5 s later : " + await readPulses());
	log("-- Reference : OFF then the mode again (the old behaviour)");
	await execute(CT.OFF);
	await simple(CT.PulseTrain);
	await execute(CT.OFF);
});

document.getElementById("t11").onclick = () => run("T11 kept mode for the other measurements", async () => {
	prompt_("T11 running, nothing to do...");
	let failures = 0;
	for (const type of [CT.mV, CT.mA_passive, CT.mA_active, CT.THERMO_K, CT.PT100_2W, CT.PT100_4W, CT.Cu50_2W, CT.LoadCell, CT.Frequency]) {
		log("-- " + modeName(type) + " : a mode change, then two repeats which must write no MODE and keep a valid reading");
		await execute(CT.OFF);
		for (let i = 0; i < 3; i++) {
			const res = await simple(type);
			const modeWrites = writes.filter((w) => w.startsWith("MODE")).length;
			const mode = (await MSC.GetState()).deviceMode;
			const ok = res.success && mode === type && modeWrites === (i === 0 ? 2 : 0);
			if (!ok) {
				failures++;
				log("!! unexpected : success=" + res.success + " deviceMode=" + modeName(mode) + " mode writes=" + modeWrites);
			}
		}
	}
	await execute(CT.OFF);
	log(failures === 0 ? "T11 : all sequences as expected. Compare the three readings of each mode by eye." : "T11 : " + failures + " unexpected results, see the !! lines");
});

/**
 * Sends a command with Execute and follows it until it completes : each change of the state machine state is
 * logged, with the number of requests sent since the previous change (a tight retry loop would show there).
 */
async function followCommand(type, maxMs, onLoss) {
	resetRecord();
	const start = performance.now();
	let result = null, lastState = btState.state, lastCount = 0;
	const linked = (s) => s === State.IDLE || s === State.BUSY;
	followCommand.lossSeen = !linked(lastState); // already lost when the command is sent
	if (followCommand.lossSeen && onLoss) onLoss();
	MSC.Execute(MSC.Command.CreateNoSP(type)).then((cmd) => { result = cmd; }, (err) => { result = { error: true, thrown: String(err) }; });
	log("   Execute(" + modeName(type) + ") sent, state=" + lastState);
	while (result == null && performance.now() - start < maxMs) {
		await sleep(50);
		hookWrites(); hookAnswers(); // the characteristics are new objects after a reconnection
		if (btState.state !== lastState) {
			log("   +" + Math.round(performance.now() - start) + " ms  state '" + lastState + "' -> '" + btState.state + "', " + (requestCount - lastCount) + " requests meanwhile");
			lastState = btState.state;
			lastCount = requestCount;
			if (!linked(lastState) && !followCommand.lossSeen) {
				followCommand.lossSeen = true;
				if (onLoss) onLoss();
			}
		}
	}
	const ms = Math.round(performance.now() - start);
	if (result == null) {
		log("!! the command did not complete in " + maxMs + " ms, state=" + btState.state + " | " + record());
		return false;
	}
	const st = await MSC.GetState();
	log("   completed after " + ms + " ms error=" + result.error + (result.thrown ? " thrown=" + result.thrown : "") + " deviceMode=" + modeName(st.deviceMode) + " | " + record());
	return !result.error && st.deviceMode === type;
}
async function waitState(test, maxMs) {
	const start = performance.now();
	while (!test(btState.state) && performance.now() - start < maxMs) await sleep(50);
	return Math.round(performance.now() - start);
}

document.getElementById("t12").onclick = () => run("T12 meter switched off and on again", async () => {
	const connected = (s) => s === State.IDLE || s === State.BUSY;
	await execute(CT.OFF);
	log("-- Part 1 : command sent while the meter is off. It must wait, then complete after the meter is back.");
	prompt_(">>> Switch the meter OFF now, and leave it off");
	const ms = await waitState((s) => !connected(s), 60000);
	log("   loss of the meter seen after " + ms + " ms, state=" + btState.state);
	prompt_(">>> Keep the meter OFF for 10 s...");
	const part1 = followCommand(CT.V, 120000);
	await sleep(10000);
	log("   after 10 s without meter : state=" + btState.state + " requests=" + requestCount + " command pending=" + (btState.command?.pending));
	prompt_(">>> Switch the meter ON now");
	const ok1 = await part1;
	await sleep(2000);

	log("-- Part 2 : meter switched off DURING a command. Mode changes are sent one after the other until the meter is lost.");
	await execute(CT.OFF);
	prompt_(">>> Switch the meter OFF now (commands are running)");
	let ok2 = false, lost = false;
	for (let i = 0; i < 20 && !lost; i++) {
		ok2 = await followCommand(i % 2 === 0 ? CT.V : CT.mV, 120000, () => prompt_(">>> Meter lost during the command. Wait 5 s, then switch it ON again"));
		lost = followCommand.lossSeen;
	}
	if (!lost) {
		ok2 = false;
		log("!! the meter was never lost in part 2 : nothing was tested. Is the meter really switched off ?");
	}
	await sleep(2000);
	await execute(CT.OFF);
	log(ok1 && ok2 ? "T12 : both commands completed after the meter came back." : "T12 : part 1 " + (ok1 ? "ok" : "NOT ok") + ", part 2 " + (ok2 ? "ok" : "NOT ok") + ", see above");
});

// ---- End to end with a second meter ----
let owonSamples = []; // {t: ms on the page clock, raw: value in base units (A, Hz), func, desc}
const MA = { name: "mA", scale: 1000, digits: 3, floor: 0.05, func: 2 }; // OWON function 2 = DC current
const HZ = { name: "Hz", scale: 1, digits: 2, floor: 0.5, func: 6 }; // OWON function 6 = frequency
const VOLT = { name: "V", scale: 1, digits: 4, floor: 0.01, func: 0 }; // OWON function 0 = DC voltage
const MILLIVOLT = { name: "mV", scale: 1000, digits: 2, floor: 0.2, func: 0 };
const CELSIUS = { name: "degC", scale: 1, digits: 1, floor: 3, func: 8 }; // OWON function 8 = temperature in Celsius
let unit = MA;
const val = (s) => s.raw * unit.scale;
let owonWatcher = null;
function watchOwon() {
	if (owonWatcher != null) return;
	let last = null;
	owonWatcher = setInterval(() => {
		const p = OwonBT.btState.parsedResponse;
		if (p != null && p !== last) {
			last = p;
			owonSamples.push({ t: performance.now(), raw: p.Overload ? NaN : p.Value, func: p.Function, desc: p["Function description"] });
		}
	}, 5);
}

// Warnings and errors of both libraries go to the page log : loglevel binds console when a level is set
for (const level of ["warn", "error", "info", "debug", "log"]) {
	const original = console[level].bind(console);
	console[level] = (...args) => {
		original(...args);
		if (captureConsole) log("   console." + level + " : " + args.map((a) => (a instanceof Error) ? a.message : String(a)).join(" "));
	};
}
let captureConsole = false;

document.getElementById("pairOwon").onclick = () => run("T7a pair OWON", async () => {
	captureConsole = true;
	if (typeof OwonBT === "undefined") throw new Error("bt-owon-bt.js is not loaded, see hwtest/README.md");
	OwonBT.SetLogLevel(1); // debug : each step of the connection is logged
	try {
		const starting = OwonBT.Start(); // opens the device chooser : called in the click, before any await
		const begin = performance.now();
		let lastState = null;
		while (OwonBT.btState.state !== OwonBT.State.IDLE && OwonBT.btState.state !== OwonBT.State.STOPPED) {
			if (OwonBT.btState.state !== lastState) {
				lastState = OwonBT.btState.state;
				log("OWON state : " + lastState);
			}
			prompt_("OWON : " + lastState + " (" + Math.round((performance.now() - begin) / 1000) + " s). Pick the OWON (BDM) in the chooser.");
			if (performance.now() - begin > 60000) {
				log("OWON not ready after 60 s, last state '" + lastState + "', stats=" + JSON.stringify(OwonBT.btState.stats) + ". Stopping it.");
				await OwonBT.Stop();
				throw new Error("OWON connection timed out in state '" + lastState + "'");
			}
			await sleep(200);
		}
		const ok = await starting;
		if (!ok) throw new Error("OWON pairing refused or cancelled");
		watchOwon();
		owonSamples = [];
		await sleep(3000);
		const n = owonSamples.length;
		const span = n > 1 ? owonSamples[n - 1].t - owonSamples[0].t : 0;
		log("OWON Start=" + ok + ", " + n + " samples in 3 s" + (n > 1 ? " (one every " + Math.round(span / (n - 1)) + " ms)" : "")
			+ ", last=" + (n > 0 ? owonSamples[n - 1].raw + " (base unit), function '" + owonSamples[n - 1].desc + "'" : "none"));
		log("The OWON sample period above is the resolution of every time measured in T7b and T8.");
		if (n === 0) log("!! Connected but no notification received : T7b cannot measure anything.");
	} finally {
		OwonBT.SetLogLevel(3);
		captureConsole = false;
	}
});

/**
 * Sends a command to the MSC and reports what the OWON saw of the output
 * @param {string} label
 * @param {function} send async function sending the command
 * @param {number|null} target expected current in mA after the command, null if it must not move
 * @param {number} watchMs how long the output is observed
 */
async function observed(label, send, target, watchMs) {
	const before = owonSamples.length > 0 ? val(owonSamples[owonSamples.length - 1]) : NaN;
	const u = " " + unit.name, d = unit.digits;
	resetRecord();
	const start = performance.now();
	const sent = send().then(() => performance.now() - start);
	await sleep(watchMs);
	const elapsed = Math.round(await sent);
	const seen = owonSamples.filter((s) => s.t >= start);
	const rel = (s) => Math.round(s.t - start);
	log(label + " : returned after " + elapsed + " ms | before=" + before.toFixed(d) + u + " | " + record());
	log("   OWON : " + seen.map((s) => "+" + rel(s) + ":" + val(s).toFixed(d)).join("  "));
	if (seen.length === 0) return seen;
	const min = Math.min(...seen.map(val)), max = Math.max(...seen.map(val));
	if (target == null) {
		log("   no target for this step, range seen : min=" + min.toFixed(d) + " max=" + max.toFixed(d) + u);
		return seen;
	}
	const step = Math.abs(target - before);
	const firstMove = seen.find((s) => Math.abs(val(s) - before) > Math.max(unit.floor, step * 0.05));
	const tolerance = Math.max(unit.floor, target * 0.01);
	let settled = null;
	for (let i = seen.length - 1; i >= 0 && Math.abs(val(seen[i]) - target) <= tolerance; i--) settled = seen[i];
	// Times are those of the OWON notifications : its period (about 0.5 s) and its lag are included
	log("   first move seen +" + (firstMove ? rel(firstMove) : "none") + " ms, within " + tolerance.toFixed(2) + u + " of " + target + " from +"
		+ (settled ? rel(settled) : "never") + " ms, lowest value " + min.toFixed(d) + ", highest " + max.toFixed(d) + u);
	return seen;
}

function checkOwonFunction(u) {
	if (owonWatcher == null) throw new Error("Pair the OWON first (T7a)");
	unit = u;
	const last = owonSamples[owonSamples.length - 1];
	if (last == null || last.func !== u.func) {
		log("!! The OWON is on '" + (last ? last.desc : "nothing received") + "' : it must be set to " + u.name + ". Continuing anyway.");
	}
}

document.getElementById("t7").onclick = () => run("T7b generation end to end", async () => {
	checkOwonFunction(MA);
	prompt_("T7 running : MSC mA output through the OWON in mA DC...");
	const gen = (mA) => () => MSC.Execute(MSC.Command.CreateOneSP(CT.GEN_mA_active, mA));
	await execute(CT.OFF);
	await sleep(2000);
	log("-- Setpoint changes. The meter must pass through OFF each time (lowest value near 0), on this branch as before.");
	for (const mA of [4, 12, 20, 12, 4, 20, 0, 20]) {
		await observed("GEN_mA_active " + mA, gen(mA), mA, 5000);
	}
	log("-- Same setpoint sent again : generation is not a kept mode, so the output is expected to dip");
	await observed("GEN_mA_active 20 again", gen(20), 20, 5000);
	await observed("GEN_mA_active 12", gen(12), 12, 5000);
	log("-- BEHAVIOUR CHANGE : the continuity threshold no longer switches the meter OFF. Before, this command stopped the generation.");
	await observed("SET_ContinuityThreshold 75 during generation", () => MSC.SimpleExecute(MSC.Command.CreateOneSP(CT.SET_ContinuityThreshold, 75)), null, 4000);
	log("-- Two commands back to back, as SE_HW_FAT sends them");
	await observed("GEN 4 then GEN 4", async () => { await gen(4)(); await gen(4)(); }, 4, 8000);
	await observed("OFF", () => MSC.Execute(MSC.Command.CreateNoSP(CT.OFF)), 0, 3000);
});

document.getElementById("t8").onclick = () => run("T8 frequency and pulses end to end", async () => {
	checkOwonFunction(HZ);
	prompt_("T8 running : MSC frequency output on the OWON in Hz...");
	// The meter counts 50 us ticks : the frequency really generated is 20000 / (whole number of ticks)
	const generated = (hz) => 20000 / Math.max(2, Math.round(20000 / hz));
	const freq = (hz) => () => MSC.Execute(MSC.Command.CreateOneSP(CT.GEN_Frequency, hz));
	await execute(CT.OFF);
	// 2 V and not 5 V : the frequency input of the OWON is reported to drop from 10 Mohm to about 1 kohm above 1 V
	log("-- Levels of the output : 0 V and 2 V");
	await simple(CT.SET_Ulow, 0.0);
	await simple(CT.SET_Uhigh, 2.0);
	await sleep(1500);
	log("-- Frequency steps. 'expected' is the frequency after rounding to 50 us ticks (3000 Hz gives 2857.14, 7000 Hz gives 6666.67)");
	for (const hz of [100, 1000, 50, 3000, 10000, 7000, 10, 100]) {
		const expected = generated(hz);
		await observed("GEN_Frequency " + hz + " (expected " + expected.toFixed(2) + " Hz)", freq(hz), expected, 7000);
	}
	log("-- Same frequency sent again : the output is expected to stop and restart");
	await observed("GEN_Frequency 100 again", freq(100), 100, 7000);
	const st = await MSC.GetState();
	log("   lastSetpoint=" + JSON.stringify(st.lastSetpoint) + " deviceMode=" + modeName(st.deviceMode));
	log("-- The continuity threshold during a frequency generation must not stop it");
	await observed("SET_ContinuityThreshold 75 during generation", () => MSC.SimpleExecute(MSC.Command.CreateOneSP(CT.SET_ContinuityThreshold, 75)), null, 4000);
	await observed("OFF", () => MSC.Execute(MSC.Command.CreateNoSP(CT.OFF)), 0, 4000);

	log("-- Pulse trains. The OWON cannot count : the length of the burst gives the count, within one OWON period.");
	log("   The library writes twice the count (the meter counts level changes). A burst twice too long or too short would show a wrong factor.");
	for (const [count, hz] of [[500, 100], [2000, 1000], [300, 50]]) {
		const seen = await observed("GEN_PulseTrain " + count + " pulses at " + hz + " Hz, expected burst " + (count / hz).toFixed(1) + " s",
			() => MSC.Execute(MSC.Command.CreateTwoSP(CT.GEN_PulseTrain, count, hz)), null, count / hz * 1000 + 6000);
		const active = seen.filter((s) => Math.abs(val(s) - hz) <= hz * 0.05);
		if (active.length > 0) {
			const burst = (active[active.length - 1].t - active[0].t) / 1000;
			const period = owonSamples.length > 1 ? (owonSamples[owonSamples.length - 1].t - owonSamples[owonSamples.length - 2].t) / 1000 : 0.5;
			log("   burst seen at " + hz + " Hz for " + burst.toFixed(1) + " s to " + (burst + 2 * period).toFixed(1) + " s : "
				+ Math.round(burst * hz) + " to " + Math.round((burst + 2 * period) * hz) + " pulses, for " + count + " requested");
		} else {
			log("   no sample near " + hz + " Hz : burst not seen");
		}
		log("   lastSetpoint=" + JSON.stringify((await MSC.GetState()).lastSetpoint));
	}
	await execute(CT.OFF);
});

/**
 * Steps of one generation function, each one observed on the OWON, then the same setpoint again and OFF
 */
async function generationSteps(type, values, watchMs) {
	const gen = (v) => () => MSC.Execute(MSC.Command.CreateOneSP(type, v));
	for (const v of values) {
		await observed(modeName(type) + " " + v, gen(v), v, watchMs);
	}
	const last = values[values.length - 1];
	log("-- Same setpoint sent again : the output is expected to pass through OFF");
	await observed(modeName(type) + " " + last + " again", gen(last), last, watchMs);
	const st = await MSC.GetState();
	log("   lastSetpoint=" + JSON.stringify(st.lastSetpoint) + " deviceMode=" + modeName(st.deviceMode));
	await observed("OFF", () => MSC.Execute(MSC.Command.CreateNoSP(CT.OFF)), (unit === CELSIUS) ? null : 0, watchMs);
}

document.getElementById("t9").onclick = () => run("T9 voltage end to end", async () => {
	checkOwonFunction(VOLT);
	prompt_("T9 running : MSC voltage output on the OWON in DC V...");
	await execute(CT.OFF);
	await sleep(2000);
	log("-- GEN_V. A change of range of the OWON (auto range) adds to the times seen : compare steps within one range (1, 2, 5 V) with the others.");
	await generationSteps(CT.GEN_V, [1, 2, 5, 2, 1, 10, 24, 10, 0, 5], 6000);
	unit = MILLIVOLT;
	log("-- GEN_mV");
	await generationSteps(CT.GEN_mV, [10, 50, 100, 50, 10, 0, 50], 6000);
});

document.getElementById("t10").onclick = () => run("T10 thermocouple K end to end", async () => {
	checkOwonFunction(CELSIUS);
	prompt_("T10 running : MSC thermocouple K output on the OWON in degC...");
	await execute(CT.OFF);
	await exclusive(async () => {
		const flags = modbus.parseFC3(await raw(senecaMB.makeMainFlagsRequest())).getUint16(0, false);
		log("MSC main flags = 0x" + flags.toString(16).padStart(4, "0") + " (they tell if the cold junction is automatic or manual)");
	});
	await sleep(3000);
	const floating = owonSamples.length > 0 ? val(owonSamples[owonSamples.length - 1]) : NaN;
	log("OWON with the MSC output OFF : " + floating.toFixed(1) + " degC. The output is not driven when OFF : this value is not a temperature.");
	log("-- GEN_THERMO_K. The cold junction of the MSC is left as it is : a constant offset of a few degrees between the two meters is expected.");
	await generationSteps(CT.GEN_THERMO_K, [100, 200, 300, 200, 100, 0, 50, 100], 7000);
});

document.getElementById("stop").onclick = () => run("Stop", async () => {
	if ((await MSC.GetState()).ready) await execute(CT.OFF);
	await MSC.Stop();
	if (owonWatcher != null) await OwonBT.Stop();
});
document.getElementById("copyTraces").onclick = () => {
	navigator.clipboard.writeText(JSON.stringify(traces.filter((t) => t.answer !== ""), null, 1));
	log(traces.length + " requests captured, " + traces.filter((t) => t.answer === "").length + " without answer (not copied)");
};
document.getElementById("copy").onclick = () => navigator.clipboard.writeText(document.getElementById("log").value);
