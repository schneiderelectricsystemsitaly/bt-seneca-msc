"use strict";
var MSC = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // node_modules/loglevel/lib/loglevel.js
  var require_loglevel = __commonJS({
    "node_modules/loglevel/lib/loglevel.js"(exports, module) {
      (function(root, definition) {
        "use strict";
        if (typeof define === "function" && define.amd) {
          define(definition);
        } else if (typeof module === "object" && module.exports) {
          module.exports = definition();
        } else {
          root.log = definition();
        }
      })(exports, function() {
        "use strict";
        var noop = function() {
        };
        var undefinedType = "undefined";
        var isIE = typeof window !== undefinedType && typeof window.navigator !== undefinedType && /Trident\/|MSIE /.test(window.navigator.userAgent);
        var logMethods = [
          "trace",
          "debug",
          "info",
          "warn",
          "error"
        ];
        var _loggersByName = {};
        var defaultLogger = null;
        function bindMethod(obj, methodName) {
          var method = obj[methodName];
          if (typeof method.bind === "function") {
            return method.bind(obj);
          } else {
            try {
              return Function.prototype.bind.call(method, obj);
            } catch (e) {
              return function() {
                return Function.prototype.apply.apply(method, [obj, arguments]);
              };
            }
          }
        }
        function traceForIE() {
          if (console.log) {
            if (console.log.apply) {
              console.log.apply(console, arguments);
            } else {
              Function.prototype.apply.apply(console.log, [console, arguments]);
            }
          }
          if (console.trace) console.trace();
        }
        function realMethod(methodName) {
          if (methodName === "debug") {
            methodName = "log";
          }
          if (typeof console === undefinedType) {
            return false;
          } else if (methodName === "trace" && isIE) {
            return traceForIE;
          } else if (console[methodName] !== void 0) {
            return bindMethod(console, methodName);
          } else if (console.log !== void 0) {
            return bindMethod(console, "log");
          } else {
            return noop;
          }
        }
        function replaceLoggingMethods() {
          var level = this.getLevel();
          for (var i = 0; i < logMethods.length; i++) {
            var methodName = logMethods[i];
            this[methodName] = i < level ? noop : this.methodFactory(methodName, level, this.name);
          }
          this.log = this.debug;
          if (typeof console === undefinedType && level < this.levels.SILENT) {
            return "No console available for logging";
          }
        }
        function enableLoggingWhenConsoleArrives(methodName) {
          return function() {
            if (typeof console !== undefinedType) {
              replaceLoggingMethods.call(this);
              this[methodName].apply(this, arguments);
            }
          };
        }
        function defaultMethodFactory(methodName, _level, _loggerName) {
          return realMethod(methodName) || enableLoggingWhenConsoleArrives.apply(this, arguments);
        }
        function Logger(name, factory) {
          var self = this;
          var inheritedLevel;
          var defaultLevel;
          var userLevel;
          var storageKey = "loglevel";
          if (typeof name === "string") {
            storageKey += ":" + name;
          } else if (typeof name === "symbol") {
            storageKey = void 0;
          }
          function persistLevelIfPossible(levelNum) {
            var levelName = (logMethods[levelNum] || "silent").toUpperCase();
            if (typeof window === undefinedType || !storageKey) return;
            try {
              window.localStorage[storageKey] = levelName;
              return;
            } catch (ignore) {
            }
            try {
              window.document.cookie = encodeURIComponent(storageKey) + "=" + levelName + ";";
            } catch (ignore) {
            }
          }
          function getPersistedLevel() {
            var storedLevel;
            if (typeof window === undefinedType || !storageKey) return;
            try {
              storedLevel = window.localStorage[storageKey];
            } catch (ignore) {
            }
            if (typeof storedLevel === undefinedType) {
              try {
                var cookie = window.document.cookie;
                var cookieName = encodeURIComponent(storageKey);
                var location = cookie.indexOf(cookieName + "=");
                if (location !== -1) {
                  storedLevel = /^([^;]+)/.exec(
                    cookie.slice(location + cookieName.length + 1)
                  )[1];
                }
              } catch (ignore) {
              }
            }
            if (self.levels[storedLevel] === void 0) {
              storedLevel = void 0;
            }
            return storedLevel;
          }
          function clearPersistedLevel() {
            if (typeof window === undefinedType || !storageKey) return;
            try {
              window.localStorage.removeItem(storageKey);
            } catch (ignore) {
            }
            try {
              window.document.cookie = encodeURIComponent(storageKey) + "=; expires=Thu, 01 Jan 1970 00:00:00 UTC";
            } catch (ignore) {
            }
          }
          function normalizeLevel(input) {
            var level = input;
            if (typeof level === "string" && self.levels[level.toUpperCase()] !== void 0) {
              level = self.levels[level.toUpperCase()];
            }
            if (typeof level === "number" && level >= 0 && level <= self.levels.SILENT) {
              return level;
            } else {
              throw new TypeError("log.setLevel() called with invalid level: " + input);
            }
          }
          self.name = name;
          self.levels = {
            "TRACE": 0,
            "DEBUG": 1,
            "INFO": 2,
            "WARN": 3,
            "ERROR": 4,
            "SILENT": 5
          };
          self.methodFactory = factory || defaultMethodFactory;
          self.getLevel = function() {
            if (userLevel != null) {
              return userLevel;
            } else if (defaultLevel != null) {
              return defaultLevel;
            } else {
              return inheritedLevel;
            }
          };
          self.setLevel = function(level, persist) {
            userLevel = normalizeLevel(level);
            if (persist !== false) {
              persistLevelIfPossible(userLevel);
            }
            return replaceLoggingMethods.call(self);
          };
          self.setDefaultLevel = function(level) {
            defaultLevel = normalizeLevel(level);
            if (!getPersistedLevel()) {
              self.setLevel(level, false);
            }
          };
          self.resetLevel = function() {
            userLevel = null;
            clearPersistedLevel();
            replaceLoggingMethods.call(self);
          };
          self.enableAll = function(persist) {
            self.setLevel(self.levels.TRACE, persist);
          };
          self.disableAll = function(persist) {
            self.setLevel(self.levels.SILENT, persist);
          };
          self.rebuild = function() {
            if (defaultLogger !== self) {
              inheritedLevel = normalizeLevel(defaultLogger.getLevel());
            }
            replaceLoggingMethods.call(self);
            if (defaultLogger === self) {
              for (var childName in _loggersByName) {
                _loggersByName[childName].rebuild();
              }
            }
          };
          inheritedLevel = normalizeLevel(
            defaultLogger ? defaultLogger.getLevel() : "WARN"
          );
          var initialLevel = getPersistedLevel();
          if (initialLevel != null) {
            userLevel = normalizeLevel(initialLevel);
          }
          replaceLoggingMethods.call(self);
        }
        defaultLogger = new Logger();
        defaultLogger.getLogger = function getLogger(name) {
          if (typeof name !== "symbol" && typeof name !== "string" || name === "") {
            throw new TypeError("You must supply a name when creating a logger.");
          }
          var logger = _loggersByName[name];
          if (!logger) {
            logger = _loggersByName[name] = new Logger(
              name,
              defaultLogger.methodFactory
            );
          }
          return logger;
        };
        var _log = typeof window !== undefinedType ? window.log : void 0;
        defaultLogger.noConflict = function() {
          if (typeof window !== undefinedType && window.log === defaultLogger) {
            window.log = _log;
          }
          return defaultLogger;
        };
        defaultLogger.getLoggers = function getLoggers() {
          return _loggersByName;
        };
        defaultLogger["default"] = defaultLogger;
        return defaultLogger;
      });
    }
  });

  // constants.js
  var require_constants = __commonJS({
    "constants.js"(exports, module) {
      var CommandType = {
        NONE_UNKNOWN: 0,
        /*** MEASURING FEATURES AFTER THIS POINT *******/
        mA_passive: 1,
        mA_active: 2,
        V: 3,
        mV: 4,
        THERMO_J: 5,
        // Termocoppie
        THERMO_K: 6,
        THERMO_T: 7,
        THERMO_E: 8,
        THERMO_L: 9,
        THERMO_N: 10,
        THERMO_R: 11,
        THERMO_S: 12,
        THERMO_B: 13,
        PT100_2W: 14,
        // RTD 2 fili
        PT100_3W: 15,
        PT100_4W: 16,
        PT500_2W: 17,
        PT500_3W: 18,
        PT500_4W: 19,
        PT1000_2W: 20,
        PT1000_3W: 21,
        PT1000_4W: 22,
        Cu50_2W: 23,
        Cu50_3W: 24,
        Cu50_4W: 25,
        Cu100_2W: 26,
        Cu100_3W: 27,
        Cu100_4W: 28,
        Ni100_2W: 29,
        Ni100_3W: 30,
        Ni100_4W: 31,
        Ni120_2W: 32,
        Ni120_3W: 33,
        Ni120_4W: 34,
        LoadCell: 35,
        // Celle di carico
        Frequency: 36,
        // Frequenza
        PulseTrain: 37,
        // Conteggio impulsi
        RESERVED: 38,
        RESERVED_2: 40,
        Continuity: 41,
        OFF: 100,
        // ********* GENERATION AFTER THIS POINT *****************/
        GEN_mA_passive: 101,
        GEN_mA_active: 102,
        GEN_V: 103,
        GEN_mV: 104,
        GEN_THERMO_J: 105,
        GEN_THERMO_K: 106,
        GEN_THERMO_T: 107,
        GEN_THERMO_E: 108,
        GEN_THERMO_L: 109,
        GEN_THERMO_N: 110,
        GEN_THERMO_R: 111,
        GEN_THERMO_S: 112,
        GEN_THERMO_B: 113,
        GEN_PT100_2W: 114,
        GEN_PT500_2W: 117,
        GEN_PT1000_2W: 120,
        GEN_Cu50_2W: 123,
        GEN_Cu100_2W: 126,
        GEN_Ni100_2W: 129,
        GEN_Ni120_2W: 132,
        GEN_LoadCell: 135,
        GEN_Frequency: 136,
        GEN_PulseTrain: 137,
        GEN_RESERVED: 138,
        // Special settings below this points
        SETTING_RESERVED: 1e3,
        SET_UThreshold_F: 1001,
        SET_Sensitivity_uS: 1002,
        SET_ColdJunction: 1003,
        SET_Ulow: 1004,
        SET_Uhigh: 1005,
        SET_ShutdownDelay: 1006,
        SET_ContinuityThreshold: 1007,
        // Library setting, nothing is written to the meter
        SET_ERROR_BEEP: 1008
        // 1 = the meter beeps on a measurement error, 0 = muted
      };
      var ContinuityImpl = CommandType.Cu50_2W;
      var ContinuityThresholdOhms = 75;
      var State = {
        NOT_CONNECTED: "Not connected",
        CONNECTING: "Bluetooth device pairing...",
        DEVICE_PAIRED: "Device paired",
        SUBSCRIBING: "Bluetooth interfaces connecting...",
        IDLE: "Idle",
        BUSY: "Busy",
        ERROR: "Error",
        STOPPING: "Closing BT interfaces...",
        STOPPED: "Stopped",
        METER_INIT: "Meter connected",
        METER_INITIALIZING: "Reading meter state..."
      };
      var ResultCode = {
        FAILED_NO_RETRY: 1,
        FAILED_SHOULD_RETRY: 2,
        SUCCESS: 0
      };
      var MAX_U_GEN = 27;
      module.exports = { State, CommandType, ResultCode, MAX_U_GEN, ContinuityImpl, ContinuityThresholdOhms };
    }
  });

  // utils.js
  var require_utils = __commonJS({
    "utils.js"(exports, module) {
      var constants = require_constants();
      var CommandType = constants.CommandType;
      var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      var waitFor = async function waitFor2(f) {
        while (!f()) await sleep(100 + Math.random() * 25);
        return f();
      };
      var waitForTimeout = async function waitFor2(f, timeoutSec) {
        var totalTimeMs = 0;
        while (!f() && totalTimeMs < timeoutSec * 1e3) {
          var delayMs = 100 + Math.random() * 25;
          totalTimeMs += delayMs;
          await sleep(delayMs);
        }
        return f();
      };
      function isGeneration(ctype) {
        return ctype > CommandType.OFF && ctype < CommandType.GEN_RESERVED;
      }
      function isMeasurement(ctype) {
        return ctype > CommandType.NONE_UNKNOWN && ctype < CommandType.RESERVED || ctype == CommandType.Continuity;
      }
      function isSetting(ctype) {
        return ctype == CommandType.OFF || ctype > CommandType.SETTING_RESERVED;
      }
      function isLibrarySetting(ctype) {
        return ctype == CommandType.SET_ContinuityThreshold;
      }
      function isValid(ctype) {
        return isMeasurement(ctype) || isGeneration(ctype) || isSetting(ctype);
      }
      function Parse(enumtype, enumvalue) {
        for (var enumName in enumtype) {
          if (enumtype[enumName] == enumvalue) {
            return enumtype[enumName];
          }
        }
        return null;
      }
      function buf2hex(buffer) {
        return [...new Uint8Array(buffer)].map((x) => x.toString(16).padStart(2, "0")).join(" ");
      }
      function hex2buf(input) {
        if (typeof input !== "string") {
          throw new TypeError("Expected input to be a string");
        }
        var hexstr = input.replace(/\s+/g, "");
        if (hexstr.length % 2 !== 0) {
          throw new RangeError("Expected string to be an even number of characters");
        }
        const view = new Uint8Array(hexstr.length / 2);
        for (let i = 0; i < hexstr.length; i += 2) {
          view[i / 2] = parseInt(hexstr.substring(i, i + 2), 16);
        }
        return view.buffer;
      }
      module.exports = { sleep, waitFor, waitForTimeout, isGeneration, isMeasurement, isSetting, isLibrarySetting, isValid, Parse, buf2hex, hex2buf };
    }
  });

  // classes/Command.js
  var require_Command = __commonJS({
    "classes/Command.js"(exports, module) {
      var constants = require_constants();
      var utils = require_utils();
      var CommandType = constants.CommandType;
      var Command = class _Command {
        /**
            * Creates a new command
            * @param {CommandType} ctype
            */
        constructor(ctype = CommandType.NONE_UNKNOWN) {
          this.type = parseInt(ctype);
          this.setpoint = null;
          this.setpoint2 = null;
          this.error = false;
          this.pending = true;
          this.request = null;
          this.response = null;
        }
        static CreateNoSP(ctype) {
          var cmd = new _Command(ctype);
          return cmd;
        }
        static CreateOneSP(ctype, setpoint) {
          var cmd = new _Command(ctype);
          cmd.setpoint = parseFloat(setpoint);
          return cmd;
        }
        static CreateTwoSP(ctype, set1, set2) {
          var cmd = new _Command(ctype);
          cmd.setpoint = parseFloat(set1);
          cmd.setpoint2 = parseFloat(set2);
          return cmd;
        }
        toString() {
          return "Type: " + utils.Parse(CommandType, this.type) + ", setpoint:" + this.setpoint + ", setpoint2: " + this.setpoint2 + ", pending:" + this.pending + ", error:" + this.error;
        }
        /**
            * Gets the default setpoint for this command type
            * @returns {Array} setpoint(s) expected
            */
        defaultSetpoint() {
          switch (this.type) {
            case CommandType.GEN_THERMO_B:
            case CommandType.GEN_THERMO_E:
            case CommandType.GEN_THERMO_J:
            case CommandType.GEN_THERMO_K:
            case CommandType.GEN_THERMO_L:
            case CommandType.GEN_THERMO_N:
            case CommandType.GEN_THERMO_R:
            case CommandType.GEN_THERMO_S:
            case CommandType.GEN_THERMO_T:
            case CommandType.GEN_Cu50_3W:
            case CommandType.GEN_Cu50_2W:
            case CommandType.GEN_Cu100_2W:
            case CommandType.GEN_Ni100_2W:
            case CommandType.GEN_Ni120_2W:
            case CommandType.GEN_PT100_2W:
            case CommandType.GEN_PT500_2W:
            case CommandType.GEN_PT1000_2W:
              return { "Temperature (\xB0C)": 0 };
            case CommandType.GEN_V:
              return { "Voltage (V)": 0 };
            case CommandType.GEN_mV:
              return { "Voltage (mV)": 0 };
            case CommandType.GEN_mA_active:
            case CommandType.GEN_mA_passive:
              return { "Current (mA)": 0 };
            case CommandType.GEN_LoadCell:
              return { "Imbalance (mV/V)": 0 };
            case CommandType.GEN_Frequency:
              return { "Frequency (Hz)": 0 };
            case CommandType.GEN_PulseTrain:
              return { "Pulses count": 0, "Frequency (Hz)": 0 };
            case CommandType.SET_UThreshold_F:
              return { "Uthreshold (V)": 2 };
            case CommandType.SET_Sensitivity_uS:
              return { "Sensibility (uS)": 2 };
            case CommandType.SET_ColdJunction:
              return { "Cold junction compensation": 0 };
            case CommandType.SET_Ulow:
              return { "U low (V)": 0 / constants.MAX_U_GEN };
            case CommandType.SET_Uhigh:
              return { "U high (V)": 5 / constants.MAX_U_GEN };
            case CommandType.SET_ShutdownDelay:
              return { "Delay (s)": 60 * 5 };
            case CommandType.SET_ContinuityThreshold:
              return { "Threshold (Ohms)": constants.ContinuityThresholdOhms };
            case CommandType.SET_ERROR_BEEP:
              return { "Error beep (0/1)": 1 };
            default:
              return {};
          }
        }
        isGeneration() {
          return utils.isGeneration(this.type);
        }
        isMeasurement() {
          return utils.isMeasurement(this.type);
        }
        isSetting() {
          return utils.isSetting(this.type);
        }
        isValid() {
          return utils.isMeasurement(this.type) || utils.isGeneration(this.type) || utils.isSetting(this.type);
        }
      };
      module.exports = Command;
    }
  });

  // classes/CommandResult.js
  var require_CommandResult = __commonJS({
    "classes/CommandResult.js"(exports, module) {
      var CommandResult = class {
        constructor() {
          __publicField(this, "value", 0);
          __publicField(this, "success", false);
          __publicField(this, "message", "");
          __publicField(this, "unit", "");
          __publicField(this, "secondary_value", 0);
          __publicField(this, "secondary_unit", "");
        }
      };
      module.exports = CommandResult;
    }
  });

  // classes/MeterState.js
  var require_MeterState = __commonJS({
    "classes/MeterState.js"(exports, module) {
      var constants = require_constants();
      var MeterState = class {
        constructor() {
          this.firmware = "";
          this.serial = "";
          this.mode = constants.CommandType.NONE_UNKNOWN;
          this.battery = 0;
          this.errorBeep = null;
        }
        isMeasurement() {
          return this.mode > constants.CommandType.NONE_UNKNOWN && this.mode < constants.CommandType.OFF;
        }
        isGeneration() {
          return this.mode > constants.CommandType.OFF && this.mode < constants.CommandType.GEN_RESERVED;
        }
      };
      module.exports = MeterState;
    }
  });

  // classes/APIState.js
  var require_APIState = __commonJS({
    "classes/APIState.js"(exports, module) {
      var constants = require_constants();
      var MeterState = require_MeterState();
      var APIState = class {
        constructor() {
          this.state = constants.State.NOT_CONNECTED;
          this.prev_state = constants.State.NOT_CONNECTED;
          this.state_cpt = 0;
          this.started = false;
          this.stopRequest = false;
          this.lastMeasure = {};
          this.lastSetpoint = {};
          this.meter = new MeterState();
          this.command = null;
          this.response = null;
          this.charRead = null;
          this.charWrite = null;
          this.btService = null;
          this.btDevice = null;
          this.continuity = false;
          this.continuityThreshold = constants.ContinuityThresholdOhms;
          this.batteryRefreshCounter = 0;
          this.optionsChanged = false;
          this.stats = {
            "requests": 0,
            "responses": 0,
            "modbus_errors": 0,
            "GATT disconnects": 0,
            "exceptions": 0,
            "subcribes": 0,
            "commands": 0,
            "responseTime": 0,
            "lastResponseTime": "",
            "last_connect": new Date(2020, 1, 1).toISOString()
          };
          this.options = {
            "forceDeviceSelection": true
          };
        }
      };
      var btState = new APIState();
      module.exports = { APIState, btState };
    }
  });

  // modbusRtu.js
  var require_modbusRtu = __commonJS({
    "modbusRtu.js"(exports, module) {
      "use strict";
      var log = require_loglevel();
      var SENECA_MB_SLAVE_ID = 25;
      var ModbusError = class extends Error {
        /**
            * Creates a new modbus error
            * @param {String} message message
            * @param {number} fc function code
            */
        constructor(message, fc) {
          super(message);
          this.message = message;
          this.fc = fc;
        }
      };
      function crc16(buffer) {
        var crc = 65535;
        var odd;
        for (var i = 0; i < buffer.length; i++) {
          crc = crc ^ buffer[i];
          for (var j = 0; j < 8; j++) {
            odd = crc & 1;
            crc = crc >> 1;
            if (odd) {
              crc = crc ^ 40961;
            }
          }
        }
        return crc;
      }
      function makeFC3(ID, count, register) {
        const buffer = new ArrayBuffer(8);
        const view = new DataView(buffer);
        view.setUint8(0, ID);
        view.setUint8(1, 3);
        view.setUint16(2, register, false);
        view.setUint16(4, count, false);
        var crc = crc16(new Uint8Array(buffer.slice(0, -2)));
        view.setUint16(6, crc, true);
        return buffer;
      }
      function makeFC16(address, dataAddress, array) {
        const code = 16;
        if (typeof address === "undefined" || typeof dataAddress === "undefined") {
          return;
        }
        let dataLength = array.length;
        const codeLength = 7 + 2 * dataLength;
        const buf = new ArrayBuffer(codeLength + 2);
        const dv = new DataView(buf);
        dv.setUint8(0, address);
        dv.setUint8(1, code);
        dv.setUint16(2, dataAddress, false);
        dv.setUint16(4, dataLength, false);
        dv.setUint8(6, dataLength * 2);
        for (let i = 0; i < dataLength; i++) {
          dv.setUint16(7 + 2 * i, array[i], false);
        }
        const crc = crc16(new Uint8Array(buf.slice(0, -2)));
        dv.setUint16(codeLength, crc, true);
        return buf;
      }
      function parseFC3(response) {
        if (!(response instanceof ArrayBuffer)) {
          return null;
        }
        const view = new DataView(response);
        if (response.byteLength < 5) {
          throw new ModbusError("Answer too short (" + response.byteLength + " bytes)", 3);
        }
        var computed_crc = crc16(new Uint8Array(response.slice(0, -2)));
        var actual_crc = view.getUint16(view.byteLength - 2, true);
        if (computed_crc != actual_crc) {
          throw new ModbusError("Wrong CRC (expected:" + computed_crc + ",got:" + actual_crc + ")", 3);
        }
        var address = view.getUint8(0);
        if (address != SENECA_MB_SLAVE_ID) {
          throw new ModbusError("Wrong slave ID :" + address, 3);
        }
        var fc = view.getUint8(1);
        if (fc > 128) {
          var exp = view.getUint8(2);
          throw new ModbusError("Exception by slave:" + exp, 3);
        }
        if (fc != 3) {
          throw new ModbusError("Wrong FC :" + fc, fc);
        }
        var length = view.getUint8(2);
        if (length != view.byteLength - 5) {
          throw new ModbusError("Wrong data length (announced:" + length + ",got:" + (view.byteLength - 5) + ")", 3);
        }
        const buffer = new ArrayBuffer(length);
        const registers = new DataView(buffer);
        for (var i = 3; i < view.byteLength - 2; i += 2) {
          var reg = view.getInt16(i, false);
          registers.setInt16(i - 3, reg, false);
          var idx = (i - 3) / 2 + 1;
          log.debug("		Register " + idx + "/" + length / 2 + " = " + reg);
        }
        return registers;
      }
      function parseFC16checked(response, expected) {
        try {
          const result = parseFC16(response);
          return expected <= 0 || result[1] === expected;
        } catch (err) {
          log.error("FC16 answer error", err);
          return false;
        }
      }
      function parseFC16(response) {
        if (!(response instanceof ArrayBuffer)) {
          throw new ModbusError("No answer", 16);
        }
        const view = new DataView(response);
        if (response.byteLength < 5) {
          throw new ModbusError("Answer too short (" + response.byteLength + " bytes)", 16);
        }
        var slave = view.getUint8(0);
        if (slave != SENECA_MB_SLAVE_ID) {
          throw new ModbusError("Wrong slave ID :" + slave, 16);
        }
        var fc = view.getUint8(1);
        if (fc > 128) {
          var exp = view.getUint8(2);
          throw new ModbusError("Exception :" + exp, 16);
        }
        if (fc != 16) {
          throw new ModbusError("Wrong FC :" + fc, fc);
        }
        var computed_crc = crc16(new Uint8Array(response.slice(0, -2)));
        var actual_crc = view.getUint16(view.byteLength - 2, true);
        if (computed_crc != actual_crc) {
          throw new ModbusError("Wrong CRC (expected:" + computed_crc + ",got:" + actual_crc + ")", 16);
        }
        if (response.byteLength < 8) {
          throw new ModbusError("Answer too short (" + response.byteLength + " bytes)", 16);
        }
        var address = view.getUint16(2, false);
        var length = view.getUint16(4, false);
        return [address, length];
      }
      function getFloat32LEBS(dataView, offset) {
        const buff = new ArrayBuffer(4);
        const dv = new DataView(buff);
        dv.setInt16(0, dataView.getInt16(offset + 2, false), false);
        dv.setInt16(2, dataView.getInt16(offset, false), false);
        return dv.getFloat32(0, false);
      }
      function getUint32LEBS(dataView, offset) {
        const buff = new ArrayBuffer(4);
        const dv = new DataView(buff);
        dv.setInt16(0, dataView.getInt16(offset + 2, false), false);
        dv.setInt16(2, dataView.getInt16(offset, false), false);
        return dv.getUint32(0, false);
      }
      function setFloat32LEBS(dataView, offset, value) {
        const buff = new ArrayBuffer(4);
        const dv = new DataView(buff);
        dv.setFloat32(0, value, false);
        dataView.setInt16(offset, dv.getInt16(2, false), false);
        dataView.setInt16(offset + 2, dv.getInt16(0, false), false);
      }
      function setUint32LEBS(dataView, offset, value) {
        const buff = new ArrayBuffer(4);
        const dv = new DataView(buff);
        dv.setUint32(0, value, false);
        dataView.setInt16(offset, dv.getInt16(2, false), false);
        dataView.setInt16(offset + 2, dv.getInt16(0, false), false);
      }
      module.exports = { makeFC3, getFloat32LEBS, makeFC16, setFloat32LEBS, setUint32LEBS, parseFC3, parseFC16, parseFC16checked, ModbusError, SENECA_MB_SLAVE_ID, getUint32LEBS, crc16 };
    }
  });

  // senecaModbus.js
  var require_senecaModbus = __commonJS({
    "senecaModbus.js"(exports, module) {
      "use strict";
      var modbus = require_modbusRtu();
      var constants = require_constants();
      var utils = require_utils();
      var { btState } = require_APIState();
      var CommandType = constants.CommandType;
      var SENECA_MB_SLAVE_ID = modbus.SENECA_MB_SLAVE_ID;
      var MAX_GEN_FREQUENCY_HZ = 1e4;
      var GEN_TICKS_PER_SECOND = 2e4;
      var CMD_SET_FLAGS = 2;
      var CMD_SET_POWER_OFF_DELAY = 7;
      var CMD_SET_TRIGGER_LEVEL = 8;
      var FLAGS_SET = 1;
      var FLAGS_CLEAR = 2;
      var FLAG_ERROR_BEEP_MUTE = 16;
      var FLAG_MANUAL_COLD_JUNCTION_MEAS = 4096;
      var FLAG_MANUAL_COLD_JUNCTION_GEN = 1;
      var MIN_POWER_OFF_DELAY_S = 60;
      var MAX_POWER_OFF_DELAY_S = 3600;
      var MSCRegisters = {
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
      function makeSerialNumber() {
        return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.SerialNumber);
      }
      function makeFirmwareVersion() {
        return modbus.makeFC3(SENECA_MB_SLAVE_ID, 4, MSCRegisters.MachineId);
      }
      function parseFirmwareVersion(buffer) {
        var registers = modbus.parseFC3(buffer);
        if (registers == null || registers.byteLength < 6) {
          throw new modbus.ModbusError("No firmware version in the answer", 3);
        }
        return [2, 3, 4, 5].map((offset) => registers.getUint8(offset)).join(".");
      }
      function makeCurrentMode() {
        return modbus.makeFC3(SENECA_MB_SLAVE_ID, 1, MSCRegisters.CurrentMode);
      }
      function makeBatteryLevel() {
        return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.BatteryMeasure);
      }
      function parseBattery(buffer) {
        var registers = modbus.parseFC3(buffer);
        return modbus.getFloat32LEBS(registers, 0);
      }
      function makeMainFlagsRequest() {
        return modbus.makeFC3(SENECA_MB_SLAVE_ID, 1, MSCRegisters.MainFlags);
      }
      function parseErrorBeep(buffer) {
        var registers = modbus.parseFC3(buffer);
        if (registers == null || registers.byteLength < 2) {
          throw new modbus.ModbusError("No main flags in the answer", 3);
        }
        return (registers.getUint16(0, false) & FLAG_ERROR_BEEP_MUTE) == 0;
      }
      function parseSerialNumber(buffer) {
        var registers = modbus.parseFC3(buffer);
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
      function parseCurrentMode(buffer, currentMode) {
        var registers = modbus.parseFC3(buffer);
        if (registers == null || registers.byteLength < 2) {
          throw new Error("Invalid mode response");
        }
        const val1 = registers.getUint16(0, false);
        if (val1 == CommandType.RESERVED || val1 == CommandType.GEN_RESERVED || val1 == CommandType.RESERVED_2) {
          return currentMode;
        }
        const value = utils.Parse(CommandType, val1);
        if (value == null)
          throw new Error("Unknown meter mode : " + val1);
        if (val1 == constants.ContinuityImpl && btState.continuity) {
          return CommandType.Continuity;
        }
        return val1;
      }
      function makeModeRequest(mode) {
        const value = utils.Parse(CommandType, mode);
        const CHANGE_STATUS = 1;
        if (value == null || value == CommandType.NONE_UNKNOWN) {
          return null;
        }
        btState.continuity = false;
        if (mode > CommandType.NONE_UNKNOWN && mode <= CommandType.OFF) {
          if (mode == CommandType.Continuity) {
            mode = constants.ContinuityImpl;
            btState.continuity = true;
          }
          return modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.CMD, [CHANGE_STATUS, mode]);
        } else if (mode > CommandType.OFF && mode < CommandType.GEN_RESERVED) {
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
              return modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.GEN_CMD, [CHANGE_STATUS, mode]);
          }
        }
        return null;
      }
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
            return modbus.makeFC3(SENECA_MB_SLAVE_ID, 4, MSCRegisters.RtdTemperatureMeasure);
          // Temp-Ohm
          case CommandType.Frequency:
            return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.FrequencyMeasure);
          case CommandType.PulseTrain:
            return modbus.makeFC3(SENECA_MB_SLAVE_ID, 4, MSCRegisters.PulseOFFMeasure);
          // ON-OFF
          case CommandType.LoadCell:
            return modbus.makeFC3(SENECA_MB_SLAVE_ID, 4, MSCRegisters.LoadCellMeasure);
          case CommandType.mA_passive:
          case CommandType.mA_active:
          case CommandType.V:
          case CommandType.mV:
            return modbus.makeFC3(SENECA_MB_SLAVE_ID, 6, MSCRegisters.MinMeasure);
          // Min-Max-Meas
          default:
            throw new Error("Mode not managed :" + btState.meter.mode);
        }
      }
      function parseMeasure(buffer, mode) {
        var responseFC3 = modbus.parseFC3(buffer);
        var meas = 0, meas2, min, max;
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
            var value = Math.round(meas * 100) / 100;
            return {
              "Description": "Temperature",
              "Value": value,
              "Unit": "\xB0C",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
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
              "Unit": "\xB0C",
              "SecondaryDescription": "Resistance",
              "SecondaryValue": Math.round(meas2 * 10) / 10,
              "SecondaryUnit": "Ohms",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
            };
          case CommandType.Continuity:
            meas2 = modbus.getFloat32LEBS(responseFC3, 4);
            return {
              "Description": "Continuity",
              "Value": meas2 < btState.continuityThreshold ? 1 : 0,
              "Unit": "None",
              "SecondaryDescription": "Resistance",
              "SecondaryValue": Math.round(meas2 * 10) / 10,
              "SecondaryUnit": "Ohms",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
            };
          case CommandType.Frequency:
            meas = modbus.getFloat32LEBS(responseFC3, 0);
            return {
              "Description": "Frequency",
              "Value": Math.round(meas * 10) / 10,
              "Unit": "Hz",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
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
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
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
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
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
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
            };
          case CommandType.PulseTrain:
            meas = modbus.getUint32LEBS(responseFC3, 4);
            meas2 = modbus.getUint32LEBS(responseFC3, 0);
            return {
              "Description": "Pulse ON",
              "Value": meas,
              "Unit": "",
              "SecondaryDescription": "Pulse OFF",
              "SecondaryValue": meas2,
              "SecondaryUnit": "",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
            };
          case CommandType.LoadCell:
            meas = Math.round(modbus.getFloat32LEBS(responseFC3, 0) * 1e3) / 1e3;
            return {
              "Description": "Imbalance",
              "Value": meas,
              "Unit": "mV/V",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
            };
          default:
            return {
              "Description": "Unknown",
              "Value": Math.round(meas * 1e3) / 1e3,
              "Unit": "?",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
            };
        }
      }
      function makeQualityBitRequest() {
        return modbus.makeFC3(SENECA_MB_SLAVE_ID, 1, MSCRegisters.MeasureFlags);
      }
      function isQualityValid(buffer) {
        var responseFC3 = modbus.parseFC3(buffer);
        return (responseFC3.getUint16(0, false) & 1 << 13) == 0;
      }
      function makeGenStatusRead() {
        return modbus.makeFC3(SENECA_MB_SLAVE_ID, 1, MSCRegisters.GenerationFlags);
      }
      function parseGenStatus(buffer, mode) {
        var responseFC3 = modbus.parseFC3(buffer);
        switch (mode) {
          case CommandType.GEN_mA_active:
          case CommandType.GEN_mA_passive:
            return (responseFC3.getUint16(0, false) & 1 << 15) == 0 && // Gen error
            (responseFC3.getUint16(0, false) & 1 << 14) == 0;
          // Self generation I check
          default:
            return (responseFC3.getUint16(0, false) & 1 << 15) == 0;
        }
      }
      function validateSetpoints(mode, setpoint, setpoint2) {
        const isPositive = (v) => typeof v === "number" && Number.isFinite(v) && v > 0;
        const isInRange = (v, min, max) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
        switch (mode) {
          case CommandType.GEN_Frequency:
            if (!isPositive(setpoint) || setpoint > MAX_GEN_FREQUENCY_HZ)
              return "Frequency must be above 0 and at most " + MAX_GEN_FREQUENCY_HZ + " Hz";
            break;
          case CommandType.GEN_PulseTrain:
            if (!isInRange(setpoint, 0, 2147483647))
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
      function makeGenTicks(frequency) {
        var total = Math.round(GEN_TICKS_PER_SECOND / frequency);
        if (typeof frequency === "number" && Number.isFinite(frequency) && frequency > 0) {
          total = Math.max(total, 2);
        }
        const tick1 = Math.floor(total / 2);
        return [tick1, total - tick1];
      }
      function makeSetpointRequest(mode, setpoint, setpoint2) {
        var ticks, registers;
        var dt = new ArrayBuffer(4);
        var dv = new DataView(dt);
        modbus.setFloat32LEBS(dv, 0, setpoint);
        const sp = [dv.getUint16(0, false), dv.getUint16(2, false)];
        var dtInt = new ArrayBuffer(4);
        var dvInt = new DataView(dtInt);
        modbus.setUint32LEBS(dvInt, 0, setpoint);
        const spInt = [dvInt.getUint16(0, false), dvInt.getUint16(2, false)];
        switch (mode) {
          case CommandType.GEN_V:
          case CommandType.GEN_mV:
            return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.VoltageSetpoint, sp)];
          // V / mV setpoint
          case CommandType.GEN_mA_active:
          case CommandType.GEN_mA_passive:
            return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.CurrentSetpoint, sp)];
          // I setpoint
          case CommandType.GEN_Cu50_3W:
          case CommandType.GEN_Cu50_2W:
          case CommandType.GEN_Cu100_2W:
          case CommandType.GEN_Ni100_2W:
          case CommandType.GEN_Ni120_2W:
          case CommandType.GEN_PT100_2W:
          case CommandType.GEN_PT500_2W:
          case CommandType.GEN_PT1000_2W:
            return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.RTDTemperatureSetpoint, sp)];
          // °C setpoint
          case CommandType.GEN_THERMO_B:
          case CommandType.GEN_THERMO_E:
          case CommandType.GEN_THERMO_J:
          case CommandType.GEN_THERMO_K:
          case CommandType.GEN_THERMO_L:
          case CommandType.GEN_THERMO_N:
          case CommandType.GEN_THERMO_R:
          case CommandType.GEN_THERMO_S:
          case CommandType.GEN_THERMO_T:
            return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.ThermoTemperatureSetpoint, sp)];
          // °C setpoint
          case CommandType.GEN_LoadCell:
            return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.LoadCellSetpoint, sp)];
          // mV/V setpoint
          case CommandType.GEN_Frequency:
            dt = new ArrayBuffer(8);
            dv = new DataView(dt);
            ticks = makeGenTicks(setpoint);
            dv.setUint32(0, ticks[0], false);
            dv.setUint32(4, ticks[1], false);
            registers = [
              dv.getUint16(2, false),
              dv.getUint16(0, false),
              dv.getUint16(6, false),
              dv.getUint16(4, false)
            ];
            return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.FrequencyTICK1, registers)];
          case CommandType.GEN_PulseTrain:
            dt = new ArrayBuffer(12);
            dv = new DataView(dt);
            ticks = makeGenTicks(setpoint2);
            dv.setUint32(0, 2 * setpoint, false);
            dv.setUint32(4, ticks[0], false);
            dv.setUint32(8, ticks[1], false);
            registers = [dv.getUint16(2, false), dv.getUint16(0, false)];
            var p1 = modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.PulsesCount, registers);
            registers = [
              dv.getUint16(6, false),
              dv.getUint16(4, false),
              dv.getUint16(10, false),
              dv.getUint16(8, false)
            ];
            var p2 = modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.FrequencyTICK1, registers);
            return [p1, p2];
          case CommandType.SET_UThreshold_F:
            return [
              modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.AUX3, sp),
              modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.CMD, [CMD_SET_TRIGGER_LEVEL])
            ];
          case CommandType.SET_Sensitivity_uS:
            return [modbus.makeFC16(
              SENECA_MB_SLAVE_ID,
              MSCRegisters.Sensibility_uS_OFF,
              [spInt[0], spInt[1], spInt[0], spInt[1]]
            )];
          // uV for pulse train measurement to ON / OFF
          case CommandType.SET_ColdJunction:
            return [
              modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.ColdJunction, sp),
              modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.GenColdJunction, sp),
              modbus.makeFC16(
                SENECA_MB_SLAVE_ID,
                MSCRegisters.CMD,
                [CMD_SET_FLAGS, FLAGS_SET, FLAG_MANUAL_COLD_JUNCTION_MEAS | FLAG_MANUAL_COLD_JUNCTION_GEN]
              )
            ];
          case CommandType.SET_Ulow:
            modbus.setFloat32LEBS(dv, 0, setpoint / constants.MAX_U_GEN);
            var sp2 = [dv.getUint16(0, false), dv.getUint16(2, false)];
            return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.GenUlowPerc, sp2)];
          // U low for freq / pulse gen
          case CommandType.SET_Uhigh:
            modbus.setFloat32LEBS(dv, 0, setpoint / constants.MAX_U_GEN);
            var sp3 = [dv.getUint16(0, false), dv.getUint16(2, false)];
            return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.GenUhighPerc, sp3)];
          // U high for freq / pulse gen            
          case CommandType.SET_ShutdownDelay:
            return [modbus.makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.CMD, [CMD_SET_POWER_OFF_DELAY, Math.round(setpoint)])];
          case CommandType.SET_ContinuityThreshold:
            return [];
          // Kept by the library, see SenecaMSC.writeSetpoints
          case CommandType.SET_ERROR_BEEP:
            return [modbus.makeFC16(
              SENECA_MB_SLAVE_ID,
              MSCRegisters.CMD,
              [CMD_SET_FLAGS, setpoint === 0 ? FLAGS_SET : FLAGS_CLEAR, FLAG_ERROR_BEEP_MUTE]
            )];
          case CommandType.OFF:
            return [];
          // No setpoint
          default:
            throw new Error("Not handled");
        }
      }
      function makeSetpointRead(mode) {
        switch (mode) {
          case CommandType.GEN_V:
          case CommandType.GEN_mV:
            return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.VoltageSetpoint);
          // mV or V setpoint
          case CommandType.GEN_mA_active:
          case CommandType.GEN_mA_passive:
            return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.CurrentSetpoint);
          // A setpoint
          case CommandType.GEN_Cu50_3W:
          case CommandType.GEN_Cu50_2W:
          case CommandType.GEN_Cu100_2W:
          case CommandType.GEN_Ni100_2W:
          case CommandType.GEN_Ni120_2W:
          case CommandType.GEN_PT100_2W:
          case CommandType.GEN_PT500_2W:
          case CommandType.GEN_PT1000_2W:
            return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.RTDTemperatureSetpoint);
          // °C setpoint
          case CommandType.GEN_THERMO_B:
          case CommandType.GEN_THERMO_E:
          case CommandType.GEN_THERMO_J:
          case CommandType.GEN_THERMO_K:
          case CommandType.GEN_THERMO_L:
          case CommandType.GEN_THERMO_N:
          case CommandType.GEN_THERMO_R:
          case CommandType.GEN_THERMO_S:
          case CommandType.GEN_THERMO_T:
            return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.ThermoTemperatureSetpoint);
          // °C setpoint
          case CommandType.GEN_Frequency:
          case CommandType.GEN_PulseTrain:
            return modbus.makeFC3(SENECA_MB_SLAVE_ID, 4, MSCRegisters.FrequencyTICK1);
          // Frequency setpoint (TICKS)
          case CommandType.GEN_LoadCell:
            return modbus.makeFC3(SENECA_MB_SLAVE_ID, 2, MSCRegisters.LoadCellSetpoint);
          // mV/V setpoint
          case CommandType.NONE_UNKNOWN:
          case CommandType.OFF:
            return null;
        }
        throw new Error("Not handled");
      }
      function parseSetpointRead(buffer, mode) {
        var registers = modbus.parseFC3(buffer);
        var rounded = Math.round(modbus.getFloat32LEBS(registers, 0) * 100) / 100;
        switch (mode) {
          case CommandType.GEN_mA_active:
          case CommandType.GEN_mA_passive:
            return {
              "Description": "Current",
              "Value": rounded,
              "Unit": "mA",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
            };
          case CommandType.GEN_V:
            return {
              "Description": "Voltage",
              "Value": rounded,
              "Unit": "V",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
            };
          case CommandType.GEN_mV:
            return {
              "Description": "Voltage",
              "Value": rounded,
              "Unit": "mV",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
            };
          case CommandType.GEN_LoadCell:
            return {
              "Description": "Imbalance",
              "Value": rounded,
              "Unit": "mV/V",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
            };
          case CommandType.GEN_Frequency:
          case CommandType.GEN_PulseTrain:
            var tick1 = modbus.getUint32LEBS(registers, 0);
            var tick2 = modbus.getUint32LEBS(registers, 4);
            var fON = 0;
            var fOFF = 0;
            if (tick1 != 0)
              fON = Math.round(1 / (tick1 * 2 / 2e4) * 10) / 10;
            if (tick2 != 0)
              fOFF = Math.round(1 / (tick2 * 2 / 2e4) * 10) / 10;
            return {
              "Description": "Frequency ON",
              "Value": fON,
              "Unit": "Hz",
              "SecondaryDescription": "Frequency OFF",
              "SecondaryValue": fOFF,
              "SecondaryUnit": "Hz",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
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
              "Unit": "\xB0C",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
            };
          default:
            return {
              "Description": "Unknown",
              "Value": rounded,
              "Unit": "?",
              "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
            };
        }
      }
      module.exports = {
        MSCRegisters,
        makeSerialNumber,
        makeCurrentMode,
        makeBatteryLevel,
        parseBattery,
        parseSerialNumber,
        makeMainFlagsRequest,
        parseErrorBeep,
        makeFirmwareVersion,
        parseFirmwareVersion,
        parseCurrentMode,
        makeModeRequest,
        makeMeasureRequest,
        parseMeasure,
        makeQualityBitRequest,
        isQualityValid,
        makeGenStatusRead,
        parseGenStatus,
        validateSetpoints,
        makeSetpointRequest,
        makeSetpointRead,
        parseSetpointRead,
        MAX_GEN_FREQUENCY_HZ,
        MIN_POWER_OFF_DELAY_S,
        MAX_POWER_OFF_DELAY_S
      };
    }
  });

  // classes/SenecaMSC.js
  var require_SenecaMSC = __commonJS({
    "classes/SenecaMSC.js"(exports, module) {
      "use strict";
      var log = require_loglevel();
      var utils = require_utils();
      var senecaMB = require_senecaModbus();
      var modbus = require_modbusRtu();
      var constants = require_constants();
      var { btState } = require_APIState();
      var CommandType = constants.CommandType;
      var ResultCode = constants.ResultCode;
      var RESET_POWER_OFF = 6;
      var CLEAR_AVG_MIN_MAX = 5;
      var PULSE_CMD = 9;
      var STATISTICS_MODES = [CommandType.V, CommandType.mV, CommandType.mA_active, CommandType.mA_passive, CommandType.PulseTrain];
      var STATISTICS_CLEAR_DELAY_MS = 400;
      var SenecaMSC = class {
        constructor(fnSendAndResponse) {
          this.SendAndResponse = fnSendAndResponse;
        }
        /**
            * Gets the meter serial number (12345_1234)
            * May throw ModbusError
            * @returns {string}
            */
        async getSerialNumber() {
          log.debug("		Reading serial number");
          var response = await this.SendAndResponse(senecaMB.makeSerialNumber());
          return senecaMB.parseSerialNumber(response);
        }
        /**
            * Gets the firmware version of the meter (1.0.0.44)
            * May throw ModbusError
            * @returns {string}
            */
        async getFirmwareVersion() {
          log.debug("		Reading firmware version");
          var response = await this.SendAndResponse(senecaMB.makeFirmwareVersion());
          return senecaMB.parseFirmwareVersion(response);
        }
        /**
            * Gets the current mode set on the MSC device
            * May throw ModbusError
            * @returns {CommandType} active mode
            */
        async getCurrentMode() {
          log.debug("		Reading current mode");
          var response = await this.SendAndResponse(senecaMB.makeCurrentMode());
          return senecaMB.parseCurrentMode(response, CommandType.NONE_UNKNOWN);
        }
        /**
            * Gets the battery voltage from the meter for battery level indication
            * May throw ModbusError
            * @returns {number} voltage (V)
            */
        async getBatteryVoltage() {
          log.debug("		Reading battery voltage");
          var response = await this.SendAndResponse(senecaMB.makeBatteryLevel());
          return Math.round(senecaMB.parseBattery(response) * 100) / 100;
        }
        /**
            * Tells if the meter beeps while a measurement error is active (see SET_ERROR_BEEP)
            * May throw ModbusError
            * @returns {boolean} true if the beep is active
            */
        async getErrorBeep() {
          log.debug("		Reading main flags");
          var response = await this.SendAndResponse(senecaMB.makeMainFlagsRequest());
          return senecaMB.parseErrorBeep(response);
        }
        /**
            * Check measurement error flags from meter
            * May throw ModbusError
            * @returns {boolean}
            */
        async getQualityValid() {
          log.debug("		Reading measure quality bit");
          var response = await this.SendAndResponse(senecaMB.makeQualityBitRequest());
          return senecaMB.isQualityValid(response);
        }
        /**
            * Check generation error flags from meter
            * May throw ModbusError
            * @returns {boolean}
            */
        async getGenQualityValid(current_mode) {
          log.debug("		Reading generation quality bit");
          var response = await this.SendAndResponse(senecaMB.makeGenStatusRead());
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
          log.debug("		Reading measures");
          var valid = await this.getQualityValid();
          var response = await this.SendAndResponse(senecaMB.makeMeasureRequest(mode));
          if (response == null) {
            throw new Error("No answer to the measure request");
          }
          var meas = senecaMB.parseMeasure(response, mode);
          if (mode == CommandType.Continuity) {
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
          log.debug("		Reading setpoints");
          var valid = await this.getGenQualityValid(mode);
          var response = await this.SendAndResponse(senecaMB.makeSetpointRead(mode));
          if (response == null) {
            throw new Error("No answer to the setpoint request");
          }
          var results = senecaMB.parseSetpointRead(response, mode);
          results["error"] = !valid;
          return results;
        }
        /**
            * Puts the meter in OFF mode
            * May throw ModbusError
            * @returns {ResultCode} result of the operation
            */
        async switchOff() {
          log.debug("		Setting meter to OFF");
          var packet = senecaMB.makeModeRequest(CommandType.OFF);
          if (packet == null)
            return ResultCode.FAILED_NO_RETRY;
          var response = await this.SendAndResponse(packet);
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
          log.debug("		Setting command:" + command_type + ", setpoint: " + setpoint + ", setpoint 2: " + setpoint2);
          if (command_type == CommandType.SET_ContinuityThreshold) {
            if (senecaMB.validateSetpoints(command_type, setpoint) == null) {
              btState.continuityThreshold = setpoint;
            }
            return ResultCode.SUCCESS;
          }
          var packets = senecaMB.makeSetpointRequest(command_type, setpoint, setpoint2);
          for (const p of packets) {
            var response = await this.SendAndResponse(p);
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
          log.debug("		Resetting statistics");
          var startGen = modbus.makeFC16(modbus.SENECA_MB_SLAVE_ID, senecaMB.MSCRegisters.CMD, [CLEAR_AVG_MIN_MAX]);
          var response = await this.SendAndResponse(startGen);
          if (!modbus.parseFC16checked(response, 1)) {
            return ResultCode.FAILED_NO_RETRY;
          }
          await utils.sleep(STATISTICS_CLEAR_DELAY_MS);
          return ResultCode.SUCCESS;
        }
        /**
            * Begins the pulse generation
            * May throw ModbusError
            * @returns {ResultCode} result of the operation
            */
        async startPulseGen() {
          log.debug("		Starting pulse generation");
          var startGen = modbus.makeFC16(modbus.SENECA_MB_SLAVE_ID, senecaMB.MSCRegisters.GEN_CMD, [PULSE_CMD, 2]);
          var response = await this.SendAndResponse(startGen);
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
          log.debug("		Starting freq gen");
          var startGen = modbus.makeFC16(modbus.SENECA_MB_SLAVE_ID, senecaMB.MSCRegisters.GEN_CMD, [PULSE_CMD, 1]);
          var response = await this.SendAndResponse(startGen);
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
          log.debug("		Disabling power off");
          var startGen = modbus.makeFC16(modbus.SENECA_MB_SLAVE_ID, senecaMB.MSCRegisters.CMD, [RESET_POWER_OFF]);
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
          log.debug("		Setting meter mode to :" + command_type);
          var packet = senecaMB.makeModeRequest(command_type);
          if (packet == null) {
            log.error("Could not generate modbus packet for command type", command_type);
            return ResultCode.FAILED_NO_RETRY;
          }
          var response = await this.SendAndResponse(packet);
          if (!modbus.parseFC16checked(response, 0)) {
            log.error("Meter did not confirm the mode change for command type", command_type);
            return ResultCode.FAILED_NO_RETRY;
          }
          var result = ResultCode.SUCCESS;
          switch (command_type) {
            case CommandType.Continuity:
              btState.continuity = true;
              break;
            case CommandType.GEN_PulseTrain:
              await utils.sleep(1e3);
              result = await this.startPulseGen();
              break;
            case CommandType.GEN_Frequency:
              await utils.sleep(1e3);
              result = await this.startFreqGen();
              break;
          }
          if (STATISTICS_MODES.includes(command_type)) {
            await utils.sleep(1e3);
            result = await this.clearStatistics();
          }
          if (result == ResultCode.SUCCESS) {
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
          log.debug("		Meter already in mode " + command_type + ", not switched");
          var result = ResultCode.SUCCESS;
          if (STATISTICS_MODES.includes(command_type)) {
            result = await this.clearStatistics();
          }
          if (result == ResultCode.SUCCESS) {
            result = await this.disablePowerOff();
          }
          return result;
        }
      };
      module.exports = { SenecaMSC };
    }
  });

  // modbusTestData.js
  var require_modbusTestData = __commonJS({
    "modbusTestData.js"(exports, module) {
      "use strict";
      var testTraces = [
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 d9 3e 40 80 08 c2"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 01 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 6b 00 01 02 00 05 ff ff",
          "answer": "19 10 00 6b 00 01 73 cd"
        },
        {
          "request": "19 10 00 6b 00 01 02 00 06 ff ff",
          "answer": "19 10 00 6b 00 01 73 cd"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 01 59 86"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c c0 00 3a 2f c0 00 3a 2f c0 00 3a 2f c3 65"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 02 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 02 19 87"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 80 00 39 76 c0 00 3a 2f 60 00 39 ed 07 67"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 80 00 39 76 c0 00 3a 2f c0 00 3a 2f a4 06"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 80 00 39 76 c0 00 3a 2f 80 00 39 76 71 0c"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 03 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 03 d8 47"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 2d 5c 3c 86 2d 5c 3c 86 b6 d8 3c 4a b6 03"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 47 74 3c 11 2d 5c 3c 86 47 74 3c 11 96 2b"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 88 7c 3b f9 2d 5c 3c 86 88 7c 3b f9 08 68"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 04 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 04 99 85"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c f4 e3 c0 ea f4 e3 c0 ea f4 e3 c0 ea 15 8c"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c f4 e3 c0 ea ec e4 c0 ea f4 e3 c0 ea 63 e6"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c f4 e3 c0 ea ec e4 c0 ea ec e4 c0 ea d4 87"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c fc e3 c0 ea ec e4 c0 ea fc e3 c0 ea 80 59"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c fc e3 c0 ea ec e4 c0 ea f4 e3 c0 ea 82 39"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 05 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 26 19 9c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 05 58 45"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 7f d2 c3 0d 4a ea"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 06 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 06 18 44"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 d1 00 c3 75 ca 19"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 20 00 81 86"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 33 d3 c3 76 4d 99"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 07 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 07 d9 84"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 00 90 c3 87 72 8d"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 fe b7 c3 86 32 ae"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 08 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 08 99 80"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 be 27 c2 eb e7 3e"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 bb ad c2 eb c6 18"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 09 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 09 58 40"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 1f b7 c2 d3 c5 3d"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 47 63 c2 d3 96 65"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 1d 55 c2 d3 64 b3"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 0a ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 0a 18 41"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 6b 5e c6 3e cd b4"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 63 7d c6 3e 3e 1e"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 0b ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 0b d9 81"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 77 29 cf 7c fc 5f"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 60 ef cf 7d d8 16"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 0c ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 0c 98 43"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 34 51 cd ce e8 d7"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 a6 ea cd ce b4 4a"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 f9 ee cd cd a7 9e"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 a5 bc cd ce 54 1e"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 0d ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 0d 59 83"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 54 76 cc b0 c7 6c"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 7c 6e cc b0 4e cb"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 0e ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 0e 19 82"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 4f 44 44 5b 36 b6 43 c7 5f 46"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 0f ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 0f d8 42"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 f0 75 c3 b3 1c 4e c3 c7 a2 f8"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 10 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 10 99 8a"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 5d 6f 44 5b 3e ed 43 c7 37 22"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 11 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 11 58 4a"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 fb b1 45 2f 4f 9a 45 7d 1b 92"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 12 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 12 18 4b"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 c6 b0 45 2a 6d 00 c5 7d 4e 48"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 13 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 13 d9 8b"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 fa ed 45 2f 4e fe 45 7d 06 78"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 14 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 14 98 49"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 42 7c 44 61 4f 9a 45 7d a5 9f"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 15 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 15 59 89"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 7f c0 c3 c0 87 98 c5 72 07 13"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 12 77 c3 cd 9b c1 c5 6b 3c 21"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 9d e8 c3 b7 13 a9 c5 77 69 77"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 82 d0 c3 ad f6 d6 c5 7b ce eb"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 57 89 c3 d4 4b 14 c5 67 d3 1e"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 17 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 17 d8 48"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 41 06 44 2e 29 53 43 47 26 86"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 18 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 18 98 4c"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 ac 2f c4 45 25 a5 c3 47 e9 3e"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 19 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 19 59 8c"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 4f 92 44 2e 35 c6 43 47 65 7f"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 1a ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 1a 19 8d"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 af 82 43 67 29 53 43 47 b1 33"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 1b ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 1b d8 4d"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 46 a7 c4 13 25 a5 c3 47 27 0d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 1c ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 1c 99 8f"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 cc 98 43 67 35 c6 43 47 5b 73"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 1d ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 1d 58 4f"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 70 e5 43 9a 36 b6 43 c7 90 be"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 1e ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 1e 18 4e"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 04 34 c7 06 1c 4e c3 c7 71 15"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 1f ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 1f d9 8e"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 6e df 43 9a 3e ed 43 c7 f9 8e"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 20 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 20 99 9e"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 df ef 43 89 36 b6 43 c7 f5 45"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 21 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 21 58 5e"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 6a 1e c5 dd 1c 4e c3 c7 18 82"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 22 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 22 18 5f"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 e5 ed 43 89 3e ed 43 c7 26 5d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 23 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 23 d9 9f"
        },
        {
          "request": "19 03 00 00 00 04 47 d1",
          "answer": "19 03 08 7f 00 01 00 00 2c 00 01 ad cb"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 24 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 24 98 5d"
        },
        {
          "request": "19 03 00 a4 00 02 86 30",
          "answer": "19 03 04 6a 48 3d d5 2e f3"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 25 ff ff",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 25 59 9d"
        },
        {
          "request": "19 03 00 96 00 04 a7 fd",
          "answer": "19 03 08 00 00 00 00 00 00 00 00 eb 77"
        },
        {
          "request": "19 10 00 d2 00 02 04 00 00 40 80 ff ff",
          "answer": "19 10 00 d2 00 02 e2 29"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 65 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 65 58 6d"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 d2 00 02 67 ea",
          "answer": "19 03 04 00 00 40 80 52 52"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 28 98 58"
        },
        {
          "request": "19 10 00 d2 00 02 04 00 00 41 20 ff ff",
          "answer": "19 10 00 d2 00 02 e2 29"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 66 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 66 18 6c"
        },
        {
          "request": "19 03 00 d2 00 02 67 ea",
          "answer": "19 03 04 00 00 41 20 53 ba"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 80 00 f9 86"
        },
        {
          "request": "19 10 00 d4 00 02 04 00 00 40 a0 b0 18",
          "answer": "19 10 00 d4 00 02 02 28"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 67 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 67 d9 ac"
        },
        {
          "request": "19 03 00 d4 00 02 87 eb",
          "answer": "19 03 04 00 00 41 20 53 ba"
        },
        {
          "request": "19 10 00 d4 00 02 04 70 a4 3f 9d 0a da",
          "answer": "19 10 00 d4 00 02 02 28"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 68 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 68 99 a8"
        },
        {
          "request": "19 03 00 d4 00 02 87 eb",
          "answer": "19 03 04 66 66 40 86 2c c7"
        },
        {
          "request": "19 10 00 dc 00 02 04 66 66 40 86 ff ff",
          "answer": "19 10 00 dc 00 02 83 ea"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 69 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 69 58 68"
        },
        {
          "request": "19 03 00 dc 00 02 06 29",
          "answer": "19 03 04 66 66 40 86 2c c7"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 6a ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 6a 18 69"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 6b ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 6b d9 a9"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 6c ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 6c 98 6b"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 6e ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 6e 19 aa"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 6d ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 6d 59 ab"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 6f ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 6f d8 6a"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 70 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 70 99 a2"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 71 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 71 58 62"
        },
        {
          "request": "19 10 00 e4 00 02 04 00 00 41 c8 ff ff",
          "answer": "19 10 00 e4 00 02 02 27"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 72 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 72 18 63"
        },
        {
          "request": "19 03 00 e4 00 02 87 e4",
          "answer": "19 03 04 00 00 41 c8 53 f4"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 27 d8 5c"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 cc e7 40 80 dd 35"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 75 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 75 59 a1"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 cd 76 40 80 8d 24"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 78 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 78 98 64"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 7b ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 7b d8 65"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 c7 4b 40 80 1f 30"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 cc 58 40 80 ec d1"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 7e ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 7e 18 66"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 cb c8 40 80 ed 88"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 81 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 81 58 26"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 ca a9 40 80 bd aa"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 84 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 84 98 25"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 c5 9c 40 80 ae b0"
        },
        {
          "request": "19 10 00 d8 00 02 04 00 00 41 f0 ff ff",
          "answer": "19 10 00 d8 00 02 c2 2b"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 87 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 87 d8 24"
        },
        {
          "request": "19 03 00 d8 00 02 47 e8",
          "answer": "19 03 04 00 00 41 f0 52 26"
        },
        {
          // Not captured : same answer at the register of the load cell setpoint (214)
          "request": "19 03 00 d6 00 02 26 2b",
          "answer": "19 03 04 00 00 41 f0 52 26"
        },
        {
          "request": "19 10 00 fe 00 04 08 01 4d 00 00 01 4e 00 00 ff ff",
          "answer": "19 10 00 fe 00 04 a3 e2"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 88 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 09 00 01 ff ff",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 01 4d 00 00 01 4e 00 00 d6 54"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 aa af 40 80 43 ab"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 c5 0c 40 80 ae 9d"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 c9 89 40 80 bc 24"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 cb 39 40 80 bc 7b"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 c7 db 40 80 1f 1d"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 c6 bc 40 80 af 3e"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 c4 7d 40 80 ff 7a"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 c3 5e 40 80 0f c4"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 c8 6b 40 80 1d ee"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 c6 2c 40 80 af 13"
        },
        {
          "request": "19 10 00 e4 00 02 04 00 00 41 f0 ff ff",
          "answer": "19 10 00 e4 00 02 02 27"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 c2 ce 40 80 0e 15"
        },
        {
          "request": "19 10 00 c0 00 02 04 00 00 41 20 ff ff",
          "answer": "19 10 00 c0 00 02 42 2c"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 7d 41 40 77 5b ac"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 fe 00 04 08 00 06 00 00 00 07 00 00 d3 67",
          "answer": "19 10 00 fe 00 04 a3 e2"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 88 90 b9",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 09 00 01 d0 dd",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 6b 00 01 02 00 06 84 89",
          "answer": "19 10 00 6b 00 01 73 cd"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 06 00 00 00 07 00 00 3c b6"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 fc 00 02 04 00 64 00 00 c3 c1",
          "answer": "19 10 00 fc 00 02 82 20"
        },
        {
          "request": "19 10 00 fe 00 04 08 00 28 00 00 00 28 00 00 2c ac",
          "answer": "19 10 00 fe 00 04 a3 e2"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 89 51 79",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 09 00 02 90 dc",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 6b 00 01 02 00 06 84 89",
          "answer": "19 10 00 6b 00 01 73 cd"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 28 00 00 00 28 00 00 c3 7d"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 28 00 00 00 28 00 00 c3 7d"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 28 00 00 00 28 00 00 c3 7d"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 28 00 00 00 28 00 00 c3 7d"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 28 00 00 00 28 00 00 c3 7d"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 28 00 00 00 28 00 00 c3 7d"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 28 00 00 00 28 00 00 c3 7d"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 28 00 00 00 28 00 00 c3 7d"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 28 00 00 00 28 00 00 c3 7d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 41 c9 40 77 d7 d6"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 41 c9 40 77 d7 d6"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 40 a9 40 77 d6 34"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 41 c9 40 77 d7 d6"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 40 a9 40 77 d6 34"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3f 8b 40 77 6f ea"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3e 6b 40 77 6f e0"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3e 6b 40 77 6f e0"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3d 4c 40 77 df af"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3c 2e 40 77 7f 8d"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3b 0e 40 77 7f 33"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 01 5a 94",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 6b 00 01 02 00 05 c4 88",
          "answer": "19 10 00 6b 00 01 73 cd"
        },
        {
          "request": "19 10 00 6b 00 01 02 00 06 84 89",
          "answer": "19 10 00 6b 00 01 73 cd"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 01 59 86"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c c0 00 3a 2f c0 00 3a 2f c0 00 3a 2f c3 65"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 01 59 86"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c c0 00 3a 2f c0 00 3a 2f c0 00 3a 2f c3 65"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 01 59 86"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c c0 00 3a 2f c0 00 3a 2f c0 00 3a 2f c3 65"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 01 59 86"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c c0 00 3a 2f c0 00 3a 2f c0 00 3a 2f c3 65"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 01 59 86"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c c0 00 3a 2f c0 00 3a 2f c0 00 3a 2f c3 65"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 01 59 86"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c c0 00 3a 2f c0 00 3a 2f c0 00 3a 2f c3 65"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 01 59 86"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c c0 00 3a 2f c0 00 3a 2f c0 00 3a 2f c3 65"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 01 59 86"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c c0 00 3a 2f c0 00 3a 2f c0 00 3a 2f c3 65"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 01 59 86"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c c0 00 3a 2f c0 00 3a 2f c0 00 3a 2f c3 65"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 01 08 00 02 04 00 00 00 00 81 39",
          "answer": "19 10 01 08 00 02 c2 2e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 01 06 00 02 04 a1 2f 3e bd c2 91",
          "answer": "19 10 01 06 00 02 a3 ed"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 fc 00 02 04 00 0a 00 00 a2 1c",
          "answer": "19 10 00 fc 00 02 82 20"
        },
        {
          "request": "19 10 00 fe 00 04 08 00 64 00 00 00 64 00 00 60 bf",
          "answer": "19 10 00 fe 00 04 a3 e2"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 89 51 79",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 09 00 02 90 dc",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 6b 00 01 02 00 06 84 89",
          "answer": "19 10 00 6b 00 01 73 cd"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 64 00 00 00 64 00 00 8f 6e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 64 00 00 00 64 00 00 8f 6e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 64 00 00 00 64 00 00 8f 6e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 00 64 00 00 00 64 00 00 8f 6e"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 fe 00 04 08 03 e8 00 00 03 e8 00 00 ac cd",
          "answer": "19 10 00 fe 00 04 a3 e2"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 88 90 b9",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 09 00 01 d0 dd",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 6b 00 01 02 00 06 84 89",
          "answer": "19 10 00 6b 00 01 73 cd"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 03 e8 00 00 03 e8 00 00 43 1c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 03 e8 00 00 03 e8 00 00 43 1c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 03 e8 00 00 03 e8 00 00 43 1c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 03 e8 00 00 03 e8 00 00 43 1c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 03 e8 00 00 03 e8 00 00 43 1c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 03 e8 00 00 03 e8 00 00 43 1c"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 5f 43 3a 90 93 3e"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 ef e1 40 76 b6 f6"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 03 db 55",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 fe 00 04 08 07 d0 00 00 07 d0 00 00 94 00",
          "answer": "19 10 00 fe 00 04 a3 e2"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 67 d1 35",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 09 00 01 d0 dd",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 6b 00 01 02 00 06 84 89",
          "answer": "19 10 00 6b 00 01 73 cd"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 07 d0 00 00 07 d0 00 00 7b d1"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 07 d0 00 00 07 d0 00 00 7b d1"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 07 d0 00 00 07 d0 00 00 7b d1"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 07 d0 00 00 07 d0 00 00 7b d1"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 07 d0 00 00 07 d0 00 00 7b d1"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 88 98 20"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 07 d0 00 00 07 d0 00 00 7b d1"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 fc 00 02 04 00 05 00 00 92 1f",
          "answer": "19 10 00 fc 00 02 82 20"
        },
        {
          "request": "19 10 00 fe 00 04 08 20 8d 00 00 20 8e 00 00 30 5d",
          "answer": "19 10 00 fe 00 04 a3 e2"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 89 51 79",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 09 00 02 90 dc",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 10 00 6b 00 01 02 00 06 84 89",
          "answer": "19 10 00 6b 00 01 73 cd"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 20 8d 00 00 20 8e 00 00 df 8c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 20 8d 00 00 20 8e 00 00 df 8c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 20 8d 00 00 20 8e 00 00 df 8c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 20 8d 00 00 20 8e 00 00 df 8c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 20 8d 00 00 20 8e 00 00 df 8c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 20 8d 00 00 20 8e 00 00 df 8c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 89 59 e0"
        },
        {
          "request": "19 03 00 ca 00 01 a7 ec",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 fe 00 04 26 21",
          "answer": "19 03 08 20 8d 00 00 20 8e 00 00 df 8c"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 24 9b 4f",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 6b 00 01 02 00 06 84 89",
          "answer": "19 10 00 6b 00 01 73 cd"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 24 98 5d"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 a4 00 02 86 30",
          "answer": "19 03 04 00 5c 3e 11 72 4c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 24 98 5d"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 a4 00 02 86 30",
          "answer": "19 03 04 00 5c 3e 11 72 4c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 24 98 5d"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 a4 00 02 86 30",
          "answer": "19 03 04 00 5c 3e 11 72 4c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 24 98 5d"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 a4 00 02 86 30",
          "answer": "19 03 04 00 5c 3e 11 72 4c"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 24 98 5d"
        },
        {
          "request": "19 03 00 66 00 01 67 cd",
          "answer": "19 03 02 00 00 98 46"
        },
        {
          "request": "19 03 00 a4 00 02 86 30",
          "answer": "19 03 04 00 5c 3e 11 72 4c"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 64 9a bf",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 64 00 01 c6 0d",
          "answer": "19 03 02 00 64 99 ad"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 25 5a 8f",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 6a 00 01 a7 ce",
          "answer": "19 03 02 51 10 a4 1a"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 5b ca 40 69 a0 c6"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 ea 77 40 68 d6 1e"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 ed d4 40 68 27 48"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 f0 13 40 68 90 d9"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 f3 71 40 68 31 43"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 f2 51 40 68 31 75"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 ee f4 40 68 26 c6"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 ec b6 40 68 87 6a"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 e8 38 40 68 e6 71"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 eb 95 40 68 77 d4"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 f1 31 40 68 31 2f"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3b 40 40 69 9f 2c"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 e9 57 40 68 d7 90"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 e7 1a 40 68 45 6f"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 d0 a8 40 68 eb 3c"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 d8 83 40 68 99 54"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c da e8 3c 05 af 71 3c 26 af 71 3c 26 15 fe"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c da e8 3c 05 af 71 3c 26 94 df 3c 22 78 f8"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c da e8 3c 05 4c e2 3c c8 4c e2 3c c8 57 58"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c da e8 3c 05 93 ec 3e 4c 93 ec 3e 4c 5f 6c"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c da e8 3c 05 59 df 3f a6 59 df 3f a6 87 8e"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c da e8 3c 05 59 df 3f a6 0a c4 3f 61 a7 5f"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c da e8 3c 05 59 df 3f a6 c2 c9 3c 78 c9 c6"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 75 2e 3b 0d 59 df 3f a6 75 2e 3b 0d 3e d6"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 75 2e 3b 0d 59 df 3f a6 33 d9 3d 86 d9 ab"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 75 2c 3b 0d 59 df 3f a6 75 2c 3b 0d 94 ae"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 75 2c 3b 0d 75 2c 3b 0d 75 2c 3b 0d 71 b0"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 15 ce 3a fa 75 2c 3b 0d 15 ce 3a fa 20 9a"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 15 ce 3a fa 75 2c 3b 0d 75 2c 3b 0d de ba"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 35 a0 bc 88 13 a2 3e 74 13 a2 3e 74 c7 3d"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 35 a0 bc 88 59 df 3f a6 59 df 3f a6 50 7b"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 35 a0 bc 88 59 df 3f a6 ec 4d 3d 8e d6 e4"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 35 a0 bc 88 59 df 3f a6 75 2c 3b 0d eb a7"
        },
        {
          "request": "19 10 00 dc 00 02 04 00 00 42 c8 b1 30",
          "answer": "19 10 00 dc 00 02 83 ea"
        },
        {
          "request": "19 10 00 dc 00 02 04 00 00 43 48 b1 00",
          "answer": "19 10 00 dc 00 02 83 ea"
        },
        {
          "request": "19 10 00 dc 00 02 04 00 00 43 96 31 58",
          "answer": "19 10 00 dc 00 02 83 ea"
        },
        {
          "request": "19 10 00 dc 00 02 04 00 00 00 00 80 06",
          "answer": "19 10 00 dc 00 02 83 ea"
        },
        {
          "request": "19 10 00 dc 00 02 04 00 00 42 48 b0 90",
          "answer": "19 10 00 dc 00 02 83 ea"
        },
        {
          "request": "19 10 00 cf 00 02 04 00 01 00 6a 10 f0",
          "answer": "19 10 00 cf 00 02 72 2f"
        },
        {
          "request": "19 03 00 dc 00 02 06 29",
          "answer": "19 03 04 00 00 42 c8 53 04"
        },
        {
          "request": "19 03 00 dc 00 02 06 29",
          "answer": "19 03 04 00 00 43 48 53 34"
        },
        {
          "request": "19 03 00 dc 00 02 06 29",
          "answer": "19 03 04 00 00 43 96 d3 6c"
        },
        {
          "request": "19 03 00 dc 00 02 06 29",
          "answer": "19 03 04 00 00 00 00 62 32"
        },
        {
          "request": "19 03 00 dc 00 02 06 29",
          "answer": "19 03 04 00 00 42 48 52 a4"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 56 2e 40 69 e2 5d"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 d2 e7 40 68 db 53"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 d4 05 40 68 7b ed"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 df 3e 40 68 08 04"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 d7 64 40 68 2a 77"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 48 b7 40 69 34 5a"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 04 9a 97",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 02 1a 95",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 06 1b 56",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 0e 1a 90",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 10 9a 98",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 17 db 5a",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 10 00 6b 00 02 04 00 01 00 23 da 8d",
          "answer": "19 10 00 6b 00 02 33 cc"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 44 24 c0 eb 3c 25 c0 eb 44 24 c0 eb 7c 92"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 34 25 c0 eb 34 25 c0 eb 34 25 c0 eb 73 b7"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 44 24 c0 eb 44 24 c0 eb 44 24 c0 eb 6a d0"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c c0 00 39 1e c0 00 39 1e c0 00 39 1e d6 28"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c c0 00 39 1e c0 00 39 1e c8 00 3a 19 95 7a"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 19 b6 3c 37 19 b6 3c 37 19 b6 3c 37 fc 1b"
        },
        {
          "request": "19 03 00 84 00 06 86 39",
          "answer": "19 03 0c 19 b6 3c 37 4e d8 3c 3f 19 b6 3c 37 d6 c6"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 b9 32 c3 c5 76 02"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 84 31 c3 c6 cb af"
        },
        {
          "request": "19 03 00 78 00 02 47 ca",
          "answer": "19 03 04 c8 29 c3 c6 5d 38"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 6f 5c 44 5b 49 52 43 c7 9c bc"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 7a 19 44 5b 4f 8c 43 c7 29 f9"
        },
        {
          "request": "19 03 00 80 00 04 46 39",
          "answer": "19 03 08 50 66 44 2e 36 7c 43 47 b0 5d"
        },
        {
          "request": "19 03 00 72 00 04 e7 ca",
          "answer": "19 03 08 3f 6d 40 b0 1d c5 c0 eb 5d e1"
        },
        {
          "request": "19 03 00 a4 00 02 86 30",
          "answer": "19 03 04 a2 4d 3e 44 c1 ce"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 ea a2 40 67 87 e2"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 b3 7b 40 68 04 81"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 6b ac 40 68 8e 19"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 fa 2b 40 68 12 cc"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 1a b5 40 69 85 22"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 3e 9e 40 69 ff da"
        },
        {
          "request": "19 03 00 ae 00 02 a6 32",
          "answer": "19 03 04 2a 6c 40 69 5b d9"
        },
        {
          "request": "19 03 00 6a 00 01 a7 ce",
          "answer": "19 03 02 50 10 a5 8a"
        },
        {
          "request": "19 03 00 0a 00 02 e7 d1",
          "answer": "19 03 04 53 a6 3a e0 80 7d"
        }
      ];
      function uniqBy(a, key) {
        var seen = {};
        return a.filter(function(item) {
          var k = key(item);
          return Object.prototype.hasOwnProperty.call(seen, k) ? false : seen[k] = true;
        });
      }
      function sameMessage(trace) {
        return trace["request"] + " -> " + trace["answer"];
      }
      function GetJsonTraces() {
        testTraces = uniqBy(testTraces, sameMessage);
        return JSON.stringify(testTraces);
      }
      module.exports = { testTraces, GetJsonTraces };
    }
  });

  // bluetooth.js
  var require_bluetooth = __commonJS({
    "bluetooth.js"(exports, module) {
      "use strict";
      var APIState = require_APIState();
      var log = require_loglevel();
      var constants = require_constants();
      var utils = require_utils();
      var senecaModule = require_SenecaMSC();
      var senecaMB = require_senecaModbus();
      var modbus = require_modbusRtu();
      var testData = require_modbusTestData();
      var btState = APIState.btState;
      var State = constants.State;
      var CommandType = constants.CommandType;
      var ResultCode = constants.ResultCode;
      var simulation = false;
      var simulatedFlags = 1;
      var logging = false;
      var RESPONSE_TIMEOUT_MS = 5e3;
      var MAX_COMMAND_ATTEMPTS = 3;
      var MAX_REFRESH_ATTEMPTS = 3;
      var NOTIFICATIONS_TIMEOUT_MS = 3e3;
      var failedCommand = null;
      var failedAttempts = 0;
      var endPause = null;
      var BlueToothMSC = {
        ServiceUuid: "0003cdd0-0000-1000-8000-00805f9b0131",
        // bluetooth modbus RTU service for Seneca MSC
        ModbusAnswerUuid: "0003cdd1-0000-1000-8000-00805f9b0131",
        // modbus RTU answers
        ModbusRequestUuid: "0003cdd2-0000-1000-8000-00805f9b0131"
        // modbus RTU requests
      };
      var ANSWER_PARTIAL = 0;
      var ANSWER_COMPLETE = 1;
      var ANSWER_FOREIGN = 2;
      function checkAnswer(command, response) {
        const req = new Uint8Array(command);
        const ans = new Uint8Array(response);
        if (ans.length < 3)
          return ANSWER_PARTIAL;
        const fc = ans[1];
        if (ans[0] != req[0] || fc != 3 && fc != 16) {
          return ANSWER_COMPLETE;
        }
        if (fc != req[1])
          return ANSWER_FOREIGN;
        if (fc == 3) {
          const registers = (req[4] << 8) + req[5];
          if (ans[2] != registers * 2)
            return ANSWER_FOREIGN;
          return ans.length >= 5 + ans[2] ? ANSWER_COMPLETE : ANSWER_PARTIAL;
        }
        for (var i = 2; i < Math.min(ans.length, 6); i++) {
          if (ans[i] != req[i])
            return ANSWER_FOREIGN;
        }
        return ans.length >= 8 ? ANSWER_COMPLETE : ANSWER_PARTIAL;
      }
      async function SendAndResponse(command) {
        if (command == null)
          return null;
        log.debug(">> " + utils.buf2hex(command));
        btState.response = null;
        btState.stats["requests"]++;
        var startTime = (/* @__PURE__ */ new Date()).getTime();
        if (simulation) {
          btState.response = fakeResponse(command);
          await utils.sleep(5);
        } else {
          await btState.charWrite.writeValueWithoutResponse(command);
          while (btState.state == State.METER_INITIALIZING || btState.state == State.BUSY) {
            if (btState.response != null) {
              var status = checkAnswer(command, btState.response);
              if (status == ANSWER_COMPLETE) break;
              if (status == ANSWER_FOREIGN) {
                log.warn("Ignoring an answer to another request: " + utils.buf2hex(btState.response));
                btState.response = null;
              }
            }
            if ((/* @__PURE__ */ new Date()).getTime() - startTime > RESPONSE_TIMEOUT_MS) {
              throw new modbus.ModbusError("No answer from meter after " + RESPONSE_TIMEOUT_MS + " ms", 0);
            }
            await new Promise((resolve) => setTimeout(resolve, 35));
          }
        }
        var endTime = (/* @__PURE__ */ new Date()).getTime();
        var answer = btState.response?.slice();
        btState.response = null;
        if (logging) {
          var packet = { "request": utils.buf2hex(command), "answer": utils.buf2hex(answer) };
          var packets = window.localStorage.getItem("ModbusRTUtrace");
          if (packets == null) {
            packets = [];
          } else {
            packets = JSON.parse(packets);
          }
          packets.push(packet);
          window.localStorage.setItem("ModbusRTUtrace", JSON.stringify(packets));
        }
        btState.stats["responseTime"] = Math.round((1 * btState.stats["responseTime"] * (btState.stats["responses"] % 500) + (endTime - startTime)) / (btState.stats["responses"] % 500 + 1));
        btState.stats["lastResponseTime"] = Math.round(endTime - startTime) + " ms";
        btState.stats["responses"]++;
        return answer;
      }
      var senecaMSC = new senecaModule.SenecaMSC(SendAndResponse);
      var CONNECTION_STEPS = {
        [State.NOT_CONNECTED]: State.DEVICE_PAIRED,
        [State.DEVICE_PAIRED]: State.METER_INIT,
        [State.METER_INIT]: State.IDLE
      };
      async function stateMachine() {
        var nextAction;
        var DELAY_MS = simulation ? 20 : 750;
        var TIMEOUT_MS = simulation ? 1e3 : 3e4;
        btState.started = true;
        log.debug("Current state:" + btState.state);
        if (btState.state == btState.prev_state) {
          btState.state_cpt++;
        } else {
          btState.state_cpt = 0;
        }
        if (btState.stopRequest) {
          btState.state = State.STOPPING;
        }
        log.debug("State:" + btState.state);
        switch (btState.state) {
          case State.NOT_CONNECTED:
            if (simulation) {
              nextAction = fakePairDevice;
            } else {
              nextAction = btPairDevice;
            }
            break;
          case State.CONNECTING:
            nextAction = void 0;
            break;
          case State.DEVICE_PAIRED:
            if (simulation) {
              nextAction = fakeSubscribe;
            } else {
              nextAction = btSubscribe;
            }
            break;
          case State.SUBSCRIBING:
            nextAction = void 0;
            if (btState.state_cpt > Math.floor(TIMEOUT_MS / DELAY_MS)) {
              log.warn("Timeout in SUBSCRIBING");
              btState.state = State.DEVICE_PAIRED;
              btState.state_cpt = 0;
            }
            break;
          case State.METER_INIT:
            nextAction = meterInit;
            break;
          case State.METER_INITIALIZING:
            nextAction = void 0;
            break;
          case State.IDLE:
            if (btState.command != null)
              nextAction = processCommand;
            else {
              nextAction = refresh;
            }
            break;
          case State.ERROR:
            nextAction = disconnect;
            break;
          case State.BUSY:
            nextAction = void 0;
            break;
          case State.STOPPING:
            nextAction = disconnect;
            break;
          case State.STOPPED:
            nextAction = void 0;
            break;
          default:
            break;
        }
        btState.prev_state = btState.state;
        var stateBefore = btState.state;
        if (nextAction != void 0) {
          var actionStart = Date.now();
          log.debug("	Executing:" + nextAction.name);
          try {
            await nextAction();
            log.debug("	" + nextAction.name + " took " + (Date.now() - actionStart) + " ms");
          } catch (e) {
            log.error("Exception in state machine", e);
          }
        }
        if (btState.state != State.STOPPED) {
          var nextIsCommand = btState.state == State.IDLE && btState.command != null && btState.command !== failedCommand;
          var delay = CONNECTION_STEPS[stateBefore] === btState.state || nextIsCommand ? 0 : DELAY_MS;
          pause(delay).then(() => stateMachine()).catch((err) => {
            log.error("State machine error:", err);
            btState.state = State.ERROR;
          });
        } else {
          log.debug("	Terminating State machine");
          btState.started = false;
        }
      }
      function pause(ms) {
        return new Promise((resolve) => {
          var timer = null;
          const done = () => {
            clearTimeout(timer);
            if (endPause === done) {
              endPause = null;
            }
            resolve();
          };
          endPause = done;
          timer = setTimeout(done, ms);
        });
      }
      function wakeForCommand() {
        if (endPause != null && btState.state == State.IDLE) {
          endPause();
        }
      }
      async function isInMeasurementMode(type) {
        if (!utils.isMeasurement(type) || btState.meter.mode != type) {
          return false;
        }
        return await senecaMSC.getCurrentMode() == type;
      }
      async function processCommand() {
        var command = btState.command;
        try {
          var result;
          if (command == null) {
            return;
          }
          btState.state = State.BUSY;
          btState.stats["commands"]++;
          log.info("		Executing command :" + command);
          var suspicious = utils.isValid(command.type) ? senecaMB.validateSetpoints(command.type, command.setpoint, command.setpoint2) : "Unknown command type";
          if (suspicious != null) {
            log.warn("		Suspicious command: " + suspicious + " (" + command + ")");
          }
          var keepMode = false;
          if (!utils.isLibrarySetting(command.type)) {
            keepMode = await isInMeasurementMode(command.type);
            if (!keepMode) {
              result = await senecaMSC.switchOff();
              if (result != ResultCode.SUCCESS) {
                throw new Error("Cannot switch meter off before command write!");
              }
            }
          }
          if (utils.isGeneration(command.type) || utils.isSetting(command.type) && command.type != CommandType.OFF) {
            result = await senecaMSC.writeSetpoints(command.type, command.setpoint, command.setpoint2);
            if (result != ResultCode.SUCCESS) {
              throw new Error("Failure to write setpoints!");
            }
            if (command.type == CommandType.SET_ERROR_BEEP) {
              btState.optionsChanged = true;
            }
          }
          if (!utils.isSetting(command.type) && utils.isValid(command.type) && command.type != CommandType.OFF) {
            result = keepMode ? await senecaMSC.keepMode(command.type) : await senecaMSC.changeMode(command.type);
            if (result != ResultCode.SUCCESS) {
              throw new Error("Failure to change meter mode!");
            }
          }
          log.debug("		Refreshing current state");
          var refreshed = false;
          for (var attempt = 0; attempt < MAX_REFRESH_ATTEMPTS && !refreshed; attempt++) {
            refreshed = await refresh();
          }
          if (!refreshed) {
            log.error("** cannot read the meter state after command: " + command);
            failCommand(command);
            return;
          }
          command.error = false;
          command.pending = false;
          if (btState.command === command) {
            btState.command = null;
          }
          failedCommand = null;
          btState.state = State.IDLE;
          log.debug("		Completed command executed");
        } catch (err) {
          log.error("** error while executing command: " + err);
          btState.state = State.METER_INIT;
          btState.stats["exceptions"]++;
          if (err instanceof modbus.ModbusError)
            btState.stats["modbus_errors"]++;
          if (failedCommand !== command) {
            failedCommand = command;
            failedAttempts = 0;
          }
          failedAttempts++;
          if (failedAttempts >= MAX_COMMAND_ATTEMPTS) {
            log.error("** command abandoned after " + failedAttempts + " attempts: " + command);
            failCommand(command);
          }
          return;
        }
      }
      function failCommand(command) {
        command.error = true;
        command.pending = false;
        if (btState.command === command) {
          btState.command = null;
        }
        failedCommand = null;
        failedAttempts = 0;
      }
      function getExpectedStateHex() {
        var stateHex = CommandType.OFF.toString(16);
        if (utils.isMeasurement(btState.command?.type) || utils.isGeneration(btState.command?.type)) {
          stateHex = btState.command.type.toString(16);
        }
        while (stateHex.length < 2)
          stateHex = "0" + stateHex;
        return stateHex;
      }
      function fakeResponse(command) {
        var commandHex = utils.buf2hex(command);
        var forgedAnswers = {
          "19 03 00 64 00 01 c6 0d": "19 03 02 00" + getExpectedStateHex() + " $$$$",
          // Current state
          "default 03": "19 03 06 0001 0001 0001 $$$$"
          // default answer for FC3
        };
        forgedAnswers[utils.buf2hex(senecaMB.makeMainFlagsRequest())] = "19 03 02 " + simulatedFlags.toString(16).padStart(4, "0") + " $$$$";
        const request = new DataView(command);
        if (request.byteLength >= 13 && request.getUint8(1) == 16 && request.getUint16(2, false) == senecaMB.MSCRegisters.CMD && request.getUint16(4, false) == 3 && request.getUint16(7, false) == 2) {
          const mask = request.getUint16(11, false) & 45087;
          simulatedFlags = request.getUint16(9, false) == 2 ? simulatedFlags & ~mask : simulatedFlags | mask;
        }
        var responseHex = forgedAnswers["default " + commandHex.split(" ")[1]];
        if (commandHex.split(" ")[1] == "10") {
          responseHex = commandHex.split(" ").slice(0, 6).join(" ") + " $$$$";
        }
        if (forgedAnswers[commandHex] != void 0) {
          responseHex = forgedAnswers[commandHex];
        } else {
          var found = [];
          for (const trace of testData.testTraces) {
            if (trace["request"] === commandHex) {
              found.push(trace["answer"]);
            }
          }
          if (found.length > 0) {
            responseHex = found[Math.floor(Math.random() * found.length)];
          } else {
            console.info(commandHex + " not found in test traces");
          }
        }
        if (responseHex.includes("$$$$")) {
          responseHex = responseHex.replace("$$$$", "");
          var crc = modbus.crc16(new Uint8Array(utils.hex2buf(responseHex))).toString(16);
          while (crc.length < 4)
            crc = "0" + crc;
          responseHex = responseHex + crc.substring(2, 4) + crc.substring(0, 2);
        }
        log.debug("<< " + responseHex);
        return utils.hex2buf(responseHex);
      }
      async function meterInit() {
        try {
          btState.state = State.METER_INITIALIZING;
          btState.meter.serial = await senecaMSC.getSerialNumber();
          log.info("		Serial number:" + btState.meter.serial);
          btState.meter.firmware = await senecaMSC.getFirmwareVersion();
          log.info("		Firmware version:" + btState.meter.firmware);
          btState.meter.mode = await senecaMSC.getCurrentMode();
          log.debug("		Current mode:" + btState.meter.mode);
          btState.meter.battery = await senecaMSC.getBatteryVoltage();
          log.debug("		Battery (V):" + btState.meter.battery);
          btState.meter.errorBeep = await senecaMSC.getErrorBeep();
          log.debug("		Error beep:" + btState.meter.errorBeep);
          btState.state = State.IDLE;
        } catch (err) {
          log.warn("Error while initializing meter :" + err);
          btState.stats["exceptions"]++;
          btState.state = State.DEVICE_PAIRED;
          if (err instanceof modbus.ModbusError)
            btState.stats["modbus_errors"]++;
        }
      }
      async function disconnect() {
        btState.command = null;
        try {
          if (btState.btDevice != null) {
            if (btState.btDevice?.gatt?.connected) {
              log.warn("* Calling disconnect on btdevice");
              btState.btDevice.removeEventListener("gattserverdisconnected", onDisconnected);
              btState.btDevice.gatt.disconnect();
            }
          }
          btState.btService = null;
        } catch {
        }
        btState.state = State.STOPPED;
      }
      async function onDisconnected() {
        log.warn("* GATT Server disconnected event, will try to reconnect *");
        btState.btService = null;
        btState.stats["GATT disconnects"]++;
        btState.state = State.DEVICE_PAIRED;
      }
      function arrayBufferConcat() {
        var length = 0;
        var buffer = null;
        for (var i in arguments) {
          buffer = arguments[i];
          length += buffer.byteLength;
        }
        var joined = new Uint8Array(length);
        var offset = 0;
        for (i in arguments) {
          buffer = arguments[i];
          joined.set(new Uint8Array(buffer), offset);
          offset += buffer.byteLength;
        }
        return joined.buffer;
      }
      function handleNotifications(event) {
        let value = event.target.value;
        if (value != null) {
          log.debug("<< " + utils.buf2hex(value.buffer));
          if (btState.response != null) {
            const MAX_RESPONSE_SIZE = 1024;
            const newSize = btState.response.byteLength + value.buffer.byteLength;
            if (newSize > MAX_RESPONSE_SIZE) {
              log.warn("Response buffer too large, resetting");
              btState.response = value.buffer.slice();
            } else {
              btState.response = arrayBufferConcat(btState.response, value.buffer);
            }
          } else {
            btState.response = value.buffer.slice();
          }
        }
      }
      async function btPairDevice() {
        btState.state = State.CONNECTING;
        var forceSelection = btState.options["forceDeviceSelection"];
        log.debug("btPairDevice(" + forceSelection + ")");
        try {
          if (typeof navigator.bluetooth?.getAvailability == "function") {
            const availability = await navigator.bluetooth.getAvailability();
            if (!availability) {
              log.error("Bluetooth not available in browser.");
              throw new Error("Browser does not provide bluetooth");
            }
          }
          var device = null;
          if (typeof navigator.bluetooth?.getDevices == "function" && !forceSelection) {
            const availableDevices = await navigator.bluetooth.getDevices();
            availableDevices.forEach(function(dev) {
              log.debug("Found authorized device :" + dev.name);
              if (dev.name.startsWith("MSC"))
                device = dev;
            });
            log.debug("navigator.bluetooth.getDevices()=" + device);
          }
          if (device == null) {
            device = await navigator.bluetooth.requestDevice({
              acceptAllDevices: false,
              filters: [{ namePrefix: "MSC" }],
              optionalServices: [BlueToothMSC.ServiceUuid]
            });
          }
          btState.btDevice = device;
          btState.state = State.DEVICE_PAIRED;
          log.info("Bluetooth device " + device.name + " connected.");
        } catch (err) {
          log.warn("** error while connecting: " + err.message);
          btState.btService = null;
          if (btState.charRead != null) {
            try {
              btState.charRead.stopNotifications();
            } catch (error) {
            }
          }
          btState.charRead = null;
          btState.charWrite = null;
          btState.state = State.ERROR;
          btState.stats["exceptions"]++;
        }
      }
      async function fakePairDevice() {
        btState.state = State.CONNECTING;
        var forceSelection = btState.options["forceDeviceSelection"];
        log.debug("fakePairDevice(" + forceSelection + ")");
        try {
          var device = { name: "FakeBTDevice", gatt: { connected: true } };
          btState.btDevice = device;
          btState.state = State.DEVICE_PAIRED;
          log.info("Bluetooth device " + device.name + " connected.");
          await utils.sleep(50);
        } catch (err) {
          log.warn("** error while connecting: " + err.message);
          btState.btService = null;
          btState.charRead = null;
          btState.charWrite = null;
          btState.state = State.ERROR;
          btState.stats["exceptions"]++;
        }
      }
      async function btSubscribe() {
        try {
          btState.state = State.SUBSCRIBING;
          btState.stats["subcribes"]++;
          let device = btState.btDevice;
          let server = null;
          if (!device?.gatt?.connected) {
            log.debug(`Connecting to GATT Server on ${device.name}...`);
            device.addEventListener("gattserverdisconnected", onDisconnected);
            try {
              if (btState.btService?.connected) {
                btState.btService.disconnect();
                btState.btService = null;
                await utils.sleep(100);
              }
            } catch (err) {
            }
            server = await device.gatt.connect();
            log.debug("> Found GATT server");
          } else {
            log.debug("GATT already connected");
            server = device.gatt;
          }
          btState.btService = await server.getPrimaryService(BlueToothMSC.ServiceUuid);
          if (btState.btService == null)
            throw new Error("GATT Service request failed");
          log.debug("> Found Serial service");
          btState.charWrite = await btState.btService.getCharacteristic(BlueToothMSC.ModbusRequestUuid);
          log.debug("> Found write characteristic");
          btState.charRead = await btState.btService.getCharacteristic(BlueToothMSC.ModbusAnswerUuid);
          log.debug("> Found read characteristic");
          btState.response = null;
          btState.charRead.addEventListener("characteristicvaluechanged", handleNotifications);
          await Promise.race([btState.charRead.startNotifications(), utils.sleep(NOTIFICATIONS_TIMEOUT_MS)]);
          log.info("> Bluetooth interfaces ready.");
          btState.stats["last_connect"] = (/* @__PURE__ */ new Date()).toISOString();
          btState.state = State.METER_INIT;
        } catch (err) {
          log.warn("** error while subscribing: " + err.message);
          if (btState.charRead != null) {
            try {
              if (btState.btDevice?.gatt?.connected) {
                btState.charRead.stopNotifications();
              }
              btState.btDevice?.gatt.disconnect();
            } catch (error) {
            }
          }
          btState.charRead = null;
          btState.charWrite = null;
          btState.state = State.DEVICE_PAIRED;
          btState.stats["exceptions"]++;
        }
      }
      async function fakeSubscribe() {
        try {
          btState.state = State.SUBSCRIBING;
          btState.stats["subcribes"]++;
          let device = btState.btDevice;
          if (!device?.gatt?.connected) {
            log.debug(`Connecting to GATT Server on ${device.name}...`);
            device["gatt"]["connected"] = true;
            log.debug("> Found GATT server");
          } else {
            log.debug("GATT already connected");
          }
          btState.btService = {};
          log.debug("> Found Serial service");
          btState.charWrite = {};
          log.debug("> Found write characteristic");
          btState.charRead = {};
          log.debug("> Found read characteristic");
          btState.response = null;
          log.info("> Bluetooth interfaces ready.");
          btState.stats["last_connect"] = (/* @__PURE__ */ new Date()).toISOString();
          await utils.sleep(10);
          btState.state = State.METER_INIT;
        } catch (err) {
          log.warn("** error while subscribing: " + err.message);
          btState.charRead = null;
          btState.charWrite = null;
          btState.state = State.DEVICE_PAIRED;
          btState.stats["exceptions"]++;
        }
      }
      async function refresh() {
        btState.state = State.BUSY;
        try {
          var mode = await senecaMSC.getCurrentMode();
          if (mode != CommandType.NONE_UNKNOWN) {
            btState.meter.mode = mode;
            if (btState.meter.isGeneration()) {
              var setpoints = await senecaMSC.getSetpoints(btState.meter.mode);
              btState.lastSetpoint = setpoints;
            }
            if (btState.meter.isMeasurement()) {
              var meas = await senecaMSC.getMeasures(btState.meter.mode);
              btState.lastMeasure = meas;
            }
          }
          if (!btState.batteryRefreshCounter) {
            btState.batteryRefreshCounter = 0;
          }
          btState.batteryRefreshCounter++;
          if (btState.batteryRefreshCounter >= 10) {
            btState.meter.battery = await senecaMSC.getBatteryVoltage();
            log.debug("		Battery refreshed: " + btState.meter.battery + "V");
            btState.batteryRefreshCounter = 0;
            btState.optionsChanged = true;
          }
          if (btState.optionsChanged) {
            btState.meter.errorBeep = await senecaMSC.getErrorBeep();
            log.debug("		Error beep refreshed: " + btState.meter.errorBeep);
            btState.optionsChanged = false;
          }
          log.debug("		Finished refreshing current state");
          btState.state = State.IDLE;
          return true;
        } catch (err) {
          log.warn("Error while refreshing measure" + err);
          btState.state = State.DEVICE_PAIRED;
          btState.stats["exceptions"]++;
          if (err instanceof modbus.ModbusError)
            btState.stats["modbus_errors"]++;
          return false;
        }
      }
      function SetSimulation(value) {
        simulation = value;
      }
      module.exports = { stateMachine, wakeForCommand, SendAndResponse, SetSimulation, handleNotifications, fakeResponse, RESPONSE_TIMEOUT_MS };
    }
  });

  // meterPublicAPI.js
  var require_meterPublicAPI = __commonJS({
    "meterPublicAPI.js"(exports, module) {
      var CommandResult = require_CommandResult();
      var APIState = require_APIState();
      var constants = require_constants();
      var bluetooth = require_bluetooth();
      var utils = require_utils();
      var log = require_loglevel();
      var meterApi = require_meterApi();
      var btState = APIState.btState;
      var State = constants.State;
      async function GetState() {
        let ready = false;
        let initializing = false;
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
          "ready": ready,
          "initializing": initializing
        };
      }
      async function GetStateJSON() {
        return JSON.stringify(await GetState());
      }
      async function ExecuteJSON(jsonCommand) {
        let command = JSON.parse(jsonCommand);
        let command2 = meterApi.Command.CreateTwoSP(command.type, command.setpoint, command.setpoint2);
        return JSON.stringify(await Execute(command2));
      }
      async function SimpleExecuteJSON(jsonCommand) {
        let command = JSON.parse(jsonCommand);
        let command2 = meterApi.Command.CreateTwoSP(command.type, command.setpoint, command.setpoint2);
        return JSON.stringify(await SimpleExecute(command2));
      }
      async function SimpleExecute(command) {
        const SIMPLE_EXECUTE_TIMEOUT_S = 5;
        var cr = new CommandResult();
        log.info("SimpleExecute called...");
        if (command == null) {
          cr.success = false;
          cr.message = "Invalid command";
          return cr;
        }
        command.pending = true;
        if (!btState.started) {
          cr.success = false;
          cr.message = "Device is not paired";
          log.warn(cr.message);
          return cr;
        }
        if (btState.command != null && btState.command.pending) {
          cr.success = false;
          cr.message = "Another command is pending";
          log.warn(cr.message);
          return cr;
        }
        btState.command = command;
        bluetooth.wakeForCommand();
        await utils.waitForTimeout(() => !command.pending || btState.state == State.STOPPED, SIMPLE_EXECUTE_TIMEOUT_S);
        if (command.error || command.pending) {
          cr.success = false;
          cr.message = "Error while executing the command.";
          log.warn(cr.message);
          if (btState.command === command) {
            btState.command = null;
          }
          return cr;
        }
        if (utils.isGeneration(command.type)) {
          cr.value = btState.lastSetpoint["Value"];
          cr.unit = btState.lastSetpoint["Unit"];
        } else if (utils.isMeasurement(command.type)) {
          cr.value = btState.lastMeasure["Value"];
          cr.unit = btState.lastMeasure["Unit"];
          cr.secondary_value = btState.lastMeasure["SecondaryValue"];
          cr.secondary_unit = btState.lastMeasure["SecondaryUnit"];
        } else {
          cr.value = 0;
        }
        cr.success = true;
        cr.message = "Command executed successfully";
        return cr;
      }
      async function Execute(command) {
        log.info("Execute called...");
        if (command == null)
          return null;
        command.pending = true;
        var cpt = 0;
        while (btState.command != null && btState.command.pending && cpt < 300) {
          log.debug("Waiting for current command to complete...");
          await utils.sleep(100);
          cpt++;
        }
        log.info("Setting new command :" + command);
        btState.command = command;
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
        } else {
          bluetooth.wakeForCommand();
        }
        await utils.waitFor(() => !command.pending || btState.state == State.STOPPED);
        return command;
      }
      async function Pair(forceSelection = false) {
        log.info("Pair(" + forceSelection + ") called...");
        btState.options["forceDeviceSelection"] = forceSelection;
        if (!btState.started) {
          btState.state = State.NOT_CONNECTED;
          bluetooth.stateMachine().catch((err) => {
            log.error("State machine failed during pairing:", err);
            btState.state = State.ERROR;
          });
        } else if (btState.state == State.ERROR) {
          btState.state = State.NOT_CONNECTED;
        }
        await utils.waitFor(() => btState.state == State.IDLE || btState.state == State.STOPPED);
        log.info("Pairing completed, state :", btState.state);
        return btState.state != State.STOPPED;
      }
      async function Stop() {
        log.info("Stop request received");
        btState.stopRequest = true;
        await utils.sleep(100);
        while (btState.started || btState.state != State.STOPPED && btState.state != State.NOT_CONNECTED) {
          btState.stopRequest = true;
          await utils.sleep(100);
        }
        btState.command = null;
        btState.stopRequest = false;
        log.warn("Stopped on request.");
        return true;
      }
      module.exports = { Stop, Pair, Execute, ExecuteJSON, SimpleExecute, SimpleExecuteJSON, GetState, GetStateJSON, log };
    }
  });

  // meterApi.js
  var require_meterApi = __commonJS({
    "meterApi.js"(exports) {
      var log = require_loglevel();
      var constants = require_constants();
      var utils = require_utils();
      var Command = require_Command();
      var PublicAPI = require_meterPublicAPI();
      var TestData = require_modbusTestData();
      log.setLevel(log.levels.ERROR, true);
      exports.Stop = PublicAPI.Stop;
      exports.Pair = PublicAPI.Pair;
      exports.Execute = PublicAPI.Execute;
      exports.SimpleExecute = PublicAPI.SimpleExecute;
      exports.GetState = PublicAPI.GetState;
      exports.State = constants.State;
      exports.CommandType = constants.CommandType;
      exports.Command = Command;
      exports.Parse = utils.Parse;
      exports.log = log;
      exports.GetStateJSON = PublicAPI.GetStateJSON;
      exports.ExecuteJSON = PublicAPI.ExecuteJSON;
      exports.SimpleExecuteJSON = PublicAPI.SimpleExecuteJSON;
      exports.GetJsonTraces = TestData.GetJsonTraces;
    }
  });
  return require_meterApi();
})();
if (typeof module === "object" && module.exports) module.exports = MSC; else if (typeof define === "function" && define.amd) define([], function () { return MSC; });
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vbm9kZV9tb2R1bGVzL2xvZ2xldmVsL2xpYi9sb2dsZXZlbC5qcyIsICIuLi9jb25zdGFudHMuanMiLCAiLi4vdXRpbHMuanMiLCAiLi4vY2xhc3Nlcy9Db21tYW5kLmpzIiwgIi4uL2NsYXNzZXMvQ29tbWFuZFJlc3VsdC5qcyIsICIuLi9jbGFzc2VzL01ldGVyU3RhdGUuanMiLCAiLi4vY2xhc3Nlcy9BUElTdGF0ZS5qcyIsICIuLi9tb2RidXNSdHUuanMiLCAiLi4vc2VuZWNhTW9kYnVzLmpzIiwgIi4uL2NsYXNzZXMvU2VuZWNhTVNDLmpzIiwgIi4uL21vZGJ1c1Rlc3REYXRhLmpzIiwgIi4uL2JsdWV0b290aC5qcyIsICIuLi9tZXRlclB1YmxpY0FQSS5qcyIsICIuLi9tZXRlckFwaS5qcyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLypcbiogbG9nbGV2ZWwgLSBodHRwczovL2dpdGh1Yi5jb20vcGltdGVycnkvbG9nbGV2ZWxcbipcbiogQ29weXJpZ2h0IChjKSAyMDEzIFRpbSBQZXJyeVxuKiBMaWNlbnNlZCB1bmRlciB0aGUgTUlUIGxpY2Vuc2UuXG4qL1xuKGZ1bmN0aW9uIChyb290LCBkZWZpbml0aW9uKSB7XG4gICAgXCJ1c2Ugc3RyaWN0XCI7XG4gICAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgICAgICBkZWZpbmUoZGVmaW5pdGlvbik7XG4gICAgfSBlbHNlIGlmICh0eXBlb2YgbW9kdWxlID09PSAnb2JqZWN0JyAmJiBtb2R1bGUuZXhwb3J0cykge1xuICAgICAgICBtb2R1bGUuZXhwb3J0cyA9IGRlZmluaXRpb24oKTtcbiAgICB9IGVsc2Uge1xuICAgICAgICByb290LmxvZyA9IGRlZmluaXRpb24oKTtcbiAgICB9XG59KHRoaXMsIGZ1bmN0aW9uICgpIHtcbiAgICBcInVzZSBzdHJpY3RcIjtcblxuICAgIC8vIFNsaWdodGx5IGR1YmlvdXMgdHJpY2tzIHRvIGN1dCBkb3duIG1pbmltaXplZCBmaWxlIHNpemVcbiAgICB2YXIgbm9vcCA9IGZ1bmN0aW9uKCkge307XG4gICAgdmFyIHVuZGVmaW5lZFR5cGUgPSBcInVuZGVmaW5lZFwiO1xuICAgIHZhciBpc0lFID0gKHR5cGVvZiB3aW5kb3cgIT09IHVuZGVmaW5lZFR5cGUpICYmICh0eXBlb2Ygd2luZG93Lm5hdmlnYXRvciAhPT0gdW5kZWZpbmVkVHlwZSkgJiYgKFxuICAgICAgICAvVHJpZGVudFxcL3xNU0lFIC8udGVzdCh3aW5kb3cubmF2aWdhdG9yLnVzZXJBZ2VudClcbiAgICApO1xuXG4gICAgdmFyIGxvZ01ldGhvZHMgPSBbXG4gICAgICAgIFwidHJhY2VcIixcbiAgICAgICAgXCJkZWJ1Z1wiLFxuICAgICAgICBcImluZm9cIixcbiAgICAgICAgXCJ3YXJuXCIsXG4gICAgICAgIFwiZXJyb3JcIlxuICAgIF07XG5cbiAgICB2YXIgX2xvZ2dlcnNCeU5hbWUgPSB7fTtcbiAgICB2YXIgZGVmYXVsdExvZ2dlciA9IG51bGw7XG5cbiAgICAvLyBDcm9zcy1icm93c2VyIGJpbmQgZXF1aXZhbGVudCB0aGF0IHdvcmtzIGF0IGxlYXN0IGJhY2sgdG8gSUU2XG4gICAgZnVuY3Rpb24gYmluZE1ldGhvZChvYmosIG1ldGhvZE5hbWUpIHtcbiAgICAgICAgdmFyIG1ldGhvZCA9IG9ialttZXRob2ROYW1lXTtcbiAgICAgICAgaWYgKHR5cGVvZiBtZXRob2QuYmluZCA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgICAgcmV0dXJuIG1ldGhvZC5iaW5kKG9iaik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIHJldHVybiBGdW5jdGlvbi5wcm90b3R5cGUuYmluZC5jYWxsKG1ldGhvZCwgb2JqKTtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgICAgICAvLyBNaXNzaW5nIGJpbmQgc2hpbSBvciBJRTggKyBNb2Rlcm5penIsIGZhbGxiYWNrIHRvIHdyYXBwaW5nXG4gICAgICAgICAgICAgICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gRnVuY3Rpb24ucHJvdG90eXBlLmFwcGx5LmFwcGx5KG1ldGhvZCwgW29iaiwgYXJndW1lbnRzXSk7XG4gICAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRyYWNlKCkgZG9lc24ndCBwcmludCB0aGUgbWVzc2FnZSBpbiBJRSwgc28gZm9yIHRoYXQgY2FzZSB3ZSBuZWVkIHRvIHdyYXAgaXRcbiAgICBmdW5jdGlvbiB0cmFjZUZvcklFKCkge1xuICAgICAgICBpZiAoY29uc29sZS5sb2cpIHtcbiAgICAgICAgICAgIGlmIChjb25zb2xlLmxvZy5hcHBseSkge1xuICAgICAgICAgICAgICAgIGNvbnNvbGUubG9nLmFwcGx5KGNvbnNvbGUsIGFyZ3VtZW50cyk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIC8vIEluIG9sZCBJRSwgbmF0aXZlIGNvbnNvbGUgbWV0aG9kcyB0aGVtc2VsdmVzIGRvbid0IGhhdmUgYXBwbHkoKS5cbiAgICAgICAgICAgICAgICBGdW5jdGlvbi5wcm90b3R5cGUuYXBwbHkuYXBwbHkoY29uc29sZS5sb2csIFtjb25zb2xlLCBhcmd1bWVudHNdKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoY29uc29sZS50cmFjZSkgY29uc29sZS50cmFjZSgpO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIHRoZSBiZXN0IGxvZ2dpbmcgbWV0aG9kIHBvc3NpYmxlIGZvciB0aGlzIGVudlxuICAgIC8vIFdoZXJldmVyIHBvc3NpYmxlIHdlIHdhbnQgdG8gYmluZCwgbm90IHdyYXAsIHRvIHByZXNlcnZlIHN0YWNrIHRyYWNlc1xuICAgIGZ1bmN0aW9uIHJlYWxNZXRob2QobWV0aG9kTmFtZSkge1xuICAgICAgICBpZiAobWV0aG9kTmFtZSA9PT0gJ2RlYnVnJykge1xuICAgICAgICAgICAgbWV0aG9kTmFtZSA9ICdsb2cnO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHR5cGVvZiBjb25zb2xlID09PSB1bmRlZmluZWRUeXBlKSB7XG4gICAgICAgICAgICByZXR1cm4gZmFsc2U7IC8vIE5vIG1ldGhvZCBwb3NzaWJsZSwgZm9yIG5vdyAtIGZpeGVkIGxhdGVyIGJ5IGVuYWJsZUxvZ2dpbmdXaGVuQ29uc29sZUFycml2ZXNcbiAgICAgICAgfSBlbHNlIGlmIChtZXRob2ROYW1lID09PSAndHJhY2UnICYmIGlzSUUpIHtcbiAgICAgICAgICAgIHJldHVybiB0cmFjZUZvcklFO1xuICAgICAgICB9IGVsc2UgaWYgKGNvbnNvbGVbbWV0aG9kTmFtZV0gIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgcmV0dXJuIGJpbmRNZXRob2QoY29uc29sZSwgbWV0aG9kTmFtZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY29uc29sZS5sb2cgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgcmV0dXJuIGJpbmRNZXRob2QoY29uc29sZSwgJ2xvZycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcmV0dXJuIG5vb3A7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUaGVzZSBwcml2YXRlIGZ1bmN0aW9ucyBhbHdheXMgbmVlZCBgdGhpc2AgdG8gYmUgc2V0IHByb3Blcmx5XG5cbiAgICBmdW5jdGlvbiByZXBsYWNlTG9nZ2luZ01ldGhvZHMoKSB7XG4gICAgICAgIC8qanNoaW50IHZhbGlkdGhpczp0cnVlICovXG4gICAgICAgIHZhciBsZXZlbCA9IHRoaXMuZ2V0TGV2ZWwoKTtcblxuICAgICAgICAvLyBSZXBsYWNlIHRoZSBhY3R1YWwgbWV0aG9kcy5cbiAgICAgICAgZm9yICh2YXIgaSA9IDA7IGkgPCBsb2dNZXRob2RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICB2YXIgbWV0aG9kTmFtZSA9IGxvZ01ldGhvZHNbaV07XG4gICAgICAgICAgICB0aGlzW21ldGhvZE5hbWVdID0gKGkgPCBsZXZlbCkgP1xuICAgICAgICAgICAgICAgIG5vb3AgOlxuICAgICAgICAgICAgICAgIHRoaXMubWV0aG9kRmFjdG9yeShtZXRob2ROYW1lLCBsZXZlbCwgdGhpcy5uYW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIERlZmluZSBsb2cubG9nIGFzIGFuIGFsaWFzIGZvciBsb2cuZGVidWdcbiAgICAgICAgdGhpcy5sb2cgPSB0aGlzLmRlYnVnO1xuXG4gICAgICAgIC8vIFJldHVybiBhbnkgaW1wb3J0YW50IHdhcm5pbmdzLlxuICAgICAgICBpZiAodHlwZW9mIGNvbnNvbGUgPT09IHVuZGVmaW5lZFR5cGUgJiYgbGV2ZWwgPCB0aGlzLmxldmVscy5TSUxFTlQpIHtcbiAgICAgICAgICAgIHJldHVybiBcIk5vIGNvbnNvbGUgYXZhaWxhYmxlIGZvciBsb2dnaW5nXCI7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBJbiBvbGQgSUUgdmVyc2lvbnMsIHRoZSBjb25zb2xlIGlzbid0IHByZXNlbnQgdW50aWwgeW91IGZpcnN0IG9wZW4gaXQuXG4gICAgLy8gV2UgYnVpbGQgcmVhbE1ldGhvZCgpIHJlcGxhY2VtZW50cyBoZXJlIHRoYXQgcmVnZW5lcmF0ZSBsb2dnaW5nIG1ldGhvZHNcbiAgICBmdW5jdGlvbiBlbmFibGVMb2dnaW5nV2hlbkNvbnNvbGVBcnJpdmVzKG1ldGhvZE5hbWUpIHtcbiAgICAgICAgcmV0dXJuIGZ1bmN0aW9uICgpIHtcbiAgICAgICAgICAgIGlmICh0eXBlb2YgY29uc29sZSAhPT0gdW5kZWZpbmVkVHlwZSkge1xuICAgICAgICAgICAgICAgIHJlcGxhY2VMb2dnaW5nTWV0aG9kcy5jYWxsKHRoaXMpO1xuICAgICAgICAgICAgICAgIHRoaXNbbWV0aG9kTmFtZV0uYXBwbHkodGhpcywgYXJndW1lbnRzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBCeSBkZWZhdWx0LCB3ZSB1c2UgY2xvc2VseSBib3VuZCByZWFsIG1ldGhvZHMgd2hlcmV2ZXIgcG9zc2libGUsIGFuZFxuICAgIC8vIG90aGVyd2lzZSB3ZSB3YWl0IGZvciBhIGNvbnNvbGUgdG8gYXBwZWFyLCBhbmQgdGhlbiB0cnkgYWdhaW4uXG4gICAgZnVuY3Rpb24gZGVmYXVsdE1ldGhvZEZhY3RvcnkobWV0aG9kTmFtZSwgX2xldmVsLCBfbG9nZ2VyTmFtZSkge1xuICAgICAgICAvKmpzaGludCB2YWxpZHRoaXM6dHJ1ZSAqL1xuICAgICAgICByZXR1cm4gcmVhbE1ldGhvZChtZXRob2ROYW1lKSB8fFxuICAgICAgICAgICAgICAgZW5hYmxlTG9nZ2luZ1doZW5Db25zb2xlQXJyaXZlcy5hcHBseSh0aGlzLCBhcmd1bWVudHMpO1xuICAgIH1cblxuICAgIGZ1bmN0aW9uIExvZ2dlcihuYW1lLCBmYWN0b3J5KSB7XG4gICAgICAvLyBQcml2YXRlIGluc3RhbmNlIHZhcmlhYmxlcy5cbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIC8qKlxuICAgICAgICogVGhlIGxldmVsIGluaGVyaXRlZCBmcm9tIGEgcGFyZW50IGxvZ2dlciAob3IgYSBnbG9iYWwgZGVmYXVsdCkuIFdlXG4gICAgICAgKiBjYWNoZSB0aGlzIGhlcmUgcmF0aGVyIHRoYW4gZGVsZWdhdGluZyB0byB0aGUgcGFyZW50IHNvIHRoYXQgaXQgc3RheXNcbiAgICAgICAqIGluIHN5bmMgd2l0aCB0aGUgYWN0dWFsIGxvZ2dpbmcgbWV0aG9kcyB0aGF0IHdlIGhhdmUgaW5zdGFsbGVkICh0aGVcbiAgICAgICAqIHBhcmVudCBjb3VsZCBjaGFuZ2UgbGV2ZWxzIGJ1dCB3ZSBtaWdodCBub3QgaGF2ZSByZWJ1aWx0IHRoZSBsb2dnZXJzXG4gICAgICAgKiBpbiB0aGlzIGNoaWxkIHlldCkuXG4gICAgICAgKiBAdHlwZSB7bnVtYmVyfVxuICAgICAgICovXG4gICAgICB2YXIgaW5oZXJpdGVkTGV2ZWw7XG4gICAgICAvKipcbiAgICAgICAqIFRoZSBkZWZhdWx0IGxldmVsIGZvciB0aGlzIGxvZ2dlciwgaWYgYW55LiBJZiBzZXQsIHRoaXMgb3ZlcnJpZGVzXG4gICAgICAgKiBgaW5oZXJpdGVkTGV2ZWxgLlxuICAgICAgICogQHR5cGUge251bWJlcnxudWxsfVxuICAgICAgICovXG4gICAgICB2YXIgZGVmYXVsdExldmVsO1xuICAgICAgLyoqXG4gICAgICAgKiBBIHVzZXItc3BlY2lmaWMgbGV2ZWwgZm9yIHRoaXMgbG9nZ2VyLiBJZiBzZXQsIHRoaXMgb3ZlcnJpZGVzXG4gICAgICAgKiBgZGVmYXVsdExldmVsYC5cbiAgICAgICAqIEB0eXBlIHtudW1iZXJ8bnVsbH1cbiAgICAgICAqL1xuICAgICAgdmFyIHVzZXJMZXZlbDtcblxuICAgICAgdmFyIHN0b3JhZ2VLZXkgPSBcImxvZ2xldmVsXCI7XG4gICAgICBpZiAodHlwZW9mIG5hbWUgPT09IFwic3RyaW5nXCIpIHtcbiAgICAgICAgc3RvcmFnZUtleSArPSBcIjpcIiArIG5hbWU7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBuYW1lID09PSBcInN5bWJvbFwiKSB7XG4gICAgICAgIHN0b3JhZ2VLZXkgPSB1bmRlZmluZWQ7XG4gICAgICB9XG5cbiAgICAgIGZ1bmN0aW9uIHBlcnNpc3RMZXZlbElmUG9zc2libGUobGV2ZWxOdW0pIHtcbiAgICAgICAgICB2YXIgbGV2ZWxOYW1lID0gKGxvZ01ldGhvZHNbbGV2ZWxOdW1dIHx8ICdzaWxlbnQnKS50b1VwcGVyQ2FzZSgpO1xuXG4gICAgICAgICAgaWYgKHR5cGVvZiB3aW5kb3cgPT09IHVuZGVmaW5lZFR5cGUgfHwgIXN0b3JhZ2VLZXkpIHJldHVybjtcblxuICAgICAgICAgIC8vIFVzZSBsb2NhbFN0b3JhZ2UgaWYgYXZhaWxhYmxlXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgd2luZG93LmxvY2FsU3RvcmFnZVtzdG9yYWdlS2V5XSA9IGxldmVsTmFtZTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH0gY2F0Y2ggKGlnbm9yZSkge31cblxuICAgICAgICAgIC8vIFVzZSBzZXNzaW9uIGNvb2tpZSBhcyBmYWxsYmFja1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIHdpbmRvdy5kb2N1bWVudC5jb29raWUgPVxuICAgICAgICAgICAgICAgIGVuY29kZVVSSUNvbXBvbmVudChzdG9yYWdlS2V5KSArIFwiPVwiICsgbGV2ZWxOYW1lICsgXCI7XCI7XG4gICAgICAgICAgfSBjYXRjaCAoaWdub3JlKSB7fVxuICAgICAgfVxuXG4gICAgICBmdW5jdGlvbiBnZXRQZXJzaXN0ZWRMZXZlbCgpIHtcbiAgICAgICAgICB2YXIgc3RvcmVkTGV2ZWw7XG5cbiAgICAgICAgICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gdW5kZWZpbmVkVHlwZSB8fCAhc3RvcmFnZUtleSkgcmV0dXJuO1xuXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgc3RvcmVkTGV2ZWwgPSB3aW5kb3cubG9jYWxTdG9yYWdlW3N0b3JhZ2VLZXldO1xuICAgICAgICAgIH0gY2F0Y2ggKGlnbm9yZSkge31cblxuICAgICAgICAgIC8vIEZhbGxiYWNrIHRvIGNvb2tpZXMgaWYgbG9jYWwgc3RvcmFnZSBnaXZlcyB1cyBub3RoaW5nXG4gICAgICAgICAgaWYgKHR5cGVvZiBzdG9yZWRMZXZlbCA9PT0gdW5kZWZpbmVkVHlwZSkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgICAgdmFyIGNvb2tpZSA9IHdpbmRvdy5kb2N1bWVudC5jb29raWU7XG4gICAgICAgICAgICAgICAgICB2YXIgY29va2llTmFtZSA9IGVuY29kZVVSSUNvbXBvbmVudChzdG9yYWdlS2V5KTtcbiAgICAgICAgICAgICAgICAgIHZhciBsb2NhdGlvbiA9IGNvb2tpZS5pbmRleE9mKGNvb2tpZU5hbWUgKyBcIj1cIik7XG4gICAgICAgICAgICAgICAgICBpZiAobG9jYXRpb24gIT09IC0xKSB7XG4gICAgICAgICAgICAgICAgICAgICAgc3RvcmVkTGV2ZWwgPSAvXihbXjtdKykvLmV4ZWMoXG4gICAgICAgICAgICAgICAgICAgICAgICAgIGNvb2tpZS5zbGljZShsb2NhdGlvbiArIGNvb2tpZU5hbWUubGVuZ3RoICsgMSlcbiAgICAgICAgICAgICAgICAgICAgICApWzFdO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9IGNhdGNoIChpZ25vcmUpIHt9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgdGhlIHN0b3JlZCBsZXZlbCBpcyBub3QgdmFsaWQsIHRyZWF0IGl0IGFzIGlmIG5vdGhpbmcgd2FzIHN0b3JlZC5cbiAgICAgICAgICBpZiAoc2VsZi5sZXZlbHNbc3RvcmVkTGV2ZWxdID09PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgICAgc3RvcmVkTGV2ZWwgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgcmV0dXJuIHN0b3JlZExldmVsO1xuICAgICAgfVxuXG4gICAgICBmdW5jdGlvbiBjbGVhclBlcnNpc3RlZExldmVsKCkge1xuICAgICAgICAgIGlmICh0eXBlb2Ygd2luZG93ID09PSB1bmRlZmluZWRUeXBlIHx8ICFzdG9yYWdlS2V5KSByZXR1cm47XG5cbiAgICAgICAgICAvLyBVc2UgbG9jYWxTdG9yYWdlIGlmIGF2YWlsYWJsZVxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2UucmVtb3ZlSXRlbShzdG9yYWdlS2V5KTtcbiAgICAgICAgICB9IGNhdGNoIChpZ25vcmUpIHt9XG5cbiAgICAgICAgICAvLyBVc2Ugc2Vzc2lvbiBjb29raWUgYXMgZmFsbGJhY2tcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICB3aW5kb3cuZG9jdW1lbnQuY29va2llID1cbiAgICAgICAgICAgICAgICBlbmNvZGVVUklDb21wb25lbnQoc3RvcmFnZUtleSkgKyBcIj07IGV4cGlyZXM9VGh1LCAwMSBKYW4gMTk3MCAwMDowMDowMCBVVENcIjtcbiAgICAgICAgICB9IGNhdGNoIChpZ25vcmUpIHt9XG4gICAgICB9XG5cbiAgICAgIGZ1bmN0aW9uIG5vcm1hbGl6ZUxldmVsKGlucHV0KSB7XG4gICAgICAgICAgdmFyIGxldmVsID0gaW5wdXQ7XG4gICAgICAgICAgaWYgKHR5cGVvZiBsZXZlbCA9PT0gXCJzdHJpbmdcIiAmJiBzZWxmLmxldmVsc1tsZXZlbC50b1VwcGVyQ2FzZSgpXSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgICAgICAgIGxldmVsID0gc2VsZi5sZXZlbHNbbGV2ZWwudG9VcHBlckNhc2UoKV07XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICh0eXBlb2YgbGV2ZWwgPT09IFwibnVtYmVyXCIgJiYgbGV2ZWwgPj0gMCAmJiBsZXZlbCA8PSBzZWxmLmxldmVscy5TSUxFTlQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIGxldmVsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHRocm93IG5ldyBUeXBlRXJyb3IoXCJsb2cuc2V0TGV2ZWwoKSBjYWxsZWQgd2l0aCBpbnZhbGlkIGxldmVsOiBcIiArIGlucHV0KTtcbiAgICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8qXG4gICAgICAgKlxuICAgICAgICogUHVibGljIGxvZ2dlciBBUEkgLSBzZWUgaHR0cHM6Ly9naXRodWIuY29tL3BpbXRlcnJ5L2xvZ2xldmVsIGZvciBkZXRhaWxzXG4gICAgICAgKlxuICAgICAgICovXG5cbiAgICAgIHNlbGYubmFtZSA9IG5hbWU7XG5cbiAgICAgIHNlbGYubGV2ZWxzID0geyBcIlRSQUNFXCI6IDAsIFwiREVCVUdcIjogMSwgXCJJTkZPXCI6IDIsIFwiV0FSTlwiOiAzLFxuICAgICAgICAgIFwiRVJST1JcIjogNCwgXCJTSUxFTlRcIjogNX07XG5cbiAgICAgIHNlbGYubWV0aG9kRmFjdG9yeSA9IGZhY3RvcnkgfHwgZGVmYXVsdE1ldGhvZEZhY3Rvcnk7XG5cbiAgICAgIHNlbGYuZ2V0TGV2ZWwgPSBmdW5jdGlvbiAoKSB7XG4gICAgICAgICAgaWYgKHVzZXJMZXZlbCAhPSBudWxsKSB7XG4gICAgICAgICAgICByZXR1cm4gdXNlckxldmVsO1xuICAgICAgICAgIH0gZWxzZSBpZiAoZGVmYXVsdExldmVsICE9IG51bGwpIHtcbiAgICAgICAgICAgIHJldHVybiBkZWZhdWx0TGV2ZWw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBpbmhlcml0ZWRMZXZlbDtcbiAgICAgICAgICB9XG4gICAgICB9O1xuXG4gICAgICBzZWxmLnNldExldmVsID0gZnVuY3Rpb24gKGxldmVsLCBwZXJzaXN0KSB7XG4gICAgICAgICAgdXNlckxldmVsID0gbm9ybWFsaXplTGV2ZWwobGV2ZWwpO1xuICAgICAgICAgIGlmIChwZXJzaXN0ICE9PSBmYWxzZSkgeyAgLy8gZGVmYXVsdHMgdG8gdHJ1ZVxuICAgICAgICAgICAgICBwZXJzaXN0TGV2ZWxJZlBvc3NpYmxlKHVzZXJMZXZlbCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gTk9URTogaW4gdjIsIHRoaXMgc2hvdWxkIGNhbGwgcmVidWlsZCgpLCB3aGljaCB1cGRhdGVzIGNoaWxkcmVuLlxuICAgICAgICAgIHJldHVybiByZXBsYWNlTG9nZ2luZ01ldGhvZHMuY2FsbChzZWxmKTtcbiAgICAgIH07XG5cbiAgICAgIHNlbGYuc2V0RGVmYXVsdExldmVsID0gZnVuY3Rpb24gKGxldmVsKSB7XG4gICAgICAgICAgZGVmYXVsdExldmVsID0gbm9ybWFsaXplTGV2ZWwobGV2ZWwpO1xuICAgICAgICAgIGlmICghZ2V0UGVyc2lzdGVkTGV2ZWwoKSkge1xuICAgICAgICAgICAgICBzZWxmLnNldExldmVsKGxldmVsLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgfTtcblxuICAgICAgc2VsZi5yZXNldExldmVsID0gZnVuY3Rpb24gKCkge1xuICAgICAgICAgIHVzZXJMZXZlbCA9IG51bGw7XG4gICAgICAgICAgY2xlYXJQZXJzaXN0ZWRMZXZlbCgpO1xuICAgICAgICAgIHJlcGxhY2VMb2dnaW5nTWV0aG9kcy5jYWxsKHNlbGYpO1xuICAgICAgfTtcblxuICAgICAgc2VsZi5lbmFibGVBbGwgPSBmdW5jdGlvbihwZXJzaXN0KSB7XG4gICAgICAgICAgc2VsZi5zZXRMZXZlbChzZWxmLmxldmVscy5UUkFDRSwgcGVyc2lzdCk7XG4gICAgICB9O1xuXG4gICAgICBzZWxmLmRpc2FibGVBbGwgPSBmdW5jdGlvbihwZXJzaXN0KSB7XG4gICAgICAgICAgc2VsZi5zZXRMZXZlbChzZWxmLmxldmVscy5TSUxFTlQsIHBlcnNpc3QpO1xuICAgICAgfTtcblxuICAgICAgc2VsZi5yZWJ1aWxkID0gZnVuY3Rpb24gKCkge1xuICAgICAgICAgIGlmIChkZWZhdWx0TG9nZ2VyICE9PSBzZWxmKSB7XG4gICAgICAgICAgICAgIGluaGVyaXRlZExldmVsID0gbm9ybWFsaXplTGV2ZWwoZGVmYXVsdExvZ2dlci5nZXRMZXZlbCgpKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmVwbGFjZUxvZ2dpbmdNZXRob2RzLmNhbGwoc2VsZik7XG5cbiAgICAgICAgICBpZiAoZGVmYXVsdExvZ2dlciA9PT0gc2VsZikge1xuICAgICAgICAgICAgICBmb3IgKHZhciBjaGlsZE5hbWUgaW4gX2xvZ2dlcnNCeU5hbWUpIHtcbiAgICAgICAgICAgICAgICBfbG9nZ2Vyc0J5TmFtZVtjaGlsZE5hbWVdLnJlYnVpbGQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgIH07XG5cbiAgICAgIC8vIEluaXRpYWxpemUgYWxsIHRoZSBpbnRlcm5hbCBsZXZlbHMuXG4gICAgICBpbmhlcml0ZWRMZXZlbCA9IG5vcm1hbGl6ZUxldmVsKFxuICAgICAgICAgIGRlZmF1bHRMb2dnZXIgPyBkZWZhdWx0TG9nZ2VyLmdldExldmVsKCkgOiBcIldBUk5cIlxuICAgICAgKTtcbiAgICAgIHZhciBpbml0aWFsTGV2ZWwgPSBnZXRQZXJzaXN0ZWRMZXZlbCgpO1xuICAgICAgaWYgKGluaXRpYWxMZXZlbCAhPSBudWxsKSB7XG4gICAgICAgICAgdXNlckxldmVsID0gbm9ybWFsaXplTGV2ZWwoaW5pdGlhbExldmVsKTtcbiAgICAgIH1cbiAgICAgIHJlcGxhY2VMb2dnaW5nTWV0aG9kcy5jYWxsKHNlbGYpO1xuICAgIH1cblxuICAgIC8qXG4gICAgICpcbiAgICAgKiBUb3AtbGV2ZWwgQVBJXG4gICAgICpcbiAgICAgKi9cblxuICAgIGRlZmF1bHRMb2dnZXIgPSBuZXcgTG9nZ2VyKCk7XG5cbiAgICBkZWZhdWx0TG9nZ2VyLmdldExvZ2dlciA9IGZ1bmN0aW9uIGdldExvZ2dlcihuYW1lKSB7XG4gICAgICAgIGlmICgodHlwZW9mIG5hbWUgIT09IFwic3ltYm9sXCIgJiYgdHlwZW9mIG5hbWUgIT09IFwic3RyaW5nXCIpIHx8IG5hbWUgPT09IFwiXCIpIHtcbiAgICAgICAgICAgIHRocm93IG5ldyBUeXBlRXJyb3IoXCJZb3UgbXVzdCBzdXBwbHkgYSBuYW1lIHdoZW4gY3JlYXRpbmcgYSBsb2dnZXIuXCIpO1xuICAgICAgICB9XG5cbiAgICAgICAgdmFyIGxvZ2dlciA9IF9sb2dnZXJzQnlOYW1lW25hbWVdO1xuICAgICAgICBpZiAoIWxvZ2dlcikge1xuICAgICAgICAgICAgbG9nZ2VyID0gX2xvZ2dlcnNCeU5hbWVbbmFtZV0gPSBuZXcgTG9nZ2VyKFxuICAgICAgICAgICAgICAgIG5hbWUsXG4gICAgICAgICAgICAgICAgZGVmYXVsdExvZ2dlci5tZXRob2RGYWN0b3J5XG4gICAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBsb2dnZXI7XG4gICAgfTtcblxuICAgIC8vIEdyYWIgdGhlIGN1cnJlbnQgZ2xvYmFsIGxvZyB2YXJpYWJsZSBpbiBjYXNlIG9mIG92ZXJ3cml0ZVxuICAgIHZhciBfbG9nID0gKHR5cGVvZiB3aW5kb3cgIT09IHVuZGVmaW5lZFR5cGUpID8gd2luZG93LmxvZyA6IHVuZGVmaW5lZDtcbiAgICBkZWZhdWx0TG9nZ2VyLm5vQ29uZmxpY3QgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB3aW5kb3cgIT09IHVuZGVmaW5lZFR5cGUgJiZcbiAgICAgICAgICAgICAgIHdpbmRvdy5sb2cgPT09IGRlZmF1bHRMb2dnZXIpIHtcbiAgICAgICAgICAgIHdpbmRvdy5sb2cgPSBfbG9nO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGRlZmF1bHRMb2dnZXI7XG4gICAgfTtcblxuICAgIGRlZmF1bHRMb2dnZXIuZ2V0TG9nZ2VycyA9IGZ1bmN0aW9uIGdldExvZ2dlcnMoKSB7XG4gICAgICAgIHJldHVybiBfbG9nZ2Vyc0J5TmFtZTtcbiAgICB9O1xuXG4gICAgLy8gRVM2IGRlZmF1bHQgZXhwb3J0LCBmb3IgY29tcGF0aWJpbGl0eVxuICAgIGRlZmF1bHRMb2dnZXJbJ2RlZmF1bHQnXSA9IGRlZmF1bHRMb2dnZXI7XG5cbiAgICByZXR1cm4gZGVmYXVsdExvZ2dlcjtcbn0pKTtcbiIsICIvKipcclxuICogQ29tbWFuZCB0eXBlLCBha2EgbW9kZSB2YWx1ZSB0byBiZSB3cml0dGVuIGludG8gTVNDIGN1cnJlbnQgc3RhdGUgcmVnaXN0ZXJcclxuICogKi9cclxuY29uc3QgQ29tbWFuZFR5cGUgPSB7XHJcblx0Tk9ORV9VTktOT1dOOiAwLCAvKioqIE1FQVNVUklORyBGRUFUVVJFUyBBRlRFUiBUSElTIFBPSU5UICoqKioqKiovXHJcblx0bUFfcGFzc2l2ZTogMSxcclxuXHRtQV9hY3RpdmU6IDIsXHJcblx0VjogMyxcclxuXHRtVjogNCxcclxuXHRUSEVSTU9fSjogNSwgLy8gVGVybW9jb3BwaWVcclxuXHRUSEVSTU9fSzogNixcclxuXHRUSEVSTU9fVDogNyxcclxuXHRUSEVSTU9fRTogOCxcclxuXHRUSEVSTU9fTDogOSxcclxuXHRUSEVSTU9fTjogMTAsXHJcblx0VEhFUk1PX1I6IDExLFxyXG5cdFRIRVJNT19TOiAxMixcclxuXHRUSEVSTU9fQjogMTMsXHJcblx0UFQxMDBfMlc6IDE0LCAvLyBSVEQgMiBmaWxpXHJcblx0UFQxMDBfM1c6IDE1LFxyXG5cdFBUMTAwXzRXOiAxNixcclxuXHRQVDUwMF8yVzogMTcsXHJcblx0UFQ1MDBfM1c6IDE4LFxyXG5cdFBUNTAwXzRXOiAxOSxcclxuXHRQVDEwMDBfMlc6IDIwLFxyXG5cdFBUMTAwMF8zVzogMjEsXHJcblx0UFQxMDAwXzRXOiAyMixcclxuXHRDdTUwXzJXOiAyMyxcclxuXHRDdTUwXzNXOiAyNCxcclxuXHRDdTUwXzRXOiAyNSxcclxuXHRDdTEwMF8yVzogMjYsXHJcblx0Q3UxMDBfM1c6IDI3LFxyXG5cdEN1MTAwXzRXOiAyOCxcclxuXHROaTEwMF8yVzogMjksXHJcblx0TmkxMDBfM1c6IDMwLFxyXG5cdE5pMTAwXzRXOiAzMSxcclxuXHROaTEyMF8yVzogMzIsXHJcblx0TmkxMjBfM1c6IDMzLFxyXG5cdE5pMTIwXzRXOiAzNCxcclxuXHRMb2FkQ2VsbDogMzUsICAgLy8gQ2VsbGUgZGkgY2FyaWNvXHJcblx0RnJlcXVlbmN5OiAzNiwgIC8vIEZyZXF1ZW56YVxyXG5cdFB1bHNlVHJhaW46IDM3LCAvLyBDb250ZWdnaW8gaW1wdWxzaVxyXG5cdFJFU0VSVkVEOiAzOCxcclxuXHRSRVNFUlZFRF8yOiA0MCxcclxuXHRDb250aW51aXR5OiA0MSxcclxuXHRPRkY6IDEwMCwgLy8gKioqKioqKioqIEdFTkVSQVRJT04gQUZURVIgVEhJUyBQT0lOVCAqKioqKioqKioqKioqKioqKi9cclxuXHRHRU5fbUFfcGFzc2l2ZTogMTAxLFxyXG5cdEdFTl9tQV9hY3RpdmU6IDEwMixcclxuXHRHRU5fVjogMTAzLFxyXG5cdEdFTl9tVjogMTA0LFxyXG5cdEdFTl9USEVSTU9fSjogMTA1LFxyXG5cdEdFTl9USEVSTU9fSzogMTA2LFxyXG5cdEdFTl9USEVSTU9fVDogMTA3LFxyXG5cdEdFTl9USEVSTU9fRTogMTA4LFxyXG5cdEdFTl9USEVSTU9fTDogMTA5LFxyXG5cdEdFTl9USEVSTU9fTjogMTEwLFxyXG5cdEdFTl9USEVSTU9fUjogMTExLFxyXG5cdEdFTl9USEVSTU9fUzogMTEyLFxyXG5cdEdFTl9USEVSTU9fQjogMTEzLFxyXG5cdEdFTl9QVDEwMF8yVzogMTE0LFxyXG5cdEdFTl9QVDUwMF8yVzogMTE3LFxyXG5cdEdFTl9QVDEwMDBfMlc6IDEyMCxcclxuXHRHRU5fQ3U1MF8yVzogMTIzLFxyXG5cdEdFTl9DdTEwMF8yVzogMTI2LFxyXG5cdEdFTl9OaTEwMF8yVzogMTI5LFxyXG5cdEdFTl9OaTEyMF8yVzogMTMyLFxyXG5cdEdFTl9Mb2FkQ2VsbDogMTM1LFxyXG5cdEdFTl9GcmVxdWVuY3k6IDEzNixcclxuXHRHRU5fUHVsc2VUcmFpbjogMTM3LFxyXG5cdEdFTl9SRVNFUlZFRDogMTM4LFxyXG5cdC8vIFNwZWNpYWwgc2V0dGluZ3MgYmVsb3cgdGhpcyBwb2ludHNcclxuXHRTRVRUSU5HX1JFU0VSVkVEOiAxMDAwLFxyXG5cdFNFVF9VVGhyZXNob2xkX0Y6IDEwMDEsXHJcblx0U0VUX1NlbnNpdGl2aXR5X3VTOiAxMDAyLFxyXG5cdFNFVF9Db2xkSnVuY3Rpb246IDEwMDMsXHJcblx0U0VUX1Vsb3c6IDEwMDQsXHJcblx0U0VUX1VoaWdoOiAxMDA1LFxyXG5cdFNFVF9TaHV0ZG93bkRlbGF5OiAxMDA2LFxyXG5cdFNFVF9Db250aW51aXR5VGhyZXNob2xkOiAxMDA3LCAvLyBMaWJyYXJ5IHNldHRpbmcsIG5vdGhpbmcgaXMgd3JpdHRlbiB0byB0aGUgbWV0ZXJcclxuXHRTRVRfRVJST1JfQkVFUDogMTAwOCAvLyAxID0gdGhlIG1ldGVyIGJlZXBzIG9uIGEgbWVhc3VyZW1lbnQgZXJyb3IsIDAgPSBtdXRlZFxyXG59O1xyXG5cclxuY29uc3QgQ29udGludWl0eUltcGwgPSBDb21tYW5kVHlwZS5DdTUwXzJXO1xyXG5jb25zdCBDb250aW51aXR5VGhyZXNob2xkT2htcyA9IDc1OyAvLyBEZWZhdWx0IHZhbHVlLCBzZWUgU0VUX0NvbnRpbnVpdHlUaHJlc2hvbGRcclxuXHJcbi8qXHJcbiAqIEludGVybmFsIHN0YXRlIG1hY2hpbmUgZGVzY3JpcHRpb25zXHJcbiAqL1xyXG5jb25zdCBTdGF0ZSA9IHtcclxuXHROT1RfQ09OTkVDVEVEOiBcIk5vdCBjb25uZWN0ZWRcIixcclxuXHRDT05ORUNUSU5HOiBcIkJsdWV0b290aCBkZXZpY2UgcGFpcmluZy4uLlwiLFxyXG5cdERFVklDRV9QQUlSRUQ6IFwiRGV2aWNlIHBhaXJlZFwiLFxyXG5cdFNVQlNDUklCSU5HOiBcIkJsdWV0b290aCBpbnRlcmZhY2VzIGNvbm5lY3RpbmcuLi5cIixcclxuXHRJRExFOiBcIklkbGVcIixcclxuXHRCVVNZOiBcIkJ1c3lcIixcclxuXHRFUlJPUjogXCJFcnJvclwiLFxyXG5cdFNUT1BQSU5HOiBcIkNsb3NpbmcgQlQgaW50ZXJmYWNlcy4uLlwiLFxyXG5cdFNUT1BQRUQ6IFwiU3RvcHBlZFwiLFxyXG5cdE1FVEVSX0lOSVQ6IFwiTWV0ZXIgY29ubmVjdGVkXCIsXHJcblx0TUVURVJfSU5JVElBTElaSU5HOiBcIlJlYWRpbmcgbWV0ZXIgc3RhdGUuLi5cIlxyXG59O1xyXG5cclxuY29uc3QgUmVzdWx0Q29kZSA9IHtcclxuXHRGQUlMRURfTk9fUkVUUlk6IDEsXHJcblx0RkFJTEVEX1NIT1VMRF9SRVRSWTogMixcclxuXHRTVUNDRVNTOiAwXHJcbn07XHJcblxyXG5cclxuY29uc3QgTUFYX1VfR0VOID0gMjcuMDsgLy8gbWF4aW11bSB2b2x0YWdlIFxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSB7U3RhdGUsIENvbW1hbmRUeXBlLCBSZXN1bHRDb2RlLCBNQVhfVV9HRU4sIENvbnRpbnVpdHlJbXBsLCBDb250aW51aXR5VGhyZXNob2xkT2htc307XHJcbiIsICJ2YXIgY29uc3RhbnRzID0gcmVxdWlyZShcIi4vY29uc3RhbnRzXCIpO1xyXG52YXIgQ29tbWFuZFR5cGUgPSBjb25zdGFudHMuQ29tbWFuZFR5cGU7XHJcblxyXG5sZXQgc2xlZXAgPSBtcyA9PiBuZXcgUHJvbWlzZShyID0+IHNldFRpbWVvdXQociwgbXMpKTtcclxubGV0IHdhaXRGb3IgPSBhc3luYyBmdW5jdGlvbiB3YWl0Rm9yKGYpIHtcclxuXHR3aGlsZSAoIWYoKSkgYXdhaXQgc2xlZXAoMTAwICsgTWF0aC5yYW5kb20oKSAqIDI1KTtcclxuXHRyZXR1cm4gZigpO1xyXG59O1xyXG5cclxubGV0IHdhaXRGb3JUaW1lb3V0ID0gYXN5bmMgZnVuY3Rpb24gd2FpdEZvcihmLCB0aW1lb3V0U2VjKSB7XHJcblx0dmFyIHRvdGFsVGltZU1zID0gMDtcclxuXHR3aGlsZSAoIWYoKSAmJiB0b3RhbFRpbWVNcyA8IHRpbWVvdXRTZWMgKiAxMDAwKSB7XHJcblx0XHR2YXIgZGVsYXlNcyA9IDEwMCArIE1hdGgucmFuZG9tKCkgKiAyNTtcclxuXHRcdHRvdGFsVGltZU1zICs9IGRlbGF5TXM7XHJcblx0XHRhd2FpdCBzbGVlcChkZWxheU1zKTtcclxuXHR9XHJcblx0cmV0dXJuIGYoKTtcclxufTtcclxuXHJcbi8vIFRoZXNlIGZ1bmN0aW9ucyBtdXN0IGV4aXN0IHN0YW5kLWFsb25lIG91dHNpZGUgQ29tbWFuZCBvYmplY3QgYXMgdGhpcyBvYmplY3QgbWF5IGNvbWUgZnJvbSBKU09OIHdpdGhvdXQgdGhlbSFcclxuZnVuY3Rpb24gaXNHZW5lcmF0aW9uKGN0eXBlKSB7XHJcblx0cmV0dXJuIChjdHlwZSA+IENvbW1hbmRUeXBlLk9GRiAmJiBjdHlwZSA8IENvbW1hbmRUeXBlLkdFTl9SRVNFUlZFRCk7XHJcbn1cclxuZnVuY3Rpb24gaXNNZWFzdXJlbWVudChjdHlwZSkge1xyXG5cdHJldHVybiAoY3R5cGUgPiBDb21tYW5kVHlwZS5OT05FX1VOS05PV04gJiYgY3R5cGUgPCBDb21tYW5kVHlwZS5SRVNFUlZFRCB8fCBjdHlwZSA9PSBDb21tYW5kVHlwZS5Db250aW51aXR5KTtcclxufVxyXG5mdW5jdGlvbiBpc1NldHRpbmcoY3R5cGUpIHtcclxuXHRyZXR1cm4gKGN0eXBlID09IENvbW1hbmRUeXBlLk9GRiB8fCBjdHlwZSA+IENvbW1hbmRUeXBlLlNFVFRJTkdfUkVTRVJWRUQpO1xyXG59XHJcbi8vIFNldHRpbmdzIGtlcHQgYnkgdGhlIGxpYnJhcnkgOiBub3RoaW5nIGlzIHdyaXR0ZW4gdG8gdGhlIG1ldGVyIGZvciB0aGVtXHJcbmZ1bmN0aW9uIGlzTGlicmFyeVNldHRpbmcoY3R5cGUpIHtcclxuXHRyZXR1cm4gKGN0eXBlID09IENvbW1hbmRUeXBlLlNFVF9Db250aW51aXR5VGhyZXNob2xkKTtcclxufVxyXG5mdW5jdGlvbiBpc1ZhbGlkKGN0eXBlKSB7XHJcblx0cmV0dXJuIChpc01lYXN1cmVtZW50KGN0eXBlKSB8fCBpc0dlbmVyYXRpb24oY3R5cGUpIHx8IGlzU2V0dGluZyhjdHlwZSkpO1xyXG59XHJcblxyXG4vKipcclxuICogSGVscGVyIGZ1bmN0aW9uIHRvIGNvbnZlcnQgYSB2YWx1ZSBpbnRvIGFuIGVudW0gdmFsdWVcclxuICogXHJcbiAqIEBwYXJhbSB7dHlwZX0gZW51bXR5cGVcclxuICogQHBhcmFtIHtudW1iZXJ9IGVudW12YWx1ZVxyXG4gKi9cclxuZnVuY3Rpb24gUGFyc2UoZW51bXR5cGUsIGVudW12YWx1ZSkge1xyXG5cdGZvciAodmFyIGVudW1OYW1lIGluIGVudW10eXBlKSB7XHJcblx0XHRpZiAoZW51bXR5cGVbZW51bU5hbWVdID09IGVudW12YWx1ZSkge1xyXG5cdFx0XHRyZXR1cm4gZW51bXR5cGVbZW51bU5hbWVdO1xyXG5cdFx0fVxyXG5cdH1cclxuXHRyZXR1cm4gbnVsbDtcclxufVxyXG5cclxuLyoqXHJcbiAqIEhlbHBlciBmdW5jdGlvbiB0byBkdW1wIGFycmF5YnVmZmVyIGFzIGhleCBzdHJpbmdcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gYnVmZmVyXHJcbiAqL1xyXG5mdW5jdGlvbiBidWYyaGV4KGJ1ZmZlcikgeyAvLyBidWZmZXIgaXMgYW4gQXJyYXlCdWZmZXJcclxuXHRyZXR1cm4gWy4uLm5ldyBVaW50OEFycmF5KGJ1ZmZlcildXHJcblx0XHQubWFwKHggPT4geC50b1N0cmluZygxNikucGFkU3RhcnQoMiwgXCIwXCIpKVxyXG5cdFx0LmpvaW4oXCIgXCIpO1xyXG59XHJcblxyXG5mdW5jdGlvbiBoZXgyYnVmKGlucHV0KSB7XHJcblx0aWYgKHR5cGVvZiBpbnB1dCAhPT0gXCJzdHJpbmdcIikge1xyXG5cdFx0dGhyb3cgbmV3IFR5cGVFcnJvcihcIkV4cGVjdGVkIGlucHV0IHRvIGJlIGEgc3RyaW5nXCIpO1xyXG5cdH1cclxuXHR2YXIgaGV4c3RyID0gaW5wdXQucmVwbGFjZSgvXFxzKy9nLCBcIlwiKTtcclxuXHRpZiAoKGhleHN0ci5sZW5ndGggJSAyKSAhPT0gMCkge1xyXG5cdFx0dGhyb3cgbmV3IFJhbmdlRXJyb3IoXCJFeHBlY3RlZCBzdHJpbmcgdG8gYmUgYW4gZXZlbiBudW1iZXIgb2YgY2hhcmFjdGVyc1wiKTtcclxuXHR9XHJcblxyXG5cdGNvbnN0IHZpZXcgPSBuZXcgVWludDhBcnJheShoZXhzdHIubGVuZ3RoIC8gMik7XHJcblxyXG5cdGZvciAobGV0IGkgPSAwOyBpIDwgaGV4c3RyLmxlbmd0aDsgaSArPSAyKSB7XHJcblx0XHR2aWV3W2kgLyAyXSA9IHBhcnNlSW50KGhleHN0ci5zdWJzdHJpbmcoaSwgaSArIDIpLCAxNik7XHJcblx0fVxyXG5cclxuXHRyZXR1cm4gdmlldy5idWZmZXI7XHJcbn1cclxuXHJcbm1vZHVsZS5leHBvcnRzID0geyBzbGVlcCwgd2FpdEZvciwgd2FpdEZvclRpbWVvdXQsIGlzR2VuZXJhdGlvbiwgaXNNZWFzdXJlbWVudCwgaXNTZXR0aW5nLCBpc0xpYnJhcnlTZXR0aW5nLCBpc1ZhbGlkLCBQYXJzZSwgYnVmMmhleCwgaGV4MmJ1ZiB9OyIsICJ2YXIgY29uc3RhbnRzID0gcmVxdWlyZShcIi4uL2NvbnN0YW50c1wiKTtcclxudmFyIHV0aWxzID0gcmVxdWlyZShcIi4uL3V0aWxzXCIpO1xyXG52YXIgQ29tbWFuZFR5cGUgPSBjb25zdGFudHMuQ29tbWFuZFR5cGU7XHJcblxyXG4vKipcclxuICogQ29tbWFuZCB0byB0aGUgbWV0ZXIsIG1heSBpbmNsdWRlIHNldHBvaW50XHJcbiAqICovXHJcbmNsYXNzIENvbW1hbmQge1xyXG5cdC8qKlxyXG4gICAgICogQ3JlYXRlcyBhIG5ldyBjb21tYW5kXHJcbiAgICAgKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBjdHlwZVxyXG4gICAgICovXHJcblx0Y29uc3RydWN0b3IoY3R5cGUgPSBDb21tYW5kVHlwZS5OT05FX1VOS05PV04pIHtcclxuXHRcdHRoaXMudHlwZSA9IHBhcnNlSW50KGN0eXBlKTtcclxuXHRcdHRoaXMuc2V0cG9pbnQgPSBudWxsO1xyXG5cdFx0dGhpcy5zZXRwb2ludDIgPSBudWxsO1xyXG5cdFx0dGhpcy5lcnJvciA9IGZhbHNlO1xyXG5cdFx0dGhpcy5wZW5kaW5nID0gdHJ1ZTtcclxuXHRcdHRoaXMucmVxdWVzdCA9IG51bGw7XHJcblx0XHR0aGlzLnJlc3BvbnNlID0gbnVsbDtcclxuXHR9XHJcblxyXG5cdHN0YXRpYyBDcmVhdGVOb1NQKGN0eXBlKSB7XHJcblx0XHR2YXIgY21kID0gbmV3IENvbW1hbmQoY3R5cGUpO1xyXG5cdFx0cmV0dXJuIGNtZDtcclxuXHR9XHJcblx0c3RhdGljIENyZWF0ZU9uZVNQKGN0eXBlLCBzZXRwb2ludCkge1xyXG5cdFx0dmFyIGNtZCA9IG5ldyBDb21tYW5kKGN0eXBlKTtcclxuXHRcdGNtZC5zZXRwb2ludCA9IHBhcnNlRmxvYXQoc2V0cG9pbnQpO1xyXG5cdFx0cmV0dXJuIGNtZDtcclxuXHR9XHJcblx0c3RhdGljIENyZWF0ZVR3b1NQKGN0eXBlLCBzZXQxLCBzZXQyKSB7XHJcblx0XHR2YXIgY21kID0gbmV3IENvbW1hbmQoY3R5cGUpO1xyXG5cdFx0Y21kLnNldHBvaW50ID0gcGFyc2VGbG9hdChzZXQxKTtcclxuXHRcdGNtZC5zZXRwb2ludDIgPSBwYXJzZUZsb2F0KHNldDIpO1xyXG5cdFx0cmV0dXJuIGNtZDtcclxuXHR9XHJcblxyXG5cdHRvU3RyaW5nKCkge1xyXG5cdFx0cmV0dXJuIFwiVHlwZTogXCIgKyB1dGlscy5QYXJzZShDb21tYW5kVHlwZSwgdGhpcy50eXBlKSArIFwiLCBzZXRwb2ludDpcIiArIHRoaXMuc2V0cG9pbnQgKyBcIiwgc2V0cG9pbnQyOiBcIiArIHRoaXMuc2V0cG9pbnQyICsgXCIsIHBlbmRpbmc6XCIgKyB0aGlzLnBlbmRpbmcgKyBcIiwgZXJyb3I6XCIgKyB0aGlzLmVycm9yO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBHZXRzIHRoZSBkZWZhdWx0IHNldHBvaW50IGZvciB0aGlzIGNvbW1hbmQgdHlwZVxyXG4gICAgICogQHJldHVybnMge0FycmF5fSBzZXRwb2ludChzKSBleHBlY3RlZFxyXG4gICAgICovXHJcblx0ZGVmYXVsdFNldHBvaW50KCkge1xyXG5cdFx0c3dpdGNoICh0aGlzLnR5cGUpIHtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19COlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0U6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSjpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19LOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0w6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTjpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19SOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1M6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fVDpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1NTBfM1c6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTUwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3UxMDBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEwMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTIwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUFQxMDBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDUwMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwMF8yVzpcclxuXHRcdFx0cmV0dXJuIHsgXCJUZW1wZXJhdHVyZSAoXHUwMEIwQylcIjogMC4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9WOlxyXG5cdFx0XHRyZXR1cm4geyBcIlZvbHRhZ2UgKFYpXCI6IDAuMCB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbVY6XHJcblx0XHRcdHJldHVybiB7IFwiVm9sdGFnZSAobVYpXCI6IDAuMCB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfYWN0aXZlOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfcGFzc2l2ZTpcclxuXHRcdFx0cmV0dXJuIHsgXCJDdXJyZW50IChtQSlcIjogMC4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9Mb2FkQ2VsbDpcclxuXHRcdFx0cmV0dXJuIHsgXCJJbWJhbGFuY2UgKG1WL1YpXCI6IDAuMCB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fRnJlcXVlbmN5OlxyXG5cdFx0XHRyZXR1cm4geyBcIkZyZXF1ZW5jeSAoSHopXCI6IDAuMCB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUHVsc2VUcmFpbjpcclxuXHRcdFx0cmV0dXJuIHsgXCJQdWxzZXMgY291bnRcIjogMCwgXCJGcmVxdWVuY3kgKEh6KVwiOiAwLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1VUaHJlc2hvbGRfRjpcclxuXHRcdFx0cmV0dXJuIHsgXCJVdGhyZXNob2xkIChWKVwiOiAyLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1NlbnNpdGl2aXR5X3VTOlxyXG5cdFx0XHRyZXR1cm4geyBcIlNlbnNpYmlsaXR5ICh1UylcIjogMi4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLlNFVF9Db2xkSnVuY3Rpb246XHJcblx0XHRcdHJldHVybiB7IFwiQ29sZCBqdW5jdGlvbiBjb21wZW5zYXRpb25cIjogMC4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLlNFVF9VbG93OlxyXG5cdFx0XHRyZXR1cm4geyBcIlUgbG93IChWKVwiOiAwLjAgLyBjb25zdGFudHMuTUFYX1VfR0VOIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLlNFVF9VaGlnaDpcclxuXHRcdFx0cmV0dXJuIHsgXCJVIGhpZ2ggKFYpXCI6IDUuMCAvIGNvbnN0YW50cy5NQVhfVV9HRU4gfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1NodXRkb3duRGVsYXk6XHJcblx0XHRcdHJldHVybiB7IFwiRGVsYXkgKHMpXCI6IDYwICogNSB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfQ29udGludWl0eVRocmVzaG9sZDpcclxuXHRcdFx0cmV0dXJuIHsgXCJUaHJlc2hvbGQgKE9obXMpXCI6IGNvbnN0YW50cy5Db250aW51aXR5VGhyZXNob2xkT2htcyB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfRVJST1JfQkVFUDpcclxuXHRcdFx0cmV0dXJuIHsgXCJFcnJvciBiZWVwICgwLzEpXCI6IDEgfTtcclxuXHRcdGRlZmF1bHQ6XHJcblx0XHRcdHJldHVybiB7fTtcclxuXHRcdH1cclxuXHR9XHJcblx0aXNHZW5lcmF0aW9uKCkge1xyXG5cdFx0cmV0dXJuIHV0aWxzLmlzR2VuZXJhdGlvbih0aGlzLnR5cGUpO1xyXG5cdH1cclxuXHRpc01lYXN1cmVtZW50KCkge1xyXG5cdFx0cmV0dXJuIHV0aWxzLmlzTWVhc3VyZW1lbnQodGhpcy50eXBlKTtcclxuXHR9XHJcblx0aXNTZXR0aW5nKCkge1xyXG5cdFx0cmV0dXJuIHV0aWxzLmlzU2V0dGluZyh0aGlzLnR5cGUpO1xyXG5cdH1cclxuXHRpc1ZhbGlkKCkge1xyXG5cdFx0cmV0dXJuICh1dGlscy5pc01lYXN1cmVtZW50KHRoaXMudHlwZSkgfHwgdXRpbHMuaXNHZW5lcmF0aW9uKHRoaXMudHlwZSkgfHwgdXRpbHMuaXNTZXR0aW5nKHRoaXMudHlwZSkpO1xyXG5cdH1cclxufVxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSBDb21tYW5kOyIsICJjbGFzcyBDb21tYW5kUmVzdWx0IHtcclxuXHR2YWx1ZSA9IDAuMDtcclxuXHRzdWNjZXNzID0gZmFsc2U7XHJcblx0bWVzc2FnZSA9IFwiXCI7XHJcblx0dW5pdCA9IFwiXCI7XHJcblx0c2Vjb25kYXJ5X3ZhbHVlID0gMC4wO1xyXG5cdHNlY29uZGFyeV91bml0ID0gXCJcIjtcclxufVxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSBDb21tYW5kUmVzdWx0OyIsICJ2YXIgY29uc3RhbnRzID0gcmVxdWlyZShcIi4uL2NvbnN0YW50c1wiKTtcclxuXHJcbi8qKlxyXG4gKiBDdXJyZW50IHN0YXRlIG9mIHRoZSBtZXRlclxyXG4gKiAqL1xyXG5jbGFzcyBNZXRlclN0YXRlIHtcclxuXHRjb25zdHJ1Y3RvcigpIHtcclxuXHRcdHRoaXMuZmlybXdhcmUgPSBcIlwiOyAvLyBGaXJtd2FyZSB2ZXJzaW9uXHJcblx0XHR0aGlzLnNlcmlhbCA9IFwiXCI7IC8vIFNlcmlhbCBudW1iZXJcclxuXHRcdHRoaXMubW9kZSA9IGNvbnN0YW50cy5Db21tYW5kVHlwZS5OT05FX1VOS05PV047XHJcblx0XHR0aGlzLmJhdHRlcnkgPSAwLjA7XHJcblx0XHR0aGlzLmVycm9yQmVlcCA9IG51bGw7IC8vIHRydWUgaWYgdGhlIG1ldGVyIGJlZXBzIG9uIGEgbWVhc3VyZW1lbnQgZXJyb3IsIG51bGwgdW50aWwgaXQgaXMgcmVhZFxyXG5cdH1cclxuXHJcblx0aXNNZWFzdXJlbWVudCgpIHtcclxuXHRcdHJldHVybiB0aGlzLm1vZGUgPiBjb25zdGFudHMuQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOICYmIHRoaXMubW9kZSA8IGNvbnN0YW50cy5Db21tYW5kVHlwZS5PRkY7XHJcblx0fVxyXG5cclxuXHRpc0dlbmVyYXRpb24oKSB7XHJcblx0XHRyZXR1cm4gdGhpcy5tb2RlID4gY29uc3RhbnRzLkNvbW1hbmRUeXBlLk9GRiAmJiB0aGlzLm1vZGUgPCBjb25zdGFudHMuQ29tbWFuZFR5cGUuR0VOX1JFU0VSVkVEO1xyXG5cdH1cclxufVxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSBNZXRlclN0YXRlOyIsICJ2YXIgY29uc3RhbnRzID0gcmVxdWlyZShcIi4uL2NvbnN0YW50c1wiKTtcclxudmFyIE1ldGVyU3RhdGUgPSByZXF1aXJlKFwiLi9NZXRlclN0YXRlXCIpO1xyXG5cclxuLy8gQ3VycmVudCBzdGF0ZSBvZiB0aGUgYmx1ZXRvb3RoXHJcbmNsYXNzIEFQSVN0YXRlIHtcclxuXHRjb25zdHJ1Y3RvcigpIHtcclxuXHRcdHRoaXMuc3RhdGUgPSBjb25zdGFudHMuU3RhdGUuTk9UX0NPTk5FQ1RFRDtcclxuXHRcdHRoaXMucHJldl9zdGF0ZSA9IGNvbnN0YW50cy5TdGF0ZS5OT1RfQ09OTkVDVEVEO1xyXG5cdFx0dGhpcy5zdGF0ZV9jcHQgPSAwO1xyXG5cclxuXHRcdHRoaXMuc3RhcnRlZCA9IGZhbHNlOyAvLyBTdGF0ZSBtYWNoaW5lIHN0YXR1c1xyXG5cdFx0dGhpcy5zdG9wUmVxdWVzdCA9IGZhbHNlOyAvLyBUbyByZXF1ZXN0IGRpc2Nvbm5lY3RcclxuXHRcdHRoaXMubGFzdE1lYXN1cmUgPSB7fTsgLy8gQXJyYXkgd2l0aCBcIk1lYXN1cmVOYW1lXCIgOiB2YWx1ZVxyXG5cdFx0dGhpcy5sYXN0U2V0cG9pbnQgPSB7fTsgLy8gQXJyYXkgd2l0aCBcIlNldHBvaW50VHlwZVwiIDogdmFsdWVcclxuXHJcblx0XHQvLyBzdGF0ZSBvZiBjb25uZWN0ZWQgbWV0ZXJcclxuXHRcdHRoaXMubWV0ZXIgPSBuZXcgTWV0ZXJTdGF0ZSgpO1xyXG5cclxuXHRcdC8vIGxhc3QgbW9kYnVzIFJUVSBjb21tYW5kXHJcblx0XHR0aGlzLmNvbW1hbmQgPSBudWxsO1xyXG5cclxuXHRcdC8vIGxhc3QgbW9kYnVzIFJUVSBhbnN3ZXJcclxuXHRcdHRoaXMucmVzcG9uc2UgPSBudWxsO1xyXG5cclxuXHRcdC8vIGJsdWV0b290aCBwcm9wZXJ0aWVzXHJcblx0XHR0aGlzLmNoYXJSZWFkID0gbnVsbDtcclxuXHRcdHRoaXMuY2hhcldyaXRlID0gbnVsbDtcclxuXHRcdHRoaXMuYnRTZXJ2aWNlID0gbnVsbDtcclxuXHRcdHRoaXMuYnREZXZpY2UgPSBudWxsO1xyXG5cclxuXHRcdC8vIGVtdWxhdGVkIGNvbnRpbnVpdHkgY2hlY2tlclxyXG5cdFx0dGhpcy5jb250aW51aXR5ID0gZmFsc2U7XHJcblx0XHQvLyByZXNpc3RhbmNlIChPaG1zKSBiZWxvdyB3aGljaCB0aGUgY2lyY3VpdCBpcyByZXBvcnRlZCBhcyBjb250aW51b3VzXHJcblx0XHR0aGlzLmNvbnRpbnVpdHlUaHJlc2hvbGQgPSBjb25zdGFudHMuQ29udGludWl0eVRocmVzaG9sZE9obXM7XHJcblxyXG5cdFx0Ly8gYmF0dGVyeSByZWZyZXNoIGNvdW50ZXIgZm9yIHJlZ3VsYXIgYmF0dGVyeSBzdGF0dXMgdXBkYXRlc1xyXG5cdFx0dGhpcy5iYXR0ZXJ5UmVmcmVzaENvdW50ZXIgPSAwO1xyXG5cdFx0Ly8gc2V0IHdoZW4gYSBjb21tYW5kIGhhcyBjaGFuZ2VkIHRoZSBvcHRpb25zIG9mIHRoZSBtZXRlciA6IHRoZSBuZXh0IHJlZnJlc2ggcmVhZHMgdGhlbSBhZ2FpblxyXG5cdFx0dGhpcy5vcHRpb25zQ2hhbmdlZCA9IGZhbHNlO1xyXG5cclxuXHRcdC8vIGdlbmVyYWwgc3RhdGlzdGljcyBmb3IgZGVidWdnaW5nXHJcblx0XHR0aGlzLnN0YXRzID0ge1xyXG5cdFx0XHRcInJlcXVlc3RzXCI6IDAsXHJcblx0XHRcdFwicmVzcG9uc2VzXCI6IDAsXHJcblx0XHRcdFwibW9kYnVzX2Vycm9yc1wiOiAwLFxyXG5cdFx0XHRcIkdBVFQgZGlzY29ubmVjdHNcIjogMCxcclxuXHRcdFx0XCJleGNlcHRpb25zXCI6IDAsXHJcblx0XHRcdFwic3ViY3JpYmVzXCI6IDAsXHJcblx0XHRcdFwiY29tbWFuZHNcIjogMCxcclxuXHRcdFx0XCJyZXNwb25zZVRpbWVcIjogMC4wLFxyXG5cdFx0XHRcImxhc3RSZXNwb25zZVRpbWVcIjogXCJcIixcclxuXHRcdFx0XCJsYXN0X2Nvbm5lY3RcIjogbmV3IERhdGUoMjAyMCwgMSwgMSkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHJcblx0XHR0aGlzLm9wdGlvbnMgPSB7XHJcblx0XHRcdFwiZm9yY2VEZXZpY2VTZWxlY3Rpb25cIjogdHJ1ZVxyXG5cdFx0fTtcclxuXHR9XHJcbn1cclxuXHJcbmxldCBidFN0YXRlID0gbmV3IEFQSVN0YXRlKCk7XHJcblxyXG5tb2R1bGUuZXhwb3J0cyA9IHsgQVBJU3RhdGUsIGJ0U3RhdGUgfTsiLCAiXCJ1c2Ugc3RyaWN0XCI7XHJcblxyXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiogTU9EQlVTIFJUVSBoYW5kbGluZyAqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cclxuXHJcbnZhciBsb2cgPSByZXF1aXJlKFwibG9nbGV2ZWxcIik7XHJcblxyXG5jb25zdCBTRU5FQ0FfTUJfU0xBVkVfSUQgPSAyNTsgLy8gTW9kYnVzIFJUVSBzbGF2ZSBJRFxyXG5cclxuY2xhc3MgTW9kYnVzRXJyb3IgZXh0ZW5kcyBFcnJvciB7XHJcblx0LyoqXHJcbiAgICAgKiBDcmVhdGVzIGEgbmV3IG1vZGJ1cyBlcnJvclxyXG4gICAgICogQHBhcmFtIHtTdHJpbmd9IG1lc3NhZ2UgbWVzc2FnZVxyXG4gICAgICogQHBhcmFtIHtudW1iZXJ9IGZjIGZ1bmN0aW9uIGNvZGVcclxuICAgICAqL1xyXG5cdGNvbnN0cnVjdG9yKG1lc3NhZ2UsIGZjKSB7XHJcblx0XHRzdXBlcihtZXNzYWdlKTtcclxuXHRcdHRoaXMubWVzc2FnZSA9IG1lc3NhZ2U7XHJcblx0XHR0aGlzLmZjID0gZmM7XHJcblx0fVxyXG59XHJcblxyXG4vKipcclxuICogUmV0dXJucyB0aGUgNCBieXRlcyBDUkMgY29kZSBmcm9tIHRoZSBidWZmZXIgY29udGVudHNcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gYnVmZmVyXHJcbiAqL1xyXG5mdW5jdGlvbiBjcmMxNihidWZmZXIpIHtcclxuXHR2YXIgY3JjID0gMHhGRkZGO1xyXG5cdHZhciBvZGQ7XHJcblxyXG5cdGZvciAodmFyIGkgPSAwOyBpIDwgYnVmZmVyLmxlbmd0aDsgaSsrKSB7XHJcblx0XHRjcmMgPSBjcmMgXiBidWZmZXJbaV07XHJcblxyXG5cdFx0Zm9yICh2YXIgaiA9IDA7IGogPCA4OyBqKyspIHtcclxuXHRcdFx0b2RkID0gY3JjICYgMHgwMDAxO1xyXG5cdFx0XHRjcmMgPSBjcmMgPj4gMTtcclxuXHRcdFx0aWYgKG9kZCkge1xyXG5cdFx0XHRcdGNyYyA9IGNyYyBeIDB4QTAwMTtcclxuXHRcdFx0fVxyXG5cdFx0fVxyXG5cdH1cclxuXHJcblx0cmV0dXJuIGNyYztcclxufVxyXG5cclxuLyoqXHJcbiAqIE1ha2UgYSBNb2RidXMgUmVhZCBIb2xkaW5nIFJlZ2lzdGVycyAoRkM9MDMpIHRvIHNlcmlhbCBwb3J0XHJcbiAqIFxyXG4gKiBAcGFyYW0ge251bWJlcn0gSUQgc2xhdmUgSURcclxuICogQHBhcmFtIHtudW1iZXJ9IGNvdW50IG51bWJlciBvZiByZWdpc3RlcnMgdG8gcmVhZFxyXG4gKiBAcGFyYW0ge251bWJlcn0gcmVnaXN0ZXIgc3RhcnRpbmcgcmVnaXN0ZXJcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VGQzMoSUQsIGNvdW50LCByZWdpc3Rlcikge1xyXG5cdGNvbnN0IGJ1ZmZlciA9IG5ldyBBcnJheUJ1ZmZlcig4KTtcclxuXHRjb25zdCB2aWV3ID0gbmV3IERhdGFWaWV3KGJ1ZmZlcik7XHJcblx0dmlldy5zZXRVaW50OCgwLCBJRCk7XHJcblx0dmlldy5zZXRVaW50OCgxLCAzKTtcclxuXHR2aWV3LnNldFVpbnQxNigyLCByZWdpc3RlciwgZmFsc2UpO1xyXG5cdHZpZXcuc2V0VWludDE2KDQsIGNvdW50LCBmYWxzZSk7XHJcblx0dmFyIGNyYyA9IGNyYzE2KG5ldyBVaW50OEFycmF5KGJ1ZmZlci5zbGljZSgwLCAtMikpKTtcclxuXHR2aWV3LnNldFVpbnQxNig2LCBjcmMsIHRydWUpO1xyXG5cdHJldHVybiBidWZmZXI7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBXcml0ZSBhIE1vZGJ1cyBcIlByZXNldCBNdWx0aXBsZSBSZWdpc3RlcnNcIiAoRkM9MTYpIHRvIHNlcmlhbCBwb3J0LlxyXG4gKlxyXG4gKiBAcGFyYW0ge251bWJlcn0gYWRkcmVzcyB0aGUgc2xhdmUgdW5pdCBhZGRyZXNzLlxyXG4gKiBAcGFyYW0ge251bWJlcn0gZGF0YUFkZHJlc3MgdGhlIERhdGEgQWRkcmVzcyBvZiB0aGUgZmlyc3QgcmVnaXN0ZXIuXHJcbiAqIEBwYXJhbSB7QXJyYXl9IGFycmF5IHRoZSBhcnJheSBvZiB2YWx1ZXMgdG8gd3JpdGUgdG8gcmVnaXN0ZXJzLlxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZUZDMTYoYWRkcmVzcywgZGF0YUFkZHJlc3MsIGFycmF5KSB7XHJcblx0Y29uc3QgY29kZSA9IDE2O1xyXG5cclxuXHQvLyBzYW5pdHkgY2hlY2tcclxuXHRpZiAodHlwZW9mIGFkZHJlc3MgPT09IFwidW5kZWZpbmVkXCIgfHwgdHlwZW9mIGRhdGFBZGRyZXNzID09PSBcInVuZGVmaW5lZFwiKSB7XHJcblx0XHRyZXR1cm47XHJcblx0fVxyXG5cclxuXHRsZXQgZGF0YUxlbmd0aCA9IGFycmF5Lmxlbmd0aDtcclxuXHJcblx0Y29uc3QgY29kZUxlbmd0aCA9IDcgKyAyICogZGF0YUxlbmd0aDtcclxuXHRjb25zdCBidWYgPSBuZXcgQXJyYXlCdWZmZXIoY29kZUxlbmd0aCArIDIpOyAvLyBhZGQgMiBjcmMgYnl0ZXNcclxuXHRjb25zdCBkdiA9IG5ldyBEYXRhVmlldyhidWYpO1xyXG5cclxuXHRkdi5zZXRVaW50OCgwLCBhZGRyZXNzKTtcclxuXHRkdi5zZXRVaW50OCgxLCBjb2RlKTtcclxuXHRkdi5zZXRVaW50MTYoMiwgZGF0YUFkZHJlc3MsIGZhbHNlKTtcclxuXHRkdi5zZXRVaW50MTYoNCwgZGF0YUxlbmd0aCwgZmFsc2UpO1xyXG5cdGR2LnNldFVpbnQ4KDYsIGRhdGFMZW5ndGggKiAyKTtcclxuXHJcblx0Ly8gY29weSBjb250ZW50IG9mIGFycmF5IHRvIGJ1ZlxyXG5cdGZvciAobGV0IGkgPSAwOyBpIDwgZGF0YUxlbmd0aDsgaSsrKSB7XHJcblx0XHRkdi5zZXRVaW50MTYoNyArIDIgKiBpLCBhcnJheVtpXSwgZmFsc2UpO1xyXG5cdH1cclxuXHRjb25zdCBjcmMgPSBjcmMxNihuZXcgVWludDhBcnJheShidWYuc2xpY2UoMCwgLTIpKSk7XHJcblx0Ly8gYWRkIGNyYyBieXRlcyB0byBidWZmZXJcclxuXHRkdi5zZXRVaW50MTYoY29kZUxlbmd0aCwgY3JjLCB0cnVlKTtcclxuXHRyZXR1cm4gYnVmO1xyXG59XHJcblxyXG4vKipcclxuICogUmV0dXJucyB0aGUgcmVnaXN0ZXJzIHZhbHVlcyBmcm9tIGEgRkMwMyBhbnN3ZXIgYnkgUlRVIHNsYXZlXHJcbiAqIFxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSByZXNwb25zZVxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VGQzMocmVzcG9uc2UpIHtcclxuXHRpZiAoIShyZXNwb25zZSBpbnN0YW5jZW9mIEFycmF5QnVmZmVyKSkge1xyXG5cdFx0cmV0dXJuIG51bGw7XHJcblx0fVxyXG5cdGNvbnN0IHZpZXcgPSBuZXcgRGF0YVZpZXcocmVzcG9uc2UpO1xyXG5cclxuXHQvLyBJbnZhbGlkIG1vZGJ1cyBwYWNrZXRcclxuXHRpZiAocmVzcG9uc2UuYnl0ZUxlbmd0aCA8IDUpIHtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIkFuc3dlciB0b28gc2hvcnQgKFwiICsgcmVzcG9uc2UuYnl0ZUxlbmd0aCArIFwiIGJ5dGVzKVwiLCAzKTtcclxuXHR9XHJcblxyXG5cdHZhciBjb21wdXRlZF9jcmMgPSBjcmMxNihuZXcgVWludDhBcnJheShyZXNwb25zZS5zbGljZSgwLCAtMikpKTtcclxuXHR2YXIgYWN0dWFsX2NyYyA9IHZpZXcuZ2V0VWludDE2KHZpZXcuYnl0ZUxlbmd0aCAtIDIsIHRydWUpO1xyXG5cclxuXHRpZiAoY29tcHV0ZWRfY3JjICE9IGFjdHVhbF9jcmMpIHtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIldyb25nIENSQyAoZXhwZWN0ZWQ6XCIgKyBjb21wdXRlZF9jcmMgKyBcIixnb3Q6XCIgKyBhY3R1YWxfY3JjICsgXCIpXCIsIDMpO1xyXG5cdH1cclxuXHJcblx0dmFyIGFkZHJlc3MgPSB2aWV3LmdldFVpbnQ4KDApO1xyXG5cdGlmIChhZGRyZXNzICE9IFNFTkVDQV9NQl9TTEFWRV9JRCkge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3Jvbmcgc2xhdmUgSUQgOlwiICsgYWRkcmVzcywgMyk7XHJcblx0fVxyXG5cclxuXHR2YXIgZmMgPSB2aWV3LmdldFVpbnQ4KDEpO1xyXG5cdGlmIChmYyA+IDEyOCkge1xyXG5cdFx0dmFyIGV4cCA9IHZpZXcuZ2V0VWludDgoMik7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJFeGNlcHRpb24gYnkgc2xhdmU6XCIgKyBleHAsIDMpO1xyXG5cdH1cclxuXHRpZiAoZmMgIT0gMykge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3JvbmcgRkMgOlwiICsgZmMsIGZjKTtcclxuXHR9XHJcblxyXG5cdC8vIExlbmd0aCBpbiBieXRlcyBmcm9tIHNsYXZlIGFuc3dlclxyXG5cdHZhciBsZW5ndGggPSB2aWV3LmdldFVpbnQ4KDIpO1xyXG5cdGlmIChsZW5ndGggIT0gdmlldy5ieXRlTGVuZ3RoIC0gNSkge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3JvbmcgZGF0YSBsZW5ndGggKGFubm91bmNlZDpcIiArIGxlbmd0aCArIFwiLGdvdDpcIiArICh2aWV3LmJ5dGVMZW5ndGggLSA1KSArIFwiKVwiLCAzKTtcclxuXHR9XHJcblxyXG5cdGNvbnN0IGJ1ZmZlciA9IG5ldyBBcnJheUJ1ZmZlcihsZW5ndGgpO1xyXG5cdGNvbnN0IHJlZ2lzdGVycyA9IG5ldyBEYXRhVmlldyhidWZmZXIpO1xyXG5cclxuXHRmb3IgKHZhciBpID0gMzsgaSA8IHZpZXcuYnl0ZUxlbmd0aCAtIDI7IGkgKz0gMikge1xyXG5cdFx0dmFyIHJlZyA9IHZpZXcuZ2V0SW50MTYoaSwgZmFsc2UpO1xyXG5cdFx0cmVnaXN0ZXJzLnNldEludDE2KGkgLSAzLCByZWcsIGZhbHNlKTtcclxuXHRcdHZhciBpZHggPSAoKGkgLSAzKSAvIDIgKyAxKTtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlZ2lzdGVyIFwiICsgaWR4ICsgXCIvXCIgKyAobGVuZ3RoIC8gMikgKyBcIiA9IFwiICsgcmVnKTtcclxuXHR9XHJcblxyXG5cdHJldHVybiByZWdpc3RlcnM7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBDaGVjayBpZiB0aGUgRkMxNiByZXNwb25zZSBpcyBjb3JyZWN0IChDUkMsIHJldHVybiBjb2RlKSBBTkQgb3B0aW9uYWxseSBtYXRjaGluZyB0aGUgcmVnaXN0ZXIgbGVuZ3RoIGV4cGVjdGVkXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IHJlc3BvbnNlIG1vZGJ1cyBydHUgcmF3IG91dHB1dFxyXG4gKiBAcGFyYW0ge251bWJlcn0gZXhwZWN0ZWQgbnVtYmVyIG9mIGV4cGVjdGVkIHdyaXR0ZW4gcmVnaXN0ZXJzIGZyb20gc2xhdmUuIElmIDw9MCwgaXQgd2lsbCBub3QgYmUgY2hlY2tlZC5cclxuICogQHJldHVybnMge2Jvb2xlYW59IHRydWUgaWYgYWxsIHJlZ2lzdGVycyBoYXZlIGJlZW4gd3JpdHRlblxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VGQzE2Y2hlY2tlZChyZXNwb25zZSwgZXhwZWN0ZWQpIHtcclxuXHR0cnkge1xyXG5cdFx0Y29uc3QgcmVzdWx0ID0gcGFyc2VGQzE2KHJlc3BvbnNlKTtcclxuXHRcdHJldHVybiAoZXhwZWN0ZWQgPD0gMCB8fCByZXN1bHRbMV0gPT09IGV4cGVjdGVkKTsgLy8gY2hlY2sgaWYgbGVuZ3RoIGlzIG1hdGNoaW5nXHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy5lcnJvcihcIkZDMTYgYW5zd2VyIGVycm9yXCIsIGVycik7XHJcblx0XHRyZXR1cm4gZmFsc2U7XHJcblx0fVxyXG59XHJcblxyXG4vKipcclxuICogUGFyc2UgdGhlIGFuc3dlciB0byB0aGUgd3JpdGUgbXVsdGlwbGUgcmVnaXN0ZXJzIGZyb20gdGhlIHNsYXZlXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IHJlc3BvbnNlXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZUZDMTYocmVzcG9uc2UpIHtcclxuXHRpZiAoIShyZXNwb25zZSBpbnN0YW5jZW9mIEFycmF5QnVmZmVyKSkge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiTm8gYW5zd2VyXCIsIDE2KTtcclxuXHR9XHJcblx0Y29uc3QgdmlldyA9IG5ldyBEYXRhVmlldyhyZXNwb25zZSk7XHJcblxyXG5cdGlmIChyZXNwb25zZS5ieXRlTGVuZ3RoIDwgNSkge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiQW5zd2VyIHRvbyBzaG9ydCAoXCIgKyByZXNwb25zZS5ieXRlTGVuZ3RoICsgXCIgYnl0ZXMpXCIsIDE2KTtcclxuXHR9XHJcblxyXG5cdHZhciBzbGF2ZSA9IHZpZXcuZ2V0VWludDgoMCk7XHJcblxyXG5cdGlmIChzbGF2ZSAhPSBTRU5FQ0FfTUJfU0xBVkVfSUQpIHtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIldyb25nIHNsYXZlIElEIDpcIiArIHNsYXZlLCAxNik7XHJcblx0fVxyXG5cclxuXHR2YXIgZmMgPSB2aWV3LmdldFVpbnQ4KDEpO1xyXG5cdGlmIChmYyA+IDEyOCkge1xyXG5cdFx0dmFyIGV4cCA9IHZpZXcuZ2V0VWludDgoMik7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJFeGNlcHRpb24gOlwiICsgZXhwLCAxNik7XHJcblx0fVxyXG5cdGlmIChmYyAhPSAxNikge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3JvbmcgRkMgOlwiICsgZmMsIGZjKTtcclxuXHR9XHJcblx0dmFyIGNvbXB1dGVkX2NyYyA9IGNyYzE2KG5ldyBVaW50OEFycmF5KHJlc3BvbnNlLnNsaWNlKDAsIC0yKSkpO1xyXG5cdHZhciBhY3R1YWxfY3JjID0gdmlldy5nZXRVaW50MTYodmlldy5ieXRlTGVuZ3RoIC0gMiwgdHJ1ZSk7XHJcblxyXG5cdGlmIChjb21wdXRlZF9jcmMgIT0gYWN0dWFsX2NyYykge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3JvbmcgQ1JDIChleHBlY3RlZDpcIiArIGNvbXB1dGVkX2NyYyArIFwiLGdvdDpcIiArIGFjdHVhbF9jcmMgKyBcIilcIiwgMTYpO1xyXG5cdH1cclxuXHJcblx0aWYgKHJlc3BvbnNlLmJ5dGVMZW5ndGggPCA4KSB7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJBbnN3ZXIgdG9vIHNob3J0IChcIiArIHJlc3BvbnNlLmJ5dGVMZW5ndGggKyBcIiBieXRlcylcIiwgMTYpO1xyXG5cdH1cclxuXHJcblx0dmFyIGFkZHJlc3MgPSB2aWV3LmdldFVpbnQxNigyLCBmYWxzZSk7XHJcblx0dmFyIGxlbmd0aCA9IHZpZXcuZ2V0VWludDE2KDQsIGZhbHNlKTtcclxuXHRyZXR1cm4gW2FkZHJlc3MsIGxlbmd0aF07XHJcbn1cclxuXHJcblxyXG5cclxuXHJcbi8qKlxyXG4gKiBDb252ZXJ0cyB3aXRoIGJ5dGUgc3dhcCBBQiBDRCAtPiBDRCBBQiAtPiBmbG9hdFxyXG4gKiBAcGFyYW0ge0RhdGFWaWV3fSBkYXRhVmlldyBidWZmZXIgdmlldyB0byBwcm9jZXNzXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBvZmZzZXQgYnl0ZSBudW1iZXIgd2hlcmUgZmxvYXQgaW50byB0aGUgYnVmZmVyXHJcbiAqIEByZXR1cm5zIHtudW1iZXJ9IGNvbnZlcnRlZCB2YWx1ZVxyXG4gKi9cclxuZnVuY3Rpb24gZ2V0RmxvYXQzMkxFQlMoZGF0YVZpZXcsIG9mZnNldCkge1xyXG5cdGNvbnN0IGJ1ZmYgPSBuZXcgQXJyYXlCdWZmZXIoNCk7XHJcblx0Y29uc3QgZHYgPSBuZXcgRGF0YVZpZXcoYnVmZik7XHJcblx0ZHYuc2V0SW50MTYoMCwgZGF0YVZpZXcuZ2V0SW50MTYob2Zmc2V0ICsgMiwgZmFsc2UpLCBmYWxzZSk7XHJcblx0ZHYuc2V0SW50MTYoMiwgZGF0YVZpZXcuZ2V0SW50MTYob2Zmc2V0LCBmYWxzZSksIGZhbHNlKTtcclxuXHRyZXR1cm4gZHYuZ2V0RmxvYXQzMigwLCBmYWxzZSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBDb252ZXJ0cyB3aXRoIGJ5dGUgc3dhcCBBQiBDRCAtPiBDRCBBQiAtPiBVaW50MzJcclxuICogQHBhcmFtIHtEYXRhVmlld30gZGF0YVZpZXcgYnVmZmVyIHZpZXcgdG8gcHJvY2Vzc1xyXG4gKiBAcGFyYW0ge251bWJlcn0gb2Zmc2V0IGJ5dGUgbnVtYmVyIHdoZXJlIGZsb2F0IGludG8gdGhlIGJ1ZmZlclxyXG4gKiBAcmV0dXJucyB7bnVtYmVyfSBjb252ZXJ0ZWQgdmFsdWVcclxuICovXHJcbmZ1bmN0aW9uIGdldFVpbnQzMkxFQlMoZGF0YVZpZXcsIG9mZnNldCkge1xyXG5cdGNvbnN0IGJ1ZmYgPSBuZXcgQXJyYXlCdWZmZXIoNCk7XHJcblx0Y29uc3QgZHYgPSBuZXcgRGF0YVZpZXcoYnVmZik7XHJcblx0ZHYuc2V0SW50MTYoMCwgZGF0YVZpZXcuZ2V0SW50MTYob2Zmc2V0ICsgMiwgZmFsc2UpLCBmYWxzZSk7XHJcblx0ZHYuc2V0SW50MTYoMiwgZGF0YVZpZXcuZ2V0SW50MTYob2Zmc2V0LCBmYWxzZSksIGZhbHNlKTtcclxuXHRyZXR1cm4gZHYuZ2V0VWludDMyKDAsIGZhbHNlKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIENvbnZlcnRzIHdpdGggYnl0ZSBzd2FwIEFCIENEIC0+IENEIEFCIC0+IGZsb2F0XHJcbiAqIEBwYXJhbSB7RGF0YVZpZXd9IGRhdGFWaWV3IGJ1ZmZlciB2aWV3IHRvIHByb2Nlc3NcclxuICogQHBhcmFtIHtudW1iZXJ9IG9mZnNldCBieXRlIG51bWJlciB3aGVyZSBmbG9hdCBpbnRvIHRoZSBidWZmZXJcclxuICogQHBhcmFtIHt2YWx1ZX0gbnVtYmVyIHZhbHVlIHRvIHNldFxyXG4gKi9cclxuZnVuY3Rpb24gc2V0RmxvYXQzMkxFQlMoZGF0YVZpZXcsIG9mZnNldCwgdmFsdWUpIHtcclxuXHRjb25zdCBidWZmID0gbmV3IEFycmF5QnVmZmVyKDQpO1xyXG5cdGNvbnN0IGR2ID0gbmV3IERhdGFWaWV3KGJ1ZmYpO1xyXG5cdGR2LnNldEZsb2F0MzIoMCwgdmFsdWUsIGZhbHNlKTtcclxuXHRkYXRhVmlldy5zZXRJbnQxNihvZmZzZXQsIGR2LmdldEludDE2KDIsIGZhbHNlKSwgZmFsc2UpO1xyXG5cdGRhdGFWaWV3LnNldEludDE2KG9mZnNldCArIDIsIGR2LmdldEludDE2KDAsIGZhbHNlKSwgZmFsc2UpO1xyXG59XHJcblxyXG4vKipcclxuICogQ29udmVydHMgd2l0aCBieXRlIHN3YXAgQUIgQ0QgLT4gQ0QgQUIgXHJcbiAqIEBwYXJhbSB7RGF0YVZpZXd9IGRhdGFWaWV3IGJ1ZmZlciB2aWV3IHRvIHByb2Nlc3NcclxuICogQHBhcmFtIHtudW1iZXJ9IG9mZnNldCBieXRlIG51bWJlciB3aGVyZSB1aW50MzIgaW50byB0aGUgYnVmZmVyXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSB2YWx1ZSB2YWx1ZSB0byBzZXRcclxuICovXHJcbmZ1bmN0aW9uIHNldFVpbnQzMkxFQlMoZGF0YVZpZXcsIG9mZnNldCwgdmFsdWUpIHtcclxuXHRjb25zdCBidWZmID0gbmV3IEFycmF5QnVmZmVyKDQpO1xyXG5cdGNvbnN0IGR2ID0gbmV3IERhdGFWaWV3KGJ1ZmYpO1xyXG5cdGR2LnNldFVpbnQzMigwLCB2YWx1ZSwgZmFsc2UpO1xyXG5cdGRhdGFWaWV3LnNldEludDE2KG9mZnNldCwgZHYuZ2V0SW50MTYoMiwgZmFsc2UpLCBmYWxzZSk7XHJcblx0ZGF0YVZpZXcuc2V0SW50MTYob2Zmc2V0ICsgMiwgZHYuZ2V0SW50MTYoMCwgZmFsc2UpLCBmYWxzZSk7XHJcbn1cclxuXHJcbm1vZHVsZS5leHBvcnRzID0geyBtYWtlRkMzLCBnZXRGbG9hdDMyTEVCUywgbWFrZUZDMTYsIHNldEZsb2F0MzJMRUJTLCBzZXRVaW50MzJMRUJTLCBwYXJzZUZDMywgcGFyc2VGQzE2LCBwYXJzZUZDMTZjaGVja2VkLCBNb2RidXNFcnJvciwgU0VORUNBX01CX1NMQVZFX0lELCBnZXRVaW50MzJMRUJTLCBjcmMxNiB9OyIsICJcInVzZSBzdHJpY3RcIjtcclxuXHJcbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqIE1PREJVUyBSVFUgRlVOQ1RJT05TIEZPUiBTRU5FQ0EgKioqKioqKioqKioqKioqKioqKioqKi9cclxuXHJcbnZhciBtb2RidXMgPSByZXF1aXJlKFwiLi9tb2RidXNSdHVcIik7XHJcbnZhciBjb25zdGFudHMgPSByZXF1aXJlKFwiLi9jb25zdGFudHNcIik7XHJcbnZhciB1dGlscyA9IHJlcXVpcmUoXCIuL3V0aWxzXCIpO1xyXG5jb25zdCB7IGJ0U3RhdGUgfSA9IHJlcXVpcmUoXCIuL2NsYXNzZXMvQVBJU3RhdGVcIik7XHJcblxyXG52YXIgQ29tbWFuZFR5cGUgPSBjb25zdGFudHMuQ29tbWFuZFR5cGU7XHJcbmNvbnN0IFNFTkVDQV9NQl9TTEFWRV9JRCA9IG1vZGJ1cy5TRU5FQ0FfTUJfU0xBVkVfSUQ7IC8vIE1vZGJ1cyBSVFUgc2xhdmUgSURcclxuXHJcbi8vIEdlbmVyYXRpb24gdXNlcyAyMCBrSHogdGlja3MsIG9uZSB0aWNrIG1pbmltdW0gZm9yIGVhY2ggaGFsZiBwZXJpb2RcclxuY29uc3QgTUFYX0dFTl9GUkVRVUVOQ1lfSFogPSAxMDAwMDtcclxuY29uc3QgR0VOX1RJQ0tTX1BFUl9TRUNPTkQgPSAyMDAwMDtcclxuXHJcbi8vIFZhbHVlcyBvZiB0aGUgQ01EIHJlZ2lzdGVyIHVzZWQgdG8gYXBwbHkgc2V0dGluZ3NcclxuY29uc3QgQ01EX1NFVF9GTEFHUyA9IDI7IC8vIEFVWDEgPSBGTEFHU19TRVQgb3IgRkxBR1NfQ0xFQVIsIEFVWDIgPSBtYXNrXHJcbmNvbnN0IENNRF9TRVRfUE9XRVJfT0ZGX0RFTEFZID0gNzsgLy8gQVVYMSA9IGRlbGF5IGluIHNlY29uZHNcclxuY29uc3QgQ01EX1NFVF9UUklHR0VSX0xFVkVMID0gODsgLy8gQVVYMyA9IGxldmVsXHJcbmNvbnN0IEZMQUdTX1NFVCA9IDE7XHJcbmNvbnN0IEZMQUdTX0NMRUFSID0gMjtcclxuY29uc3QgRkxBR19FUlJPUl9CRUVQX01VVEUgPSAweDAwMTA7IC8vIHNldCA9IG5vIGJlZXAgd2hpbGUgYSBtZWFzdXJlbWVudCBlcnJvciBpcyBhY3RpdmVcclxuY29uc3QgRkxBR19NQU5VQUxfQ09MRF9KVU5DVElPTl9NRUFTID0gMHgxMDAwO1xyXG5jb25zdCBGTEFHX01BTlVBTF9DT0xEX0pVTkNUSU9OX0dFTiA9IDB4MDAwMTtcclxuXHJcbi8vIEF1dG8gcG93ZXIgb2ZmIGRlbGF5cyBhY2NlcHRlZCBieSB0aGUgbWV0ZXIgOiAwIChkaXNhYmxlZCkgb3IgdGhpcyByYW5nZVxyXG5jb25zdCBNSU5fUE9XRVJfT0ZGX0RFTEFZX1MgPSA2MDtcclxuY29uc3QgTUFYX1BPV0VSX09GRl9ERUxBWV9TID0gMzYwMDtcclxuXHJcbi8qXHJcbiAqIE1vZGJ1cyByZWdpc3RlcnMgbWFwLiBFYWNoIHJlZ2lzdGVyIGlzIDIgYnl0ZXMgd2lkZS5cclxuICovXHJcbmNvbnN0IE1TQ1JlZ2lzdGVycyA9IHtcclxuXHRNYWNoaW5lSWQ6IDAsXHJcblx0RmlybXdhcmVWZXJzaW9uOiAxLFxyXG5cdFNlcmlhbE51bWJlcjogMTAsXHJcblx0Q3VycmVudE1vZGU6IDEwMCxcclxuXHRNZWFzdXJlRmxhZ3M6IDEwMixcclxuXHRBVVgzOiAxMDQsXHJcblx0TWFpbkZsYWdzOiAxMDYsXHJcblx0Q01EOiAxMDcsXHJcblx0QVVYMTogMTA4LFxyXG5cdExvYWRDZWxsTWVhc3VyZTogMTE0LFxyXG5cdFRlbXBNZWFzdXJlOiAxMjAsXHJcblx0UnRkVGVtcGVyYXR1cmVNZWFzdXJlOiAxMjgsXHJcblx0UnRkUmVzaXN0YW5jZU1lYXN1cmU6IDEzMCxcclxuXHRGcmVxdWVuY3lNZWFzdXJlOiAxNjQsXHJcblx0TWluTWVhc3VyZTogMTMyLFxyXG5cdE1heE1lYXN1cmU6IDEzNCxcclxuXHRJbnN0YW50TWVhc3VyZTogMTM2LFxyXG5cdFBvd2VyT2ZmRGVsYXk6IDE0MixcclxuXHRQb3dlck9mZlJlbWFpbmluZzogMTQ2LFxyXG5cdFB1bHNlT0ZGTWVhc3VyZTogMTUwLFxyXG5cdFB1bHNlT05NZWFzdXJlOiAxNTIsXHJcblx0U2Vuc2liaWxpdHlfdVNfT0ZGOiAxNjYsXHJcblx0U2Vuc2liaWxpdHlfdVNfT046IDE2OCxcclxuXHRCYXR0ZXJ5TWVhc3VyZTogMTc0LFxyXG5cdENvbGRKdW5jdGlvbjogMTkwLFxyXG5cdFRocmVzaG9sZFVfRnJlcTogMTkyLFxyXG5cdEdlbmVyYXRpb25GbGFnczogMjAyLFxyXG5cdEdFTl9DTUQ6IDIwNyxcclxuXHRHRU5fQVVYMTogMjA4LFxyXG5cdEN1cnJlbnRTZXRwb2ludDogMjEwLFxyXG5cdFZvbHRhZ2VTZXRwb2ludDogMjEyLFxyXG5cdExvYWRDZWxsU2V0cG9pbnQ6IDIxNCxcclxuXHRUaGVybW9UZW1wZXJhdHVyZVNldHBvaW50OiAyMjAsXHJcblx0UlREVGVtcGVyYXR1cmVTZXRwb2ludDogMjI4LFxyXG5cdEdlbkNvbGRKdW5jdGlvbjogMjQwLFxyXG5cdFB1bHNlc0NvdW50OiAyNTIsXHJcblx0RnJlcXVlbmN5VElDSzE6IDI1NCxcclxuXHRGcmVxdWVuY3lUSUNLMjogMjU2LFxyXG5cdEdlblVoaWdoUGVyYzogMjYyLFxyXG5cdEdlblVsb3dQZXJjOiAyNjRcclxufTtcclxuXHJcbi8qKlxyXG4gKiBHZW5lcmF0ZSB0aGUgbW9kYnVzIFJUVSBwYWNrZXQgdG8gcmVhZCB0aGUgc2VyaWFsIG51bWJlclxyXG4gKiAqL1xyXG5mdW5jdGlvbiBtYWtlU2VyaWFsTnVtYmVyKCkge1xyXG5cdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5TZXJpYWxOdW1iZXIpO1xyXG59XHJcblxyXG4vKipcclxuICogR2VuZXJhdGUgdGhlIG1vZGJ1cyBSVFUgcGFja2V0IHRvIHJlYWQgdGhlIGlkZW50aXR5IG9mIHRoZSBtZXRlciA6IG1hY2hpbmUgSUQgdGhlbiBmaXJtd2FyZSB2ZXJzaW9uLlxyXG4gKiBJdCBpcyB0aGUgcmVxdWVzdCBjYXB0dXJlZCBmcm9tIGEgcmVhbCBtZXRlciwgc28gdGhlIHNpbXVsYXRpb24gYW5zd2VycyBpdCBmcm9tIHRoZSB0cmFjZXMuXHJcbiAqICovXHJcbmZ1bmN0aW9uIG1ha2VGaXJtd2FyZVZlcnNpb24oKSB7XHJcblx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgNCwgTVNDUmVnaXN0ZXJzLk1hY2hpbmVJZCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZXMgdGhlIGZpcm13YXJlIHZlcnNpb24gb2YgdGhlIG1ldGVyXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGJ1ZmZlciBGQzMgYW5zd2VyIHRvIG1ha2VGaXJtd2FyZVZlcnNpb25cclxuICogQHJldHVybnMge3N0cmluZ30gdmVyc2lvbiBhcyBzaG93biBieSB0aGUgU2VuZWNhIGFwcGxpY2F0aW9uLCBmb3IgZXhhbXBsZSAxLjAuMC40NFxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VGaXJtd2FyZVZlcnNpb24oYnVmZmVyKSB7XHJcblx0dmFyIHJlZ2lzdGVycyA9IG1vZGJ1cy5wYXJzZUZDMyhidWZmZXIpO1xyXG5cdGlmIChyZWdpc3RlcnMgPT0gbnVsbCB8fCByZWdpc3RlcnMuYnl0ZUxlbmd0aCA8IDYpIHtcclxuXHRcdHRocm93IG5ldyBtb2RidXMuTW9kYnVzRXJyb3IoXCJObyBmaXJtd2FyZSB2ZXJzaW9uIGluIHRoZSBhbnN3ZXJcIiwgMyk7XHJcblx0fVxyXG5cdC8vIE9uZSByZWdpc3RlciBmb3IgdGhlIG1hY2hpbmUgSUQsIHRoZW4gb25lIGJ5dGUgZm9yIGVhY2ggbnVtYmVyIG9mIHRoZSB2ZXJzaW9uXHJcblx0cmV0dXJuIFsyLCAzLCA0LCA1XS5tYXAoKG9mZnNldCkgPT4gcmVnaXN0ZXJzLmdldFVpbnQ4KG9mZnNldCkpLmpvaW4oXCIuXCIpO1xyXG59XHJcblxyXG4vKipcclxuICogR2VuZXJhdGUgdGhlIG1vZGJ1cyBSVFUgcGFja2V0IHRvIHJlYWQgdGhlIGN1cnJlbnQgbW9kZVxyXG4gKiAqL1xyXG5mdW5jdGlvbiBtYWtlQ3VycmVudE1vZGUoKSB7XHJcblx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMSwgTVNDUmVnaXN0ZXJzLkN1cnJlbnRNb2RlKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIEdlbmVyYXRlIHRoZSBtb2RidXMgUlRVIHBhY2tldCB0byByZWFkIHRoZSBjdXJyZW50IGJhdHRlcnkgbGV2ZWxcclxuICogKi9cclxuZnVuY3Rpb24gbWFrZUJhdHRlcnlMZXZlbCgpIHtcclxuXHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAyLCBNU0NSZWdpc3RlcnMuQmF0dGVyeU1lYXN1cmUpO1xyXG59XHJcblxyXG4vKipcclxuICogUGFyc2VzIHRoZSByZWdpc3RlciB3aXRoIGJhdHRlcnkgbGV2ZWxcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gYnVmZmVyIEZDMyBhbnN3ZXIgXHJcbiAqIEByZXR1cm5zIHtudW1iZXJ9IGJhdHRlcnkgbGV2ZWwgaW4gVlxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VCYXR0ZXJ5KGJ1ZmZlcikge1xyXG5cdHZhciByZWdpc3RlcnMgPSBtb2RidXMucGFyc2VGQzMoYnVmZmVyKTtcclxuXHRyZXR1cm4gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlZ2lzdGVycywgMCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBHZW5lcmF0ZSB0aGUgbW9kYnVzIFJUVSBwYWNrZXQgdG8gcmVhZCB0aGUgbWFpbiBmbGFncyAob3B0aW9ucyBvZiB0aGUgbWV0ZXIpXHJcbiAqICovXHJcbmZ1bmN0aW9uIG1ha2VNYWluRmxhZ3NSZXF1ZXN0KCkge1xyXG5cdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDEsIE1TQ1JlZ2lzdGVycy5NYWluRmxhZ3MpO1xyXG59XHJcblxyXG4vKipcclxuICogVGVsbHMgaWYgdGhlIG1ldGVyIGJlZXBzIHdoaWxlIGEgbWVhc3VyZW1lbnQgZXJyb3IgaXMgYWN0aXZlXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGJ1ZmZlciBGQzMgYW5zd2VyIHRvIG1ha2VNYWluRmxhZ3NSZXF1ZXN0XHJcbiAqIEByZXR1cm5zIHtib29sZWFufSB0cnVlIGlmIHRoZSBlcnJvciBiZWVwIGlzIGFjdGl2ZVxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VFcnJvckJlZXAoYnVmZmVyKSB7XHJcblx0dmFyIHJlZ2lzdGVycyA9IG1vZGJ1cy5wYXJzZUZDMyhidWZmZXIpO1xyXG5cdGlmIChyZWdpc3RlcnMgPT0gbnVsbCB8fCByZWdpc3RlcnMuYnl0ZUxlbmd0aCA8IDIpIHtcclxuXHRcdHRocm93IG5ldyBtb2RidXMuTW9kYnVzRXJyb3IoXCJObyBtYWluIGZsYWdzIGluIHRoZSBhbnN3ZXJcIiwgMyk7XHJcblx0fVxyXG5cdHJldHVybiAocmVnaXN0ZXJzLmdldFVpbnQxNigwLCBmYWxzZSkgJiBGTEFHX0VSUk9SX0JFRVBfTVVURSkgPT0gMDtcclxufVxyXG5cclxuLyoqXHJcbiAqIFBhcnNlIHRoZSBTZW5lY2EgTVNDIHNlcmlhbCBhcyBwZXIgdGhlIFVJIGludGVyZmFjZVxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXIgbW9kYnVzIGFuc3dlciBwYWNrZXQgKEZDMylcclxuICovXHJcbmZ1bmN0aW9uIHBhcnNlU2VyaWFsTnVtYmVyKGJ1ZmZlcikge1xyXG5cdHZhciByZWdpc3RlcnMgPSBtb2RidXMucGFyc2VGQzMoYnVmZmVyKTtcclxuXHRpZiAocmVnaXN0ZXJzID09IG51bGwgfHwgcmVnaXN0ZXJzLmJ5dGVMZW5ndGggPCA0KSB7XHJcblx0XHR0aHJvdyBuZXcgRXJyb3IoXCJJbnZhbGlkIHNlcmlhbCBudW1iZXIgcmVzcG9uc2VcIik7XHJcblx0fVxyXG5cdGNvbnN0IHZhbDEgPSByZWdpc3RlcnMuZ2V0VWludDE2KDAsIGZhbHNlKTtcclxuXHRjb25zdCB2YWwyID0gcmVnaXN0ZXJzLmdldFVpbnQxNigyLCBmYWxzZSk7XHJcblx0Y29uc3Qgc2VyaWFsID0gKCh2YWwyIDw8IDE2KSArIHZhbDEpLnRvU3RyaW5nKCk7XHJcblx0aWYgKHNlcmlhbC5sZW5ndGggPiA1KSB7XHJcblx0XHRyZXR1cm4gc2VyaWFsLnN1YnN0cigwLCA1KSArIFwiX1wiICsgc2VyaWFsLnN1YnN0cig1LCBzZXJpYWwubGVuZ3RoIC0gNSk7XHJcblx0fVxyXG5cdHJldHVybiBzZXJpYWw7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZXMgdGhlIHN0YXRlIG9mIHRoZSBtZXRlci4gTWF5IHRocm93LlxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXIgbW9kYnVzIGFuc3dlciBwYWNrZXQgKEZDMylcclxuICogQHBhcmFtIHtDb21tYW5kVHlwZX0gY3VycmVudE1vZGUgaWYgdGhlIHJlZ2lzdGVycyBjb250YWlucyBhbiBJR05PUkUgdmFsdWUsIHJldHVybnMgdGhlIGN1cnJlbnQgbW9kZVxyXG4gKiBAcmV0dXJucyB7Q29tbWFuZFR5cGV9IG1ldGVyIG1vZGVcclxuICovXHJcbmZ1bmN0aW9uIHBhcnNlQ3VycmVudE1vZGUoYnVmZmVyLCBjdXJyZW50TW9kZSkge1xyXG5cdHZhciByZWdpc3RlcnMgPSBtb2RidXMucGFyc2VGQzMoYnVmZmVyKTtcclxuXHRpZiAocmVnaXN0ZXJzID09IG51bGwgfHwgcmVnaXN0ZXJzLmJ5dGVMZW5ndGggPCAyKSB7XHJcblx0XHR0aHJvdyBuZXcgRXJyb3IoXCJJbnZhbGlkIG1vZGUgcmVzcG9uc2VcIik7XHJcblx0fVxyXG5cdGNvbnN0IHZhbDEgPSByZWdpc3RlcnMuZ2V0VWludDE2KDAsIGZhbHNlKTtcclxuXHJcblx0aWYgKHZhbDEgPT0gQ29tbWFuZFR5cGUuUkVTRVJWRUQgfHwgdmFsMSA9PSBDb21tYW5kVHlwZS5HRU5fUkVTRVJWRUQgfHwgdmFsMSA9PSBDb21tYW5kVHlwZS5SRVNFUlZFRF8yKSB7IC8vIE11c3QgYmUgaWdub3JlZCwgaW50ZXJuYWwgc3RhdGVzIG9mIHRoZSBtZXRlclxyXG5cdFx0cmV0dXJuIGN1cnJlbnRNb2RlO1xyXG5cdH1cclxuXHRjb25zdCB2YWx1ZSA9IHV0aWxzLlBhcnNlKENvbW1hbmRUeXBlLCB2YWwxKTtcclxuXHRpZiAodmFsdWUgPT0gbnVsbClcclxuXHRcdHRocm93IG5ldyBFcnJvcihcIlVua25vd24gbWV0ZXIgbW9kZSA6IFwiICsgdmFsMSk7XHJcblxyXG5cdGlmICh2YWwxID09IGNvbnN0YW50cy5Db250aW51aXR5SW1wbCAmJiBidFN0YXRlLmNvbnRpbnVpdHkpXHJcblx0e1xyXG5cdFx0cmV0dXJuIENvbW1hbmRUeXBlLkNvbnRpbnVpdHk7XHJcblx0fVxyXG5cdHJldHVybiB2YWwxO1xyXG59XHJcbi8qKlxyXG4gKiBTZXRzIHRoZSBjdXJyZW50IG1vZGUuXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBtb2RlXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcnxudWxsfVxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZU1vZGVSZXF1ZXN0KG1vZGUpIHtcclxuXHRjb25zdCB2YWx1ZSA9IHV0aWxzLlBhcnNlKENvbW1hbmRUeXBlLCBtb2RlKTtcclxuXHRjb25zdCBDSEFOR0VfU1RBVFVTID0gMTtcclxuXHJcblx0Ly8gRmlsdGVyIGludmFsaWQgY29tbWFuZHNcclxuXHRpZiAodmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PSBDb21tYW5kVHlwZS5OT05FX1VOS05PV04pIHtcclxuXHRcdHJldHVybiBudWxsO1xyXG5cdH1cclxuXHJcblx0YnRTdGF0ZS5jb250aW51aXR5ID0gZmFsc2U7XHJcblxyXG5cdGlmIChtb2RlID4gQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOICYmIG1vZGUgPD0gQ29tbWFuZFR5cGUuT0ZGKSB7IC8vIE1lYXN1cmVtZW50c1xyXG5cdFx0aWYgKG1vZGUgPT0gQ29tbWFuZFR5cGUuQ29udGludWl0eSlcclxuXHRcdHtcclxuXHRcdFx0bW9kZSA9IGNvbnN0YW50cy5Db250aW51aXR5SW1wbDtcclxuXHRcdFx0YnRTdGF0ZS5jb250aW51aXR5ID0gdHJ1ZTtcclxuXHRcdH1cclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuQ01ELCBbQ0hBTkdFX1NUQVRVUywgbW9kZV0pO1xyXG5cdH1cclxuXHRlbHNlIGlmIChtb2RlID4gQ29tbWFuZFR5cGUuT0ZGICYmIG1vZGUgPCBDb21tYW5kVHlwZS5HRU5fUkVTRVJWRUQpIHsgLy8gR2VuZXJhdGlvbnNcclxuXHRcdHN3aXRjaCAobW9kZSkge1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0I6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fRTpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19KOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0s6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTDpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19OOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1I6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19UOlxyXG5cdFx0XHQvLyBDb2xkIGp1bmN0aW9uIG5vdCBjb25maWd1cmVkXHJcblx0XHRcdHJldHVybiBtb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuR0VOX0NNRCwgW0NIQU5HRV9TVEFUVVMsIG1vZGVdKTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1NTBfM1c6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTUwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3UxMDBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEwMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTIwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUFQxMDBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDUwMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwMF8yVzpcclxuXHRcdGRlZmF1bHQ6XHJcblx0XHRcdC8vIEFsbCB0aGUgc2ltcGxlIGNhc2VzIFxyXG5cdFx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkdFTl9DTUQsIFtDSEFOR0VfU1RBVFVTLCBtb2RlXSk7XHJcblx0XHR9XHJcblxyXG5cdH1cclxuXHRyZXR1cm4gbnVsbDtcclxufVxyXG5cclxuLyoqXHJcbiAqIFdoZW4gdGhlIG1ldGVyIGlzIG1lYXN1cmluZywgbWFrZSB0aGUgbW9kYnVzIHJlcXVlc3Qgb2YgdGhlIHZhbHVlXHJcbiAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IG1vZGVcclxuICogQHJldHVybnMge0FycmF5QnVmZmVyfSBtb2RidXMgUlRVIHBhY2tldFxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZU1lYXN1cmVSZXF1ZXN0KG1vZGUpIHtcclxuXHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRjYXNlIENvbW1hbmRUeXBlLk9GRjpcclxuXHRcdHJldHVybiBudWxsO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0I6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fRTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19KOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0s6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fTDpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19OOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX1I6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fUzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19UOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMiwgTVNDUmVnaXN0ZXJzLlRlbXBNZWFzdXJlKTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkNvbnRpbnVpdHk6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTUwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3U1MF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1NTBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1MTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3UxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEyMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTIwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMjBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDUwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUNTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQ1MDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfNFc6XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCA0LCBNU0NSZWdpc3RlcnMuUnRkVGVtcGVyYXR1cmVNZWFzdXJlKTsgLy8gVGVtcC1PaG1cclxuXHRjYXNlIENvbW1hbmRUeXBlLkZyZXF1ZW5jeTpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5GcmVxdWVuY3lNZWFzdXJlKTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLlB1bHNlVHJhaW46XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCA0LCBNU0NSZWdpc3RlcnMuUHVsc2VPRkZNZWFzdXJlKTsgLy8gT04tT0ZGXHJcblx0Y2FzZSBDb21tYW5kVHlwZS5Mb2FkQ2VsbDpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDQsIE1TQ1JlZ2lzdGVycy5Mb2FkQ2VsbE1lYXN1cmUpO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUubUFfcGFzc2l2ZTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLm1BX2FjdGl2ZTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlY6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5tVjpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDYsIE1TQ1JlZ2lzdGVycy5NaW5NZWFzdXJlKTsgLy8gTWluLU1heC1NZWFzXHJcblx0ZGVmYXVsdDpcclxuXHRcdHRocm93IG5ldyBFcnJvcihcIk1vZGUgbm90IG1hbmFnZWQgOlwiICsgYnRTdGF0ZS5tZXRlci5tb2RlKTtcclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZSB0aGUgbWVhc3VyZSByZWFkIGZyb20gdGhlIG1ldGVyXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGJ1ZmZlciBtb2RidXMgcnR1IGFuc3dlciAoRkMzKVxyXG4gKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBtb2RlIGN1cnJlbnQgbW9kZSBvZiB0aGUgbWV0ZXJcclxuICogQHJldHVybnMge2FycmF5fSBhbiBhcnJheSB3aXRoIGZpcnN0IGVsZW1lbnQgXCJNZWFzdXJlIG5hbWUgKHVuaXRzKVwiOlZhbHVlLCBzZWNvbmQgVGltZXN0YW1wOmFjcXVpc2l0aW9uXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZU1lYXN1cmUoYnVmZmVyLCBtb2RlKSB7XHJcblx0dmFyIHJlc3BvbnNlRkMzID0gbW9kYnVzLnBhcnNlRkMzKGJ1ZmZlcik7XHJcblx0dmFyIG1lYXMgPSAwLCBtZWFzMiwgbWluLCBtYXg7XHJcblxyXG5cdC8vIEFsbCBtZWFzdXJlcyBhcmUgZmxvYXRcclxuXHRpZiAocmVzcG9uc2VGQzMgPT0gbnVsbClcclxuXHRcdHJldHVybiB7fTtcclxuXHJcblx0c3dpdGNoIChtb2RlKSB7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fQjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19FOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0o6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fSzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19MOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX046XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fUjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19TOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX1Q6XHJcblx0XHRtZWFzID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdHZhciB2YWx1ZSA9IE1hdGgucm91bmQobWVhcyAqIDEwMCkgLyAxMDA7XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiVGVtcGVyYXR1cmVcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiB2YWx1ZSxcclxuXHRcdFx0XCJVbml0XCI6IFwiXHUwMEIwQ1wiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTUwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3U1MF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1NTBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1MTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3UxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEyMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTIwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMjBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDUwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUNTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQ1MDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfNFc6XHJcblx0XHRtZWFzID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdG1lYXMyID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCA0KTtcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJUZW1wZXJhdHVyZVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IE1hdGgucm91bmQobWVhcyAqIDEwKSAvIDEwLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJcdTAwQjBDXCIsXHJcblx0XHRcdFwiU2Vjb25kYXJ5RGVzY3JpcHRpb25cIjogXCJSZXNpc3RhbmNlXCIsXHJcblx0XHRcdFwiU2Vjb25kYXJ5VmFsdWVcIjogTWF0aC5yb3VuZChtZWFzMiAqIDEwKSAvIDEwLFxyXG5cdFx0XHRcIlNlY29uZGFyeVVuaXRcIjogXCJPaG1zXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkNvbnRpbnVpdHk6XHJcblx0XHRtZWFzMiA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgNCk7XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiQ29udGludWl0eVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IChtZWFzMiA8IGJ0U3RhdGUuY29udGludWl0eVRocmVzaG9sZCkgPyAxIDogMCxcclxuXHRcdFx0XCJVbml0XCI6IFwiTm9uZVwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeURlc2NyaXB0aW9uXCI6IFwiUmVzaXN0YW5jZVwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeVZhbHVlXCI6IE1hdGgucm91bmQobWVhczIgKiAxMCkgLyAxMCxcclxuXHRcdFx0XCJTZWNvbmRhcnlVbml0XCI6IFwiT2htc1wiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5GcmVxdWVuY3k6XHJcblx0XHRtZWFzID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdC8vIFNlbnNpYmlsaXRcdTAwRTAgbWFuY2FudGlcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJGcmVxdWVuY3lcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBNYXRoLnJvdW5kKG1lYXMgKiAxMCkgLyAxMCxcclxuXHRcdFx0XCJVbml0XCI6IFwiSHpcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUubUFfYWN0aXZlOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUubUFfcGFzc2l2ZTpcclxuXHRcdG1pbiA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgMCk7XHJcblx0XHRtYXggPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDQpO1xyXG5cdFx0bWVhcyA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgOCk7XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiQ3VycmVudFwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IE1hdGgucm91bmQobWVhcyAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiVW5pdFwiOiBcIm1BXCIsXHJcblx0XHRcdFwiTWluaW11bVwiOiBNYXRoLnJvdW5kKG1pbiAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiTWF4aW11bVwiOiBNYXRoLnJvdW5kKG1heCAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLlY6XHJcblx0XHRtaW4gPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDApO1xyXG5cdFx0bWF4ID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCA0KTtcclxuXHRcdG1lYXMgPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDgpO1xyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlZvbHRhZ2VcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBNYXRoLnJvdW5kKG1lYXMgKiAxMDApIC8gMTAwLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJWXCIsXHJcblx0XHRcdFwiTWluaW11bVwiOiBNYXRoLnJvdW5kKG1pbiAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiTWF4aW11bVwiOiBNYXRoLnJvdW5kKG1heCAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLm1WOlxyXG5cdFx0bWluID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdG1heCA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgNCk7XHJcblx0XHRtZWFzID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCA4KTtcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJWb2x0YWdlXCIsXHJcblx0XHRcdFwiVmFsdWVcIjogTWF0aC5yb3VuZChtZWFzICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJVbml0XCI6IFwibVZcIixcclxuXHRcdFx0XCJNaW5pbXVtXCI6IE1hdGgucm91bmQobWluICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJNYXhpbXVtXCI6IE1hdGgucm91bmQobWF4ICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUHVsc2VUcmFpbjpcclxuXHRcdC8vIFRoZSBtZXRlciBnaXZlcyB0aGUgY291bnQgb2YgZmFsbGluZyBlZGdlcyBmaXJzdCwgdGhlbiB0aGUgY291bnQgb2YgcmlzaW5nIGVkZ2VzXHJcblx0XHRtZWFzID0gbW9kYnVzLmdldFVpbnQzMkxFQlMocmVzcG9uc2VGQzMsIDQpO1xyXG5cdFx0bWVhczIgPSBtb2RidXMuZ2V0VWludDMyTEVCUyhyZXNwb25zZUZDMywgMCk7XHJcblx0XHQvLyBTb2dsaWEgZSBzZW5zaWJpbGl0XHUwMEUwIG1hbmNhbnRpXHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiUHVsc2UgT05cIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBtZWFzLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJcIixcclxuXHRcdFx0XCJTZWNvbmRhcnlEZXNjcmlwdGlvblwiOiBcIlB1bHNlIE9GRlwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeVZhbHVlXCI6IG1lYXMyLFxyXG5cdFx0XHRcIlNlY29uZGFyeVVuaXRcIjogXCJcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTG9hZENlbGw6XHJcblx0XHRtZWFzID0gTWF0aC5yb3VuZChtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDApICogMTAwMCkgLyAxMDAwO1xyXG5cdFx0Ly8gS2cgbWFuY2FudGlcclxuXHRcdC8vIFNlbnNpYmlsaXRcdTAwRTAsIHRhcmEsIHBvcnRhdGEgbWFuY2FudGlcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJJbWJhbGFuY2VcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBtZWFzLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJtVi9WXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRkZWZhdWx0OlxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlVua25vd25cIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBNYXRoLnJvdW5kKG1lYXMgKiAxMDAwKSAvIDEwMDAsXHJcblx0XHRcdFwiVW5pdFwiOiBcIj9cIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFJlYWRzIHRoZSBzdGF0dXMgZmxhZ3MgZnJvbSBtZWFzdXJlbWVudCBtb2RlXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gbW9kYnVzIFJUVSByZXF1ZXN0IHRvIHNlbmRcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VRdWFsaXR5Qml0UmVxdWVzdCgpIHtcclxuXHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAxLCBNU0NSZWdpc3RlcnMuTWVhc3VyZUZsYWdzKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIENoZWNrcyBpZiB0aGUgZXJyb3IgYml0IHN0YXR1c1xyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXJcclxuICogQHJldHVybnMge2Jvb2xlYW59IHRydWUgaWYgdGhlcmUgaXMgbm8gZXJyb3JcclxuICovXHJcbmZ1bmN0aW9uIGlzUXVhbGl0eVZhbGlkKGJ1ZmZlcikge1xyXG5cdHZhciByZXNwb25zZUZDMyA9IG1vZGJ1cy5wYXJzZUZDMyhidWZmZXIpO1xyXG5cdHJldHVybiAoKHJlc3BvbnNlRkMzLmdldFVpbnQxNigwLCBmYWxzZSkgJiAoMSA8PCAxMykpID09IDApO1xyXG59XHJcblxyXG4vKipcclxuICogUmVhZHMgdGhlIGdlbmVyYXRpb24gZmxhZ3Mgc3RhdHVzIGZyb20gdGhlIG1ldGVyXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gbW9kYnVzIFJUVSByZXF1ZXN0IHRvIHNlbmRcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VHZW5TdGF0dXNSZWFkKCkge1xyXG5cdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDEsIE1TQ1JlZ2lzdGVycy5HZW5lcmF0aW9uRmxhZ3MpO1xyXG59XHJcblxyXG4vKipcclxuICogQ2hlY2tzIGlmIHRoZSBlcnJvciBiaXQgaXMgTk9UIHNldCBpbiB0aGUgZ2VuZXJhdGlvbiBmbGFnc1xyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSByZXNwb25zZUZDM1xyXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gdHJ1ZSBpZiB0aGVyZSBpcyBubyBlcnJvclxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VHZW5TdGF0dXMoYnVmZmVyLCBtb2RlKSB7XHJcblx0dmFyIHJlc3BvbnNlRkMzID0gbW9kYnVzLnBhcnNlRkMzKGJ1ZmZlcik7XHJcblx0c3dpdGNoIChtb2RlKSB7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfYWN0aXZlOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21BX3Bhc3NpdmU6XHJcblx0XHRyZXR1cm4gKChyZXNwb25zZUZDMy5nZXRVaW50MTYoMCwgZmFsc2UpICYgKDEgPDwgMTUpKSA9PSAwKSAmJiAvLyBHZW4gZXJyb3JcclxuICAgICAgICAgICAgICAgICgocmVzcG9uc2VGQzMuZ2V0VWludDE2KDAsIGZhbHNlKSAmICgxIDw8IDE0KSkgPT0gMCk7IC8vIFNlbGYgZ2VuZXJhdGlvbiBJIGNoZWNrXHJcblx0ZGVmYXVsdDpcclxuXHRcdHJldHVybiAocmVzcG9uc2VGQzMuZ2V0VWludDE2KDAsIGZhbHNlKSAmICgxIDw8IDE1KSkgPT0gMDsgLy8gR2VuIGVycm9yXHJcblx0fVxyXG59XHJcblxyXG5cclxuLyoqXHJcbiAqIENoZWNrcyB0aGF0IHRoZSBzZXRwb2ludHMgb2YgYSBjb21tYW5kIG1ha2Ugc2Vuc2UgZm9yIHRoZSBtZXRlci5cclxuICogVGhlIHJlc3VsdCBpcyBhZHZpc29yeSA6IHRoZSBjb21tYW5kIGlzIHN0aWxsIGV4ZWN1dGVkLCBhcyBpdCBhbHdheXMgd2FzLlxyXG4gKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBtb2RlIGdlbmVyYXRpb24gb3Igc2V0dGluZyBjb21tYW5kXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBzZXRwb2ludCBmaXJzdCBzZXRwb2ludFxyXG4gKiBAcGFyYW0ge251bWJlcn0gc2V0cG9pbnQyIHNlY29uZCBzZXRwb2ludCAoZnJlcXVlbmN5IGluIEh6IGZvciBwdWxzZXMpXHJcbiAqIEByZXR1cm5zIHtzdHJpbmd8bnVsbH0gZGVzY3JpcHRpb24gb2YgdGhlIHByb2JsZW0sIG9yIG51bGwgaWYgdGhlIHNldHBvaW50cyBhcmUgdmFsaWRcclxuICovXHJcbmZ1bmN0aW9uIHZhbGlkYXRlU2V0cG9pbnRzKG1vZGUsIHNldHBvaW50LCBzZXRwb2ludDIpIHtcclxuXHRjb25zdCBpc1Bvc2l0aXZlID0gKHYpID0+IHR5cGVvZiB2ID09PSBcIm51bWJlclwiICYmIE51bWJlci5pc0Zpbml0ZSh2KSAmJiB2ID4gMDtcclxuXHRjb25zdCBpc0luUmFuZ2UgPSAodiwgbWluLCBtYXgpID0+IHR5cGVvZiB2ID09PSBcIm51bWJlclwiICYmIE51bWJlci5pc0Zpbml0ZSh2KSAmJiB2ID49IG1pbiAmJiB2IDw9IG1heDtcclxuXHJcblx0c3dpdGNoIChtb2RlKSB7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fRnJlcXVlbmN5OlxyXG5cdFx0aWYgKCFpc1Bvc2l0aXZlKHNldHBvaW50KSB8fCBzZXRwb2ludCA+IE1BWF9HRU5fRlJFUVVFTkNZX0haKVxyXG5cdFx0XHRyZXR1cm4gXCJGcmVxdWVuY3kgbXVzdCBiZSBhYm92ZSAwIGFuZCBhdCBtb3N0IFwiICsgTUFYX0dFTl9GUkVRVUVOQ1lfSFogKyBcIiBIelwiO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUHVsc2VUcmFpbjpcclxuXHRcdGlmICghaXNJblJhbmdlKHNldHBvaW50LCAwLCAweDdGRkZGRkZGKSlcclxuXHRcdFx0cmV0dXJuIFwiUHVsc2VzIGNvdW50IG11c3QgYmUgYSBwb3NpdGl2ZSBudW1iZXJcIjtcclxuXHRcdGlmICghaXNQb3NpdGl2ZShzZXRwb2ludDIpIHx8IHNldHBvaW50MiA+IE1BWF9HRU5fRlJFUVVFTkNZX0haKVxyXG5cdFx0XHRyZXR1cm4gXCJQdWxzZXMgZnJlcXVlbmN5IG11c3QgYmUgYWJvdmUgMCBhbmQgYXQgbW9zdCBcIiArIE1BWF9HRU5fRlJFUVVFTkNZX0haICsgXCIgSHpcIjtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1Vsb3c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVWhpZ2g6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVVRocmVzaG9sZF9GOlxyXG5cdFx0aWYgKCFpc0luUmFuZ2Uoc2V0cG9pbnQsIDAsIGNvbnN0YW50cy5NQVhfVV9HRU4pKVxyXG5cdFx0XHRyZXR1cm4gXCJWb2x0YWdlIG11c3QgYmUgYmV0d2VlbiAwIGFuZCBcIiArIGNvbnN0YW50cy5NQVhfVV9HRU4gKyBcIiBWXCI7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9TaHV0ZG93bkRlbGF5OlxyXG5cdFx0aWYgKHNldHBvaW50ICE9PSAwICYmICFpc0luUmFuZ2Uoc2V0cG9pbnQsIE1JTl9QT1dFUl9PRkZfREVMQVlfUywgTUFYX1BPV0VSX09GRl9ERUxBWV9TKSlcclxuXHRcdFx0cmV0dXJuIFwiRGVsYXkgbXVzdCBiZSAwIChubyBhdXRvIHBvd2VyIG9mZikgb3IgYmV0d2VlbiBcIiArIE1JTl9QT1dFUl9PRkZfREVMQVlfUyArIFwiIGFuZCBcIiArIE1BWF9QT1dFUl9PRkZfREVMQVlfUyArIFwiIHNcIjtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX0NvbnRpbnVpdHlUaHJlc2hvbGQ6XHJcblx0XHRpZiAoIWlzUG9zaXRpdmUoc2V0cG9pbnQpKVxyXG5cdFx0XHRyZXR1cm4gXCJDb250aW51aXR5IHRocmVzaG9sZCBtdXN0IGJlIGFib3ZlIDAgT2htXCI7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9FUlJPUl9CRUVQOlxyXG5cdFx0aWYgKHNldHBvaW50ICE9PSAwICYmIHNldHBvaW50ICE9PSAxKVxyXG5cdFx0XHRyZXR1cm4gXCJFcnJvciBiZWVwIG11c3QgYmUgMCAobXV0ZWQpIG9yIDEgKGFjdGl2ZSlcIjtcclxuXHRcdGJyZWFrO1xyXG5cdGRlZmF1bHQ6XHJcblx0XHRicmVhaztcclxuXHR9XHJcblx0cmV0dXJuIG51bGw7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBTcGxpdHMgdGhlIHBlcmlvZCBvZiBhIGZyZXF1ZW5jeSBpbnRvIHRoZSBkdXJhdGlvbnMgb2YgdGhlIHR3byBsZXZlbHMuXHJcbiAqIFRoZSBtZXRlciBjb3VudHMgNTAgXHUwMEI1cyB0aWNrcyBhbmQgYSBkdXJhdGlvbiBvZiAwIHRpY2sgZnJlZXplcyBpdHMgb3V0cHV0IGZvciBob3VycyxcclxuICogc28gZWFjaCBsZXZlbCBsYXN0cyBvbmUgdGljayBhdCBsZWFzdCB3aGVuIHRoZSBmcmVxdWVuY3kgaXMgYSB1c2FibGUgbnVtYmVyLlxyXG4gKiBAcGFyYW0ge251bWJlcn0gZnJlcXVlbmN5IGluIEh6XHJcbiAqIEByZXR1cm5zIHtudW1iZXJbXX0gVElDSzEgYW5kIFRJQ0syXHJcbiAqL1xyXG5mdW5jdGlvbiBtYWtlR2VuVGlja3MoZnJlcXVlbmN5KSB7XHJcblx0dmFyIHRvdGFsID0gTWF0aC5yb3VuZChHRU5fVElDS1NfUEVSX1NFQ09ORCAvIGZyZXF1ZW5jeSk7XHJcblx0aWYgKHR5cGVvZiBmcmVxdWVuY3kgPT09IFwibnVtYmVyXCIgJiYgTnVtYmVyLmlzRmluaXRlKGZyZXF1ZW5jeSkgJiYgZnJlcXVlbmN5ID4gMCkge1xyXG5cdFx0dG90YWwgPSBNYXRoLm1heCh0b3RhbCwgMik7XHJcblx0fVxyXG5cdGNvbnN0IHRpY2sxID0gTWF0aC5mbG9vcih0b3RhbCAvIDIpO1xyXG5cdHJldHVybiBbdGljazEsIHRvdGFsIC0gdGljazFdO1xyXG59XHJcblxyXG4vKipcclxuICogUmV0dXJucyBhIGJ1ZmZlciB3aXRoIHRoZSBtb2RidXMtcnR1IHJlcXVlc3QgdG8gYmUgc2VudCB0byBTZW5lY2FcclxuICogQHBhcmFtIHtDb21tYW5kVHlwZX0gbW9kZSBnZW5lcmF0aW9uIG1vZGVcclxuICogQHBhcmFtIHtudW1iZXJ9IHNldHBvaW50IHRoZSB2YWx1ZSB0byBzZXQgKG1WL1YvQS9Iei9cdTAwQjBDKSBleGNlcHQgZm9yIHB1bHNlcyBudW1fcHVsc2VzXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBzZXRwb2ludDIgZnJlcXVlbmN5IGluIEh6XHJcbiAqL1xyXG5mdW5jdGlvbiBtYWtlU2V0cG9pbnRSZXF1ZXN0KG1vZGUsIHNldHBvaW50LCBzZXRwb2ludDIpIHtcclxuXHR2YXIgdGlja3MsIHJlZ2lzdGVycztcclxuXHR2YXIgZHQgPSBuZXcgQXJyYXlCdWZmZXIoNCk7XHJcblx0dmFyIGR2ID0gbmV3IERhdGFWaWV3KGR0KTtcclxuXHJcblx0bW9kYnVzLnNldEZsb2F0MzJMRUJTKGR2LCAwLCBzZXRwb2ludCk7XHJcblx0Y29uc3Qgc3AgPSBbZHYuZ2V0VWludDE2KDAsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDIsIGZhbHNlKV07XHJcblxyXG5cdHZhciBkdEludCA9IG5ldyBBcnJheUJ1ZmZlcig0KTtcclxuXHR2YXIgZHZJbnQgPSBuZXcgRGF0YVZpZXcoZHRJbnQpO1xyXG5cdG1vZGJ1cy5zZXRVaW50MzJMRUJTKGR2SW50LCAwLCBzZXRwb2ludCk7XHJcblx0Y29uc3Qgc3BJbnQgPSBbZHZJbnQuZ2V0VWludDE2KDAsIGZhbHNlKSwgZHZJbnQuZ2V0VWludDE2KDIsIGZhbHNlKV07XHJcblxyXG5cdHN3aXRjaCAobW9kZSkge1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1Y6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbVY6XHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5Wb2x0YWdlU2V0cG9pbnQsIHNwKV07IC8vIFYgLyBtViBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21BX2FjdGl2ZTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9wYXNzaXZlOlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuQ3VycmVudFNldHBvaW50LCBzcCldOyAvLyBJIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTUwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1MTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTIwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUNTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwMF8yVzpcclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLlJURFRlbXBlcmF0dXJlU2V0cG9pbnQsIHNwKV07IC8vIFx1MDBCMEMgc2V0cG9pbnRcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fQjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fRTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTDpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fVDpcclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLlRoZXJtb1RlbXBlcmF0dXJlU2V0cG9pbnQsIHNwKV07IC8vIFx1MDBCMEMgc2V0cG9pbnRcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9Mb2FkQ2VsbDpcclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkxvYWRDZWxsU2V0cG9pbnQsIHNwKV07IC8vIG1WL1Ygc2V0cG9pbnRcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9GcmVxdWVuY3k6XHJcblx0XHRkdCA9IG5ldyBBcnJheUJ1ZmZlcig4KTsgLy8gMiBVaW50MzJcclxuXHRcdGR2ID0gbmV3IERhdGFWaWV3KGR0KTtcclxuXHJcblx0XHR0aWNrcyA9IG1ha2VHZW5UaWNrcyhzZXRwb2ludCk7XHJcblx0XHRkdi5zZXRVaW50MzIoMCwgdGlja3NbMF0sIGZhbHNlKTsgLy8gVElDSzFcclxuXHRcdGR2LnNldFVpbnQzMig0LCB0aWNrc1sxXSwgZmFsc2UpOyAvLyBUSUNLMlxyXG5cclxuXHRcdC8vIEJ5dGUtc3dhcHBlZCBsaXR0bGUgZW5kaWFuXHJcblx0XHRyZWdpc3RlcnMgPSBbZHYuZ2V0VWludDE2KDIsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDAsIGZhbHNlKSxcclxuXHRcdFx0ZHYuZ2V0VWludDE2KDYsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDQsIGZhbHNlKV07XHJcblxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuRnJlcXVlbmN5VElDSzEsIHJlZ2lzdGVycyldO1xyXG5cclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QdWxzZVRyYWluOlxyXG5cdFx0ZHQgPSBuZXcgQXJyYXlCdWZmZXIoMTIpOyAvLyAzIFVpbnQzMiBcclxuXHRcdGR2ID0gbmV3IERhdGFWaWV3KGR0KTtcclxuXHJcblx0XHR0aWNrcyA9IG1ha2VHZW5UaWNrcyhzZXRwb2ludDIpO1xyXG5cclxuXHRcdC8vIFRoZSBtZXRlciBjb3VudHMgdGhlIGxldmVsIGNoYW5nZXMgOiB0d28gZm9yIGVhY2ggcHVsc2VcclxuXHRcdGR2LnNldFVpbnQzMigwLCAyICogc2V0cG9pbnQsIGZhbHNlKTsgLy8gTlVNX1BVTFNFU1xyXG5cdFx0ZHYuc2V0VWludDMyKDQsIHRpY2tzWzBdLCBmYWxzZSk7IC8vIFRJQ0sxXHJcblx0XHRkdi5zZXRVaW50MzIoOCwgdGlja3NbMV0sIGZhbHNlKTsgLy8gVElDSzJcclxuXHJcblx0XHRyZWdpc3RlcnMgPSBbZHYuZ2V0VWludDE2KDIsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDAsIGZhbHNlKV07XHJcblx0XHR2YXIgcDEgPSBtb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuUHVsc2VzQ291bnQsIHJlZ2lzdGVycyk7IC8vIG11c3Qgc3BsaXQgaW4gdHdvIHRvIHN0YXkgPD0gMjAgYnl0ZXMgZm9yIHRoZSBmdWxsIHJ0dSBwYWNrZXRcclxuICAgICAgICAgICAgXHJcblx0XHRyZWdpc3RlcnMgPSBbIGR2LmdldFVpbnQxNig2LCBmYWxzZSksIGR2LmdldFVpbnQxNig0LCBmYWxzZSksXHJcblx0XHRcdGR2LmdldFVpbnQxNigxMCwgZmFsc2UpLCBkdi5nZXRVaW50MTYoOCwgZmFsc2UpXTtcclxuXHRcdHZhciBwMiA9IG1vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5GcmVxdWVuY3lUSUNLMSwgcmVnaXN0ZXJzKTtcclxuXHRcdHJldHVybiBbcDEsIHAyXTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9VVGhyZXNob2xkX0Y6XHJcblx0XHQvLyBVIG1pbiBmb3IgZnJlcSBtZWFzdXJlbWVudC4gVGhlIGNvbW1hbmQgbWFrZXMgdGhlIG1ldGVyIGxvYWQgdGhlIGxldmVsLCBhIHdyaXRlIHRvIFRocmVzaG9sZFVfRnJlcSBkb2VzIG5vdC5cclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkFVWDMsIHNwKSxcclxuXHRcdFx0bW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkNNRCwgW0NNRF9TRVRfVFJJR0dFUl9MRVZFTF0pXTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9TZW5zaXRpdml0eV91UzpcclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLlNlbnNpYmlsaXR5X3VTX09GRixcclxuXHRcdFx0W3NwSW50WzBdLCBzcEludFsxXSwgc3BJbnRbMF0sIHNwSW50WzFdXSldOyAvLyB1ViBmb3IgcHVsc2UgdHJhaW4gbWVhc3VyZW1lbnQgdG8gT04gLyBPRkZcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9Db2xkSnVuY3Rpb246XHJcblx0XHQvLyBWb2x0YWdlIG9mIHRoZSB0aGVybW9jb3VwbGUgYXQgdGhlIGNvbGQganVuY3Rpb24gdGVtcGVyYXR1cmUsIGluIG1WLlxyXG5cdFx0Ly8gVGhlIG1ldGVyIG9ubHkgdXNlcyBpdCB3aGVuIHRoZSBtYW51YWwgY29sZCBqdW5jdGlvbiBmbGFncyBhcmUgc2V0LlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuQ29sZEp1bmN0aW9uLCBzcCksXHJcblx0XHRcdG1vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5HZW5Db2xkSnVuY3Rpb24sIHNwKSxcclxuXHRcdFx0bW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkNNRCxcclxuXHRcdFx0XHRbQ01EX1NFVF9GTEFHUywgRkxBR1NfU0VULCBGTEFHX01BTlVBTF9DT0xEX0pVTkNUSU9OX01FQVMgfCBGTEFHX01BTlVBTF9DT0xEX0pVTkNUSU9OX0dFTl0pXTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9VbG93OlxyXG5cdFx0bW9kYnVzLnNldEZsb2F0MzJMRUJTKGR2LCAwLCBzZXRwb2ludCAvIGNvbnN0YW50cy5NQVhfVV9HRU4pOyAvLyBNdXN0IGNvbnZlcnQgViBpbnRvIGEgJSAwLi5NQVhfVV9HRU5cclxuXHRcdHZhciBzcDIgPSBbZHYuZ2V0VWludDE2KDAsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDIsIGZhbHNlKV07XHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5HZW5VbG93UGVyYywgc3AyKV07IC8vIFUgbG93IGZvciBmcmVxIC8gcHVsc2UgZ2VuXHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVWhpZ2g6XHJcblx0XHRtb2RidXMuc2V0RmxvYXQzMkxFQlMoZHYsIDAsIHNldHBvaW50IC8gY29uc3RhbnRzLk1BWF9VX0dFTik7IC8vIE11c3QgY29udmVydCBWIGludG8gYSAlIDAuLk1BWF9VX0dFTlxyXG5cdFx0dmFyIHNwMyA9IFtkdi5nZXRVaW50MTYoMCwgZmFsc2UpLCBkdi5nZXRVaW50MTYoMiwgZmFsc2UpXTtcclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkdlblVoaWdoUGVyYywgc3AzKV07IC8vIFUgaGlnaCBmb3IgZnJlcSAvIHB1bHNlIGdlbiAgICAgICAgICAgIFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1NodXRkb3duRGVsYXk6XHJcblx0XHQvLyBEZWxheSBpbiBzZWMuIFRoZSBjb21tYW5kIGFsc28gcmVzdGFydHMgdGhlIGNvdW50ZG93biA6IHdyaXRpbmcgUG93ZXJPZmZEZWxheSBhbG9uZVxyXG5cdFx0Ly8gY2FuIHN3aXRjaCB0aGUgbWV0ZXIgb2ZmLCB3aGVuIHRoZSBwcmV2aW91cyBjb3VudGRvd24gaGFzIGFscmVhZHkgZXhwaXJlZC5cclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkNNRCwgW0NNRF9TRVRfUE9XRVJfT0ZGX0RFTEFZLCBNYXRoLnJvdW5kKHNldHBvaW50KV0pXTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9Db250aW51aXR5VGhyZXNob2xkOlxyXG5cdFx0cmV0dXJuIFtdOyAvLyBLZXB0IGJ5IHRoZSBsaWJyYXJ5LCBzZWUgU2VuZWNhTVNDLndyaXRlU2V0cG9pbnRzXHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfRVJST1JfQkVFUDpcclxuXHRcdC8vIFRoZSBmbGFnIG9mIHRoZSBtZXRlciBpcyBhIG11dGUgOiBvbmx5IDAgc2V0cyBpdCwgYW55IG90aGVyIHZhbHVlIGdpdmVzIHRoZSBiZWVwIGJhY2suXHJcblx0XHQvLyBUaGUgbWV0ZXIga2VlcHMgdGhlIGZsYWcgaW4gaXRzIGZsYXNoIG1lbW9yeSwgYW5kIG9ubHkgd3JpdGVzIGl0IHdoZW4gaXQgY2hhbmdlcy5cclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkNNRCxcclxuXHRcdFx0W0NNRF9TRVRfRkxBR1MsIHNldHBvaW50ID09PSAwID8gRkxBR1NfU0VUIDogRkxBR1NfQ0xFQVIsIEZMQUdfRVJST1JfQkVFUF9NVVRFXSldO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuT0ZGOlxyXG5cdFx0cmV0dXJuIFtdOyAvLyBObyBzZXRwb2ludFxyXG5cdGRlZmF1bHQ6XHJcblx0XHR0aHJvdyBuZXcgRXJyb3IoXCJOb3QgaGFuZGxlZFwiKTtcclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBSZWFkcyB0aGUgc2V0cG9pbnRcclxuICogQHBhcmFtIHtDb21tYW5kVHlwZX0gbW9kZVxyXG4gKiBAcmV0dXJucyB7QXJyYXlCdWZmZXJ9IG1vZGJ1cyBSVFUgcmVxdWVzdFxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZVNldHBvaW50UmVhZChtb2RlKSB7XHJcblx0c3dpdGNoIChtb2RlKSB7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tVjpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5Wb2x0YWdlU2V0cG9pbnQpOyAvLyBtViBvciBWIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfYWN0aXZlOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21BX3Bhc3NpdmU6XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAyLCBNU0NSZWdpc3RlcnMuQ3VycmVudFNldHBvaW50KTsgLy8gQSBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1NTBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEyMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDUwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMDBfMlc6XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAyLCBNU0NSZWdpc3RlcnMuUlREVGVtcGVyYXR1cmVTZXRwb2ludCk7IC8vIFx1MDBCMEMgc2V0cG9pbnRcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fQjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fRTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTDpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fVDpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5UaGVybW9UZW1wZXJhdHVyZVNldHBvaW50KTsgLy8gXHUwMEIwQyBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0ZyZXF1ZW5jeTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QdWxzZVRyYWluOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgNCwgTVNDUmVnaXN0ZXJzLkZyZXF1ZW5jeVRJQ0sxKTsgLy8gRnJlcXVlbmN5IHNldHBvaW50IChUSUNLUylcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9Mb2FkQ2VsbDpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5Mb2FkQ2VsbFNldHBvaW50KTsgLy8gbVYvViBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuT0ZGOlxyXG5cdFx0cmV0dXJuIG51bGw7XHJcblx0fVxyXG5cdHRocm93IG5ldyBFcnJvcihcIk5vdCBoYW5kbGVkXCIpO1xyXG59XHJcblxyXG4vKipcclxuICogUGFyc2VzIHRoZSBhbnN3ZXIgYWJvdXQgU2V0cG9pbnRSZWFkXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IHJlZ2lzdGVycyBGQzMgcGFyc2VkIGFuc3dlclxyXG4gKiBAcmV0dXJucyB7bnVtYmVyfSB0aGUgbGFzdCBzZXRwb2ludFxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VTZXRwb2ludFJlYWQoYnVmZmVyLCBtb2RlKSB7XHJcblx0Ly8gUm91bmQgdG8gdHdvIGRpZ2l0c1xyXG5cdHZhciByZWdpc3RlcnMgPSBtb2RidXMucGFyc2VGQzMoYnVmZmVyKTtcclxuXHR2YXIgcm91bmRlZCA9IE1hdGgucm91bmQobW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlZ2lzdGVycywgMCkgKiAxMDApIC8gMTAwO1xyXG5cclxuXHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9hY3RpdmU6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfcGFzc2l2ZTpcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJDdXJyZW50XCIsXHJcblx0XHRcdFwiVmFsdWVcIjogcm91bmRlZCxcclxuXHRcdFx0XCJVbml0XCI6IFwibUFcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1Y6XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiVm9sdGFnZVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IHJvdW5kZWQsXHJcblx0XHRcdFwiVW5pdFwiOiBcIlZcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21WOlxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlZvbHRhZ2VcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiByb3VuZGVkLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJtVlwiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fTG9hZENlbGw6XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiSW1iYWxhbmNlXCIsXHJcblx0XHRcdFwiVmFsdWVcIjogcm91bmRlZCxcclxuXHRcdFx0XCJVbml0XCI6IFwibVYvVlwiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fRnJlcXVlbmN5OlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1B1bHNlVHJhaW46XHJcblx0XHR2YXIgdGljazEgPSBtb2RidXMuZ2V0VWludDMyTEVCUyhyZWdpc3RlcnMsIDApO1xyXG5cdFx0dmFyIHRpY2syID0gbW9kYnVzLmdldFVpbnQzMkxFQlMocmVnaXN0ZXJzLCA0KTtcclxuXHRcdHZhciBmT04gPSAwLjA7XHJcblx0XHR2YXIgZk9GRiA9IDAuMDtcclxuXHRcdGlmICh0aWNrMSAhPSAwKVxyXG5cdFx0XHRmT04gPSBNYXRoLnJvdW5kKDEgLyAodGljazEgKiAyIC8gMjAwMDAuMCkgKiAxMC4wKSAvIDEwOyAvLyBOZWVkIG9uZSBkZWNpbWFsIHBsYWNlIGZvciBIWlxyXG5cdFx0aWYgKHRpY2syICE9IDApXHJcblx0XHRcdGZPRkYgPSBNYXRoLnJvdW5kKDEgLyAodGljazIgKiAyIC8gMjAwMDAuMCkgKiAxMC4wKSAvIDEwOyAvLyBOZWVkIG9uZSBkZWNpbWFsIHBsYWNlIGZvciBIWlxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIkZyZXF1ZW5jeSBPTlwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IGZPTixcclxuXHRcdFx0XCJVbml0XCI6IFwiSHpcIixcclxuXHRcdFx0XCJTZWNvbmRhcnlEZXNjcmlwdGlvblwiOiBcIkZyZXF1ZW5jeSBPRkZcIixcclxuXHRcdFx0XCJTZWNvbmRhcnlWYWx1ZVwiOiBmT0ZGLFxyXG5cdFx0XHRcIlNlY29uZGFyeVVuaXRcIjogXCJIelwiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEyMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDUwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0I6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0U6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0o6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0s6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0w6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX046XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1I6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1M6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1Q6XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiVGVtcGVyYXR1cmVcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiByb3VuZGVkLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJcdTAwQjBDXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRkZWZhdWx0OlxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlVua25vd25cIixcclxuXHRcdFx0XCJWYWx1ZVwiOiByb3VuZGVkLFxyXG5cdFx0XHRcIlVuaXRcIjogXCI/XCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHR9XHJcblxyXG59XHJcblxyXG5tb2R1bGUuZXhwb3J0cyA9IHtcclxuXHRNU0NSZWdpc3RlcnMsIG1ha2VTZXJpYWxOdW1iZXIsIG1ha2VDdXJyZW50TW9kZSwgbWFrZUJhdHRlcnlMZXZlbCwgcGFyc2VCYXR0ZXJ5LCBwYXJzZVNlcmlhbE51bWJlcixcclxuXHRtYWtlTWFpbkZsYWdzUmVxdWVzdCwgcGFyc2VFcnJvckJlZXAsIG1ha2VGaXJtd2FyZVZlcnNpb24sIHBhcnNlRmlybXdhcmVWZXJzaW9uLFxyXG5cdHBhcnNlQ3VycmVudE1vZGUsIG1ha2VNb2RlUmVxdWVzdCwgbWFrZU1lYXN1cmVSZXF1ZXN0LCBwYXJzZU1lYXN1cmUsIG1ha2VRdWFsaXR5Qml0UmVxdWVzdCwgaXNRdWFsaXR5VmFsaWQsXHJcblx0bWFrZUdlblN0YXR1c1JlYWQsIHBhcnNlR2VuU3RhdHVzLCB2YWxpZGF0ZVNldHBvaW50cywgbWFrZVNldHBvaW50UmVxdWVzdCwgbWFrZVNldHBvaW50UmVhZCwgcGFyc2VTZXRwb2ludFJlYWQsXHJcblx0TUFYX0dFTl9GUkVRVUVOQ1lfSFosIE1JTl9QT1dFUl9PRkZfREVMQVlfUywgTUFYX1BPV0VSX09GRl9ERUxBWV9TXHJcbn07IiwgIlwidXNlIHN0cmljdFwiO1xyXG5cclxuLyoqXHJcbiAqICBUaGlzIG1vZHVsZSBjb250YWlucyB0aGUgU2VuZWNhTVNDIG9iamVjdCwgd2hpY2ggcHJvdmlkZXMgdGhlIG1haW4gb3BlcmF0aW9ucyBmb3IgYmx1ZXRvb3RoIG1vZHVsZS5cclxuICogIEl0IHVzZXMgdGhlIG1vZGJ1cyBoZWxwZXIgZnVuY3Rpb25zIGZyb20gc2VuZWNhTW9kYnVzIC8gbW9kYnVzUnR1IHRvIGludGVyYWN0IHdpdGggdGhlIG1ldGVyIHdpdGggU2VuZEFuZFJlc3BvbnNlIGZ1bmN0aW9uXHJcbiAqL1xyXG52YXIgbG9nID0gcmVxdWlyZShcImxvZ2xldmVsXCIpO1xyXG52YXIgdXRpbHMgPSByZXF1aXJlKFwiLi4vdXRpbHNcIik7XHJcbnZhciBzZW5lY2FNQiA9IHJlcXVpcmUoXCIuLi9zZW5lY2FNb2RidXNcIik7XHJcbnZhciBtb2RidXMgPSByZXF1aXJlKFwiLi4vbW9kYnVzUnR1XCIpO1xyXG52YXIgY29uc3RhbnRzID0gcmVxdWlyZShcIi4uL2NvbnN0YW50c1wiKTtcclxuY29uc3QgeyBidFN0YXRlIH0gPSByZXF1aXJlKFwiLi9BUElTdGF0ZVwiKTtcclxuXHJcbnZhciBDb21tYW5kVHlwZSA9IGNvbnN0YW50cy5Db21tYW5kVHlwZTtcclxudmFyIFJlc3VsdENvZGUgPSBjb25zdGFudHMuUmVzdWx0Q29kZTtcclxuXHJcbmNvbnN0IFJFU0VUX1BPV0VSX09GRiA9IDY7XHJcbmNvbnN0IENMRUFSX0FWR19NSU5fTUFYID0gNTtcclxuY29uc3QgUFVMU0VfQ01EID0gOTtcclxuXHJcbi8vIE1lYXN1cmVtZW50cyB3aG9zZSBzdGF0aXN0aWNzIGFyZSBjbGVhcmVkIGJ5IGEgbmV3IGNvbW1hbmRcclxuY29uc3QgU1RBVElTVElDU19NT0RFUyA9IFtDb21tYW5kVHlwZS5WLCBDb21tYW5kVHlwZS5tViwgQ29tbWFuZFR5cGUubUFfYWN0aXZlLCBDb21tYW5kVHlwZS5tQV9wYXNzaXZlLCBDb21tYW5kVHlwZS5QdWxzZVRyYWluXTtcclxuY29uc3QgU1RBVElTVElDU19DTEVBUl9ERUxBWV9NUyA9IDQwMDsgLy8gVGltZSBsZWZ0IHRvIHRoZSBtZXRlciB0byBjbGVhciBpdHMgc3RhdGlzdGljcywgc2VlIGNsZWFyU3RhdGlzdGljcygpXHJcblxyXG5jbGFzcyBTZW5lY2FNU0Mge1xyXG5cdGNvbnN0cnVjdG9yKGZuU2VuZEFuZFJlc3BvbnNlKSB7XHJcblx0XHR0aGlzLlNlbmRBbmRSZXNwb25zZSA9IGZuU2VuZEFuZFJlc3BvbnNlO1xyXG5cdH1cclxuXHQvKipcclxuICAgICAqIEdldHMgdGhlIG1ldGVyIHNlcmlhbCBudW1iZXIgKDEyMzQ1XzEyMzQpXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtzdHJpbmd9XHJcbiAgICAgKi9cclxuXHRhc3luYyBnZXRTZXJpYWxOdW1iZXIoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZWFkaW5nIHNlcmlhbCBudW1iZXJcIik7XHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzZW5lY2FNQi5tYWtlU2VyaWFsTnVtYmVyKCkpO1xyXG5cdFx0cmV0dXJuIHNlbmVjYU1CLnBhcnNlU2VyaWFsTnVtYmVyKHJlc3BvbnNlKTtcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogR2V0cyB0aGUgZmlybXdhcmUgdmVyc2lvbiBvZiB0aGUgbWV0ZXIgKDEuMC4wLjQ0KVxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7c3RyaW5nfVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0RmlybXdhcmVWZXJzaW9uKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBmaXJtd2FyZSB2ZXJzaW9uXCIpO1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZUZpcm13YXJlVmVyc2lvbigpKTtcclxuXHRcdHJldHVybiBzZW5lY2FNQi5wYXJzZUZpcm13YXJlVmVyc2lvbihyZXNwb25zZSk7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIEdldHMgdGhlIGN1cnJlbnQgbW9kZSBzZXQgb24gdGhlIE1TQyBkZXZpY2VcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge0NvbW1hbmRUeXBlfSBhY3RpdmUgbW9kZVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0Q3VycmVudE1vZGUoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZWFkaW5nIGN1cnJlbnQgbW9kZVwiKTtcclxuXHRcdHZhciByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHNlbmVjYU1CLm1ha2VDdXJyZW50TW9kZSgpKTtcclxuXHRcdHJldHVybiBzZW5lY2FNQi5wYXJzZUN1cnJlbnRNb2RlKHJlc3BvbnNlLCBDb21tYW5kVHlwZS5OT05FX1VOS05PV04pO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBHZXRzIHRoZSBiYXR0ZXJ5IHZvbHRhZ2UgZnJvbSB0aGUgbWV0ZXIgZm9yIGJhdHRlcnkgbGV2ZWwgaW5kaWNhdGlvblxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7bnVtYmVyfSB2b2x0YWdlIChWKVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0QmF0dGVyeVZvbHRhZ2UoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZWFkaW5nIGJhdHRlcnkgdm9sdGFnZVwiKTtcclxuXHRcdHZhciByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHNlbmVjYU1CLm1ha2VCYXR0ZXJ5TGV2ZWwoKSk7XHJcblx0XHRyZXR1cm4gTWF0aC5yb3VuZChzZW5lY2FNQi5wYXJzZUJhdHRlcnkocmVzcG9uc2UpICogMTAwKSAvIDEwMDtcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogVGVsbHMgaWYgdGhlIG1ldGVyIGJlZXBzIHdoaWxlIGEgbWVhc3VyZW1lbnQgZXJyb3IgaXMgYWN0aXZlIChzZWUgU0VUX0VSUk9SX0JFRVApXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtib29sZWFufSB0cnVlIGlmIHRoZSBiZWVwIGlzIGFjdGl2ZVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0RXJyb3JCZWVwKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBtYWluIGZsYWdzXCIpO1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZU1haW5GbGFnc1JlcXVlc3QoKSk7XHJcblx0XHRyZXR1cm4gc2VuZWNhTUIucGFyc2VFcnJvckJlZXAocmVzcG9uc2UpO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBDaGVjayBtZWFzdXJlbWVudCBlcnJvciBmbGFncyBmcm9tIG1ldGVyXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtib29sZWFufVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0UXVhbGl0eVZhbGlkKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBtZWFzdXJlIHF1YWxpdHkgYml0XCIpO1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZVF1YWxpdHlCaXRSZXF1ZXN0KCkpO1xyXG5cdFx0cmV0dXJuIHNlbmVjYU1CLmlzUXVhbGl0eVZhbGlkKHJlc3BvbnNlKTtcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogQ2hlY2sgZ2VuZXJhdGlvbiBlcnJvciBmbGFncyBmcm9tIG1ldGVyXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtib29sZWFufVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0R2VuUXVhbGl0eVZhbGlkKGN1cnJlbnRfbW9kZSkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBnZW5lcmF0aW9uIHF1YWxpdHkgYml0XCIpO1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZUdlblN0YXR1c1JlYWQoKSk7XHJcblx0XHRyZXR1cm4gc2VuZWNhTUIucGFyc2VHZW5TdGF0dXMocmVzcG9uc2UsIGN1cnJlbnRfbW9kZSk7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIFJlYWRzIHRoZSBtZWFzdXJlbWVudHMgZnJvbSB0aGUgbWV0ZXIsIGluY2x1ZGluZyBlcnJvciBmbGFnc1xyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBNYXkgdGhyb3cgaWYgdGhlIGFuc3dlciBpcyBsb3N0IDogdGhlIGNhbGxlciBuZXZlciBnZXRzIGEgbnVsbCBtZWFzdXJlbWVudFxyXG4gICAgICogQHBhcmFtIHtDb21tYW5kVHlwZX0gbW9kZSBjdXJyZW50IG1ldGVyIG1vZGUgXHJcbiAgICAgKiBAcmV0dXJucyB7b2JqZWN0fSBtZWFzdXJlbWVudCAoZGVzY3JpcHRpb24sIHZhbHVlLCB1bml0LCBlcnJvciBmbGFnKVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0TWVhc3VyZXMobW9kZSkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBtZWFzdXJlc1wiKTtcclxuXHRcdHZhciB2YWxpZCA9IGF3YWl0IHRoaXMuZ2V0UXVhbGl0eVZhbGlkKCk7XHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzZW5lY2FNQi5tYWtlTWVhc3VyZVJlcXVlc3QobW9kZSkpO1xyXG5cdFx0aWYgKHJlc3BvbnNlID09IG51bGwpIHtcclxuXHRcdFx0dGhyb3cgbmV3IEVycm9yKFwiTm8gYW5zd2VyIHRvIHRoZSBtZWFzdXJlIHJlcXVlc3RcIik7XHJcblx0XHR9XHJcblx0XHR2YXIgbWVhcyA9IHNlbmVjYU1CLnBhcnNlTWVhc3VyZShyZXNwb25zZSwgbW9kZSk7XHJcblx0XHRpZiAobW9kZSA9PSBDb21tYW5kVHlwZS5Db250aW51aXR5KSB7XHJcblx0XHRcdC8vIFRoZSBtZXRlcidzIGVycm9yIGZsYWcgaXMgYSB0ZW1wZXJhdHVyZSByYW5nZSBjaGVjayBvZiB0aGUgUlREIHVzZWQgdG8gcmVhZCB0aGUgcmVzaXN0YW5jZS5cclxuXHRcdFx0Ly8gSXQgaXMgcmFpc2VkIGJ5IGEgc2hvcnQgY2lyY3VpdCwgd2hpY2ggaXMgYSBnb29kIGNvbnRpbnVpdHkgOiBvbmx5IHRoZSByZXNpc3RhbmNlIHZhbHVlIGNvdW50cy5cclxuXHRcdFx0bWVhc1tcImVycm9yXCJdID0gIU51bWJlci5pc0Zpbml0ZShtZWFzW1wiU2Vjb25kYXJ5VmFsdWVcIl0pO1xyXG5cdFx0fSBlbHNlIHtcclxuXHRcdFx0bWVhc1tcImVycm9yXCJdID0gIXZhbGlkO1xyXG5cdFx0fVxyXG5cdFx0cmV0dXJuIG1lYXM7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIFJlYWRzIHRoZSBhY3RpdmUgc2V0cG9pbnRzIGZyb20gdGhlIG1ldGVyLCBpbmNsdWRpbmcgZXJyb3IgZmxhZ3NcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogTWF5IHRocm93IGlmIHRoZSBhbnN3ZXIgaXMgbG9zdCA6IHRoZSBjYWxsZXIgbmV2ZXIgZ2V0cyBhIG51bGwgc2V0cG9pbnRcclxuICAgICAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IG1vZGUgY3VycmVudCBtZXRlciBtb2RlIFxyXG4gICAgICogQHJldHVybnMge29iamVjdH0gc2V0cG9pbnQgKGRlc2NyaXB0aW9uLCB2YWx1ZSwgdW5pdCwgZXJyb3IgZmxhZylcclxuICAgICAqL1xyXG5cdGFzeW5jIGdldFNldHBvaW50cyhtb2RlKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZWFkaW5nIHNldHBvaW50c1wiKTtcclxuXHRcdHZhciB2YWxpZCA9IGF3YWl0IHRoaXMuZ2V0R2VuUXVhbGl0eVZhbGlkKG1vZGUpO1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZVNldHBvaW50UmVhZChtb2RlKSk7XHJcblx0XHRpZiAocmVzcG9uc2UgPT0gbnVsbCkge1xyXG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJObyBhbnN3ZXIgdG8gdGhlIHNldHBvaW50IHJlcXVlc3RcIik7XHJcblx0XHR9XHJcblx0XHR2YXIgcmVzdWx0cyA9IHNlbmVjYU1CLnBhcnNlU2V0cG9pbnRSZWFkKHJlc3BvbnNlLCBtb2RlKTtcclxuXHRcdHJlc3VsdHNbXCJlcnJvclwiXSA9ICF2YWxpZDtcclxuXHRcdHJldHVybiByZXN1bHRzO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBQdXRzIHRoZSBtZXRlciBpbiBPRkYgbW9kZVxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7UmVzdWx0Q29kZX0gcmVzdWx0IG9mIHRoZSBvcGVyYXRpb25cclxuICAgICAqL1xyXG5cdGFzeW5jIHN3aXRjaE9mZigpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFNldHRpbmcgbWV0ZXIgdG8gT0ZGXCIpO1xyXG5cdFx0dmFyIHBhY2tldCA9IHNlbmVjYU1CLm1ha2VNb2RlUmVxdWVzdChDb21tYW5kVHlwZS5PRkYpO1xyXG5cdFx0aWYgKHBhY2tldCA9PSBudWxsKVxyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblxyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2UocGFja2V0KTtcclxuXHRcdGlmICghbW9kYnVzLnBhcnNlRkMxNmNoZWNrZWQocmVzcG9uc2UsIDApKSB7XHJcblx0XHRcdHJldHVybiBSZXN1bHRDb2RlLkZBSUxFRF9TSE9VTERfUkVUUlk7XHJcblx0XHR9XHJcblx0XHRhd2FpdCB1dGlscy5zbGVlcCgxMDApO1xyXG5cclxuXHRcdHJldHVybiBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIFdyaXRlIHRoZSBzZXRwb2ludHMgdG8gdGhlIG1ldGVyXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IGNvbW1hbmRfdHlwZSB0eXBlIG9mIGdlbmVyYXRpb24gY29tbWFuZFxyXG4gICAgICogQHBhcmFtIHtudW1iZXJ9IHNldHBvaW50IHNldHBvaW50IG9mIGdlbmVyYXRpb25cclxuICAgICAqIEBwYXJhbSB7bnVtYmVyfSBzZXRwb2ludDIgZmFjdWx0YXRpdmUsIHNlY29uZCBzZXRwb2ludFxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyB3cml0ZVNldHBvaW50cyhjb21tYW5kX3R5cGUsIHNldHBvaW50LCBzZXRwb2ludDIpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFNldHRpbmcgY29tbWFuZDpcIisgY29tbWFuZF90eXBlICsgXCIsIHNldHBvaW50OiBcIiArIHNldHBvaW50ICsgXCIsIHNldHBvaW50IDI6IFwiICsgc2V0cG9pbnQyKTtcclxuXHRcdGlmIChjb21tYW5kX3R5cGUgPT0gQ29tbWFuZFR5cGUuU0VUX0NvbnRpbnVpdHlUaHJlc2hvbGQpIHtcclxuXHRcdFx0Ly8gTm90IGEgbWV0ZXIgc2V0dGluZyA6IHRoZSBjb250aW51aXR5IGlzIGRlY2lkZWQgYnkgdGhlIGxpYnJhcnksIGZyb20gdGhlIHJlc2lzdGFuY2UgcmVhZC5cclxuXHRcdFx0Ly8gQSB0aHJlc2hvbGQgdGhhdCBjYW5ub3QgYmUgdXNlZCBrZWVwcyB0aGUgcHJldmlvdXMgb25lLlxyXG5cdFx0XHRpZiAoc2VuZWNhTUIudmFsaWRhdGVTZXRwb2ludHMoY29tbWFuZF90eXBlLCBzZXRwb2ludCkgPT0gbnVsbCkge1xyXG5cdFx0XHRcdGJ0U3RhdGUuY29udGludWl0eVRocmVzaG9sZCA9IHNldHBvaW50O1xyXG5cdFx0XHR9XHJcblx0XHRcdHJldHVybiBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0XHR9XHJcblx0XHR2YXIgcGFja2V0cyA9IHNlbmVjYU1CLm1ha2VTZXRwb2ludFJlcXVlc3QoY29tbWFuZF90eXBlLCBzZXRwb2ludCwgc2V0cG9pbnQyKTtcclxuXHJcblx0XHRmb3IoY29uc3QgcCBvZiBwYWNrZXRzKSB7XHJcblx0XHRcdHZhciByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHApO1xyXG5cdFx0XHRpZiAoIW1vZGJ1cy5wYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCAwKSkge1xyXG5cdFx0XHRcdHJldHVybiBSZXN1bHRDb2RlLkZBSUxFRF9TSE9VTERfUkVUUlk7XHJcblx0XHRcdH1cclxuXHRcdH1cclxuXHRcdHJldHVybiBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIENsZWFyIEF2Zy9NaW4vTWF4IHN0YXRpc3RpY3NcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyBjbGVhclN0YXRpc3RpY3MoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZXNldHRpbmcgc3RhdGlzdGljc1wiKTtcclxuXHRcdHZhciBzdGFydEdlbiA9IG1vZGJ1cy5tYWtlRkMxNihtb2RidXMuU0VORUNBX01CX1NMQVZFX0lELCBzZW5lY2FNQi5NU0NSZWdpc3RlcnMuQ01ELCBbQ0xFQVJfQVZHX01JTl9NQVhdKTtcclxuXHRcdHZhciByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHN0YXJ0R2VuKTtcclxuXHRcdGlmICghbW9kYnVzLnBhcnNlRkMxNmNoZWNrZWQocmVzcG9uc2UsIDEpKSB7XHJcblx0XHRcdHJldHVybiBSZXN1bHRDb2RlLkZBSUxFRF9OT19SRVRSWTtcclxuXHRcdH1cclxuXHRcdC8vIFRoZSBtZXRlciBjbGVhcnMgdGhlbSBpbiBpdHMgbWFpbiBsb29wLCBhZnRlciBpdCBoYXMgYW5zd2VyZWQgOiBtZWFzdXJlZCBiZXR3ZWVuIDI1MCBhbmQgMzYwIG1zXHJcblx0XHQvLyBvbiBmaXJtd2FyZSAxLjAuMC40My4gV2l0aG91dCB0aGlzIHdhaXQsIHRoZSBtZWFzdXJlIHJlYWQgbmV4dCBzdGlsbCBob2xkcyB0aGUgb2xkIG1pbmltdW0gYW5kIG1heGltdW0uXHJcblx0XHRhd2FpdCB1dGlscy5zbGVlcChTVEFUSVNUSUNTX0NMRUFSX0RFTEFZX01TKTtcclxuXHRcdHJldHVybiBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIEJlZ2lucyB0aGUgcHVsc2UgZ2VuZXJhdGlvblxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7UmVzdWx0Q29kZX0gcmVzdWx0IG9mIHRoZSBvcGVyYXRpb25cclxuICAgICAqL1xyXG5cdGFzeW5jIHN0YXJ0UHVsc2VHZW4oKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRTdGFydGluZyBwdWxzZSBnZW5lcmF0aW9uXCIpO1xyXG5cdFx0dmFyIHN0YXJ0R2VuID0gbW9kYnVzLm1ha2VGQzE2KG1vZGJ1cy5TRU5FQ0FfTUJfU0xBVkVfSUQsIHNlbmVjYU1CLk1TQ1JlZ2lzdGVycy5HRU5fQ01ELCBbUFVMU0VfQ01ELCAyXSk7IC8vIFN0YXJ0IHdpdGggbG93XHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzdGFydEdlbik7XHJcblx0XHRpZiAoIW1vZGJ1cy5wYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCAyKSkge1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblx0XHR9XHJcblx0XHRyZXR1cm4gUmVzdWx0Q29kZS5TVUNDRVNTO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBCZWdpbnMgdGhlIGZyZXF1ZW5jeSBnZW5lcmF0aW9uXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtSZXN1bHRDb2RlfSByZXN1bHQgb2YgdGhlIG9wZXJhdGlvblxyXG4gICAgICovXHJcblx0YXN5bmMgc3RhcnRGcmVxR2VuKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0U3RhcnRpbmcgZnJlcSBnZW5cIik7XHJcblx0XHR2YXIgc3RhcnRHZW4gPSBtb2RidXMubWFrZUZDMTYobW9kYnVzLlNFTkVDQV9NQl9TTEFWRV9JRCwgc2VuZWNhTUIuTVNDUmVnaXN0ZXJzLkdFTl9DTUQsIFtQVUxTRV9DTUQsIDFdKTsgLy8gc3RhcnQgZ2VuXHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzdGFydEdlbik7XHJcblx0XHRpZiAoIW1vZGJ1cy5wYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCAyKSkge1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblx0XHR9XHJcblx0XHRyZXR1cm4gUmVzdWx0Q29kZS5TVUNDRVNTO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBSZXN0YXJ0cyB0aGUgYXV0byBwb3dlciBvZmYgY291bnRkb3duIG9mIHRoZSBtZXRlci4gSXQgZG9lcyBub3QgZGlzYWJsZSBpdC5cclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyBkaXNhYmxlUG93ZXJPZmYoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHREaXNhYmxpbmcgcG93ZXIgb2ZmXCIpO1xyXG5cdFx0dmFyIHN0YXJ0R2VuID0gbW9kYnVzLm1ha2VGQzE2KG1vZGJ1cy5TRU5FQ0FfTUJfU0xBVkVfSUQsIHNlbmVjYU1CLk1TQ1JlZ2lzdGVycy5DTUQsIFtSRVNFVF9QT1dFUl9PRkZdKTtcclxuXHRcdGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHN0YXJ0R2VuKTtcclxuXHRcdHJldHVybiBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIENoYW5nZXMgdGhlIGN1cnJlbnQgbW9kZSBvbiB0aGUgbWV0ZXJcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHBhcmFtIHtDb21tYW5kVHlwZX0gY29tbWFuZF90eXBlIHRoZSBuZXcgbW9kZSB0byBzZXQgdGhlIG1ldGVyIGluXHJcbiAgICAgKiBAcmV0dXJucyB7UmVzdWx0Q29kZX0gcmVzdWx0IG9mIHRoZSBvcGVyYXRpb25cclxuICAgICAqL1xyXG5cdGFzeW5jIGNoYW5nZU1vZGUoY29tbWFuZF90eXBlKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRTZXR0aW5nIG1ldGVyIG1vZGUgdG8gOlwiICsgY29tbWFuZF90eXBlKTtcclxuXHRcdHZhciBwYWNrZXQgPSBzZW5lY2FNQi5tYWtlTW9kZVJlcXVlc3QoY29tbWFuZF90eXBlKTtcclxuXHRcdGlmIChwYWNrZXQgPT0gbnVsbCkge1xyXG5cdFx0XHRsb2cuZXJyb3IoXCJDb3VsZCBub3QgZ2VuZXJhdGUgbW9kYnVzIHBhY2tldCBmb3IgY29tbWFuZCB0eXBlXCIsIGNvbW1hbmRfdHlwZSk7XHJcblx0XHRcdHJldHVybiBSZXN1bHRDb2RlLkZBSUxFRF9OT19SRVRSWTtcclxuXHRcdH1cclxuXHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShwYWNrZXQpO1xyXG5cclxuXHRcdGlmICghbW9kYnVzLnBhcnNlRkMxNmNoZWNrZWQocmVzcG9uc2UsIDApKSB7XHJcblx0XHRcdGxvZy5lcnJvcihcIk1ldGVyIGRpZCBub3QgY29uZmlybSB0aGUgbW9kZSBjaGFuZ2UgZm9yIGNvbW1hbmQgdHlwZVwiLCBjb21tYW5kX3R5cGUpO1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblx0XHR9XHJcblxyXG5cdFx0dmFyIHJlc3VsdCA9IFJlc3VsdENvZGUuU1VDQ0VTUztcclxuXHJcblx0XHQvLyBTb21lIGNvbW1hbmRzIHJlcXVpcmUgYWRkaXRpb25hbCBjb21tYW5kIHRvIGJlIGdpdmVuIHRvIHdvcmsgcHJvcGVybHksIGFmdGVyIGEgc2xpZ2h0IGRlbGF5XHJcblx0XHRzd2l0Y2ggKGNvbW1hbmRfdHlwZSkge1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5Db250aW51aXR5OlxyXG5cdFx0XHRidFN0YXRlLmNvbnRpbnVpdHkgPSB0cnVlO1xyXG5cdFx0XHRicmVhaztcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1B1bHNlVHJhaW46XHJcblx0XHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMDApO1xyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCB0aGlzLnN0YXJ0UHVsc2VHZW4oKTtcclxuXHRcdFx0YnJlYWs7XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9GcmVxdWVuY3k6XHJcblx0XHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMDApO1xyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCB0aGlzLnN0YXJ0RnJlcUdlbigpO1xyXG5cdFx0XHRicmVhaztcclxuXHRcdH1cclxuXHRcdGlmIChTVEFUSVNUSUNTX01PREVTLmluY2x1ZGVzKGNvbW1hbmRfdHlwZSkpIHtcclxuXHRcdFx0Ly8gQWZ0ZXIgYSBtb2RlIGNoYW5nZSB0aGUgbWV0ZXIgcmVwb3J0cyB3cm9uZyB2YWx1ZXMgZm9yIGEgd2hpbGUgKC0yMjQgViBmb3IgMC44IHMgd2hlbiBlbnRlcmluZyBWLFxyXG5cdFx0XHQvLyBtZWFzdXJlZCBvbiBmaXJtd2FyZSAxLjAuMC40MykgOiB0aGV5IG11c3QgYmUgb3ZlciBiZWZvcmUgdGhlIHN0YXRpc3RpY3MgYXJlIGNsZWFyZWQuXHJcblx0XHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMDApO1xyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCB0aGlzLmNsZWFyU3RhdGlzdGljcygpO1xyXG5cdFx0fVxyXG5cclxuXHRcdGlmIChyZXN1bHQgPT0gUmVzdWx0Q29kZS5TVUNDRVNTKSB7XHJcblx0XHRcdHJlc3VsdCA9IGF3YWl0IHRoaXMuZGlzYWJsZVBvd2VyT2ZmKCk7XHJcblx0XHR9XHJcblxyXG5cdFx0cmV0dXJuIHJlc3VsdDtcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogVXNlZCBpbiBwbGFjZSBvZiBjaGFuZ2VNb2RlIHdoZW4gdGhlIG1ldGVyIGlzIGFscmVhZHkgaW4gdGhlIG1lYXN1cmVtZW50IG1vZGUgb2YgdGhlIGNvbW1hbmQuXHJcbiAgICAgKiBUaGUgbW9kZSBpcyBub3Qgd3JpdHRlbiBhZ2FpbiA6IG9ubHkgd2hhdCBhIG5ldyBjb21tYW5kIGlzIGV4cGVjdGVkIHRvIHJlc2V0IGlzIGRvbmUuXHJcbiAgICAgKiBUaGUgcGF1c2Ugb2YgY2hhbmdlTW9kZSBpcyBub3QgbmVlZGVkLCBzaW5jZSB0aGUgbWV0ZXIgZG9lcyBub3QgY2hhbmdlIGl0cyBtb2RlLlxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBjb21tYW5kX3R5cGUgdGhlIG1lYXN1cmVtZW50IG1vZGUgdGhlIG1ldGVyIGlzIGFscmVhZHkgaW5cclxuICAgICAqIEByZXR1cm5zIHtSZXN1bHRDb2RlfSByZXN1bHQgb2YgdGhlIG9wZXJhdGlvblxyXG4gICAgICovXHJcblx0YXN5bmMga2VlcE1vZGUoY29tbWFuZF90eXBlKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRNZXRlciBhbHJlYWR5IGluIG1vZGUgXCIgKyBjb21tYW5kX3R5cGUgKyBcIiwgbm90IHN3aXRjaGVkXCIpO1xyXG5cdFx0dmFyIHJlc3VsdCA9IFJlc3VsdENvZGUuU1VDQ0VTUztcclxuXHRcdGlmIChTVEFUSVNUSUNTX01PREVTLmluY2x1ZGVzKGNvbW1hbmRfdHlwZSkpIHtcclxuXHRcdFx0cmVzdWx0ID0gYXdhaXQgdGhpcy5jbGVhclN0YXRpc3RpY3MoKTtcclxuXHRcdH1cclxuXHRcdGlmIChyZXN1bHQgPT0gUmVzdWx0Q29kZS5TVUNDRVNTKSB7XHJcblx0XHRcdHJlc3VsdCA9IGF3YWl0IHRoaXMuZGlzYWJsZVBvd2VyT2ZmKCk7XHJcblx0XHR9XHJcblx0XHRyZXR1cm4gcmVzdWx0O1xyXG5cdH1cclxufVxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSB7IFNlbmVjYU1TQyB9OyIsICJcInVzZSBzdHJpY3RcIjtcclxuXHJcbmxldCB0ZXN0VHJhY2VzID0gW1xyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGQ5IDNlIDQwIDgwIDA4IGMyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDAxIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDAyIDAwIDA1IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDczIGNkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDAyIDAwIDA2IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDczIGNkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAxIDU5IDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMzIDY1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDAyIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAyIDE5IDg3XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIDgwIDAwIDM5IDc2IGMwIDAwIDNhIDJmIDYwIDAwIDM5IGVkIDA3IDY3XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIDgwIDAwIDM5IDc2IGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGE0IDA2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIDgwIDAwIDM5IDc2IGMwIDAwIDNhIDJmIDgwIDAwIDM5IDc2IDcxIDBjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDAzIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAzIGQ4IDQ3XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIDJkIDVjIDNjIDg2IDJkIDVjIDNjIDg2IGI2IGQ4IDNjIDRhIGI2IDAzXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIDQ3IDc0IDNjIDExIDJkIDVjIDNjIDg2IDQ3IDc0IDNjIDExIDk2IDJiXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIDg4IDdjIDNiIGY5IDJkIDVjIDNjIDg2IDg4IDdjIDNiIGY5IDA4IDY4XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDA0IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDA0IDk5IDg1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGY0IGUzIGMwIGVhIGY0IGUzIGMwIGVhIGY0IGUzIGMwIGVhIDE1IDhjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGY0IGUzIGMwIGVhIGVjIGU0IGMwIGVhIGY0IGUzIGMwIGVhIDYzIGU2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGY0IGUzIGMwIGVhIGVjIGU0IGMwIGVhIGVjIGU0IGMwIGVhIGQ0IDg3XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGZjIGUzIGMwIGVhIGVjIGU0IGMwIGVhIGZjIGUzIGMwIGVhIDgwIDU5XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGZjIGUzIGMwIGVhIGVjIGU0IGMwIGVhIGY0IGUzIGMwIGVhIDgyIDM5XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDA1IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDI2IDE5IDljXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDA1IDU4IDQ1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDdmIGQyIGMzIDBkIDRhIGVhXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDA2IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDA2IDE4IDQ0XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGQxIDAwIGMzIDc1IGNhIDE5XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDIwIDAwIDgxIDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDMzIGQzIGMzIDc2IDRkIDk5XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDA3IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDA3IGQ5IDg0XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDAwIDkwIGMzIDg3IDcyIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGZlIGI3IGMzIDg2IDMyIGFlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDA4IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDA4IDk5IDgwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGJlIDI3IGMyIGViIGU3IDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGJiIGFkIGMyIGViIGM2IDE4XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDA5IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDA5IDU4IDQwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDFmIGI3IGMyIGQzIGM1IDNkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDQ3IDYzIGMyIGQzIDk2IDY1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDFkIDU1IGMyIGQzIDY0IGIzXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDBhIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDBhIDE4IDQxXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDZiIDVlIGM2IDNlIGNkIGI0XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDYzIDdkIGM2IDNlIDNlIDFlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDBiIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDBiIGQ5IDgxXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDc3IDI5IGNmIDdjIGZjIDVmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDYwIGVmIGNmIDdkIGQ4IDE2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDBjIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDBjIDk4IDQzXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDM0IDUxIGNkIGNlIGU4IGQ3XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGE2IGVhIGNkIGNlIGI0IDRhXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGY5IGVlIGNkIGNkIGE3IDllXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGE1IGJjIGNkIGNlIDU0IDFlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDBkIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDBkIDU5IDgzXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDU0IDc2IGNjIGIwIGM3IDZjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDc4IDAwIDAyIDQ3IGNhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDdjIDZlIGNjIGIwIDRlIGNiXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDBlIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDBlIDE5IDgyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDRmIDQ0IDQ0IDViIDM2IGI2IDQzIGM3IDVmIDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDBmIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDBmIGQ4IDQyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IGYwIDc1IGMzIGIzIDFjIDRlIGMzIGM3IGEyIGY4XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDEwIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDEwIDk5IDhhXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDVkIDZmIDQ0IDViIDNlIGVkIDQzIGM3IDM3IDIyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDExIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDExIDU4IDRhXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IGZiIGIxIDQ1IDJmIDRmIDlhIDQ1IDdkIDFiIDkyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDEyIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDEyIDE4IDRiXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IGM2IGIwIDQ1IDJhIDZkIDAwIGM1IDdkIDRlIDQ4XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDEzIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDEzIGQ5IDhiXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IGZhIGVkIDQ1IDJmIDRlIGZlIDQ1IDdkIDA2IDc4XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDE0IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDE0IDk4IDQ5XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDQyIDdjIDQ0IDYxIDRmIDlhIDQ1IDdkIGE1IDlmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDE1IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDE1IDU5IDg5XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDdmIGMwIGMzIGMwIDg3IDk4IGM1IDcyIDA3IDEzXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDEyIDc3IGMzIGNkIDliIGMxIGM1IDZiIDNjIDIxXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDlkIGU4IGMzIGI3IDEzIGE5IGM1IDc3IDY5IDc3XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDgyIGQwIGMzIGFkIGY2IGQ2IGM1IDdiIGNlIGViXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDU3IDg5IGMzIGQ0IDRiIDE0IGM1IDY3IGQzIDFlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDE3IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDE3IGQ4IDQ4XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDQxIDA2IDQ0IDJlIDI5IDUzIDQzIDQ3IDI2IDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDE4IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDE4IDk4IDRjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IGFjIDJmIGM0IDQ1IDI1IGE1IGMzIDQ3IGU5IDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDE5IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDE5IDU5IDhjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDRmIDkyIDQ0IDJlIDM1IGM2IDQzIDQ3IDY1IDdmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDFhIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDFhIDE5IDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IGFmIDgyIDQzIDY3IDI5IDUzIDQzIDQ3IGIxIDMzXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDFiIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDFiIGQ4IDRkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDQ2IGE3IGM0IDEzIDI1IGE1IGMzIDQ3IDI3IDBkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDFjIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDFjIDk5IDhmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IGNjIDk4IDQzIDY3IDM1IGM2IDQzIDQ3IDViIDczXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDFkIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDFkIDU4IDRmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDcwIGU1IDQzIDlhIDM2IGI2IDQzIGM3IDkwIGJlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDFlIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDFlIDE4IDRlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDA0IDM0IGM3IDA2IDFjIDRlIGMzIGM3IDcxIDE1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDFmIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDFmIGQ5IDhlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDZlIGRmIDQzIDlhIDNlIGVkIDQzIGM3IGY5IDhlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDIwIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDIwIDk5IDllXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IGRmIGVmIDQzIDg5IDM2IGI2IDQzIGM3IGY1IDQ1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDIxIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDIxIDU4IDVlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDZhIDFlIGM1IGRkIDFjIDRlIGMzIGM3IDE4IDgyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDIyIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDIyIDE4IDVmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDgwIDAwIDA0IDQ2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IGU1IGVkIDQzIDg5IDNlIGVkIDQzIGM3IDI2IDVkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDIzIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDIzIGQ5IDlmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDAwIDAwIDA0IDQ3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDdmIDAwIDAxIDAwIDAwIDJjIDAwIDAxIGFkIGNiXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDI0IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDI0IDk4IDVkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGE0IDAwIDAyIDg2IDMwXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDZhIDQ4IDNkIGQ1IDJlIGYzXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDI1IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDI1IDU5IDlkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDk2IDAwIDA0IGE3IGZkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDAwIDAwIDAwIDAwIDAwIDAwIDAwIGViIDc3XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGQyIDAwIDAyIDA0IDAwIDAwIDQwIDgwIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGQyIDAwIDAyIGUyIDI5XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDY1IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY1IDU4IDZkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGQyIDAwIDAyIDY3IGVhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDAwIDAwIDQwIDgwIDUyIDUyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDI4IDk4IDU4XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGQyIDAwIDAyIDA0IDAwIDAwIDQxIDIwIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGQyIDAwIDAyIGUyIDI5XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDY2IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY2IDE4IDZjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGQyIDAwIDAyIDY3IGVhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDAwIDAwIDQxIDIwIDUzIGJhXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDgwIDAwIGY5IDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGQ0IDAwIDAyIDA0IDAwIDAwIDQwIGEwIGIwIDE4XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGQ0IDAwIDAyIDAyIDI4XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDY3IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY3IGQ5IGFjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGQ0IDAwIDAyIDg3IGViXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDAwIDAwIDQxIDIwIDUzIGJhXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGQ0IDAwIDAyIDA0IDcwIGE0IDNmIDlkIDBhIGRhXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGQ0IDAwIDAyIDAyIDI4XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDY4IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY4IDk5IGE4XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGQ0IDAwIDAyIDg3IGViXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDY2IDY2IDQwIDg2IDJjIGM3XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGRjIDAwIDAyIDA0IDY2IDY2IDQwIDg2IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGRjIDAwIDAyIDgzIGVhXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDY5IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY5IDU4IDY4XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGRjIDAwIDAyIDA2IDI5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDY2IDY2IDQwIDg2IDJjIGM3XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDZhIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDZhIDE4IDY5XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDZiIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDZiIGQ5IGE5XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDZjIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDZjIDk4IDZiXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDZlIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDZlIDE5IGFhXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDZkIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDZkIDU5IGFiXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDZmIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDZmIGQ4IDZhXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDcwIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDcwIDk5IGEyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDcxIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDcxIDU4IDYyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGU0IDAwIDAyIDA0IDAwIDAwIDQxIGM4IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGU0IDAwIDAyIDAyIDI3XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDcyIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDcyIDE4IDYzXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGU0IDAwIDAyIDg3IGU0XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDAwIDAwIDQxIGM4IDUzIGY0XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDI3IGQ4IDVjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGNjIGU3IDQwIDgwIGRkIDM1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDc1IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDc1IDU5IGExXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGNkIDc2IDQwIDgwIDhkIDI0XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDc4IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDc4IDk4IDY0XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDdiIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDdiIGQ4IDY1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGM3IDRiIDQwIDgwIDFmIDMwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGNjIDU4IDQwIDgwIGVjIGQxXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDdlIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDdlIDE4IDY2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGNiIGM4IDQwIDgwIGVkIDg4XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDgxIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDgxIDU4IDI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGNhIGE5IDQwIDgwIGJkIGFhXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDg0IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg0IDk4IDI1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGM1IDljIDQwIDgwIGFlIGIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGQ4IDAwIDAyIDA0IDAwIDAwIDQxIGYwIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGQ4IDAwIDAyIGMyIDJiXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDg3IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg3IGQ4IDI0XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGQ4IDAwIDAyIDQ3IGU4XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDAwIDAwIDQxIGYwIDUyIDI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdC8vIE5vdCBjYXB0dXJlZCA6IHNhbWUgYW5zd2VyIGF0IHRoZSByZWdpc3RlciBvZiB0aGUgbG9hZCBjZWxsIHNldHBvaW50ICgyMTQpXHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkNiAwMCAwMiAyNiAyYlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MSBmMCA1MiAyNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCAwOCAwMSA0ZCAwMCAwMCAwMSA0ZSAwMCAwMCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCBhMyBlMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA4OCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwOSAwMCAwMSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMSA0ZCAwMCAwMCAwMSA0ZSAwMCAwMCBkNiA1NFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBhYSBhZiA0MCA4MCA0MyBhYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjNSAwYyA0MCA4MCBhZSA5ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjOSA4OSA0MCA4MCBiYyAyNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjYiAzOSA0MCA4MCBiYyA3YlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjNyBkYiA0MCA4MCAxZiAxZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjNiBiYyA0MCA4MCBhZiAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjNCA3ZCA0MCA4MCBmZiA3YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjMyA1ZSA0MCA4MCAwZiBjNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjOCA2YiA0MCA4MCAxZCBlZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjNiAyYyA0MCA4MCBhZiAxM1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBlNCAwMCAwMiAwNCAwMCAwMCA0MSBmMCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBlNCAwMCAwMiAwMiAyN1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjMiBjZSA0MCA4MCAwZSAxNVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjMCAwMCAwMiAwNCAwMCAwMCA0MSAyMCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjMCAwMCAwMiA0MiAyY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA3ZCA0MSA0MCA3NyA1YiBhY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCBkMyA2N1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCBhMyBlMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA4OCA5MCBiOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwOSAwMCAwMSBkMCBkZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNiA4NCA4OVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwNiAwMCAwMCAwMCAwNyAwMCAwMCAzYyBiNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBmYyAwMCAwMiAwNCAwMCA2NCAwMCAwMCBjMyBjMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBmYyAwMCAwMiA4MiAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCAwOCAwMCAyOCAwMCAwMCAwMCAyOCAwMCAwMCAyYyBhY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCBhMyBlMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA4OSA1MSA3OVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwOSAwMCAwMiA5MCBkY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNiA4NCA4OVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAyOCAwMCAwMCAwMCAyOCAwMCAwMCBjMyA3ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAyOCAwMCAwMCAwMCAyOCAwMCAwMCBjMyA3ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAyOCAwMCAwMCAwMCAyOCAwMCAwMCBjMyA3ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAyOCAwMCAwMCAwMCAyOCAwMCAwMCBjMyA3ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAyOCAwMCAwMCAwMCAyOCAwMCAwMCBjMyA3ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAyOCAwMCAwMCAwMCAyOCAwMCAwMCBjMyA3ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAyOCAwMCAwMCAwMCAyOCAwMCAwMCBjMyA3ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAyOCAwMCAwMCAwMCAyOCAwMCAwMCBjMyA3ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAyOCAwMCAwMCAwMCAyOCAwMCAwMCBjMyA3ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA0MSBjOSA0MCA3NyBkNyBkNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA0MSBjOSA0MCA3NyBkNyBkNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA0MCBhOSA0MCA3NyBkNiAzNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA0MSBjOSA0MCA3NyBkNyBkNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA0MCBhOSA0MCA3NyBkNiAzNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZiA4YiA0MCA3NyA2ZiBlYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZSA2YiA0MCA3NyA2ZiBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZSA2YiA0MCA3NyA2ZiBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZCA0YyA0MCA3NyBkZiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYyAyZSA0MCA3NyA3ZiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYiAwZSA0MCA3NyA3ZiAzM1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwMSA1YSA5NFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNSBjNCA4OFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNiA4NCA4OVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMSA1OSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMyA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMSA1OSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMyA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMSA1OSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMyA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMSA1OSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMyA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMSA1OSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMyA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMSA1OSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMyA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMSA1OSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMyA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMSA1OSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMyA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMSA1OSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMyA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMSAwOCAwMCAwMiAwNCAwMCAwMCAwMCAwMCA4MSAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMSAwOCAwMCAwMiBjMiAyZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMSAwNiAwMCAwMiAwNCBhMSAyZiAzZSBiZCBjMiA5MVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMSAwNiAwMCAwMiBhMyBlZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBmYyAwMCAwMiAwNCAwMCAwYSAwMCAwMCBhMiAxY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBmYyAwMCAwMiA4MiAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCAwOCAwMCA2NCAwMCAwMCAwMCA2NCAwMCAwMCA2MCBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCBhMyBlMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA4OSA1MSA3OVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwOSAwMCAwMiA5MCBkY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNiA4NCA4OVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCA2NCAwMCAwMCAwMCA2NCAwMCAwMCA4ZiA2ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCA2NCAwMCAwMCAwMCA2NCAwMCAwMCA4ZiA2ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCA2NCAwMCAwMCAwMCA2NCAwMCAwMCA4ZiA2ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCA2NCAwMCAwMCAwMCA2NCAwMCAwMCA4ZiA2ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCAwOCAwMyBlOCAwMCAwMCAwMyBlOCAwMCAwMCBhYyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCBhMyBlMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA4OCA5MCBiOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwOSAwMCAwMSBkMCBkZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNiA4NCA4OVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMyBlOCAwMCAwMCAwMyBlOCAwMCAwMCA0MyAxY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMyBlOCAwMCAwMCAwMyBlOCAwMCAwMCA0MyAxY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMyBlOCAwMCAwMCAwMyBlOCAwMCAwMCA0MyAxY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMyBlOCAwMCAwMCAwMyBlOCAwMCAwMCA0MyAxY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMyBlOCAwMCAwMCAwMyBlOCAwMCAwMCA0MyAxY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMyBlOCAwMCAwMCAwMyBlOCAwMCAwMCA0MyAxY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBlZiBlMSA0MCA3NiBiNiBmNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwMyBkYiA1NVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCAwOCAwNyBkMCAwMCAwMCAwNyBkMCAwMCAwMCA5NCAwMFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCBhMyBlMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2NyBkMSAzNVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwOSAwMCAwMSBkMCBkZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNiA4NCA4OVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwNyBkMCAwMCAwMCAwNyBkMCAwMCAwMCA3YiBkMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwNyBkMCAwMCAwMCAwNyBkMCAwMCAwMCA3YiBkMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwNyBkMCAwMCAwMCAwNyBkMCAwMCAwMCA3YiBkMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwNyBkMCAwMCAwMCAwNyBkMCAwMCAwMCA3YiBkMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwNyBkMCAwMCAwMCAwNyBkMCAwMCAwMCA3YiBkMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OCA5OCAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwNyBkMCAwMCAwMCAwNyBkMCAwMCAwMCA3YiBkMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBmYyAwMCAwMiAwNCAwMCAwNSAwMCAwMCA5MiAxZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBmYyAwMCAwMiA4MiAyMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCAwOCAyMCA4ZCAwMCAwMCAyMCA4ZSAwMCAwMCAzMCA1ZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBmZSAwMCAwNCBhMyBlMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA4OSA1MSA3OVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwOSAwMCAwMiA5MCBkY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNiA4NCA4OVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAyMCA4ZCAwMCAwMCAyMCA4ZSAwMCAwMCBkZiA4Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAyMCA4ZCAwMCAwMCAyMCA4ZSAwMCAwMCBkZiA4Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAyMCA4ZCAwMCAwMCAyMCA4ZSAwMCAwMCBkZiA4Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAyMCA4ZCAwMCAwMCAyMCA4ZSAwMCAwMCBkZiA4Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAyMCA4ZCAwMCAwMCAyMCA4ZSAwMCAwMCBkZiA4Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAyMCA4ZCAwMCAwMCAyMCA4ZSAwMCAwMCBkZiA4Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4OSA1OSBlMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBmZSAwMCAwNCAyNiAyMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAyMCA4ZCAwMCAwMCAyMCA4ZSAwMCAwMCBkZiA4Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyNCA5YiA0ZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNiA4NCA4OVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNCA5OCA1ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhNCAwMCAwMiA4NiAzMFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCA1YyAzZSAxMSA3MiA0Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNCA5OCA1ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhNCAwMCAwMiA4NiAzMFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCA1YyAzZSAxMSA3MiA0Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNCA5OCA1ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhNCAwMCAwMiA4NiAzMFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCA1YyAzZSAxMSA3MiA0Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNCA5OCA1ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhNCAwMCAwMiA4NiAzMFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCA1YyAzZSAxMSA3MiA0Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNCA5OCA1ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhNCAwMCAwMiA4NiAzMFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCA1YyAzZSAxMSA3MiA0Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCA5YSBiZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyNSA1YSA4ZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2YSAwMCAwMSBhNyBjZVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiA1MSAxMCBhNCAxYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1YiBjYSA0MCA2OSBhMCBjNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBlYSA3NyA0MCA2OCBkNiAxZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBlZCBkNCA0MCA2OCAyNyA0OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBmMCAxMyA0MCA2OCA5MCBkOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBmMyA3MSA0MCA2OCAzMSA0M1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBmMiA1MSA0MCA2OCAzMSA3NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBlZSBmNCA0MCA2OCAyNiBjNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBlYyBiNiA0MCA2OCA4NyA2YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBlOCAzOCA0MCA2OCBlNiA3MVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBlYiA5NSA0MCA2OCA3NyBkNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBmMSAzMSA0MCA2OCAzMSAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzYiA0MCA0MCA2OSA5ZiAyY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBlOSA1NyA0MCA2OCBkNyA5MFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBlNyAxYSA0MCA2OCA0NSA2ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBkMCBhOCA0MCA2OCBlYiAzY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBkOCA4MyA0MCA2OCA5OSA1NFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBkYSBlOCAzYyAwNSBhZiA3MSAzYyAyNiBhZiA3MSAzYyAyNiAxNSBmZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBkYSBlOCAzYyAwNSBhZiA3MSAzYyAyNiA5NCBkZiAzYyAyMiA3OCBmOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBkYSBlOCAzYyAwNSA0YyBlMiAzYyBjOCA0YyBlMiAzYyBjOCA1NyA1OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBkYSBlOCAzYyAwNSA5MyBlYyAzZSA0YyA5MyBlYyAzZSA0YyA1ZiA2Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBkYSBlOCAzYyAwNSA1OSBkZiAzZiBhNiA1OSBkZiAzZiBhNiA4NyA4ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBkYSBlOCAzYyAwNSA1OSBkZiAzZiBhNiAwYSBjNCAzZiA2MSBhNyA1ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBkYSBlOCAzYyAwNSA1OSBkZiAzZiBhNiBjMiBjOSAzYyA3OCBjOSBjNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA3NSAyZSAzYiAwZCA1OSBkZiAzZiBhNiA3NSAyZSAzYiAwZCAzZSBkNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA3NSAyZSAzYiAwZCA1OSBkZiAzZiBhNiAzMyBkOSAzZCA4NiBkOSBhYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA3NSAyYyAzYiAwZCA1OSBkZiAzZiBhNiA3NSAyYyAzYiAwZCA5NCBhZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA3NSAyYyAzYiAwZCA3NSAyYyAzYiAwZCA3NSAyYyAzYiAwZCA3MSBiMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyAxNSBjZSAzYSBmYSA3NSAyYyAzYiAwZCAxNSBjZSAzYSBmYSAyMCA5YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyAxNSBjZSAzYSBmYSA3NSAyYyAzYiAwZCA3NSAyYyAzYiAwZCBkZSBiYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyAzNSBhMCBiYyA4OCAxMyBhMiAzZSA3NCAxMyBhMiAzZSA3NCBjNyAzZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyAzNSBhMCBiYyA4OCA1OSBkZiAzZiBhNiA1OSBkZiAzZiBhNiA1MCA3YlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyAzNSBhMCBiYyA4OCA1OSBkZiAzZiBhNiBlYyA0ZCAzZCA4ZSBkNiBlNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyAzNSBhMCBiYyA4OCA1OSBkZiAzZiBhNiA3NSAyYyAzYiAwZCBlYiBhN1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiAwNCAwMCAwMCA0MiBjOCBiMSAzMFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiA4MyBlYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiAwNCAwMCAwMCA0MyA0OCBiMSAwMFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiA4MyBlYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiAwNCAwMCAwMCA0MyA5NiAzMSA1OFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiA4MyBlYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiAwNCAwMCAwMCAwMCAwMCA4MCAwNlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiA4MyBlYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiAwNCAwMCAwMCA0MiA0OCBiMCA5MFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiA4MyBlYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2YSAxMCBmMFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkYyAwMCAwMiAwNiAyOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MiBjOCA1MyAwNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkYyAwMCAwMiAwNiAyOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MyA0OCA1MyAzNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkYyAwMCAwMiAwNiAyOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MyA5NiBkMyA2Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkYyAwMCAwMiAwNiAyOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCAwMCAwMCA2MiAzMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkYyAwMCAwMiAwNiAyOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MiA0OCA1MiBhNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1NiAyZSA0MCA2OSBlMiA1ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBkMiBlNyA0MCA2OCBkYiA1M1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBkNCAwNSA0MCA2OCA3YiBlZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBkZiAzZSA0MCA2OCAwOCAwNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBkNyA2NCA0MCA2OCAyYSA3N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA0OCBiNyA0MCA2OSAzNCA1YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwNCA5YSA5N1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwMiAxYSA5NVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwNiAxYiA1NlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwZSAxYSA5MFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxMCA5YSA5OFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxNyBkYiA1YVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyMyBkYSA4ZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA0NCAyNCBjMCBlYiAzYyAyNSBjMCBlYiA0NCAyNCBjMCBlYiA3YyA5MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyAzNCAyNSBjMCBlYiAzNCAyNSBjMCBlYiAzNCAyNSBjMCBlYiA3MyBiN1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA0NCAyNCBjMCBlYiA0NCAyNCBjMCBlYiA0NCAyNCBjMCBlYiA2YSBkMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzOSAxZSBjMCAwMCAzOSAxZSBjMCAwMCAzOSAxZSBkNiAyOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzOSAxZSBjMCAwMCAzOSAxZSBjOCAwMCAzYSAxOSA5NSA3YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyAxOSBiNiAzYyAzNyAxOSBiNiAzYyAzNyAxOSBiNiAzYyAzNyBmYyAxYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyAxOSBiNiAzYyAzNyA0ZSBkOCAzYyAzZiAxOSBiNiAzYyAzNyBkNiBjNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBiOSAzMiBjMyBjNSA3NiAwMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA4NCAzMSBjMyBjNiBjYiBhZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjOCAyOSBjMyBjNiA1ZCAzOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA2ZiA1YyA0NCA1YiA0OSA1MiA0MyBjNyA5YyBiY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA3YSAxOSA0NCA1YiA0ZiA4YyA0MyBjNyAyOSBmOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA1MCA2NiA0NCAyZSAzNiA3YyA0MyA0NyBiMCA1ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3MiAwMCAwNCBlNyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAzZiA2ZCA0MCBiMCAxZCBjNSBjMCBlYiA1ZCBlMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhNCAwMCAwMiA4NiAzMFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBhMiA0ZCAzZSA0NCBjMSBjZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBlYSBhMiA0MCA2NyA4NyBlMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBiMyA3YiA0MCA2OCAwNCA4MVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2YiBhYyA0MCA2OCA4ZSAxOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBmYSAyYiA0MCA2OCAxMiBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAxYSBiNSA0MCA2OSA4NSAyMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzZSA5ZSA0MCA2OSBmZiBkYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAyYSA2YyA0MCA2OSA1YiBkOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2YSAwMCAwMSBhNyBjZVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiA1MCAxMCBhNSA4YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1MyBhNiAzYSBlMCA4MCA3ZFwiXHJcblx0fVxyXG5dO1xyXG5cclxuZnVuY3Rpb24gdW5pcUJ5KGEsIGtleSkge1xyXG5cdHZhciBzZWVuID0ge307XHJcblx0cmV0dXJuIGEuZmlsdGVyKGZ1bmN0aW9uIChpdGVtKSB7XHJcblx0XHR2YXIgayA9IGtleShpdGVtKTtcclxuXHRcdHJldHVybiBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwoc2VlbiwgaykgPyBmYWxzZSA6IChzZWVuW2tdID0gdHJ1ZSk7XHJcblx0fSk7XHJcbn1cclxuXHJcbmZ1bmN0aW9uIHNhbWVNZXNzYWdlKHRyYWNlKSB7XHJcblx0cmV0dXJuIHRyYWNlW1wicmVxdWVzdFwiXSArIFwiIC0+IFwiICsgdHJhY2VbXCJhbnN3ZXJcIl07XHJcbn1cclxuXHJcbmZ1bmN0aW9uIEdldEpzb25UcmFjZXMoKSB7XHJcblx0dGVzdFRyYWNlcyA9IHVuaXFCeSh0ZXN0VHJhY2VzLCBzYW1lTWVzc2FnZSk7XHJcblx0cmV0dXJuIEpTT04uc3RyaW5naWZ5KHRlc3RUcmFjZXMpO1xyXG59XHJcblxyXG5tb2R1bGUuZXhwb3J0cyA9IHsgdGVzdFRyYWNlcywgR2V0SnNvblRyYWNlcyB9OyIsICJcInVzZSBzdHJpY3RcIjtcclxuXHJcbi8qKlxyXG4gKiAgQmx1ZXRvb3RoIGhhbmRsaW5nIG1vZHVsZSwgaW5jbHVkaW5nIG1haW4gc3RhdGUgbWFjaGluZSBsb29wLlxyXG4gKiAgVGhpcyBtb2R1bGUgaW50ZXJhY3RzIHdpdGggYnJvd3NlciBmb3IgYmx1ZXRvb3RoIGNvbXVuaWNhdGlvbnMgYW5kIHBhaXJpbmcsIGFuZCB3aXRoIFNlbmVjYU1TQyBvYmplY3QuXHJcbiAqL1xyXG5cclxudmFyIEFQSVN0YXRlID0gcmVxdWlyZShcIi4vY2xhc3Nlcy9BUElTdGF0ZVwiKTtcclxudmFyIGxvZyA9IHJlcXVpcmUoXCJsb2dsZXZlbFwiKTtcclxudmFyIGNvbnN0YW50cyA9IHJlcXVpcmUoXCIuL2NvbnN0YW50c1wiKTtcclxudmFyIHV0aWxzID0gcmVxdWlyZShcIi4vdXRpbHNcIik7XHJcbnZhciBzZW5lY2FNb2R1bGUgPSByZXF1aXJlKFwiLi9jbGFzc2VzL1NlbmVjYU1TQ1wiKTtcclxudmFyIHNlbmVjYU1CID0gcmVxdWlyZShcIi4vc2VuZWNhTW9kYnVzXCIpO1xyXG52YXIgbW9kYnVzID0gcmVxdWlyZShcIi4vbW9kYnVzUnR1XCIpO1xyXG52YXIgdGVzdERhdGEgPSByZXF1aXJlKFwiLi9tb2RidXNUZXN0RGF0YVwiKTtcclxuXHJcbnZhciBidFN0YXRlID0gQVBJU3RhdGUuYnRTdGF0ZTtcclxudmFyIFN0YXRlID0gY29uc3RhbnRzLlN0YXRlO1xyXG52YXIgQ29tbWFuZFR5cGUgPSBjb25zdGFudHMuQ29tbWFuZFR5cGU7XHJcbnZhciBSZXN1bHRDb2RlID0gY29uc3RhbnRzLlJlc3VsdENvZGU7XHJcbnZhciBzaW11bGF0aW9uID0gZmFsc2U7XHJcbnZhciBzaW11bGF0ZWRGbGFncyA9IDB4MDAwMTsgLy8gbWFpbiBmbGFncyBvZiB0aGUgc2ltdWxhdGVkIG1ldGVyXHJcbnZhciBsb2dnaW5nID0gZmFsc2U7XHJcblxyXG5jb25zdCBSRVNQT05TRV9USU1FT1VUX01TID0gNTAwMDsgLy8gR2l2ZSB1cCB3YWl0aW5nIGZvciBhIG1vZGJ1cyBhbnN3ZXIgYWZ0ZXIgdGhpcyBkZWxheVxyXG5jb25zdCBNQVhfQ09NTUFORF9BVFRFTVBUUyA9IDM7IC8vIEEgZmFpbGluZyBjb21tYW5kIGlzIHJlcG9ydGVkIGluIGVycm9yIGFmdGVyIHRoaXMgbnVtYmVyIG9mIGF0dGVtcHRzXHJcbmNvbnN0IE1BWF9SRUZSRVNIX0FUVEVNUFRTID0gMzsgLy8gUmVhZGluZ3Mgb2YgdGhlIG1ldGVyIHN0YXRlIGFmdGVyIGEgY29tbWFuZCwgYmVmb3JlIGdpdmluZyB1cFxyXG5jb25zdCBOT1RJRklDQVRJT05TX1RJTUVPVVRfTVMgPSAzMDAwOyAvLyBEbyBub3Qgd2FpdCBsb25nZXIgZm9yIHRoZSBicm93c2VyIHRvIGNvbmZpcm0gbm90aWZpY2F0aW9uc1xyXG52YXIgZmFpbGVkQ29tbWFuZCA9IG51bGw7IC8vIExhc3QgY29tbWFuZCB3aGljaCBmYWlsZWQsIGFuZCBob3cgbWFueSB0aW1lc1xyXG52YXIgZmFpbGVkQXR0ZW1wdHMgPSAwO1xyXG52YXIgZW5kUGF1c2UgPSBudWxsOyAvLyBFbmRzIHRoZSBwYXVzZSBvZiB0aGUgc3RhdGUgbWFjaGluZSBiZXR3ZWVuIHR3byB0aWNrcywgd2hpbGUgaXQgd2FpdHNcclxuLypcclxuICogQmx1ZXRvb3RoIGNvbnN0YW50c1xyXG4gKi9cclxuY29uc3QgQmx1ZVRvb3RoTVNDID0ge1xyXG5cdFNlcnZpY2VVdWlkOiBcIjAwMDNjZGQwLTAwMDAtMTAwMC04MDAwLTAwODA1ZjliMDEzMVwiLCAvLyBibHVldG9vdGggbW9kYnVzIFJUVSBzZXJ2aWNlIGZvciBTZW5lY2EgTVNDXHJcblx0TW9kYnVzQW5zd2VyVXVpZDogXCIwMDAzY2RkMS0wMDAwLTEwMDAtODAwMC0wMDgwNWY5YjAxMzFcIiwgICAgIC8vIG1vZGJ1cyBSVFUgYW5zd2Vyc1xyXG5cdE1vZGJ1c1JlcXVlc3RVdWlkOiBcIjAwMDNjZGQyLTAwMDAtMTAwMC04MDAwLTAwODA1ZjliMDEzMVwiICAgIC8vIG1vZGJ1cyBSVFUgcmVxdWVzdHNcclxufTtcclxuXHJcblxyXG5jb25zdCBBTlNXRVJfUEFSVElBTCA9IDA7IC8vIG1vcmUgYnl0ZXMgYXJlIGV4cGVjdGVkXHJcbmNvbnN0IEFOU1dFUl9DT01QTEVURSA9IDE7IC8vIGNhbiBiZSByZXR1cm5lZCB0byB0aGUgY2FsbGVyXHJcbmNvbnN0IEFOU1dFUl9GT1JFSUdOID0gMjsgLy8gY29tcGxldGUsIGJ1dCBpdCBhbnN3ZXJzIGFub3RoZXIgcmVxdWVzdFxyXG5cclxuLyoqXHJcbiAqIENoZWNrcyB3aGF0IGhhcyBiZWVuIHJlY2VpdmVkIHNvIGZhciBhZ2FpbnN0IHRoZSByZXF1ZXN0IHNlbnQuXHJcbiAqIEFuIGFuc3dlciBtYXkgY29tZSBpbiBzZXZlcmFsIG5vdGlmaWNhdGlvbnMsIG9yIGJlbG9uZyB0byBhbiBlYXJsaWVyIHJlcXVlc3Qgd2hpY2ggdGltZWQgb3V0LlxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBjb21tYW5kIG1vZGJ1cyBSVFUgcmVxdWVzdCBzZW50XHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IHJlc3BvbnNlIGJ5dGVzIHJlY2VpdmVkIHNvIGZhclxyXG4gKiBAcmV0dXJucyB7bnVtYmVyfSBBTlNXRVJfUEFSVElBTCwgQU5TV0VSX0NPTVBMRVRFIG9yIEFOU1dFUl9GT1JFSUdOXHJcbiAqL1xyXG5mdW5jdGlvbiBjaGVja0Fuc3dlcihjb21tYW5kLCByZXNwb25zZSkge1xyXG5cdGNvbnN0IHJlcSA9IG5ldyBVaW50OEFycmF5KGNvbW1hbmQpO1xyXG5cdGNvbnN0IGFucyA9IG5ldyBVaW50OEFycmF5KHJlc3BvbnNlKTtcclxuXHJcblx0aWYgKGFucy5sZW5ndGggPCAzKVxyXG5cdFx0cmV0dXJuIEFOU1dFUl9QQVJUSUFMO1xyXG5cclxuXHRjb25zdCBmYyA9IGFuc1sxXTtcclxuXHRpZiAoYW5zWzBdICE9IHJlcVswXSB8fCAoZmMgIT0gMyAmJiBmYyAhPSAxNikpIHtcclxuXHRcdC8vIFdyb25nIHNsYXZlLCBtb2RidXMgZXhjZXB0aW9uIG9yIHVuZXhwZWN0ZWQgY29udGVudCA6IHRoZSBwYXJzZXJzIHdpbGwgcmVwb3J0IGl0XHJcblx0XHRyZXR1cm4gQU5TV0VSX0NPTVBMRVRFO1xyXG5cdH1cclxuXHRpZiAoZmMgIT0gcmVxWzFdKVxyXG5cdFx0cmV0dXJuIEFOU1dFUl9GT1JFSUdOO1xyXG5cclxuXHRpZiAoZmMgPT0gMykge1xyXG5cdFx0Y29uc3QgcmVnaXN0ZXJzID0gKHJlcVs0XSA8PCA4KSArIHJlcVs1XTtcclxuXHRcdGlmIChhbnNbMl0gIT0gcmVnaXN0ZXJzICogMilcclxuXHRcdFx0cmV0dXJuIEFOU1dFUl9GT1JFSUdOO1xyXG5cdFx0cmV0dXJuIChhbnMubGVuZ3RoID49IDUgKyBhbnNbMl0pID8gQU5TV0VSX0NPTVBMRVRFIDogQU5TV0VSX1BBUlRJQUw7XHJcblx0fVxyXG5cclxuXHQvLyBGQzE2IGFuc3dlcnMgcmVwZWF0IHRoZSBhZGRyZXNzIGFuZCB0aGUgbnVtYmVyIG9mIHJlZ2lzdGVycyBvZiB0aGUgcmVxdWVzdFxyXG5cdGZvciAodmFyIGkgPSAyOyBpIDwgTWF0aC5taW4oYW5zLmxlbmd0aCwgNik7IGkrKykge1xyXG5cdFx0aWYgKGFuc1tpXSAhPSByZXFbaV0pXHJcblx0XHRcdHJldHVybiBBTlNXRVJfRk9SRUlHTjtcclxuXHR9XHJcblx0cmV0dXJuIChhbnMubGVuZ3RoID49IDgpID8gQU5TV0VSX0NPTVBMRVRFIDogQU5TV0VSX1BBUlRJQUw7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBTZW5kIHRoZSBtZXNzYWdlIHVzaW5nIEJsdWV0b290aCBhbmQgd2FpdCBmb3IgYW4gYW5zd2VyXHJcbiAqIE1heSB0aHJvdyBNb2RidXNFcnJvciBpZiB0aGUgbWV0ZXIgZG9lcyBub3QgYW5zd2VyIGluIHRpbWVcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gY29tbWFuZCBtb2RidXMgUlRVIHBhY2tldCB0byBzZW5kXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gdGhlIG1vZGJ1cyBSVFUgYW5zd2VyXHJcbiAqL1xyXG5hc3luYyBmdW5jdGlvbiBTZW5kQW5kUmVzcG9uc2UoY29tbWFuZCkge1xyXG5cclxuXHRpZiAoY29tbWFuZCA9PSBudWxsKVxyXG5cdFx0cmV0dXJuIG51bGw7XHJcblxyXG5cdGxvZy5kZWJ1ZyhcIj4+IFwiICsgdXRpbHMuYnVmMmhleChjb21tYW5kKSk7XHJcblxyXG5cdGJ0U3RhdGUucmVzcG9uc2UgPSBudWxsO1xyXG5cdGJ0U3RhdGUuc3RhdHNbXCJyZXF1ZXN0c1wiXSsrO1xyXG5cclxuXHR2YXIgc3RhcnRUaW1lID0gbmV3IERhdGUoKS5nZXRUaW1lKCk7XHJcblx0aWYgKHNpbXVsYXRpb24pIHtcclxuXHRcdGJ0U3RhdGUucmVzcG9uc2UgPSBmYWtlUmVzcG9uc2UoY29tbWFuZCk7XHJcblx0XHRhd2FpdCB1dGlscy5zbGVlcCg1KTtcclxuXHR9XHJcblx0ZWxzZSB7XHJcblx0XHRhd2FpdCBidFN0YXRlLmNoYXJXcml0ZS53cml0ZVZhbHVlV2l0aG91dFJlc3BvbnNlKGNvbW1hbmQpO1xyXG5cdFx0d2hpbGUgKGJ0U3RhdGUuc3RhdGUgPT0gU3RhdGUuTUVURVJfSU5JVElBTElaSU5HIHx8XHJcblx0XHRcdGJ0U3RhdGUuc3RhdGUgPT0gU3RhdGUuQlVTWSkge1xyXG5cdFx0XHRpZiAoYnRTdGF0ZS5yZXNwb25zZSAhPSBudWxsKSB7XHJcblx0XHRcdFx0dmFyIHN0YXR1cyA9IGNoZWNrQW5zd2VyKGNvbW1hbmQsIGJ0U3RhdGUucmVzcG9uc2UpO1xyXG5cdFx0XHRcdGlmIChzdGF0dXMgPT0gQU5TV0VSX0NPTVBMRVRFKSBicmVhaztcclxuXHRcdFx0XHRpZiAoc3RhdHVzID09IEFOU1dFUl9GT1JFSUdOKSB7XHJcblx0XHRcdFx0XHRsb2cud2FybihcIklnbm9yaW5nIGFuIGFuc3dlciB0byBhbm90aGVyIHJlcXVlc3Q6IFwiICsgdXRpbHMuYnVmMmhleChidFN0YXRlLnJlc3BvbnNlKSk7XHJcblx0XHRcdFx0XHRidFN0YXRlLnJlc3BvbnNlID0gbnVsbDtcclxuXHRcdFx0XHR9XHJcblx0XHRcdH1cclxuXHRcdFx0aWYgKG5ldyBEYXRlKCkuZ2V0VGltZSgpIC0gc3RhcnRUaW1lID4gUkVTUE9OU0VfVElNRU9VVF9NUykge1xyXG5cdFx0XHRcdHRocm93IG5ldyBtb2RidXMuTW9kYnVzRXJyb3IoXCJObyBhbnN3ZXIgZnJvbSBtZXRlciBhZnRlciBcIiArIFJFU1BPTlNFX1RJTUVPVVRfTVMgKyBcIiBtc1wiLCAwKTtcclxuXHRcdFx0fVxyXG5cdFx0XHRhd2FpdCBuZXcgUHJvbWlzZShyZXNvbHZlID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgMzUpKTtcclxuXHRcdH1cclxuXHR9XHJcblxyXG5cdHZhciBlbmRUaW1lID0gbmV3IERhdGUoKS5nZXRUaW1lKCk7XHJcblxyXG5cdHZhciBhbnN3ZXIgPSBidFN0YXRlLnJlc3BvbnNlPy5zbGljZSgpO1xyXG5cdGJ0U3RhdGUucmVzcG9uc2UgPSBudWxsO1xyXG5cclxuXHQvLyBMb2cgdGhlIHBhY2tldHNcclxuXHRpZiAobG9nZ2luZykge1xyXG5cdFx0dmFyIHBhY2tldCA9IHsgXCJyZXF1ZXN0XCI6IHV0aWxzLmJ1ZjJoZXgoY29tbWFuZCksIFwiYW5zd2VyXCI6IHV0aWxzLmJ1ZjJoZXgoYW5zd2VyKSB9O1xyXG5cdFx0dmFyIHBhY2tldHMgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oXCJNb2RidXNSVFV0cmFjZVwiKTtcclxuXHRcdGlmIChwYWNrZXRzID09IG51bGwpIHtcclxuXHRcdFx0cGFja2V0cyA9IFtdOyAvLyBpbml0aWFsaXplIGFycmF5XHJcblx0XHR9XHJcblx0XHRlbHNlIHtcclxuXHRcdFx0cGFja2V0cyA9IEpTT04ucGFyc2UocGFja2V0cyk7IC8vIFJlc3RvcmUgdGhlIGpzb24gcGVyc2lzdGVkIG9iamVjdFxyXG5cdFx0fVxyXG5cdFx0cGFja2V0cy5wdXNoKHBhY2tldCk7IC8vIEFkZCB0aGUgbmV3IG9iamVjdFxyXG5cdFx0d2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFwiTW9kYnVzUlRVdHJhY2VcIiwgSlNPTi5zdHJpbmdpZnkocGFja2V0cykpO1xyXG5cdH1cclxuXHJcblx0YnRTdGF0ZS5zdGF0c1tcInJlc3BvbnNlVGltZVwiXSA9IE1hdGgucm91bmQoKDEuMCAqIGJ0U3RhdGUuc3RhdHNbXCJyZXNwb25zZVRpbWVcIl0gKiAoYnRTdGF0ZS5zdGF0c1tcInJlc3BvbnNlc1wiXSAlIDUwMCkgKyAoZW5kVGltZSAtIHN0YXJ0VGltZSkpIC8gKChidFN0YXRlLnN0YXRzW1wicmVzcG9uc2VzXCJdICUgNTAwKSArIDEpKTtcclxuXHRidFN0YXRlLnN0YXRzW1wibGFzdFJlc3BvbnNlVGltZVwiXSA9IE1hdGgucm91bmQoZW5kVGltZSAtIHN0YXJ0VGltZSkgKyBcIiBtc1wiO1xyXG5cdGJ0U3RhdGUuc3RhdHNbXCJyZXNwb25zZXNcIl0rKztcclxuXHJcblx0cmV0dXJuIGFuc3dlcjtcclxufVxyXG5cclxubGV0IHNlbmVjYU1TQyA9IG5ldyBzZW5lY2FNb2R1bGUuU2VuZWNhTVNDKFNlbmRBbmRSZXNwb25zZSk7XHJcblxyXG4vLyBTdGF0ZSByZWFjaGVkIGJ5IGVhY2ggc3RlcCBvZiB0aGUgY29ubmVjdGlvbiB3aGVuIGl0IHN1Y2NlZWRzXHJcbmNvbnN0IENPTk5FQ1RJT05fU1RFUFMgPSB7XHJcblx0W1N0YXRlLk5PVF9DT05ORUNURURdOiBTdGF0ZS5ERVZJQ0VfUEFJUkVELFxyXG5cdFtTdGF0ZS5ERVZJQ0VfUEFJUkVEXTogU3RhdGUuTUVURVJfSU5JVCxcclxuXHRbU3RhdGUuTUVURVJfSU5JVF06IFN0YXRlLklETEVcclxufTtcclxuXHJcbi8qKlxyXG4gKiBNYWluIGxvb3Agb2YgdGhlIG1ldGVyIGhhbmRsZXIuXHJcbiAqICovXHJcbmFzeW5jIGZ1bmN0aW9uIHN0YXRlTWFjaGluZSgpIHtcclxuXHR2YXIgbmV4dEFjdGlvbjtcclxuXHR2YXIgREVMQVlfTVMgPSAoc2ltdWxhdGlvbiA/IDIwIDogNzUwKTsgLy8gVXBkYXRlIHRoZSBzdGF0dXMgZXZlcnkgWCBtcy5cclxuXHR2YXIgVElNRU9VVF9NUyA9IChzaW11bGF0aW9uID8gMTAwMCA6IDMwMDAwKTsgLy8gR2l2ZSB1cCBzb21lIG9wZXJhdGlvbnMgYWZ0ZXIgWCBtcy5cclxuXHRidFN0YXRlLnN0YXJ0ZWQgPSB0cnVlO1xyXG5cclxuXHRsb2cuZGVidWcoXCJDdXJyZW50IHN0YXRlOlwiICsgYnRTdGF0ZS5zdGF0ZSk7XHJcblxyXG5cdC8vIENvbnNlY3V0aXZlIHN0YXRlIGNvdW50ZWQuIENhbiBiZSB1c2VkIHRvIHRpbWVvdXQuXHJcblx0aWYgKGJ0U3RhdGUuc3RhdGUgPT0gYnRTdGF0ZS5wcmV2X3N0YXRlKSB7XHJcblx0XHRidFN0YXRlLnN0YXRlX2NwdCsrO1xyXG5cdH0gZWxzZSB7XHJcblx0XHRidFN0YXRlLnN0YXRlX2NwdCA9IDA7XHJcblx0fVxyXG5cclxuXHQvLyBTdG9wIHJlcXVlc3QgZnJvbSBBUElcclxuXHRpZiAoYnRTdGF0ZS5zdG9wUmVxdWVzdCkge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLlNUT1BQSU5HO1xyXG5cdH1cclxuXHJcblx0bG9nLmRlYnVnKFwiU3RhdGU6XCIgKyBidFN0YXRlLnN0YXRlKTtcclxuXHRzd2l0Y2ggKGJ0U3RhdGUuc3RhdGUpIHtcclxuXHRjYXNlIFN0YXRlLk5PVF9DT05ORUNURUQ6IC8vIGluaXRpYWwgc3RhdGUgb24gU3RhcnQoKVxyXG5cdFx0aWYgKHNpbXVsYXRpb24pIHtcclxuXHRcdFx0bmV4dEFjdGlvbiA9IGZha2VQYWlyRGV2aWNlO1xyXG5cdFx0fSBlbHNlIHtcclxuXHRcdFx0bmV4dEFjdGlvbiA9IGJ0UGFpckRldmljZTtcclxuXHRcdH1cclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuQ09OTkVDVElORzogLy8gd2FpdGluZyBmb3IgY29ubmVjdGlvbiB0byBjb21wbGV0ZVxyXG5cdFx0bmV4dEFjdGlvbiA9IHVuZGVmaW5lZDtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuREVWSUNFX1BBSVJFRDogLy8gY29ubmVjdGlvbiBjb21wbGV0ZSwgYWNxdWlyZSBtZXRlciBzdGF0ZVxyXG5cdFx0aWYgKHNpbXVsYXRpb24pIHtcclxuXHRcdFx0bmV4dEFjdGlvbiA9IGZha2VTdWJzY3JpYmU7XHJcblx0XHR9IGVsc2Uge1xyXG5cdFx0XHRuZXh0QWN0aW9uID0gYnRTdWJzY3JpYmU7XHJcblx0XHR9XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLlNVQlNDUklCSU5HOiAvLyB3YWl0aW5nIGZvciBCbHVldG9vdGggaW50ZXJmYWNlc1xyXG5cdFx0bmV4dEFjdGlvbiA9IHVuZGVmaW5lZDtcclxuXHRcdGlmIChidFN0YXRlLnN0YXRlX2NwdCA+IE1hdGguZmxvb3IoVElNRU9VVF9NUyAvIERFTEFZX01TKSkge1xyXG5cdFx0XHQvLyBUaW1lb3V0LCB0cnkgdG8gcmVzdWJzY3JpYmVcclxuXHRcdFx0bG9nLndhcm4oXCJUaW1lb3V0IGluIFNVQlNDUklCSU5HXCIpO1xyXG5cdFx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuREVWSUNFX1BBSVJFRDtcclxuXHRcdFx0YnRTdGF0ZS5zdGF0ZV9jcHQgPSAwO1xyXG5cdFx0fVxyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5NRVRFUl9JTklUOiAvLyByZWFkeSB0byBjb21tdW5pY2F0ZSwgYWNxdWlyZSBtZXRlciBzdGF0dXNcclxuXHRcdG5leHRBY3Rpb24gPSBtZXRlckluaXQ7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLk1FVEVSX0lOSVRJQUxJWklORzogLy8gcmVhZGluZyB0aGUgbWV0ZXIgc3RhdHVzIDogbWV0ZXJJbml0KCkgYWx3YXlzIGxlYXZlcyB0aGlzIHN0YXRlXHJcblx0XHRuZXh0QWN0aW9uID0gdW5kZWZpbmVkO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5JRExFOiAvLyByZWFkeSB0byBwcm9jZXNzIGNvbW1hbmRzIGZyb20gQVBJXHJcblx0XHRpZiAoYnRTdGF0ZS5jb21tYW5kICE9IG51bGwpXHJcblx0XHRcdG5leHRBY3Rpb24gPSBwcm9jZXNzQ29tbWFuZDtcclxuXHRcdGVsc2Uge1xyXG5cdFx0XHRuZXh0QWN0aW9uID0gcmVmcmVzaDtcclxuXHRcdH1cclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuRVJST1I6IC8vIGFueXRpbWUgYW4gZXJyb3IgaGFwcGVuc1xyXG5cdFx0bmV4dEFjdGlvbiA9IGRpc2Nvbm5lY3Q7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLkJVU1k6IC8vIHdoaWxlIGEgY29tbWFuZCBpbiBnb2luZyBvbiA6IHRoZSBhY3Rpb24gYWx3YXlzIGxlYXZlcyB0aGlzIHN0YXRlXHJcblx0XHRuZXh0QWN0aW9uID0gdW5kZWZpbmVkO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5TVE9QUElORzpcclxuXHRcdG5leHRBY3Rpb24gPSBkaXNjb25uZWN0O1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5TVE9QUEVEOiAvLyBhZnRlciBhIGRpc2Nvbm5lY3RvciBvciBTdG9wKCkgcmVxdWVzdCwgc3RvcHMgdGhlIHN0YXRlIG1hY2hpbmUuXHJcblx0XHRuZXh0QWN0aW9uID0gdW5kZWZpbmVkO1xyXG5cdFx0YnJlYWs7XHJcblx0ZGVmYXVsdDpcclxuXHRcdGJyZWFrO1xyXG5cdH1cclxuXHJcblx0YnRTdGF0ZS5wcmV2X3N0YXRlID0gYnRTdGF0ZS5zdGF0ZTtcclxuXHR2YXIgc3RhdGVCZWZvcmUgPSBidFN0YXRlLnN0YXRlO1xyXG5cclxuXHRpZiAobmV4dEFjdGlvbiAhPSB1bmRlZmluZWQpIHtcclxuXHRcdHZhciBhY3Rpb25TdGFydCA9IERhdGUubm93KCk7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRFeGVjdXRpbmc6XCIgKyBuZXh0QWN0aW9uLm5hbWUpO1xyXG5cdFx0dHJ5IHtcclxuXHRcdFx0YXdhaXQgbmV4dEFjdGlvbigpO1xyXG5cdFx0XHRsb2cuZGVidWcoXCJcXHRcIiArIG5leHRBY3Rpb24ubmFtZSArIFwiIHRvb2sgXCIgKyAoRGF0ZS5ub3coKSAtIGFjdGlvblN0YXJ0KSArIFwiIG1zXCIpO1xyXG5cdFx0fVxyXG5cdFx0Y2F0Y2ggKGUpIHtcclxuXHRcdFx0bG9nLmVycm9yKFwiRXhjZXB0aW9uIGluIHN0YXRlIG1hY2hpbmVcIiwgZSk7XHJcblx0XHR9XHJcblx0fVxyXG5cdGlmIChidFN0YXRlLnN0YXRlICE9IFN0YXRlLlNUT1BQRUQpIHtcclxuXHRcdC8vIEEgY29ubmVjdGlvbiBzdGVwIHRoYXQgc3VjY2VlZGVkIGlzIGZvbGxvd2VkIGJ5IHRoZSBuZXh0IG9uZSByaWdodCBhd2F5IDpcclxuXHRcdC8vIHdhaXRpbmcgYSBmdWxsIHBlcmlvZCBiZXR3ZWVuIGVhY2ggc3RlcCBvbmx5IG1ha2VzIHRoZSBjb25uZWN0aW9uIGxvbmdlci5cclxuXHRcdC8vIEZhaWx1cmVzIGtlZXAgdGhlIHBlcmlvZCwgc28gdGhhdCB0aGUgcmV0cmllcyBkbyBub3QgZmxvb2QgdGhlIG1ldGVyLlxyXG5cdFx0Ly8gQSBjb21tYW5kIHNldCB3aGlsZSB0aGUgYWN0aW9uIHdhcyBydW5uaW5nIGlzIG5vdCBsZWZ0IHdhaXRpbmcgZm9yIGEgZnVsbCBwZXJpb2QgZWl0aGVyLlxyXG5cdFx0dmFyIG5leHRJc0NvbW1hbmQgPSAoYnRTdGF0ZS5zdGF0ZSA9PSBTdGF0ZS5JRExFICYmIGJ0U3RhdGUuY29tbWFuZCAhPSBudWxsICYmIGJ0U3RhdGUuY29tbWFuZCAhPT0gZmFpbGVkQ29tbWFuZCk7XHJcblx0XHR2YXIgZGVsYXkgPSAoQ09OTkVDVElPTl9TVEVQU1tzdGF0ZUJlZm9yZV0gPT09IGJ0U3RhdGUuc3RhdGUgfHwgbmV4dElzQ29tbWFuZCkgPyAwIDogREVMQVlfTVM7XHJcblx0XHRwYXVzZShkZWxheSkudGhlbigoKSA9PiBzdGF0ZU1hY2hpbmUoKSkuY2F0Y2goKGVycikgPT4ge1xyXG5cdFx0XHRsb2cuZXJyb3IoXCJTdGF0ZSBtYWNoaW5lIGVycm9yOlwiLCBlcnIpO1xyXG5cdFx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuRVJST1I7XHJcblx0XHR9KTsgLy8gUmVjaGVjayBzdGF0dXMgaW4gREVMQVlfTVMgbXNcclxuXHR9XHJcblx0ZWxzZSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRUZXJtaW5hdGluZyBTdGF0ZSBtYWNoaW5lXCIpO1xyXG5cdFx0YnRTdGF0ZS5zdGFydGVkID0gZmFsc2U7XHJcblx0fVxyXG59XHJcblxyXG4vKipcclxuICogUGF1c2Ugb2YgdGhlIHN0YXRlIG1hY2hpbmUgYmV0d2VlbiB0d28gdGlja3MsIHdoaWNoIHdha2VGb3JDb21tYW5kKCkgY2FuIGVuZCBlYXJseVxyXG4gKiBAcGFyYW0ge251bWJlcn0gbXMgZHVyYXRpb24gb2YgdGhlIHBhdXNlXHJcbiAqIEByZXR1cm5zIHtQcm9taXNlfSByZXNvbHZlZCBhdCB0aGUgZW5kIG9mIHRoZSBwYXVzZVxyXG4gKi9cclxuZnVuY3Rpb24gcGF1c2UobXMpIHtcclxuXHRyZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcclxuXHRcdHZhciB0aW1lciA9IG51bGw7XHJcblx0XHRjb25zdCBkb25lID0gKCkgPT4ge1xyXG5cdFx0XHRjbGVhclRpbWVvdXQodGltZXIpO1xyXG5cdFx0XHRpZiAoZW5kUGF1c2UgPT09IGRvbmUpIHtcclxuXHRcdFx0XHRlbmRQYXVzZSA9IG51bGw7XHJcblx0XHRcdH1cclxuXHRcdFx0cmVzb2x2ZSgpO1xyXG5cdFx0fTtcclxuXHRcdGVuZFBhdXNlID0gZG9uZTtcclxuXHRcdHRpbWVyID0gc2V0VGltZW91dChkb25lLCBtcyk7XHJcblx0fSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBDYWxsZWQgYnkgdGhlIEFQSSB3aGVuIGl0IHNldHMgYSBuZXcgY29tbWFuZCA6IGFuIGlkbGUgc3RhdGUgbWFjaGluZSBydW5zIGl0IGF0IG9uY2UsXHJcbiAqIGluc3RlYWQgb2Ygd2FpdGluZyBmb3IgdGhlIGVuZCBvZiBpdHMgcG9sbGluZyBwZXJpb2QuXHJcbiAqIE90aGVyIHN0YXRlcyBrZWVwIHRoZWlyIHBlcmlvZCwgd2hpY2ggcGFjZXMgdGhlIGNvbm5lY3Rpb24gcmV0cmllcyBhbmQgdGhlIHRpbWVvdXRzLlxyXG4gKi9cclxuZnVuY3Rpb24gd2FrZUZvckNvbW1hbmQoKSB7XHJcblx0aWYgKGVuZFBhdXNlICE9IG51bGwgJiYgYnRTdGF0ZS5zdGF0ZSA9PSBTdGF0ZS5JRExFKSB7XHJcblx0XHRlbmRQYXVzZSgpO1xyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFRlbGxzIHdoZXRoZXIgdGhlIG1ldGVyIGlzIGFscmVhZHkgaW4gdGhlIG1lYXN1cmVtZW50IG1vZGUgb2YgYSBjb21tYW5kLCBzbyB0aGF0IHRoZSBtb2RlXHJcbiAqIGRvZXMgbm90IG5lZWQgdG8gYmUgd3JpdHRlbiBhZ2Fpbi4gVGhlIG1vZGUgaXMgcmVhZCBhZ2FpbiBmcm9tIHRoZSBtZXRlciwgc2luY2UgaXQgbWF5IGhhdmVcclxuICogYmVlbiBjaGFuZ2VkIGFmdGVyIHRoZSBsYXN0IHJlZnJlc2gsIGJ5IGEgcmVzdGFydCBvZiB0aGUgbWV0ZXIgb3IgYnkgYW5vdGhlciBjb25uZWN0aW9uIHRvIGl0IChVU0IpLlxyXG4gKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICogQHBhcmFtIHtDb21tYW5kVHlwZX0gdHlwZSB0eXBlIG9mIHRoZSBjb21tYW5kXHJcbiAqIEByZXR1cm5zIHtib29sZWFufSB0cnVlIGlmIHRoZSBtZXRlciBtZWFzdXJlcyBpbiB0aGlzIG1vZGVcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIGlzSW5NZWFzdXJlbWVudE1vZGUodHlwZSkge1xyXG5cdGlmICghdXRpbHMuaXNNZWFzdXJlbWVudCh0eXBlKSB8fCBidFN0YXRlLm1ldGVyLm1vZGUgIT0gdHlwZSkge1xyXG5cdFx0cmV0dXJuIGZhbHNlO1xyXG5cdH1cclxuXHRyZXR1cm4gKGF3YWl0IHNlbmVjYU1TQy5nZXRDdXJyZW50TW9kZSgpKSA9PSB0eXBlO1xyXG59XHJcblxyXG4vKipcclxuICogQ2FsbGVkIGZyb20gc3RhdGUgbWFjaGluZSB0byBleGVjdXRlIGEgc2luZ2xlIGNvbW1hbmQgZnJvbSBidFN0YXRlLmNvbW1hbmQgcHJvcGVydHlcclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gcHJvY2Vzc0NvbW1hbmQoKSB7XHJcblx0dmFyIGNvbW1hbmQgPSBidFN0YXRlLmNvbW1hbmQ7XHJcblx0dHJ5IHtcclxuXHRcdHZhciByZXN1bHQ7XHJcblxyXG5cdFx0aWYgKGNvbW1hbmQgPT0gbnVsbCkge1xyXG5cdFx0XHRyZXR1cm47XHJcblx0XHR9XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuQlVTWTtcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJjb21tYW5kc1wiXSsrO1xyXG5cclxuXHRcdGxvZy5pbmZvKFwiXFx0XFx0RXhlY3V0aW5nIGNvbW1hbmQgOlwiICsgY29tbWFuZCk7XHJcblxyXG5cdFx0Ly8gU3VzcGljaW91cyBjb21tYW5kcyBhcmUgb25seSByZXBvcnRlZCA6IHRoZXkgd2VyZSBhbHdheXMgYWNjZXB0ZWQsIGFuZCBjYWxsZXJzIG1heSByZWx5IG9uIGl0LlxyXG5cdFx0dmFyIHN1c3BpY2lvdXMgPSB1dGlscy5pc1ZhbGlkKGNvbW1hbmQudHlwZSkgPyBzZW5lY2FNQi52YWxpZGF0ZVNldHBvaW50cyhjb21tYW5kLnR5cGUsIGNvbW1hbmQuc2V0cG9pbnQsIGNvbW1hbmQuc2V0cG9pbnQyKSA6IFwiVW5rbm93biBjb21tYW5kIHR5cGVcIjtcclxuXHRcdGlmIChzdXNwaWNpb3VzICE9IG51bGwpIHtcclxuXHRcdFx0bG9nLndhcm4oXCJcdFx0U3VzcGljaW91cyBjb21tYW5kOiBcIiArIHN1c3BpY2lvdXMgKyBcIiAoXCIgKyBjb21tYW5kICsgXCIpXCIpO1xyXG5cdFx0fVxyXG5cclxuXHRcdC8vIFRoZSBtZXRlciBpcyBzd2l0Y2hlZCBPRkYgZmlyc3QsIGJlY2F1c2Ugc2V0cG9pbnRzIG11c3Qgbm90IGJlIHdyaXR0ZW4gd2l0aCBhbiBhY3RpdmUgZ2VuZXJhdGlvbi5cclxuXHRcdC8vIFR3byBjb21tYW5kcyBkbyBub3QgbmVlZCBpdCwgYW5kIGtlZXAgdGhlIG1ldGVyIG1lYXN1cmluZzpcclxuXHRcdC8vIGEgbGlicmFyeSBzZXR0aW5nIHNlbmRzIG5vdGhpbmcgdG8gdGhlIG1ldGVyLCBhbmQgYSBtZWFzdXJlbWVudCBpbiB0aGUgY3VycmVudCBtb2RlIGNoYW5nZXMgbm90aGluZyBvbiBpdC5cclxuXHRcdHZhciBrZWVwTW9kZSA9IGZhbHNlO1xyXG5cdFx0aWYgKCF1dGlscy5pc0xpYnJhcnlTZXR0aW5nKGNvbW1hbmQudHlwZSkpIHtcclxuXHRcdFx0a2VlcE1vZGUgPSBhd2FpdCBpc0luTWVhc3VyZW1lbnRNb2RlKGNvbW1hbmQudHlwZSk7XHJcblx0XHRcdGlmICgha2VlcE1vZGUpIHtcclxuXHRcdFx0XHRyZXN1bHQgPSBhd2FpdCBzZW5lY2FNU0Muc3dpdGNoT2ZmKCk7XHJcblx0XHRcdFx0aWYgKHJlc3VsdCAhPSBSZXN1bHRDb2RlLlNVQ0NFU1MpIHtcclxuXHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcihcIkNhbm5vdCBzd2l0Y2ggbWV0ZXIgb2ZmIGJlZm9yZSBjb21tYW5kIHdyaXRlIVwiKTtcclxuXHRcdFx0XHR9XHJcblx0XHRcdH1cclxuXHRcdH1cclxuXHJcblx0XHQvLyBOb3cgd3JpdGUgdGhlIHNldHBvaW50IG9yIHNldHRpbmdcclxuXHRcdGlmICh1dGlscy5pc0dlbmVyYXRpb24oY29tbWFuZC50eXBlKSB8fCB1dGlscy5pc1NldHRpbmcoY29tbWFuZC50eXBlKSAmJiBjb21tYW5kLnR5cGUgIT0gQ29tbWFuZFR5cGUuT0ZGKSB7XHJcblx0XHRcdHJlc3VsdCA9IGF3YWl0IHNlbmVjYU1TQy53cml0ZVNldHBvaW50cyhjb21tYW5kLnR5cGUsIGNvbW1hbmQuc2V0cG9pbnQsIGNvbW1hbmQuc2V0cG9pbnQyKTtcclxuXHRcdFx0aWYgKHJlc3VsdCAhPSBSZXN1bHRDb2RlLlNVQ0NFU1MpIHtcclxuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJGYWlsdXJlIHRvIHdyaXRlIHNldHBvaW50cyFcIik7XHJcblx0XHRcdH1cclxuXHRcdFx0aWYgKGNvbW1hbmQudHlwZSA9PSBDb21tYW5kVHlwZS5TRVRfRVJST1JfQkVFUCkge1xyXG5cdFx0XHRcdGJ0U3RhdGUub3B0aW9uc0NoYW5nZWQgPSB0cnVlO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblxyXG5cdFx0aWYgKCF1dGlscy5pc1NldHRpbmcoY29tbWFuZC50eXBlKSAmJlxyXG5cdFx0XHR1dGlscy5pc1ZhbGlkKGNvbW1hbmQudHlwZSkgJiYgY29tbWFuZC50eXBlICE9IENvbW1hbmRUeXBlLk9GRikgIC8vIElGIHRoaXMgaXMgYSBzZXR0aW5nLCB3ZSdyZSBkb25lLlxyXG5cdFx0e1xyXG5cdFx0XHQvLyBOb3cgd3JpdGUgdGhlIG1vZGUgc2V0XHJcblx0XHRcdHJlc3VsdCA9IGtlZXBNb2RlID8gYXdhaXQgc2VuZWNhTVNDLmtlZXBNb2RlKGNvbW1hbmQudHlwZSkgOiBhd2FpdCBzZW5lY2FNU0MuY2hhbmdlTW9kZShjb21tYW5kLnR5cGUpO1xyXG5cdFx0XHRpZiAocmVzdWx0ICE9IFJlc3VsdENvZGUuU1VDQ0VTUykge1xyXG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcihcIkZhaWx1cmUgdG8gY2hhbmdlIG1ldGVyIG1vZGUhXCIpO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblxyXG5cdFx0Ly8gQ2FsbGVyIGV4cGVjdHMgYSB2YWxpZCBwcm9wZXJ0eSBpbiBHZXRTdGF0ZSgpIG9uY2UgY29tbWFuZCBpcyBleGVjdXRlZC5cclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlZnJlc2hpbmcgY3VycmVudCBzdGF0ZVwiKTtcclxuXHRcdHZhciByZWZyZXNoZWQgPSBmYWxzZTtcclxuXHRcdGZvciAodmFyIGF0dGVtcHQgPSAwOyBhdHRlbXB0IDwgTUFYX1JFRlJFU0hfQVRURU1QVFMgJiYgIXJlZnJlc2hlZDsgYXR0ZW1wdCsrKSB7XHJcblx0XHRcdHJlZnJlc2hlZCA9IGF3YWl0IHJlZnJlc2goKTtcclxuXHRcdH1cclxuXHRcdGlmICghcmVmcmVzaGVkKSB7XHJcblx0XHRcdC8vIFRoZSBjb21tYW5kIGlzIG5vdCBzZW50IGFnYWluIDogdGhlIG1ldGVyIG1heSBiZSBleGVjdXRpbmcgaXQgKHB1bHNlcy4uLikuXHJcblx0XHRcdC8vIEl0IGlzIHJlcG9ydGVkIGluIGVycm9yLCBzaW5jZSB0aGUgdmFsdWVzIG9mIEdldFN0YXRlKCkgYXJlIHRob3NlIGZyb20gYmVmb3JlIHRoZSBjb21tYW5kLlxyXG5cdFx0XHRsb2cuZXJyb3IoXCIqKiBjYW5ub3QgcmVhZCB0aGUgbWV0ZXIgc3RhdGUgYWZ0ZXIgY29tbWFuZDogXCIgKyBjb21tYW5kKTtcclxuXHRcdFx0ZmFpbENvbW1hbmQoY29tbWFuZCk7XHJcblx0XHRcdHJldHVybjtcclxuXHRcdH1cclxuXHJcblx0XHRjb21tYW5kLmVycm9yID0gZmFsc2U7XHJcblx0XHRjb21tYW5kLnBlbmRpbmcgPSBmYWxzZTtcclxuXHRcdC8vIEEgbmV3IGNvbW1hbmQgbWF5IGhhdmUgcmVwbGFjZWQgdGhpcyBvbmUgYWZ0ZXIgYSBjYWxsZXIgdGltZW91dFxyXG5cdFx0aWYgKGJ0U3RhdGUuY29tbWFuZCA9PT0gY29tbWFuZCkge1xyXG5cdFx0XHRidFN0YXRlLmNvbW1hbmQgPSBudWxsO1xyXG5cdFx0fVxyXG5cdFx0ZmFpbGVkQ29tbWFuZCA9IG51bGw7XHJcblxyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLklETEU7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRDb21wbGV0ZWQgY29tbWFuZCBleGVjdXRlZFwiKTtcclxuXHR9XHJcblx0Y2F0Y2ggKGVycikge1xyXG5cdFx0bG9nLmVycm9yKFwiKiogZXJyb3Igd2hpbGUgZXhlY3V0aW5nIGNvbW1hbmQ6IFwiICsgZXJyKTtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5NRVRFUl9JTklUO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImV4Y2VwdGlvbnNcIl0rKztcclxuXHRcdGlmIChlcnIgaW5zdGFuY2VvZiBtb2RidXMuTW9kYnVzRXJyb3IpXHJcblx0XHRcdGJ0U3RhdGUuc3RhdHNbXCJtb2RidXNfZXJyb3JzXCJdKys7XHJcblxyXG5cdFx0Ly8gVGhlIGNvbW1hbmQgc3RheXMgYWN0aXZlIGFuZCB3aWxsIGJlIHJldHJpZWQsIGJ1dCBub3QgZm9yZXZlclxyXG5cdFx0aWYgKGZhaWxlZENvbW1hbmQgIT09IGNvbW1hbmQpIHtcclxuXHRcdFx0ZmFpbGVkQ29tbWFuZCA9IGNvbW1hbmQ7XHJcblx0XHRcdGZhaWxlZEF0dGVtcHRzID0gMDtcclxuXHRcdH1cclxuXHRcdGZhaWxlZEF0dGVtcHRzKys7XHJcblx0XHRpZiAoZmFpbGVkQXR0ZW1wdHMgPj0gTUFYX0NPTU1BTkRfQVRURU1QVFMpIHtcclxuXHRcdFx0bG9nLmVycm9yKFwiKiogY29tbWFuZCBhYmFuZG9uZWQgYWZ0ZXIgXCIgKyBmYWlsZWRBdHRlbXB0cyArIFwiIGF0dGVtcHRzOiBcIiArIGNvbW1hbmQpO1xyXG5cdFx0XHRmYWlsQ29tbWFuZChjb21tYW5kKTtcclxuXHRcdH1cclxuXHRcdHJldHVybjtcclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBSZXBvcnRzIGEgY29tbWFuZCBhcyBmYWlsZWQgdG8gdGhlIGNhbGxlciB3YWl0aW5nIG9uIGl0XHJcbiAqIEBwYXJhbSB7Q29tbWFuZH0gY29tbWFuZFxyXG4gKi9cclxuZnVuY3Rpb24gZmFpbENvbW1hbmQoY29tbWFuZCkge1xyXG5cdGNvbW1hbmQuZXJyb3IgPSB0cnVlO1xyXG5cdGNvbW1hbmQucGVuZGluZyA9IGZhbHNlO1xyXG5cdGlmIChidFN0YXRlLmNvbW1hbmQgPT09IGNvbW1hbmQpIHtcclxuXHRcdGJ0U3RhdGUuY29tbWFuZCA9IG51bGw7XHJcblx0fVxyXG5cdGZhaWxlZENvbW1hbmQgPSBudWxsO1xyXG5cdGZhaWxlZEF0dGVtcHRzID0gMDtcclxufVxyXG5cclxuZnVuY3Rpb24gZ2V0RXhwZWN0ZWRTdGF0ZUhleCgpIHtcclxuXHQvLyBTaW11bGF0ZSBjdXJyZW50IG1vZGUgYW5zd2VyIGFjY29yZGluZyB0byBsYXN0IGNvbW1hbmQuXHJcblx0dmFyIHN0YXRlSGV4ID0gKENvbW1hbmRUeXBlLk9GRikudG9TdHJpbmcoMTYpO1xyXG5cdC8vIFNldHRpbmdzIGFuZCB1bmtub3duIHR5cGVzIGFyZSBub3QgbW9kZXMgOiB0aGUgbWV0ZXIgc3RheXMgT0ZGIGFmdGVyIHRoZW1cclxuXHRpZiAodXRpbHMuaXNNZWFzdXJlbWVudChidFN0YXRlLmNvbW1hbmQ/LnR5cGUpIHx8IHV0aWxzLmlzR2VuZXJhdGlvbihidFN0YXRlLmNvbW1hbmQ/LnR5cGUpKSB7XHJcblx0XHRzdGF0ZUhleCA9IChidFN0YXRlLmNvbW1hbmQudHlwZSkudG9TdHJpbmcoMTYpO1xyXG5cdH1cclxuXHQvLyBBZGQgbGVhZGluZyAwXHJcblx0d2hpbGUgKHN0YXRlSGV4Lmxlbmd0aCA8IDIpXHJcblx0XHRzdGF0ZUhleCA9IFwiMFwiICsgc3RhdGVIZXg7XHJcblx0cmV0dXJuIHN0YXRlSGV4O1xyXG59XHJcbi8qKlxyXG4gKiBVc2VkIHRvIHNpbXVsYXRlIFJUVSBhbnN3ZXJzXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGNvbW1hbmQgcmVhbCByZXF1ZXN0XHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gZmFrZSBhbnN3ZXJcclxuICovXHJcbmZ1bmN0aW9uIGZha2VSZXNwb25zZShjb21tYW5kKSB7XHJcblx0dmFyIGNvbW1hbmRIZXggPSB1dGlscy5idWYyaGV4KGNvbW1hbmQpO1xyXG5cdHZhciBmb3JnZWRBbnN3ZXJzID0ge1xyXG5cdFx0XCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiOiBcIjE5IDAzIDAyIDAwXCIgKyBnZXRFeHBlY3RlZFN0YXRlSGV4KCkgKyBcIiAkJCQkXCIsIC8vIEN1cnJlbnQgc3RhdGVcclxuXHRcdFwiZGVmYXVsdCAwM1wiOiBcIjE5IDAzIDA2IDAwMDEgMDAwMSAwMDAxICQkJCRcIiAvLyBkZWZhdWx0IGFuc3dlciBmb3IgRkMzXHJcblx0fTtcclxuXHRmb3JnZWRBbnN3ZXJzW3V0aWxzLmJ1ZjJoZXgoc2VuZWNhTUIubWFrZU1haW5GbGFnc1JlcXVlc3QoKSldID1cclxuXHRcdFwiMTkgMDMgMDIgXCIgKyBzaW11bGF0ZWRGbGFncy50b1N0cmluZygxNikucGFkU3RhcnQoNCwgXCIwXCIpICsgXCIgJCQkJFwiOyAvLyBNYWluIGZsYWdzXHJcblxyXG5cdC8vIEFzIHRoZSBtZXRlciBkb2VzLCBrZWVwIHRoZSBmbGFncyBjaGFuZ2VkIHRocm91Z2ggdGhlIENNRCByZWdpc3RlclxyXG5cdGNvbnN0IHJlcXVlc3QgPSBuZXcgRGF0YVZpZXcoY29tbWFuZCk7XHJcblx0aWYgKHJlcXVlc3QuYnl0ZUxlbmd0aCA+PSAxMyAmJiByZXF1ZXN0LmdldFVpbnQ4KDEpID09IDE2ICYmIHJlcXVlc3QuZ2V0VWludDE2KDIsIGZhbHNlKSA9PSBzZW5lY2FNQi5NU0NSZWdpc3RlcnMuQ01EXHJcblx0XHQmJiByZXF1ZXN0LmdldFVpbnQxNig0LCBmYWxzZSkgPT0gMyAmJiByZXF1ZXN0LmdldFVpbnQxNig3LCBmYWxzZSkgPT0gMikge1xyXG5cdFx0Y29uc3QgbWFzayA9IHJlcXVlc3QuZ2V0VWludDE2KDExLCBmYWxzZSkgJiAweGIwMWY7XHJcblx0XHRzaW11bGF0ZWRGbGFncyA9IChyZXF1ZXN0LmdldFVpbnQxNig5LCBmYWxzZSkgPT0gMikgPyAoc2ltdWxhdGVkRmxhZ3MgJiB+bWFzaykgOiAoc2ltdWxhdGVkRmxhZ3MgfCBtYXNrKTtcclxuXHR9XHJcblxyXG5cdC8vIFN0YXJ0IHdpdGggdGhlIGRlZmF1bHQgYW5zd2VyXHJcblx0dmFyIHJlc3BvbnNlSGV4ID0gZm9yZ2VkQW5zd2Vyc1tcImRlZmF1bHQgXCIgKyBjb21tYW5kSGV4LnNwbGl0KFwiIFwiKVsxXV07XHJcblx0aWYgKGNvbW1hbmRIZXguc3BsaXQoXCIgXCIpWzFdID09IFwiMTBcIikge1xyXG5cdFx0Ly8gQXMgdGhlIG1ldGVyIGRvZXMsIGNvbmZpcm0gdGhlIGFkZHJlc3MgYW5kIHRoZSBudW1iZXIgb2YgcmVnaXN0ZXJzIG9mIHRoZSByZXF1ZXN0XHJcblx0XHRyZXNwb25zZUhleCA9IGNvbW1hbmRIZXguc3BsaXQoXCIgXCIpLnNsaWNlKDAsIDYpLmpvaW4oXCIgXCIpICsgXCIgJCQkJFwiO1xyXG5cdH1cclxuXHJcblx0Ly8gRG8gd2UgaGF2ZSBhIGZvcmdlZCBhbnN3ZXI/XHJcblx0aWYgKGZvcmdlZEFuc3dlcnNbY29tbWFuZEhleF0gIT0gdW5kZWZpbmVkKSB7XHJcblx0XHRyZXNwb25zZUhleCA9IGZvcmdlZEFuc3dlcnNbY29tbWFuZEhleF07XHJcblx0fVxyXG5cdGVsc2Uge1xyXG5cdFx0Ly8gTG9vayBpbnRvIHJlZ2lzdGVyZWQgdHJhY2VzXHJcblx0XHR2YXIgZm91bmQgPSBbXTtcclxuXHRcdGZvciAoY29uc3QgdHJhY2Ugb2YgdGVzdERhdGEudGVzdFRyYWNlcykge1xyXG5cdFx0XHRpZiAodHJhY2VbXCJyZXF1ZXN0XCJdID09PSBjb21tYW5kSGV4KSB7XHJcblx0XHRcdFx0Zm91bmQucHVzaCh0cmFjZVtcImFuc3dlclwiXSk7XHJcblx0XHRcdH1cclxuXHRcdH1cclxuXHRcdGlmIChmb3VuZC5sZW5ndGggPiAwKSB7XHJcblx0XHRcdC8vIFNlbGVjdCBhIHJhbmRvbSBhbnN3ZXIgZnJvbSB0aGUgcmVnaXN0ZXJlZCB0cmFjZVxyXG5cdFx0XHRyZXNwb25zZUhleCA9IGZvdW5kW01hdGguZmxvb3IoKE1hdGgucmFuZG9tKCkgKiBmb3VuZC5sZW5ndGgpKV07XHJcblx0XHR9XHJcblx0XHRlbHNlIHtcclxuXHRcdFx0Y29uc29sZS5pbmZvKGNvbW1hbmRIZXggKyBcIiBub3QgZm91bmQgaW4gdGVzdCB0cmFjZXNcIik7XHJcblx0XHR9XHJcblx0fVxyXG5cclxuXHQvLyBDb21wdXRlIENSQyBpZiBuZWVkZWRcclxuXHRpZiAocmVzcG9uc2VIZXguaW5jbHVkZXMoXCIkJCQkXCIpKSB7XHJcblx0XHRyZXNwb25zZUhleCA9IHJlc3BvbnNlSGV4LnJlcGxhY2UoXCIkJCQkXCIsIFwiXCIpO1xyXG5cdFx0dmFyIGNyYyA9IG1vZGJ1cy5jcmMxNihuZXcgVWludDhBcnJheSh1dGlscy5oZXgyYnVmKHJlc3BvbnNlSGV4KSkpLnRvU3RyaW5nKDE2KTtcclxuXHRcdHdoaWxlIChjcmMubGVuZ3RoIDwgNClcclxuXHRcdFx0Y3JjID0gXCIwXCIgKyBjcmM7XHJcblx0XHRyZXNwb25zZUhleCA9IHJlc3BvbnNlSGV4ICsgY3JjLnN1YnN0cmluZygyLCA0KSArIGNyYy5zdWJzdHJpbmcoMCwgMik7XHJcblx0fVxyXG5cclxuXHRsb2cuZGVidWcoXCI8PCBcIiArIHJlc3BvbnNlSGV4KTtcclxuXHRyZXR1cm4gdXRpbHMuaGV4MmJ1ZihyZXNwb25zZUhleCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBBY3F1aXJlIHRoZSBjdXJyZW50IG1vZGUgYW5kIHNlcmlhbCBudW1iZXIgb2YgdGhlIGRldmljZS5cclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gbWV0ZXJJbml0KCkge1xyXG5cdHRyeSB7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuTUVURVJfSU5JVElBTElaSU5HO1xyXG5cdFx0YnRTdGF0ZS5tZXRlci5zZXJpYWwgPSBhd2FpdCBzZW5lY2FNU0MuZ2V0U2VyaWFsTnVtYmVyKCk7XHJcblx0XHRsb2cuaW5mbyhcIlxcdFxcdFNlcmlhbCBudW1iZXI6XCIgKyBidFN0YXRlLm1ldGVyLnNlcmlhbCk7XHJcblxyXG5cdFx0YnRTdGF0ZS5tZXRlci5maXJtd2FyZSA9IGF3YWl0IHNlbmVjYU1TQy5nZXRGaXJtd2FyZVZlcnNpb24oKTtcclxuXHRcdGxvZy5pbmZvKFwiXFx0XFx0RmlybXdhcmUgdmVyc2lvbjpcIiArIGJ0U3RhdGUubWV0ZXIuZmlybXdhcmUpO1xyXG5cclxuXHRcdGJ0U3RhdGUubWV0ZXIubW9kZSA9IGF3YWl0IHNlbmVjYU1TQy5nZXRDdXJyZW50TW9kZSgpO1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0Q3VycmVudCBtb2RlOlwiICsgYnRTdGF0ZS5tZXRlci5tb2RlKTtcclxuXHJcblx0XHRidFN0YXRlLm1ldGVyLmJhdHRlcnkgPSBhd2FpdCBzZW5lY2FNU0MuZ2V0QmF0dGVyeVZvbHRhZ2UoKTtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdEJhdHRlcnkgKFYpOlwiICsgYnRTdGF0ZS5tZXRlci5iYXR0ZXJ5KTtcclxuXHJcblx0XHRidFN0YXRlLm1ldGVyLmVycm9yQmVlcCA9IGF3YWl0IHNlbmVjYU1TQy5nZXRFcnJvckJlZXAoKTtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdEVycm9yIGJlZXA6XCIgKyBidFN0YXRlLm1ldGVyLmVycm9yQmVlcCk7XHJcblxyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLklETEU7XHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy53YXJuKFwiRXJyb3Igd2hpbGUgaW5pdGlhbGl6aW5nIG1ldGVyIDpcIiArIGVycik7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wiZXhjZXB0aW9uc1wiXSsrO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkRFVklDRV9QQUlSRUQ7XHJcblx0XHRpZiAoZXJyIGluc3RhbmNlb2YgbW9kYnVzLk1vZGJ1c0Vycm9yKVxyXG5cdFx0XHRidFN0YXRlLnN0YXRzW1wibW9kYnVzX2Vycm9yc1wiXSsrO1xyXG5cdH1cclxufVxyXG5cclxuLypcclxuICogQ2xvc2UgdGhlIGJsdWV0b290aCBpbnRlcmZhY2UgKHVucGFpcilcclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gZGlzY29ubmVjdCgpIHtcclxuXHRidFN0YXRlLmNvbW1hbmQgPSBudWxsO1xyXG5cdHRyeSB7XHJcblx0XHRpZiAoYnRTdGF0ZS5idERldmljZSAhPSBudWxsKSB7XHJcblx0XHRcdGlmIChidFN0YXRlLmJ0RGV2aWNlPy5nYXR0Py5jb25uZWN0ZWQpIHtcclxuXHRcdFx0XHRsb2cud2FybihcIiogQ2FsbGluZyBkaXNjb25uZWN0IG9uIGJ0ZGV2aWNlXCIpO1xyXG5cdFx0XHRcdC8vIEF2b2lkIHRoZSBldmVudCBmaXJpbmcgd2hpY2ggbWF5IGxlYWQgdG8gYXV0by1yZWNvbm5lY3RcclxuXHRcdFx0XHRidFN0YXRlLmJ0RGV2aWNlLnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJnYXR0c2VydmVyZGlzY29ubmVjdGVkXCIsIG9uRGlzY29ubmVjdGVkKTtcclxuXHRcdFx0XHRidFN0YXRlLmJ0RGV2aWNlLmdhdHQuZGlzY29ubmVjdCgpO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblx0XHRidFN0YXRlLmJ0U2VydmljZSA9IG51bGw7XHJcblx0fVxyXG5cdGNhdGNoIHsgLyogYWxyZWFkeSBkaXNjb25uZWN0ZWQgKi8gfVxyXG5cdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5TVE9QUEVEO1xyXG59XHJcblxyXG4vKipcclxuICogRXZlbnQgY2FsbGVkIGJ5IGJyb3dzZXIgQlQgYXBpIHdoZW4gdGhlIGRldmljZSBkaXNjb25uZWN0XHJcbiAqICovXHJcbmFzeW5jIGZ1bmN0aW9uIG9uRGlzY29ubmVjdGVkKCkge1xyXG5cdGxvZy53YXJuKFwiKiBHQVRUIFNlcnZlciBkaXNjb25uZWN0ZWQgZXZlbnQsIHdpbGwgdHJ5IHRvIHJlY29ubmVjdCAqXCIpO1xyXG5cdGJ0U3RhdGUuYnRTZXJ2aWNlID0gbnVsbDtcclxuXHRidFN0YXRlLnN0YXRzW1wiR0FUVCBkaXNjb25uZWN0c1wiXSsrO1xyXG5cdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5ERVZJQ0VfUEFJUkVEOyAvLyBUcnkgdG8gYXV0by1yZWNvbm5lY3QgdGhlIGludGVyZmFjZXMgd2l0aG91dCBwYWlyaW5nXHJcbn1cclxuXHJcbi8qKlxyXG4gKiBKb2lucyB0aGUgYXJndW1lbnRzIGludG8gYSBzaW5nbGUgYnVmZmVyXHJcbiAqIEByZXR1cm5zIHtCdWZmZXJ9IGNvbmNhdGVuYXRlZCBidWZmZXJcclxuICovXHJcbmZ1bmN0aW9uIGFycmF5QnVmZmVyQ29uY2F0KCkge1xyXG5cdHZhciBsZW5ndGggPSAwO1xyXG5cdHZhciBidWZmZXIgPSBudWxsO1xyXG5cclxuXHRmb3IgKHZhciBpIGluIGFyZ3VtZW50cykge1xyXG5cdFx0YnVmZmVyID0gYXJndW1lbnRzW2ldO1xyXG5cdFx0bGVuZ3RoICs9IGJ1ZmZlci5ieXRlTGVuZ3RoO1xyXG5cdH1cclxuXHJcblx0dmFyIGpvaW5lZCA9IG5ldyBVaW50OEFycmF5KGxlbmd0aCk7XHJcblx0dmFyIG9mZnNldCA9IDA7XHJcblxyXG5cdGZvciAoaSBpbiBhcmd1bWVudHMpIHtcclxuXHRcdGJ1ZmZlciA9IGFyZ3VtZW50c1tpXTtcclxuXHRcdGpvaW5lZC5zZXQobmV3IFVpbnQ4QXJyYXkoYnVmZmVyKSwgb2Zmc2V0KTtcclxuXHRcdG9mZnNldCArPSBidWZmZXIuYnl0ZUxlbmd0aDtcclxuXHR9XHJcblxyXG5cdHJldHVybiBqb2luZWQuYnVmZmVyO1xyXG59XHJcblxyXG4vKipcclxuICogRXZlbnQgY2FsbGVkIGJ5IGJsdWV0b290aCBjaGFyYWN0ZXJpc3RpY3Mgd2hlbiByZWNlaXZpbmcgZGF0YVxyXG4gKiBAcGFyYW0ge2FueX0gZXZlbnRcclxuICovXHJcbmZ1bmN0aW9uIGhhbmRsZU5vdGlmaWNhdGlvbnMoZXZlbnQpIHtcclxuXHRsZXQgdmFsdWUgPSBldmVudC50YXJnZXQudmFsdWU7XHJcblx0aWYgKHZhbHVlICE9IG51bGwpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIjw8IFwiICsgdXRpbHMuYnVmMmhleCh2YWx1ZS5idWZmZXIpKTtcclxuXHRcdGlmIChidFN0YXRlLnJlc3BvbnNlICE9IG51bGwpIHtcclxuXHRcdFx0Ly8gUHJldmVudCBtZW1vcnkgbGVhayBieSBsaW1pdGluZyBtYXhpbXVtIHJlc3BvbnNlIGJ1ZmZlciBzaXplXHJcblx0XHRcdGNvbnN0IE1BWF9SRVNQT05TRV9TSVpFID0gMTAyNDsgLy8gMUtCIGxpbWl0IGZvciBtb2RidXMgcmVzcG9uc2VzXHJcblx0XHRcdGNvbnN0IG5ld1NpemUgPSBidFN0YXRlLnJlc3BvbnNlLmJ5dGVMZW5ndGggKyB2YWx1ZS5idWZmZXIuYnl0ZUxlbmd0aDtcclxuXHRcdFx0aWYgKG5ld1NpemUgPiBNQVhfUkVTUE9OU0VfU0laRSkge1xyXG5cdFx0XHRcdGxvZy53YXJuKFwiUmVzcG9uc2UgYnVmZmVyIHRvbyBsYXJnZSwgcmVzZXR0aW5nXCIpO1xyXG5cdFx0XHRcdGJ0U3RhdGUucmVzcG9uc2UgPSB2YWx1ZS5idWZmZXIuc2xpY2UoKTtcclxuXHRcdFx0fSBlbHNlIHtcclxuXHRcdFx0XHRidFN0YXRlLnJlc3BvbnNlID0gYXJyYXlCdWZmZXJDb25jYXQoYnRTdGF0ZS5yZXNwb25zZSwgdmFsdWUuYnVmZmVyKTtcclxuXHRcdFx0fVxyXG5cdFx0fSBlbHNlIHtcclxuXHRcdFx0YnRTdGF0ZS5yZXNwb25zZSA9IHZhbHVlLmJ1ZmZlci5zbGljZSgpO1xyXG5cdFx0fVxyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFRoaXMgZnVuY3Rpb24gd2lsbCBzdWNjZWVkIG9ubHkgaWYgY2FsbGVkIGFzIGEgY29uc2VxdWVuY2Ugb2YgYSB1c2VyLWdlc3R1cmVcclxuICogRS5nLiBidXR0b24gY2xpY2suIFRoaXMgaXMgZHVlIHRvIEJsdWVUb290aCBBUEkgc2VjdXJpdHkgbW9kZWwuXHJcbiAqICovXHJcbmFzeW5jIGZ1bmN0aW9uIGJ0UGFpckRldmljZSgpIHtcclxuXHRidFN0YXRlLnN0YXRlID0gU3RhdGUuQ09OTkVDVElORztcclxuXHR2YXIgZm9yY2VTZWxlY3Rpb24gPSBidFN0YXRlLm9wdGlvbnNbXCJmb3JjZURldmljZVNlbGVjdGlvblwiXTtcclxuXHRsb2cuZGVidWcoXCJidFBhaXJEZXZpY2UoXCIgKyBmb3JjZVNlbGVjdGlvbiArIFwiKVwiKTtcclxuXHR0cnkge1xyXG5cdFx0aWYgKHR5cGVvZiAobmF2aWdhdG9yLmJsdWV0b290aD8uZ2V0QXZhaWxhYmlsaXR5KSA9PSBcImZ1bmN0aW9uXCIpIHtcclxuXHRcdFx0Y29uc3QgYXZhaWxhYmlsaXR5ID0gYXdhaXQgbmF2aWdhdG9yLmJsdWV0b290aC5nZXRBdmFpbGFiaWxpdHkoKTtcclxuXHRcdFx0aWYgKCFhdmFpbGFiaWxpdHkpIHtcclxuXHRcdFx0XHRsb2cuZXJyb3IoXCJCbHVldG9vdGggbm90IGF2YWlsYWJsZSBpbiBicm93c2VyLlwiKTtcclxuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJCcm93c2VyIGRvZXMgbm90IHByb3ZpZGUgYmx1ZXRvb3RoXCIpO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblx0XHR2YXIgZGV2aWNlID0gbnVsbDtcclxuXHJcblx0XHQvLyBEbyB3ZSBhbHJlYWR5IGhhdmUgcGVybWlzc2lvbj9cclxuXHRcdGlmICh0eXBlb2YgKG5hdmlnYXRvci5ibHVldG9vdGg/LmdldERldmljZXMpID09IFwiZnVuY3Rpb25cIlxyXG5cdFx0XHQmJiAhZm9yY2VTZWxlY3Rpb24pIHtcclxuXHRcdFx0Y29uc3QgYXZhaWxhYmxlRGV2aWNlcyA9IGF3YWl0IG5hdmlnYXRvci5ibHVldG9vdGguZ2V0RGV2aWNlcygpO1xyXG5cdFx0XHRhdmFpbGFibGVEZXZpY2VzLmZvckVhY2goZnVuY3Rpb24gKGRldikge1xyXG5cdFx0XHRcdGxvZy5kZWJ1ZyhcIkZvdW5kIGF1dGhvcml6ZWQgZGV2aWNlIDpcIiArIGRldi5uYW1lKTtcclxuXHRcdFx0XHRpZiAoZGV2Lm5hbWUuc3RhcnRzV2l0aChcIk1TQ1wiKSlcclxuXHRcdFx0XHRcdGRldmljZSA9IGRldjtcclxuXHRcdFx0fSk7XHJcblx0XHRcdGxvZy5kZWJ1ZyhcIm5hdmlnYXRvci5ibHVldG9vdGguZ2V0RGV2aWNlcygpPVwiICsgZGV2aWNlKTtcclxuXHRcdH1cclxuXHRcdC8vIElmIG5vdCwgcmVxdWVzdCBmcm9tIHVzZXJcclxuXHRcdGlmIChkZXZpY2UgPT0gbnVsbCkge1xyXG5cdFx0XHRkZXZpY2UgPSBhd2FpdCBuYXZpZ2F0b3IuYmx1ZXRvb3RoXHJcblx0XHRcdFx0LnJlcXVlc3REZXZpY2Uoe1xyXG5cdFx0XHRcdFx0YWNjZXB0QWxsRGV2aWNlczogZmFsc2UsXHJcblx0XHRcdFx0XHRmaWx0ZXJzOiBbeyBuYW1lUHJlZml4OiBcIk1TQ1wiIH1dLFxyXG5cdFx0XHRcdFx0b3B0aW9uYWxTZXJ2aWNlczogW0JsdWVUb290aE1TQy5TZXJ2aWNlVXVpZF1cclxuXHRcdFx0XHR9KTtcclxuXHRcdH1cclxuXHRcdGJ0U3RhdGUuYnREZXZpY2UgPSBkZXZpY2U7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuREVWSUNFX1BBSVJFRDtcclxuXHRcdGxvZy5pbmZvKFwiQmx1ZXRvb3RoIGRldmljZSBcIiArIGRldmljZS5uYW1lICsgXCIgY29ubmVjdGVkLlwiKTtcclxuXHR9XHJcblx0Y2F0Y2ggKGVycikge1xyXG5cdFx0bG9nLndhcm4oXCIqKiBlcnJvciB3aGlsZSBjb25uZWN0aW5nOiBcIiArIGVyci5tZXNzYWdlKTtcclxuXHRcdGJ0U3RhdGUuYnRTZXJ2aWNlID0gbnVsbDtcclxuXHRcdGlmIChidFN0YXRlLmNoYXJSZWFkICE9IG51bGwpIHtcclxuXHRcdFx0dHJ5IHtcclxuXHRcdFx0XHRidFN0YXRlLmNoYXJSZWFkLnN0b3BOb3RpZmljYXRpb25zKCk7XHJcblx0XHRcdH0gY2F0Y2ggKGVycm9yKSB7IC8qIHRoZSBpbnRlcmZhY2UgaXMgYmVpbmcgY2xvc2VkIGFueXdheSAqLyB9XHJcblx0XHR9XHJcblx0XHRidFN0YXRlLmNoYXJSZWFkID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuY2hhcldyaXRlID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5FUlJPUjtcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJleGNlcHRpb25zXCJdKys7XHJcblx0fVxyXG59XHJcblxyXG5hc3luYyBmdW5jdGlvbiBmYWtlUGFpckRldmljZSgpIHtcclxuXHRidFN0YXRlLnN0YXRlID0gU3RhdGUuQ09OTkVDVElORztcclxuXHR2YXIgZm9yY2VTZWxlY3Rpb24gPSBidFN0YXRlLm9wdGlvbnNbXCJmb3JjZURldmljZVNlbGVjdGlvblwiXTtcclxuXHRsb2cuZGVidWcoXCJmYWtlUGFpckRldmljZShcIiArIGZvcmNlU2VsZWN0aW9uICsgXCIpXCIpO1xyXG5cdHRyeSB7XHJcblx0XHR2YXIgZGV2aWNlID0geyBuYW1lOiBcIkZha2VCVERldmljZVwiLCBnYXR0OiB7IGNvbm5lY3RlZDogdHJ1ZSB9IH07XHJcblx0XHRidFN0YXRlLmJ0RGV2aWNlID0gZGV2aWNlO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkRFVklDRV9QQUlSRUQ7XHJcblx0XHRsb2cuaW5mbyhcIkJsdWV0b290aCBkZXZpY2UgXCIgKyBkZXZpY2UubmFtZSArIFwiIGNvbm5lY3RlZC5cIik7XHJcblx0XHRhd2FpdCB1dGlscy5zbGVlcCg1MCk7XHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy53YXJuKFwiKiogZXJyb3Igd2hpbGUgY29ubmVjdGluZzogXCIgKyBlcnIubWVzc2FnZSk7XHJcblx0XHRidFN0YXRlLmJ0U2VydmljZSA9IG51bGw7XHJcblx0XHRidFN0YXRlLmNoYXJSZWFkID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuY2hhcldyaXRlID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5FUlJPUjtcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJleGNlcHRpb25zXCJdKys7XHJcblx0fVxyXG59XHJcblxyXG4vKipcclxuICogT25jZSB0aGUgZGV2aWNlIGlzIGF2YWlsYWJsZSwgaW5pdGlhbGl6ZSB0aGUgc2VydmljZSBhbmQgdGhlIDIgY2hhcmFjdGVyaXN0aWNzIG5lZWRlZC5cclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gYnRTdWJzY3JpYmUoKSB7XHJcblx0dHJ5IHtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5TVUJTQ1JJQklORztcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJzdWJjcmliZXNcIl0rKztcclxuXHRcdGxldCBkZXZpY2UgPSBidFN0YXRlLmJ0RGV2aWNlO1xyXG5cdFx0bGV0IHNlcnZlciA9IG51bGw7XHJcblxyXG5cdFx0aWYgKCFkZXZpY2U/LmdhdHQ/LmNvbm5lY3RlZCkge1xyXG5cdFx0XHRsb2cuZGVidWcoYENvbm5lY3RpbmcgdG8gR0FUVCBTZXJ2ZXIgb24gJHtkZXZpY2UubmFtZX0uLi5gKTtcclxuXHRcdFx0ZGV2aWNlLmFkZEV2ZW50TGlzdGVuZXIoXCJnYXR0c2VydmVyZGlzY29ubmVjdGVkXCIsIG9uRGlzY29ubmVjdGVkKTtcclxuXHRcdFx0dHJ5IHtcclxuXHRcdFx0XHRpZiAoYnRTdGF0ZS5idFNlcnZpY2U/LmNvbm5lY3RlZCkge1xyXG5cdFx0XHRcdFx0YnRTdGF0ZS5idFNlcnZpY2UuZGlzY29ubmVjdCgpO1xyXG5cdFx0XHRcdFx0YnRTdGF0ZS5idFNlcnZpY2UgPSBudWxsO1xyXG5cdFx0XHRcdFx0YXdhaXQgdXRpbHMuc2xlZXAoMTAwKTtcclxuXHRcdFx0XHR9XHJcblx0XHRcdH0gY2F0Y2ggKGVycikgeyAvKiB0aGUgc2VydmljZSBpcyByZXBsYWNlZCBiZWxvdyAqLyB9XHJcblxyXG5cdFx0XHRzZXJ2ZXIgPSBhd2FpdCBkZXZpY2UuZ2F0dC5jb25uZWN0KCk7XHJcblx0XHRcdGxvZy5kZWJ1ZyhcIj4gRm91bmQgR0FUVCBzZXJ2ZXJcIik7XHJcblx0XHR9XHJcblx0XHRlbHNlIHtcclxuXHRcdFx0bG9nLmRlYnVnKFwiR0FUVCBhbHJlYWR5IGNvbm5lY3RlZFwiKTtcclxuXHRcdFx0c2VydmVyID0gZGV2aWNlLmdhdHQ7XHJcblx0XHR9XHJcblxyXG5cdFx0YnRTdGF0ZS5idFNlcnZpY2UgPSBhd2FpdCBzZXJ2ZXIuZ2V0UHJpbWFyeVNlcnZpY2UoQmx1ZVRvb3RoTVNDLlNlcnZpY2VVdWlkKTtcclxuXHRcdGlmIChidFN0YXRlLmJ0U2VydmljZSA9PSBudWxsKVxyXG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJHQVRUIFNlcnZpY2UgcmVxdWVzdCBmYWlsZWRcIik7XHJcblx0XHRsb2cuZGVidWcoXCI+IEZvdW5kIFNlcmlhbCBzZXJ2aWNlXCIpO1xyXG5cdFx0YnRTdGF0ZS5jaGFyV3JpdGUgPSBhd2FpdCBidFN0YXRlLmJ0U2VydmljZS5nZXRDaGFyYWN0ZXJpc3RpYyhCbHVlVG9vdGhNU0MuTW9kYnVzUmVxdWVzdFV1aWQpO1xyXG5cdFx0bG9nLmRlYnVnKFwiPiBGb3VuZCB3cml0ZSBjaGFyYWN0ZXJpc3RpY1wiKTtcclxuXHRcdGJ0U3RhdGUuY2hhclJlYWQgPSBhd2FpdCBidFN0YXRlLmJ0U2VydmljZS5nZXRDaGFyYWN0ZXJpc3RpYyhCbHVlVG9vdGhNU0MuTW9kYnVzQW5zd2VyVXVpZCk7XHJcblx0XHRsb2cuZGVidWcoXCI+IEZvdW5kIHJlYWQgY2hhcmFjdGVyaXN0aWNcIik7XHJcblx0XHRidFN0YXRlLnJlc3BvbnNlID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuY2hhclJlYWQuYWRkRXZlbnRMaXN0ZW5lcihcImNoYXJhY3RlcmlzdGljdmFsdWVjaGFuZ2VkXCIsIGhhbmRsZU5vdGlmaWNhdGlvbnMpO1xyXG5cdFx0Ly8gQSByZWplY3Rpb24gbWVhbnMgdGhhdCBubyBhbnN3ZXIgY2FuIGJlIHJlY2VpdmVkIDogcmV0cnkgdGhlIHN1YnNjcmlwdGlvbi5cclxuXHRcdC8vIFNvbWUgYnJvd3NlcnMgbmV2ZXIgc2V0dGxlIHRoaXMgcHJvbWlzZSA6IGNhcnJ5IG9uIGFmdGVyIGEgZGVsYXksIGFzIGJlZm9yZS5cclxuXHRcdGF3YWl0IFByb21pc2UucmFjZShbYnRTdGF0ZS5jaGFyUmVhZC5zdGFydE5vdGlmaWNhdGlvbnMoKSwgdXRpbHMuc2xlZXAoTk9USUZJQ0FUSU9OU19USU1FT1VUX01TKV0pO1xyXG5cdFx0bG9nLmluZm8oXCI+IEJsdWV0b290aCBpbnRlcmZhY2VzIHJlYWR5LlwiKTtcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJsYXN0X2Nvbm5lY3RcIl0gPSBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCk7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuTUVURVJfSU5JVDtcclxuXHR9XHJcblx0Y2F0Y2ggKGVycikge1xyXG5cdFx0bG9nLndhcm4oXCIqKiBlcnJvciB3aGlsZSBzdWJzY3JpYmluZzogXCIgKyBlcnIubWVzc2FnZSk7XHJcblx0XHRpZiAoYnRTdGF0ZS5jaGFyUmVhZCAhPSBudWxsKSB7XHJcblx0XHRcdHRyeSB7XHJcblx0XHRcdFx0aWYgKGJ0U3RhdGUuYnREZXZpY2U/LmdhdHQ/LmNvbm5lY3RlZCkge1xyXG5cdFx0XHRcdFx0YnRTdGF0ZS5jaGFyUmVhZC5zdG9wTm90aWZpY2F0aW9ucygpO1xyXG5cdFx0XHRcdH1cclxuXHRcdFx0XHRidFN0YXRlLmJ0RGV2aWNlPy5nYXR0LmRpc2Nvbm5lY3QoKTtcclxuXHRcdFx0fSBjYXRjaCAoZXJyb3IpIHsgLyogdGhlIGludGVyZmFjZSBpcyBiZWluZyBjbG9zZWQgYW55d2F5ICovIH1cclxuXHRcdH1cclxuXHRcdGJ0U3RhdGUuY2hhclJlYWQgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5jaGFyV3JpdGUgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkRFVklDRV9QQUlSRUQ7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wiZXhjZXB0aW9uc1wiXSsrO1xyXG5cdH1cclxufVxyXG5cclxuYXN5bmMgZnVuY3Rpb24gZmFrZVN1YnNjcmliZSgpIHtcclxuXHR0cnkge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLlNVQlNDUklCSU5HO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcInN1YmNyaWJlc1wiXSsrO1xyXG5cdFx0bGV0IGRldmljZSA9IGJ0U3RhdGUuYnREZXZpY2U7XHJcblxyXG5cdFx0aWYgKCFkZXZpY2U/LmdhdHQ/LmNvbm5lY3RlZCkge1xyXG5cdFx0XHRsb2cuZGVidWcoYENvbm5lY3RpbmcgdG8gR0FUVCBTZXJ2ZXIgb24gJHtkZXZpY2UubmFtZX0uLi5gKTtcclxuXHRcdFx0ZGV2aWNlW1wiZ2F0dFwiXVtcImNvbm5lY3RlZFwiXSA9IHRydWU7XHJcblx0XHRcdGxvZy5kZWJ1ZyhcIj4gRm91bmQgR0FUVCBzZXJ2ZXJcIik7XHJcblx0XHR9XHJcblx0XHRlbHNlIHtcclxuXHRcdFx0bG9nLmRlYnVnKFwiR0FUVCBhbHJlYWR5IGNvbm5lY3RlZFwiKTtcclxuXHRcdH1cclxuXHJcblx0XHRidFN0YXRlLmJ0U2VydmljZSA9IHt9O1xyXG5cdFx0bG9nLmRlYnVnKFwiPiBGb3VuZCBTZXJpYWwgc2VydmljZVwiKTtcclxuXHRcdGJ0U3RhdGUuY2hhcldyaXRlID0ge307XHJcblx0XHRsb2cuZGVidWcoXCI+IEZvdW5kIHdyaXRlIGNoYXJhY3RlcmlzdGljXCIpO1xyXG5cdFx0YnRTdGF0ZS5jaGFyUmVhZCA9IHt9O1xyXG5cdFx0bG9nLmRlYnVnKFwiPiBGb3VuZCByZWFkIGNoYXJhY3RlcmlzdGljXCIpO1xyXG5cdFx0YnRTdGF0ZS5yZXNwb25zZSA9IG51bGw7XHJcblx0XHRsb2cuaW5mbyhcIj4gQmx1ZXRvb3RoIGludGVyZmFjZXMgcmVhZHkuXCIpO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImxhc3RfY29ubmVjdFwiXSA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKTtcclxuXHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwKTtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5NRVRFUl9JTklUO1xyXG5cdH1cclxuXHRjYXRjaCAoZXJyKSB7XHJcblx0XHRsb2cud2FybihcIioqIGVycm9yIHdoaWxlIHN1YnNjcmliaW5nOiBcIiArIGVyci5tZXNzYWdlKTtcclxuXHRcdGJ0U3RhdGUuY2hhclJlYWQgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5jaGFyV3JpdGUgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkRFVklDRV9QQUlSRUQ7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wiZXhjZXB0aW9uc1wiXSsrO1xyXG5cdH1cclxufVxyXG5cclxuXHJcbi8qKlxyXG4gKiBXaGVuIGlkbGUsIHRoaXMgZnVuY3Rpb24gaXMgY2FsbGVkXHJcbiAqIEByZXR1cm5zIHtib29sZWFufSB0cnVlIGlmIHRoZSBzdGF0ZSBvZiB0aGUgbWV0ZXIgd2FzIHJlYWRcclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gcmVmcmVzaCgpIHtcclxuXHRidFN0YXRlLnN0YXRlID0gU3RhdGUuQlVTWTtcclxuXHR0cnkge1xyXG5cdFx0Ly8gQ2hlY2sgdGhlIG1vZGUgZmlyc3RcclxuXHRcdHZhciBtb2RlID0gYXdhaXQgc2VuZWNhTVNDLmdldEN1cnJlbnRNb2RlKCk7XHJcblxyXG5cdFx0aWYgKG1vZGUgIT0gQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOKSB7XHJcblx0XHRcdGJ0U3RhdGUubWV0ZXIubW9kZSA9IG1vZGU7XHJcblxyXG5cdFx0XHRpZiAoYnRTdGF0ZS5tZXRlci5pc0dlbmVyYXRpb24oKSkge1xyXG5cdFx0XHRcdHZhciBzZXRwb2ludHMgPSBhd2FpdCBzZW5lY2FNU0MuZ2V0U2V0cG9pbnRzKGJ0U3RhdGUubWV0ZXIubW9kZSk7XHJcblx0XHRcdFx0YnRTdGF0ZS5sYXN0U2V0cG9pbnQgPSBzZXRwb2ludHM7XHJcblx0XHRcdH1cclxuXHJcblx0XHRcdGlmIChidFN0YXRlLm1ldGVyLmlzTWVhc3VyZW1lbnQoKSkge1xyXG5cdFx0XHRcdHZhciBtZWFzID0gYXdhaXQgc2VuZWNhTVNDLmdldE1lYXN1cmVzKGJ0U3RhdGUubWV0ZXIubW9kZSk7XHJcblx0XHRcdFx0YnRTdGF0ZS5sYXN0TWVhc3VyZSA9IG1lYXM7XHJcblx0XHRcdH1cclxuXHRcdH1cclxuXHJcblx0XHQvLyBSZWZyZXNoIGJhdHRlcnkgc3RhdHVzIHJlZ3VsYXJseSAoZXZlcnkgMTAgcmVmcmVzaCBjeWNsZXMgdG8gYXZvaWQgZXhjZXNzaXZlIGNvbW11bmljYXRpb24pXHJcblx0XHRpZiAoIWJ0U3RhdGUuYmF0dGVyeVJlZnJlc2hDb3VudGVyKSB7XHJcblx0XHRcdGJ0U3RhdGUuYmF0dGVyeVJlZnJlc2hDb3VudGVyID0gMDtcclxuXHRcdH1cclxuXHRcdGJ0U3RhdGUuYmF0dGVyeVJlZnJlc2hDb3VudGVyKys7XHJcblxyXG5cdFx0aWYgKGJ0U3RhdGUuYmF0dGVyeVJlZnJlc2hDb3VudGVyID49IDEwKSB7XHJcblx0XHRcdGJ0U3RhdGUubWV0ZXIuYmF0dGVyeSA9IGF3YWl0IHNlbmVjYU1TQy5nZXRCYXR0ZXJ5Vm9sdGFnZSgpO1xyXG5cdFx0XHRsb2cuZGVidWcoXCJcXHRcXHRCYXR0ZXJ5IHJlZnJlc2hlZDogXCIgKyBidFN0YXRlLm1ldGVyLmJhdHRlcnkgKyBcIlZcIik7XHJcblx0XHRcdGJ0U3RhdGUuYmF0dGVyeVJlZnJlc2hDb3VudGVyID0gMDtcclxuXHRcdFx0YnRTdGF0ZS5vcHRpb25zQ2hhbmdlZCA9IHRydWU7IC8vIHRoZSBvcHRpb25zIGNhbiBhbHNvIGJlIGNoYW5nZWQgb24gdGhlIG1ldGVyIGl0c2VsZlxyXG5cdFx0fVxyXG5cclxuXHRcdC8vIFJlYWQgbGFzdCA6IHRoZSBtZXRlciBhcHBsaWVzIGEgY2hhbmdlIG9mIGl0cyBvcHRpb25zIGFmdGVyIGl0IGhhcyBhbnN3ZXJlZCB0aGUgY29tbWFuZFxyXG5cdFx0aWYgKGJ0U3RhdGUub3B0aW9uc0NoYW5nZWQpIHtcclxuXHRcdFx0YnRTdGF0ZS5tZXRlci5lcnJvckJlZXAgPSBhd2FpdCBzZW5lY2FNU0MuZ2V0RXJyb3JCZWVwKCk7XHJcblx0XHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdEVycm9yIGJlZXAgcmVmcmVzaGVkOiBcIiArIGJ0U3RhdGUubWV0ZXIuZXJyb3JCZWVwKTtcclxuXHRcdFx0YnRTdGF0ZS5vcHRpb25zQ2hhbmdlZCA9IGZhbHNlO1xyXG5cdFx0fVxyXG5cclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdEZpbmlzaGVkIHJlZnJlc2hpbmcgY3VycmVudCBzdGF0ZVwiKTtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5JRExFO1xyXG5cdFx0cmV0dXJuIHRydWU7XHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy53YXJuKFwiRXJyb3Igd2hpbGUgcmVmcmVzaGluZyBtZWFzdXJlXCIgKyBlcnIpO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkRFVklDRV9QQUlSRUQ7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wiZXhjZXB0aW9uc1wiXSsrO1xyXG5cdFx0aWYgKGVyciBpbnN0YW5jZW9mIG1vZGJ1cy5Nb2RidXNFcnJvcilcclxuXHRcdFx0YnRTdGF0ZS5zdGF0c1tcIm1vZGJ1c19lcnJvcnNcIl0rKztcclxuXHRcdHJldHVybiBmYWxzZTtcclxuXHR9XHJcbn1cclxuXHJcbmZ1bmN0aW9uIFNldFNpbXVsYXRpb24odmFsdWUpIHtcclxuXHRzaW11bGF0aW9uID0gdmFsdWU7XHJcbn1cclxuXHJcbm1vZHVsZS5leHBvcnRzID0geyBzdGF0ZU1hY2hpbmUsIHdha2VGb3JDb21tYW5kLCBTZW5kQW5kUmVzcG9uc2UsIFNldFNpbXVsYXRpb24sIGhhbmRsZU5vdGlmaWNhdGlvbnMsIGZha2VSZXNwb25zZSwgUkVTUE9OU0VfVElNRU9VVF9NUyB9OyIsICIvKlxyXG4gKiBUaGlzIGZpbGUgY29udGFpbnMgdGhlIHB1YmxpYyBBUEkgb2YgdGhlIG1ldGVyLCBpLmUuIHRoZSBmdW5jdGlvbnMgZGVzaWduZWRcclxuICogdG8gYmUgY2FsbGVkIGZyb20gdGhpcmQgcGFydHkgY29kZS5cclxuICogMS0gUGFpcigpIDogYm9vbFxyXG4gKiAyLSBFeGVjdXRlKENvbW1hbmQpIDogYm9vbCArIEpTT04gdmVyc2lvblxyXG4gKiAzLSBTdG9wKCkgOiBib29sXHJcbiAqIDQtIEdldFN0YXRlKCkgOiBhcnJheSArIEpTT04gdmVyc2lvblxyXG4gKiA1LSBTaW1wbGVFeGVjdXRlKENvbW1hbmQpIDogcmV0dXJucyB0aGUgdXBkYXRlZCBtZWFzdXJlbWVudCBvciBudWxsXHJcbiAqL1xyXG5cclxudmFyIENvbW1hbmRSZXN1bHQgPSByZXF1aXJlKFwiLi9jbGFzc2VzL0NvbW1hbmRSZXN1bHRcIik7XHJcbnZhciBBUElTdGF0ZSA9IHJlcXVpcmUoXCIuL2NsYXNzZXMvQVBJU3RhdGVcIik7XHJcbnZhciBjb25zdGFudHMgPSByZXF1aXJlKFwiLi9jb25zdGFudHNcIik7XHJcbnZhciBibHVldG9vdGggPSByZXF1aXJlKFwiLi9ibHVldG9vdGhcIik7XHJcbnZhciB1dGlscyA9IHJlcXVpcmUoXCIuL3V0aWxzXCIpO1xyXG52YXIgbG9nID0gcmVxdWlyZShcImxvZ2xldmVsXCIpO1xyXG52YXIgbWV0ZXJBcGkgPSByZXF1aXJlKFwiLi9tZXRlckFwaVwiKTtcclxuXHJcbnZhciBidFN0YXRlID0gQVBJU3RhdGUuYnRTdGF0ZTtcclxudmFyIFN0YXRlID0gY29uc3RhbnRzLlN0YXRlO1xyXG5cclxuLyoqXHJcbiAqIFJldHVybnMgYSBjb3B5IG9mIHRoZSBjdXJyZW50IHN0YXRlXHJcbiAqIEByZXR1cm5zIHthcnJheX0gc3RhdHVzIG9mIG1ldGVyXHJcbiAqL1xyXG5hc3luYyBmdW5jdGlvbiBHZXRTdGF0ZSgpIHtcclxuXHRsZXQgcmVhZHkgPSBmYWxzZTtcclxuXHRsZXQgaW5pdGlhbGl6aW5nID0gZmFsc2U7XHJcblx0c3dpdGNoIChidFN0YXRlLnN0YXRlKSB7XHJcblx0Ly8gU3RhdGVzIHJlcXVpcmluZyB1c2VyIGlucHV0XHJcblx0Y2FzZSBTdGF0ZS5FUlJPUjpcclxuXHRjYXNlIFN0YXRlLlNUT1BQRUQ6XHJcblx0Y2FzZSBTdGF0ZS5OT1RfQ09OTkVDVEVEOlxyXG5cdFx0cmVhZHkgPSBmYWxzZTtcclxuXHRcdGluaXRpYWxpemluZyA9IGZhbHNlO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5CVVNZOlxyXG5cdGNhc2UgU3RhdGUuSURMRTpcclxuXHRcdHJlYWR5ID0gdHJ1ZTtcclxuXHRcdGluaXRpYWxpemluZyA9IGZhbHNlO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5DT05ORUNUSU5HOlxyXG5cdGNhc2UgU3RhdGUuREVWSUNFX1BBSVJFRDpcclxuXHRjYXNlIFN0YXRlLk1FVEVSX0lOSVQ6XHJcblx0Y2FzZSBTdGF0ZS5NRVRFUl9JTklUSUFMSVpJTkc6XHJcblx0Y2FzZSBTdGF0ZS5TVUJTQ1JJQklORzpcclxuXHRcdGluaXRpYWxpemluZyA9IHRydWU7XHJcblx0XHRyZWFkeSA9IGZhbHNlO1xyXG5cdFx0YnJlYWs7XHJcblx0ZGVmYXVsdDpcclxuXHRcdHJlYWR5ID0gZmFsc2U7XHJcblx0XHRpbml0aWFsaXppbmcgPSBmYWxzZTtcclxuXHR9XHJcblx0cmV0dXJuIHtcclxuXHRcdFwibGFzdFNldHBvaW50XCI6IGJ0U3RhdGUubGFzdFNldHBvaW50LFxyXG5cdFx0XCJsYXN0TWVhc3VyZVwiOiBidFN0YXRlLmxhc3RNZWFzdXJlLFxyXG5cdFx0XCJkZXZpY2VOYW1lXCI6IGJ0U3RhdGUuYnREZXZpY2UgPyBidFN0YXRlLmJ0RGV2aWNlLm5hbWUgOiBcIlwiLFxyXG5cdFx0XCJkZXZpY2VTZXJpYWxcIjogYnRTdGF0ZS5tZXRlcj8uc2VyaWFsLFxyXG5cdFx0XCJkZXZpY2VGaXJtd2FyZVwiOiBidFN0YXRlLm1ldGVyPy5maXJtd2FyZSxcclxuXHRcdFwic3RhdHNcIjogYnRTdGF0ZS5zdGF0cyxcclxuXHRcdFwiZGV2aWNlTW9kZVwiOiBidFN0YXRlLm1ldGVyPy5tb2RlLFxyXG5cdFx0XCJzdGF0dXNcIjogYnRTdGF0ZS5zdGF0ZSxcclxuXHRcdFwiYmF0dGVyeUxldmVsXCI6IGJ0U3RhdGUubWV0ZXI/LmJhdHRlcnksXHJcblx0XHRcImVycm9yQmVlcFwiOiBidFN0YXRlLm1ldGVyPy5lcnJvckJlZXAgPz8gbnVsbCxcclxuXHRcdFwicmVhZHlcIjogcmVhZHksXHJcblx0XHRcImluaXRpYWxpemluZ1wiOiBpbml0aWFsaXppbmdcclxuXHR9O1xyXG59XHJcblxyXG4vKipcclxuICogUHJvdmlkZWQgZm9yIGNvbXBhdGliaWxpdHkgd2l0aCBCbGF6b3JcclxuICogQHJldHVybnMge3N0cmluZ30gSlNPTiBzdGF0ZSBvYmplY3RcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIEdldFN0YXRlSlNPTigpIHtcclxuXHRyZXR1cm4gSlNPTi5zdHJpbmdpZnkoYXdhaXQgR2V0U3RhdGUoKSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBFeGVjdXRlIGNvbW1hbmQgd2l0aCBzZXRwb2ludHMsIEpTT04gdmVyc2lvblxyXG4gKiBAcGFyYW0ge3N0cmluZ30ganNvbkNvbW1hbmQgdGhlIGNvbW1hbmQgdG8gZXhlY3V0ZVxyXG4gKiBAcmV0dXJucyB7c3RyaW5nfSBKU09OIGNvbW1hbmQgb2JqZWN0XHJcbiAqL1xyXG5hc3luYyBmdW5jdGlvbiBFeGVjdXRlSlNPTihqc29uQ29tbWFuZCkge1xyXG5cdGxldCBjb21tYW5kID0gSlNPTi5wYXJzZShqc29uQ29tbWFuZCk7XHJcblx0Ly8gZGVzZXJpYWxpemVkIG9iamVjdCBoYXMgbG9zdCBpdHMgbWV0aG9kcywgbGV0J3MgcmVjcmVhdGUgYSBjb21wbGV0ZSBvbmUuXHJcblx0bGV0IGNvbW1hbmQyID0gbWV0ZXJBcGkuQ29tbWFuZC5DcmVhdGVUd29TUChjb21tYW5kLnR5cGUsIGNvbW1hbmQuc2V0cG9pbnQsIGNvbW1hbmQuc2V0cG9pbnQyKTtcclxuXHRyZXR1cm4gSlNPTi5zdHJpbmdpZnkoYXdhaXQgRXhlY3V0ZShjb21tYW5kMikpO1xyXG59XHJcblxyXG5hc3luYyBmdW5jdGlvbiBTaW1wbGVFeGVjdXRlSlNPTihqc29uQ29tbWFuZCkge1xyXG5cdGxldCBjb21tYW5kID0gSlNPTi5wYXJzZShqc29uQ29tbWFuZCk7XHJcblx0Ly8gZGVzZXJpYWxpemVkIG9iamVjdCBoYXMgbG9zdCBpdHMgbWV0aG9kcywgbGV0J3MgcmVjcmVhdGUgYSBjb21wbGV0ZSBvbmUuXHJcblx0bGV0IGNvbW1hbmQyID0gbWV0ZXJBcGkuQ29tbWFuZC5DcmVhdGVUd29TUChjb21tYW5kLnR5cGUsIGNvbW1hbmQuc2V0cG9pbnQsIGNvbW1hbmQuc2V0cG9pbnQyKTtcclxuXHRyZXR1cm4gSlNPTi5zdHJpbmdpZnkoYXdhaXQgU2ltcGxlRXhlY3V0ZShjb21tYW5kMikpO1xyXG59XHJcblxyXG4vKipcclxuICogRXhlY3V0ZSBhIGNvbW1hbmQgYW5kIHJldHVybnMgdGhlIG1lYXN1cmVtZW50IG9yIHNldHBvaW50IHdpdGggZXJyb3IgZmxhZyBhbmQgbWVzc2FnZVxyXG4gKiBAcGFyYW0ge0NvbW1hbmR9IGNvbW1hbmRcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIFNpbXBsZUV4ZWN1dGUoY29tbWFuZCkge1xyXG5cdGNvbnN0IFNJTVBMRV9FWEVDVVRFX1RJTUVPVVRfUyA9IDU7XHJcblx0dmFyIGNyID0gbmV3IENvbW1hbmRSZXN1bHQoKTtcclxuXHJcblx0bG9nLmluZm8oXCJTaW1wbGVFeGVjdXRlIGNhbGxlZC4uLlwiKTtcclxuXHJcblx0aWYgKGNvbW1hbmQgPT0gbnVsbCkge1xyXG5cdFx0Y3Iuc3VjY2VzcyA9IGZhbHNlO1xyXG5cdFx0Y3IubWVzc2FnZSA9IFwiSW52YWxpZCBjb21tYW5kXCI7XHJcblx0XHRyZXR1cm4gY3I7XHJcblx0fVxyXG5cclxuXHRjb21tYW5kLnBlbmRpbmcgPSB0cnVlOyAvLyBJbiBjYXNlIGNhbGxlciBkb2VzIG5vdCBzZXQgcGVuZGluZyBmbGFnXHJcblxyXG5cdC8vIEZhaWwgaW1tZWRpYXRlbHkgaWYgbm90IHBhaXJlZC5cclxuXHRpZiAoIWJ0U3RhdGUuc3RhcnRlZCkge1xyXG5cdFx0Y3Iuc3VjY2VzcyA9IGZhbHNlO1xyXG5cdFx0Y3IubWVzc2FnZSA9IFwiRGV2aWNlIGlzIG5vdCBwYWlyZWRcIjtcclxuXHRcdGxvZy53YXJuKGNyLm1lc3NhZ2UpO1xyXG5cdFx0cmV0dXJuIGNyO1xyXG5cdH1cclxuXHJcblx0Ly8gQW5vdGhlciBjb21tYW5kIG1heSBiZSBwZW5kaW5nLlxyXG5cdGlmIChidFN0YXRlLmNvbW1hbmQgIT0gbnVsbCAmJiBidFN0YXRlLmNvbW1hbmQucGVuZGluZykge1xyXG5cdFx0Y3Iuc3VjY2VzcyA9IGZhbHNlO1xyXG5cdFx0Y3IubWVzc2FnZSA9IFwiQW5vdGhlciBjb21tYW5kIGlzIHBlbmRpbmdcIjtcclxuXHRcdGxvZy53YXJuKGNyLm1lc3NhZ2UpO1xyXG5cdFx0cmV0dXJuIGNyO1xyXG5cdH1cclxuXHJcblx0Ly8gV2FpdCBmb3IgY29tcGxldGlvbiBvZiB0aGUgY29tbWFuZCwgb3IgaGFsdCBvZiB0aGUgc3RhdGUgbWFjaGluZVxyXG5cdGJ0U3RhdGUuY29tbWFuZCA9IGNvbW1hbmQ7XHJcblx0Ymx1ZXRvb3RoLndha2VGb3JDb21tYW5kKCk7XHJcblx0YXdhaXQgdXRpbHMud2FpdEZvclRpbWVvdXQoKCkgPT4gIWNvbW1hbmQucGVuZGluZyB8fCBidFN0YXRlLnN0YXRlID09IFN0YXRlLlNUT1BQRUQsIFNJTVBMRV9FWEVDVVRFX1RJTUVPVVRfUyk7XHJcblxyXG5cdC8vIENoZWNrIGlmIGVycm9yIG9yIHRpbWVvdXRzXHJcblx0aWYgKGNvbW1hbmQuZXJyb3IgfHwgY29tbWFuZC5wZW5kaW5nKSB7XHJcblx0XHRjci5zdWNjZXNzID0gZmFsc2U7XHJcblx0XHRjci5tZXNzYWdlID0gXCJFcnJvciB3aGlsZSBleGVjdXRpbmcgdGhlIGNvbW1hbmQuXCI7XHJcblx0XHRsb2cud2Fybihjci5tZXNzYWdlKTtcclxuXHJcblx0XHQvLyBSZXNldCB0aGUgYWN0aXZlIGNvbW1hbmQsIHVubGVzcyBhbm90aGVyIG9uZSB0b29rIGl0cyBwbGFjZVxyXG5cdFx0aWYgKGJ0U3RhdGUuY29tbWFuZCA9PT0gY29tbWFuZCkge1xyXG5cdFx0XHRidFN0YXRlLmNvbW1hbmQgPSBudWxsO1xyXG5cdFx0fVxyXG5cdFx0cmV0dXJuIGNyO1xyXG5cdH1cclxuXHJcblx0Ly8gU3RhdGUgaXMgdXBkYXRlZCBieSBleGVjdXRlIGNvbW1hbmQsIHNvIHdlIGNhbiB1c2UgYnRTdGF0ZSByaWdodCBhd2F5XHJcblx0aWYgKHV0aWxzLmlzR2VuZXJhdGlvbihjb21tYW5kLnR5cGUpKSB7XHJcblx0XHRjci52YWx1ZSA9IGJ0U3RhdGUubGFzdFNldHBvaW50W1wiVmFsdWVcIl07XHJcblx0XHRjci51bml0ID0gYnRTdGF0ZS5sYXN0U2V0cG9pbnRbXCJVbml0XCJdO1xyXG5cdH1cclxuXHRlbHNlIGlmICh1dGlscy5pc01lYXN1cmVtZW50KGNvbW1hbmQudHlwZSkpIHtcclxuXHRcdGNyLnZhbHVlID0gYnRTdGF0ZS5sYXN0TWVhc3VyZVtcIlZhbHVlXCJdO1xyXG5cdFx0Y3IudW5pdCA9IGJ0U3RhdGUubGFzdE1lYXN1cmVbXCJVbml0XCJdO1xyXG5cdFx0Y3Iuc2Vjb25kYXJ5X3ZhbHVlID0gYnRTdGF0ZS5sYXN0TWVhc3VyZVtcIlNlY29uZGFyeVZhbHVlXCJdO1xyXG5cdFx0Y3Iuc2Vjb25kYXJ5X3VuaXQgPSBidFN0YXRlLmxhc3RNZWFzdXJlW1wiU2Vjb25kYXJ5VW5pdFwiXTtcclxuXHR9XHJcblx0ZWxzZSB7XHJcblx0XHRjci52YWx1ZSA9IDAuMDsgLy8gU2V0dGluZ3MgY29tbWFuZHM7XHJcblx0fVxyXG5cclxuXHRjci5zdWNjZXNzID0gdHJ1ZTtcclxuXHRjci5tZXNzYWdlID0gXCJDb21tYW5kIGV4ZWN1dGVkIHN1Y2Nlc3NmdWxseVwiO1xyXG5cdHJldHVybiBjcjtcclxufVxyXG5cclxuLyoqXHJcbiAqIEV4dGVybmFsIGludGVyZmFjZSB0byByZXF1aXJlIGEgY29tbWFuZCB0byBiZSBleGVjdXRlZC5cclxuICogVGhlIGJsdWV0b290aCBkZXZpY2UgcGFpcmluZyB3aW5kb3cgd2lsbCBvcGVuIGlmIGRldmljZSBpcyBub3QgY29ubmVjdGVkLlxyXG4gKiBUaGlzIG1heSBmYWlsIGlmIGNhbGxlZCBvdXRzaWRlIGEgdXNlciBnZXN0dXJlLlxyXG4gKiBAcGFyYW0ge0NvbW1hbmR9IGNvbW1hbmRcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIEV4ZWN1dGUoY29tbWFuZCkge1xyXG5cdGxvZy5pbmZvKFwiRXhlY3V0ZSBjYWxsZWQuLi5cIik7XHJcblxyXG5cdGlmIChjb21tYW5kID09IG51bGwpXHJcblx0XHRyZXR1cm4gbnVsbDtcclxuXHJcblx0Y29tbWFuZC5wZW5kaW5nID0gdHJ1ZTtcclxuXHJcblx0dmFyIGNwdCA9IDA7XHJcblx0d2hpbGUgKGJ0U3RhdGUuY29tbWFuZCAhPSBudWxsICYmIGJ0U3RhdGUuY29tbWFuZC5wZW5kaW5nICYmIGNwdCA8IDMwMCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiV2FpdGluZyBmb3IgY3VycmVudCBjb21tYW5kIHRvIGNvbXBsZXRlLi4uXCIpO1xyXG5cdFx0YXdhaXQgdXRpbHMuc2xlZXAoMTAwKTtcclxuXHRcdGNwdCsrO1xyXG5cdH1cclxuXHJcblx0bG9nLmluZm8oXCJTZXR0aW5nIG5ldyBjb21tYW5kIDpcIiArIGNvbW1hbmQpO1xyXG5cdGJ0U3RhdGUuY29tbWFuZCA9IGNvbW1hbmQ7XHJcblxyXG5cdC8vIFN0YXJ0IHRoZSByZWd1bGFyIHN0YXRlIG1hY2hpbmVcclxuXHRpZiAoIWJ0U3RhdGUuc3RhcnRlZCkge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLk5PVF9DT05ORUNURUQ7XHJcblx0XHR0cnkge1xyXG5cdFx0XHRhd2FpdCBibHVldG9vdGguc3RhdGVNYWNoaW5lKCk7XHJcblx0XHR9IGNhdGNoIChlcnIpIHtcclxuXHRcdFx0bG9nLmVycm9yKFwiRmFpbGVkIHRvIHN0YXJ0IHN0YXRlIG1hY2hpbmU6XCIsIGVycik7XHJcblx0XHRcdGNvbW1hbmQuZXJyb3IgPSB0cnVlO1xyXG5cdFx0XHRjb21tYW5kLnBlbmRpbmcgPSBmYWxzZTtcclxuXHRcdFx0cmV0dXJuIGNvbW1hbmQ7XHJcblx0XHR9XHJcblx0fVxyXG5cdGVsc2Uge1xyXG5cdFx0Ymx1ZXRvb3RoLndha2VGb3JDb21tYW5kKCk7XHJcblx0fVxyXG5cclxuXHQvLyBXYWl0IGZvciBjb21wbGV0aW9uIG9mIHRoZSBjb21tYW5kLCBvciBoYWx0IG9mIHRoZSBzdGF0ZSBtYWNoaW5lXHJcblx0YXdhaXQgdXRpbHMud2FpdEZvcigoKSA9PiAhY29tbWFuZC5wZW5kaW5nIHx8IGJ0U3RhdGUuc3RhdGUgPT0gU3RhdGUuU1RPUFBFRCk7XHJcblxyXG5cdC8vIFJldHVybiB0aGUgY29tbWFuZCBvYmplY3QgcmVzdWx0XHJcblx0cmV0dXJuIGNvbW1hbmQ7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBNVVNUIEJFIENBTExFRCBGUk9NIEEgVVNFUiBHRVNUVVJFIEVWRU5UIEhBTkRMRVJcclxuICAqIEByZXR1cm5zIHtib29sZWFufSB0cnVlIGlmIG1ldGVyIGlzIHJlYWR5IHRvIGV4ZWN1dGUgY29tbWFuZFxyXG4gKiAqL1xyXG5hc3luYyBmdW5jdGlvbiBQYWlyKGZvcmNlU2VsZWN0aW9uID0gZmFsc2UpIHtcclxuXHRsb2cuaW5mbyhcIlBhaXIoXCIgKyBmb3JjZVNlbGVjdGlvbiArIFwiKSBjYWxsZWQuLi5cIik7XHJcblxyXG5cdGJ0U3RhdGUub3B0aW9uc1tcImZvcmNlRGV2aWNlU2VsZWN0aW9uXCJdID0gZm9yY2VTZWxlY3Rpb247XHJcblxyXG5cdGlmICghYnRTdGF0ZS5zdGFydGVkKSB7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuTk9UX0NPTk5FQ1RFRDtcclxuXHRcdGJsdWV0b290aC5zdGF0ZU1hY2hpbmUoKS5jYXRjaCgoZXJyKSA9PiB7XHJcblx0XHRcdGxvZy5lcnJvcihcIlN0YXRlIG1hY2hpbmUgZmFpbGVkIGR1cmluZyBwYWlyaW5nOlwiLCBlcnIpO1xyXG5cdFx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuRVJST1I7XHJcblx0XHR9KTsgLy8gU3RhcnQgaXRcclxuXHR9XHJcblx0ZWxzZSBpZiAoYnRTdGF0ZS5zdGF0ZSA9PSBTdGF0ZS5FUlJPUikge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLk5PVF9DT05ORUNURUQ7IC8vIFRyeSB0byByZXN0YXJ0XHJcblx0fVxyXG5cdGF3YWl0IHV0aWxzLndhaXRGb3IoKCkgPT4gYnRTdGF0ZS5zdGF0ZSA9PSBTdGF0ZS5JRExFIHx8IGJ0U3RhdGUuc3RhdGUgPT0gU3RhdGUuU1RPUFBFRCk7XHJcblx0bG9nLmluZm8oXCJQYWlyaW5nIGNvbXBsZXRlZCwgc3RhdGUgOlwiLCBidFN0YXRlLnN0YXRlKTtcclxuXHRyZXR1cm4gKGJ0U3RhdGUuc3RhdGUgIT0gU3RhdGUuU1RPUFBFRCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBTdG9wcyB0aGUgc3RhdGUgbWFjaGluZSBhbmQgZGlzY29ubmVjdHMgYmx1ZXRvb3RoLlxyXG4gKiAqL1xyXG5hc3luYyBmdW5jdGlvbiBTdG9wKCkge1xyXG5cdGxvZy5pbmZvKFwiU3RvcCByZXF1ZXN0IHJlY2VpdmVkXCIpO1xyXG5cclxuXHRidFN0YXRlLnN0b3BSZXF1ZXN0ID0gdHJ1ZTtcclxuXHRhd2FpdCB1dGlscy5zbGVlcCgxMDApO1xyXG5cclxuXHR3aGlsZSAoYnRTdGF0ZS5zdGFydGVkIHx8IChidFN0YXRlLnN0YXRlICE9IFN0YXRlLlNUT1BQRUQgJiYgYnRTdGF0ZS5zdGF0ZSAhPSBTdGF0ZS5OT1RfQ09OTkVDVEVEKSkge1xyXG5cdFx0YnRTdGF0ZS5zdG9wUmVxdWVzdCA9IHRydWU7XHJcblx0XHRhd2FpdCB1dGlscy5zbGVlcCgxMDApO1xyXG5cdH1cclxuXHRidFN0YXRlLmNvbW1hbmQgPSBudWxsO1xyXG5cdGJ0U3RhdGUuc3RvcFJlcXVlc3QgPSBmYWxzZTtcclxuXHRsb2cud2FybihcIlN0b3BwZWQgb24gcmVxdWVzdC5cIik7XHJcblx0cmV0dXJuIHRydWU7XHJcbn1cclxuXHJcbm1vZHVsZS5leHBvcnRzID0geyBTdG9wLCBQYWlyLCBFeGVjdXRlLCBFeGVjdXRlSlNPTiwgU2ltcGxlRXhlY3V0ZSwgU2ltcGxlRXhlY3V0ZUpTT04sIEdldFN0YXRlLCBHZXRTdGF0ZUpTT04sIGxvZyB9OyIsICJcdUZFRkZcInVzZSBzdHJpY3RcIjtcclxuXHJcbmNvbnN0IGxvZyA9IHJlcXVpcmUoXCJsb2dsZXZlbFwiKTtcclxuY29uc3QgY29uc3RhbnRzID0gcmVxdWlyZShcIi4vY29uc3RhbnRzXCIpO1xyXG5jb25zdCB1dGlscyA9IHJlcXVpcmUoXCIuL3V0aWxzXCIpO1xyXG5jb25zdCBDb21tYW5kID0gcmVxdWlyZShcIi4vY2xhc3Nlcy9Db21tYW5kXCIpO1xyXG5jb25zdCBQdWJsaWNBUEkgPSByZXF1aXJlKFwiLi9tZXRlclB1YmxpY0FQSVwiKTtcclxuY29uc3QgVGVzdERhdGEgPSByZXF1aXJlKFwiLi9tb2RidXNUZXN0RGF0YVwiKTtcclxuXHJcbmxvZy5zZXRMZXZlbChsb2cubGV2ZWxzLkVSUk9SLCB0cnVlKTtcclxuXHJcbmV4cG9ydHMuU3RvcCA9IFB1YmxpY0FQSS5TdG9wO1xyXG5leHBvcnRzLlBhaXIgPSBQdWJsaWNBUEkuUGFpcjtcclxuZXhwb3J0cy5FeGVjdXRlID0gUHVibGljQVBJLkV4ZWN1dGU7XHJcbmV4cG9ydHMuU2ltcGxlRXhlY3V0ZSA9IFB1YmxpY0FQSS5TaW1wbGVFeGVjdXRlO1xyXG5leHBvcnRzLkdldFN0YXRlID0gUHVibGljQVBJLkdldFN0YXRlO1xyXG5leHBvcnRzLlN0YXRlID0gY29uc3RhbnRzLlN0YXRlO1xyXG5leHBvcnRzLkNvbW1hbmRUeXBlID0gY29uc3RhbnRzLkNvbW1hbmRUeXBlO1xyXG5leHBvcnRzLkNvbW1hbmQgPSBDb21tYW5kO1xyXG5leHBvcnRzLlBhcnNlID0gdXRpbHMuUGFyc2U7XHJcbmV4cG9ydHMubG9nID0gbG9nO1xyXG5leHBvcnRzLkdldFN0YXRlSlNPTiA9IFB1YmxpY0FQSS5HZXRTdGF0ZUpTT047XHJcbmV4cG9ydHMuRXhlY3V0ZUpTT04gPSBQdWJsaWNBUEkuRXhlY3V0ZUpTT047XHJcbmV4cG9ydHMuU2ltcGxlRXhlY3V0ZUpTT04gPSBQdWJsaWNBUEkuU2ltcGxlRXhlY3V0ZUpTT047XHJcbmV4cG9ydHMuR2V0SnNvblRyYWNlcyA9IFRlc3REYXRhLkdldEpzb25UcmFjZXM7XHJcblxyXG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBTUEsT0FBQyxTQUFVLE1BQU0sWUFBWTtBQUN6QjtBQUNBLFlBQUksT0FBTyxXQUFXLGNBQWMsT0FBTyxLQUFLO0FBQzVDLGlCQUFPLFVBQVU7QUFBQSxRQUNyQixXQUFXLE9BQU8sV0FBVyxZQUFZLE9BQU8sU0FBUztBQUNyRCxpQkFBTyxVQUFVLFdBQVc7QUFBQSxRQUNoQyxPQUFPO0FBQ0gsZUFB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QUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQTtBQUFBLFVBRUMsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtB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
