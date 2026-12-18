# MSC timing facts for the SE_HW_FAT test sequence

Measured on 2026-12-18 with a real MSC (serial 98778_0006, firmware 1.0.0.43), Edge 159 on Windows.
Outputs were checked with a second meter, an OWON B41T+ over Bluetooth.
Raw data: `hwtest/results/2026-12-18-fw1.0.0.43-faster-commands.log`. Test page: `hwtest/index.html`.
The write sequences below are locked by `tests/hardwareValidated.test.js`.

**Which library version.** SE_HW_FAT ships `bt-seneca-msc@0.5.1`. The "branch" columns are for the
`faster-commands` branch, released as 0.6.0. Until SE_HW_FAT is updated, plan with the "0.5.1" columns.
Generation commands follow the same path in both versions.

## 1. How long a command takes

Time from the call to the returned result (`SimpleExecute` / `Execute`).

### Measurements and settings

| Command | 0.5.1 | Branch | Notes |
|---|---|---|---|
| Continuity, meter in another mode | about 1.25 s | 0.70–0.72 s | OFF, then mode |
| Continuity, meter already in Continuity | about 1.25 s | 0.46–0.49 s | no mode write on the branch |
| V, meter in another mode | about 2.26 s | 2.48 s | includes a 1 s pause that is needed (see 3) |
| V, meter already in V | about 2.26 s | 1.13 s | |
| mV, mA passive, mA active, meter in another mode | not measured | 2.22–2.30 s | same path as V |
| mV, mA passive, mA active, meter already in the mode | not measured | 0.96–1.19 s | |
| Thermocouple K, Pt100 2W/4W, Cu50 2W, load cell, frequency, meter in another mode | not measured | 0.70–0.98 s | OFF, then mode, no pause |
| Same functions, meter already in the mode | not measured | 0.45–0.76 s | no mode write on the branch |
| `SET_ContinuityThreshold` | 0.71 s, **meter left OFF** | 0.36–0.45 s, mode and output kept | |
| `SET_Ulow`, `SET_Uhigh` | not measured | 0.46 s | switch the meter OFF |
| OFF | not measured | 0.33–0.94 s | |

- The two V figures for the branch are single measurements. They include a 0.4 s wait after the clear of
  the statistics (see 3, Min/Max); without it they were 1.9 s and 0.6 s.
- The 0.5.1 figures come from the earlier SE_HW_FAT capture, not from this run.

### Generation (same in both versions)

| Command | Command returns | Second meter shows the new value | Measured for the setpoints |
|---|---|---|---|
| `GEN_mA_active` | 0.92–1.24 s | 1.22–1.32 s | 3.984, 11.955, 19.926 mA for 4, 12, 20 |
| `GEN_V` | 0.92–1.34 s | 1.32–1.48 s | 0.9995, 1.999, 4.995, 9.991, 23.96 V for 1, 2, 5, 10, 24 |
| `GEN_mV` | 0.91–1.13 s | 1.30–1.44 s | 9.9, 49.9 mV for 10, 50 |
| `GEN_THERMO_K` (two runs) | 0.80–1.74 s | 1.00–2.01 s | 0.5, 49.9, 100.5, 199.1, 298.4 °C for 0, 50, 100, 200, 300 (second run: −0.4, 48.8, 99.5, 198.1, 297.5) |
| `GEN_Frequency` | 2.06–2.16 s | 1.5–3.3 s | exact, see 2 |
| `GEN_PulseTrain` | 2.30–2.54 s | burst length as expected, see 2 | |

- One Modbus request/answer costs 80–100 ms. This is the floor for everything.
- About every 10th refresh adds two requests (battery, options): expect +0.2 s on some commands.
- On 0.5.1 a command also waits for the end of the 750 ms polling pause (0.4 s on average).

## 2. Generation: what the output really does

Each generation command writes OFF, then the setpoint, then the mode. **This is true even when the same
setpoint is sent again.** The output is interrupted on every command.

Timeline of one current, voltage or thermocouple command, from the call:

| Event | Time | How it is known |
|---|---|---|
| Output switched off | about +0.1 s | first packet sent; inferred from the packet order |
| Output at the new setpoint | about +0.4 to +0.5 s | mode write acknowledged; inferred from the packet order |
| Command returns | +0.8 to +1.3 s | measured |
| Second meter shows the new value | +1.2 to +1.7 s | measured, **upper bound only** |

**The second-meter figure is limited by that meter, not by the MSC.** The OWON sends one value every
0.46–0.54 s (about 1.05 s in Hz) and lags by roughly one period. What the runs prove:

- the output is at the new value no later than 1.5 s after the call for current and voltage, 2.0 s for the thermocouple;
- the output is most likely already there when the command returns;
- the interruption lasts about 0.3–0.4 s (inferred).

A scope, or the input of the device under test, is needed for a tighter figure.

What "off" means for each output:

- **Current:** the loop goes to 0 mA. A 4–20 mA input may raise a broken-wire or under-range alarm.
- **Voltage, millivolt, thermocouple:** the output is **not driven**. The second meter did not read 0:
  it floated (about 5 mV in DC V, 147 to 199 °C in temperature mode, negative values during changes).
  A high-impedance input of the device under test may show any value during the interruption.

Frequency and pulses:

- The meter counts 50 µs ticks, so only frequencies of 20000 / n Hz exist. Measured: 100, 1000, 50 and
  10 Hz exact; 3000 Hz requested gives 2857 Hz; 7000 Hz gives 6666 Hz; 10000 Hz gives 9999 Hz.
- Each command includes a 1 s pause before the start command, hence the 2.1 s.
- Pulse trains: 500 pulses at 100 Hz lasted 5.3–7.3 s and 300 at 50 Hz lasted 5.3–7.3 s (5 s and 6 s
  expected). The count is right within the resolution of the second meter; it was not counted pulse by pulse.
- The output levels were 0 V and 2 V (`SET_Ulow`, `SET_Uhigh`).

Limits found:

- **`GEN_mV` 100 was not generated.** The command succeeded with no error, and the output stayed at
  −10.6 mV. 10 and 50 mV were correct. The upper limit of the millivolt output is between 50 and 100 mV;
  the library does not check it.
- Accuracy against the OWON: current −0.4 %, voltage −0.05 to −0.17 %, thermocouple within 1.6 °C. It is not
  known which meter is off. Keep test tolerances wider than that.
- Thermocouple: both meters used their automatic cold junction, with copper leads at room temperature.

Consequences for the sequence:

- **Do not send a generation command twice.** The second one interrupts the output again. Measured on
  current: 4 mA reached, a second dip, 4 mA again, 1.83 s in total instead of about 1 s.
- Clear or ignore alarms of the device under test after each step, not before.
- After the command returns, the wait still needed is the filter time of the device under test.

## 3. Measurement: when a reading can be trusted

- **Continuity.** The resistance register changes in one step (199.2 Ω open, under 0.05 Ω shorted), with no
  filtering ramp. The meter updates it about every 200–250 ms. A reading is valid 260 ms after a mode write.
- **V.** For about 0.8 s after a mode write the meter reports garbage (−224 V, then −56 V). The library's
  1 s pause covers this. A V reading from a command that changed the mode is valid on return.
- **Circuit changed just before the command** (relay switched, then measure): the reading is taken about
  0.35–0.45 s after the call on the branch, later on 0.5.1. The meter's own latency was not measured
  (the test cues were human-timed). If a step is marginal, add a short wait before the command, not a second command.
- **Thermocouple generation, transition.** While the output passes through OFF the second meter shows
  values unrelated to both setpoints (seen: −265.8 °C and 510.9 °C for one sample). A device under test
  sees the same: do not evaluate it during the first 2 s after the call.
- **`deviceMode` during thermocouple generation.** The meter's mode register answers 38 (`RESERVED`) on a
  large share of the reads (not far from half in the captured run) while `GEN_THERMO_K` is active, and 106 the rest of the time. `GetState().deviceMode`
  can therefore show 38 for one polling period, and `lastSetpoint` is not refreshed on those reads. The
  output is not affected. Do not use `deviceMode` to confirm a thermocouple generation; this is the
  meter's behaviour and is the same on 0.5.1.
- **Error flag after a mode change.** With an open Pt100 2W input, the command that changed the mode
  returned `error=false` (877.7 °C, 398.6 Ω), and the two repeats returned `error=true` with the same
  values: the meter raises its error flag after the first reading. Open Pt100 4W, Cu50 2W and thermocouple
  inputs returned `error=false` three times. Judge an open input from the value, not only from `error`.
- **Meter switched off.** A command sent while the meter is off waits, with no request sent, and runs
  when the meter is back: it completed about 9 s after the meter was switched on again (one run), with
  the full sequence (OFF, mode). The meter restarts in OFF. A power cut in the middle of a command was
  not obtained in the test.
- **Min/Max after a V command.** On 0.5.1 they can still hold the values from before the clear: do not
  use `Minimum`/`Maximum` from the command result. The branch waits 0.4 s after the clear, and the
  command then returns the cleared values (checked on the meter: 1.2996 V before, 0 after).
  `Value` is correct in both versions.
- An open circuit in Continuity reads 199.2 Ω with `error = false`. It is a normal "no continuity" result.

## 4. Rules for a fast sequence

1. **Send each command once.** The double send in `TestExecutionService.cs` doubles the cost on 0.5.1 and
   causes a second interruption of the output in generation.
   The double send was introduced because readings were shifted by one step with a single send: on 0.5.1
   it acted as a settling delay of 1.25–2.3 s. From 0.6.0 the second send of a measurement takes
   0.5–1.1 s, so it no longer gives that delay. Replace it with an explicit wait before the measurement
   (see section 3) before moving SE_HW_FAT to 0.6.0.
2. **Group steps by meter mode.** Staying in a measurement mode costs 0.5–1.1 s per reading (branch);
   entering V costs about 2.5 s.
3. **Set the continuity threshold once, before the first Continuity command.** On 0.5.1 it switches the
   meter OFF and stops an active generation. On the branch it changes nothing on the meter (checked during
   a current and a frequency generation).
4. **Await each command before the next.** There is no queue: `SimpleExecute` fails at once with
   "Another command is pending", and gives up after 5 s. A frequency or pulse command takes 2.1–2.5 s.
5. **`GetState()` costs nothing** (no request to the meter). When idle, `lastMeasure` is refreshed about
   once per second. For a fresher value, send the measurement command again.
6. Pairing took 5 to 15 s, with one GATT disconnect and an automatic retry in the long case. Budget for it once per session.

## 5. Not measured

- Pulse counting and frequency **measurement** by the MSC (no pulse source was available).
- Thermocouple types other than K, RTD and load cell generation, `GEN_mA_passive`.
- Thermocouple, RTD (other than Cu50 2W) and load cell measurement.
- The exact upper limit of `GEN_mV`.
