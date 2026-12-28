# AGENTS.md

This file provides guidance to coding agents (Claude Code, Codex and others) when working with code in this repository.

## Project Overview

Pure JavaScript API for the Seneca Multi Smart Calibrator (MSC), an industrial measurement/generation device. It speaks Modbus RTU (FC3 read / FC16 write, slave ID 25) over a Web Bluetooth serial service, and is designed to run in the browser (Chrome/Edge) with no Node.js runtime dependencies other than `loglevel`.

## Commands

- `npm test` — run all Jest suites (jsdom, coverage always on, output in `coverage/`)
- `npx jest tests/Execute.test.js` — run one test file
- `npx jest tests/meterApi.test.js -t "Initial state" --coverage=false` — run one test by name
- `npm run dev` — esbuild bundle to `dist/bt-seneca-msc.js` (unminified, inline sourcemap)
- `npm run dist` — esbuild bundle to `dist/bt-seneca-msc.min.js` (+ linked `.map`)
- `npm run lint` — ESLint 10 with the flat config `eslint.config.js`: the `@eslint/js` recommended rules plus `no-var`, `prefer-const` and `eqeqeq`. The code is expected to pass with no error. Formatting is not checked by the linter any more (the core formatting rules are deprecated): keep the style of the files by hand, which is tabs, double quotes, semicolons and **CRLF line endings**. The config ignores `dist/`, `coverage/`, `codeql/` and the two bundles of `hwtest/`, and declares the page globals of `hwtest/main.js`. Do not edit files with `sed -i` in Git Bash: it writes LF endings.

The full suite takes about two minutes: `tests/Execute.test.js` and `tests/slowDevice.test.js` drive the real state machine with real timers.

## Architecture

Source files are ES modules at the repository root (there is no `src/`, despite the README's tree), and `package.json` has `"type": "module"`. Relative imports need the `.js` extension. A file that must be CommonJS is named `.cjs`.

### Layers (top to bottom)

1. `meterApi.js` — package entry point and the `MSC` global of the bundle. Only re-exports; sets the default log level to ERROR.
2. `meterPublicAPI.js` — `Pair`, `Stop`, `Execute`, `SimpleExecute`, `GetState` and their `*JSON` twins (string in/out, for Blazor / ASP.NET interop). These functions never talk to the device: they read and write the shared state and wait for the state machine to act.
3. `bluetooth.js` — Web Bluetooth pairing/GATT subscription, the state machine loop, `processCommand`, `refresh`, and `SendAndResponse` (one Modbus request/answer). Also holds the simulation mode.
4. `classes/SenecaMSC.js` — device-level operations (`switchOff`, `writeSetpoints`, `changeMode`, `getMeasures`, …). It is constructed with the `SendAndResponse` function, so it does not know about Bluetooth.
5. `senecaModbus.js` — MSC register map (`MSCRegisters`) and the `make*` / `parse*` pairs that turn a `CommandType` into packets and answers into `{Description, Value, Unit, …}` objects.
6. `modbusRtu.js` — generic FC3/FC16 framing, CRC16, `ModbusError`, and the byte-swapped little-endian float/uint32 helpers (`*LEBS`) the device uses.

### Shared state

`classes/APIState.js` exports a singleton, `btState`, that every layer imports and mutates. It holds the state machine state, the Bluetooth handles, the current `command`, `lastMeasure` / `lastSetpoint`, the `meter` (`MeterState`: serial, mode, battery) and debug `stats`. `GetState()` is a projection of this object.

### State machine

`bluetooth.stateMachine()` reschedules itself every 750 ms (20 ms in simulation) until the state is `STOPPED`. The exception is a connection step that succeeds (pairing, subscription, meter init, listed in `CONNECTION_STEPS`): the next step runs right away, so a connection does not cost one period per step. Failed steps keep the period between retries. States are the display strings in `constants.State`. In `IDLE` each tick either runs the pending command or calls `refresh()` (mode, then measures or setpoints, battery and main flags every 10th refresh). Errors fall back to an earlier state (`DEVICE_PAIRED` or `METER_INIT`) so the loop reconnects and retries on its own; a GATT disconnect event does the same.

A command does not wait for the polling period: the API calls `bluetooth.wakeForCommand()` when it sets one, which ends the pause of an `IDLE` machine (`pause()` / `endPause`), and a command set while an action was running is run right after it (`nextIsCommand`). Only `IDLE` is woken: the other states keep their period, which paces the connection retries.

The loop awaits each action, so nothing inside an action may wait without a limit. `SendAndResponse` gives up after `RESPONSE_TIMEOUT_MS` (5 s) with a `ModbusError`; it also reassembles answers split over several notifications and ignores a complete answer that belongs to another request.

There is **no command queue**: `btState.command` is a single slot. `Execute` waits up to 30 s for the slot to clear, then waits for `command.pending` to become false. `SimpleExecute` fails immediately if not paired or if another command is pending, and times out after 5 s.

A command that fails is retried the next time the machine is `IDLE`, and reported with `error = true` after 3 failed attempts. While the meter is disconnected or silent the machine never reaches `IDLE`, so the command simply waits; this is relied upon by callers and must be kept.

### Compatibility

The library has users (including Blazor applications through the `*JSON` functions). Inputs that were accepted must stay accepted: `senecaModbus.validateSetpoints()` only produces log warnings, and unknown command types still switch the meter OFF and succeed. `lastMeasure` and `lastSetpoint` are never null: a failed reading keeps the previous object.

### Command execution order (`processCommand`)

1. Write mode OFF first, so setpoints are never changed during active generation. Two commands skip this and leave the meter as it is: a library setting (`utils.isLibrarySetting`, only `SET_ContinuityThreshold`), which sends nothing, and a measurement command for the mode the meter is already in ("kept mode"). `isInMeasurementMode()` reads the mode again from the meter before deciding. Generation commands always go through OFF, also for an unchanged setpoint.
2. Write setpoints for generation and setting commands.
3. Write the new mode (skipped for settings and OFF). `changeMode` sends a follow-up for some modes: for V/mV/mA/PulseTrain measurement (`STATISTICS_MODES`) it sleeps 1 s then clears the statistics, for `GEN_PulseTrain` / `GEN_Frequency` it sends the start command. It ends by resetting the device's auto power-off. In kept mode `keepMode` replaces it: no mode write and no 1 s pause, only the statistics clear and the power-off reset.
4. `refresh()` so that `GetState()` is valid as soon as the command completes.

Both waits come from measurements on a real meter (firmware 1.0.0.43) and must not be shortened without one. The 1 s pause covers wrong values reported after a mode write (−224 V for 0.8 s when entering V). `clearStatistics()` waits `STATISTICS_CLEAR_DELAY_MS` (400 ms) because the meter applies CMD register commands in its main loop, 250 to 360 ms after it has answered; without it the next read still holds the old minimum and maximum. Measured timings are in the README (Performance) and in `docs/msc-timing-for-se-hw-fat.md`.

### CommandType ranges

`constants.CommandType` values are the device's mode register values and the ranges carry meaning: 1–37 measurement, 100 OFF, 101–137 generation, >1000 settings (library-only, never written as a mode). `utils.isMeasurement/isGeneration/isSetting` implement this and exist as free functions because commands arriving through the JSON API have lost their `Command` methods.

`Continuity` (41) is not a device mode: it is emulated with `Cu50_2W` plus a threshold, tracked by `btState.continuity`. The threshold is `btState.continuityThreshold` (75 Ω by default), changed with `SET_ContinuityThreshold`, a setting that sends nothing to the meter. For this mode `error` ignores the meter's error flag, which is a temperature range check raised by a plain short circuit; it only tells that the resistance is not a number.

### Adding a new measurement or generation function

Touch every `switch` on the mode in `senecaModbus.js` (`makeMeasureRequest`/`parseMeasure` or `makeSetpointRequest`/`makeSetpointRead`/`parseSetpointRead`), `Command.defaultSetpoint()`, and any follow-up needed in `SenecaMSC.changeMode`. The simulated tests loop over every `CommandType`, so a new type also needs traces (below).

## Testing without hardware

`bluetooth.SetSimulation(true)` replaces pairing/subscription with fakes and makes `SendAndResponse` answer from `fakeResponse()`:

- A few answers are forged (current mode echoes the last command's type; default FC3/FC16 answers), with `$$$$` replaced by a computed CRC.
- Otherwise the request hex string is looked up in `modbusTestData.testTraces` — real captured request/answer pairs. If several match, one is picked at random. Matching is on the exact request bytes, so changing how a packet is built can silently stop matching and fall back to the default answer.
- `GEN_Frequency` has no trace of its own: its writes get the default FC16 answer, and its setpoint read uses the tick traces captured for pulse trains.

`tests/meterApi.test.js` runs without simulation (API shape, and failure paths when no Bluetooth is available); `tests/fakeBluetooth.test.js` and `tests/Execute.test.js` run with it. `btState` is a module singleton, so tests within a file share connection state and depend on order.

Timing behaviour is tested without the simulation flag:

- `tests/responseTiming.test.js` calls `SendAndResponse` under Jest fake timers, with answers that are late, missing, fragmented or foreign.
- `tests/slowDevice.test.js` installs `tests/fakeDevice.js` as `navigator.bluetooth` and runs the real pairing and state machine against it. The fake device controls answer delays, fragmentation and silence, remembers the meter mode, and otherwise answers from the same traces.
- `tests/fastConnect.test.js` uses the same fake device to check that a connection and a reconnection are not slowed down by the polling period.
- `tests/hardwareValidated.test.js` uses it to compare the writes of each command with the sequences a real meter accepted (firmware 1.0.0.43), whose outputs were measured with a second meter. A failure there means that what is sent to the meter has changed: run `hwtest/index.html` on a real meter before changing the expected sequences. The page and its logs are in `hwtest/` (not part of the package); its bundle is not committed, see `hwtest/README.md`. Captured firmware answers other than 1.0.0.44 must not be added to `testTraces` (the tests expect that version from the simulation); they stay in `hwtest/results/`.
- `tests/modbus.test.js` and `tests/senecaMSC.test.js` are plain unit tests of the protocol layers.

## Build and release

- `scripts/build.js` bundles `meterApi.js` as an IIFE with global name `MSC` (target ES2021) and appends a footer for CommonJS/AMD consumers. The unminified run also writes `dist/bt-seneca-msc.cjs`, which is what `require("bt-seneca-msc")` loads (`loglevel` stays external), and `dist/package.json` (`"type": "commonjs"`), so that the bundles still work when required by path.
- `package.json` `exports` maps `import` to `meterApi.js`, `require` to the `.cjs` bundle and `types` to `types/meterApi.d.ts`. `meterApi.js` has the named exports and a default export with the same members: `import MSC from`, `import * as MSC from` and `require` must all keep working.
- `npm run types` generates `types/*.d.ts` from the JSDoc with `tsc` (`tsconfig.json`), then type-checks the result as a consumer would (`tsconfig.check.json`). `types/` is not committed: `prepack` builds it. The types of the public API come from the JSDoc of `meterPublicAPI.js` and `classes/Command.js`, so a wrong `@returns` there is a wrong type for users.
- `dist/` is listed in `.gitignore` but its three browser files are tracked and committed on release; `index.html` (the GitHub Pages demo) loads `./dist/bt-seneca-msc.js`.
- `.github/workflows/publish.yml` runs on every push to `main`: `npm ci`, `npm audit`, `npm test`, `npm pack` (whose `prepack` rebuilds both bundles), then publishes to npm only if the `package.json` version is not already published. A release is therefore: bump the version, rebuild `dist/`, push to `main`. A failing `npm audit` blocks the release.
- Development needs Node 22.12 or later: Jest loads `parse5` 8, an ES module, with `require`.

## Things to know before editing

- `Pair()` must be called from a user gesture; `Execute()` will also start pairing if the state machine is not running. `btPairDevice` awaits nothing before `requestDevice()` (unless it first looks for a permitted device with `getDevices()`), and `Pair()` in the `ERROR` state calls `bluetooth.pairDevice()` itself instead of leaving it to a timer tick: stricter Web Bluetooth implementations than Chrome end the gesture at the first wait. `tests/pairing.test.js` checks it.
- `GetState().lastError` (`btState.lastError`) tells why the last pairing or subscription failed, and is empty once the interfaces are ready. Applications may compare it, so keep the text of `bluetooth.BLUETOOTH_UNSUPPORTED` and the `ErrorName: message` form.
- `handleNotifications` copies the notified `DataView` with its `byteOffset` and `byteLength`: the view is not always the whole buffer.
- Jest runs the ES modules as CommonJS: `scripts/jest-esm-transform.cjs` converts each file with esbuild (`transform` in `jest.config.js`). The tests therefore keep the `jest` global and `npx jest` needs no Node flag. The objects of an `import * as` cannot be assigned to, so a test cannot replace a function of a module.
- ESLint enforces `no-var`, `prefer-const` and `eqeqeq` (`== null` is allowed). A command type may reach the library as a numeric string, in a plain object given to `Execute`: the comparisons of a caller's type use `Number(type) === CommandType.X`, and `utils.Parse` keeps a loose `==` on purpose. Do not make these plain `===`.
- The register map in `senecaModbus.js` partly differs from Seneca's Modbus manual (MI005270), for example for thermocouple and load cell measurements. The functions marked as tested in the README were validated on a real meter with the registers in the code; do not "correct" them from the manual without a device.
- `SET_Ulow` and `SET_Uhigh` take volts in the API but are written to the device as a fraction of `constants.MAX_U_GEN` (27 V).
- Some settings are not plain register writes, because the meter only applies them through its CMD register (107): `SET_ShutdownDelay` is CMD 7 with the seconds in AUX1 (writing register 142 alone can switch the meter off), `SET_UThreshold_F` is CMD 8 with the level in AUX3, and `SET_ColdJunction` writes the two values then sets the manual cold junction flags with CMD 2.
- While it generates a thermocouple the meter answers 38 (`RESERVED`) to some reads of its mode register, and the generation mode to the others: `refresh()` then reads no setpoint, and `GetState().deviceMode` shows 38 until the next refresh.
- The meter's options are bits of its main flags (register 106), changed with CMD 2 (AUX1 = 1 set / 2 clear, AUX2 = mask) and applied by the meter's main loop after it has answered. Bit 4 mutes the beep on measurement errors: `SET_ERROR_BEEP` clears it for 1 and sets it for 0, and `GetState().errorBeep` is read from it at meter init, with the battery, and in the refresh that follows the command (`btState.optionsChanged`). Not validated on a real meter yet; the simulation keeps its own flags in `fakeResponse()`.
- The firmware version (`GetState().deviceFirmware`) is read once in `meterInit()`, with a 4 register read from address 0 (machine ID `0x7F00`, then one byte for each number of the version). That exact request has a trace from a real meter (1.0.0.44); reading only registers 1–2 would fall back to the default simulated answer.
- The meter counts level changes, not pulses: `GEN_PulseTrain` writes twice the requested count. Pulse and frequency ticks are 50 µs, and a tick count of 0 freezes the output, so `makeGenTicks` never returns 0 for a usable frequency.
- `MSC.GetJsonTraces()` and the `logging` flag in `bluetooth.js` (stores packets in `localStorage["ModbusRTUtrace"]`) are how new traces are captured from a real device; `logging` has no setter and must be switched on in the source.
