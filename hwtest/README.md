# Hardware checks on a real meter

This folder is not part of the npm package. It holds a test page that drives a real Seneca MSC over
Web Bluetooth, and the logs of the runs that the tests in `tests/hardwareValidated.test.js` are based on.

## Running the page

From the repository root:

```
npx esbuild hwtest/entry.js --bundle --platform=browser --format=iife --global-name=HW --target=es2021 --sourcemap=inline --outfile=hwtest/bundle.js
python -m http.server 8080 --directory hwtest
```

Then open `http://localhost:8080` in Chrome or Edge. The address must be `localhost`: Web Bluetooth is
refused on a plain `http://` address with a machine name.

- `bundle.js` is a snapshot of the library and is not committed: build it again after each change to the library.
- The page shows its version under the title and writes it in the log. Change `PAGE_VERSION` when the steps change.
- `bt-owon-bt.js` is the bundle of the OWON B41T+ library (`dist/bt-owon-bt.js` of the `owonb41t` repository), used as a second meter for the end to end steps (T7 to T10). It is not committed either: copy it into this folder. Without it the other steps still work.
- The steps are in `main.js`; `index.html` only holds the buttons and loads the scripts.

## Steps

| Step | Needs | Checks |
|---|---|---|
| T1 to T5, T11 | the MSC alone (leads for T2 and T3, a voltage source for T4) | what each command writes, how long it takes, kept mode |
| T6 | a pulse source | pulse count kept by a repeated command (never run with real pulses) |
| T12 | the MSC alone, switched off and on when prompted | a command waits for the meter and runs when it is back |
| T7 to T10 | an OWON B41T+ on the MSC output | the generated current, frequency, voltage and thermocouple, and when they change |

"Copy log" gives the text log, "Copy raw traces (JSON)" the request and answer bytes since the page was loaded,
in the format of `modbusTestData.testTraces`.

## Results

`results/` holds one log per session and the distinct request/answer pairs captured in it. The CRC of every
pair was checked before saving.
