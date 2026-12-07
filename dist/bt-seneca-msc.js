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
      module.exports = { sleep, waitFor, waitForTimeout, isGeneration, isMeasurement, isSetting, isValid, Parse, buf2hex, hex2buf };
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
            case CommandType.V:
            case CommandType.mV:
            case CommandType.mA_active:
            case CommandType.mA_passive:
            case CommandType.PulseTrain:
              await utils.sleep(1e3);
              result = await this.clearStatistics();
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
            if (btState.state_cpt > Math.floor(TIMEOUT_MS / DELAY_MS)) {
              log.warn("Timeout in METER_INITIALIZING");
              if (simulation) {
                nextAction = fakeSubscribe;
              } else {
                nextAction = btSubscribe;
              }
              btState.state_cpt = 0;
            }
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
            if (btState.state_cpt > Math.floor(TIMEOUT_MS / DELAY_MS)) {
              log.warn("Timeout in BUSY");
              if (simulation) {
                nextAction = fakeSubscribe;
              } else {
                nextAction = btSubscribe;
              }
              btState.state_cpt = 0;
            }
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
        if (nextAction != void 0) {
          log.debug("	Executing:" + nextAction.name);
          try {
            await nextAction();
          } catch (e) {
            log.error("Exception in state machine", e);
          }
        }
        if (btState.state != State.STOPPED) {
          utils.sleep(DELAY_MS).then(() => stateMachine()).catch((err) => {
            log.error("State machine error:", err);
            btState.state = State.ERROR;
          });
        } else {
          log.debug("	Terminating State machine");
          btState.started = false;
        }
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
          result = await senecaMSC.switchOff();
          if (result != ResultCode.SUCCESS) {
            throw new Error("Cannot switch meter off before command write!");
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
            result = await senecaMSC.changeMode(command.type);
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
          await utils.sleep(500);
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
          await utils.sleep(50);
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
      module.exports = { stateMachine, SendAndResponse, SetSimulation, handleNotifications, fakeResponse, RESPONSE_TIMEOUT_MS };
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
        if (command != null) {
          await utils.waitForTimeout(() => !command.pending || btState.state == State.STOPPED, SIMPLE_EXECUTE_TIMEOUT_S);
        }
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
        }
        if (command != null) {
          await utils.waitFor(() => !command.pending || btState.state == State.STOPPED);
        }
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vbm9kZV9tb2R1bGVzL2xvZ2xldmVsL2xpYi9sb2dsZXZlbC5qcyIsICIuLi9jb25zdGFudHMuanMiLCAiLi4vdXRpbHMuanMiLCAiLi4vY2xhc3Nlcy9Db21tYW5kLmpzIiwgIi4uL2NsYXNzZXMvQ29tbWFuZFJlc3VsdC5qcyIsICIuLi9jbGFzc2VzL01ldGVyU3RhdGUuanMiLCAiLi4vY2xhc3Nlcy9BUElTdGF0ZS5qcyIsICIuLi9tb2RidXNSdHUuanMiLCAiLi4vc2VuZWNhTW9kYnVzLmpzIiwgIi4uL2NsYXNzZXMvU2VuZWNhTVNDLmpzIiwgIi4uL21vZGJ1c1Rlc3REYXRhLmpzIiwgIi4uL2JsdWV0b290aC5qcyIsICIuLi9tZXRlclB1YmxpY0FQSS5qcyIsICIuLi9tZXRlckFwaS5qcyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLypcbiogbG9nbGV2ZWwgLSBodHRwczovL2dpdGh1Yi5jb20vcGltdGVycnkvbG9nbGV2ZWxcbipcbiogQ29weXJpZ2h0IChjKSAyMDEzIFRpbSBQZXJyeVxuKiBMaWNlbnNlZCB1bmRlciB0aGUgTUlUIGxpY2Vuc2UuXG4qL1xuKGZ1bmN0aW9uIChyb290LCBkZWZpbml0aW9uKSB7XG4gICAgXCJ1c2Ugc3RyaWN0XCI7XG4gICAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgICAgICBkZWZpbmUoZGVmaW5pdGlvbik7XG4gICAgfSBlbHNlIGlmICh0eXBlb2YgbW9kdWxlID09PSAnb2JqZWN0JyAmJiBtb2R1bGUuZXhwb3J0cykge1xuICAgICAgICBtb2R1bGUuZXhwb3J0cyA9IGRlZmluaXRpb24oKTtcbiAgICB9IGVsc2Uge1xuICAgICAgICByb290LmxvZyA9IGRlZmluaXRpb24oKTtcbiAgICB9XG59KHRoaXMsIGZ1bmN0aW9uICgpIHtcbiAgICBcInVzZSBzdHJpY3RcIjtcblxuICAgIC8vIFNsaWdodGx5IGR1YmlvdXMgdHJpY2tzIHRvIGN1dCBkb3duIG1pbmltaXplZCBmaWxlIHNpemVcbiAgICB2YXIgbm9vcCA9IGZ1bmN0aW9uKCkge307XG4gICAgdmFyIHVuZGVmaW5lZFR5cGUgPSBcInVuZGVmaW5lZFwiO1xuICAgIHZhciBpc0lFID0gKHR5cGVvZiB3aW5kb3cgIT09IHVuZGVmaW5lZFR5cGUpICYmICh0eXBlb2Ygd2luZG93Lm5hdmlnYXRvciAhPT0gdW5kZWZpbmVkVHlwZSkgJiYgKFxuICAgICAgICAvVHJpZGVudFxcL3xNU0lFIC8udGVzdCh3aW5kb3cubmF2aWdhdG9yLnVzZXJBZ2VudClcbiAgICApO1xuXG4gICAgdmFyIGxvZ01ldGhvZHMgPSBbXG4gICAgICAgIFwidHJhY2VcIixcbiAgICAgICAgXCJkZWJ1Z1wiLFxuICAgICAgICBcImluZm9cIixcbiAgICAgICAgXCJ3YXJuXCIsXG4gICAgICAgIFwiZXJyb3JcIlxuICAgIF07XG5cbiAgICB2YXIgX2xvZ2dlcnNCeU5hbWUgPSB7fTtcbiAgICB2YXIgZGVmYXVsdExvZ2dlciA9IG51bGw7XG5cbiAgICAvLyBDcm9zcy1icm93c2VyIGJpbmQgZXF1aXZhbGVudCB0aGF0IHdvcmtzIGF0IGxlYXN0IGJhY2sgdG8gSUU2XG4gICAgZnVuY3Rpb24gYmluZE1ldGhvZChvYmosIG1ldGhvZE5hbWUpIHtcbiAgICAgICAgdmFyIG1ldGhvZCA9IG9ialttZXRob2ROYW1lXTtcbiAgICAgICAgaWYgKHR5cGVvZiBtZXRob2QuYmluZCA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgICAgcmV0dXJuIG1ldGhvZC5iaW5kKG9iaik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIHJldHVybiBGdW5jdGlvbi5wcm90b3R5cGUuYmluZC5jYWxsKG1ldGhvZCwgb2JqKTtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgICAgICAvLyBNaXNzaW5nIGJpbmQgc2hpbSBvciBJRTggKyBNb2Rlcm5penIsIGZhbGxiYWNrIHRvIHdyYXBwaW5nXG4gICAgICAgICAgICAgICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gRnVuY3Rpb24ucHJvdG90eXBlLmFwcGx5LmFwcGx5KG1ldGhvZCwgW29iaiwgYXJndW1lbnRzXSk7XG4gICAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRyYWNlKCkgZG9lc24ndCBwcmludCB0aGUgbWVzc2FnZSBpbiBJRSwgc28gZm9yIHRoYXQgY2FzZSB3ZSBuZWVkIHRvIHdyYXAgaXRcbiAgICBmdW5jdGlvbiB0cmFjZUZvcklFKCkge1xuICAgICAgICBpZiAoY29uc29sZS5sb2cpIHtcbiAgICAgICAgICAgIGlmIChjb25zb2xlLmxvZy5hcHBseSkge1xuICAgICAgICAgICAgICAgIGNvbnNvbGUubG9nLmFwcGx5KGNvbnNvbGUsIGFyZ3VtZW50cyk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIC8vIEluIG9sZCBJRSwgbmF0aXZlIGNvbnNvbGUgbWV0aG9kcyB0aGVtc2VsdmVzIGRvbid0IGhhdmUgYXBwbHkoKS5cbiAgICAgICAgICAgICAgICBGdW5jdGlvbi5wcm90b3R5cGUuYXBwbHkuYXBwbHkoY29uc29sZS5sb2csIFtjb25zb2xlLCBhcmd1bWVudHNdKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoY29uc29sZS50cmFjZSkgY29uc29sZS50cmFjZSgpO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIHRoZSBiZXN0IGxvZ2dpbmcgbWV0aG9kIHBvc3NpYmxlIGZvciB0aGlzIGVudlxuICAgIC8vIFdoZXJldmVyIHBvc3NpYmxlIHdlIHdhbnQgdG8gYmluZCwgbm90IHdyYXAsIHRvIHByZXNlcnZlIHN0YWNrIHRyYWNlc1xuICAgIGZ1bmN0aW9uIHJlYWxNZXRob2QobWV0aG9kTmFtZSkge1xuICAgICAgICBpZiAobWV0aG9kTmFtZSA9PT0gJ2RlYnVnJykge1xuICAgICAgICAgICAgbWV0aG9kTmFtZSA9ICdsb2cnO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHR5cGVvZiBjb25zb2xlID09PSB1bmRlZmluZWRUeXBlKSB7XG4gICAgICAgICAgICByZXR1cm4gZmFsc2U7IC8vIE5vIG1ldGhvZCBwb3NzaWJsZSwgZm9yIG5vdyAtIGZpeGVkIGxhdGVyIGJ5IGVuYWJsZUxvZ2dpbmdXaGVuQ29uc29sZUFycml2ZXNcbiAgICAgICAgfSBlbHNlIGlmIChtZXRob2ROYW1lID09PSAndHJhY2UnICYmIGlzSUUpIHtcbiAgICAgICAgICAgIHJldHVybiB0cmFjZUZvcklFO1xuICAgICAgICB9IGVsc2UgaWYgKGNvbnNvbGVbbWV0aG9kTmFtZV0gIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgcmV0dXJuIGJpbmRNZXRob2QoY29uc29sZSwgbWV0aG9kTmFtZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY29uc29sZS5sb2cgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgcmV0dXJuIGJpbmRNZXRob2QoY29uc29sZSwgJ2xvZycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcmV0dXJuIG5vb3A7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUaGVzZSBwcml2YXRlIGZ1bmN0aW9ucyBhbHdheXMgbmVlZCBgdGhpc2AgdG8gYmUgc2V0IHByb3Blcmx5XG5cbiAgICBmdW5jdGlvbiByZXBsYWNlTG9nZ2luZ01ldGhvZHMoKSB7XG4gICAgICAgIC8qanNoaW50IHZhbGlkdGhpczp0cnVlICovXG4gICAgICAgIHZhciBsZXZlbCA9IHRoaXMuZ2V0TGV2ZWwoKTtcblxuICAgICAgICAvLyBSZXBsYWNlIHRoZSBhY3R1YWwgbWV0aG9kcy5cbiAgICAgICAgZm9yICh2YXIgaSA9IDA7IGkgPCBsb2dNZXRob2RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICB2YXIgbWV0aG9kTmFtZSA9IGxvZ01ldGhvZHNbaV07XG4gICAgICAgICAgICB0aGlzW21ldGhvZE5hbWVdID0gKGkgPCBsZXZlbCkgP1xuICAgICAgICAgICAgICAgIG5vb3AgOlxuICAgICAgICAgICAgICAgIHRoaXMubWV0aG9kRmFjdG9yeShtZXRob2ROYW1lLCBsZXZlbCwgdGhpcy5uYW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIERlZmluZSBsb2cubG9nIGFzIGFuIGFsaWFzIGZvciBsb2cuZGVidWdcbiAgICAgICAgdGhpcy5sb2cgPSB0aGlzLmRlYnVnO1xuXG4gICAgICAgIC8vIFJldHVybiBhbnkgaW1wb3J0YW50IHdhcm5pbmdzLlxuICAgICAgICBpZiAodHlwZW9mIGNvbnNvbGUgPT09IHVuZGVmaW5lZFR5cGUgJiYgbGV2ZWwgPCB0aGlzLmxldmVscy5TSUxFTlQpIHtcbiAgICAgICAgICAgIHJldHVybiBcIk5vIGNvbnNvbGUgYXZhaWxhYmxlIGZvciBsb2dnaW5nXCI7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBJbiBvbGQgSUUgdmVyc2lvbnMsIHRoZSBjb25zb2xlIGlzbid0IHByZXNlbnQgdW50aWwgeW91IGZpcnN0IG9wZW4gaXQuXG4gICAgLy8gV2UgYnVpbGQgcmVhbE1ldGhvZCgpIHJlcGxhY2VtZW50cyBoZXJlIHRoYXQgcmVnZW5lcmF0ZSBsb2dnaW5nIG1ldGhvZHNcbiAgICBmdW5jdGlvbiBlbmFibGVMb2dnaW5nV2hlbkNvbnNvbGVBcnJpdmVzKG1ldGhvZE5hbWUpIHtcbiAgICAgICAgcmV0dXJuIGZ1bmN0aW9uICgpIHtcbiAgICAgICAgICAgIGlmICh0eXBlb2YgY29uc29sZSAhPT0gdW5kZWZpbmVkVHlwZSkge1xuICAgICAgICAgICAgICAgIHJlcGxhY2VMb2dnaW5nTWV0aG9kcy5jYWxsKHRoaXMpO1xuICAgICAgICAgICAgICAgIHRoaXNbbWV0aG9kTmFtZV0uYXBwbHkodGhpcywgYXJndW1lbnRzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBCeSBkZWZhdWx0LCB3ZSB1c2UgY2xvc2VseSBib3VuZCByZWFsIG1ldGhvZHMgd2hlcmV2ZXIgcG9zc2libGUsIGFuZFxuICAgIC8vIG90aGVyd2lzZSB3ZSB3YWl0IGZvciBhIGNvbnNvbGUgdG8gYXBwZWFyLCBhbmQgdGhlbiB0cnkgYWdhaW4uXG4gICAgZnVuY3Rpb24gZGVmYXVsdE1ldGhvZEZhY3RvcnkobWV0aG9kTmFtZSwgX2xldmVsLCBfbG9nZ2VyTmFtZSkge1xuICAgICAgICAvKmpzaGludCB2YWxpZHRoaXM6dHJ1ZSAqL1xuICAgICAgICByZXR1cm4gcmVhbE1ldGhvZChtZXRob2ROYW1lKSB8fFxuICAgICAgICAgICAgICAgZW5hYmxlTG9nZ2luZ1doZW5Db25zb2xlQXJyaXZlcy5hcHBseSh0aGlzLCBhcmd1bWVudHMpO1xuICAgIH1cblxuICAgIGZ1bmN0aW9uIExvZ2dlcihuYW1lLCBmYWN0b3J5KSB7XG4gICAgICAvLyBQcml2YXRlIGluc3RhbmNlIHZhcmlhYmxlcy5cbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIC8qKlxuICAgICAgICogVGhlIGxldmVsIGluaGVyaXRlZCBmcm9tIGEgcGFyZW50IGxvZ2dlciAob3IgYSBnbG9iYWwgZGVmYXVsdCkuIFdlXG4gICAgICAgKiBjYWNoZSB0aGlzIGhlcmUgcmF0aGVyIHRoYW4gZGVsZWdhdGluZyB0byB0aGUgcGFyZW50IHNvIHRoYXQgaXQgc3RheXNcbiAgICAgICAqIGluIHN5bmMgd2l0aCB0aGUgYWN0dWFsIGxvZ2dpbmcgbWV0aG9kcyB0aGF0IHdlIGhhdmUgaW5zdGFsbGVkICh0aGVcbiAgICAgICAqIHBhcmVudCBjb3VsZCBjaGFuZ2UgbGV2ZWxzIGJ1dCB3ZSBtaWdodCBub3QgaGF2ZSByZWJ1aWx0IHRoZSBsb2dnZXJzXG4gICAgICAgKiBpbiB0aGlzIGNoaWxkIHlldCkuXG4gICAgICAgKiBAdHlwZSB7bnVtYmVyfVxuICAgICAgICovXG4gICAgICB2YXIgaW5oZXJpdGVkTGV2ZWw7XG4gICAgICAvKipcbiAgICAgICAqIFRoZSBkZWZhdWx0IGxldmVsIGZvciB0aGlzIGxvZ2dlciwgaWYgYW55LiBJZiBzZXQsIHRoaXMgb3ZlcnJpZGVzXG4gICAgICAgKiBgaW5oZXJpdGVkTGV2ZWxgLlxuICAgICAgICogQHR5cGUge251bWJlcnxudWxsfVxuICAgICAgICovXG4gICAgICB2YXIgZGVmYXVsdExldmVsO1xuICAgICAgLyoqXG4gICAgICAgKiBBIHVzZXItc3BlY2lmaWMgbGV2ZWwgZm9yIHRoaXMgbG9nZ2VyLiBJZiBzZXQsIHRoaXMgb3ZlcnJpZGVzXG4gICAgICAgKiBgZGVmYXVsdExldmVsYC5cbiAgICAgICAqIEB0eXBlIHtudW1iZXJ8bnVsbH1cbiAgICAgICAqL1xuICAgICAgdmFyIHVzZXJMZXZlbDtcblxuICAgICAgdmFyIHN0b3JhZ2VLZXkgPSBcImxvZ2xldmVsXCI7XG4gICAgICBpZiAodHlwZW9mIG5hbWUgPT09IFwic3RyaW5nXCIpIHtcbiAgICAgICAgc3RvcmFnZUtleSArPSBcIjpcIiArIG5hbWU7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBuYW1lID09PSBcInN5bWJvbFwiKSB7XG4gICAgICAgIHN0b3JhZ2VLZXkgPSB1bmRlZmluZWQ7XG4gICAgICB9XG5cbiAgICAgIGZ1bmN0aW9uIHBlcnNpc3RMZXZlbElmUG9zc2libGUobGV2ZWxOdW0pIHtcbiAgICAgICAgICB2YXIgbGV2ZWxOYW1lID0gKGxvZ01ldGhvZHNbbGV2ZWxOdW1dIHx8ICdzaWxlbnQnKS50b1VwcGVyQ2FzZSgpO1xuXG4gICAgICAgICAgaWYgKHR5cGVvZiB3aW5kb3cgPT09IHVuZGVmaW5lZFR5cGUgfHwgIXN0b3JhZ2VLZXkpIHJldHVybjtcblxuICAgICAgICAgIC8vIFVzZSBsb2NhbFN0b3JhZ2UgaWYgYXZhaWxhYmxlXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgd2luZG93LmxvY2FsU3RvcmFnZVtzdG9yYWdlS2V5XSA9IGxldmVsTmFtZTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH0gY2F0Y2ggKGlnbm9yZSkge31cblxuICAgICAgICAgIC8vIFVzZSBzZXNzaW9uIGNvb2tpZSBhcyBmYWxsYmFja1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIHdpbmRvdy5kb2N1bWVudC5jb29raWUgPVxuICAgICAgICAgICAgICAgIGVuY29kZVVSSUNvbXBvbmVudChzdG9yYWdlS2V5KSArIFwiPVwiICsgbGV2ZWxOYW1lICsgXCI7XCI7XG4gICAgICAgICAgfSBjYXRjaCAoaWdub3JlKSB7fVxuICAgICAgfVxuXG4gICAgICBmdW5jdGlvbiBnZXRQZXJzaXN0ZWRMZXZlbCgpIHtcbiAgICAgICAgICB2YXIgc3RvcmVkTGV2ZWw7XG5cbiAgICAgICAgICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gdW5kZWZpbmVkVHlwZSB8fCAhc3RvcmFnZUtleSkgcmV0dXJuO1xuXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgc3RvcmVkTGV2ZWwgPSB3aW5kb3cubG9jYWxTdG9yYWdlW3N0b3JhZ2VLZXldO1xuICAgICAgICAgIH0gY2F0Y2ggKGlnbm9yZSkge31cblxuICAgICAgICAgIC8vIEZhbGxiYWNrIHRvIGNvb2tpZXMgaWYgbG9jYWwgc3RvcmFnZSBnaXZlcyB1cyBub3RoaW5nXG4gICAgICAgICAgaWYgKHR5cGVvZiBzdG9yZWRMZXZlbCA9PT0gdW5kZWZpbmVkVHlwZSkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgICAgdmFyIGNvb2tpZSA9IHdpbmRvdy5kb2N1bWVudC5jb29raWU7XG4gICAgICAgICAgICAgICAgICB2YXIgY29va2llTmFtZSA9IGVuY29kZVVSSUNvbXBvbmVudChzdG9yYWdlS2V5KTtcbiAgICAgICAgICAgICAgICAgIHZhciBsb2NhdGlvbiA9IGNvb2tpZS5pbmRleE9mKGNvb2tpZU5hbWUgKyBcIj1cIik7XG4gICAgICAgICAgICAgICAgICBpZiAobG9jYXRpb24gIT09IC0xKSB7XG4gICAgICAgICAgICAgICAgICAgICAgc3RvcmVkTGV2ZWwgPSAvXihbXjtdKykvLmV4ZWMoXG4gICAgICAgICAgICAgICAgICAgICAgICAgIGNvb2tpZS5zbGljZShsb2NhdGlvbiArIGNvb2tpZU5hbWUubGVuZ3RoICsgMSlcbiAgICAgICAgICAgICAgICAgICAgICApWzFdO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9IGNhdGNoIChpZ25vcmUpIHt9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgdGhlIHN0b3JlZCBsZXZlbCBpcyBub3QgdmFsaWQsIHRyZWF0IGl0IGFzIGlmIG5vdGhpbmcgd2FzIHN0b3JlZC5cbiAgICAgICAgICBpZiAoc2VsZi5sZXZlbHNbc3RvcmVkTGV2ZWxdID09PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgICAgc3RvcmVkTGV2ZWwgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgcmV0dXJuIHN0b3JlZExldmVsO1xuICAgICAgfVxuXG4gICAgICBmdW5jdGlvbiBjbGVhclBlcnNpc3RlZExldmVsKCkge1xuICAgICAgICAgIGlmICh0eXBlb2Ygd2luZG93ID09PSB1bmRlZmluZWRUeXBlIHx8ICFzdG9yYWdlS2V5KSByZXR1cm47XG5cbiAgICAgICAgICAvLyBVc2UgbG9jYWxTdG9yYWdlIGlmIGF2YWlsYWJsZVxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2UucmVtb3ZlSXRlbShzdG9yYWdlS2V5KTtcbiAgICAgICAgICB9IGNhdGNoIChpZ25vcmUpIHt9XG5cbiAgICAgICAgICAvLyBVc2Ugc2Vzc2lvbiBjb29raWUgYXMgZmFsbGJhY2tcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICB3aW5kb3cuZG9jdW1lbnQuY29va2llID1cbiAgICAgICAgICAgICAgICBlbmNvZGVVUklDb21wb25lbnQoc3RvcmFnZUtleSkgKyBcIj07IGV4cGlyZXM9VGh1LCAwMSBKYW4gMTk3MCAwMDowMDowMCBVVENcIjtcbiAgICAgICAgICB9IGNhdGNoIChpZ25vcmUpIHt9XG4gICAgICB9XG5cbiAgICAgIGZ1bmN0aW9uIG5vcm1hbGl6ZUxldmVsKGlucHV0KSB7XG4gICAgICAgICAgdmFyIGxldmVsID0gaW5wdXQ7XG4gICAgICAgICAgaWYgKHR5cGVvZiBsZXZlbCA9PT0gXCJzdHJpbmdcIiAmJiBzZWxmLmxldmVsc1tsZXZlbC50b1VwcGVyQ2FzZSgpXSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgICAgICAgIGxldmVsID0gc2VsZi5sZXZlbHNbbGV2ZWwudG9VcHBlckNhc2UoKV07XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICh0eXBlb2YgbGV2ZWwgPT09IFwibnVtYmVyXCIgJiYgbGV2ZWwgPj0gMCAmJiBsZXZlbCA8PSBzZWxmLmxldmVscy5TSUxFTlQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIGxldmVsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHRocm93IG5ldyBUeXBlRXJyb3IoXCJsb2cuc2V0TGV2ZWwoKSBjYWxsZWQgd2l0aCBpbnZhbGlkIGxldmVsOiBcIiArIGlucHV0KTtcbiAgICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8qXG4gICAgICAgKlxuICAgICAgICogUHVibGljIGxvZ2dlciBBUEkgLSBzZWUgaHR0cHM6Ly9naXRodWIuY29tL3BpbXRlcnJ5L2xvZ2xldmVsIGZvciBkZXRhaWxzXG4gICAgICAgKlxuICAgICAgICovXG5cbiAgICAgIHNlbGYubmFtZSA9IG5hbWU7XG5cbiAgICAgIHNlbGYubGV2ZWxzID0geyBcIlRSQUNFXCI6IDAsIFwiREVCVUdcIjogMSwgXCJJTkZPXCI6IDIsIFwiV0FSTlwiOiAzLFxuICAgICAgICAgIFwiRVJST1JcIjogNCwgXCJTSUxFTlRcIjogNX07XG5cbiAgICAgIHNlbGYubWV0aG9kRmFjdG9yeSA9IGZhY3RvcnkgfHwgZGVmYXVsdE1ldGhvZEZhY3Rvcnk7XG5cbiAgICAgIHNlbGYuZ2V0TGV2ZWwgPSBmdW5jdGlvbiAoKSB7XG4gICAgICAgICAgaWYgKHVzZXJMZXZlbCAhPSBudWxsKSB7XG4gICAgICAgICAgICByZXR1cm4gdXNlckxldmVsO1xuICAgICAgICAgIH0gZWxzZSBpZiAoZGVmYXVsdExldmVsICE9IG51bGwpIHtcbiAgICAgICAgICAgIHJldHVybiBkZWZhdWx0TGV2ZWw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBpbmhlcml0ZWRMZXZlbDtcbiAgICAgICAgICB9XG4gICAgICB9O1xuXG4gICAgICBzZWxmLnNldExldmVsID0gZnVuY3Rpb24gKGxldmVsLCBwZXJzaXN0KSB7XG4gICAgICAgICAgdXNlckxldmVsID0gbm9ybWFsaXplTGV2ZWwobGV2ZWwpO1xuICAgICAgICAgIGlmIChwZXJzaXN0ICE9PSBmYWxzZSkgeyAgLy8gZGVmYXVsdHMgdG8gdHJ1ZVxuICAgICAgICAgICAgICBwZXJzaXN0TGV2ZWxJZlBvc3NpYmxlKHVzZXJMZXZlbCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gTk9URTogaW4gdjIsIHRoaXMgc2hvdWxkIGNhbGwgcmVidWlsZCgpLCB3aGljaCB1cGRhdGVzIGNoaWxkcmVuLlxuICAgICAgICAgIHJldHVybiByZXBsYWNlTG9nZ2luZ01ldGhvZHMuY2FsbChzZWxmKTtcbiAgICAgIH07XG5cbiAgICAgIHNlbGYuc2V0RGVmYXVsdExldmVsID0gZnVuY3Rpb24gKGxldmVsKSB7XG4gICAgICAgICAgZGVmYXVsdExldmVsID0gbm9ybWFsaXplTGV2ZWwobGV2ZWwpO1xuICAgICAgICAgIGlmICghZ2V0UGVyc2lzdGVkTGV2ZWwoKSkge1xuICAgICAgICAgICAgICBzZWxmLnNldExldmVsKGxldmVsLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgfTtcblxuICAgICAgc2VsZi5yZXNldExldmVsID0gZnVuY3Rpb24gKCkge1xuICAgICAgICAgIHVzZXJMZXZlbCA9IG51bGw7XG4gICAgICAgICAgY2xlYXJQZXJzaXN0ZWRMZXZlbCgpO1xuICAgICAgICAgIHJlcGxhY2VMb2dnaW5nTWV0aG9kcy5jYWxsKHNlbGYpO1xuICAgICAgfTtcblxuICAgICAgc2VsZi5lbmFibGVBbGwgPSBmdW5jdGlvbihwZXJzaXN0KSB7XG4gICAgICAgICAgc2VsZi5zZXRMZXZlbChzZWxmLmxldmVscy5UUkFDRSwgcGVyc2lzdCk7XG4gICAgICB9O1xuXG4gICAgICBzZWxmLmRpc2FibGVBbGwgPSBmdW5jdGlvbihwZXJzaXN0KSB7XG4gICAgICAgICAgc2VsZi5zZXRMZXZlbChzZWxmLmxldmVscy5TSUxFTlQsIHBlcnNpc3QpO1xuICAgICAgfTtcblxuICAgICAgc2VsZi5yZWJ1aWxkID0gZnVuY3Rpb24gKCkge1xuICAgICAgICAgIGlmIChkZWZhdWx0TG9nZ2VyICE9PSBzZWxmKSB7XG4gICAgICAgICAgICAgIGluaGVyaXRlZExldmVsID0gbm9ybWFsaXplTGV2ZWwoZGVmYXVsdExvZ2dlci5nZXRMZXZlbCgpKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmVwbGFjZUxvZ2dpbmdNZXRob2RzLmNhbGwoc2VsZik7XG5cbiAgICAgICAgICBpZiAoZGVmYXVsdExvZ2dlciA9PT0gc2VsZikge1xuICAgICAgICAgICAgICBmb3IgKHZhciBjaGlsZE5hbWUgaW4gX2xvZ2dlcnNCeU5hbWUpIHtcbiAgICAgICAgICAgICAgICBfbG9nZ2Vyc0J5TmFtZVtjaGlsZE5hbWVdLnJlYnVpbGQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgIH07XG5cbiAgICAgIC8vIEluaXRpYWxpemUgYWxsIHRoZSBpbnRlcm5hbCBsZXZlbHMuXG4gICAgICBpbmhlcml0ZWRMZXZlbCA9IG5vcm1hbGl6ZUxldmVsKFxuICAgICAgICAgIGRlZmF1bHRMb2dnZXIgPyBkZWZhdWx0TG9nZ2VyLmdldExldmVsKCkgOiBcIldBUk5cIlxuICAgICAgKTtcbiAgICAgIHZhciBpbml0aWFsTGV2ZWwgPSBnZXRQZXJzaXN0ZWRMZXZlbCgpO1xuICAgICAgaWYgKGluaXRpYWxMZXZlbCAhPSBudWxsKSB7XG4gICAgICAgICAgdXNlckxldmVsID0gbm9ybWFsaXplTGV2ZWwoaW5pdGlhbExldmVsKTtcbiAgICAgIH1cbiAgICAgIHJlcGxhY2VMb2dnaW5nTWV0aG9kcy5jYWxsKHNlbGYpO1xuICAgIH1cblxuICAgIC8qXG4gICAgICpcbiAgICAgKiBUb3AtbGV2ZWwgQVBJXG4gICAgICpcbiAgICAgKi9cblxuICAgIGRlZmF1bHRMb2dnZXIgPSBuZXcgTG9nZ2VyKCk7XG5cbiAgICBkZWZhdWx0TG9nZ2VyLmdldExvZ2dlciA9IGZ1bmN0aW9uIGdldExvZ2dlcihuYW1lKSB7XG4gICAgICAgIGlmICgodHlwZW9mIG5hbWUgIT09IFwic3ltYm9sXCIgJiYgdHlwZW9mIG5hbWUgIT09IFwic3RyaW5nXCIpIHx8IG5hbWUgPT09IFwiXCIpIHtcbiAgICAgICAgICAgIHRocm93IG5ldyBUeXBlRXJyb3IoXCJZb3UgbXVzdCBzdXBwbHkgYSBuYW1lIHdoZW4gY3JlYXRpbmcgYSBsb2dnZXIuXCIpO1xuICAgICAgICB9XG5cbiAgICAgICAgdmFyIGxvZ2dlciA9IF9sb2dnZXJzQnlOYW1lW25hbWVdO1xuICAgICAgICBpZiAoIWxvZ2dlcikge1xuICAgICAgICAgICAgbG9nZ2VyID0gX2xvZ2dlcnNCeU5hbWVbbmFtZV0gPSBuZXcgTG9nZ2VyKFxuICAgICAgICAgICAgICAgIG5hbWUsXG4gICAgICAgICAgICAgICAgZGVmYXVsdExvZ2dlci5tZXRob2RGYWN0b3J5XG4gICAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBsb2dnZXI7XG4gICAgfTtcblxuICAgIC8vIEdyYWIgdGhlIGN1cnJlbnQgZ2xvYmFsIGxvZyB2YXJpYWJsZSBpbiBjYXNlIG9mIG92ZXJ3cml0ZVxuICAgIHZhciBfbG9nID0gKHR5cGVvZiB3aW5kb3cgIT09IHVuZGVmaW5lZFR5cGUpID8gd2luZG93LmxvZyA6IHVuZGVmaW5lZDtcbiAgICBkZWZhdWx0TG9nZ2VyLm5vQ29uZmxpY3QgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB3aW5kb3cgIT09IHVuZGVmaW5lZFR5cGUgJiZcbiAgICAgICAgICAgICAgIHdpbmRvdy5sb2cgPT09IGRlZmF1bHRMb2dnZXIpIHtcbiAgICAgICAgICAgIHdpbmRvdy5sb2cgPSBfbG9nO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGRlZmF1bHRMb2dnZXI7XG4gICAgfTtcblxuICAgIGRlZmF1bHRMb2dnZXIuZ2V0TG9nZ2VycyA9IGZ1bmN0aW9uIGdldExvZ2dlcnMoKSB7XG4gICAgICAgIHJldHVybiBfbG9nZ2Vyc0J5TmFtZTtcbiAgICB9O1xuXG4gICAgLy8gRVM2IGRlZmF1bHQgZXhwb3J0LCBmb3IgY29tcGF0aWJpbGl0eVxuICAgIGRlZmF1bHRMb2dnZXJbJ2RlZmF1bHQnXSA9IGRlZmF1bHRMb2dnZXI7XG5cbiAgICByZXR1cm4gZGVmYXVsdExvZ2dlcjtcbn0pKTtcbiIsICIvKipcclxuICogQ29tbWFuZCB0eXBlLCBha2EgbW9kZSB2YWx1ZSB0byBiZSB3cml0dGVuIGludG8gTVNDIGN1cnJlbnQgc3RhdGUgcmVnaXN0ZXJcclxuICogKi9cclxuY29uc3QgQ29tbWFuZFR5cGUgPSB7XHJcblx0Tk9ORV9VTktOT1dOOiAwLCAvKioqIE1FQVNVUklORyBGRUFUVVJFUyBBRlRFUiBUSElTIFBPSU5UICoqKioqKiovXHJcblx0bUFfcGFzc2l2ZTogMSxcclxuXHRtQV9hY3RpdmU6IDIsXHJcblx0VjogMyxcclxuXHRtVjogNCxcclxuXHRUSEVSTU9fSjogNSwgLy8gVGVybW9jb3BwaWVcclxuXHRUSEVSTU9fSzogNixcclxuXHRUSEVSTU9fVDogNyxcclxuXHRUSEVSTU9fRTogOCxcclxuXHRUSEVSTU9fTDogOSxcclxuXHRUSEVSTU9fTjogMTAsXHJcblx0VEhFUk1PX1I6IDExLFxyXG5cdFRIRVJNT19TOiAxMixcclxuXHRUSEVSTU9fQjogMTMsXHJcblx0UFQxMDBfMlc6IDE0LCAvLyBSVEQgMiBmaWxpXHJcblx0UFQxMDBfM1c6IDE1LFxyXG5cdFBUMTAwXzRXOiAxNixcclxuXHRQVDUwMF8yVzogMTcsXHJcblx0UFQ1MDBfM1c6IDE4LFxyXG5cdFBUNTAwXzRXOiAxOSxcclxuXHRQVDEwMDBfMlc6IDIwLFxyXG5cdFBUMTAwMF8zVzogMjEsXHJcblx0UFQxMDAwXzRXOiAyMixcclxuXHRDdTUwXzJXOiAyMyxcclxuXHRDdTUwXzNXOiAyNCxcclxuXHRDdTUwXzRXOiAyNSxcclxuXHRDdTEwMF8yVzogMjYsXHJcblx0Q3UxMDBfM1c6IDI3LFxyXG5cdEN1MTAwXzRXOiAyOCxcclxuXHROaTEwMF8yVzogMjksXHJcblx0TmkxMDBfM1c6IDMwLFxyXG5cdE5pMTAwXzRXOiAzMSxcclxuXHROaTEyMF8yVzogMzIsXHJcblx0TmkxMjBfM1c6IDMzLFxyXG5cdE5pMTIwXzRXOiAzNCxcclxuXHRMb2FkQ2VsbDogMzUsICAgLy8gQ2VsbGUgZGkgY2FyaWNvXHJcblx0RnJlcXVlbmN5OiAzNiwgIC8vIEZyZXF1ZW56YVxyXG5cdFB1bHNlVHJhaW46IDM3LCAvLyBDb250ZWdnaW8gaW1wdWxzaVxyXG5cdFJFU0VSVkVEOiAzOCxcclxuXHRSRVNFUlZFRF8yOiA0MCxcclxuXHRDb250aW51aXR5OiA0MSxcclxuXHRPRkY6IDEwMCwgLy8gKioqKioqKioqIEdFTkVSQVRJT04gQUZURVIgVEhJUyBQT0lOVCAqKioqKioqKioqKioqKioqKi9cclxuXHRHRU5fbUFfcGFzc2l2ZTogMTAxLFxyXG5cdEdFTl9tQV9hY3RpdmU6IDEwMixcclxuXHRHRU5fVjogMTAzLFxyXG5cdEdFTl9tVjogMTA0LFxyXG5cdEdFTl9USEVSTU9fSjogMTA1LFxyXG5cdEdFTl9USEVSTU9fSzogMTA2LFxyXG5cdEdFTl9USEVSTU9fVDogMTA3LFxyXG5cdEdFTl9USEVSTU9fRTogMTA4LFxyXG5cdEdFTl9USEVSTU9fTDogMTA5LFxyXG5cdEdFTl9USEVSTU9fTjogMTEwLFxyXG5cdEdFTl9USEVSTU9fUjogMTExLFxyXG5cdEdFTl9USEVSTU9fUzogMTEyLFxyXG5cdEdFTl9USEVSTU9fQjogMTEzLFxyXG5cdEdFTl9QVDEwMF8yVzogMTE0LFxyXG5cdEdFTl9QVDUwMF8yVzogMTE3LFxyXG5cdEdFTl9QVDEwMDBfMlc6IDEyMCxcclxuXHRHRU5fQ3U1MF8yVzogMTIzLFxyXG5cdEdFTl9DdTEwMF8yVzogMTI2LFxyXG5cdEdFTl9OaTEwMF8yVzogMTI5LFxyXG5cdEdFTl9OaTEyMF8yVzogMTMyLFxyXG5cdEdFTl9Mb2FkQ2VsbDogMTM1LFxyXG5cdEdFTl9GcmVxdWVuY3k6IDEzNixcclxuXHRHRU5fUHVsc2VUcmFpbjogMTM3LFxyXG5cdEdFTl9SRVNFUlZFRDogMTM4LFxyXG5cdC8vIFNwZWNpYWwgc2V0dGluZ3MgYmVsb3cgdGhpcyBwb2ludHNcclxuXHRTRVRUSU5HX1JFU0VSVkVEOiAxMDAwLFxyXG5cdFNFVF9VVGhyZXNob2xkX0Y6IDEwMDEsXHJcblx0U0VUX1NlbnNpdGl2aXR5X3VTOiAxMDAyLFxyXG5cdFNFVF9Db2xkSnVuY3Rpb246IDEwMDMsXHJcblx0U0VUX1Vsb3c6IDEwMDQsXHJcblx0U0VUX1VoaWdoOiAxMDA1LFxyXG5cdFNFVF9TaHV0ZG93bkRlbGF5OiAxMDA2LFxyXG5cdFNFVF9Db250aW51aXR5VGhyZXNob2xkOiAxMDA3LCAvLyBMaWJyYXJ5IHNldHRpbmcsIG5vdGhpbmcgaXMgd3JpdHRlbiB0byB0aGUgbWV0ZXJcclxuXHRTRVRfRVJST1JfQkVFUDogMTAwOCAvLyAxID0gdGhlIG1ldGVyIGJlZXBzIG9uIGEgbWVhc3VyZW1lbnQgZXJyb3IsIDAgPSBtdXRlZFxyXG59O1xyXG5cclxuY29uc3QgQ29udGludWl0eUltcGwgPSBDb21tYW5kVHlwZS5DdTUwXzJXO1xyXG5jb25zdCBDb250aW51aXR5VGhyZXNob2xkT2htcyA9IDc1OyAvLyBEZWZhdWx0IHZhbHVlLCBzZWUgU0VUX0NvbnRpbnVpdHlUaHJlc2hvbGRcclxuXHJcbi8qXHJcbiAqIEludGVybmFsIHN0YXRlIG1hY2hpbmUgZGVzY3JpcHRpb25zXHJcbiAqL1xyXG5jb25zdCBTdGF0ZSA9IHtcclxuXHROT1RfQ09OTkVDVEVEOiBcIk5vdCBjb25uZWN0ZWRcIixcclxuXHRDT05ORUNUSU5HOiBcIkJsdWV0b290aCBkZXZpY2UgcGFpcmluZy4uLlwiLFxyXG5cdERFVklDRV9QQUlSRUQ6IFwiRGV2aWNlIHBhaXJlZFwiLFxyXG5cdFNVQlNDUklCSU5HOiBcIkJsdWV0b290aCBpbnRlcmZhY2VzIGNvbm5lY3RpbmcuLi5cIixcclxuXHRJRExFOiBcIklkbGVcIixcclxuXHRCVVNZOiBcIkJ1c3lcIixcclxuXHRFUlJPUjogXCJFcnJvclwiLFxyXG5cdFNUT1BQSU5HOiBcIkNsb3NpbmcgQlQgaW50ZXJmYWNlcy4uLlwiLFxyXG5cdFNUT1BQRUQ6IFwiU3RvcHBlZFwiLFxyXG5cdE1FVEVSX0lOSVQ6IFwiTWV0ZXIgY29ubmVjdGVkXCIsXHJcblx0TUVURVJfSU5JVElBTElaSU5HOiBcIlJlYWRpbmcgbWV0ZXIgc3RhdGUuLi5cIlxyXG59O1xyXG5cclxuY29uc3QgUmVzdWx0Q29kZSA9IHtcclxuXHRGQUlMRURfTk9fUkVUUlk6IDEsXHJcblx0RkFJTEVEX1NIT1VMRF9SRVRSWTogMixcclxuXHRTVUNDRVNTOiAwXHJcbn07XHJcblxyXG5cclxuY29uc3QgTUFYX1VfR0VOID0gMjcuMDsgLy8gbWF4aW11bSB2b2x0YWdlIFxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSB7U3RhdGUsIENvbW1hbmRUeXBlLCBSZXN1bHRDb2RlLCBNQVhfVV9HRU4sIENvbnRpbnVpdHlJbXBsLCBDb250aW51aXR5VGhyZXNob2xkT2htc307XHJcbiIsICJ2YXIgY29uc3RhbnRzID0gcmVxdWlyZShcIi4vY29uc3RhbnRzXCIpO1xyXG52YXIgQ29tbWFuZFR5cGUgPSBjb25zdGFudHMuQ29tbWFuZFR5cGU7XHJcblxyXG5sZXQgc2xlZXAgPSBtcyA9PiBuZXcgUHJvbWlzZShyID0+IHNldFRpbWVvdXQociwgbXMpKTtcclxubGV0IHdhaXRGb3IgPSBhc3luYyBmdW5jdGlvbiB3YWl0Rm9yKGYpIHtcclxuXHR3aGlsZSAoIWYoKSkgYXdhaXQgc2xlZXAoMTAwICsgTWF0aC5yYW5kb20oKSAqIDI1KTtcclxuXHRyZXR1cm4gZigpO1xyXG59O1xyXG5cclxubGV0IHdhaXRGb3JUaW1lb3V0ID0gYXN5bmMgZnVuY3Rpb24gd2FpdEZvcihmLCB0aW1lb3V0U2VjKSB7XHJcblx0dmFyIHRvdGFsVGltZU1zID0gMDtcclxuXHR3aGlsZSAoIWYoKSAmJiB0b3RhbFRpbWVNcyA8IHRpbWVvdXRTZWMgKiAxMDAwKSB7XHJcblx0XHR2YXIgZGVsYXlNcyA9IDEwMCArIE1hdGgucmFuZG9tKCkgKiAyNTtcclxuXHRcdHRvdGFsVGltZU1zICs9IGRlbGF5TXM7XHJcblx0XHRhd2FpdCBzbGVlcChkZWxheU1zKTtcclxuXHR9XHJcblx0cmV0dXJuIGYoKTtcclxufTtcclxuXHJcbi8vIFRoZXNlIGZ1bmN0aW9ucyBtdXN0IGV4aXN0IHN0YW5kLWFsb25lIG91dHNpZGUgQ29tbWFuZCBvYmplY3QgYXMgdGhpcyBvYmplY3QgbWF5IGNvbWUgZnJvbSBKU09OIHdpdGhvdXQgdGhlbSFcclxuZnVuY3Rpb24gaXNHZW5lcmF0aW9uKGN0eXBlKSB7XHJcblx0cmV0dXJuIChjdHlwZSA+IENvbW1hbmRUeXBlLk9GRiAmJiBjdHlwZSA8IENvbW1hbmRUeXBlLkdFTl9SRVNFUlZFRCk7XHJcbn1cclxuZnVuY3Rpb24gaXNNZWFzdXJlbWVudChjdHlwZSkge1xyXG5cdHJldHVybiAoY3R5cGUgPiBDb21tYW5kVHlwZS5OT05FX1VOS05PV04gJiYgY3R5cGUgPCBDb21tYW5kVHlwZS5SRVNFUlZFRCB8fCBjdHlwZSA9PSBDb21tYW5kVHlwZS5Db250aW51aXR5KTtcclxufVxyXG5mdW5jdGlvbiBpc1NldHRpbmcoY3R5cGUpIHtcclxuXHRyZXR1cm4gKGN0eXBlID09IENvbW1hbmRUeXBlLk9GRiB8fCBjdHlwZSA+IENvbW1hbmRUeXBlLlNFVFRJTkdfUkVTRVJWRUQpO1xyXG59XHJcbmZ1bmN0aW9uIGlzVmFsaWQoY3R5cGUpIHtcclxuXHRyZXR1cm4gKGlzTWVhc3VyZW1lbnQoY3R5cGUpIHx8IGlzR2VuZXJhdGlvbihjdHlwZSkgfHwgaXNTZXR0aW5nKGN0eXBlKSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBIZWxwZXIgZnVuY3Rpb24gdG8gY29udmVydCBhIHZhbHVlIGludG8gYW4gZW51bSB2YWx1ZVxyXG4gKiBcclxuICogQHBhcmFtIHt0eXBlfSBlbnVtdHlwZVxyXG4gKiBAcGFyYW0ge251bWJlcn0gZW51bXZhbHVlXHJcbiAqL1xyXG5mdW5jdGlvbiBQYXJzZShlbnVtdHlwZSwgZW51bXZhbHVlKSB7XHJcblx0Zm9yICh2YXIgZW51bU5hbWUgaW4gZW51bXR5cGUpIHtcclxuXHRcdGlmIChlbnVtdHlwZVtlbnVtTmFtZV0gPT0gZW51bXZhbHVlKSB7XHJcblx0XHRcdHJldHVybiBlbnVtdHlwZVtlbnVtTmFtZV07XHJcblx0XHR9XHJcblx0fVxyXG5cdHJldHVybiBudWxsO1xyXG59XHJcblxyXG4vKipcclxuICogSGVscGVyIGZ1bmN0aW9uIHRvIGR1bXAgYXJyYXlidWZmZXIgYXMgaGV4IHN0cmluZ1xyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXJcclxuICovXHJcbmZ1bmN0aW9uIGJ1ZjJoZXgoYnVmZmVyKSB7IC8vIGJ1ZmZlciBpcyBhbiBBcnJheUJ1ZmZlclxyXG5cdHJldHVybiBbLi4ubmV3IFVpbnQ4QXJyYXkoYnVmZmVyKV1cclxuXHRcdC5tYXAoeCA9PiB4LnRvU3RyaW5nKDE2KS5wYWRTdGFydCgyLCBcIjBcIikpXHJcblx0XHQuam9pbihcIiBcIik7XHJcbn1cclxuXHJcbmZ1bmN0aW9uIGhleDJidWYoaW5wdXQpIHtcclxuXHRpZiAodHlwZW9mIGlucHV0ICE9PSBcInN0cmluZ1wiKSB7XHJcblx0XHR0aHJvdyBuZXcgVHlwZUVycm9yKFwiRXhwZWN0ZWQgaW5wdXQgdG8gYmUgYSBzdHJpbmdcIik7XHJcblx0fVxyXG5cdHZhciBoZXhzdHIgPSBpbnB1dC5yZXBsYWNlKC9cXHMrL2csIFwiXCIpO1xyXG5cdGlmICgoaGV4c3RyLmxlbmd0aCAlIDIpICE9PSAwKSB7XHJcblx0XHR0aHJvdyBuZXcgUmFuZ2VFcnJvcihcIkV4cGVjdGVkIHN0cmluZyB0byBiZSBhbiBldmVuIG51bWJlciBvZiBjaGFyYWN0ZXJzXCIpO1xyXG5cdH1cclxuXHJcblx0Y29uc3QgdmlldyA9IG5ldyBVaW50OEFycmF5KGhleHN0ci5sZW5ndGggLyAyKTtcclxuXHJcblx0Zm9yIChsZXQgaSA9IDA7IGkgPCBoZXhzdHIubGVuZ3RoOyBpICs9IDIpIHtcclxuXHRcdHZpZXdbaSAvIDJdID0gcGFyc2VJbnQoaGV4c3RyLnN1YnN0cmluZyhpLCBpICsgMiksIDE2KTtcclxuXHR9XHJcblxyXG5cdHJldHVybiB2aWV3LmJ1ZmZlcjtcclxufVxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSB7IHNsZWVwLCB3YWl0Rm9yLCB3YWl0Rm9yVGltZW91dCwgaXNHZW5lcmF0aW9uLCBpc01lYXN1cmVtZW50LCBpc1NldHRpbmcsIGlzVmFsaWQsIFBhcnNlLCBidWYyaGV4LCBoZXgyYnVmIH07IiwgInZhciBjb25zdGFudHMgPSByZXF1aXJlKFwiLi4vY29uc3RhbnRzXCIpO1xyXG52YXIgdXRpbHMgPSByZXF1aXJlKFwiLi4vdXRpbHNcIik7XHJcbnZhciBDb21tYW5kVHlwZSA9IGNvbnN0YW50cy5Db21tYW5kVHlwZTtcclxuXHJcbi8qKlxyXG4gKiBDb21tYW5kIHRvIHRoZSBtZXRlciwgbWF5IGluY2x1ZGUgc2V0cG9pbnRcclxuICogKi9cclxuY2xhc3MgQ29tbWFuZCB7XHJcblx0LyoqXHJcbiAgICAgKiBDcmVhdGVzIGEgbmV3IGNvbW1hbmRcclxuICAgICAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IGN0eXBlXHJcbiAgICAgKi9cclxuXHRjb25zdHJ1Y3RvcihjdHlwZSA9IENvbW1hbmRUeXBlLk5PTkVfVU5LTk9XTikge1xyXG5cdFx0dGhpcy50eXBlID0gcGFyc2VJbnQoY3R5cGUpO1xyXG5cdFx0dGhpcy5zZXRwb2ludCA9IG51bGw7XHJcblx0XHR0aGlzLnNldHBvaW50MiA9IG51bGw7XHJcblx0XHR0aGlzLmVycm9yID0gZmFsc2U7XHJcblx0XHR0aGlzLnBlbmRpbmcgPSB0cnVlO1xyXG5cdFx0dGhpcy5yZXF1ZXN0ID0gbnVsbDtcclxuXHRcdHRoaXMucmVzcG9uc2UgPSBudWxsO1xyXG5cdH1cclxuXHJcblx0c3RhdGljIENyZWF0ZU5vU1AoY3R5cGUpIHtcclxuXHRcdHZhciBjbWQgPSBuZXcgQ29tbWFuZChjdHlwZSk7XHJcblx0XHRyZXR1cm4gY21kO1xyXG5cdH1cclxuXHRzdGF0aWMgQ3JlYXRlT25lU1AoY3R5cGUsIHNldHBvaW50KSB7XHJcblx0XHR2YXIgY21kID0gbmV3IENvbW1hbmQoY3R5cGUpO1xyXG5cdFx0Y21kLnNldHBvaW50ID0gcGFyc2VGbG9hdChzZXRwb2ludCk7XHJcblx0XHRyZXR1cm4gY21kO1xyXG5cdH1cclxuXHRzdGF0aWMgQ3JlYXRlVHdvU1AoY3R5cGUsIHNldDEsIHNldDIpIHtcclxuXHRcdHZhciBjbWQgPSBuZXcgQ29tbWFuZChjdHlwZSk7XHJcblx0XHRjbWQuc2V0cG9pbnQgPSBwYXJzZUZsb2F0KHNldDEpO1xyXG5cdFx0Y21kLnNldHBvaW50MiA9IHBhcnNlRmxvYXQoc2V0Mik7XHJcblx0XHRyZXR1cm4gY21kO1xyXG5cdH1cclxuXHJcblx0dG9TdHJpbmcoKSB7XHJcblx0XHRyZXR1cm4gXCJUeXBlOiBcIiArIHV0aWxzLlBhcnNlKENvbW1hbmRUeXBlLCB0aGlzLnR5cGUpICsgXCIsIHNldHBvaW50OlwiICsgdGhpcy5zZXRwb2ludCArIFwiLCBzZXRwb2ludDI6IFwiICsgdGhpcy5zZXRwb2ludDIgKyBcIiwgcGVuZGluZzpcIiArIHRoaXMucGVuZGluZyArIFwiLCBlcnJvcjpcIiArIHRoaXMuZXJyb3I7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIEdldHMgdGhlIGRlZmF1bHQgc2V0cG9pbnQgZm9yIHRoaXMgY29tbWFuZCB0eXBlXHJcbiAgICAgKiBAcmV0dXJucyB7QXJyYXl9IHNldHBvaW50KHMpIGV4cGVjdGVkXHJcbiAgICAgKi9cclxuXHRkZWZhdWx0U2V0cG9pbnQoKSB7XHJcblx0XHRzd2l0Y2ggKHRoaXMudHlwZSkge1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0I6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fRTpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19KOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0s6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTDpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19OOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1I6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19UOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8zVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1NTBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTEwMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTAwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fTmkxMjBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUNTAwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUFQxMDAwXzJXOlxyXG5cdFx0XHRyZXR1cm4geyBcIlRlbXBlcmF0dXJlIChcdTAwQjBDKVwiOiAwLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1Y6XHJcblx0XHRcdHJldHVybiB7IFwiVm9sdGFnZSAoVilcIjogMC4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tVjpcclxuXHRcdFx0cmV0dXJuIHsgXCJWb2x0YWdlIChtVilcIjogMC4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9hY3RpdmU6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9wYXNzaXZlOlxyXG5cdFx0XHRyZXR1cm4geyBcIkN1cnJlbnQgKG1BKVwiOiAwLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0xvYWRDZWxsOlxyXG5cdFx0XHRyZXR1cm4geyBcIkltYmFsYW5jZSAobVYvVilcIjogMC4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9GcmVxdWVuY3k6XHJcblx0XHRcdHJldHVybiB7IFwiRnJlcXVlbmN5IChIeilcIjogMC4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QdWxzZVRyYWluOlxyXG5cdFx0XHRyZXR1cm4geyBcIlB1bHNlcyBjb3VudFwiOiAwLCBcIkZyZXF1ZW5jeSAoSHopXCI6IDAuMCB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVVRocmVzaG9sZF9GOlxyXG5cdFx0XHRyZXR1cm4geyBcIlV0aHJlc2hvbGQgKFYpXCI6IDIuMCB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfU2Vuc2l0aXZpdHlfdVM6XHJcblx0XHRcdHJldHVybiB7IFwiU2Vuc2liaWxpdHkgKHVTKVwiOiAyLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuU0VUX0NvbGRKdW5jdGlvbjpcclxuXHRcdFx0cmV0dXJuIHsgXCJDb2xkIGp1bmN0aW9uIGNvbXBlbnNhdGlvblwiOiAwLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1Vsb3c6XHJcblx0XHRcdHJldHVybiB7IFwiVSBsb3cgKFYpXCI6IDAuMCAvIGNvbnN0YW50cy5NQVhfVV9HRU4gfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1VoaWdoOlxyXG5cdFx0XHRyZXR1cm4geyBcIlUgaGlnaCAoVilcIjogNS4wIC8gY29uc3RhbnRzLk1BWF9VX0dFTiB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfU2h1dGRvd25EZWxheTpcclxuXHRcdFx0cmV0dXJuIHsgXCJEZWxheSAocylcIjogNjAgKiA1IH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLlNFVF9Db250aW51aXR5VGhyZXNob2xkOlxyXG5cdFx0XHRyZXR1cm4geyBcIlRocmVzaG9sZCAoT2htcylcIjogY29uc3RhbnRzLkNvbnRpbnVpdHlUaHJlc2hvbGRPaG1zIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLlNFVF9FUlJPUl9CRUVQOlxyXG5cdFx0XHRyZXR1cm4geyBcIkVycm9yIGJlZXAgKDAvMSlcIjogMSB9O1xyXG5cdFx0ZGVmYXVsdDpcclxuXHRcdFx0cmV0dXJuIHt9O1xyXG5cdFx0fVxyXG5cdH1cclxuXHRpc0dlbmVyYXRpb24oKSB7XHJcblx0XHRyZXR1cm4gdXRpbHMuaXNHZW5lcmF0aW9uKHRoaXMudHlwZSk7XHJcblx0fVxyXG5cdGlzTWVhc3VyZW1lbnQoKSB7XHJcblx0XHRyZXR1cm4gdXRpbHMuaXNNZWFzdXJlbWVudCh0aGlzLnR5cGUpO1xyXG5cdH1cclxuXHRpc1NldHRpbmcoKSB7XHJcblx0XHRyZXR1cm4gdXRpbHMuaXNTZXR0aW5nKHRoaXMudHlwZSk7XHJcblx0fVxyXG5cdGlzVmFsaWQoKSB7XHJcblx0XHRyZXR1cm4gKHV0aWxzLmlzTWVhc3VyZW1lbnQodGhpcy50eXBlKSB8fCB1dGlscy5pc0dlbmVyYXRpb24odGhpcy50eXBlKSB8fCB1dGlscy5pc1NldHRpbmcodGhpcy50eXBlKSk7XHJcblx0fVxyXG59XHJcblxyXG5tb2R1bGUuZXhwb3J0cyA9IENvbW1hbmQ7IiwgImNsYXNzIENvbW1hbmRSZXN1bHQge1xyXG5cdHZhbHVlID0gMC4wO1xyXG5cdHN1Y2Nlc3MgPSBmYWxzZTtcclxuXHRtZXNzYWdlID0gXCJcIjtcclxuXHR1bml0ID0gXCJcIjtcclxuXHRzZWNvbmRhcnlfdmFsdWUgPSAwLjA7XHJcblx0c2Vjb25kYXJ5X3VuaXQgPSBcIlwiO1xyXG59XHJcblxyXG5tb2R1bGUuZXhwb3J0cyA9IENvbW1hbmRSZXN1bHQ7IiwgInZhciBjb25zdGFudHMgPSByZXF1aXJlKFwiLi4vY29uc3RhbnRzXCIpO1xyXG5cclxuLyoqXHJcbiAqIEN1cnJlbnQgc3RhdGUgb2YgdGhlIG1ldGVyXHJcbiAqICovXHJcbmNsYXNzIE1ldGVyU3RhdGUge1xyXG5cdGNvbnN0cnVjdG9yKCkge1xyXG5cdFx0dGhpcy5maXJtd2FyZSA9IFwiXCI7IC8vIEZpcm13YXJlIHZlcnNpb25cclxuXHRcdHRoaXMuc2VyaWFsID0gXCJcIjsgLy8gU2VyaWFsIG51bWJlclxyXG5cdFx0dGhpcy5tb2RlID0gY29uc3RhbnRzLkNvbW1hbmRUeXBlLk5PTkVfVU5LTk9XTjtcclxuXHRcdHRoaXMuYmF0dGVyeSA9IDAuMDtcclxuXHRcdHRoaXMuZXJyb3JCZWVwID0gbnVsbDsgLy8gdHJ1ZSBpZiB0aGUgbWV0ZXIgYmVlcHMgb24gYSBtZWFzdXJlbWVudCBlcnJvciwgbnVsbCB1bnRpbCBpdCBpcyByZWFkXHJcblx0fVxyXG5cclxuXHRpc01lYXN1cmVtZW50KCkge1xyXG5cdFx0cmV0dXJuIHRoaXMubW9kZSA+IGNvbnN0YW50cy5Db21tYW5kVHlwZS5OT05FX1VOS05PV04gJiYgdGhpcy5tb2RlIDwgY29uc3RhbnRzLkNvbW1hbmRUeXBlLk9GRjtcclxuXHR9XHJcblxyXG5cdGlzR2VuZXJhdGlvbigpIHtcclxuXHRcdHJldHVybiB0aGlzLm1vZGUgPiBjb25zdGFudHMuQ29tbWFuZFR5cGUuT0ZGICYmIHRoaXMubW9kZSA8IGNvbnN0YW50cy5Db21tYW5kVHlwZS5HRU5fUkVTRVJWRUQ7XHJcblx0fVxyXG59XHJcblxyXG5tb2R1bGUuZXhwb3J0cyA9IE1ldGVyU3RhdGU7IiwgInZhciBjb25zdGFudHMgPSByZXF1aXJlKFwiLi4vY29uc3RhbnRzXCIpO1xyXG52YXIgTWV0ZXJTdGF0ZSA9IHJlcXVpcmUoXCIuL01ldGVyU3RhdGVcIik7XHJcblxyXG4vLyBDdXJyZW50IHN0YXRlIG9mIHRoZSBibHVldG9vdGhcclxuY2xhc3MgQVBJU3RhdGUge1xyXG5cdGNvbnN0cnVjdG9yKCkge1xyXG5cdFx0dGhpcy5zdGF0ZSA9IGNvbnN0YW50cy5TdGF0ZS5OT1RfQ09OTkVDVEVEO1xyXG5cdFx0dGhpcy5wcmV2X3N0YXRlID0gY29uc3RhbnRzLlN0YXRlLk5PVF9DT05ORUNURUQ7XHJcblx0XHR0aGlzLnN0YXRlX2NwdCA9IDA7XHJcblxyXG5cdFx0dGhpcy5zdGFydGVkID0gZmFsc2U7IC8vIFN0YXRlIG1hY2hpbmUgc3RhdHVzXHJcblx0XHR0aGlzLnN0b3BSZXF1ZXN0ID0gZmFsc2U7IC8vIFRvIHJlcXVlc3QgZGlzY29ubmVjdFxyXG5cdFx0dGhpcy5sYXN0TWVhc3VyZSA9IHt9OyAvLyBBcnJheSB3aXRoIFwiTWVhc3VyZU5hbWVcIiA6IHZhbHVlXHJcblx0XHR0aGlzLmxhc3RTZXRwb2ludCA9IHt9OyAvLyBBcnJheSB3aXRoIFwiU2V0cG9pbnRUeXBlXCIgOiB2YWx1ZVxyXG5cclxuXHRcdC8vIHN0YXRlIG9mIGNvbm5lY3RlZCBtZXRlclxyXG5cdFx0dGhpcy5tZXRlciA9IG5ldyBNZXRlclN0YXRlKCk7XHJcblxyXG5cdFx0Ly8gbGFzdCBtb2RidXMgUlRVIGNvbW1hbmRcclxuXHRcdHRoaXMuY29tbWFuZCA9IG51bGw7XHJcblxyXG5cdFx0Ly8gbGFzdCBtb2RidXMgUlRVIGFuc3dlclxyXG5cdFx0dGhpcy5yZXNwb25zZSA9IG51bGw7XHJcblxyXG5cdFx0Ly8gYmx1ZXRvb3RoIHByb3BlcnRpZXNcclxuXHRcdHRoaXMuY2hhclJlYWQgPSBudWxsO1xyXG5cdFx0dGhpcy5jaGFyV3JpdGUgPSBudWxsO1xyXG5cdFx0dGhpcy5idFNlcnZpY2UgPSBudWxsO1xyXG5cdFx0dGhpcy5idERldmljZSA9IG51bGw7XHJcblxyXG5cdFx0Ly8gZW11bGF0ZWQgY29udGludWl0eSBjaGVja2VyXHJcblx0XHR0aGlzLmNvbnRpbnVpdHkgPSBmYWxzZTtcclxuXHRcdC8vIHJlc2lzdGFuY2UgKE9obXMpIGJlbG93IHdoaWNoIHRoZSBjaXJjdWl0IGlzIHJlcG9ydGVkIGFzIGNvbnRpbnVvdXNcclxuXHRcdHRoaXMuY29udGludWl0eVRocmVzaG9sZCA9IGNvbnN0YW50cy5Db250aW51aXR5VGhyZXNob2xkT2htcztcclxuXHJcblx0XHQvLyBiYXR0ZXJ5IHJlZnJlc2ggY291bnRlciBmb3IgcmVndWxhciBiYXR0ZXJ5IHN0YXR1cyB1cGRhdGVzXHJcblx0XHR0aGlzLmJhdHRlcnlSZWZyZXNoQ291bnRlciA9IDA7XHJcblx0XHQvLyBzZXQgd2hlbiBhIGNvbW1hbmQgaGFzIGNoYW5nZWQgdGhlIG9wdGlvbnMgb2YgdGhlIG1ldGVyIDogdGhlIG5leHQgcmVmcmVzaCByZWFkcyB0aGVtIGFnYWluXHJcblx0XHR0aGlzLm9wdGlvbnNDaGFuZ2VkID0gZmFsc2U7XHJcblxyXG5cdFx0Ly8gZ2VuZXJhbCBzdGF0aXN0aWNzIGZvciBkZWJ1Z2dpbmdcclxuXHRcdHRoaXMuc3RhdHMgPSB7XHJcblx0XHRcdFwicmVxdWVzdHNcIjogMCxcclxuXHRcdFx0XCJyZXNwb25zZXNcIjogMCxcclxuXHRcdFx0XCJtb2RidXNfZXJyb3JzXCI6IDAsXHJcblx0XHRcdFwiR0FUVCBkaXNjb25uZWN0c1wiOiAwLFxyXG5cdFx0XHRcImV4Y2VwdGlvbnNcIjogMCxcclxuXHRcdFx0XCJzdWJjcmliZXNcIjogMCxcclxuXHRcdFx0XCJjb21tYW5kc1wiOiAwLFxyXG5cdFx0XHRcInJlc3BvbnNlVGltZVwiOiAwLjAsXHJcblx0XHRcdFwibGFzdFJlc3BvbnNlVGltZVwiOiBcIlwiLFxyXG5cdFx0XHRcImxhc3RfY29ubmVjdFwiOiBuZXcgRGF0ZSgyMDIwLCAxLCAxKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cclxuXHRcdHRoaXMub3B0aW9ucyA9IHtcclxuXHRcdFx0XCJmb3JjZURldmljZVNlbGVjdGlvblwiOiB0cnVlXHJcblx0XHR9O1xyXG5cdH1cclxufVxyXG5cclxubGV0IGJ0U3RhdGUgPSBuZXcgQVBJU3RhdGUoKTtcclxuXHJcbm1vZHVsZS5leHBvcnRzID0geyBBUElTdGF0ZSwgYnRTdGF0ZSB9OyIsICJcInVzZSBzdHJpY3RcIjtcclxuXHJcbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiBNT0RCVVMgUlRVIGhhbmRsaW5nICoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xyXG5cclxudmFyIGxvZyA9IHJlcXVpcmUoXCJsb2dsZXZlbFwiKTtcclxuXHJcbmNvbnN0IFNFTkVDQV9NQl9TTEFWRV9JRCA9IDI1OyAvLyBNb2RidXMgUlRVIHNsYXZlIElEXHJcblxyXG5jbGFzcyBNb2RidXNFcnJvciBleHRlbmRzIEVycm9yIHtcclxuXHQvKipcclxuICAgICAqIENyZWF0ZXMgYSBuZXcgbW9kYnVzIGVycm9yXHJcbiAgICAgKiBAcGFyYW0ge1N0cmluZ30gbWVzc2FnZSBtZXNzYWdlXHJcbiAgICAgKiBAcGFyYW0ge251bWJlcn0gZmMgZnVuY3Rpb24gY29kZVxyXG4gICAgICovXHJcblx0Y29uc3RydWN0b3IobWVzc2FnZSwgZmMpIHtcclxuXHRcdHN1cGVyKG1lc3NhZ2UpO1xyXG5cdFx0dGhpcy5tZXNzYWdlID0gbWVzc2FnZTtcclxuXHRcdHRoaXMuZmMgPSBmYztcclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBSZXR1cm5zIHRoZSA0IGJ5dGVzIENSQyBjb2RlIGZyb20gdGhlIGJ1ZmZlciBjb250ZW50c1xyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXJcclxuICovXHJcbmZ1bmN0aW9uIGNyYzE2KGJ1ZmZlcikge1xyXG5cdHZhciBjcmMgPSAweEZGRkY7XHJcblx0dmFyIG9kZDtcclxuXHJcblx0Zm9yICh2YXIgaSA9IDA7IGkgPCBidWZmZXIubGVuZ3RoOyBpKyspIHtcclxuXHRcdGNyYyA9IGNyYyBeIGJ1ZmZlcltpXTtcclxuXHJcblx0XHRmb3IgKHZhciBqID0gMDsgaiA8IDg7IGorKykge1xyXG5cdFx0XHRvZGQgPSBjcmMgJiAweDAwMDE7XHJcblx0XHRcdGNyYyA9IGNyYyA+PiAxO1xyXG5cdFx0XHRpZiAob2RkKSB7XHJcblx0XHRcdFx0Y3JjID0gY3JjIF4gMHhBMDAxO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblx0fVxyXG5cclxuXHRyZXR1cm4gY3JjO1xyXG59XHJcblxyXG4vKipcclxuICogTWFrZSBhIE1vZGJ1cyBSZWFkIEhvbGRpbmcgUmVnaXN0ZXJzIChGQz0wMykgdG8gc2VyaWFsIHBvcnRcclxuICogXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBJRCBzbGF2ZSBJRFxyXG4gKiBAcGFyYW0ge251bWJlcn0gY291bnQgbnVtYmVyIG9mIHJlZ2lzdGVycyB0byByZWFkXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSByZWdpc3RlciBzdGFydGluZyByZWdpc3RlclxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZUZDMyhJRCwgY291bnQsIHJlZ2lzdGVyKSB7XHJcblx0Y29uc3QgYnVmZmVyID0gbmV3IEFycmF5QnVmZmVyKDgpO1xyXG5cdGNvbnN0IHZpZXcgPSBuZXcgRGF0YVZpZXcoYnVmZmVyKTtcclxuXHR2aWV3LnNldFVpbnQ4KDAsIElEKTtcclxuXHR2aWV3LnNldFVpbnQ4KDEsIDMpO1xyXG5cdHZpZXcuc2V0VWludDE2KDIsIHJlZ2lzdGVyLCBmYWxzZSk7XHJcblx0dmlldy5zZXRVaW50MTYoNCwgY291bnQsIGZhbHNlKTtcclxuXHR2YXIgY3JjID0gY3JjMTYobmV3IFVpbnQ4QXJyYXkoYnVmZmVyLnNsaWNlKDAsIC0yKSkpO1xyXG5cdHZpZXcuc2V0VWludDE2KDYsIGNyYywgdHJ1ZSk7XHJcblx0cmV0dXJuIGJ1ZmZlcjtcclxufVxyXG5cclxuLyoqXHJcbiAqIFdyaXRlIGEgTW9kYnVzIFwiUHJlc2V0IE11bHRpcGxlIFJlZ2lzdGVyc1wiIChGQz0xNikgdG8gc2VyaWFsIHBvcnQuXHJcbiAqXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBhZGRyZXNzIHRoZSBzbGF2ZSB1bml0IGFkZHJlc3MuXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBkYXRhQWRkcmVzcyB0aGUgRGF0YSBBZGRyZXNzIG9mIHRoZSBmaXJzdCByZWdpc3Rlci5cclxuICogQHBhcmFtIHtBcnJheX0gYXJyYXkgdGhlIGFycmF5IG9mIHZhbHVlcyB0byB3cml0ZSB0byByZWdpc3RlcnMuXHJcbiAqL1xyXG5mdW5jdGlvbiBtYWtlRkMxNihhZGRyZXNzLCBkYXRhQWRkcmVzcywgYXJyYXkpIHtcclxuXHRjb25zdCBjb2RlID0gMTY7XHJcblxyXG5cdC8vIHNhbml0eSBjaGVja1xyXG5cdGlmICh0eXBlb2YgYWRkcmVzcyA9PT0gXCJ1bmRlZmluZWRcIiB8fCB0eXBlb2YgZGF0YUFkZHJlc3MgPT09IFwidW5kZWZpbmVkXCIpIHtcclxuXHRcdHJldHVybjtcclxuXHR9XHJcblxyXG5cdGxldCBkYXRhTGVuZ3RoID0gYXJyYXkubGVuZ3RoO1xyXG5cclxuXHRjb25zdCBjb2RlTGVuZ3RoID0gNyArIDIgKiBkYXRhTGVuZ3RoO1xyXG5cdGNvbnN0IGJ1ZiA9IG5ldyBBcnJheUJ1ZmZlcihjb2RlTGVuZ3RoICsgMik7IC8vIGFkZCAyIGNyYyBieXRlc1xyXG5cdGNvbnN0IGR2ID0gbmV3IERhdGFWaWV3KGJ1Zik7XHJcblxyXG5cdGR2LnNldFVpbnQ4KDAsIGFkZHJlc3MpO1xyXG5cdGR2LnNldFVpbnQ4KDEsIGNvZGUpO1xyXG5cdGR2LnNldFVpbnQxNigyLCBkYXRhQWRkcmVzcywgZmFsc2UpO1xyXG5cdGR2LnNldFVpbnQxNig0LCBkYXRhTGVuZ3RoLCBmYWxzZSk7XHJcblx0ZHYuc2V0VWludDgoNiwgZGF0YUxlbmd0aCAqIDIpO1xyXG5cclxuXHQvLyBjb3B5IGNvbnRlbnQgb2YgYXJyYXkgdG8gYnVmXHJcblx0Zm9yIChsZXQgaSA9IDA7IGkgPCBkYXRhTGVuZ3RoOyBpKyspIHtcclxuXHRcdGR2LnNldFVpbnQxNig3ICsgMiAqIGksIGFycmF5W2ldLCBmYWxzZSk7XHJcblx0fVxyXG5cdGNvbnN0IGNyYyA9IGNyYzE2KG5ldyBVaW50OEFycmF5KGJ1Zi5zbGljZSgwLCAtMikpKTtcclxuXHQvLyBhZGQgY3JjIGJ5dGVzIHRvIGJ1ZmZlclxyXG5cdGR2LnNldFVpbnQxNihjb2RlTGVuZ3RoLCBjcmMsIHRydWUpO1xyXG5cdHJldHVybiBidWY7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBSZXR1cm5zIHRoZSByZWdpc3RlcnMgdmFsdWVzIGZyb20gYSBGQzAzIGFuc3dlciBieSBSVFUgc2xhdmVcclxuICogXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IHJlc3BvbnNlXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZUZDMyhyZXNwb25zZSkge1xyXG5cdGlmICghKHJlc3BvbnNlIGluc3RhbmNlb2YgQXJyYXlCdWZmZXIpKSB7XHJcblx0XHRyZXR1cm4gbnVsbDtcclxuXHR9XHJcblx0Y29uc3QgdmlldyA9IG5ldyBEYXRhVmlldyhyZXNwb25zZSk7XHJcblxyXG5cdC8vIEludmFsaWQgbW9kYnVzIHBhY2tldFxyXG5cdGlmIChyZXNwb25zZS5ieXRlTGVuZ3RoIDwgNSkge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiQW5zd2VyIHRvbyBzaG9ydCAoXCIgKyByZXNwb25zZS5ieXRlTGVuZ3RoICsgXCIgYnl0ZXMpXCIsIDMpO1xyXG5cdH1cclxuXHJcblx0dmFyIGNvbXB1dGVkX2NyYyA9IGNyYzE2KG5ldyBVaW50OEFycmF5KHJlc3BvbnNlLnNsaWNlKDAsIC0yKSkpO1xyXG5cdHZhciBhY3R1YWxfY3JjID0gdmlldy5nZXRVaW50MTYodmlldy5ieXRlTGVuZ3RoIC0gMiwgdHJ1ZSk7XHJcblxyXG5cdGlmIChjb21wdXRlZF9jcmMgIT0gYWN0dWFsX2NyYykge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3JvbmcgQ1JDIChleHBlY3RlZDpcIiArIGNvbXB1dGVkX2NyYyArIFwiLGdvdDpcIiArIGFjdHVhbF9jcmMgKyBcIilcIiwgMyk7XHJcblx0fVxyXG5cclxuXHR2YXIgYWRkcmVzcyA9IHZpZXcuZ2V0VWludDgoMCk7XHJcblx0aWYgKGFkZHJlc3MgIT0gU0VORUNBX01CX1NMQVZFX0lEKSB7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJXcm9uZyBzbGF2ZSBJRCA6XCIgKyBhZGRyZXNzLCAzKTtcclxuXHR9XHJcblxyXG5cdHZhciBmYyA9IHZpZXcuZ2V0VWludDgoMSk7XHJcblx0aWYgKGZjID4gMTI4KSB7XHJcblx0XHR2YXIgZXhwID0gdmlldy5nZXRVaW50OCgyKTtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIkV4Y2VwdGlvbiBieSBzbGF2ZTpcIiArIGV4cCwgMyk7XHJcblx0fVxyXG5cdGlmIChmYyAhPSAzKSB7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJXcm9uZyBGQyA6XCIgKyBmYywgZmMpO1xyXG5cdH1cclxuXHJcblx0Ly8gTGVuZ3RoIGluIGJ5dGVzIGZyb20gc2xhdmUgYW5zd2VyXHJcblx0dmFyIGxlbmd0aCA9IHZpZXcuZ2V0VWludDgoMik7XHJcblx0aWYgKGxlbmd0aCAhPSB2aWV3LmJ5dGVMZW5ndGggLSA1KSB7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJXcm9uZyBkYXRhIGxlbmd0aCAoYW5ub3VuY2VkOlwiICsgbGVuZ3RoICsgXCIsZ290OlwiICsgKHZpZXcuYnl0ZUxlbmd0aCAtIDUpICsgXCIpXCIsIDMpO1xyXG5cdH1cclxuXHJcblx0Y29uc3QgYnVmZmVyID0gbmV3IEFycmF5QnVmZmVyKGxlbmd0aCk7XHJcblx0Y29uc3QgcmVnaXN0ZXJzID0gbmV3IERhdGFWaWV3KGJ1ZmZlcik7XHJcblxyXG5cdGZvciAodmFyIGkgPSAzOyBpIDwgdmlldy5ieXRlTGVuZ3RoIC0gMjsgaSArPSAyKSB7XHJcblx0XHR2YXIgcmVnID0gdmlldy5nZXRJbnQxNihpLCBmYWxzZSk7XHJcblx0XHRyZWdpc3RlcnMuc2V0SW50MTYoaSAtIDMsIHJlZywgZmFsc2UpO1xyXG5cdFx0dmFyIGlkeCA9ICgoaSAtIDMpIC8gMiArIDEpO1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVnaXN0ZXIgXCIgKyBpZHggKyBcIi9cIiArIChsZW5ndGggLyAyKSArIFwiID0gXCIgKyByZWcpO1xyXG5cdH1cclxuXHJcblx0cmV0dXJuIHJlZ2lzdGVycztcclxufVxyXG5cclxuLyoqXHJcbiAqIENoZWNrIGlmIHRoZSBGQzE2IHJlc3BvbnNlIGlzIGNvcnJlY3QgKENSQywgcmV0dXJuIGNvZGUpIEFORCBvcHRpb25hbGx5IG1hdGNoaW5nIHRoZSByZWdpc3RlciBsZW5ndGggZXhwZWN0ZWRcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gcmVzcG9uc2UgbW9kYnVzIHJ0dSByYXcgb3V0cHV0XHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBleHBlY3RlZCBudW1iZXIgb2YgZXhwZWN0ZWQgd3JpdHRlbiByZWdpc3RlcnMgZnJvbSBzbGF2ZS4gSWYgPD0wLCBpdCB3aWxsIG5vdCBiZSBjaGVja2VkLlxyXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gdHJ1ZSBpZiBhbGwgcmVnaXN0ZXJzIGhhdmUgYmVlbiB3cml0dGVuXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCBleHBlY3RlZCkge1xyXG5cdHRyeSB7XHJcblx0XHRjb25zdCByZXN1bHQgPSBwYXJzZUZDMTYocmVzcG9uc2UpO1xyXG5cdFx0cmV0dXJuIChleHBlY3RlZCA8PSAwIHx8IHJlc3VsdFsxXSA9PT0gZXhwZWN0ZWQpOyAvLyBjaGVjayBpZiBsZW5ndGggaXMgbWF0Y2hpbmdcclxuXHR9XHJcblx0Y2F0Y2ggKGVycikge1xyXG5cdFx0bG9nLmVycm9yKFwiRkMxNiBhbnN3ZXIgZXJyb3JcIiwgZXJyKTtcclxuXHRcdHJldHVybiBmYWxzZTtcclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZSB0aGUgYW5zd2VyIHRvIHRoZSB3cml0ZSBtdWx0aXBsZSByZWdpc3RlcnMgZnJvbSB0aGUgc2xhdmVcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gcmVzcG9uc2VcclxuICovXHJcbmZ1bmN0aW9uIHBhcnNlRkMxNihyZXNwb25zZSkge1xyXG5cdGlmICghKHJlc3BvbnNlIGluc3RhbmNlb2YgQXJyYXlCdWZmZXIpKSB7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJObyBhbnN3ZXJcIiwgMTYpO1xyXG5cdH1cclxuXHRjb25zdCB2aWV3ID0gbmV3IERhdGFWaWV3KHJlc3BvbnNlKTtcclxuXHJcblx0aWYgKHJlc3BvbnNlLmJ5dGVMZW5ndGggPCA1KSB7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJBbnN3ZXIgdG9vIHNob3J0IChcIiArIHJlc3BvbnNlLmJ5dGVMZW5ndGggKyBcIiBieXRlcylcIiwgMTYpO1xyXG5cdH1cclxuXHJcblx0dmFyIHNsYXZlID0gdmlldy5nZXRVaW50OCgwKTtcclxuXHJcblx0aWYgKHNsYXZlICE9IFNFTkVDQV9NQl9TTEFWRV9JRCkge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3Jvbmcgc2xhdmUgSUQgOlwiICsgc2xhdmUsIDE2KTtcclxuXHR9XHJcblxyXG5cdHZhciBmYyA9IHZpZXcuZ2V0VWludDgoMSk7XHJcblx0aWYgKGZjID4gMTI4KSB7XHJcblx0XHR2YXIgZXhwID0gdmlldy5nZXRVaW50OCgyKTtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIkV4Y2VwdGlvbiA6XCIgKyBleHAsIDE2KTtcclxuXHR9XHJcblx0aWYgKGZjICE9IDE2KSB7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJXcm9uZyBGQyA6XCIgKyBmYywgZmMpO1xyXG5cdH1cclxuXHR2YXIgY29tcHV0ZWRfY3JjID0gY3JjMTYobmV3IFVpbnQ4QXJyYXkocmVzcG9uc2Uuc2xpY2UoMCwgLTIpKSk7XHJcblx0dmFyIGFjdHVhbF9jcmMgPSB2aWV3LmdldFVpbnQxNih2aWV3LmJ5dGVMZW5ndGggLSAyLCB0cnVlKTtcclxuXHJcblx0aWYgKGNvbXB1dGVkX2NyYyAhPSBhY3R1YWxfY3JjKSB7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJXcm9uZyBDUkMgKGV4cGVjdGVkOlwiICsgY29tcHV0ZWRfY3JjICsgXCIsZ290OlwiICsgYWN0dWFsX2NyYyArIFwiKVwiLCAxNik7XHJcblx0fVxyXG5cclxuXHRpZiAocmVzcG9uc2UuYnl0ZUxlbmd0aCA8IDgpIHtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIkFuc3dlciB0b28gc2hvcnQgKFwiICsgcmVzcG9uc2UuYnl0ZUxlbmd0aCArIFwiIGJ5dGVzKVwiLCAxNik7XHJcblx0fVxyXG5cclxuXHR2YXIgYWRkcmVzcyA9IHZpZXcuZ2V0VWludDE2KDIsIGZhbHNlKTtcclxuXHR2YXIgbGVuZ3RoID0gdmlldy5nZXRVaW50MTYoNCwgZmFsc2UpO1xyXG5cdHJldHVybiBbYWRkcmVzcywgbGVuZ3RoXTtcclxufVxyXG5cclxuXHJcblxyXG5cclxuLyoqXHJcbiAqIENvbnZlcnRzIHdpdGggYnl0ZSBzd2FwIEFCIENEIC0+IENEIEFCIC0+IGZsb2F0XHJcbiAqIEBwYXJhbSB7RGF0YVZpZXd9IGRhdGFWaWV3IGJ1ZmZlciB2aWV3IHRvIHByb2Nlc3NcclxuICogQHBhcmFtIHtudW1iZXJ9IG9mZnNldCBieXRlIG51bWJlciB3aGVyZSBmbG9hdCBpbnRvIHRoZSBidWZmZXJcclxuICogQHJldHVybnMge251bWJlcn0gY29udmVydGVkIHZhbHVlXHJcbiAqL1xyXG5mdW5jdGlvbiBnZXRGbG9hdDMyTEVCUyhkYXRhVmlldywgb2Zmc2V0KSB7XHJcblx0Y29uc3QgYnVmZiA9IG5ldyBBcnJheUJ1ZmZlcig0KTtcclxuXHRjb25zdCBkdiA9IG5ldyBEYXRhVmlldyhidWZmKTtcclxuXHRkdi5zZXRJbnQxNigwLCBkYXRhVmlldy5nZXRJbnQxNihvZmZzZXQgKyAyLCBmYWxzZSksIGZhbHNlKTtcclxuXHRkdi5zZXRJbnQxNigyLCBkYXRhVmlldy5nZXRJbnQxNihvZmZzZXQsIGZhbHNlKSwgZmFsc2UpO1xyXG5cdHJldHVybiBkdi5nZXRGbG9hdDMyKDAsIGZhbHNlKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIENvbnZlcnRzIHdpdGggYnl0ZSBzd2FwIEFCIENEIC0+IENEIEFCIC0+IFVpbnQzMlxyXG4gKiBAcGFyYW0ge0RhdGFWaWV3fSBkYXRhVmlldyBidWZmZXIgdmlldyB0byBwcm9jZXNzXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBvZmZzZXQgYnl0ZSBudW1iZXIgd2hlcmUgZmxvYXQgaW50byB0aGUgYnVmZmVyXHJcbiAqIEByZXR1cm5zIHtudW1iZXJ9IGNvbnZlcnRlZCB2YWx1ZVxyXG4gKi9cclxuZnVuY3Rpb24gZ2V0VWludDMyTEVCUyhkYXRhVmlldywgb2Zmc2V0KSB7XHJcblx0Y29uc3QgYnVmZiA9IG5ldyBBcnJheUJ1ZmZlcig0KTtcclxuXHRjb25zdCBkdiA9IG5ldyBEYXRhVmlldyhidWZmKTtcclxuXHRkdi5zZXRJbnQxNigwLCBkYXRhVmlldy5nZXRJbnQxNihvZmZzZXQgKyAyLCBmYWxzZSksIGZhbHNlKTtcclxuXHRkdi5zZXRJbnQxNigyLCBkYXRhVmlldy5nZXRJbnQxNihvZmZzZXQsIGZhbHNlKSwgZmFsc2UpO1xyXG5cdHJldHVybiBkdi5nZXRVaW50MzIoMCwgZmFsc2UpO1xyXG59XHJcblxyXG4vKipcclxuICogQ29udmVydHMgd2l0aCBieXRlIHN3YXAgQUIgQ0QgLT4gQ0QgQUIgLT4gZmxvYXRcclxuICogQHBhcmFtIHtEYXRhVmlld30gZGF0YVZpZXcgYnVmZmVyIHZpZXcgdG8gcHJvY2Vzc1xyXG4gKiBAcGFyYW0ge251bWJlcn0gb2Zmc2V0IGJ5dGUgbnVtYmVyIHdoZXJlIGZsb2F0IGludG8gdGhlIGJ1ZmZlclxyXG4gKiBAcGFyYW0ge3ZhbHVlfSBudW1iZXIgdmFsdWUgdG8gc2V0XHJcbiAqL1xyXG5mdW5jdGlvbiBzZXRGbG9hdDMyTEVCUyhkYXRhVmlldywgb2Zmc2V0LCB2YWx1ZSkge1xyXG5cdGNvbnN0IGJ1ZmYgPSBuZXcgQXJyYXlCdWZmZXIoNCk7XHJcblx0Y29uc3QgZHYgPSBuZXcgRGF0YVZpZXcoYnVmZik7XHJcblx0ZHYuc2V0RmxvYXQzMigwLCB2YWx1ZSwgZmFsc2UpO1xyXG5cdGRhdGFWaWV3LnNldEludDE2KG9mZnNldCwgZHYuZ2V0SW50MTYoMiwgZmFsc2UpLCBmYWxzZSk7XHJcblx0ZGF0YVZpZXcuc2V0SW50MTYob2Zmc2V0ICsgMiwgZHYuZ2V0SW50MTYoMCwgZmFsc2UpLCBmYWxzZSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBDb252ZXJ0cyB3aXRoIGJ5dGUgc3dhcCBBQiBDRCAtPiBDRCBBQiBcclxuICogQHBhcmFtIHtEYXRhVmlld30gZGF0YVZpZXcgYnVmZmVyIHZpZXcgdG8gcHJvY2Vzc1xyXG4gKiBAcGFyYW0ge251bWJlcn0gb2Zmc2V0IGJ5dGUgbnVtYmVyIHdoZXJlIHVpbnQzMiBpbnRvIHRoZSBidWZmZXJcclxuICogQHBhcmFtIHtudW1iZXJ9IHZhbHVlIHZhbHVlIHRvIHNldFxyXG4gKi9cclxuZnVuY3Rpb24gc2V0VWludDMyTEVCUyhkYXRhVmlldywgb2Zmc2V0LCB2YWx1ZSkge1xyXG5cdGNvbnN0IGJ1ZmYgPSBuZXcgQXJyYXlCdWZmZXIoNCk7XHJcblx0Y29uc3QgZHYgPSBuZXcgRGF0YVZpZXcoYnVmZik7XHJcblx0ZHYuc2V0VWludDMyKDAsIHZhbHVlLCBmYWxzZSk7XHJcblx0ZGF0YVZpZXcuc2V0SW50MTYob2Zmc2V0LCBkdi5nZXRJbnQxNigyLCBmYWxzZSksIGZhbHNlKTtcclxuXHRkYXRhVmlldy5zZXRJbnQxNihvZmZzZXQgKyAyLCBkdi5nZXRJbnQxNigwLCBmYWxzZSksIGZhbHNlKTtcclxufVxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSB7IG1ha2VGQzMsIGdldEZsb2F0MzJMRUJTLCBtYWtlRkMxNiwgc2V0RmxvYXQzMkxFQlMsIHNldFVpbnQzMkxFQlMsIHBhcnNlRkMzLCBwYXJzZUZDMTYsIHBhcnNlRkMxNmNoZWNrZWQsIE1vZGJ1c0Vycm9yLCBTRU5FQ0FfTUJfU0xBVkVfSUQsIGdldFVpbnQzMkxFQlMsIGNyYzE2IH07IiwgIlwidXNlIHN0cmljdFwiO1xyXG5cclxuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiogTU9EQlVTIFJUVSBGVU5DVElPTlMgRk9SIFNFTkVDQSAqKioqKioqKioqKioqKioqKioqKioqL1xyXG5cclxudmFyIG1vZGJ1cyA9IHJlcXVpcmUoXCIuL21vZGJ1c1J0dVwiKTtcclxudmFyIGNvbnN0YW50cyA9IHJlcXVpcmUoXCIuL2NvbnN0YW50c1wiKTtcclxudmFyIHV0aWxzID0gcmVxdWlyZShcIi4vdXRpbHNcIik7XHJcbmNvbnN0IHsgYnRTdGF0ZSB9ID0gcmVxdWlyZShcIi4vY2xhc3Nlcy9BUElTdGF0ZVwiKTtcclxuXHJcbnZhciBDb21tYW5kVHlwZSA9IGNvbnN0YW50cy5Db21tYW5kVHlwZTtcclxuY29uc3QgU0VORUNBX01CX1NMQVZFX0lEID0gbW9kYnVzLlNFTkVDQV9NQl9TTEFWRV9JRDsgLy8gTW9kYnVzIFJUVSBzbGF2ZSBJRFxyXG5cclxuLy8gR2VuZXJhdGlvbiB1c2VzIDIwIGtIeiB0aWNrcywgb25lIHRpY2sgbWluaW11bSBmb3IgZWFjaCBoYWxmIHBlcmlvZFxyXG5jb25zdCBNQVhfR0VOX0ZSRVFVRU5DWV9IWiA9IDEwMDAwO1xyXG5jb25zdCBHRU5fVElDS1NfUEVSX1NFQ09ORCA9IDIwMDAwO1xyXG5cclxuLy8gVmFsdWVzIG9mIHRoZSBDTUQgcmVnaXN0ZXIgdXNlZCB0byBhcHBseSBzZXR0aW5nc1xyXG5jb25zdCBDTURfU0VUX0ZMQUdTID0gMjsgLy8gQVVYMSA9IEZMQUdTX1NFVCBvciBGTEFHU19DTEVBUiwgQVVYMiA9IG1hc2tcclxuY29uc3QgQ01EX1NFVF9QT1dFUl9PRkZfREVMQVkgPSA3OyAvLyBBVVgxID0gZGVsYXkgaW4gc2Vjb25kc1xyXG5jb25zdCBDTURfU0VUX1RSSUdHRVJfTEVWRUwgPSA4OyAvLyBBVVgzID0gbGV2ZWxcclxuY29uc3QgRkxBR1NfU0VUID0gMTtcclxuY29uc3QgRkxBR1NfQ0xFQVIgPSAyO1xyXG5jb25zdCBGTEFHX0VSUk9SX0JFRVBfTVVURSA9IDB4MDAxMDsgLy8gc2V0ID0gbm8gYmVlcCB3aGlsZSBhIG1lYXN1cmVtZW50IGVycm9yIGlzIGFjdGl2ZVxyXG5jb25zdCBGTEFHX01BTlVBTF9DT0xEX0pVTkNUSU9OX01FQVMgPSAweDEwMDA7XHJcbmNvbnN0IEZMQUdfTUFOVUFMX0NPTERfSlVOQ1RJT05fR0VOID0gMHgwMDAxO1xyXG5cclxuLy8gQXV0byBwb3dlciBvZmYgZGVsYXlzIGFjY2VwdGVkIGJ5IHRoZSBtZXRlciA6IDAgKGRpc2FibGVkKSBvciB0aGlzIHJhbmdlXHJcbmNvbnN0IE1JTl9QT1dFUl9PRkZfREVMQVlfUyA9IDYwO1xyXG5jb25zdCBNQVhfUE9XRVJfT0ZGX0RFTEFZX1MgPSAzNjAwO1xyXG5cclxuLypcclxuICogTW9kYnVzIHJlZ2lzdGVycyBtYXAuIEVhY2ggcmVnaXN0ZXIgaXMgMiBieXRlcyB3aWRlLlxyXG4gKi9cclxuY29uc3QgTVNDUmVnaXN0ZXJzID0ge1xyXG5cdE1hY2hpbmVJZDogMCxcclxuXHRGaXJtd2FyZVZlcnNpb246IDEsXHJcblx0U2VyaWFsTnVtYmVyOiAxMCxcclxuXHRDdXJyZW50TW9kZTogMTAwLFxyXG5cdE1lYXN1cmVGbGFnczogMTAyLFxyXG5cdEFVWDM6IDEwNCxcclxuXHRNYWluRmxhZ3M6IDEwNixcclxuXHRDTUQ6IDEwNyxcclxuXHRBVVgxOiAxMDgsXHJcblx0TG9hZENlbGxNZWFzdXJlOiAxMTQsXHJcblx0VGVtcE1lYXN1cmU6IDEyMCxcclxuXHRSdGRUZW1wZXJhdHVyZU1lYXN1cmU6IDEyOCxcclxuXHRSdGRSZXNpc3RhbmNlTWVhc3VyZTogMTMwLFxyXG5cdEZyZXF1ZW5jeU1lYXN1cmU6IDE2NCxcclxuXHRNaW5NZWFzdXJlOiAxMzIsXHJcblx0TWF4TWVhc3VyZTogMTM0LFxyXG5cdEluc3RhbnRNZWFzdXJlOiAxMzYsXHJcblx0UG93ZXJPZmZEZWxheTogMTQyLFxyXG5cdFBvd2VyT2ZmUmVtYWluaW5nOiAxNDYsXHJcblx0UHVsc2VPRkZNZWFzdXJlOiAxNTAsXHJcblx0UHVsc2VPTk1lYXN1cmU6IDE1MixcclxuXHRTZW5zaWJpbGl0eV91U19PRkY6IDE2NixcclxuXHRTZW5zaWJpbGl0eV91U19PTjogMTY4LFxyXG5cdEJhdHRlcnlNZWFzdXJlOiAxNzQsXHJcblx0Q29sZEp1bmN0aW9uOiAxOTAsXHJcblx0VGhyZXNob2xkVV9GcmVxOiAxOTIsXHJcblx0R2VuZXJhdGlvbkZsYWdzOiAyMDIsXHJcblx0R0VOX0NNRDogMjA3LFxyXG5cdEdFTl9BVVgxOiAyMDgsXHJcblx0Q3VycmVudFNldHBvaW50OiAyMTAsXHJcblx0Vm9sdGFnZVNldHBvaW50OiAyMTIsXHJcblx0TG9hZENlbGxTZXRwb2ludDogMjE0LFxyXG5cdFRoZXJtb1RlbXBlcmF0dXJlU2V0cG9pbnQ6IDIyMCxcclxuXHRSVERUZW1wZXJhdHVyZVNldHBvaW50OiAyMjgsXHJcblx0R2VuQ29sZEp1bmN0aW9uOiAyNDAsXHJcblx0UHVsc2VzQ291bnQ6IDI1MixcclxuXHRGcmVxdWVuY3lUSUNLMTogMjU0LFxyXG5cdEZyZXF1ZW5jeVRJQ0syOiAyNTYsXHJcblx0R2VuVWhpZ2hQZXJjOiAyNjIsXHJcblx0R2VuVWxvd1BlcmM6IDI2NFxyXG59O1xyXG5cclxuLyoqXHJcbiAqIEdlbmVyYXRlIHRoZSBtb2RidXMgUlRVIHBhY2tldCB0byByZWFkIHRoZSBzZXJpYWwgbnVtYmVyXHJcbiAqICovXHJcbmZ1bmN0aW9uIG1ha2VTZXJpYWxOdW1iZXIoKSB7XHJcblx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMiwgTVNDUmVnaXN0ZXJzLlNlcmlhbE51bWJlcik7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBHZW5lcmF0ZSB0aGUgbW9kYnVzIFJUVSBwYWNrZXQgdG8gcmVhZCB0aGUgaWRlbnRpdHkgb2YgdGhlIG1ldGVyIDogbWFjaGluZSBJRCB0aGVuIGZpcm13YXJlIHZlcnNpb24uXHJcbiAqIEl0IGlzIHRoZSByZXF1ZXN0IGNhcHR1cmVkIGZyb20gYSByZWFsIG1ldGVyLCBzbyB0aGUgc2ltdWxhdGlvbiBhbnN3ZXJzIGl0IGZyb20gdGhlIHRyYWNlcy5cclxuICogKi9cclxuZnVuY3Rpb24gbWFrZUZpcm13YXJlVmVyc2lvbigpIHtcclxuXHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCA0LCBNU0NSZWdpc3RlcnMuTWFjaGluZUlkKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIFBhcnNlcyB0aGUgZmlybXdhcmUgdmVyc2lvbiBvZiB0aGUgbWV0ZXJcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gYnVmZmVyIEZDMyBhbnN3ZXIgdG8gbWFrZUZpcm13YXJlVmVyc2lvblxyXG4gKiBAcmV0dXJucyB7c3RyaW5nfSB2ZXJzaW9uIGFzIHNob3duIGJ5IHRoZSBTZW5lY2EgYXBwbGljYXRpb24sIGZvciBleGFtcGxlIDEuMC4wLjQ0XHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZUZpcm13YXJlVmVyc2lvbihidWZmZXIpIHtcclxuXHR2YXIgcmVnaXN0ZXJzID0gbW9kYnVzLnBhcnNlRkMzKGJ1ZmZlcik7XHJcblx0aWYgKHJlZ2lzdGVycyA9PSBudWxsIHx8IHJlZ2lzdGVycy5ieXRlTGVuZ3RoIDwgNikge1xyXG5cdFx0dGhyb3cgbmV3IG1vZGJ1cy5Nb2RidXNFcnJvcihcIk5vIGZpcm13YXJlIHZlcnNpb24gaW4gdGhlIGFuc3dlclwiLCAzKTtcclxuXHR9XHJcblx0Ly8gT25lIHJlZ2lzdGVyIGZvciB0aGUgbWFjaGluZSBJRCwgdGhlbiBvbmUgYnl0ZSBmb3IgZWFjaCBudW1iZXIgb2YgdGhlIHZlcnNpb25cclxuXHRyZXR1cm4gWzIsIDMsIDQsIDVdLm1hcCgob2Zmc2V0KSA9PiByZWdpc3RlcnMuZ2V0VWludDgob2Zmc2V0KSkuam9pbihcIi5cIik7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBHZW5lcmF0ZSB0aGUgbW9kYnVzIFJUVSBwYWNrZXQgdG8gcmVhZCB0aGUgY3VycmVudCBtb2RlXHJcbiAqICovXHJcbmZ1bmN0aW9uIG1ha2VDdXJyZW50TW9kZSgpIHtcclxuXHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAxLCBNU0NSZWdpc3RlcnMuQ3VycmVudE1vZGUpO1xyXG59XHJcblxyXG4vKipcclxuICogR2VuZXJhdGUgdGhlIG1vZGJ1cyBSVFUgcGFja2V0IHRvIHJlYWQgdGhlIGN1cnJlbnQgYmF0dGVyeSBsZXZlbFxyXG4gKiAqL1xyXG5mdW5jdGlvbiBtYWtlQmF0dGVyeUxldmVsKCkge1xyXG5cdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5CYXR0ZXJ5TWVhc3VyZSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZXMgdGhlIHJlZ2lzdGVyIHdpdGggYmF0dGVyeSBsZXZlbFxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXIgRkMzIGFuc3dlciBcclxuICogQHJldHVybnMge251bWJlcn0gYmF0dGVyeSBsZXZlbCBpbiBWXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZUJhdHRlcnkoYnVmZmVyKSB7XHJcblx0dmFyIHJlZ2lzdGVycyA9IG1vZGJ1cy5wYXJzZUZDMyhidWZmZXIpO1xyXG5cdHJldHVybiBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVnaXN0ZXJzLCAwKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIEdlbmVyYXRlIHRoZSBtb2RidXMgUlRVIHBhY2tldCB0byByZWFkIHRoZSBtYWluIGZsYWdzIChvcHRpb25zIG9mIHRoZSBtZXRlcilcclxuICogKi9cclxuZnVuY3Rpb24gbWFrZU1haW5GbGFnc1JlcXVlc3QoKSB7XHJcblx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMSwgTVNDUmVnaXN0ZXJzLk1haW5GbGFncyk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUZWxscyBpZiB0aGUgbWV0ZXIgYmVlcHMgd2hpbGUgYSBtZWFzdXJlbWVudCBlcnJvciBpcyBhY3RpdmVcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gYnVmZmVyIEZDMyBhbnN3ZXIgdG8gbWFrZU1haW5GbGFnc1JlcXVlc3RcclxuICogQHJldHVybnMge2Jvb2xlYW59IHRydWUgaWYgdGhlIGVycm9yIGJlZXAgaXMgYWN0aXZlXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZUVycm9yQmVlcChidWZmZXIpIHtcclxuXHR2YXIgcmVnaXN0ZXJzID0gbW9kYnVzLnBhcnNlRkMzKGJ1ZmZlcik7XHJcblx0aWYgKHJlZ2lzdGVycyA9PSBudWxsIHx8IHJlZ2lzdGVycy5ieXRlTGVuZ3RoIDwgMikge1xyXG5cdFx0dGhyb3cgbmV3IG1vZGJ1cy5Nb2RidXNFcnJvcihcIk5vIG1haW4gZmxhZ3MgaW4gdGhlIGFuc3dlclwiLCAzKTtcclxuXHR9XHJcblx0cmV0dXJuIChyZWdpc3RlcnMuZ2V0VWludDE2KDAsIGZhbHNlKSAmIEZMQUdfRVJST1JfQkVFUF9NVVRFKSA9PSAwO1xyXG59XHJcblxyXG4vKipcclxuICogUGFyc2UgdGhlIFNlbmVjYSBNU0Mgc2VyaWFsIGFzIHBlciB0aGUgVUkgaW50ZXJmYWNlXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGJ1ZmZlciBtb2RidXMgYW5zd2VyIHBhY2tldCAoRkMzKVxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VTZXJpYWxOdW1iZXIoYnVmZmVyKSB7XHJcblx0dmFyIHJlZ2lzdGVycyA9IG1vZGJ1cy5wYXJzZUZDMyhidWZmZXIpO1xyXG5cdGlmIChyZWdpc3RlcnMgPT0gbnVsbCB8fCByZWdpc3RlcnMuYnl0ZUxlbmd0aCA8IDQpIHtcclxuXHRcdHRocm93IG5ldyBFcnJvcihcIkludmFsaWQgc2VyaWFsIG51bWJlciByZXNwb25zZVwiKTtcclxuXHR9XHJcblx0Y29uc3QgdmFsMSA9IHJlZ2lzdGVycy5nZXRVaW50MTYoMCwgZmFsc2UpO1xyXG5cdGNvbnN0IHZhbDIgPSByZWdpc3RlcnMuZ2V0VWludDE2KDIsIGZhbHNlKTtcclxuXHRjb25zdCBzZXJpYWwgPSAoKHZhbDIgPDwgMTYpICsgdmFsMSkudG9TdHJpbmcoKTtcclxuXHRpZiAoc2VyaWFsLmxlbmd0aCA+IDUpIHtcclxuXHRcdHJldHVybiBzZXJpYWwuc3Vic3RyKDAsIDUpICsgXCJfXCIgKyBzZXJpYWwuc3Vic3RyKDUsIHNlcmlhbC5sZW5ndGggLSA1KTtcclxuXHR9XHJcblx0cmV0dXJuIHNlcmlhbDtcclxufVxyXG5cclxuLyoqXHJcbiAqIFBhcnNlcyB0aGUgc3RhdGUgb2YgdGhlIG1ldGVyLiBNYXkgdGhyb3cuXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGJ1ZmZlciBtb2RidXMgYW5zd2VyIHBhY2tldCAoRkMzKVxyXG4gKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBjdXJyZW50TW9kZSBpZiB0aGUgcmVnaXN0ZXJzIGNvbnRhaW5zIGFuIElHTk9SRSB2YWx1ZSwgcmV0dXJucyB0aGUgY3VycmVudCBtb2RlXHJcbiAqIEByZXR1cm5zIHtDb21tYW5kVHlwZX0gbWV0ZXIgbW9kZVxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VDdXJyZW50TW9kZShidWZmZXIsIGN1cnJlbnRNb2RlKSB7XHJcblx0dmFyIHJlZ2lzdGVycyA9IG1vZGJ1cy5wYXJzZUZDMyhidWZmZXIpO1xyXG5cdGlmIChyZWdpc3RlcnMgPT0gbnVsbCB8fCByZWdpc3RlcnMuYnl0ZUxlbmd0aCA8IDIpIHtcclxuXHRcdHRocm93IG5ldyBFcnJvcihcIkludmFsaWQgbW9kZSByZXNwb25zZVwiKTtcclxuXHR9XHJcblx0Y29uc3QgdmFsMSA9IHJlZ2lzdGVycy5nZXRVaW50MTYoMCwgZmFsc2UpO1xyXG5cclxuXHRpZiAodmFsMSA9PSBDb21tYW5kVHlwZS5SRVNFUlZFRCB8fCB2YWwxID09IENvbW1hbmRUeXBlLkdFTl9SRVNFUlZFRCB8fCB2YWwxID09IENvbW1hbmRUeXBlLlJFU0VSVkVEXzIpIHsgLy8gTXVzdCBiZSBpZ25vcmVkLCBpbnRlcm5hbCBzdGF0ZXMgb2YgdGhlIG1ldGVyXHJcblx0XHRyZXR1cm4gY3VycmVudE1vZGU7XHJcblx0fVxyXG5cdGNvbnN0IHZhbHVlID0gdXRpbHMuUGFyc2UoQ29tbWFuZFR5cGUsIHZhbDEpO1xyXG5cdGlmICh2YWx1ZSA9PSBudWxsKVxyXG5cdFx0dGhyb3cgbmV3IEVycm9yKFwiVW5rbm93biBtZXRlciBtb2RlIDogXCIgKyB2YWwxKTtcclxuXHJcblx0aWYgKHZhbDEgPT0gY29uc3RhbnRzLkNvbnRpbnVpdHlJbXBsICYmIGJ0U3RhdGUuY29udGludWl0eSlcclxuXHR7XHJcblx0XHRyZXR1cm4gQ29tbWFuZFR5cGUuQ29udGludWl0eTtcclxuXHR9XHJcblx0cmV0dXJuIHZhbDE7XHJcbn1cclxuLyoqXHJcbiAqIFNldHMgdGhlIGN1cnJlbnQgbW9kZS5cclxuICogQHBhcmFtIHtudW1iZXJ9IG1vZGVcclxuICogQHJldHVybnMge0FycmF5QnVmZmVyfG51bGx9XHJcbiAqL1xyXG5mdW5jdGlvbiBtYWtlTW9kZVJlcXVlc3QobW9kZSkge1xyXG5cdGNvbnN0IHZhbHVlID0gdXRpbHMuUGFyc2UoQ29tbWFuZFR5cGUsIG1vZGUpO1xyXG5cdGNvbnN0IENIQU5HRV9TVEFUVVMgPSAxO1xyXG5cclxuXHQvLyBGaWx0ZXIgaW52YWxpZCBjb21tYW5kc1xyXG5cdGlmICh2YWx1ZSA9PSBudWxsIHx8IHZhbHVlID09IENvbW1hbmRUeXBlLk5PTkVfVU5LTk9XTikge1xyXG5cdFx0cmV0dXJuIG51bGw7XHJcblx0fVxyXG5cclxuXHRidFN0YXRlLmNvbnRpbnVpdHkgPSBmYWxzZTtcclxuXHJcblx0aWYgKG1vZGUgPiBDb21tYW5kVHlwZS5OT05FX1VOS05PV04gJiYgbW9kZSA8PSBDb21tYW5kVHlwZS5PRkYpIHsgLy8gTWVhc3VyZW1lbnRzXHJcblx0XHRpZiAobW9kZSA9PSBDb21tYW5kVHlwZS5Db250aW51aXR5KVxyXG5cdFx0e1xyXG5cdFx0XHRtb2RlID0gY29uc3RhbnRzLkNvbnRpbnVpdHlJbXBsO1xyXG5cdFx0XHRidFN0YXRlLmNvbnRpbnVpdHkgPSB0cnVlO1xyXG5cdFx0fVxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5DTUQsIFtDSEFOR0VfU1RBVFVTLCBtb2RlXSk7XHJcblx0fVxyXG5cdGVsc2UgaWYgKG1vZGUgPiBDb21tYW5kVHlwZS5PRkYgJiYgbW9kZSA8IENvbW1hbmRUeXBlLkdFTl9SRVNFUlZFRCkgeyAvLyBHZW5lcmF0aW9uc1xyXG5cdFx0c3dpdGNoIChtb2RlKSB7XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fQjpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19FOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0o6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19MOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX046XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUjpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19TOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1Q6XHJcblx0XHRcdC8vIENvbGQganVuY3Rpb24gbm90IGNvbmZpZ3VyZWRcclxuXHRcdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5HRU5fQ01ELCBbQ0hBTkdFX1NUQVRVUywgbW9kZV0pO1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8zVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1NTBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTEwMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTAwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fTmkxMjBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUNTAwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUFQxMDAwXzJXOlxyXG5cdFx0ZGVmYXVsdDpcclxuXHRcdFx0Ly8gQWxsIHRoZSBzaW1wbGUgY2FzZXMgXHJcblx0XHRcdHJldHVybiBtb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuR0VOX0NNRCwgW0NIQU5HRV9TVEFUVVMsIG1vZGVdKTtcclxuXHRcdH1cclxuXHJcblx0fVxyXG5cdHJldHVybiBudWxsO1xyXG59XHJcblxyXG4vKipcclxuICogV2hlbiB0aGUgbWV0ZXIgaXMgbWVhc3VyaW5nLCBtYWtlIHRoZSBtb2RidXMgcmVxdWVzdCBvZiB0aGUgdmFsdWVcclxuICogQHBhcmFtIHtDb21tYW5kVHlwZX0gbW9kZVxyXG4gKiBAcmV0dXJucyB7QXJyYXlCdWZmZXJ9IG1vZGJ1cyBSVFUgcGFja2V0XHJcbiAqL1xyXG5mdW5jdGlvbiBtYWtlTWVhc3VyZVJlcXVlc3QobW9kZSkge1xyXG5cdHN3aXRjaCAobW9kZSkge1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuT0ZGOlxyXG5cdFx0cmV0dXJuIG51bGw7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fQjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19FOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0o6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fSzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19MOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX046XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fUjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19TOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX1Q6XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAyLCBNU0NSZWdpc3RlcnMuVGVtcE1lYXN1cmUpO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ29udGludWl0eTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1NTBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTUwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3U1MF80VzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1MTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3UxMDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTEwMF80VzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEwMF80VzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTIwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMjBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEyMF80VzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQxMDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMF80VzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUNTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQ1MDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDUwMF80VzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwMF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwMF80VzpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDQsIE1TQ1JlZ2lzdGVycy5SdGRUZW1wZXJhdHVyZU1lYXN1cmUpOyAvLyBUZW1wLU9obVxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuRnJlcXVlbmN5OlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMiwgTVNDUmVnaXN0ZXJzLkZyZXF1ZW5jeU1lYXN1cmUpO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUHVsc2VUcmFpbjpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDQsIE1TQ1JlZ2lzdGVycy5QdWxzZU9GRk1lYXN1cmUpOyAvLyBPTi1PRkZcclxuXHRjYXNlIENvbW1hbmRUeXBlLkxvYWRDZWxsOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgNCwgTVNDUmVnaXN0ZXJzLkxvYWRDZWxsTWVhc3VyZSk7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5tQV9wYXNzaXZlOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUubUFfYWN0aXZlOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLm1WOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgNiwgTVNDUmVnaXN0ZXJzLk1pbk1lYXN1cmUpOyAvLyBNaW4tTWF4LU1lYXNcclxuXHRkZWZhdWx0OlxyXG5cdFx0dGhyb3cgbmV3IEVycm9yKFwiTW9kZSBub3QgbWFuYWdlZCA6XCIgKyBidFN0YXRlLm1ldGVyLm1vZGUpO1xyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFBhcnNlIHRoZSBtZWFzdXJlIHJlYWQgZnJvbSB0aGUgbWV0ZXJcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gYnVmZmVyIG1vZGJ1cyBydHUgYW5zd2VyIChGQzMpXHJcbiAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IG1vZGUgY3VycmVudCBtb2RlIG9mIHRoZSBtZXRlclxyXG4gKiBAcmV0dXJucyB7YXJyYXl9IGFuIGFycmF5IHdpdGggZmlyc3QgZWxlbWVudCBcIk1lYXN1cmUgbmFtZSAodW5pdHMpXCI6VmFsdWUsIHNlY29uZCBUaW1lc3RhbXA6YWNxdWlzaXRpb25cclxuICovXHJcbmZ1bmN0aW9uIHBhcnNlTWVhc3VyZShidWZmZXIsIG1vZGUpIHtcclxuXHR2YXIgcmVzcG9uc2VGQzMgPSBtb2RidXMucGFyc2VGQzMoYnVmZmVyKTtcclxuXHR2YXIgbWVhcyA9IDAsIG1lYXMyLCBtaW4sIG1heDtcclxuXHJcblx0Ly8gQWxsIG1lYXN1cmVzIGFyZSBmbG9hdFxyXG5cdGlmIChyZXNwb25zZUZDMyA9PSBudWxsKVxyXG5cdFx0cmV0dXJuIHt9O1xyXG5cclxuXHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19COlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0U6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fSjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19LOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0w6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fTjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19SOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX1M6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fVDpcclxuXHRcdG1lYXMgPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDApO1xyXG5cdFx0dmFyIHZhbHVlID0gTWF0aC5yb3VuZChtZWFzICogMTAwKSAvIDEwMDtcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJUZW1wZXJhdHVyZVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IHZhbHVlLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJcdTAwQjBDXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1NTBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTUwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3U1MF80VzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1MTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3UxMDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTEwMF80VzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEwMF80VzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTIwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMjBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEyMF80VzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQxMDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMF80VzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUNTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQ1MDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDUwMF80VzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwMF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwMF80VzpcclxuXHRcdG1lYXMgPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDApO1xyXG5cdFx0bWVhczIgPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDQpO1xyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlRlbXBlcmF0dXJlXCIsXHJcblx0XHRcdFwiVmFsdWVcIjogTWF0aC5yb3VuZChtZWFzICogMTApIC8gMTAsXHJcblx0XHRcdFwiVW5pdFwiOiBcIlx1MDBCMENcIixcclxuXHRcdFx0XCJTZWNvbmRhcnlEZXNjcmlwdGlvblwiOiBcIlJlc2lzdGFuY2VcIixcclxuXHRcdFx0XCJTZWNvbmRhcnlWYWx1ZVwiOiBNYXRoLnJvdW5kKG1lYXMyICogMTApIC8gMTAsXHJcblx0XHRcdFwiU2Vjb25kYXJ5VW5pdFwiOiBcIk9obXNcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ29udGludWl0eTpcclxuXHRcdG1lYXMyID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCA0KTtcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJDb250aW51aXR5XCIsXHJcblx0XHRcdFwiVmFsdWVcIjogKG1lYXMyIDwgYnRTdGF0ZS5jb250aW51aXR5VGhyZXNob2xkKSA/IDEgOiAwLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJOb25lXCIsXHJcblx0XHRcdFwiU2Vjb25kYXJ5RGVzY3JpcHRpb25cIjogXCJSZXNpc3RhbmNlXCIsXHJcblx0XHRcdFwiU2Vjb25kYXJ5VmFsdWVcIjogTWF0aC5yb3VuZChtZWFzMiAqIDEwKSAvIDEwLFxyXG5cdFx0XHRcIlNlY29uZGFyeVVuaXRcIjogXCJPaG1zXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkZyZXF1ZW5jeTpcclxuXHRcdG1lYXMgPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDApO1xyXG5cdFx0Ly8gU2Vuc2liaWxpdFx1MDBFMCBtYW5jYW50aVxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIkZyZXF1ZW5jeVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IE1hdGgucm91bmQobWVhcyAqIDEwKSAvIDEwLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJIelwiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5tQV9hY3RpdmU6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5tQV9wYXNzaXZlOlxyXG5cdFx0bWluID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdG1heCA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgNCk7XHJcblx0XHRtZWFzID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCA4KTtcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJDdXJyZW50XCIsXHJcblx0XHRcdFwiVmFsdWVcIjogTWF0aC5yb3VuZChtZWFzICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJVbml0XCI6IFwibUFcIixcclxuXHRcdFx0XCJNaW5pbXVtXCI6IE1hdGgucm91bmQobWluICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJNYXhpbXVtXCI6IE1hdGgucm91bmQobWF4ICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVjpcclxuXHRcdG1pbiA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgMCk7XHJcblx0XHRtYXggPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDQpO1xyXG5cdFx0bWVhcyA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgOCk7XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiVm9sdGFnZVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IE1hdGgucm91bmQobWVhcyAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiVW5pdFwiOiBcIlZcIixcclxuXHRcdFx0XCJNaW5pbXVtXCI6IE1hdGgucm91bmQobWluICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJNYXhpbXVtXCI6IE1hdGgucm91bmQobWF4ICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUubVY6XHJcblx0XHRtaW4gPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDApO1xyXG5cdFx0bWF4ID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCA0KTtcclxuXHRcdG1lYXMgPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDgpO1xyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlZvbHRhZ2VcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBNYXRoLnJvdW5kKG1lYXMgKiAxMDApIC8gMTAwLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJtVlwiLFxyXG5cdFx0XHRcIk1pbmltdW1cIjogTWF0aC5yb3VuZChtaW4gKiAxMDApIC8gMTAwLFxyXG5cdFx0XHRcIk1heGltdW1cIjogTWF0aC5yb3VuZChtYXggKiAxMDApIC8gMTAwLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QdWxzZVRyYWluOlxyXG5cdFx0Ly8gVGhlIG1ldGVyIGdpdmVzIHRoZSBjb3VudCBvZiBmYWxsaW5nIGVkZ2VzIGZpcnN0LCB0aGVuIHRoZSBjb3VudCBvZiByaXNpbmcgZWRnZXNcclxuXHRcdG1lYXMgPSBtb2RidXMuZ2V0VWludDMyTEVCUyhyZXNwb25zZUZDMywgNCk7XHJcblx0XHRtZWFzMiA9IG1vZGJ1cy5nZXRVaW50MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdC8vIFNvZ2xpYSBlIHNlbnNpYmlsaXRcdTAwRTAgbWFuY2FudGlcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJQdWxzZSBPTlwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IG1lYXMsXHJcblx0XHRcdFwiVW5pdFwiOiBcIlwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeURlc2NyaXB0aW9uXCI6IFwiUHVsc2UgT0ZGXCIsXHJcblx0XHRcdFwiU2Vjb25kYXJ5VmFsdWVcIjogbWVhczIsXHJcblx0XHRcdFwiU2Vjb25kYXJ5VW5pdFwiOiBcIlwiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5Mb2FkQ2VsbDpcclxuXHRcdG1lYXMgPSBNYXRoLnJvdW5kKG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgMCkgKiAxMDAwKSAvIDEwMDA7XHJcblx0XHQvLyBLZyBtYW5jYW50aVxyXG5cdFx0Ly8gU2Vuc2liaWxpdFx1MDBFMCwgdGFyYSwgcG9ydGF0YSBtYW5jYW50aVxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIkltYmFsYW5jZVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IG1lYXMsXHJcblx0XHRcdFwiVW5pdFwiOiBcIm1WL1ZcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGRlZmF1bHQ6XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiVW5rbm93blwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IE1hdGgucm91bmQobWVhcyAqIDEwMDApIC8gMTAwMCxcclxuXHRcdFx0XCJVbml0XCI6IFwiP1wiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0fVxyXG59XHJcblxyXG4vKipcclxuICogUmVhZHMgdGhlIHN0YXR1cyBmbGFncyBmcm9tIG1lYXN1cmVtZW50IG1vZGVcclxuICogQHJldHVybnMge0FycmF5QnVmZmVyfSBtb2RidXMgUlRVIHJlcXVlc3QgdG8gc2VuZFxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZVF1YWxpdHlCaXRSZXF1ZXN0KCkge1xyXG5cdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDEsIE1TQ1JlZ2lzdGVycy5NZWFzdXJlRmxhZ3MpO1xyXG59XHJcblxyXG4vKipcclxuICogQ2hlY2tzIGlmIHRoZSBlcnJvciBiaXQgc3RhdHVzXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGJ1ZmZlclxyXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gdHJ1ZSBpZiB0aGVyZSBpcyBubyBlcnJvclxyXG4gKi9cclxuZnVuY3Rpb24gaXNRdWFsaXR5VmFsaWQoYnVmZmVyKSB7XHJcblx0dmFyIHJlc3BvbnNlRkMzID0gbW9kYnVzLnBhcnNlRkMzKGJ1ZmZlcik7XHJcblx0cmV0dXJuICgocmVzcG9uc2VGQzMuZ2V0VWludDE2KDAsIGZhbHNlKSAmICgxIDw8IDEzKSkgPT0gMCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBSZWFkcyB0aGUgZ2VuZXJhdGlvbiBmbGFncyBzdGF0dXMgZnJvbSB0aGUgbWV0ZXJcclxuICogQHJldHVybnMge0FycmF5QnVmZmVyfSBtb2RidXMgUlRVIHJlcXVlc3QgdG8gc2VuZFxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZUdlblN0YXR1c1JlYWQoKSB7XHJcblx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMSwgTVNDUmVnaXN0ZXJzLkdlbmVyYXRpb25GbGFncyk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBDaGVja3MgaWYgdGhlIGVycm9yIGJpdCBpcyBOT1Qgc2V0IGluIHRoZSBnZW5lcmF0aW9uIGZsYWdzXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IHJlc3BvbnNlRkMzXHJcbiAqIEByZXR1cm5zIHtib29sZWFufSB0cnVlIGlmIHRoZXJlIGlzIG5vIGVycm9yXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZUdlblN0YXR1cyhidWZmZXIsIG1vZGUpIHtcclxuXHR2YXIgcmVzcG9uc2VGQzMgPSBtb2RidXMucGFyc2VGQzMoYnVmZmVyKTtcclxuXHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9hY3RpdmU6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfcGFzc2l2ZTpcclxuXHRcdHJldHVybiAoKHJlc3BvbnNlRkMzLmdldFVpbnQxNigwLCBmYWxzZSkgJiAoMSA8PCAxNSkpID09IDApICYmIC8vIEdlbiBlcnJvclxyXG4gICAgICAgICAgICAgICAgKChyZXNwb25zZUZDMy5nZXRVaW50MTYoMCwgZmFsc2UpICYgKDEgPDwgMTQpKSA9PSAwKTsgLy8gU2VsZiBnZW5lcmF0aW9uIEkgY2hlY2tcclxuXHRkZWZhdWx0OlxyXG5cdFx0cmV0dXJuIChyZXNwb25zZUZDMy5nZXRVaW50MTYoMCwgZmFsc2UpICYgKDEgPDwgMTUpKSA9PSAwOyAvLyBHZW4gZXJyb3JcclxuXHR9XHJcbn1cclxuXHJcblxyXG4vKipcclxuICogQ2hlY2tzIHRoYXQgdGhlIHNldHBvaW50cyBvZiBhIGNvbW1hbmQgbWFrZSBzZW5zZSBmb3IgdGhlIG1ldGVyLlxyXG4gKiBUaGUgcmVzdWx0IGlzIGFkdmlzb3J5IDogdGhlIGNvbW1hbmQgaXMgc3RpbGwgZXhlY3V0ZWQsIGFzIGl0IGFsd2F5cyB3YXMuXHJcbiAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IG1vZGUgZ2VuZXJhdGlvbiBvciBzZXR0aW5nIGNvbW1hbmRcclxuICogQHBhcmFtIHtudW1iZXJ9IHNldHBvaW50IGZpcnN0IHNldHBvaW50XHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBzZXRwb2ludDIgc2Vjb25kIHNldHBvaW50IChmcmVxdWVuY3kgaW4gSHogZm9yIHB1bHNlcylcclxuICogQHJldHVybnMge3N0cmluZ3xudWxsfSBkZXNjcmlwdGlvbiBvZiB0aGUgcHJvYmxlbSwgb3IgbnVsbCBpZiB0aGUgc2V0cG9pbnRzIGFyZSB2YWxpZFxyXG4gKi9cclxuZnVuY3Rpb24gdmFsaWRhdGVTZXRwb2ludHMobW9kZSwgc2V0cG9pbnQsIHNldHBvaW50Mikge1xyXG5cdGNvbnN0IGlzUG9zaXRpdmUgPSAodikgPT4gdHlwZW9mIHYgPT09IFwibnVtYmVyXCIgJiYgTnVtYmVyLmlzRmluaXRlKHYpICYmIHYgPiAwO1xyXG5cdGNvbnN0IGlzSW5SYW5nZSA9ICh2LCBtaW4sIG1heCkgPT4gdHlwZW9mIHYgPT09IFwibnVtYmVyXCIgJiYgTnVtYmVyLmlzRmluaXRlKHYpICYmIHYgPj0gbWluICYmIHYgPD0gbWF4O1xyXG5cclxuXHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9GcmVxdWVuY3k6XHJcblx0XHRpZiAoIWlzUG9zaXRpdmUoc2V0cG9pbnQpIHx8IHNldHBvaW50ID4gTUFYX0dFTl9GUkVRVUVOQ1lfSFopXHJcblx0XHRcdHJldHVybiBcIkZyZXF1ZW5jeSBtdXN0IGJlIGFib3ZlIDAgYW5kIGF0IG1vc3QgXCIgKyBNQVhfR0VOX0ZSRVFVRU5DWV9IWiArIFwiIEh6XCI7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QdWxzZVRyYWluOlxyXG5cdFx0aWYgKCFpc0luUmFuZ2Uoc2V0cG9pbnQsIDAsIDB4N0ZGRkZGRkYpKVxyXG5cdFx0XHRyZXR1cm4gXCJQdWxzZXMgY291bnQgbXVzdCBiZSBhIHBvc2l0aXZlIG51bWJlclwiO1xyXG5cdFx0aWYgKCFpc1Bvc2l0aXZlKHNldHBvaW50MikgfHwgc2V0cG9pbnQyID4gTUFYX0dFTl9GUkVRVUVOQ1lfSFopXHJcblx0XHRcdHJldHVybiBcIlB1bHNlcyBmcmVxdWVuY3kgbXVzdCBiZSBhYm92ZSAwIGFuZCBhdCBtb3N0IFwiICsgTUFYX0dFTl9GUkVRVUVOQ1lfSFogKyBcIiBIelwiO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVWxvdzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9VaGlnaDpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9VVGhyZXNob2xkX0Y6XHJcblx0XHRpZiAoIWlzSW5SYW5nZShzZXRwb2ludCwgMCwgY29uc3RhbnRzLk1BWF9VX0dFTikpXHJcblx0XHRcdHJldHVybiBcIlZvbHRhZ2UgbXVzdCBiZSBiZXR3ZWVuIDAgYW5kIFwiICsgY29uc3RhbnRzLk1BWF9VX0dFTiArIFwiIFZcIjtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1NodXRkb3duRGVsYXk6XHJcblx0XHRpZiAoc2V0cG9pbnQgIT09IDAgJiYgIWlzSW5SYW5nZShzZXRwb2ludCwgTUlOX1BPV0VSX09GRl9ERUxBWV9TLCBNQVhfUE9XRVJfT0ZGX0RFTEFZX1MpKVxyXG5cdFx0XHRyZXR1cm4gXCJEZWxheSBtdXN0IGJlIDAgKG5vIGF1dG8gcG93ZXIgb2ZmKSBvciBiZXR3ZWVuIFwiICsgTUlOX1BPV0VSX09GRl9ERUxBWV9TICsgXCIgYW5kIFwiICsgTUFYX1BPV0VSX09GRl9ERUxBWV9TICsgXCIgc1wiO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfQ29udGludWl0eVRocmVzaG9sZDpcclxuXHRcdGlmICghaXNQb3NpdGl2ZShzZXRwb2ludCkpXHJcblx0XHRcdHJldHVybiBcIkNvbnRpbnVpdHkgdGhyZXNob2xkIG11c3QgYmUgYWJvdmUgMCBPaG1cIjtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX0VSUk9SX0JFRVA6XHJcblx0XHRpZiAoc2V0cG9pbnQgIT09IDAgJiYgc2V0cG9pbnQgIT09IDEpXHJcblx0XHRcdHJldHVybiBcIkVycm9yIGJlZXAgbXVzdCBiZSAwIChtdXRlZCkgb3IgMSAoYWN0aXZlKVwiO1xyXG5cdFx0YnJlYWs7XHJcblx0ZGVmYXVsdDpcclxuXHRcdGJyZWFrO1xyXG5cdH1cclxuXHRyZXR1cm4gbnVsbDtcclxufVxyXG5cclxuLyoqXHJcbiAqIFNwbGl0cyB0aGUgcGVyaW9kIG9mIGEgZnJlcXVlbmN5IGludG8gdGhlIGR1cmF0aW9ucyBvZiB0aGUgdHdvIGxldmVscy5cclxuICogVGhlIG1ldGVyIGNvdW50cyA1MCBcdTAwQjVzIHRpY2tzIGFuZCBhIGR1cmF0aW9uIG9mIDAgdGljayBmcmVlemVzIGl0cyBvdXRwdXQgZm9yIGhvdXJzLFxyXG4gKiBzbyBlYWNoIGxldmVsIGxhc3RzIG9uZSB0aWNrIGF0IGxlYXN0IHdoZW4gdGhlIGZyZXF1ZW5jeSBpcyBhIHVzYWJsZSBudW1iZXIuXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBmcmVxdWVuY3kgaW4gSHpcclxuICogQHJldHVybnMge251bWJlcltdfSBUSUNLMSBhbmQgVElDSzJcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VHZW5UaWNrcyhmcmVxdWVuY3kpIHtcclxuXHR2YXIgdG90YWwgPSBNYXRoLnJvdW5kKEdFTl9USUNLU19QRVJfU0VDT05EIC8gZnJlcXVlbmN5KTtcclxuXHRpZiAodHlwZW9mIGZyZXF1ZW5jeSA9PT0gXCJudW1iZXJcIiAmJiBOdW1iZXIuaXNGaW5pdGUoZnJlcXVlbmN5KSAmJiBmcmVxdWVuY3kgPiAwKSB7XHJcblx0XHR0b3RhbCA9IE1hdGgubWF4KHRvdGFsLCAyKTtcclxuXHR9XHJcblx0Y29uc3QgdGljazEgPSBNYXRoLmZsb29yKHRvdGFsIC8gMik7XHJcblx0cmV0dXJuIFt0aWNrMSwgdG90YWwgLSB0aWNrMV07XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBSZXR1cm5zIGEgYnVmZmVyIHdpdGggdGhlIG1vZGJ1cy1ydHUgcmVxdWVzdCB0byBiZSBzZW50IHRvIFNlbmVjYVxyXG4gKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBtb2RlIGdlbmVyYXRpb24gbW9kZVxyXG4gKiBAcGFyYW0ge251bWJlcn0gc2V0cG9pbnQgdGhlIHZhbHVlIHRvIHNldCAobVYvVi9BL0h6L1x1MDBCMEMpIGV4Y2VwdCBmb3IgcHVsc2VzIG51bV9wdWxzZXNcclxuICogQHBhcmFtIHtudW1iZXJ9IHNldHBvaW50MiBmcmVxdWVuY3kgaW4gSHpcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VTZXRwb2ludFJlcXVlc3QobW9kZSwgc2V0cG9pbnQsIHNldHBvaW50Mikge1xyXG5cdHZhciB0aWNrcywgcmVnaXN0ZXJzO1xyXG5cdHZhciBkdCA9IG5ldyBBcnJheUJ1ZmZlcig0KTtcclxuXHR2YXIgZHYgPSBuZXcgRGF0YVZpZXcoZHQpO1xyXG5cclxuXHRtb2RidXMuc2V0RmxvYXQzMkxFQlMoZHYsIDAsIHNldHBvaW50KTtcclxuXHRjb25zdCBzcCA9IFtkdi5nZXRVaW50MTYoMCwgZmFsc2UpLCBkdi5nZXRVaW50MTYoMiwgZmFsc2UpXTtcclxuXHJcblx0dmFyIGR0SW50ID0gbmV3IEFycmF5QnVmZmVyKDQpO1xyXG5cdHZhciBkdkludCA9IG5ldyBEYXRhVmlldyhkdEludCk7XHJcblx0bW9kYnVzLnNldFVpbnQzMkxFQlMoZHZJbnQsIDAsIHNldHBvaW50KTtcclxuXHRjb25zdCBzcEludCA9IFtkdkludC5nZXRVaW50MTYoMCwgZmFsc2UpLCBkdkludC5nZXRVaW50MTYoMiwgZmFsc2UpXTtcclxuXHJcblx0c3dpdGNoIChtb2RlKSB7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tVjpcclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLlZvbHRhZ2VTZXRwb2ludCwgc3ApXTsgLy8gViAvIG1WIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfYWN0aXZlOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21BX3Bhc3NpdmU6XHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5DdXJyZW50U2V0cG9pbnQsIHNwKV07IC8vIEkgc2V0cG9pbnRcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTUwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1NTBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3UxMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fTmkxMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fTmkxMjBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUFQxMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUFQ1MDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUFQxMDAwXzJXOlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuUlREVGVtcGVyYXR1cmVTZXRwb2ludCwgc3ApXTsgLy8gXHUwMEIwQyBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19COlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19FOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19KOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19LOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19MOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19OOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19SOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19TOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19UOlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuVGhlcm1vVGVtcGVyYXR1cmVTZXRwb2ludCwgc3ApXTsgLy8gXHUwMEIwQyBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0xvYWRDZWxsOlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuTG9hZENlbGxTZXRwb2ludCwgc3ApXTsgLy8gbVYvViBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0ZyZXF1ZW5jeTpcclxuXHRcdGR0ID0gbmV3IEFycmF5QnVmZmVyKDgpOyAvLyAyIFVpbnQzMlxyXG5cdFx0ZHYgPSBuZXcgRGF0YVZpZXcoZHQpO1xyXG5cclxuXHRcdHRpY2tzID0gbWFrZUdlblRpY2tzKHNldHBvaW50KTtcclxuXHRcdGR2LnNldFVpbnQzMigwLCB0aWNrc1swXSwgZmFsc2UpOyAvLyBUSUNLMVxyXG5cdFx0ZHYuc2V0VWludDMyKDQsIHRpY2tzWzFdLCBmYWxzZSk7IC8vIFRJQ0syXHJcblxyXG5cdFx0Ly8gQnl0ZS1zd2FwcGVkIGxpdHRsZSBlbmRpYW5cclxuXHRcdHJlZ2lzdGVycyA9IFtkdi5nZXRVaW50MTYoMiwgZmFsc2UpLCBkdi5nZXRVaW50MTYoMCwgZmFsc2UpLFxyXG5cdFx0XHRkdi5nZXRVaW50MTYoNiwgZmFsc2UpLCBkdi5nZXRVaW50MTYoNCwgZmFsc2UpXTtcclxuXHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5GcmVxdWVuY3lUSUNLMSwgcmVnaXN0ZXJzKV07XHJcblxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1B1bHNlVHJhaW46XHJcblx0XHRkdCA9IG5ldyBBcnJheUJ1ZmZlcigxMik7IC8vIDMgVWludDMyIFxyXG5cdFx0ZHYgPSBuZXcgRGF0YVZpZXcoZHQpO1xyXG5cclxuXHRcdHRpY2tzID0gbWFrZUdlblRpY2tzKHNldHBvaW50Mik7XHJcblxyXG5cdFx0Ly8gVGhlIG1ldGVyIGNvdW50cyB0aGUgbGV2ZWwgY2hhbmdlcyA6IHR3byBmb3IgZWFjaCBwdWxzZVxyXG5cdFx0ZHYuc2V0VWludDMyKDAsIDIgKiBzZXRwb2ludCwgZmFsc2UpOyAvLyBOVU1fUFVMU0VTXHJcblx0XHRkdi5zZXRVaW50MzIoNCwgdGlja3NbMF0sIGZhbHNlKTsgLy8gVElDSzFcclxuXHRcdGR2LnNldFVpbnQzMig4LCB0aWNrc1sxXSwgZmFsc2UpOyAvLyBUSUNLMlxyXG5cclxuXHRcdHJlZ2lzdGVycyA9IFtkdi5nZXRVaW50MTYoMiwgZmFsc2UpLCBkdi5nZXRVaW50MTYoMCwgZmFsc2UpXTtcclxuXHRcdHZhciBwMSA9IG1vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5QdWxzZXNDb3VudCwgcmVnaXN0ZXJzKTsgLy8gbXVzdCBzcGxpdCBpbiB0d28gdG8gc3RheSA8PSAyMCBieXRlcyBmb3IgdGhlIGZ1bGwgcnR1IHBhY2tldFxyXG4gICAgICAgICAgICBcclxuXHRcdHJlZ2lzdGVycyA9IFsgZHYuZ2V0VWludDE2KDYsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDQsIGZhbHNlKSxcclxuXHRcdFx0ZHYuZ2V0VWludDE2KDEwLCBmYWxzZSksIGR2LmdldFVpbnQxNig4LCBmYWxzZSldO1xyXG5cdFx0dmFyIHAyID0gbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkZyZXF1ZW5jeVRJQ0sxLCByZWdpc3RlcnMpO1xyXG5cdFx0cmV0dXJuIFtwMSwgcDJdO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1VUaHJlc2hvbGRfRjpcclxuXHRcdC8vIFUgbWluIGZvciBmcmVxIG1lYXN1cmVtZW50LiBUaGUgY29tbWFuZCBtYWtlcyB0aGUgbWV0ZXIgbG9hZCB0aGUgbGV2ZWwsIGEgd3JpdGUgdG8gVGhyZXNob2xkVV9GcmVxIGRvZXMgbm90LlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuQVVYMywgc3ApLFxyXG5cdFx0XHRtb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuQ01ELCBbQ01EX1NFVF9UUklHR0VSX0xFVkVMXSldO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1NlbnNpdGl2aXR5X3VTOlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuU2Vuc2liaWxpdHlfdVNfT0ZGLFxyXG5cdFx0XHRbc3BJbnRbMF0sIHNwSW50WzFdLCBzcEludFswXSwgc3BJbnRbMV1dKV07IC8vIHVWIGZvciBwdWxzZSB0cmFpbiBtZWFzdXJlbWVudCB0byBPTiAvIE9GRlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX0NvbGRKdW5jdGlvbjpcclxuXHRcdC8vIFZvbHRhZ2Ugb2YgdGhlIHRoZXJtb2NvdXBsZSBhdCB0aGUgY29sZCBqdW5jdGlvbiB0ZW1wZXJhdHVyZSwgaW4gbVYuXHJcblx0XHQvLyBUaGUgbWV0ZXIgb25seSB1c2VzIGl0IHdoZW4gdGhlIG1hbnVhbCBjb2xkIGp1bmN0aW9uIGZsYWdzIGFyZSBzZXQuXHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5Db2xkSnVuY3Rpb24sIHNwKSxcclxuXHRcdFx0bW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkdlbkNvbGRKdW5jdGlvbiwgc3ApLFxyXG5cdFx0XHRtb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuQ01ELFxyXG5cdFx0XHRcdFtDTURfU0VUX0ZMQUdTLCBGTEFHU19TRVQsIEZMQUdfTUFOVUFMX0NPTERfSlVOQ1RJT05fTUVBUyB8IEZMQUdfTUFOVUFMX0NPTERfSlVOQ1RJT05fR0VOXSldO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1Vsb3c6XHJcblx0XHRtb2RidXMuc2V0RmxvYXQzMkxFQlMoZHYsIDAsIHNldHBvaW50IC8gY29uc3RhbnRzLk1BWF9VX0dFTik7IC8vIE11c3QgY29udmVydCBWIGludG8gYSAlIDAuLk1BWF9VX0dFTlxyXG5cdFx0dmFyIHNwMiA9IFtkdi5nZXRVaW50MTYoMCwgZmFsc2UpLCBkdi5nZXRVaW50MTYoMiwgZmFsc2UpXTtcclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkdlblVsb3dQZXJjLCBzcDIpXTsgLy8gVSBsb3cgZm9yIGZyZXEgLyBwdWxzZSBnZW5cclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9VaGlnaDpcclxuXHRcdG1vZGJ1cy5zZXRGbG9hdDMyTEVCUyhkdiwgMCwgc2V0cG9pbnQgLyBjb25zdGFudHMuTUFYX1VfR0VOKTsgLy8gTXVzdCBjb252ZXJ0IFYgaW50byBhICUgMC4uTUFYX1VfR0VOXHJcblx0XHR2YXIgc3AzID0gW2R2LmdldFVpbnQxNigwLCBmYWxzZSksIGR2LmdldFVpbnQxNigyLCBmYWxzZSldO1xyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuR2VuVWhpZ2hQZXJjLCBzcDMpXTsgLy8gVSBoaWdoIGZvciBmcmVxIC8gcHVsc2UgZ2VuICAgICAgICAgICAgXHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfU2h1dGRvd25EZWxheTpcclxuXHRcdC8vIERlbGF5IGluIHNlYy4gVGhlIGNvbW1hbmQgYWxzbyByZXN0YXJ0cyB0aGUgY291bnRkb3duIDogd3JpdGluZyBQb3dlck9mZkRlbGF5IGFsb25lXHJcblx0XHQvLyBjYW4gc3dpdGNoIHRoZSBtZXRlciBvZmYsIHdoZW4gdGhlIHByZXZpb3VzIGNvdW50ZG93biBoYXMgYWxyZWFkeSBleHBpcmVkLlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuQ01ELCBbQ01EX1NFVF9QT1dFUl9PRkZfREVMQVksIE1hdGgucm91bmQoc2V0cG9pbnQpXSldO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX0NvbnRpbnVpdHlUaHJlc2hvbGQ6XHJcblx0XHRyZXR1cm4gW107IC8vIEtlcHQgYnkgdGhlIGxpYnJhcnksIHNlZSBTZW5lY2FNU0Mud3JpdGVTZXRwb2ludHNcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9FUlJPUl9CRUVQOlxyXG5cdFx0Ly8gVGhlIGZsYWcgb2YgdGhlIG1ldGVyIGlzIGEgbXV0ZSA6IG9ubHkgMCBzZXRzIGl0LCBhbnkgb3RoZXIgdmFsdWUgZ2l2ZXMgdGhlIGJlZXAgYmFjay5cclxuXHRcdC8vIFRoZSBtZXRlciBrZWVwcyB0aGUgZmxhZyBpbiBpdHMgZmxhc2ggbWVtb3J5LCBhbmQgb25seSB3cml0ZXMgaXQgd2hlbiBpdCBjaGFuZ2VzLlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuQ01ELFxyXG5cdFx0XHRbQ01EX1NFVF9GTEFHUywgc2V0cG9pbnQgPT09IDAgPyBGTEFHU19TRVQgOiBGTEFHU19DTEVBUiwgRkxBR19FUlJPUl9CRUVQX01VVEVdKV07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5PRkY6XHJcblx0XHRyZXR1cm4gW107IC8vIE5vIHNldHBvaW50XHJcblx0ZGVmYXVsdDpcclxuXHRcdHRocm93IG5ldyBFcnJvcihcIk5vdCBoYW5kbGVkXCIpO1xyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFJlYWRzIHRoZSBzZXRwb2ludFxyXG4gKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBtb2RlXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gbW9kYnVzIFJUVSByZXF1ZXN0XHJcbiAqL1xyXG5mdW5jdGlvbiBtYWtlU2V0cG9pbnRSZWFkKG1vZGUpIHtcclxuXHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9WOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21WOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMiwgTVNDUmVnaXN0ZXJzLlZvbHRhZ2VTZXRwb2ludCk7IC8vIG1WIG9yIFYgc2V0cG9pbnRcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9hY3RpdmU6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfcGFzc2l2ZTpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5DdXJyZW50U2V0cG9pbnQpOyAvLyBBIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTUwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1MTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTIwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUNTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwMF8yVzpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5SVERUZW1wZXJhdHVyZVNldHBvaW50KTsgLy8gXHUwMEIwQyBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19COlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19FOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19KOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19LOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19MOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19OOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19SOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19TOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19UOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMiwgTVNDUmVnaXN0ZXJzLlRoZXJtb1RlbXBlcmF0dXJlU2V0cG9pbnQpOyAvLyBcdTAwQjBDIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fRnJlcXVlbmN5OlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1B1bHNlVHJhaW46XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCA0LCBNU0NSZWdpc3RlcnMuRnJlcXVlbmN5VElDSzEpOyAvLyBGcmVxdWVuY3kgc2V0cG9pbnQgKFRJQ0tTKVxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0xvYWRDZWxsOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMiwgTVNDUmVnaXN0ZXJzLkxvYWRDZWxsU2V0cG9pbnQpOyAvLyBtVi9WIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OT05FX1VOS05PV046XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5PRkY6XHJcblx0XHRyZXR1cm4gbnVsbDtcclxuXHR9XHJcblx0dGhyb3cgbmV3IEVycm9yKFwiTm90IGhhbmRsZWRcIik7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZXMgdGhlIGFuc3dlciBhYm91dCBTZXRwb2ludFJlYWRcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gcmVnaXN0ZXJzIEZDMyBwYXJzZWQgYW5zd2VyXHJcbiAqIEByZXR1cm5zIHtudW1iZXJ9IHRoZSBsYXN0IHNldHBvaW50XHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZVNldHBvaW50UmVhZChidWZmZXIsIG1vZGUpIHtcclxuXHQvLyBSb3VuZCB0byB0d28gZGlnaXRzXHJcblx0dmFyIHJlZ2lzdGVycyA9IG1vZGJ1cy5wYXJzZUZDMyhidWZmZXIpO1xyXG5cdHZhciByb3VuZGVkID0gTWF0aC5yb3VuZChtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVnaXN0ZXJzLCAwKSAqIDEwMCkgLyAxMDA7XHJcblxyXG5cdHN3aXRjaCAobW9kZSkge1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21BX2FjdGl2ZTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9wYXNzaXZlOlxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIkN1cnJlbnRcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiByb3VuZGVkLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJtQVwiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVjpcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJWb2x0YWdlXCIsXHJcblx0XHRcdFwiVmFsdWVcIjogcm91bmRlZCxcclxuXHRcdFx0XCJVbml0XCI6IFwiVlwiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbVY6XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiVm9sdGFnZVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IHJvdW5kZWQsXHJcblx0XHRcdFwiVW5pdFwiOiBcIm1WXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9Mb2FkQ2VsbDpcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJJbWJhbGFuY2VcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiByb3VuZGVkLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJtVi9WXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9GcmVxdWVuY3k6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUHVsc2VUcmFpbjpcclxuXHRcdHZhciB0aWNrMSA9IG1vZGJ1cy5nZXRVaW50MzJMRUJTKHJlZ2lzdGVycywgMCk7XHJcblx0XHR2YXIgdGljazIgPSBtb2RidXMuZ2V0VWludDMyTEVCUyhyZWdpc3RlcnMsIDQpO1xyXG5cdFx0dmFyIGZPTiA9IDAuMDtcclxuXHRcdHZhciBmT0ZGID0gMC4wO1xyXG5cdFx0aWYgKHRpY2sxICE9IDApXHJcblx0XHRcdGZPTiA9IE1hdGgucm91bmQoMSAvICh0aWNrMSAqIDIgLyAyMDAwMC4wKSAqIDEwLjApIC8gMTA7IC8vIE5lZWQgb25lIGRlY2ltYWwgcGxhY2UgZm9yIEhaXHJcblx0XHRpZiAodGljazIgIT0gMClcclxuXHRcdFx0Zk9GRiA9IE1hdGgucm91bmQoMSAvICh0aWNrMiAqIDIgLyAyMDAwMC4wKSAqIDEwLjApIC8gMTA7IC8vIE5lZWQgb25lIGRlY2ltYWwgcGxhY2UgZm9yIEhaXHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiRnJlcXVlbmN5IE9OXCIsXHJcblx0XHRcdFwiVmFsdWVcIjogZk9OLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJIelwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeURlc2NyaXB0aW9uXCI6IFwiRnJlcXVlbmN5IE9GRlwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeVZhbHVlXCI6IGZPRkYsXHJcblx0XHRcdFwiU2Vjb25kYXJ5VW5pdFwiOiBcIkh6XCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTUwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1MTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTIwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUNTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fQjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fRTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTDpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fVDpcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJUZW1wZXJhdHVyZVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IHJvdW5kZWQsXHJcblx0XHRcdFwiVW5pdFwiOiBcIlx1MDBCMENcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGRlZmF1bHQ6XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiVW5rbm93blwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IHJvdW5kZWQsXHJcblx0XHRcdFwiVW5pdFwiOiBcIj9cIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdH1cclxuXHJcbn1cclxuXHJcbm1vZHVsZS5leHBvcnRzID0ge1xyXG5cdE1TQ1JlZ2lzdGVycywgbWFrZVNlcmlhbE51bWJlciwgbWFrZUN1cnJlbnRNb2RlLCBtYWtlQmF0dGVyeUxldmVsLCBwYXJzZUJhdHRlcnksIHBhcnNlU2VyaWFsTnVtYmVyLFxyXG5cdG1ha2VNYWluRmxhZ3NSZXF1ZXN0LCBwYXJzZUVycm9yQmVlcCwgbWFrZUZpcm13YXJlVmVyc2lvbiwgcGFyc2VGaXJtd2FyZVZlcnNpb24sXHJcblx0cGFyc2VDdXJyZW50TW9kZSwgbWFrZU1vZGVSZXF1ZXN0LCBtYWtlTWVhc3VyZVJlcXVlc3QsIHBhcnNlTWVhc3VyZSwgbWFrZVF1YWxpdHlCaXRSZXF1ZXN0LCBpc1F1YWxpdHlWYWxpZCxcclxuXHRtYWtlR2VuU3RhdHVzUmVhZCwgcGFyc2VHZW5TdGF0dXMsIHZhbGlkYXRlU2V0cG9pbnRzLCBtYWtlU2V0cG9pbnRSZXF1ZXN0LCBtYWtlU2V0cG9pbnRSZWFkLCBwYXJzZVNldHBvaW50UmVhZCxcclxuXHRNQVhfR0VOX0ZSRVFVRU5DWV9IWiwgTUlOX1BPV0VSX09GRl9ERUxBWV9TLCBNQVhfUE9XRVJfT0ZGX0RFTEFZX1NcclxufTsiLCAiXCJ1c2Ugc3RyaWN0XCI7XHJcblxyXG4vKipcclxuICogIFRoaXMgbW9kdWxlIGNvbnRhaW5zIHRoZSBTZW5lY2FNU0Mgb2JqZWN0LCB3aGljaCBwcm92aWRlcyB0aGUgbWFpbiBvcGVyYXRpb25zIGZvciBibHVldG9vdGggbW9kdWxlLlxyXG4gKiAgSXQgdXNlcyB0aGUgbW9kYnVzIGhlbHBlciBmdW5jdGlvbnMgZnJvbSBzZW5lY2FNb2RidXMgLyBtb2RidXNSdHUgdG8gaW50ZXJhY3Qgd2l0aCB0aGUgbWV0ZXIgd2l0aCBTZW5kQW5kUmVzcG9uc2UgZnVuY3Rpb25cclxuICovXHJcbnZhciBsb2cgPSByZXF1aXJlKFwibG9nbGV2ZWxcIik7XHJcbnZhciB1dGlscyA9IHJlcXVpcmUoXCIuLi91dGlsc1wiKTtcclxudmFyIHNlbmVjYU1CID0gcmVxdWlyZShcIi4uL3NlbmVjYU1vZGJ1c1wiKTtcclxudmFyIG1vZGJ1cyA9IHJlcXVpcmUoXCIuLi9tb2RidXNSdHVcIik7XHJcbnZhciBjb25zdGFudHMgPSByZXF1aXJlKFwiLi4vY29uc3RhbnRzXCIpO1xyXG5jb25zdCB7IGJ0U3RhdGUgfSA9IHJlcXVpcmUoXCIuL0FQSVN0YXRlXCIpO1xyXG5cclxudmFyIENvbW1hbmRUeXBlID0gY29uc3RhbnRzLkNvbW1hbmRUeXBlO1xyXG52YXIgUmVzdWx0Q29kZSA9IGNvbnN0YW50cy5SZXN1bHRDb2RlO1xyXG5cclxuY29uc3QgUkVTRVRfUE9XRVJfT0ZGID0gNjtcclxuY29uc3QgQ0xFQVJfQVZHX01JTl9NQVggPSA1O1xyXG5jb25zdCBQVUxTRV9DTUQgPSA5O1xyXG5cclxuY2xhc3MgU2VuZWNhTVNDIHtcclxuXHRjb25zdHJ1Y3RvcihmblNlbmRBbmRSZXNwb25zZSkge1xyXG5cdFx0dGhpcy5TZW5kQW5kUmVzcG9uc2UgPSBmblNlbmRBbmRSZXNwb25zZTtcclxuXHR9XHJcblx0LyoqXHJcbiAgICAgKiBHZXRzIHRoZSBtZXRlciBzZXJpYWwgbnVtYmVyICgxMjM0NV8xMjM0KVxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7c3RyaW5nfVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0U2VyaWFsTnVtYmVyKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBzZXJpYWwgbnVtYmVyXCIpO1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZVNlcmlhbE51bWJlcigpKTtcclxuXHRcdHJldHVybiBzZW5lY2FNQi5wYXJzZVNlcmlhbE51bWJlcihyZXNwb25zZSk7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIEdldHMgdGhlIGZpcm13YXJlIHZlcnNpb24gb2YgdGhlIG1ldGVyICgxLjAuMC40NClcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge3N0cmluZ31cclxuICAgICAqL1xyXG5cdGFzeW5jIGdldEZpcm13YXJlVmVyc2lvbigpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlYWRpbmcgZmlybXdhcmUgdmVyc2lvblwiKTtcclxuXHRcdHZhciByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHNlbmVjYU1CLm1ha2VGaXJtd2FyZVZlcnNpb24oKSk7XHJcblx0XHRyZXR1cm4gc2VuZWNhTUIucGFyc2VGaXJtd2FyZVZlcnNpb24ocmVzcG9uc2UpO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBHZXRzIHRoZSBjdXJyZW50IG1vZGUgc2V0IG9uIHRoZSBNU0MgZGV2aWNlXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtDb21tYW5kVHlwZX0gYWN0aXZlIG1vZGVcclxuICAgICAqL1xyXG5cdGFzeW5jIGdldEN1cnJlbnRNb2RlKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBjdXJyZW50IG1vZGVcIik7XHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzZW5lY2FNQi5tYWtlQ3VycmVudE1vZGUoKSk7XHJcblx0XHRyZXR1cm4gc2VuZWNhTUIucGFyc2VDdXJyZW50TW9kZShyZXNwb25zZSwgQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOKTtcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogR2V0cyB0aGUgYmF0dGVyeSB2b2x0YWdlIGZyb20gdGhlIG1ldGVyIGZvciBiYXR0ZXJ5IGxldmVsIGluZGljYXRpb25cclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge251bWJlcn0gdm9sdGFnZSAoVilcclxuICAgICAqL1xyXG5cdGFzeW5jIGdldEJhdHRlcnlWb2x0YWdlKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBiYXR0ZXJ5IHZvbHRhZ2VcIik7XHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzZW5lY2FNQi5tYWtlQmF0dGVyeUxldmVsKCkpO1xyXG5cdFx0cmV0dXJuIE1hdGgucm91bmQoc2VuZWNhTUIucGFyc2VCYXR0ZXJ5KHJlc3BvbnNlKSAqIDEwMCkgLyAxMDA7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIFRlbGxzIGlmIHRoZSBtZXRlciBiZWVwcyB3aGlsZSBhIG1lYXN1cmVtZW50IGVycm9yIGlzIGFjdGl2ZSAoc2VlIFNFVF9FUlJPUl9CRUVQKVxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7Ym9vbGVhbn0gdHJ1ZSBpZiB0aGUgYmVlcCBpcyBhY3RpdmVcclxuICAgICAqL1xyXG5cdGFzeW5jIGdldEVycm9yQmVlcCgpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlYWRpbmcgbWFpbiBmbGFnc1wiKTtcclxuXHRcdHZhciByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHNlbmVjYU1CLm1ha2VNYWluRmxhZ3NSZXF1ZXN0KCkpO1xyXG5cdFx0cmV0dXJuIHNlbmVjYU1CLnBhcnNlRXJyb3JCZWVwKHJlc3BvbnNlKTtcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogQ2hlY2sgbWVhc3VyZW1lbnQgZXJyb3IgZmxhZ3MgZnJvbSBtZXRlclxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7Ym9vbGVhbn1cclxuICAgICAqL1xyXG5cdGFzeW5jIGdldFF1YWxpdHlWYWxpZCgpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlYWRpbmcgbWVhc3VyZSBxdWFsaXR5IGJpdFwiKTtcclxuXHRcdHZhciByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHNlbmVjYU1CLm1ha2VRdWFsaXR5Qml0UmVxdWVzdCgpKTtcclxuXHRcdHJldHVybiBzZW5lY2FNQi5pc1F1YWxpdHlWYWxpZChyZXNwb25zZSk7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIENoZWNrIGdlbmVyYXRpb24gZXJyb3IgZmxhZ3MgZnJvbSBtZXRlclxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7Ym9vbGVhbn1cclxuICAgICAqL1xyXG5cdGFzeW5jIGdldEdlblF1YWxpdHlWYWxpZChjdXJyZW50X21vZGUpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlYWRpbmcgZ2VuZXJhdGlvbiBxdWFsaXR5IGJpdFwiKTtcclxuXHRcdHZhciByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHNlbmVjYU1CLm1ha2VHZW5TdGF0dXNSZWFkKCkpO1xyXG5cdFx0cmV0dXJuIHNlbmVjYU1CLnBhcnNlR2VuU3RhdHVzKHJlc3BvbnNlLCBjdXJyZW50X21vZGUpO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBSZWFkcyB0aGUgbWVhc3VyZW1lbnRzIGZyb20gdGhlIG1ldGVyLCBpbmNsdWRpbmcgZXJyb3IgZmxhZ3NcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogTWF5IHRocm93IGlmIHRoZSBhbnN3ZXIgaXMgbG9zdCA6IHRoZSBjYWxsZXIgbmV2ZXIgZ2V0cyBhIG51bGwgbWVhc3VyZW1lbnRcclxuICAgICAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IG1vZGUgY3VycmVudCBtZXRlciBtb2RlIFxyXG4gICAgICogQHJldHVybnMge29iamVjdH0gbWVhc3VyZW1lbnQgKGRlc2NyaXB0aW9uLCB2YWx1ZSwgdW5pdCwgZXJyb3IgZmxhZylcclxuICAgICAqL1xyXG5cdGFzeW5jIGdldE1lYXN1cmVzKG1vZGUpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlYWRpbmcgbWVhc3VyZXNcIik7XHJcblx0XHR2YXIgdmFsaWQgPSBhd2FpdCB0aGlzLmdldFF1YWxpdHlWYWxpZCgpO1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZU1lYXN1cmVSZXF1ZXN0KG1vZGUpKTtcclxuXHRcdGlmIChyZXNwb25zZSA9PSBudWxsKSB7XHJcblx0XHRcdHRocm93IG5ldyBFcnJvcihcIk5vIGFuc3dlciB0byB0aGUgbWVhc3VyZSByZXF1ZXN0XCIpO1xyXG5cdFx0fVxyXG5cdFx0dmFyIG1lYXMgPSBzZW5lY2FNQi5wYXJzZU1lYXN1cmUocmVzcG9uc2UsIG1vZGUpO1xyXG5cdFx0aWYgKG1vZGUgPT0gQ29tbWFuZFR5cGUuQ29udGludWl0eSkge1xyXG5cdFx0XHQvLyBUaGUgbWV0ZXIncyBlcnJvciBmbGFnIGlzIGEgdGVtcGVyYXR1cmUgcmFuZ2UgY2hlY2sgb2YgdGhlIFJURCB1c2VkIHRvIHJlYWQgdGhlIHJlc2lzdGFuY2UuXHJcblx0XHRcdC8vIEl0IGlzIHJhaXNlZCBieSBhIHNob3J0IGNpcmN1aXQsIHdoaWNoIGlzIGEgZ29vZCBjb250aW51aXR5IDogb25seSB0aGUgcmVzaXN0YW5jZSB2YWx1ZSBjb3VudHMuXHJcblx0XHRcdG1lYXNbXCJlcnJvclwiXSA9ICFOdW1iZXIuaXNGaW5pdGUobWVhc1tcIlNlY29uZGFyeVZhbHVlXCJdKTtcclxuXHRcdH0gZWxzZSB7XHJcblx0XHRcdG1lYXNbXCJlcnJvclwiXSA9ICF2YWxpZDtcclxuXHRcdH1cclxuXHRcdHJldHVybiBtZWFzO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBSZWFkcyB0aGUgYWN0aXZlIHNldHBvaW50cyBmcm9tIHRoZSBtZXRlciwgaW5jbHVkaW5nIGVycm9yIGZsYWdzXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIE1heSB0aHJvdyBpZiB0aGUgYW5zd2VyIGlzIGxvc3QgOiB0aGUgY2FsbGVyIG5ldmVyIGdldHMgYSBudWxsIHNldHBvaW50XHJcbiAgICAgKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBtb2RlIGN1cnJlbnQgbWV0ZXIgbW9kZSBcclxuICAgICAqIEByZXR1cm5zIHtvYmplY3R9IHNldHBvaW50IChkZXNjcmlwdGlvbiwgdmFsdWUsIHVuaXQsIGVycm9yIGZsYWcpXHJcbiAgICAgKi9cclxuXHRhc3luYyBnZXRTZXRwb2ludHMobW9kZSkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBzZXRwb2ludHNcIik7XHJcblx0XHR2YXIgdmFsaWQgPSBhd2FpdCB0aGlzLmdldEdlblF1YWxpdHlWYWxpZChtb2RlKTtcclxuXHRcdHZhciByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHNlbmVjYU1CLm1ha2VTZXRwb2ludFJlYWQobW9kZSkpO1xyXG5cdFx0aWYgKHJlc3BvbnNlID09IG51bGwpIHtcclxuXHRcdFx0dGhyb3cgbmV3IEVycm9yKFwiTm8gYW5zd2VyIHRvIHRoZSBzZXRwb2ludCByZXF1ZXN0XCIpO1xyXG5cdFx0fVxyXG5cdFx0dmFyIHJlc3VsdHMgPSBzZW5lY2FNQi5wYXJzZVNldHBvaW50UmVhZChyZXNwb25zZSwgbW9kZSk7XHJcblx0XHRyZXN1bHRzW1wiZXJyb3JcIl0gPSAhdmFsaWQ7XHJcblx0XHRyZXR1cm4gcmVzdWx0cztcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogUHV0cyB0aGUgbWV0ZXIgaW4gT0ZGIG1vZGVcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyBzd2l0Y2hPZmYoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRTZXR0aW5nIG1ldGVyIHRvIE9GRlwiKTtcclxuXHRcdHZhciBwYWNrZXQgPSBzZW5lY2FNQi5tYWtlTW9kZVJlcXVlc3QoQ29tbWFuZFR5cGUuT0ZGKTtcclxuXHRcdGlmIChwYWNrZXQgPT0gbnVsbClcclxuXHRcdFx0cmV0dXJuIFJlc3VsdENvZGUuRkFJTEVEX05PX1JFVFJZO1xyXG5cclxuXHRcdHZhciByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHBhY2tldCk7XHJcblx0XHRpZiAoIW1vZGJ1cy5wYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCAwKSkge1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfU0hPVUxEX1JFVFJZO1xyXG5cdFx0fVxyXG5cdFx0YXdhaXQgdXRpbHMuc2xlZXAoMTAwKTtcclxuXHJcblx0XHRyZXR1cm4gUmVzdWx0Q29kZS5TVUNDRVNTO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBXcml0ZSB0aGUgc2V0cG9pbnRzIHRvIHRoZSBtZXRlclxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBjb21tYW5kX3R5cGUgdHlwZSBvZiBnZW5lcmF0aW9uIGNvbW1hbmRcclxuICAgICAqIEBwYXJhbSB7bnVtYmVyfSBzZXRwb2ludCBzZXRwb2ludCBvZiBnZW5lcmF0aW9uXHJcbiAgICAgKiBAcGFyYW0ge251bWJlcn0gc2V0cG9pbnQyIGZhY3VsdGF0aXZlLCBzZWNvbmQgc2V0cG9pbnRcclxuICAgICAqIEByZXR1cm5zIHtSZXN1bHRDb2RlfSByZXN1bHQgb2YgdGhlIG9wZXJhdGlvblxyXG4gICAgICovXHJcblx0YXN5bmMgd3JpdGVTZXRwb2ludHMoY29tbWFuZF90eXBlLCBzZXRwb2ludCwgc2V0cG9pbnQyKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRTZXR0aW5nIGNvbW1hbmQ6XCIrIGNvbW1hbmRfdHlwZSArIFwiLCBzZXRwb2ludDogXCIgKyBzZXRwb2ludCArIFwiLCBzZXRwb2ludCAyOiBcIiArIHNldHBvaW50Mik7XHJcblx0XHRpZiAoY29tbWFuZF90eXBlID09IENvbW1hbmRUeXBlLlNFVF9Db250aW51aXR5VGhyZXNob2xkKSB7XHJcblx0XHRcdC8vIE5vdCBhIG1ldGVyIHNldHRpbmcgOiB0aGUgY29udGludWl0eSBpcyBkZWNpZGVkIGJ5IHRoZSBsaWJyYXJ5LCBmcm9tIHRoZSByZXNpc3RhbmNlIHJlYWQuXHJcblx0XHRcdC8vIEEgdGhyZXNob2xkIHRoYXQgY2Fubm90IGJlIHVzZWQga2VlcHMgdGhlIHByZXZpb3VzIG9uZS5cclxuXHRcdFx0aWYgKHNlbmVjYU1CLnZhbGlkYXRlU2V0cG9pbnRzKGNvbW1hbmRfdHlwZSwgc2V0cG9pbnQpID09IG51bGwpIHtcclxuXHRcdFx0XHRidFN0YXRlLmNvbnRpbnVpdHlUaHJlc2hvbGQgPSBzZXRwb2ludDtcclxuXHRcdFx0fVxyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5TVUNDRVNTO1xyXG5cdFx0fVxyXG5cdFx0dmFyIHBhY2tldHMgPSBzZW5lY2FNQi5tYWtlU2V0cG9pbnRSZXF1ZXN0KGNvbW1hbmRfdHlwZSwgc2V0cG9pbnQsIHNldHBvaW50Mik7XHJcblxyXG5cdFx0Zm9yKGNvbnN0IHAgb2YgcGFja2V0cykge1xyXG5cdFx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShwKTtcclxuXHRcdFx0aWYgKCFtb2RidXMucGFyc2VGQzE2Y2hlY2tlZChyZXNwb25zZSwgMCkpIHtcclxuXHRcdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfU0hPVUxEX1JFVFJZO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblx0XHRyZXR1cm4gUmVzdWx0Q29kZS5TVUNDRVNTO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBDbGVhciBBdmcvTWluL01heCBzdGF0aXN0aWNzXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtSZXN1bHRDb2RlfSByZXN1bHQgb2YgdGhlIG9wZXJhdGlvblxyXG4gICAgICovXHJcblx0YXN5bmMgY2xlYXJTdGF0aXN0aWNzKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVzZXR0aW5nIHN0YXRpc3RpY3NcIik7XHJcblx0XHR2YXIgc3RhcnRHZW4gPSBtb2RidXMubWFrZUZDMTYobW9kYnVzLlNFTkVDQV9NQl9TTEFWRV9JRCwgc2VuZWNhTUIuTVNDUmVnaXN0ZXJzLkNNRCwgW0NMRUFSX0FWR19NSU5fTUFYXSk7XHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzdGFydEdlbik7XHJcblx0XHRpZiAoIW1vZGJ1cy5wYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCAxKSkge1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblx0XHR9XHJcblx0XHRyZXR1cm4gUmVzdWx0Q29kZS5TVUNDRVNTO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBCZWdpbnMgdGhlIHB1bHNlIGdlbmVyYXRpb25cclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyBzdGFydFB1bHNlR2VuKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0U3RhcnRpbmcgcHVsc2UgZ2VuZXJhdGlvblwiKTtcclxuXHRcdHZhciBzdGFydEdlbiA9IG1vZGJ1cy5tYWtlRkMxNihtb2RidXMuU0VORUNBX01CX1NMQVZFX0lELCBzZW5lY2FNQi5NU0NSZWdpc3RlcnMuR0VOX0NNRCwgW1BVTFNFX0NNRCwgMl0pOyAvLyBTdGFydCB3aXRoIGxvd1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc3RhcnRHZW4pO1xyXG5cdFx0aWYgKCFtb2RidXMucGFyc2VGQzE2Y2hlY2tlZChyZXNwb25zZSwgMikpIHtcclxuXHRcdFx0cmV0dXJuIFJlc3VsdENvZGUuRkFJTEVEX05PX1JFVFJZO1xyXG5cdFx0fVxyXG5cdFx0cmV0dXJuIFJlc3VsdENvZGUuU1VDQ0VTUztcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogQmVnaW5zIHRoZSBmcmVxdWVuY3kgZ2VuZXJhdGlvblxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7UmVzdWx0Q29kZX0gcmVzdWx0IG9mIHRoZSBvcGVyYXRpb25cclxuICAgICAqL1xyXG5cdGFzeW5jIHN0YXJ0RnJlcUdlbigpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFN0YXJ0aW5nIGZyZXEgZ2VuXCIpO1xyXG5cdFx0dmFyIHN0YXJ0R2VuID0gbW9kYnVzLm1ha2VGQzE2KG1vZGJ1cy5TRU5FQ0FfTUJfU0xBVkVfSUQsIHNlbmVjYU1CLk1TQ1JlZ2lzdGVycy5HRU5fQ01ELCBbUFVMU0VfQ01ELCAxXSk7IC8vIHN0YXJ0IGdlblxyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc3RhcnRHZW4pO1xyXG5cdFx0aWYgKCFtb2RidXMucGFyc2VGQzE2Y2hlY2tlZChyZXNwb25zZSwgMikpIHtcclxuXHRcdFx0cmV0dXJuIFJlc3VsdENvZGUuRkFJTEVEX05PX1JFVFJZO1xyXG5cdFx0fVxyXG5cdFx0cmV0dXJuIFJlc3VsdENvZGUuU1VDQ0VTUztcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogUmVzdGFydHMgdGhlIGF1dG8gcG93ZXIgb2ZmIGNvdW50ZG93biBvZiB0aGUgbWV0ZXIuIEl0IGRvZXMgbm90IGRpc2FibGUgaXQuXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtSZXN1bHRDb2RlfSByZXN1bHQgb2YgdGhlIG9wZXJhdGlvblxyXG4gICAgICovXHJcblx0YXN5bmMgZGlzYWJsZVBvd2VyT2ZmKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0RGlzYWJsaW5nIHBvd2VyIG9mZlwiKTtcclxuXHRcdHZhciBzdGFydEdlbiA9IG1vZGJ1cy5tYWtlRkMxNihtb2RidXMuU0VORUNBX01CX1NMQVZFX0lELCBzZW5lY2FNQi5NU0NSZWdpc3RlcnMuQ01ELCBbUkVTRVRfUE9XRVJfT0ZGXSk7XHJcblx0XHRhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzdGFydEdlbik7XHJcblx0XHRyZXR1cm4gUmVzdWx0Q29kZS5TVUNDRVNTO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBDaGFuZ2VzIHRoZSBjdXJyZW50IG1vZGUgb24gdGhlIG1ldGVyXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IGNvbW1hbmRfdHlwZSB0aGUgbmV3IG1vZGUgdG8gc2V0IHRoZSBtZXRlciBpblxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyBjaGFuZ2VNb2RlKGNvbW1hbmRfdHlwZSkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0U2V0dGluZyBtZXRlciBtb2RlIHRvIDpcIiArIGNvbW1hbmRfdHlwZSk7XHJcblx0XHR2YXIgcGFja2V0ID0gc2VuZWNhTUIubWFrZU1vZGVSZXF1ZXN0KGNvbW1hbmRfdHlwZSk7XHJcblx0XHRpZiAocGFja2V0ID09IG51bGwpIHtcclxuXHRcdFx0bG9nLmVycm9yKFwiQ291bGQgbm90IGdlbmVyYXRlIG1vZGJ1cyBwYWNrZXQgZm9yIGNvbW1hbmQgdHlwZVwiLCBjb21tYW5kX3R5cGUpO1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblx0XHR9XHJcblxyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2UocGFja2V0KTtcclxuXHJcblx0XHRpZiAoIW1vZGJ1cy5wYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCAwKSkge1xyXG5cdFx0XHRsb2cuZXJyb3IoXCJNZXRlciBkaWQgbm90IGNvbmZpcm0gdGhlIG1vZGUgY2hhbmdlIGZvciBjb21tYW5kIHR5cGVcIiwgY29tbWFuZF90eXBlKTtcclxuXHRcdFx0cmV0dXJuIFJlc3VsdENvZGUuRkFJTEVEX05PX1JFVFJZO1xyXG5cdFx0fVxyXG5cclxuXHRcdHZhciByZXN1bHQgPSBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblxyXG5cdFx0Ly8gU29tZSBjb21tYW5kcyByZXF1aXJlIGFkZGl0aW9uYWwgY29tbWFuZCB0byBiZSBnaXZlbiB0byB3b3JrIHByb3Blcmx5LCBhZnRlciBhIHNsaWdodCBkZWxheVxyXG5cdFx0c3dpdGNoIChjb21tYW5kX3R5cGUpIHtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuQ29udGludWl0eTpcclxuXHRcdFx0YnRTdGF0ZS5jb250aW51aXR5ID0gdHJ1ZTtcclxuXHRcdFx0YnJlYWs7XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLlY6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLm1WOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5tQV9hY3RpdmU6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLm1BX3Bhc3NpdmU6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLlB1bHNlVHJhaW46XHJcblx0XHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMDApO1xyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCB0aGlzLmNsZWFyU3RhdGlzdGljcygpO1xyXG5cdFx0XHRicmVhaztcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1B1bHNlVHJhaW46XHJcblx0XHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMDApO1xyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCB0aGlzLnN0YXJ0UHVsc2VHZW4oKTtcclxuXHRcdFx0YnJlYWs7XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9GcmVxdWVuY3k6XHJcblx0XHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMDApO1xyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCB0aGlzLnN0YXJ0RnJlcUdlbigpO1xyXG5cdFx0XHRicmVhaztcclxuXHRcdH1cclxuXHJcblx0XHRpZiAocmVzdWx0ID09IFJlc3VsdENvZGUuU1VDQ0VTUykge1xyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCB0aGlzLmRpc2FibGVQb3dlck9mZigpO1xyXG5cdFx0fVxyXG5cclxuXHRcdHJldHVybiByZXN1bHQ7XHJcblx0fVxyXG59XHJcblxyXG5tb2R1bGUuZXhwb3J0cyA9IHsgU2VuZWNhTVNDIH07IiwgIlwidXNlIHN0cmljdFwiO1xyXG5cclxubGV0IHRlc3RUcmFjZXMgPSBbXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZDkgM2UgNDAgODAgMDggYzJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDEgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDUgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDIgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDIgMTkgODdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgODAgMDAgMzkgNzYgYzAgMDAgM2EgMmYgNjAgMDAgMzkgZWQgMDcgNjdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgODAgMDAgMzkgNzYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYTQgMDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgODAgMDAgMzkgNzYgYzAgMDAgM2EgMmYgODAgMDAgMzkgNzYgNzEgMGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDMgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDMgZDggNDdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgMmQgNWMgM2MgODYgMmQgNWMgM2MgODYgYjYgZDggM2MgNGEgYjYgMDNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgNDcgNzQgM2MgMTEgMmQgNWMgM2MgODYgNDcgNzQgM2MgMTEgOTYgMmJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgODggN2MgM2IgZjkgMmQgNWMgM2MgODYgODggN2MgM2IgZjkgMDggNjhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDQgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDQgOTkgODVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgZjQgZTMgYzAgZWEgZjQgZTMgYzAgZWEgZjQgZTMgYzAgZWEgMTUgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgZjQgZTMgYzAgZWEgZWMgZTQgYzAgZWEgZjQgZTMgYzAgZWEgNjMgZTZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgZjQgZTMgYzAgZWEgZWMgZTQgYzAgZWEgZWMgZTQgYzAgZWEgZDQgODdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgZmMgZTMgYzAgZWEgZWMgZTQgYzAgZWEgZmMgZTMgYzAgZWEgODAgNTlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgZmMgZTMgYzAgZWEgZWMgZTQgYzAgZWEgZjQgZTMgYzAgZWEgODIgMzlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDUgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjYgMTkgOWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDUgNTggNDVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgN2YgZDIgYzMgMGQgNGEgZWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDYgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDYgMTggNDRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZDEgMDAgYzMgNzUgY2EgMTlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMjAgMDAgODEgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMzMgZDMgYzMgNzYgNGQgOTlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDcgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDcgZDkgODRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgOTAgYzMgODcgNzIgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZmUgYjcgYzMgODYgMzIgYWVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDggZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDggOTkgODBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYmUgMjcgYzIgZWIgZTcgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYmIgYWQgYzIgZWIgYzYgMThcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDkgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDkgNTggNDBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMWYgYjcgYzIgZDMgYzUgM2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNDcgNjMgYzIgZDMgOTYgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMWQgNTUgYzIgZDMgNjQgYjNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMGEgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMGEgMTggNDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNmIgNWUgYzYgM2UgY2QgYjRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNjMgN2QgYzYgM2UgM2UgMWVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMGIgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMGIgZDkgODFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNzcgMjkgY2YgN2MgZmMgNWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNjAgZWYgY2YgN2QgZDggMTZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMGMgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMGMgOTggNDNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMzQgNTEgY2QgY2UgZTggZDdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYTYgZWEgY2QgY2UgYjQgNGFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZjkgZWUgY2QgY2QgYTcgOWVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYTUgYmMgY2QgY2UgNTQgMWVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMGQgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMGQgNTkgODNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNTQgNzYgY2MgYjAgYzcgNmNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgN2MgNmUgY2MgYjAgNGUgY2JcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMGUgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMGUgMTkgODJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggNGYgNDQgNDQgNWIgMzYgYjYgNDMgYzcgNWYgNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMGYgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMGYgZDggNDJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggZjAgNzUgYzMgYjMgMWMgNGUgYzMgYzcgYTIgZjhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMTAgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMTAgOTkgOGFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggNWQgNmYgNDQgNWIgM2UgZWQgNDMgYzcgMzcgMjJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMTEgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMTEgNTggNGFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggZmIgYjEgNDUgMmYgNGYgOWEgNDUgN2QgMWIgOTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMTIgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMTIgMTggNGJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggYzYgYjAgNDUgMmEgNmQgMDAgYzUgN2QgNGUgNDhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMTMgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMTMgZDkgOGJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggZmEgZWQgNDUgMmYgNGUgZmUgNDUgN2QgMDYgNzhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMTQgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMTQgOTggNDlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggNDIgN2MgNDQgNjEgNGYgOWEgNDUgN2QgYTUgOWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMTUgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMTUgNTkgODlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggN2YgYzAgYzMgYzAgODcgOTggYzUgNzIgMDcgMTNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMTIgNzcgYzMgY2QgOWIgYzEgYzUgNmIgM2MgMjFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggOWQgZTggYzMgYjcgMTMgYTkgYzUgNzcgNjkgNzdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggODIgZDAgYzMgYWQgZjYgZDYgYzUgN2IgY2UgZWJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggNTcgODkgYzMgZDQgNGIgMTQgYzUgNjcgZDMgMWVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMTcgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMTcgZDggNDhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggNDEgMDYgNDQgMmUgMjkgNTMgNDMgNDcgMjYgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMTggZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMTggOTggNGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggYWMgMmYgYzQgNDUgMjUgYTUgYzMgNDcgZTkgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMTkgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMTkgNTkgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggNGYgOTIgNDQgMmUgMzUgYzYgNDMgNDcgNjUgN2ZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMWEgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMWEgMTkgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggYWYgODIgNDMgNjcgMjkgNTMgNDMgNDcgYjEgMzNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMWIgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMWIgZDggNGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggNDYgYTcgYzQgMTMgMjUgYTUgYzMgNDcgMjcgMGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMWMgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMWMgOTkgOGZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggY2MgOTggNDMgNjcgMzUgYzYgNDMgNDcgNWIgNzNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMWQgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMWQgNTggNGZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggNzAgZTUgNDMgOWEgMzYgYjYgNDMgYzcgOTAgYmVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMWUgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMWUgMTggNGVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDQgMzQgYzcgMDYgMWMgNGUgYzMgYzcgNzEgMTVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMWYgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMWYgZDkgOGVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggNmUgZGYgNDMgOWEgM2UgZWQgNDMgYzcgZjkgOGVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMjAgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjAgOTkgOWVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggZGYgZWYgNDMgODkgMzYgYjYgNDMgYzcgZjUgNDVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMjEgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjEgNTggNWVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggNmEgMWUgYzUgZGQgMWMgNGUgYzMgYzcgMTggODJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMjIgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjIgMTggNWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggZTUgZWQgNDMgODkgM2UgZWQgNDMgYzcgMjYgNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMjMgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjMgZDkgOWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMDAgMDAgMDQgNDcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggN2YgMDAgMDEgMDAgMDAgMmMgMDAgMDEgYWQgY2JcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMjQgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjQgOTggNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYTQgMDAgMDIgODYgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNmEgNDggM2QgZDUgMmUgZjNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMjUgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjUgNTkgOWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgOTYgMDAgMDQgYTcgZmRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDAgMDAgMDAgMDAgMDAgMDAgMDAgZWIgNzdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZDIgMDAgMDIgMDQgMDAgMDAgNDAgODAgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZDIgMDAgMDIgZTIgMjlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNjUgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjUgNTggNmRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZDIgMDAgMDIgNjcgZWFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgMDAgNDAgODAgNTIgNTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjggOTggNThcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZDIgMDAgMDIgMDQgMDAgMDAgNDEgMjAgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZDIgMDAgMDIgZTIgMjlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNjYgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjYgMTggNmNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZDIgMDAgMDIgNjcgZWFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgMDAgNDEgMjAgNTMgYmFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgODAgMDAgZjkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZDQgMDAgMDIgMDQgMDAgMDAgNDAgYTAgYjAgMThcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZDQgMDAgMDIgMDIgMjhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNjcgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjcgZDkgYWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZDQgMDAgMDIgODcgZWJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgMDAgNDEgMjAgNTMgYmFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZDQgMDAgMDIgMDQgNzAgYTQgM2YgOWQgMGEgZGFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZDQgMDAgMDIgMDIgMjhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNjggZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjggOTkgYThcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZDQgMDAgMDIgODcgZWJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNjYgNjYgNDAgODYgMmMgYzdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZGMgMDAgMDIgMDQgNjYgNjYgNDAgODYgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZGMgMDAgMDIgODMgZWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNjkgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjkgNTggNjhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZGMgMDAgMDIgMDYgMjlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNjYgNjYgNDAgODYgMmMgYzdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNmEgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNmEgMTggNjlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNmIgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNmIgZDkgYTlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNmMgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNmMgOTggNmJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNmUgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNmUgMTkgYWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNmQgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNmQgNTkgYWJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNmYgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNmYgZDggNmFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNzAgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNzAgOTkgYTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNzEgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNzEgNTggNjJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZTQgMDAgMDIgMDQgMDAgMDAgNDEgYzggZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZTQgMDAgMDIgMDIgMjdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNzIgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNzIgMTggNjNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZTQgMDAgMDIgODcgZTRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgMDAgNDEgYzggNTMgZjRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjcgZDggNWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgY2MgZTcgNDAgODAgZGQgMzVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNzUgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNzUgNTkgYTFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgY2QgNzYgNDAgODAgOGQgMjRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNzggZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNzggOTggNjRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgN2IgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgN2IgZDggNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzcgNGIgNDAgODAgMWYgMzBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgY2MgNTggNDAgODAgZWMgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgN2UgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgN2UgMTggNjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgY2IgYzggNDAgODAgZWQgODhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODEgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODEgNTggMjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgY2EgYTkgNDAgODAgYmQgYWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODQgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODQgOTggMjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzUgOWMgNDAgODAgYWUgYjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZDggMDAgMDIgMDQgMDAgMDAgNDEgZjAgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZDggMDAgMDIgYzIgMmJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODcgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODcgZDggMjRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZDggMDAgMDIgNDcgZThcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgMDAgNDEgZjAgNTIgMjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0Ly8gTm90IGNhcHR1cmVkIDogc2FtZSBhbnN3ZXIgYXQgdGhlIHJlZ2lzdGVyIG9mIHRoZSBsb2FkIGNlbGwgc2V0cG9pbnQgKDIxNClcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGQ2IDAwIDAyIDI2IDJiXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDAwIDAwIDQxIGYwIDUyIDI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IDA4IDAxIDRkIDAwIDAwIDAxIDRlIDAwIDAwIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IGEzIGUyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDg4IGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDA5IDAwIDAxIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAxIDRkIDAwIDAwIDAxIDRlIDAwIDAwIGQ2IDU0XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGFhIGFmIDQwIDgwIDQzIGFiXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGM1IDBjIDQwIDgwIGFlIDlkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGM5IDg5IDQwIDgwIGJjIDI0XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGNiIDM5IDQwIDgwIGJjIDdiXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGM3IGRiIDQwIDgwIDFmIDFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGM2IGJjIDQwIDgwIGFmIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGM0IDdkIDQwIDgwIGZmIDdhXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGMzIDVlIDQwIDgwIDBmIGM0XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGM4IDZiIDQwIDgwIDFkIGVlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGM2IDJjIDQwIDgwIGFmIDEzXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGU0IDAwIDAyIDA0IDAwIDAwIDQxIGYwIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGU0IDAwIDAyIDAyIDI3XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGMyIGNlIDQwIDgwIDBlIDE1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGMwIDAwIDAyIDA0IDAwIDAwIDQxIDIwIGZmIGZmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGMwIDAwIDAyIDQyIDJjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDdkIDQxIDQwIDc3IDViIGFjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIGQzIDY3XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IGEzIGUyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDg4IDkwIGI5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDA5IDAwIDAxIGQwIGRkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDAyIDAwIDA2IDg0IDg5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDczIGNkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDA2IDAwIDAwIDAwIDA3IDAwIDAwIDNjIGI2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGZjIDAwIDAyIDA0IDAwIDY0IDAwIDAwIGMzIGMxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGZjIDAwIDAyIDgyIDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IDA4IDAwIDI4IDAwIDAwIDAwIDI4IDAwIDAwIDJjIGFjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IGEzIGUyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDg5IDUxIDc5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDA5IDAwIDAyIDkwIGRjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDAyIDAwIDA2IDg0IDg5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDczIGNkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDI4IDAwIDAwIDAwIDI4IDAwIDAwIGMzIDdkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDI4IDAwIDAwIDAwIDI4IDAwIDAwIGMzIDdkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDI4IDAwIDAwIDAwIDI4IDAwIDAwIGMzIDdkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDI4IDAwIDAwIDAwIDI4IDAwIDAwIGMzIDdkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDI4IDAwIDAwIDAwIDI4IDAwIDAwIGMzIDdkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDI4IDAwIDAwIDAwIDI4IDAwIDAwIGMzIDdkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDI4IDAwIDAwIDAwIDI4IDAwIDAwIGMzIDdkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDI4IDAwIDAwIDAwIDI4IDAwIDAwIGMzIDdkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDI4IDAwIDAwIDAwIDI4IDAwIDAwIGMzIDdkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDQxIGM5IDQwIDc3IGQ3IGQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDQxIGM5IDQwIDc3IGQ3IGQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDQwIGE5IDQwIDc3IGQ2IDM0XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDQxIGM5IDQwIDc3IGQ3IGQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDQwIGE5IDQwIDc3IGQ2IDM0XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNmIDhiIDQwIDc3IDZmIGVhXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNlIDZiIDQwIDc3IDZmIGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNlIDZiIDQwIDc3IDZmIGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNkIDRjIDQwIDc3IGRmIGFmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNjIDJlIDQwIDc3IDdmIDhkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDNiIDBlIDQwIDc3IDdmIDMzXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDAxIDVhIDk0XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDAyIDAwIDA1IGM0IDg4XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDczIGNkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDAyIDAwIDA2IDg0IDg5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDczIGNkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAxIDU5IDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMzIDY1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAxIDU5IDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMzIDY1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAxIDU5IDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMzIDY1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAxIDU5IDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMzIDY1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAxIDU5IDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMzIDY1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAxIDU5IDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMzIDY1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAxIDU5IDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMzIDY1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAxIDU5IDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMzIDY1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAxIDU5IDg2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDg0IDAwIDA2IDg2IDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDBjIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMwIDAwIDNhIDJmIGMzIDY1XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAxIDA4IDAwIDAyIDA0IDAwIDAwIDAwIDAwIDgxIDM5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAxIDA4IDAwIDAyIGMyIDJlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAxIDA2IDAwIDAyIDA0IGExIDJmIDNlIGJkIGMyIDkxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAxIDA2IDAwIDAyIGEzIGVkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGZjIDAwIDAyIDA0IDAwIDBhIDAwIDAwIGEyIDFjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGZjIDAwIDAyIDgyIDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IDA4IDAwIDY0IDAwIDAwIDAwIDY0IDAwIDAwIDYwIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IGEzIGUyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDg5IDUxIDc5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDA5IDAwIDAyIDkwIGRjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDAyIDAwIDA2IDg0IDg5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDczIGNkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDY0IDAwIDAwIDAwIDY0IDAwIDAwIDhmIDZlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDY0IDAwIDAwIDAwIDY0IDAwIDAwIDhmIDZlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDY0IDAwIDAwIDAwIDY0IDAwIDAwIDhmIDZlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAwIDY0IDAwIDAwIDAwIDY0IDAwIDAwIDhmIDZlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IDA4IDAzIGU4IDAwIDAwIDAzIGU4IDAwIDAwIGFjIGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IGEzIGUyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDg4IDkwIGI5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDA5IDAwIDAxIGQwIGRkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDAyIDAwIDA2IDg0IDg5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDczIGNkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAzIGU4IDAwIDAwIDAzIGU4IDAwIDAwIDQzIDFjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAzIGU4IDAwIDAwIDAzIGU4IDAwIDAwIDQzIDFjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAzIGU4IDAwIDAwIDAzIGU4IDAwIDAwIDQzIDFjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAzIGU4IDAwIDAwIDAzIGU4IDAwIDAwIDQzIDFjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAzIGU4IDAwIDAwIDAzIGU4IDAwIDAwIDQzIDFjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDAzIGU4IDAwIDAwIDAzIGU4IDAwIDAwIDQzIDFjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDBhIDAwIDAyIGU3IGQxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDVmIDQzIDNhIDkwIDkzIDNlXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGFlIDAwIDAyIGE2IDMyXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IGVmIGUxIDQwIDc2IGI2IGY2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDAzIGRiIDU1XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IDA4IDA3IGQwIDAwIDAwIDA3IGQwIDAwIDAwIDk0IDAwXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IGEzIGUyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDY3IGQxIDM1XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDA5IDAwIDAxIGQwIGRkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDAyIDAwIDA2IDg0IDg5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDczIGNkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDA3IGQwIDAwIDAwIDA3IGQwIDAwIDAwIDdiIGQxXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDA3IGQwIDAwIDAwIDA3IGQwIDAwIDAwIDdiIGQxXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDA3IGQwIDAwIDAwIDA3IGQwIDAwIDAwIDdiIGQxXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDA3IGQwIDAwIDAwIDA3IGQwIDAwIDAwIDdiIGQxXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDA3IGQwIDAwIDAwIDA3IGQwIDAwIDAwIDdiIGQxXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg4IDk4IDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDA3IGQwIDAwIDAwIDA3IGQwIDAwIDAwIDdiIGQxXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGZjIDAwIDAyIDA0IDAwIDA1IDAwIDAwIDkyIDFmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGZjIDAwIDAyIDgyIDIwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IDA4IDIwIDhkIDAwIDAwIDIwIDhlIDAwIDAwIDMwIDVkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGZlIDAwIDA0IGEzIGUyXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDAxIDAwIDg5IDUxIDc5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDA0IDAwIDA5IDAwIDAyIDkwIGRjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIGNmIDAwIDAyIDcyIDJmXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDAyIDAwIDA2IDg0IDg5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDczIGNkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDIwIDhkIDAwIDAwIDIwIDhlIDAwIDAwIGRmIDhjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDIwIDhkIDAwIDAwIDIwIDhlIDAwIDAwIGRmIDhjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDIwIDhkIDAwIDAwIDIwIDhlIDAwIDAwIGRmIDhjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDIwIDhkIDAwIDAwIDIwIDhlIDAwIDAwIGRmIDhjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDIwIDhkIDAwIDAwIDIwIDhlIDAwIDAwIGRmIDhjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDIwIDhkIDAwIDAwIDIwIDhlIDAwIDAwIGRmIDhjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDg5IDU5IGUwXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGNhIDAwIDAxIGE3IGVjXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGZlIDAwIDA0IDI2IDIxXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA4IDIwIDhkIDAwIDAwIDIwIDhlIDAwIDAwIGRmIDhjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDI0IDliIDRmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDAyIDAwIDA2IDg0IDg5XCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAxIDczIGNkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDI0IDk4IDVkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGE0IDAwIDAyIDg2IDMwXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDAwIDVjIDNlIDExIDcyIDRjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDI0IDk4IDVkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGE0IDAwIDAyIDg2IDMwXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDAwIDVjIDNlIDExIDcyIDRjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDI0IDk4IDVkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGE0IDAwIDAyIDg2IDMwXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDAwIDVjIDNlIDExIDcyIDRjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDI0IDk4IDVkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGE0IDAwIDAyIDg2IDMwXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDAwIDVjIDNlIDExIDcyIDRjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDI0IDk4IDVkXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY2IDAwIDAxIDY3IGNkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDAwIDk4IDQ2XCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIGE0IDAwIDAyIDg2IDMwXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDA0IDAwIDVjIDNlIDExIDcyIDRjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDA0IDAwIDAxIDAwIDY0IDlhIGJmXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDEwIDAwIDZiIDAwIDAyIDMzIGNjXCJcclxuXHR9LFxyXG5cdHtcclxuXHRcdFwicmVxdWVzdFwiOiBcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCIsXHJcblx0XHRcImFuc3dlclwiOiBcIjE5IDAzIDAyIDAwIDY0IDk5IGFkXCJcclxuXHR9XHJcbl07XHJcblxyXG5mdW5jdGlvbiB1bmlxQnkoYSwga2V5KSB7XHJcblx0dmFyIHNlZW4gPSB7fTtcclxuXHRyZXR1cm4gYS5maWx0ZXIoZnVuY3Rpb24gKGl0ZW0pIHtcclxuXHRcdHZhciBrID0ga2V5KGl0ZW0pO1xyXG5cdFx0cmV0dXJuIE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChzZWVuLCBrKSA/IGZhbHNlIDogKHNlZW5ba10gPSB0cnVlKTtcclxuXHR9KTtcclxufVxyXG5cclxuZnVuY3Rpb24gc2FtZU1lc3NhZ2UodHJhY2UpIHtcclxuXHRyZXR1cm4gdHJhY2VbXCJyZXF1ZXN0XCJdICsgXCIgLT4gXCIgKyB0cmFjZVtcImFuc3dlclwiXTtcclxufVxyXG5cclxuZnVuY3Rpb24gR2V0SnNvblRyYWNlcygpIHtcclxuXHR0ZXN0VHJhY2VzID0gdW5pcUJ5KHRlc3RUcmFjZXMsIHNhbWVNZXNzYWdlKTtcclxuXHRyZXR1cm4gSlNPTi5zdHJpbmdpZnkodGVzdFRyYWNlcyk7XHJcbn1cclxuXHJcbm1vZHVsZS5leHBvcnRzID0geyB0ZXN0VHJhY2VzLCBHZXRKc29uVHJhY2VzIH07IiwgIlwidXNlIHN0cmljdFwiO1xyXG5cclxuLyoqXHJcbiAqICBCbHVldG9vdGggaGFuZGxpbmcgbW9kdWxlLCBpbmNsdWRpbmcgbWFpbiBzdGF0ZSBtYWNoaW5lIGxvb3AuXHJcbiAqICBUaGlzIG1vZHVsZSBpbnRlcmFjdHMgd2l0aCBicm93c2VyIGZvciBibHVldG9vdGggY29tdW5pY2F0aW9ucyBhbmQgcGFpcmluZywgYW5kIHdpdGggU2VuZWNhTVNDIG9iamVjdC5cclxuICovXHJcblxyXG52YXIgQVBJU3RhdGUgPSByZXF1aXJlKFwiLi9jbGFzc2VzL0FQSVN0YXRlXCIpO1xyXG52YXIgbG9nID0gcmVxdWlyZShcImxvZ2xldmVsXCIpO1xyXG52YXIgY29uc3RhbnRzID0gcmVxdWlyZShcIi4vY29uc3RhbnRzXCIpO1xyXG52YXIgdXRpbHMgPSByZXF1aXJlKFwiLi91dGlsc1wiKTtcclxudmFyIHNlbmVjYU1vZHVsZSA9IHJlcXVpcmUoXCIuL2NsYXNzZXMvU2VuZWNhTVNDXCIpO1xyXG52YXIgc2VuZWNhTUIgPSByZXF1aXJlKFwiLi9zZW5lY2FNb2RidXNcIik7XHJcbnZhciBtb2RidXMgPSByZXF1aXJlKFwiLi9tb2RidXNSdHVcIik7XHJcbnZhciB0ZXN0RGF0YSA9IHJlcXVpcmUoXCIuL21vZGJ1c1Rlc3REYXRhXCIpO1xyXG5cclxudmFyIGJ0U3RhdGUgPSBBUElTdGF0ZS5idFN0YXRlO1xyXG52YXIgU3RhdGUgPSBjb25zdGFudHMuU3RhdGU7XHJcbnZhciBDb21tYW5kVHlwZSA9IGNvbnN0YW50cy5Db21tYW5kVHlwZTtcclxudmFyIFJlc3VsdENvZGUgPSBjb25zdGFudHMuUmVzdWx0Q29kZTtcclxudmFyIHNpbXVsYXRpb24gPSBmYWxzZTtcclxudmFyIHNpbXVsYXRlZEZsYWdzID0gMHgwMDAxOyAvLyBtYWluIGZsYWdzIG9mIHRoZSBzaW11bGF0ZWQgbWV0ZXJcclxudmFyIGxvZ2dpbmcgPSBmYWxzZTtcclxuXHJcbmNvbnN0IFJFU1BPTlNFX1RJTUVPVVRfTVMgPSA1MDAwOyAvLyBHaXZlIHVwIHdhaXRpbmcgZm9yIGEgbW9kYnVzIGFuc3dlciBhZnRlciB0aGlzIGRlbGF5XHJcbmNvbnN0IE1BWF9DT01NQU5EX0FUVEVNUFRTID0gMzsgLy8gQSBmYWlsaW5nIGNvbW1hbmQgaXMgcmVwb3J0ZWQgaW4gZXJyb3IgYWZ0ZXIgdGhpcyBudW1iZXIgb2YgYXR0ZW1wdHNcclxuY29uc3QgTUFYX1JFRlJFU0hfQVRURU1QVFMgPSAzOyAvLyBSZWFkaW5ncyBvZiB0aGUgbWV0ZXIgc3RhdGUgYWZ0ZXIgYSBjb21tYW5kLCBiZWZvcmUgZ2l2aW5nIHVwXHJcbmNvbnN0IE5PVElGSUNBVElPTlNfVElNRU9VVF9NUyA9IDMwMDA7IC8vIERvIG5vdCB3YWl0IGxvbmdlciBmb3IgdGhlIGJyb3dzZXIgdG8gY29uZmlybSBub3RpZmljYXRpb25zXHJcbnZhciBmYWlsZWRDb21tYW5kID0gbnVsbDsgLy8gTGFzdCBjb21tYW5kIHdoaWNoIGZhaWxlZCwgYW5kIGhvdyBtYW55IHRpbWVzXHJcbnZhciBmYWlsZWRBdHRlbXB0cyA9IDA7XHJcbi8qXHJcbiAqIEJsdWV0b290aCBjb25zdGFudHNcclxuICovXHJcbmNvbnN0IEJsdWVUb290aE1TQyA9IHtcclxuXHRTZXJ2aWNlVXVpZDogXCIwMDAzY2RkMC0wMDAwLTEwMDAtODAwMC0wMDgwNWY5YjAxMzFcIiwgLy8gYmx1ZXRvb3RoIG1vZGJ1cyBSVFUgc2VydmljZSBmb3IgU2VuZWNhIE1TQ1xyXG5cdE1vZGJ1c0Fuc3dlclV1aWQ6IFwiMDAwM2NkZDEtMDAwMC0xMDAwLTgwMDAtMDA4MDVmOWIwMTMxXCIsICAgICAvLyBtb2RidXMgUlRVIGFuc3dlcnNcclxuXHRNb2RidXNSZXF1ZXN0VXVpZDogXCIwMDAzY2RkMi0wMDAwLTEwMDAtODAwMC0wMDgwNWY5YjAxMzFcIiAgICAvLyBtb2RidXMgUlRVIHJlcXVlc3RzXHJcbn07XHJcblxyXG5cclxuY29uc3QgQU5TV0VSX1BBUlRJQUwgPSAwOyAvLyBtb3JlIGJ5dGVzIGFyZSBleHBlY3RlZFxyXG5jb25zdCBBTlNXRVJfQ09NUExFVEUgPSAxOyAvLyBjYW4gYmUgcmV0dXJuZWQgdG8gdGhlIGNhbGxlclxyXG5jb25zdCBBTlNXRVJfRk9SRUlHTiA9IDI7IC8vIGNvbXBsZXRlLCBidXQgaXQgYW5zd2VycyBhbm90aGVyIHJlcXVlc3RcclxuXHJcbi8qKlxyXG4gKiBDaGVja3Mgd2hhdCBoYXMgYmVlbiByZWNlaXZlZCBzbyBmYXIgYWdhaW5zdCB0aGUgcmVxdWVzdCBzZW50LlxyXG4gKiBBbiBhbnN3ZXIgbWF5IGNvbWUgaW4gc2V2ZXJhbCBub3RpZmljYXRpb25zLCBvciBiZWxvbmcgdG8gYW4gZWFybGllciByZXF1ZXN0IHdoaWNoIHRpbWVkIG91dC5cclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gY29tbWFuZCBtb2RidXMgUlRVIHJlcXVlc3Qgc2VudFxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSByZXNwb25zZSBieXRlcyByZWNlaXZlZCBzbyBmYXJcclxuICogQHJldHVybnMge251bWJlcn0gQU5TV0VSX1BBUlRJQUwsIEFOU1dFUl9DT01QTEVURSBvciBBTlNXRVJfRk9SRUlHTlxyXG4gKi9cclxuZnVuY3Rpb24gY2hlY2tBbnN3ZXIoY29tbWFuZCwgcmVzcG9uc2UpIHtcclxuXHRjb25zdCByZXEgPSBuZXcgVWludDhBcnJheShjb21tYW5kKTtcclxuXHRjb25zdCBhbnMgPSBuZXcgVWludDhBcnJheShyZXNwb25zZSk7XHJcblxyXG5cdGlmIChhbnMubGVuZ3RoIDwgMylcclxuXHRcdHJldHVybiBBTlNXRVJfUEFSVElBTDtcclxuXHJcblx0Y29uc3QgZmMgPSBhbnNbMV07XHJcblx0aWYgKGFuc1swXSAhPSByZXFbMF0gfHwgKGZjICE9IDMgJiYgZmMgIT0gMTYpKSB7XHJcblx0XHQvLyBXcm9uZyBzbGF2ZSwgbW9kYnVzIGV4Y2VwdGlvbiBvciB1bmV4cGVjdGVkIGNvbnRlbnQgOiB0aGUgcGFyc2VycyB3aWxsIHJlcG9ydCBpdFxyXG5cdFx0cmV0dXJuIEFOU1dFUl9DT01QTEVURTtcclxuXHR9XHJcblx0aWYgKGZjICE9IHJlcVsxXSlcclxuXHRcdHJldHVybiBBTlNXRVJfRk9SRUlHTjtcclxuXHJcblx0aWYgKGZjID09IDMpIHtcclxuXHRcdGNvbnN0IHJlZ2lzdGVycyA9IChyZXFbNF0gPDwgOCkgKyByZXFbNV07XHJcblx0XHRpZiAoYW5zWzJdICE9IHJlZ2lzdGVycyAqIDIpXHJcblx0XHRcdHJldHVybiBBTlNXRVJfRk9SRUlHTjtcclxuXHRcdHJldHVybiAoYW5zLmxlbmd0aCA+PSA1ICsgYW5zWzJdKSA/IEFOU1dFUl9DT01QTEVURSA6IEFOU1dFUl9QQVJUSUFMO1xyXG5cdH1cclxuXHJcblx0Ly8gRkMxNiBhbnN3ZXJzIHJlcGVhdCB0aGUgYWRkcmVzcyBhbmQgdGhlIG51bWJlciBvZiByZWdpc3RlcnMgb2YgdGhlIHJlcXVlc3RcclxuXHRmb3IgKHZhciBpID0gMjsgaSA8IE1hdGgubWluKGFucy5sZW5ndGgsIDYpOyBpKyspIHtcclxuXHRcdGlmIChhbnNbaV0gIT0gcmVxW2ldKVxyXG5cdFx0XHRyZXR1cm4gQU5TV0VSX0ZPUkVJR047XHJcblx0fVxyXG5cdHJldHVybiAoYW5zLmxlbmd0aCA+PSA4KSA/IEFOU1dFUl9DT01QTEVURSA6IEFOU1dFUl9QQVJUSUFMO1xyXG59XHJcblxyXG4vKipcclxuICogU2VuZCB0aGUgbWVzc2FnZSB1c2luZyBCbHVldG9vdGggYW5kIHdhaXQgZm9yIGFuIGFuc3dlclxyXG4gKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3IgaWYgdGhlIG1ldGVyIGRvZXMgbm90IGFuc3dlciBpbiB0aW1lXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGNvbW1hbmQgbW9kYnVzIFJUVSBwYWNrZXQgdG8gc2VuZFxyXG4gKiBAcmV0dXJucyB7QXJyYXlCdWZmZXJ9IHRoZSBtb2RidXMgUlRVIGFuc3dlclxyXG4gKi9cclxuYXN5bmMgZnVuY3Rpb24gU2VuZEFuZFJlc3BvbnNlKGNvbW1hbmQpIHtcclxuXHJcblx0aWYgKGNvbW1hbmQgPT0gbnVsbClcclxuXHRcdHJldHVybiBudWxsO1xyXG5cclxuXHRsb2cuZGVidWcoXCI+PiBcIiArIHV0aWxzLmJ1ZjJoZXgoY29tbWFuZCkpO1xyXG5cclxuXHRidFN0YXRlLnJlc3BvbnNlID0gbnVsbDtcclxuXHRidFN0YXRlLnN0YXRzW1wicmVxdWVzdHNcIl0rKztcclxuXHJcblx0dmFyIHN0YXJ0VGltZSA9IG5ldyBEYXRlKCkuZ2V0VGltZSgpO1xyXG5cdGlmIChzaW11bGF0aW9uKSB7XHJcblx0XHRidFN0YXRlLnJlc3BvbnNlID0gZmFrZVJlc3BvbnNlKGNvbW1hbmQpO1xyXG5cdFx0YXdhaXQgdXRpbHMuc2xlZXAoNSk7XHJcblx0fVxyXG5cdGVsc2Uge1xyXG5cdFx0YXdhaXQgYnRTdGF0ZS5jaGFyV3JpdGUud3JpdGVWYWx1ZVdpdGhvdXRSZXNwb25zZShjb21tYW5kKTtcclxuXHRcdHdoaWxlIChidFN0YXRlLnN0YXRlID09IFN0YXRlLk1FVEVSX0lOSVRJQUxJWklORyB8fFxyXG5cdFx0XHRidFN0YXRlLnN0YXRlID09IFN0YXRlLkJVU1kpIHtcclxuXHRcdFx0aWYgKGJ0U3RhdGUucmVzcG9uc2UgIT0gbnVsbCkge1xyXG5cdFx0XHRcdHZhciBzdGF0dXMgPSBjaGVja0Fuc3dlcihjb21tYW5kLCBidFN0YXRlLnJlc3BvbnNlKTtcclxuXHRcdFx0XHRpZiAoc3RhdHVzID09IEFOU1dFUl9DT01QTEVURSkgYnJlYWs7XHJcblx0XHRcdFx0aWYgKHN0YXR1cyA9PSBBTlNXRVJfRk9SRUlHTikge1xyXG5cdFx0XHRcdFx0bG9nLndhcm4oXCJJZ25vcmluZyBhbiBhbnN3ZXIgdG8gYW5vdGhlciByZXF1ZXN0OiBcIiArIHV0aWxzLmJ1ZjJoZXgoYnRTdGF0ZS5yZXNwb25zZSkpO1xyXG5cdFx0XHRcdFx0YnRTdGF0ZS5yZXNwb25zZSA9IG51bGw7XHJcblx0XHRcdFx0fVxyXG5cdFx0XHR9XHJcblx0XHRcdGlmIChuZXcgRGF0ZSgpLmdldFRpbWUoKSAtIHN0YXJ0VGltZSA+IFJFU1BPTlNFX1RJTUVPVVRfTVMpIHtcclxuXHRcdFx0XHR0aHJvdyBuZXcgbW9kYnVzLk1vZGJ1c0Vycm9yKFwiTm8gYW5zd2VyIGZyb20gbWV0ZXIgYWZ0ZXIgXCIgKyBSRVNQT05TRV9USU1FT1VUX01TICsgXCIgbXNcIiwgMCk7XHJcblx0XHRcdH1cclxuXHRcdFx0YXdhaXQgbmV3IFByb21pc2UocmVzb2x2ZSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDM1KSk7XHJcblx0XHR9XHJcblx0fVxyXG5cclxuXHR2YXIgZW5kVGltZSA9IG5ldyBEYXRlKCkuZ2V0VGltZSgpO1xyXG5cclxuXHR2YXIgYW5zd2VyID0gYnRTdGF0ZS5yZXNwb25zZT8uc2xpY2UoKTtcclxuXHRidFN0YXRlLnJlc3BvbnNlID0gbnVsbDtcclxuXHJcblx0Ly8gTG9nIHRoZSBwYWNrZXRzXHJcblx0aWYgKGxvZ2dpbmcpIHtcclxuXHRcdHZhciBwYWNrZXQgPSB7IFwicmVxdWVzdFwiOiB1dGlscy5idWYyaGV4KGNvbW1hbmQpLCBcImFuc3dlclwiOiB1dGlscy5idWYyaGV4KGFuc3dlcikgfTtcclxuXHRcdHZhciBwYWNrZXRzID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFwiTW9kYnVzUlRVdHJhY2VcIik7XHJcblx0XHRpZiAocGFja2V0cyA9PSBudWxsKSB7XHJcblx0XHRcdHBhY2tldHMgPSBbXTsgLy8gaW5pdGlhbGl6ZSBhcnJheVxyXG5cdFx0fVxyXG5cdFx0ZWxzZSB7XHJcblx0XHRcdHBhY2tldHMgPSBKU09OLnBhcnNlKHBhY2tldHMpOyAvLyBSZXN0b3JlIHRoZSBqc29uIHBlcnNpc3RlZCBvYmplY3RcclxuXHRcdH1cclxuXHRcdHBhY2tldHMucHVzaChwYWNrZXQpOyAvLyBBZGQgdGhlIG5ldyBvYmplY3RcclxuXHRcdHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShcIk1vZGJ1c1JUVXRyYWNlXCIsIEpTT04uc3RyaW5naWZ5KHBhY2tldHMpKTtcclxuXHR9XHJcblxyXG5cdGJ0U3RhdGUuc3RhdHNbXCJyZXNwb25zZVRpbWVcIl0gPSBNYXRoLnJvdW5kKCgxLjAgKiBidFN0YXRlLnN0YXRzW1wicmVzcG9uc2VUaW1lXCJdICogKGJ0U3RhdGUuc3RhdHNbXCJyZXNwb25zZXNcIl0gJSA1MDApICsgKGVuZFRpbWUgLSBzdGFydFRpbWUpKSAvICgoYnRTdGF0ZS5zdGF0c1tcInJlc3BvbnNlc1wiXSAlIDUwMCkgKyAxKSk7XHJcblx0YnRTdGF0ZS5zdGF0c1tcImxhc3RSZXNwb25zZVRpbWVcIl0gPSBNYXRoLnJvdW5kKGVuZFRpbWUgLSBzdGFydFRpbWUpICsgXCIgbXNcIjtcclxuXHRidFN0YXRlLnN0YXRzW1wicmVzcG9uc2VzXCJdKys7XHJcblxyXG5cdHJldHVybiBhbnN3ZXI7XHJcbn1cclxuXHJcbmxldCBzZW5lY2FNU0MgPSBuZXcgc2VuZWNhTW9kdWxlLlNlbmVjYU1TQyhTZW5kQW5kUmVzcG9uc2UpO1xyXG5cclxuLyoqXHJcbiAqIE1haW4gbG9vcCBvZiB0aGUgbWV0ZXIgaGFuZGxlci5cclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gc3RhdGVNYWNoaW5lKCkge1xyXG5cdHZhciBuZXh0QWN0aW9uO1xyXG5cdHZhciBERUxBWV9NUyA9IChzaW11bGF0aW9uID8gMjAgOiA3NTApOyAvLyBVcGRhdGUgdGhlIHN0YXR1cyBldmVyeSBYIG1zLlxyXG5cdHZhciBUSU1FT1VUX01TID0gKHNpbXVsYXRpb24gPyAxMDAwIDogMzAwMDApOyAvLyBHaXZlIHVwIHNvbWUgb3BlcmF0aW9ucyBhZnRlciBYIG1zLlxyXG5cdGJ0U3RhdGUuc3RhcnRlZCA9IHRydWU7XHJcblxyXG5cdGxvZy5kZWJ1ZyhcIkN1cnJlbnQgc3RhdGU6XCIgKyBidFN0YXRlLnN0YXRlKTtcclxuXHJcblx0Ly8gQ29uc2VjdXRpdmUgc3RhdGUgY291bnRlZC4gQ2FuIGJlIHVzZWQgdG8gdGltZW91dC5cclxuXHRpZiAoYnRTdGF0ZS5zdGF0ZSA9PSBidFN0YXRlLnByZXZfc3RhdGUpIHtcclxuXHRcdGJ0U3RhdGUuc3RhdGVfY3B0Kys7XHJcblx0fSBlbHNlIHtcclxuXHRcdGJ0U3RhdGUuc3RhdGVfY3B0ID0gMDtcclxuXHR9XHJcblxyXG5cdC8vIFN0b3AgcmVxdWVzdCBmcm9tIEFQSVxyXG5cdGlmIChidFN0YXRlLnN0b3BSZXF1ZXN0KSB7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuU1RPUFBJTkc7XHJcblx0fVxyXG5cclxuXHRsb2cuZGVidWcoXCJTdGF0ZTpcIiArIGJ0U3RhdGUuc3RhdGUpO1xyXG5cdHN3aXRjaCAoYnRTdGF0ZS5zdGF0ZSkge1xyXG5cdGNhc2UgU3RhdGUuTk9UX0NPTk5FQ1RFRDogLy8gaW5pdGlhbCBzdGF0ZSBvbiBTdGFydCgpXHJcblx0XHRpZiAoc2ltdWxhdGlvbikge1xyXG5cdFx0XHRuZXh0QWN0aW9uID0gZmFrZVBhaXJEZXZpY2U7XHJcblx0XHR9IGVsc2Uge1xyXG5cdFx0XHRuZXh0QWN0aW9uID0gYnRQYWlyRGV2aWNlO1xyXG5cdFx0fVxyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5DT05ORUNUSU5HOiAvLyB3YWl0aW5nIGZvciBjb25uZWN0aW9uIHRvIGNvbXBsZXRlXHJcblx0XHRuZXh0QWN0aW9uID0gdW5kZWZpbmVkO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5ERVZJQ0VfUEFJUkVEOiAvLyBjb25uZWN0aW9uIGNvbXBsZXRlLCBhY3F1aXJlIG1ldGVyIHN0YXRlXHJcblx0XHRpZiAoc2ltdWxhdGlvbikge1xyXG5cdFx0XHRuZXh0QWN0aW9uID0gZmFrZVN1YnNjcmliZTtcclxuXHRcdH0gZWxzZSB7XHJcblx0XHRcdG5leHRBY3Rpb24gPSBidFN1YnNjcmliZTtcclxuXHRcdH1cclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuU1VCU0NSSUJJTkc6IC8vIHdhaXRpbmcgZm9yIEJsdWV0b290aCBpbnRlcmZhY2VzXHJcblx0XHRuZXh0QWN0aW9uID0gdW5kZWZpbmVkO1xyXG5cdFx0aWYgKGJ0U3RhdGUuc3RhdGVfY3B0ID4gTWF0aC5mbG9vcihUSU1FT1VUX01TIC8gREVMQVlfTVMpKSB7XHJcblx0XHRcdC8vIFRpbWVvdXQsIHRyeSB0byByZXN1YnNjcmliZVxyXG5cdFx0XHRsb2cud2FybihcIlRpbWVvdXQgaW4gU1VCU0NSSUJJTkdcIik7XHJcblx0XHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5ERVZJQ0VfUEFJUkVEO1xyXG5cdFx0XHRidFN0YXRlLnN0YXRlX2NwdCA9IDA7XHJcblx0XHR9XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLk1FVEVSX0lOSVQ6IC8vIHJlYWR5IHRvIGNvbW11bmljYXRlLCBhY3F1aXJlIG1ldGVyIHN0YXR1c1xyXG5cdFx0bmV4dEFjdGlvbiA9IG1ldGVySW5pdDtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuTUVURVJfSU5JVElBTElaSU5HOiAvLyByZWFkaW5nIHRoZSBtZXRlciBzdGF0dXNcclxuXHRcdGlmIChidFN0YXRlLnN0YXRlX2NwdCA+IE1hdGguZmxvb3IoVElNRU9VVF9NUyAvIERFTEFZX01TKSkge1xyXG5cdFx0XHRsb2cud2FybihcIlRpbWVvdXQgaW4gTUVURVJfSU5JVElBTElaSU5HXCIpO1xyXG5cdFx0XHQvLyBUaW1lb3V0LCB0cnkgdG8gcmVzdWJzY3JpYmVcclxuXHRcdFx0aWYgKHNpbXVsYXRpb24pIHtcclxuXHRcdFx0XHRuZXh0QWN0aW9uID0gZmFrZVN1YnNjcmliZTtcclxuXHRcdFx0fSBlbHNlIHtcclxuXHRcdFx0XHRuZXh0QWN0aW9uID0gYnRTdWJzY3JpYmU7XHJcblx0XHRcdH1cclxuXHRcdFx0YnRTdGF0ZS5zdGF0ZV9jcHQgPSAwO1xyXG5cdFx0fVxyXG5cdFx0bmV4dEFjdGlvbiA9IHVuZGVmaW5lZDtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuSURMRTogLy8gcmVhZHkgdG8gcHJvY2VzcyBjb21tYW5kcyBmcm9tIEFQSVxyXG5cdFx0aWYgKGJ0U3RhdGUuY29tbWFuZCAhPSBudWxsKVxyXG5cdFx0XHRuZXh0QWN0aW9uID0gcHJvY2Vzc0NvbW1hbmQ7XHJcblx0XHRlbHNlIHtcclxuXHRcdFx0bmV4dEFjdGlvbiA9IHJlZnJlc2g7XHJcblx0XHR9XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLkVSUk9SOiAvLyBhbnl0aW1lIGFuIGVycm9yIGhhcHBlbnNcclxuXHRcdG5leHRBY3Rpb24gPSBkaXNjb25uZWN0O1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5CVVNZOiAvLyB3aGlsZSBhIGNvbW1hbmQgaW4gZ29pbmcgb25cclxuXHRcdGlmIChidFN0YXRlLnN0YXRlX2NwdCA+IE1hdGguZmxvb3IoVElNRU9VVF9NUyAvIERFTEFZX01TKSkge1xyXG5cdFx0XHRsb2cud2FybihcIlRpbWVvdXQgaW4gQlVTWVwiKTtcclxuXHRcdFx0Ly8gVGltZW91dCwgdHJ5IHRvIHJlc3Vic2NyaWJlXHJcblx0XHRcdGlmIChzaW11bGF0aW9uKSB7XHJcblx0XHRcdFx0bmV4dEFjdGlvbiA9IGZha2VTdWJzY3JpYmU7XHJcblx0XHRcdH0gZWxzZSB7XHJcblx0XHRcdFx0bmV4dEFjdGlvbiA9IGJ0U3Vic2NyaWJlO1xyXG5cdFx0XHR9XHJcblx0XHRcdGJ0U3RhdGUuc3RhdGVfY3B0ID0gMDtcclxuXHRcdH1cclxuXHRcdG5leHRBY3Rpb24gPSB1bmRlZmluZWQ7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLlNUT1BQSU5HOlxyXG5cdFx0bmV4dEFjdGlvbiA9IGRpc2Nvbm5lY3Q7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLlNUT1BQRUQ6IC8vIGFmdGVyIGEgZGlzY29ubmVjdG9yIG9yIFN0b3AoKSByZXF1ZXN0LCBzdG9wcyB0aGUgc3RhdGUgbWFjaGluZS5cclxuXHRcdG5leHRBY3Rpb24gPSB1bmRlZmluZWQ7XHJcblx0XHRicmVhaztcclxuXHRkZWZhdWx0OlxyXG5cdFx0YnJlYWs7XHJcblx0fVxyXG5cclxuXHRidFN0YXRlLnByZXZfc3RhdGUgPSBidFN0YXRlLnN0YXRlO1xyXG5cclxuXHRpZiAobmV4dEFjdGlvbiAhPSB1bmRlZmluZWQpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdEV4ZWN1dGluZzpcIiArIG5leHRBY3Rpb24ubmFtZSk7XHJcblx0XHR0cnkge1xyXG5cdFx0XHRhd2FpdCBuZXh0QWN0aW9uKCk7XHJcblx0XHR9XHJcblx0XHRjYXRjaCAoZSkge1xyXG5cdFx0XHRsb2cuZXJyb3IoXCJFeGNlcHRpb24gaW4gc3RhdGUgbWFjaGluZVwiLCBlKTtcclxuXHRcdH1cclxuXHR9XHJcblx0aWYgKGJ0U3RhdGUuc3RhdGUgIT0gU3RhdGUuU1RPUFBFRCkge1xyXG5cdFx0dXRpbHMuc2xlZXAoREVMQVlfTVMpLnRoZW4oKCkgPT4gc3RhdGVNYWNoaW5lKCkpLmNhdGNoKChlcnIpID0+IHtcclxuXHRcdFx0bG9nLmVycm9yKFwiU3RhdGUgbWFjaGluZSBlcnJvcjpcIiwgZXJyKTtcclxuXHRcdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkVSUk9SO1xyXG5cdFx0fSk7IC8vIFJlY2hlY2sgc3RhdHVzIGluIERFTEFZX01TIG1zXHJcblx0fVxyXG5cdGVsc2Uge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0VGVybWluYXRpbmcgU3RhdGUgbWFjaGluZVwiKTtcclxuXHRcdGJ0U3RhdGUuc3RhcnRlZCA9IGZhbHNlO1xyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIENhbGxlZCBmcm9tIHN0YXRlIG1hY2hpbmUgdG8gZXhlY3V0ZSBhIHNpbmdsZSBjb21tYW5kIGZyb20gYnRTdGF0ZS5jb21tYW5kIHByb3BlcnR5XHJcbiAqICovXHJcbmFzeW5jIGZ1bmN0aW9uIHByb2Nlc3NDb21tYW5kKCkge1xyXG5cdHZhciBjb21tYW5kID0gYnRTdGF0ZS5jb21tYW5kO1xyXG5cdHRyeSB7XHJcblx0XHR2YXIgcmVzdWx0O1xyXG5cclxuXHRcdGlmIChjb21tYW5kID09IG51bGwpIHtcclxuXHRcdFx0cmV0dXJuO1xyXG5cdFx0fVxyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkJVU1k7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wiY29tbWFuZHNcIl0rKztcclxuXHJcblx0XHRsb2cuaW5mbyhcIlxcdFxcdEV4ZWN1dGluZyBjb21tYW5kIDpcIiArIGNvbW1hbmQpO1xyXG5cclxuXHRcdC8vIFN1c3BpY2lvdXMgY29tbWFuZHMgYXJlIG9ubHkgcmVwb3J0ZWQgOiB0aGV5IHdlcmUgYWx3YXlzIGFjY2VwdGVkLCBhbmQgY2FsbGVycyBtYXkgcmVseSBvbiBpdC5cclxuXHRcdHZhciBzdXNwaWNpb3VzID0gdXRpbHMuaXNWYWxpZChjb21tYW5kLnR5cGUpID8gc2VuZWNhTUIudmFsaWRhdGVTZXRwb2ludHMoY29tbWFuZC50eXBlLCBjb21tYW5kLnNldHBvaW50LCBjb21tYW5kLnNldHBvaW50MikgOiBcIlVua25vd24gY29tbWFuZCB0eXBlXCI7XHJcblx0XHRpZiAoc3VzcGljaW91cyAhPSBudWxsKSB7XHJcblx0XHRcdGxvZy53YXJuKFwiXHRcdFN1c3BpY2lvdXMgY29tbWFuZDogXCIgKyBzdXNwaWNpb3VzICsgXCIgKFwiICsgY29tbWFuZCArIFwiKVwiKTtcclxuXHRcdH1cclxuXHJcblx0XHQvLyBGaXJzdCBzZXQgTk9ORSBiZWNhdXNlIHdlIGRvbid0IHdhbnQgdG8gd3JpdGUgbmV3IHNldHBvaW50cyB3aXRoIGFjdGl2ZSBnZW5lcmF0aW9uXHJcblx0XHRyZXN1bHQgPSBhd2FpdCBzZW5lY2FNU0Muc3dpdGNoT2ZmKCk7XHJcblx0XHRpZiAocmVzdWx0ICE9IFJlc3VsdENvZGUuU1VDQ0VTUykge1xyXG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJDYW5ub3Qgc3dpdGNoIG1ldGVyIG9mZiBiZWZvcmUgY29tbWFuZCB3cml0ZSFcIik7XHJcblx0XHR9XHJcblxyXG5cdFx0Ly8gTm93IHdyaXRlIHRoZSBzZXRwb2ludCBvciBzZXR0aW5nXHJcblx0XHRpZiAodXRpbHMuaXNHZW5lcmF0aW9uKGNvbW1hbmQudHlwZSkgfHwgdXRpbHMuaXNTZXR0aW5nKGNvbW1hbmQudHlwZSkgJiYgY29tbWFuZC50eXBlICE9IENvbW1hbmRUeXBlLk9GRikge1xyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCBzZW5lY2FNU0Mud3JpdGVTZXRwb2ludHMoY29tbWFuZC50eXBlLCBjb21tYW5kLnNldHBvaW50LCBjb21tYW5kLnNldHBvaW50Mik7XHJcblx0XHRcdGlmIChyZXN1bHQgIT0gUmVzdWx0Q29kZS5TVUNDRVNTKSB7XHJcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKFwiRmFpbHVyZSB0byB3cml0ZSBzZXRwb2ludHMhXCIpO1xyXG5cdFx0XHR9XHJcblx0XHRcdGlmIChjb21tYW5kLnR5cGUgPT0gQ29tbWFuZFR5cGUuU0VUX0VSUk9SX0JFRVApIHtcclxuXHRcdFx0XHRidFN0YXRlLm9wdGlvbnNDaGFuZ2VkID0gdHJ1ZTtcclxuXHRcdFx0fVxyXG5cdFx0fVxyXG5cclxuXHRcdGlmICghdXRpbHMuaXNTZXR0aW5nKGNvbW1hbmQudHlwZSkgJiZcclxuXHRcdFx0dXRpbHMuaXNWYWxpZChjb21tYW5kLnR5cGUpICYmIGNvbW1hbmQudHlwZSAhPSBDb21tYW5kVHlwZS5PRkYpICAvLyBJRiB0aGlzIGlzIGEgc2V0dGluZywgd2UncmUgZG9uZS5cclxuXHRcdHtcclxuXHRcdFx0Ly8gTm93IHdyaXRlIHRoZSBtb2RlIHNldFxyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCBzZW5lY2FNU0MuY2hhbmdlTW9kZShjb21tYW5kLnR5cGUpO1xyXG5cdFx0XHRpZiAocmVzdWx0ICE9IFJlc3VsdENvZGUuU1VDQ0VTUykge1xyXG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcihcIkZhaWx1cmUgdG8gY2hhbmdlIG1ldGVyIG1vZGUhXCIpO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblxyXG5cdFx0Ly8gQ2FsbGVyIGV4cGVjdHMgYSB2YWxpZCBwcm9wZXJ0eSBpbiBHZXRTdGF0ZSgpIG9uY2UgY29tbWFuZCBpcyBleGVjdXRlZC5cclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlZnJlc2hpbmcgY3VycmVudCBzdGF0ZVwiKTtcclxuXHRcdHZhciByZWZyZXNoZWQgPSBmYWxzZTtcclxuXHRcdGZvciAodmFyIGF0dGVtcHQgPSAwOyBhdHRlbXB0IDwgTUFYX1JFRlJFU0hfQVRURU1QVFMgJiYgIXJlZnJlc2hlZDsgYXR0ZW1wdCsrKSB7XHJcblx0XHRcdHJlZnJlc2hlZCA9IGF3YWl0IHJlZnJlc2goKTtcclxuXHRcdH1cclxuXHRcdGlmICghcmVmcmVzaGVkKSB7XHJcblx0XHRcdC8vIFRoZSBjb21tYW5kIGlzIG5vdCBzZW50IGFnYWluIDogdGhlIG1ldGVyIG1heSBiZSBleGVjdXRpbmcgaXQgKHB1bHNlcy4uLikuXHJcblx0XHRcdC8vIEl0IGlzIHJlcG9ydGVkIGluIGVycm9yLCBzaW5jZSB0aGUgdmFsdWVzIG9mIEdldFN0YXRlKCkgYXJlIHRob3NlIGZyb20gYmVmb3JlIHRoZSBjb21tYW5kLlxyXG5cdFx0XHRsb2cuZXJyb3IoXCIqKiBjYW5ub3QgcmVhZCB0aGUgbWV0ZXIgc3RhdGUgYWZ0ZXIgY29tbWFuZDogXCIgKyBjb21tYW5kKTtcclxuXHRcdFx0ZmFpbENvbW1hbmQoY29tbWFuZCk7XHJcblx0XHRcdHJldHVybjtcclxuXHRcdH1cclxuXHJcblx0XHRjb21tYW5kLmVycm9yID0gZmFsc2U7XHJcblx0XHRjb21tYW5kLnBlbmRpbmcgPSBmYWxzZTtcclxuXHRcdC8vIEEgbmV3IGNvbW1hbmQgbWF5IGhhdmUgcmVwbGFjZWQgdGhpcyBvbmUgYWZ0ZXIgYSBjYWxsZXIgdGltZW91dFxyXG5cdFx0aWYgKGJ0U3RhdGUuY29tbWFuZCA9PT0gY29tbWFuZCkge1xyXG5cdFx0XHRidFN0YXRlLmNvbW1hbmQgPSBudWxsO1xyXG5cdFx0fVxyXG5cdFx0ZmFpbGVkQ29tbWFuZCA9IG51bGw7XHJcblxyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLklETEU7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRDb21wbGV0ZWQgY29tbWFuZCBleGVjdXRlZFwiKTtcclxuXHR9XHJcblx0Y2F0Y2ggKGVycikge1xyXG5cdFx0bG9nLmVycm9yKFwiKiogZXJyb3Igd2hpbGUgZXhlY3V0aW5nIGNvbW1hbmQ6IFwiICsgZXJyKTtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5NRVRFUl9JTklUO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImV4Y2VwdGlvbnNcIl0rKztcclxuXHRcdGlmIChlcnIgaW5zdGFuY2VvZiBtb2RidXMuTW9kYnVzRXJyb3IpXHJcblx0XHRcdGJ0U3RhdGUuc3RhdHNbXCJtb2RidXNfZXJyb3JzXCJdKys7XHJcblxyXG5cdFx0Ly8gVGhlIGNvbW1hbmQgc3RheXMgYWN0aXZlIGFuZCB3aWxsIGJlIHJldHJpZWQsIGJ1dCBub3QgZm9yZXZlclxyXG5cdFx0aWYgKGZhaWxlZENvbW1hbmQgIT09IGNvbW1hbmQpIHtcclxuXHRcdFx0ZmFpbGVkQ29tbWFuZCA9IGNvbW1hbmQ7XHJcblx0XHRcdGZhaWxlZEF0dGVtcHRzID0gMDtcclxuXHRcdH1cclxuXHRcdGZhaWxlZEF0dGVtcHRzKys7XHJcblx0XHRpZiAoZmFpbGVkQXR0ZW1wdHMgPj0gTUFYX0NPTU1BTkRfQVRURU1QVFMpIHtcclxuXHRcdFx0bG9nLmVycm9yKFwiKiogY29tbWFuZCBhYmFuZG9uZWQgYWZ0ZXIgXCIgKyBmYWlsZWRBdHRlbXB0cyArIFwiIGF0dGVtcHRzOiBcIiArIGNvbW1hbmQpO1xyXG5cdFx0XHRmYWlsQ29tbWFuZChjb21tYW5kKTtcclxuXHRcdH1cclxuXHRcdHJldHVybjtcclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBSZXBvcnRzIGEgY29tbWFuZCBhcyBmYWlsZWQgdG8gdGhlIGNhbGxlciB3YWl0aW5nIG9uIGl0XHJcbiAqIEBwYXJhbSB7Q29tbWFuZH0gY29tbWFuZFxyXG4gKi9cclxuZnVuY3Rpb24gZmFpbENvbW1hbmQoY29tbWFuZCkge1xyXG5cdGNvbW1hbmQuZXJyb3IgPSB0cnVlO1xyXG5cdGNvbW1hbmQucGVuZGluZyA9IGZhbHNlO1xyXG5cdGlmIChidFN0YXRlLmNvbW1hbmQgPT09IGNvbW1hbmQpIHtcclxuXHRcdGJ0U3RhdGUuY29tbWFuZCA9IG51bGw7XHJcblx0fVxyXG5cdGZhaWxlZENvbW1hbmQgPSBudWxsO1xyXG5cdGZhaWxlZEF0dGVtcHRzID0gMDtcclxufVxyXG5cclxuZnVuY3Rpb24gZ2V0RXhwZWN0ZWRTdGF0ZUhleCgpIHtcclxuXHQvLyBTaW11bGF0ZSBjdXJyZW50IG1vZGUgYW5zd2VyIGFjY29yZGluZyB0byBsYXN0IGNvbW1hbmQuXHJcblx0dmFyIHN0YXRlSGV4ID0gKENvbW1hbmRUeXBlLk9GRikudG9TdHJpbmcoMTYpO1xyXG5cdC8vIFNldHRpbmdzIGFuZCB1bmtub3duIHR5cGVzIGFyZSBub3QgbW9kZXMgOiB0aGUgbWV0ZXIgc3RheXMgT0ZGIGFmdGVyIHRoZW1cclxuXHRpZiAodXRpbHMuaXNNZWFzdXJlbWVudChidFN0YXRlLmNvbW1hbmQ/LnR5cGUpIHx8IHV0aWxzLmlzR2VuZXJhdGlvbihidFN0YXRlLmNvbW1hbmQ/LnR5cGUpKSB7XHJcblx0XHRzdGF0ZUhleCA9IChidFN0YXRlLmNvbW1hbmQudHlwZSkudG9TdHJpbmcoMTYpO1xyXG5cdH1cclxuXHQvLyBBZGQgbGVhZGluZyAwXHJcblx0d2hpbGUgKHN0YXRlSGV4Lmxlbmd0aCA8IDIpXHJcblx0XHRzdGF0ZUhleCA9IFwiMFwiICsgc3RhdGVIZXg7XHJcblx0cmV0dXJuIHN0YXRlSGV4O1xyXG59XHJcbi8qKlxyXG4gKiBVc2VkIHRvIHNpbXVsYXRlIFJUVSBhbnN3ZXJzXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGNvbW1hbmQgcmVhbCByZXF1ZXN0XHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gZmFrZSBhbnN3ZXJcclxuICovXHJcbmZ1bmN0aW9uIGZha2VSZXNwb25zZShjb21tYW5kKSB7XHJcblx0dmFyIGNvbW1hbmRIZXggPSB1dGlscy5idWYyaGV4KGNvbW1hbmQpO1xyXG5cdHZhciBmb3JnZWRBbnN3ZXJzID0ge1xyXG5cdFx0XCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiOiBcIjE5IDAzIDAyIDAwXCIgKyBnZXRFeHBlY3RlZFN0YXRlSGV4KCkgKyBcIiAkJCQkXCIsIC8vIEN1cnJlbnQgc3RhdGVcclxuXHRcdFwiZGVmYXVsdCAwM1wiOiBcIjE5IDAzIDA2IDAwMDEgMDAwMSAwMDAxICQkJCRcIiAvLyBkZWZhdWx0IGFuc3dlciBmb3IgRkMzXHJcblx0fTtcclxuXHRmb3JnZWRBbnN3ZXJzW3V0aWxzLmJ1ZjJoZXgoc2VuZWNhTUIubWFrZU1haW5GbGFnc1JlcXVlc3QoKSldID1cclxuXHRcdFwiMTkgMDMgMDIgXCIgKyBzaW11bGF0ZWRGbGFncy50b1N0cmluZygxNikucGFkU3RhcnQoNCwgXCIwXCIpICsgXCIgJCQkJFwiOyAvLyBNYWluIGZsYWdzXHJcblxyXG5cdC8vIEFzIHRoZSBtZXRlciBkb2VzLCBrZWVwIHRoZSBmbGFncyBjaGFuZ2VkIHRocm91Z2ggdGhlIENNRCByZWdpc3RlclxyXG5cdGNvbnN0IHJlcXVlc3QgPSBuZXcgRGF0YVZpZXcoY29tbWFuZCk7XHJcblx0aWYgKHJlcXVlc3QuYnl0ZUxlbmd0aCA+PSAxMyAmJiByZXF1ZXN0LmdldFVpbnQ4KDEpID09IDE2ICYmIHJlcXVlc3QuZ2V0VWludDE2KDIsIGZhbHNlKSA9PSBzZW5lY2FNQi5NU0NSZWdpc3RlcnMuQ01EXHJcblx0XHQmJiByZXF1ZXN0LmdldFVpbnQxNig0LCBmYWxzZSkgPT0gMyAmJiByZXF1ZXN0LmdldFVpbnQxNig3LCBmYWxzZSkgPT0gMikge1xyXG5cdFx0Y29uc3QgbWFzayA9IHJlcXVlc3QuZ2V0VWludDE2KDExLCBmYWxzZSkgJiAweGIwMWY7XHJcblx0XHRzaW11bGF0ZWRGbGFncyA9IChyZXF1ZXN0LmdldFVpbnQxNig5LCBmYWxzZSkgPT0gMikgPyAoc2ltdWxhdGVkRmxhZ3MgJiB+bWFzaykgOiAoc2ltdWxhdGVkRmxhZ3MgfCBtYXNrKTtcclxuXHR9XHJcblxyXG5cdC8vIFN0YXJ0IHdpdGggdGhlIGRlZmF1bHQgYW5zd2VyXHJcblx0dmFyIHJlc3BvbnNlSGV4ID0gZm9yZ2VkQW5zd2Vyc1tcImRlZmF1bHQgXCIgKyBjb21tYW5kSGV4LnNwbGl0KFwiIFwiKVsxXV07XHJcblx0aWYgKGNvbW1hbmRIZXguc3BsaXQoXCIgXCIpWzFdID09IFwiMTBcIikge1xyXG5cdFx0Ly8gQXMgdGhlIG1ldGVyIGRvZXMsIGNvbmZpcm0gdGhlIGFkZHJlc3MgYW5kIHRoZSBudW1iZXIgb2YgcmVnaXN0ZXJzIG9mIHRoZSByZXF1ZXN0XHJcblx0XHRyZXNwb25zZUhleCA9IGNvbW1hbmRIZXguc3BsaXQoXCIgXCIpLnNsaWNlKDAsIDYpLmpvaW4oXCIgXCIpICsgXCIgJCQkJFwiO1xyXG5cdH1cclxuXHJcblx0Ly8gRG8gd2UgaGF2ZSBhIGZvcmdlZCBhbnN3ZXI/XHJcblx0aWYgKGZvcmdlZEFuc3dlcnNbY29tbWFuZEhleF0gIT0gdW5kZWZpbmVkKSB7XHJcblx0XHRyZXNwb25zZUhleCA9IGZvcmdlZEFuc3dlcnNbY29tbWFuZEhleF07XHJcblx0fVxyXG5cdGVsc2Uge1xyXG5cdFx0Ly8gTG9vayBpbnRvIHJlZ2lzdGVyZWQgdHJhY2VzXHJcblx0XHR2YXIgZm91bmQgPSBbXTtcclxuXHRcdGZvciAoY29uc3QgdHJhY2Ugb2YgdGVzdERhdGEudGVzdFRyYWNlcykge1xyXG5cdFx0XHRpZiAodHJhY2VbXCJyZXF1ZXN0XCJdID09PSBjb21tYW5kSGV4KSB7XHJcblx0XHRcdFx0Zm91bmQucHVzaCh0cmFjZVtcImFuc3dlclwiXSk7XHJcblx0XHRcdH1cclxuXHRcdH1cclxuXHRcdGlmIChmb3VuZC5sZW5ndGggPiAwKSB7XHJcblx0XHRcdC8vIFNlbGVjdCBhIHJhbmRvbSBhbnN3ZXIgZnJvbSB0aGUgcmVnaXN0ZXJlZCB0cmFjZVxyXG5cdFx0XHRyZXNwb25zZUhleCA9IGZvdW5kW01hdGguZmxvb3IoKE1hdGgucmFuZG9tKCkgKiBmb3VuZC5sZW5ndGgpKV07XHJcblx0XHR9XHJcblx0XHRlbHNlIHtcclxuXHRcdFx0Y29uc29sZS5pbmZvKGNvbW1hbmRIZXggKyBcIiBub3QgZm91bmQgaW4gdGVzdCB0cmFjZXNcIik7XHJcblx0XHR9XHJcblx0fVxyXG5cclxuXHQvLyBDb21wdXRlIENSQyBpZiBuZWVkZWRcclxuXHRpZiAocmVzcG9uc2VIZXguaW5jbHVkZXMoXCIkJCQkXCIpKSB7XHJcblx0XHRyZXNwb25zZUhleCA9IHJlc3BvbnNlSGV4LnJlcGxhY2UoXCIkJCQkXCIsIFwiXCIpO1xyXG5cdFx0dmFyIGNyYyA9IG1vZGJ1cy5jcmMxNihuZXcgVWludDhBcnJheSh1dGlscy5oZXgyYnVmKHJlc3BvbnNlSGV4KSkpLnRvU3RyaW5nKDE2KTtcclxuXHRcdHdoaWxlIChjcmMubGVuZ3RoIDwgNClcclxuXHRcdFx0Y3JjID0gXCIwXCIgKyBjcmM7XHJcblx0XHRyZXNwb25zZUhleCA9IHJlc3BvbnNlSGV4ICsgY3JjLnN1YnN0cmluZygyLCA0KSArIGNyYy5zdWJzdHJpbmcoMCwgMik7XHJcblx0fVxyXG5cclxuXHRsb2cuZGVidWcoXCI8PCBcIiArIHJlc3BvbnNlSGV4KTtcclxuXHRyZXR1cm4gdXRpbHMuaGV4MmJ1ZihyZXNwb25zZUhleCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBBY3F1aXJlIHRoZSBjdXJyZW50IG1vZGUgYW5kIHNlcmlhbCBudW1iZXIgb2YgdGhlIGRldmljZS5cclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gbWV0ZXJJbml0KCkge1xyXG5cdHRyeSB7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuTUVURVJfSU5JVElBTElaSU5HO1xyXG5cdFx0YnRTdGF0ZS5tZXRlci5zZXJpYWwgPSBhd2FpdCBzZW5lY2FNU0MuZ2V0U2VyaWFsTnVtYmVyKCk7XHJcblx0XHRsb2cuaW5mbyhcIlxcdFxcdFNlcmlhbCBudW1iZXI6XCIgKyBidFN0YXRlLm1ldGVyLnNlcmlhbCk7XHJcblxyXG5cdFx0YnRTdGF0ZS5tZXRlci5maXJtd2FyZSA9IGF3YWl0IHNlbmVjYU1TQy5nZXRGaXJtd2FyZVZlcnNpb24oKTtcclxuXHRcdGxvZy5pbmZvKFwiXFx0XFx0RmlybXdhcmUgdmVyc2lvbjpcIiArIGJ0U3RhdGUubWV0ZXIuZmlybXdhcmUpO1xyXG5cclxuXHRcdGJ0U3RhdGUubWV0ZXIubW9kZSA9IGF3YWl0IHNlbmVjYU1TQy5nZXRDdXJyZW50TW9kZSgpO1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0Q3VycmVudCBtb2RlOlwiICsgYnRTdGF0ZS5tZXRlci5tb2RlKTtcclxuXHJcblx0XHRidFN0YXRlLm1ldGVyLmJhdHRlcnkgPSBhd2FpdCBzZW5lY2FNU0MuZ2V0QmF0dGVyeVZvbHRhZ2UoKTtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdEJhdHRlcnkgKFYpOlwiICsgYnRTdGF0ZS5tZXRlci5iYXR0ZXJ5KTtcclxuXHJcblx0XHRidFN0YXRlLm1ldGVyLmVycm9yQmVlcCA9IGF3YWl0IHNlbmVjYU1TQy5nZXRFcnJvckJlZXAoKTtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdEVycm9yIGJlZXA6XCIgKyBidFN0YXRlLm1ldGVyLmVycm9yQmVlcCk7XHJcblxyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLklETEU7XHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy53YXJuKFwiRXJyb3Igd2hpbGUgaW5pdGlhbGl6aW5nIG1ldGVyIDpcIiArIGVycik7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wiZXhjZXB0aW9uc1wiXSsrO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkRFVklDRV9QQUlSRUQ7XHJcblx0XHRpZiAoZXJyIGluc3RhbmNlb2YgbW9kYnVzLk1vZGJ1c0Vycm9yKVxyXG5cdFx0XHRidFN0YXRlLnN0YXRzW1wibW9kYnVzX2Vycm9yc1wiXSsrO1xyXG5cdH1cclxufVxyXG5cclxuLypcclxuICogQ2xvc2UgdGhlIGJsdWV0b290aCBpbnRlcmZhY2UgKHVucGFpcilcclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gZGlzY29ubmVjdCgpIHtcclxuXHRidFN0YXRlLmNvbW1hbmQgPSBudWxsO1xyXG5cdHRyeSB7XHJcblx0XHRpZiAoYnRTdGF0ZS5idERldmljZSAhPSBudWxsKSB7XHJcblx0XHRcdGlmIChidFN0YXRlLmJ0RGV2aWNlPy5nYXR0Py5jb25uZWN0ZWQpIHtcclxuXHRcdFx0XHRsb2cud2FybihcIiogQ2FsbGluZyBkaXNjb25uZWN0IG9uIGJ0ZGV2aWNlXCIpO1xyXG5cdFx0XHRcdC8vIEF2b2lkIHRoZSBldmVudCBmaXJpbmcgd2hpY2ggbWF5IGxlYWQgdG8gYXV0by1yZWNvbm5lY3RcclxuXHRcdFx0XHRidFN0YXRlLmJ0RGV2aWNlLnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJnYXR0c2VydmVyZGlzY29ubmVjdGVkXCIsIG9uRGlzY29ubmVjdGVkKTtcclxuXHRcdFx0XHRidFN0YXRlLmJ0RGV2aWNlLmdhdHQuZGlzY29ubmVjdCgpO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblx0XHRidFN0YXRlLmJ0U2VydmljZSA9IG51bGw7XHJcblx0fVxyXG5cdGNhdGNoIHsgLyogYWxyZWFkeSBkaXNjb25uZWN0ZWQgKi8gfVxyXG5cdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5TVE9QUEVEO1xyXG59XHJcblxyXG4vKipcclxuICogRXZlbnQgY2FsbGVkIGJ5IGJyb3dzZXIgQlQgYXBpIHdoZW4gdGhlIGRldmljZSBkaXNjb25uZWN0XHJcbiAqICovXHJcbmFzeW5jIGZ1bmN0aW9uIG9uRGlzY29ubmVjdGVkKCkge1xyXG5cdGxvZy53YXJuKFwiKiBHQVRUIFNlcnZlciBkaXNjb25uZWN0ZWQgZXZlbnQsIHdpbGwgdHJ5IHRvIHJlY29ubmVjdCAqXCIpO1xyXG5cdGJ0U3RhdGUuYnRTZXJ2aWNlID0gbnVsbDtcclxuXHRidFN0YXRlLnN0YXRzW1wiR0FUVCBkaXNjb25uZWN0c1wiXSsrO1xyXG5cdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5ERVZJQ0VfUEFJUkVEOyAvLyBUcnkgdG8gYXV0by1yZWNvbm5lY3QgdGhlIGludGVyZmFjZXMgd2l0aG91dCBwYWlyaW5nXHJcbn1cclxuXHJcbi8qKlxyXG4gKiBKb2lucyB0aGUgYXJndW1lbnRzIGludG8gYSBzaW5nbGUgYnVmZmVyXHJcbiAqIEByZXR1cm5zIHtCdWZmZXJ9IGNvbmNhdGVuYXRlZCBidWZmZXJcclxuICovXHJcbmZ1bmN0aW9uIGFycmF5QnVmZmVyQ29uY2F0KCkge1xyXG5cdHZhciBsZW5ndGggPSAwO1xyXG5cdHZhciBidWZmZXIgPSBudWxsO1xyXG5cclxuXHRmb3IgKHZhciBpIGluIGFyZ3VtZW50cykge1xyXG5cdFx0YnVmZmVyID0gYXJndW1lbnRzW2ldO1xyXG5cdFx0bGVuZ3RoICs9IGJ1ZmZlci5ieXRlTGVuZ3RoO1xyXG5cdH1cclxuXHJcblx0dmFyIGpvaW5lZCA9IG5ldyBVaW50OEFycmF5KGxlbmd0aCk7XHJcblx0dmFyIG9mZnNldCA9IDA7XHJcblxyXG5cdGZvciAoaSBpbiBhcmd1bWVudHMpIHtcclxuXHRcdGJ1ZmZlciA9IGFyZ3VtZW50c1tpXTtcclxuXHRcdGpvaW5lZC5zZXQobmV3IFVpbnQ4QXJyYXkoYnVmZmVyKSwgb2Zmc2V0KTtcclxuXHRcdG9mZnNldCArPSBidWZmZXIuYnl0ZUxlbmd0aDtcclxuXHR9XHJcblxyXG5cdHJldHVybiBqb2luZWQuYnVmZmVyO1xyXG59XHJcblxyXG4vKipcclxuICogRXZlbnQgY2FsbGVkIGJ5IGJsdWV0b290aCBjaGFyYWN0ZXJpc3RpY3Mgd2hlbiByZWNlaXZpbmcgZGF0YVxyXG4gKiBAcGFyYW0ge2FueX0gZXZlbnRcclxuICovXHJcbmZ1bmN0aW9uIGhhbmRsZU5vdGlmaWNhdGlvbnMoZXZlbnQpIHtcclxuXHRsZXQgdmFsdWUgPSBldmVudC50YXJnZXQudmFsdWU7XHJcblx0aWYgKHZhbHVlICE9IG51bGwpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIjw8IFwiICsgdXRpbHMuYnVmMmhleCh2YWx1ZS5idWZmZXIpKTtcclxuXHRcdGlmIChidFN0YXRlLnJlc3BvbnNlICE9IG51bGwpIHtcclxuXHRcdFx0Ly8gUHJldmVudCBtZW1vcnkgbGVhayBieSBsaW1pdGluZyBtYXhpbXVtIHJlc3BvbnNlIGJ1ZmZlciBzaXplXHJcblx0XHRcdGNvbnN0IE1BWF9SRVNQT05TRV9TSVpFID0gMTAyNDsgLy8gMUtCIGxpbWl0IGZvciBtb2RidXMgcmVzcG9uc2VzXHJcblx0XHRcdGNvbnN0IG5ld1NpemUgPSBidFN0YXRlLnJlc3BvbnNlLmJ5dGVMZW5ndGggKyB2YWx1ZS5idWZmZXIuYnl0ZUxlbmd0aDtcclxuXHRcdFx0aWYgKG5ld1NpemUgPiBNQVhfUkVTUE9OU0VfU0laRSkge1xyXG5cdFx0XHRcdGxvZy53YXJuKFwiUmVzcG9uc2UgYnVmZmVyIHRvbyBsYXJnZSwgcmVzZXR0aW5nXCIpO1xyXG5cdFx0XHRcdGJ0U3RhdGUucmVzcG9uc2UgPSB2YWx1ZS5idWZmZXIuc2xpY2UoKTtcclxuXHRcdFx0fSBlbHNlIHtcclxuXHRcdFx0XHRidFN0YXRlLnJlc3BvbnNlID0gYXJyYXlCdWZmZXJDb25jYXQoYnRTdGF0ZS5yZXNwb25zZSwgdmFsdWUuYnVmZmVyKTtcclxuXHRcdFx0fVxyXG5cdFx0fSBlbHNlIHtcclxuXHRcdFx0YnRTdGF0ZS5yZXNwb25zZSA9IHZhbHVlLmJ1ZmZlci5zbGljZSgpO1xyXG5cdFx0fVxyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFRoaXMgZnVuY3Rpb24gd2lsbCBzdWNjZWVkIG9ubHkgaWYgY2FsbGVkIGFzIGEgY29uc2VxdWVuY2Ugb2YgYSB1c2VyLWdlc3R1cmVcclxuICogRS5nLiBidXR0b24gY2xpY2suIFRoaXMgaXMgZHVlIHRvIEJsdWVUb290aCBBUEkgc2VjdXJpdHkgbW9kZWwuXHJcbiAqICovXHJcbmFzeW5jIGZ1bmN0aW9uIGJ0UGFpckRldmljZSgpIHtcclxuXHRidFN0YXRlLnN0YXRlID0gU3RhdGUuQ09OTkVDVElORztcclxuXHR2YXIgZm9yY2VTZWxlY3Rpb24gPSBidFN0YXRlLm9wdGlvbnNbXCJmb3JjZURldmljZVNlbGVjdGlvblwiXTtcclxuXHRsb2cuZGVidWcoXCJidFBhaXJEZXZpY2UoXCIgKyBmb3JjZVNlbGVjdGlvbiArIFwiKVwiKTtcclxuXHR0cnkge1xyXG5cdFx0aWYgKHR5cGVvZiAobmF2aWdhdG9yLmJsdWV0b290aD8uZ2V0QXZhaWxhYmlsaXR5KSA9PSBcImZ1bmN0aW9uXCIpIHtcclxuXHRcdFx0Y29uc3QgYXZhaWxhYmlsaXR5ID0gYXdhaXQgbmF2aWdhdG9yLmJsdWV0b290aC5nZXRBdmFpbGFiaWxpdHkoKTtcclxuXHRcdFx0aWYgKCFhdmFpbGFiaWxpdHkpIHtcclxuXHRcdFx0XHRsb2cuZXJyb3IoXCJCbHVldG9vdGggbm90IGF2YWlsYWJsZSBpbiBicm93c2VyLlwiKTtcclxuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJCcm93c2VyIGRvZXMgbm90IHByb3ZpZGUgYmx1ZXRvb3RoXCIpO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblx0XHR2YXIgZGV2aWNlID0gbnVsbDtcclxuXHJcblx0XHQvLyBEbyB3ZSBhbHJlYWR5IGhhdmUgcGVybWlzc2lvbj9cclxuXHRcdGlmICh0eXBlb2YgKG5hdmlnYXRvci5ibHVldG9vdGg/LmdldERldmljZXMpID09IFwiZnVuY3Rpb25cIlxyXG5cdFx0XHQmJiAhZm9yY2VTZWxlY3Rpb24pIHtcclxuXHRcdFx0Y29uc3QgYXZhaWxhYmxlRGV2aWNlcyA9IGF3YWl0IG5hdmlnYXRvci5ibHVldG9vdGguZ2V0RGV2aWNlcygpO1xyXG5cdFx0XHRhdmFpbGFibGVEZXZpY2VzLmZvckVhY2goZnVuY3Rpb24gKGRldikge1xyXG5cdFx0XHRcdGxvZy5kZWJ1ZyhcIkZvdW5kIGF1dGhvcml6ZWQgZGV2aWNlIDpcIiArIGRldi5uYW1lKTtcclxuXHRcdFx0XHRpZiAoZGV2Lm5hbWUuc3RhcnRzV2l0aChcIk1TQ1wiKSlcclxuXHRcdFx0XHRcdGRldmljZSA9IGRldjtcclxuXHRcdFx0fSk7XHJcblx0XHRcdGxvZy5kZWJ1ZyhcIm5hdmlnYXRvci5ibHVldG9vdGguZ2V0RGV2aWNlcygpPVwiICsgZGV2aWNlKTtcclxuXHRcdH1cclxuXHRcdC8vIElmIG5vdCwgcmVxdWVzdCBmcm9tIHVzZXJcclxuXHRcdGlmIChkZXZpY2UgPT0gbnVsbCkge1xyXG5cdFx0XHRkZXZpY2UgPSBhd2FpdCBuYXZpZ2F0b3IuYmx1ZXRvb3RoXHJcblx0XHRcdFx0LnJlcXVlc3REZXZpY2Uoe1xyXG5cdFx0XHRcdFx0YWNjZXB0QWxsRGV2aWNlczogZmFsc2UsXHJcblx0XHRcdFx0XHRmaWx0ZXJzOiBbeyBuYW1lUHJlZml4OiBcIk1TQ1wiIH1dLFxyXG5cdFx0XHRcdFx0b3B0aW9uYWxTZXJ2aWNlczogW0JsdWVUb290aE1TQy5TZXJ2aWNlVXVpZF1cclxuXHRcdFx0XHR9KTtcclxuXHRcdH1cclxuXHRcdGJ0U3RhdGUuYnREZXZpY2UgPSBkZXZpY2U7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuREVWSUNFX1BBSVJFRDtcclxuXHRcdGxvZy5pbmZvKFwiQmx1ZXRvb3RoIGRldmljZSBcIiArIGRldmljZS5uYW1lICsgXCIgY29ubmVjdGVkLlwiKTtcclxuXHRcdGF3YWl0IHV0aWxzLnNsZWVwKDUwMCk7XHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy53YXJuKFwiKiogZXJyb3Igd2hpbGUgY29ubmVjdGluZzogXCIgKyBlcnIubWVzc2FnZSk7XHJcblx0XHRidFN0YXRlLmJ0U2VydmljZSA9IG51bGw7XHJcblx0XHRpZiAoYnRTdGF0ZS5jaGFyUmVhZCAhPSBudWxsKSB7XHJcblx0XHRcdHRyeSB7XHJcblx0XHRcdFx0YnRTdGF0ZS5jaGFyUmVhZC5zdG9wTm90aWZpY2F0aW9ucygpO1xyXG5cdFx0XHR9IGNhdGNoIChlcnJvcikgeyAvKiB0aGUgaW50ZXJmYWNlIGlzIGJlaW5nIGNsb3NlZCBhbnl3YXkgKi8gfVxyXG5cdFx0fVxyXG5cdFx0YnRTdGF0ZS5jaGFyUmVhZCA9IG51bGw7XHJcblx0XHRidFN0YXRlLmNoYXJXcml0ZSA9IG51bGw7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuRVJST1I7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wiZXhjZXB0aW9uc1wiXSsrO1xyXG5cdH1cclxufVxyXG5cclxuYXN5bmMgZnVuY3Rpb24gZmFrZVBhaXJEZXZpY2UoKSB7XHJcblx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkNPTk5FQ1RJTkc7XHJcblx0dmFyIGZvcmNlU2VsZWN0aW9uID0gYnRTdGF0ZS5vcHRpb25zW1wiZm9yY2VEZXZpY2VTZWxlY3Rpb25cIl07XHJcblx0bG9nLmRlYnVnKFwiZmFrZVBhaXJEZXZpY2UoXCIgKyBmb3JjZVNlbGVjdGlvbiArIFwiKVwiKTtcclxuXHR0cnkge1xyXG5cdFx0dmFyIGRldmljZSA9IHsgbmFtZTogXCJGYWtlQlREZXZpY2VcIiwgZ2F0dDogeyBjb25uZWN0ZWQ6IHRydWUgfSB9O1xyXG5cdFx0YnRTdGF0ZS5idERldmljZSA9IGRldmljZTtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5ERVZJQ0VfUEFJUkVEO1xyXG5cdFx0bG9nLmluZm8oXCJCbHVldG9vdGggZGV2aWNlIFwiICsgZGV2aWNlLm5hbWUgKyBcIiBjb25uZWN0ZWQuXCIpO1xyXG5cdFx0YXdhaXQgdXRpbHMuc2xlZXAoNTApO1xyXG5cdH1cclxuXHRjYXRjaCAoZXJyKSB7XHJcblx0XHRsb2cud2FybihcIioqIGVycm9yIHdoaWxlIGNvbm5lY3Rpbmc6IFwiICsgZXJyLm1lc3NhZ2UpO1xyXG5cdFx0YnRTdGF0ZS5idFNlcnZpY2UgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5jaGFyUmVhZCA9IG51bGw7XHJcblx0XHRidFN0YXRlLmNoYXJXcml0ZSA9IG51bGw7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuRVJST1I7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wiZXhjZXB0aW9uc1wiXSsrO1xyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIE9uY2UgdGhlIGRldmljZSBpcyBhdmFpbGFibGUsIGluaXRpYWxpemUgdGhlIHNlcnZpY2UgYW5kIHRoZSAyIGNoYXJhY3RlcmlzdGljcyBuZWVkZWQuXHJcbiAqICovXHJcbmFzeW5jIGZ1bmN0aW9uIGJ0U3Vic2NyaWJlKCkge1xyXG5cdHRyeSB7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuU1VCU0NSSUJJTkc7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wic3ViY3JpYmVzXCJdKys7XHJcblx0XHRsZXQgZGV2aWNlID0gYnRTdGF0ZS5idERldmljZTtcclxuXHRcdGxldCBzZXJ2ZXIgPSBudWxsO1xyXG5cclxuXHRcdGlmICghZGV2aWNlPy5nYXR0Py5jb25uZWN0ZWQpIHtcclxuXHRcdFx0bG9nLmRlYnVnKGBDb25uZWN0aW5nIHRvIEdBVFQgU2VydmVyIG9uICR7ZGV2aWNlLm5hbWV9Li4uYCk7XHJcblx0XHRcdGRldmljZS5hZGRFdmVudExpc3RlbmVyKFwiZ2F0dHNlcnZlcmRpc2Nvbm5lY3RlZFwiLCBvbkRpc2Nvbm5lY3RlZCk7XHJcblx0XHRcdHRyeSB7XHJcblx0XHRcdFx0aWYgKGJ0U3RhdGUuYnRTZXJ2aWNlPy5jb25uZWN0ZWQpIHtcclxuXHRcdFx0XHRcdGJ0U3RhdGUuYnRTZXJ2aWNlLmRpc2Nvbm5lY3QoKTtcclxuXHRcdFx0XHRcdGJ0U3RhdGUuYnRTZXJ2aWNlID0gbnVsbDtcclxuXHRcdFx0XHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMCk7XHJcblx0XHRcdFx0fVxyXG5cdFx0XHR9IGNhdGNoIChlcnIpIHsgLyogdGhlIHNlcnZpY2UgaXMgcmVwbGFjZWQgYmVsb3cgKi8gfVxyXG5cclxuXHRcdFx0c2VydmVyID0gYXdhaXQgZGV2aWNlLmdhdHQuY29ubmVjdCgpO1xyXG5cdFx0XHRsb2cuZGVidWcoXCI+IEZvdW5kIEdBVFQgc2VydmVyXCIpO1xyXG5cdFx0fVxyXG5cdFx0ZWxzZSB7XHJcblx0XHRcdGxvZy5kZWJ1ZyhcIkdBVFQgYWxyZWFkeSBjb25uZWN0ZWRcIik7XHJcblx0XHRcdHNlcnZlciA9IGRldmljZS5nYXR0O1xyXG5cdFx0fVxyXG5cclxuXHRcdGJ0U3RhdGUuYnRTZXJ2aWNlID0gYXdhaXQgc2VydmVyLmdldFByaW1hcnlTZXJ2aWNlKEJsdWVUb290aE1TQy5TZXJ2aWNlVXVpZCk7XHJcblx0XHRpZiAoYnRTdGF0ZS5idFNlcnZpY2UgPT0gbnVsbClcclxuXHRcdFx0dGhyb3cgbmV3IEVycm9yKFwiR0FUVCBTZXJ2aWNlIHJlcXVlc3QgZmFpbGVkXCIpO1xyXG5cdFx0bG9nLmRlYnVnKFwiPiBGb3VuZCBTZXJpYWwgc2VydmljZVwiKTtcclxuXHRcdGJ0U3RhdGUuY2hhcldyaXRlID0gYXdhaXQgYnRTdGF0ZS5idFNlcnZpY2UuZ2V0Q2hhcmFjdGVyaXN0aWMoQmx1ZVRvb3RoTVNDLk1vZGJ1c1JlcXVlc3RVdWlkKTtcclxuXHRcdGxvZy5kZWJ1ZyhcIj4gRm91bmQgd3JpdGUgY2hhcmFjdGVyaXN0aWNcIik7XHJcblx0XHRidFN0YXRlLmNoYXJSZWFkID0gYXdhaXQgYnRTdGF0ZS5idFNlcnZpY2UuZ2V0Q2hhcmFjdGVyaXN0aWMoQmx1ZVRvb3RoTVNDLk1vZGJ1c0Fuc3dlclV1aWQpO1xyXG5cdFx0bG9nLmRlYnVnKFwiPiBGb3VuZCByZWFkIGNoYXJhY3RlcmlzdGljXCIpO1xyXG5cdFx0YnRTdGF0ZS5yZXNwb25zZSA9IG51bGw7XHJcblx0XHRidFN0YXRlLmNoYXJSZWFkLmFkZEV2ZW50TGlzdGVuZXIoXCJjaGFyYWN0ZXJpc3RpY3ZhbHVlY2hhbmdlZFwiLCBoYW5kbGVOb3RpZmljYXRpb25zKTtcclxuXHRcdC8vIEEgcmVqZWN0aW9uIG1lYW5zIHRoYXQgbm8gYW5zd2VyIGNhbiBiZSByZWNlaXZlZCA6IHJldHJ5IHRoZSBzdWJzY3JpcHRpb24uXHJcblx0XHQvLyBTb21lIGJyb3dzZXJzIG5ldmVyIHNldHRsZSB0aGlzIHByb21pc2UgOiBjYXJyeSBvbiBhZnRlciBhIGRlbGF5LCBhcyBiZWZvcmUuXHJcblx0XHRhd2FpdCBQcm9taXNlLnJhY2UoW2J0U3RhdGUuY2hhclJlYWQuc3RhcnROb3RpZmljYXRpb25zKCksIHV0aWxzLnNsZWVwKE5PVElGSUNBVElPTlNfVElNRU9VVF9NUyldKTtcclxuXHRcdGxvZy5pbmZvKFwiPiBCbHVldG9vdGggaW50ZXJmYWNlcyByZWFkeS5cIik7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wibGFzdF9jb25uZWN0XCJdID0gbmV3IERhdGUoKS50b0lTT1N0cmluZygpO1xyXG5cdFx0YXdhaXQgdXRpbHMuc2xlZXAoNTApO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLk1FVEVSX0lOSVQ7XHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy53YXJuKFwiKiogZXJyb3Igd2hpbGUgc3Vic2NyaWJpbmc6IFwiICsgZXJyLm1lc3NhZ2UpO1xyXG5cdFx0aWYgKGJ0U3RhdGUuY2hhclJlYWQgIT0gbnVsbCkge1xyXG5cdFx0XHR0cnkge1xyXG5cdFx0XHRcdGlmIChidFN0YXRlLmJ0RGV2aWNlPy5nYXR0Py5jb25uZWN0ZWQpIHtcclxuXHRcdFx0XHRcdGJ0U3RhdGUuY2hhclJlYWQuc3RvcE5vdGlmaWNhdGlvbnMoKTtcclxuXHRcdFx0XHR9XHJcblx0XHRcdFx0YnRTdGF0ZS5idERldmljZT8uZ2F0dC5kaXNjb25uZWN0KCk7XHJcblx0XHRcdH0gY2F0Y2ggKGVycm9yKSB7IC8qIHRoZSBpbnRlcmZhY2UgaXMgYmVpbmcgY2xvc2VkIGFueXdheSAqLyB9XHJcblx0XHR9XHJcblx0XHRidFN0YXRlLmNoYXJSZWFkID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuY2hhcldyaXRlID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5ERVZJQ0VfUEFJUkVEO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImV4Y2VwdGlvbnNcIl0rKztcclxuXHR9XHJcbn1cclxuXHJcbmFzeW5jIGZ1bmN0aW9uIGZha2VTdWJzY3JpYmUoKSB7XHJcblx0dHJ5IHtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5TVUJTQ1JJQklORztcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJzdWJjcmliZXNcIl0rKztcclxuXHRcdGxldCBkZXZpY2UgPSBidFN0YXRlLmJ0RGV2aWNlO1xyXG5cclxuXHRcdGlmICghZGV2aWNlPy5nYXR0Py5jb25uZWN0ZWQpIHtcclxuXHRcdFx0bG9nLmRlYnVnKGBDb25uZWN0aW5nIHRvIEdBVFQgU2VydmVyIG9uICR7ZGV2aWNlLm5hbWV9Li4uYCk7XHJcblx0XHRcdGRldmljZVtcImdhdHRcIl1bXCJjb25uZWN0ZWRcIl0gPSB0cnVlO1xyXG5cdFx0XHRsb2cuZGVidWcoXCI+IEZvdW5kIEdBVFQgc2VydmVyXCIpO1xyXG5cdFx0fVxyXG5cdFx0ZWxzZSB7XHJcblx0XHRcdGxvZy5kZWJ1ZyhcIkdBVFQgYWxyZWFkeSBjb25uZWN0ZWRcIik7XHJcblx0XHR9XHJcblxyXG5cdFx0YnRTdGF0ZS5idFNlcnZpY2UgPSB7fTtcclxuXHRcdGxvZy5kZWJ1ZyhcIj4gRm91bmQgU2VyaWFsIHNlcnZpY2VcIik7XHJcblx0XHRidFN0YXRlLmNoYXJXcml0ZSA9IHt9O1xyXG5cdFx0bG9nLmRlYnVnKFwiPiBGb3VuZCB3cml0ZSBjaGFyYWN0ZXJpc3RpY1wiKTtcclxuXHRcdGJ0U3RhdGUuY2hhclJlYWQgPSB7fTtcclxuXHRcdGxvZy5kZWJ1ZyhcIj4gRm91bmQgcmVhZCBjaGFyYWN0ZXJpc3RpY1wiKTtcclxuXHRcdGJ0U3RhdGUucmVzcG9uc2UgPSBudWxsO1xyXG5cdFx0bG9nLmluZm8oXCI+IEJsdWV0b290aCBpbnRlcmZhY2VzIHJlYWR5LlwiKTtcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJsYXN0X2Nvbm5lY3RcIl0gPSBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCk7XHJcblx0XHRhd2FpdCB1dGlscy5zbGVlcCgxMCk7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuTUVURVJfSU5JVDtcclxuXHR9XHJcblx0Y2F0Y2ggKGVycikge1xyXG5cdFx0bG9nLndhcm4oXCIqKiBlcnJvciB3aGlsZSBzdWJzY3JpYmluZzogXCIgKyBlcnIubWVzc2FnZSk7XHJcblx0XHRidFN0YXRlLmNoYXJSZWFkID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuY2hhcldyaXRlID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5ERVZJQ0VfUEFJUkVEO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImV4Y2VwdGlvbnNcIl0rKztcclxuXHR9XHJcbn1cclxuXHJcblxyXG4vKipcclxuICogV2hlbiBpZGxlLCB0aGlzIGZ1bmN0aW9uIGlzIGNhbGxlZFxyXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gdHJ1ZSBpZiB0aGUgc3RhdGUgb2YgdGhlIG1ldGVyIHdhcyByZWFkXHJcbiAqICovXHJcbmFzeW5jIGZ1bmN0aW9uIHJlZnJlc2goKSB7XHJcblx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkJVU1k7XHJcblx0dHJ5IHtcclxuXHRcdC8vIENoZWNrIHRoZSBtb2RlIGZpcnN0XHJcblx0XHR2YXIgbW9kZSA9IGF3YWl0IHNlbmVjYU1TQy5nZXRDdXJyZW50TW9kZSgpO1xyXG5cclxuXHRcdGlmIChtb2RlICE9IENvbW1hbmRUeXBlLk5PTkVfVU5LTk9XTikge1xyXG5cdFx0XHRidFN0YXRlLm1ldGVyLm1vZGUgPSBtb2RlO1xyXG5cclxuXHRcdFx0aWYgKGJ0U3RhdGUubWV0ZXIuaXNHZW5lcmF0aW9uKCkpIHtcclxuXHRcdFx0XHR2YXIgc2V0cG9pbnRzID0gYXdhaXQgc2VuZWNhTVNDLmdldFNldHBvaW50cyhidFN0YXRlLm1ldGVyLm1vZGUpO1xyXG5cdFx0XHRcdGJ0U3RhdGUubGFzdFNldHBvaW50ID0gc2V0cG9pbnRzO1xyXG5cdFx0XHR9XHJcblxyXG5cdFx0XHRpZiAoYnRTdGF0ZS5tZXRlci5pc01lYXN1cmVtZW50KCkpIHtcclxuXHRcdFx0XHR2YXIgbWVhcyA9IGF3YWl0IHNlbmVjYU1TQy5nZXRNZWFzdXJlcyhidFN0YXRlLm1ldGVyLm1vZGUpO1xyXG5cdFx0XHRcdGJ0U3RhdGUubGFzdE1lYXN1cmUgPSBtZWFzO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblxyXG5cdFx0Ly8gUmVmcmVzaCBiYXR0ZXJ5IHN0YXR1cyByZWd1bGFybHkgKGV2ZXJ5IDEwIHJlZnJlc2ggY3ljbGVzIHRvIGF2b2lkIGV4Y2Vzc2l2ZSBjb21tdW5pY2F0aW9uKVxyXG5cdFx0aWYgKCFidFN0YXRlLmJhdHRlcnlSZWZyZXNoQ291bnRlcikge1xyXG5cdFx0XHRidFN0YXRlLmJhdHRlcnlSZWZyZXNoQ291bnRlciA9IDA7XHJcblx0XHR9XHJcblx0XHRidFN0YXRlLmJhdHRlcnlSZWZyZXNoQ291bnRlcisrO1xyXG5cclxuXHRcdGlmIChidFN0YXRlLmJhdHRlcnlSZWZyZXNoQ291bnRlciA+PSAxMCkge1xyXG5cdFx0XHRidFN0YXRlLm1ldGVyLmJhdHRlcnkgPSBhd2FpdCBzZW5lY2FNU0MuZ2V0QmF0dGVyeVZvbHRhZ2UoKTtcclxuXHRcdFx0bG9nLmRlYnVnKFwiXFx0XFx0QmF0dGVyeSByZWZyZXNoZWQ6IFwiICsgYnRTdGF0ZS5tZXRlci5iYXR0ZXJ5ICsgXCJWXCIpO1xyXG5cdFx0XHRidFN0YXRlLmJhdHRlcnlSZWZyZXNoQ291bnRlciA9IDA7XHJcblx0XHRcdGJ0U3RhdGUub3B0aW9uc0NoYW5nZWQgPSB0cnVlOyAvLyB0aGUgb3B0aW9ucyBjYW4gYWxzbyBiZSBjaGFuZ2VkIG9uIHRoZSBtZXRlciBpdHNlbGZcclxuXHRcdH1cclxuXHJcblx0XHQvLyBSZWFkIGxhc3QgOiB0aGUgbWV0ZXIgYXBwbGllcyBhIGNoYW5nZSBvZiBpdHMgb3B0aW9ucyBhZnRlciBpdCBoYXMgYW5zd2VyZWQgdGhlIGNvbW1hbmRcclxuXHRcdGlmIChidFN0YXRlLm9wdGlvbnNDaGFuZ2VkKSB7XHJcblx0XHRcdGJ0U3RhdGUubWV0ZXIuZXJyb3JCZWVwID0gYXdhaXQgc2VuZWNhTVNDLmdldEVycm9yQmVlcCgpO1xyXG5cdFx0XHRsb2cuZGVidWcoXCJcXHRcXHRFcnJvciBiZWVwIHJlZnJlc2hlZDogXCIgKyBidFN0YXRlLm1ldGVyLmVycm9yQmVlcCk7XHJcblx0XHRcdGJ0U3RhdGUub3B0aW9uc0NoYW5nZWQgPSBmYWxzZTtcclxuXHRcdH1cclxuXHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRGaW5pc2hlZCByZWZyZXNoaW5nIGN1cnJlbnQgc3RhdGVcIik7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuSURMRTtcclxuXHRcdHJldHVybiB0cnVlO1xyXG5cdH1cclxuXHRjYXRjaCAoZXJyKSB7XHJcblx0XHRsb2cud2FybihcIkVycm9yIHdoaWxlIHJlZnJlc2hpbmcgbWVhc3VyZVwiICsgZXJyKTtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5ERVZJQ0VfUEFJUkVEO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImV4Y2VwdGlvbnNcIl0rKztcclxuXHRcdGlmIChlcnIgaW5zdGFuY2VvZiBtb2RidXMuTW9kYnVzRXJyb3IpXHJcblx0XHRcdGJ0U3RhdGUuc3RhdHNbXCJtb2RidXNfZXJyb3JzXCJdKys7XHJcblx0XHRyZXR1cm4gZmFsc2U7XHJcblx0fVxyXG59XHJcblxyXG5mdW5jdGlvbiBTZXRTaW11bGF0aW9uKHZhbHVlKSB7XHJcblx0c2ltdWxhdGlvbiA9IHZhbHVlO1xyXG59XHJcblxyXG5tb2R1bGUuZXhwb3J0cyA9IHsgc3RhdGVNYWNoaW5lLCBTZW5kQW5kUmVzcG9uc2UsIFNldFNpbXVsYXRpb24sIGhhbmRsZU5vdGlmaWNhdGlvbnMsIGZha2VSZXNwb25zZSwgUkVTUE9OU0VfVElNRU9VVF9NUyB9OyIsICIvKlxyXG4gKiBUaGlzIGZpbGUgY29udGFpbnMgdGhlIHB1YmxpYyBBUEkgb2YgdGhlIG1ldGVyLCBpLmUuIHRoZSBmdW5jdGlvbnMgZGVzaWduZWRcclxuICogdG8gYmUgY2FsbGVkIGZyb20gdGhpcmQgcGFydHkgY29kZS5cclxuICogMS0gUGFpcigpIDogYm9vbFxyXG4gKiAyLSBFeGVjdXRlKENvbW1hbmQpIDogYm9vbCArIEpTT04gdmVyc2lvblxyXG4gKiAzLSBTdG9wKCkgOiBib29sXHJcbiAqIDQtIEdldFN0YXRlKCkgOiBhcnJheSArIEpTT04gdmVyc2lvblxyXG4gKiA1LSBTaW1wbGVFeGVjdXRlKENvbW1hbmQpIDogcmV0dXJucyB0aGUgdXBkYXRlZCBtZWFzdXJlbWVudCBvciBudWxsXHJcbiAqL1xyXG5cclxudmFyIENvbW1hbmRSZXN1bHQgPSByZXF1aXJlKFwiLi9jbGFzc2VzL0NvbW1hbmRSZXN1bHRcIik7XHJcbnZhciBBUElTdGF0ZSA9IHJlcXVpcmUoXCIuL2NsYXNzZXMvQVBJU3RhdGVcIik7XHJcbnZhciBjb25zdGFudHMgPSByZXF1aXJlKFwiLi9jb25zdGFudHNcIik7XHJcbnZhciBibHVldG9vdGggPSByZXF1aXJlKFwiLi9ibHVldG9vdGhcIik7XHJcbnZhciB1dGlscyA9IHJlcXVpcmUoXCIuL3V0aWxzXCIpO1xyXG52YXIgbG9nID0gcmVxdWlyZShcImxvZ2xldmVsXCIpO1xyXG52YXIgbWV0ZXJBcGkgPSByZXF1aXJlKFwiLi9tZXRlckFwaVwiKTtcclxuXHJcbnZhciBidFN0YXRlID0gQVBJU3RhdGUuYnRTdGF0ZTtcclxudmFyIFN0YXRlID0gY29uc3RhbnRzLlN0YXRlO1xyXG5cclxuLyoqXHJcbiAqIFJldHVybnMgYSBjb3B5IG9mIHRoZSBjdXJyZW50IHN0YXRlXHJcbiAqIEByZXR1cm5zIHthcnJheX0gc3RhdHVzIG9mIG1ldGVyXHJcbiAqL1xyXG5hc3luYyBmdW5jdGlvbiBHZXRTdGF0ZSgpIHtcclxuXHRsZXQgcmVhZHkgPSBmYWxzZTtcclxuXHRsZXQgaW5pdGlhbGl6aW5nID0gZmFsc2U7XHJcblx0c3dpdGNoIChidFN0YXRlLnN0YXRlKSB7XHJcblx0Ly8gU3RhdGVzIHJlcXVpcmluZyB1c2VyIGlucHV0XHJcblx0Y2FzZSBTdGF0ZS5FUlJPUjpcclxuXHRjYXNlIFN0YXRlLlNUT1BQRUQ6XHJcblx0Y2FzZSBTdGF0ZS5OT1RfQ09OTkVDVEVEOlxyXG5cdFx0cmVhZHkgPSBmYWxzZTtcclxuXHRcdGluaXRpYWxpemluZyA9IGZhbHNlO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5CVVNZOlxyXG5cdGNhc2UgU3RhdGUuSURMRTpcclxuXHRcdHJlYWR5ID0gdHJ1ZTtcclxuXHRcdGluaXRpYWxpemluZyA9IGZhbHNlO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5DT05ORUNUSU5HOlxyXG5cdGNhc2UgU3RhdGUuREVWSUNFX1BBSVJFRDpcclxuXHRjYXNlIFN0YXRlLk1FVEVSX0lOSVQ6XHJcblx0Y2FzZSBTdGF0ZS5NRVRFUl9JTklUSUFMSVpJTkc6XHJcblx0Y2FzZSBTdGF0ZS5TVUJTQ1JJQklORzpcclxuXHRcdGluaXRpYWxpemluZyA9IHRydWU7XHJcblx0XHRyZWFkeSA9IGZhbHNlO1xyXG5cdFx0YnJlYWs7XHJcblx0ZGVmYXVsdDpcclxuXHRcdHJlYWR5ID0gZmFsc2U7XHJcblx0XHRpbml0aWFsaXppbmcgPSBmYWxzZTtcclxuXHR9XHJcblx0cmV0dXJuIHtcclxuXHRcdFwibGFzdFNldHBvaW50XCI6IGJ0U3RhdGUubGFzdFNldHBvaW50LFxyXG5cdFx0XCJsYXN0TWVhc3VyZVwiOiBidFN0YXRlLmxhc3RNZWFzdXJlLFxyXG5cdFx0XCJkZXZpY2VOYW1lXCI6IGJ0U3RhdGUuYnREZXZpY2UgPyBidFN0YXRlLmJ0RGV2aWNlLm5hbWUgOiBcIlwiLFxyXG5cdFx0XCJkZXZpY2VTZXJpYWxcIjogYnRTdGF0ZS5tZXRlcj8uc2VyaWFsLFxyXG5cdFx0XCJkZXZpY2VGaXJtd2FyZVwiOiBidFN0YXRlLm1ldGVyPy5maXJtd2FyZSxcclxuXHRcdFwic3RhdHNcIjogYnRTdGF0ZS5zdGF0cyxcclxuXHRcdFwiZGV2aWNlTW9kZVwiOiBidFN0YXRlLm1ldGVyPy5tb2RlLFxyXG5cdFx0XCJzdGF0dXNcIjogYnRTdGF0ZS5zdGF0ZSxcclxuXHRcdFwiYmF0dGVyeUxldmVsXCI6IGJ0U3RhdGUubWV0ZXI/LmJhdHRlcnksXHJcblx0XHRcImVycm9yQmVlcFwiOiBidFN0YXRlLm1ldGVyPy5lcnJvckJlZXAgPz8gbnVsbCxcclxuXHRcdFwicmVhZHlcIjogcmVhZHksXHJcblx0XHRcImluaXRpYWxpemluZ1wiOiBpbml0aWFsaXppbmdcclxuXHR9O1xyXG59XHJcblxyXG4vKipcclxuICogUHJvdmlkZWQgZm9yIGNvbXBhdGliaWxpdHkgd2l0aCBCbGF6b3JcclxuICogQHJldHVybnMge3N0cmluZ30gSlNPTiBzdGF0ZSBvYmplY3RcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIEdldFN0YXRlSlNPTigpIHtcclxuXHRyZXR1cm4gSlNPTi5zdHJpbmdpZnkoYXdhaXQgR2V0U3RhdGUoKSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBFeGVjdXRlIGNvbW1hbmQgd2l0aCBzZXRwb2ludHMsIEpTT04gdmVyc2lvblxyXG4gKiBAcGFyYW0ge3N0cmluZ30ganNvbkNvbW1hbmQgdGhlIGNvbW1hbmQgdG8gZXhlY3V0ZVxyXG4gKiBAcmV0dXJucyB7c3RyaW5nfSBKU09OIGNvbW1hbmQgb2JqZWN0XHJcbiAqL1xyXG5hc3luYyBmdW5jdGlvbiBFeGVjdXRlSlNPTihqc29uQ29tbWFuZCkge1xyXG5cdGxldCBjb21tYW5kID0gSlNPTi5wYXJzZShqc29uQ29tbWFuZCk7XHJcblx0Ly8gZGVzZXJpYWxpemVkIG9iamVjdCBoYXMgbG9zdCBpdHMgbWV0aG9kcywgbGV0J3MgcmVjcmVhdGUgYSBjb21wbGV0ZSBvbmUuXHJcblx0bGV0IGNvbW1hbmQyID0gbWV0ZXJBcGkuQ29tbWFuZC5DcmVhdGVUd29TUChjb21tYW5kLnR5cGUsIGNvbW1hbmQuc2V0cG9pbnQsIGNvbW1hbmQuc2V0cG9pbnQyKTtcclxuXHRyZXR1cm4gSlNPTi5zdHJpbmdpZnkoYXdhaXQgRXhlY3V0ZShjb21tYW5kMikpO1xyXG59XHJcblxyXG5hc3luYyBmdW5jdGlvbiBTaW1wbGVFeGVjdXRlSlNPTihqc29uQ29tbWFuZCkge1xyXG5cdGxldCBjb21tYW5kID0gSlNPTi5wYXJzZShqc29uQ29tbWFuZCk7XHJcblx0Ly8gZGVzZXJpYWxpemVkIG9iamVjdCBoYXMgbG9zdCBpdHMgbWV0aG9kcywgbGV0J3MgcmVjcmVhdGUgYSBjb21wbGV0ZSBvbmUuXHJcblx0bGV0IGNvbW1hbmQyID0gbWV0ZXJBcGkuQ29tbWFuZC5DcmVhdGVUd29TUChjb21tYW5kLnR5cGUsIGNvbW1hbmQuc2V0cG9pbnQsIGNvbW1hbmQuc2V0cG9pbnQyKTtcclxuXHRyZXR1cm4gSlNPTi5zdHJpbmdpZnkoYXdhaXQgU2ltcGxlRXhlY3V0ZShjb21tYW5kMikpO1xyXG59XHJcblxyXG4vKipcclxuICogRXhlY3V0ZSBhIGNvbW1hbmQgYW5kIHJldHVybnMgdGhlIG1lYXN1cmVtZW50IG9yIHNldHBvaW50IHdpdGggZXJyb3IgZmxhZyBhbmQgbWVzc2FnZVxyXG4gKiBAcGFyYW0ge0NvbW1hbmR9IGNvbW1hbmRcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIFNpbXBsZUV4ZWN1dGUoY29tbWFuZCkge1xyXG5cdGNvbnN0IFNJTVBMRV9FWEVDVVRFX1RJTUVPVVRfUyA9IDU7XHJcblx0dmFyIGNyID0gbmV3IENvbW1hbmRSZXN1bHQoKTtcclxuXHJcblx0bG9nLmluZm8oXCJTaW1wbGVFeGVjdXRlIGNhbGxlZC4uLlwiKTtcclxuXHJcblx0aWYgKGNvbW1hbmQgPT0gbnVsbCkge1xyXG5cdFx0Y3Iuc3VjY2VzcyA9IGZhbHNlO1xyXG5cdFx0Y3IubWVzc2FnZSA9IFwiSW52YWxpZCBjb21tYW5kXCI7XHJcblx0XHRyZXR1cm4gY3I7XHJcblx0fVxyXG5cclxuXHRjb21tYW5kLnBlbmRpbmcgPSB0cnVlOyAvLyBJbiBjYXNlIGNhbGxlciBkb2VzIG5vdCBzZXQgcGVuZGluZyBmbGFnXHJcblxyXG5cdC8vIEZhaWwgaW1tZWRpYXRlbHkgaWYgbm90IHBhaXJlZC5cclxuXHRpZiAoIWJ0U3RhdGUuc3RhcnRlZCkge1xyXG5cdFx0Y3Iuc3VjY2VzcyA9IGZhbHNlO1xyXG5cdFx0Y3IubWVzc2FnZSA9IFwiRGV2aWNlIGlzIG5vdCBwYWlyZWRcIjtcclxuXHRcdGxvZy53YXJuKGNyLm1lc3NhZ2UpO1xyXG5cdFx0cmV0dXJuIGNyO1xyXG5cdH1cclxuXHJcblx0Ly8gQW5vdGhlciBjb21tYW5kIG1heSBiZSBwZW5kaW5nLlxyXG5cdGlmIChidFN0YXRlLmNvbW1hbmQgIT0gbnVsbCAmJiBidFN0YXRlLmNvbW1hbmQucGVuZGluZykge1xyXG5cdFx0Y3Iuc3VjY2VzcyA9IGZhbHNlO1xyXG5cdFx0Y3IubWVzc2FnZSA9IFwiQW5vdGhlciBjb21tYW5kIGlzIHBlbmRpbmdcIjtcclxuXHRcdGxvZy53YXJuKGNyLm1lc3NhZ2UpO1xyXG5cdFx0cmV0dXJuIGNyO1xyXG5cdH1cclxuXHJcblx0Ly8gV2FpdCBmb3IgY29tcGxldGlvbiBvZiB0aGUgY29tbWFuZCwgb3IgaGFsdCBvZiB0aGUgc3RhdGUgbWFjaGluZVxyXG5cdGJ0U3RhdGUuY29tbWFuZCA9IGNvbW1hbmQ7XHJcblx0aWYgKGNvbW1hbmQgIT0gbnVsbCkge1xyXG5cdFx0YXdhaXQgdXRpbHMud2FpdEZvclRpbWVvdXQoKCkgPT4gIWNvbW1hbmQucGVuZGluZyB8fCBidFN0YXRlLnN0YXRlID09IFN0YXRlLlNUT1BQRUQsIFNJTVBMRV9FWEVDVVRFX1RJTUVPVVRfUyk7XHJcblx0fVxyXG5cclxuXHQvLyBDaGVjayBpZiBlcnJvciBvciB0aW1lb3V0c1xyXG5cdGlmIChjb21tYW5kLmVycm9yIHx8IGNvbW1hbmQucGVuZGluZykge1xyXG5cdFx0Y3Iuc3VjY2VzcyA9IGZhbHNlO1xyXG5cdFx0Y3IubWVzc2FnZSA9IFwiRXJyb3Igd2hpbGUgZXhlY3V0aW5nIHRoZSBjb21tYW5kLlwiO1xyXG5cdFx0bG9nLndhcm4oY3IubWVzc2FnZSk7XHJcblxyXG5cdFx0Ly8gUmVzZXQgdGhlIGFjdGl2ZSBjb21tYW5kLCB1bmxlc3MgYW5vdGhlciBvbmUgdG9vayBpdHMgcGxhY2VcclxuXHRcdGlmIChidFN0YXRlLmNvbW1hbmQgPT09IGNvbW1hbmQpIHtcclxuXHRcdFx0YnRTdGF0ZS5jb21tYW5kID0gbnVsbDtcclxuXHRcdH1cclxuXHRcdHJldHVybiBjcjtcclxuXHR9XHJcblxyXG5cdC8vIFN0YXRlIGlzIHVwZGF0ZWQgYnkgZXhlY3V0ZSBjb21tYW5kLCBzbyB3ZSBjYW4gdXNlIGJ0U3RhdGUgcmlnaHQgYXdheVxyXG5cdGlmICh1dGlscy5pc0dlbmVyYXRpb24oY29tbWFuZC50eXBlKSkge1xyXG5cdFx0Y3IudmFsdWUgPSBidFN0YXRlLmxhc3RTZXRwb2ludFtcIlZhbHVlXCJdO1xyXG5cdFx0Y3IudW5pdCA9IGJ0U3RhdGUubGFzdFNldHBvaW50W1wiVW5pdFwiXTtcclxuXHR9XHJcblx0ZWxzZSBpZiAodXRpbHMuaXNNZWFzdXJlbWVudChjb21tYW5kLnR5cGUpKSB7XHJcblx0XHRjci52YWx1ZSA9IGJ0U3RhdGUubGFzdE1lYXN1cmVbXCJWYWx1ZVwiXTtcclxuXHRcdGNyLnVuaXQgPSBidFN0YXRlLmxhc3RNZWFzdXJlW1wiVW5pdFwiXTtcclxuXHRcdGNyLnNlY29uZGFyeV92YWx1ZSA9IGJ0U3RhdGUubGFzdE1lYXN1cmVbXCJTZWNvbmRhcnlWYWx1ZVwiXTtcclxuXHRcdGNyLnNlY29uZGFyeV91bml0ID0gYnRTdGF0ZS5sYXN0TWVhc3VyZVtcIlNlY29uZGFyeVVuaXRcIl07XHJcblx0fVxyXG5cdGVsc2Uge1xyXG5cdFx0Y3IudmFsdWUgPSAwLjA7IC8vIFNldHRpbmdzIGNvbW1hbmRzO1xyXG5cdH1cclxuXHJcblx0Y3Iuc3VjY2VzcyA9IHRydWU7XHJcblx0Y3IubWVzc2FnZSA9IFwiQ29tbWFuZCBleGVjdXRlZCBzdWNjZXNzZnVsbHlcIjtcclxuXHRyZXR1cm4gY3I7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBFeHRlcm5hbCBpbnRlcmZhY2UgdG8gcmVxdWlyZSBhIGNvbW1hbmQgdG8gYmUgZXhlY3V0ZWQuXHJcbiAqIFRoZSBibHVldG9vdGggZGV2aWNlIHBhaXJpbmcgd2luZG93IHdpbGwgb3BlbiBpZiBkZXZpY2UgaXMgbm90IGNvbm5lY3RlZC5cclxuICogVGhpcyBtYXkgZmFpbCBpZiBjYWxsZWQgb3V0c2lkZSBhIHVzZXIgZ2VzdHVyZS5cclxuICogQHBhcmFtIHtDb21tYW5kfSBjb21tYW5kXHJcbiAqL1xyXG5hc3luYyBmdW5jdGlvbiBFeGVjdXRlKGNvbW1hbmQpIHtcclxuXHRsb2cuaW5mbyhcIkV4ZWN1dGUgY2FsbGVkLi4uXCIpO1xyXG5cclxuXHRpZiAoY29tbWFuZCA9PSBudWxsKVxyXG5cdFx0cmV0dXJuIG51bGw7XHJcblxyXG5cdGNvbW1hbmQucGVuZGluZyA9IHRydWU7XHJcblxyXG5cdHZhciBjcHQgPSAwO1xyXG5cdHdoaWxlIChidFN0YXRlLmNvbW1hbmQgIT0gbnVsbCAmJiBidFN0YXRlLmNvbW1hbmQucGVuZGluZyAmJiBjcHQgPCAzMDApIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIldhaXRpbmcgZm9yIGN1cnJlbnQgY29tbWFuZCB0byBjb21wbGV0ZS4uLlwiKTtcclxuXHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMCk7XHJcblx0XHRjcHQrKztcclxuXHR9XHJcblxyXG5cdGxvZy5pbmZvKFwiU2V0dGluZyBuZXcgY29tbWFuZCA6XCIgKyBjb21tYW5kKTtcclxuXHRidFN0YXRlLmNvbW1hbmQgPSBjb21tYW5kO1xyXG5cclxuXHQvLyBTdGFydCB0aGUgcmVndWxhciBzdGF0ZSBtYWNoaW5lXHJcblx0aWYgKCFidFN0YXRlLnN0YXJ0ZWQpIHtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5OT1RfQ09OTkVDVEVEO1xyXG5cdFx0dHJ5IHtcclxuXHRcdFx0YXdhaXQgYmx1ZXRvb3RoLnN0YXRlTWFjaGluZSgpO1xyXG5cdFx0fSBjYXRjaCAoZXJyKSB7XHJcblx0XHRcdGxvZy5lcnJvcihcIkZhaWxlZCB0byBzdGFydCBzdGF0ZSBtYWNoaW5lOlwiLCBlcnIpO1xyXG5cdFx0XHRjb21tYW5kLmVycm9yID0gdHJ1ZTtcclxuXHRcdFx0Y29tbWFuZC5wZW5kaW5nID0gZmFsc2U7XHJcblx0XHRcdHJldHVybiBjb21tYW5kO1xyXG5cdFx0fVxyXG5cdH1cclxuXHJcblx0Ly8gV2FpdCBmb3IgY29tcGxldGlvbiBvZiB0aGUgY29tbWFuZCwgb3IgaGFsdCBvZiB0aGUgc3RhdGUgbWFjaGluZVxyXG5cdGlmIChjb21tYW5kICE9IG51bGwpIHtcclxuXHRcdGF3YWl0IHV0aWxzLndhaXRGb3IoKCkgPT4gIWNvbW1hbmQucGVuZGluZyB8fCBidFN0YXRlLnN0YXRlID09IFN0YXRlLlNUT1BQRUQpO1xyXG5cdH1cclxuXHJcblx0Ly8gUmV0dXJuIHRoZSBjb21tYW5kIG9iamVjdCByZXN1bHRcclxuXHRyZXR1cm4gY29tbWFuZDtcclxufVxyXG5cclxuLyoqXHJcbiAqIE1VU1QgQkUgQ0FMTEVEIEZST00gQSBVU0VSIEdFU1RVUkUgRVZFTlQgSEFORExFUlxyXG4gICogQHJldHVybnMge2Jvb2xlYW59IHRydWUgaWYgbWV0ZXIgaXMgcmVhZHkgdG8gZXhlY3V0ZSBjb21tYW5kXHJcbiAqICovXHJcbmFzeW5jIGZ1bmN0aW9uIFBhaXIoZm9yY2VTZWxlY3Rpb24gPSBmYWxzZSkge1xyXG5cdGxvZy5pbmZvKFwiUGFpcihcIiArIGZvcmNlU2VsZWN0aW9uICsgXCIpIGNhbGxlZC4uLlwiKTtcclxuXHJcblx0YnRTdGF0ZS5vcHRpb25zW1wiZm9yY2VEZXZpY2VTZWxlY3Rpb25cIl0gPSBmb3JjZVNlbGVjdGlvbjtcclxuXHJcblx0aWYgKCFidFN0YXRlLnN0YXJ0ZWQpIHtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5OT1RfQ09OTkVDVEVEO1xyXG5cdFx0Ymx1ZXRvb3RoLnN0YXRlTWFjaGluZSgpLmNhdGNoKChlcnIpID0+IHtcclxuXHRcdFx0bG9nLmVycm9yKFwiU3RhdGUgbWFjaGluZSBmYWlsZWQgZHVyaW5nIHBhaXJpbmc6XCIsIGVycik7XHJcblx0XHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5FUlJPUjtcclxuXHRcdH0pOyAvLyBTdGFydCBpdFxyXG5cdH1cclxuXHRlbHNlIGlmIChidFN0YXRlLnN0YXRlID09IFN0YXRlLkVSUk9SKSB7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuTk9UX0NPTk5FQ1RFRDsgLy8gVHJ5IHRvIHJlc3RhcnRcclxuXHR9XHJcblx0YXdhaXQgdXRpbHMud2FpdEZvcigoKSA9PiBidFN0YXRlLnN0YXRlID09IFN0YXRlLklETEUgfHwgYnRTdGF0ZS5zdGF0ZSA9PSBTdGF0ZS5TVE9QUEVEKTtcclxuXHRsb2cuaW5mbyhcIlBhaXJpbmcgY29tcGxldGVkLCBzdGF0ZSA6XCIsIGJ0U3RhdGUuc3RhdGUpO1xyXG5cdHJldHVybiAoYnRTdGF0ZS5zdGF0ZSAhPSBTdGF0ZS5TVE9QUEVEKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIFN0b3BzIHRoZSBzdGF0ZSBtYWNoaW5lIGFuZCBkaXNjb25uZWN0cyBibHVldG9vdGguXHJcbiAqICovXHJcbmFzeW5jIGZ1bmN0aW9uIFN0b3AoKSB7XHJcblx0bG9nLmluZm8oXCJTdG9wIHJlcXVlc3QgcmVjZWl2ZWRcIik7XHJcblxyXG5cdGJ0U3RhdGUuc3RvcFJlcXVlc3QgPSB0cnVlO1xyXG5cdGF3YWl0IHV0aWxzLnNsZWVwKDEwMCk7XHJcblxyXG5cdHdoaWxlIChidFN0YXRlLnN0YXJ0ZWQgfHwgKGJ0U3RhdGUuc3RhdGUgIT0gU3RhdGUuU1RPUFBFRCAmJiBidFN0YXRlLnN0YXRlICE9IFN0YXRlLk5PVF9DT05ORUNURUQpKSB7XHJcblx0XHRidFN0YXRlLnN0b3BSZXF1ZXN0ID0gdHJ1ZTtcclxuXHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMCk7XHJcblx0fVxyXG5cdGJ0U3RhdGUuY29tbWFuZCA9IG51bGw7XHJcblx0YnRTdGF0ZS5zdG9wUmVxdWVzdCA9IGZhbHNlO1xyXG5cdGxvZy53YXJuKFwiU3RvcHBlZCBvbiByZXF1ZXN0LlwiKTtcclxuXHRyZXR1cm4gdHJ1ZTtcclxufVxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSB7IFN0b3AsIFBhaXIsIEV4ZWN1dGUsIEV4ZWN1dGVKU09OLCBTaW1wbGVFeGVjdXRlLCBTaW1wbGVFeGVjdXRlSlNPTiwgR2V0U3RhdGUsIEdldFN0YXRlSlNPTiwgbG9nIH07IiwgIlx1RkVGRlwidXNlIHN0cmljdFwiO1xyXG5cclxuY29uc3QgbG9nID0gcmVxdWlyZShcImxvZ2xldmVsXCIpO1xyXG5jb25zdCBjb25zdGFudHMgPSByZXF1aXJlKFwiLi9jb25zdGFudHNcIik7XHJcbmNvbnN0IHV0aWxzID0gcmVxdWlyZShcIi4vdXRpbHNcIik7XHJcbmNvbnN0IENvbW1hbmQgPSByZXF1aXJlKFwiLi9jbGFzc2VzL0NvbW1hbmRcIik7XHJcbmNvbnN0IFB1YmxpY0FQSSA9IHJlcXVpcmUoXCIuL21ldGVyUHVibGljQVBJXCIpO1xyXG5jb25zdCBUZXN0RGF0YSA9IHJlcXVpcmUoXCIuL21vZGJ1c1Rlc3REYXRhXCIpO1xyXG5cclxubG9nLnNldExldmVsKGxvZy5sZXZlbHMuRVJST1IsIHRydWUpO1xyXG5cclxuZXhwb3J0cy5TdG9wID0gUHVibGljQVBJLlN0b3A7XHJcbmV4cG9ydHMuUGFpciA9IFB1YmxpY0FQSS5QYWlyO1xyXG5leHBvcnRzLkV4ZWN1dGUgPSBQdWJsaWNBUEkuRXhlY3V0ZTtcclxuZXhwb3J0cy5TaW1wbGVFeGVjdXRlID0gUHVibGljQVBJLlNpbXBsZUV4ZWN1dGU7XHJcbmV4cG9ydHMuR2V0U3RhdGUgPSBQdWJsaWNBUEkuR2V0U3RhdGU7XHJcbmV4cG9ydHMuU3RhdGUgPSBjb25zdGFudHMuU3RhdGU7XHJcbmV4cG9ydHMuQ29tbWFuZFR5cGUgPSBjb25zdGFudHMuQ29tbWFuZFR5cGU7XHJcbmV4cG9ydHMuQ29tbWFuZCA9IENvbW1hbmQ7XHJcbmV4cG9ydHMuUGFyc2UgPSB1dGlscy5QYXJzZTtcclxuZXhwb3J0cy5sb2cgPSBsb2c7XHJcbmV4cG9ydHMuR2V0U3RhdGVKU09OID0gUHVibGljQVBJLkdldFN0YXRlSlNPTjtcclxuZXhwb3J0cy5FeGVjdXRlSlNPTiA9IFB1YmxpY0FQSS5FeGVjdXRlSlNPTjtcclxuZXhwb3J0cy5TaW1wbGVFeGVjdXRlSlNPTiA9IFB1YmxpY0FQSS5TaW1wbGVFeGVjdXRlSlNPTjtcclxuZXhwb3J0cy5HZXRKc29uVHJhY2VzID0gVGVzdERhdGEuR2V0SnNvblRyYWNlcztcclxuXHJcbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFNQSxPQUFDLFNBQVUsTUFBTSxZQUFZO0FBQ3pCO0FBQ0EsWUFBSSxPQUFPLFdBQVcsY0FBYyxPQUFPLEtBQUs7QUFDNUMsaUJBQU8sVUFBVTtBQUFBLFFBQ3JCLFdBQVcsT0FBTyxXQUFXLFlBQVksT0FBTyxTQUFTO0FBQ3JELGlCQUFPLFVBQVUsV0FBVztBQUFBLFFBQ2hDLE9BQU87QUFDSCxlQUFLLE1BQU0sV0FBVztBQUFBLFFBQzFCO0FBQUEsTUFDSixHQUFFLFNBQU0sV0FBWTtBQUNoQjtBQUdBLFlBQUksT0FBTyxXQUFXO0FBQUEsUUFBQztBQUN2QixZQUFJLGdCQUFnQjtBQUNwQixZQUFJLE9BQVEsT0FBTyxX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LGFBQU8sVUFBVSxFQUFFLFVBQVU7QUFBQTtBQUFBOzs7QUNqVDdCO0FBQUE7QUFBQTtBQUVBLFVBQUksYUFBYTtBQUFBLFFBQ2hCO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUE7QUFBQSxVQUVDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFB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
