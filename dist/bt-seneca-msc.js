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
        SET_ContinuityThreshold: 1007
        // Library setting, nothing is written to the meter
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
      var FLAG_MANUAL_COLD_JUNCTION_MEAS = 4096;
      var FLAG_MANUAL_COLD_JUNCTION_GEN = 1;
      var MIN_POWER_OFF_DELAY_S = 60;
      var MAX_POWER_OFF_DELAY_S = 3600;
      var MSCRegisters = {
        SerialNumber: 10,
        CurrentMode: 100,
        MeasureFlags: 102,
        AUX3: 104,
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
          btState.meter.mode = await senecaMSC.getCurrentMode();
          log.debug("		Current mode:" + btState.meter.mode);
          btState.meter.battery = await senecaMSC.getBatteryVoltage();
          log.debug("		Battery (V):" + btState.meter.battery);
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
          "stats": btState.stats,
          "deviceMode": btState.meter?.mode,
          "status": btState.state,
          "batteryLevel": btState.meter?.battery,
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vbm9kZV9tb2R1bGVzL2xvZ2xldmVsL2xpYi9sb2dsZXZlbC5qcyIsICIuLi9jb25zdGFudHMuanMiLCAiLi4vdXRpbHMuanMiLCAiLi4vY2xhc3Nlcy9Db21tYW5kLmpzIiwgIi4uL2NsYXNzZXMvQ29tbWFuZFJlc3VsdC5qcyIsICIuLi9jbGFzc2VzL01ldGVyU3RhdGUuanMiLCAiLi4vY2xhc3Nlcy9BUElTdGF0ZS5qcyIsICIuLi9tb2RidXNSdHUuanMiLCAiLi4vc2VuZWNhTW9kYnVzLmpzIiwgIi4uL2NsYXNzZXMvU2VuZWNhTVNDLmpzIiwgIi4uL21vZGJ1c1Rlc3REYXRhLmpzIiwgIi4uL2JsdWV0b290aC5qcyIsICIuLi9tZXRlclB1YmxpY0FQSS5qcyIsICIuLi9tZXRlckFwaS5qcyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLypcbiogbG9nbGV2ZWwgLSBodHRwczovL2dpdGh1Yi5jb20vcGltdGVycnkvbG9nbGV2ZWxcbipcbiogQ29weXJpZ2h0IChjKSAyMDEzIFRpbSBQZXJyeVxuKiBMaWNlbnNlZCB1bmRlciB0aGUgTUlUIGxpY2Vuc2UuXG4qL1xuKGZ1bmN0aW9uIChyb290LCBkZWZpbml0aW9uKSB7XG4gICAgXCJ1c2Ugc3RyaWN0XCI7XG4gICAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgICAgICBkZWZpbmUoZGVmaW5pdGlvbik7XG4gICAgfSBlbHNlIGlmICh0eXBlb2YgbW9kdWxlID09PSAnb2JqZWN0JyAmJiBtb2R1bGUuZXhwb3J0cykge1xuICAgICAgICBtb2R1bGUuZXhwb3J0cyA9IGRlZmluaXRpb24oKTtcbiAgICB9IGVsc2Uge1xuICAgICAgICByb290LmxvZyA9IGRlZmluaXRpb24oKTtcbiAgICB9XG59KHRoaXMsIGZ1bmN0aW9uICgpIHtcbiAgICBcInVzZSBzdHJpY3RcIjtcblxuICAgIC8vIFNsaWdodGx5IGR1YmlvdXMgdHJpY2tzIHRvIGN1dCBkb3duIG1pbmltaXplZCBmaWxlIHNpemVcbiAgICB2YXIgbm9vcCA9IGZ1bmN0aW9uKCkge307XG4gICAgdmFyIHVuZGVmaW5lZFR5cGUgPSBcInVuZGVmaW5lZFwiO1xuICAgIHZhciBpc0lFID0gKHR5cGVvZiB3aW5kb3cgIT09IHVuZGVmaW5lZFR5cGUpICYmICh0eXBlb2Ygd2luZG93Lm5hdmlnYXRvciAhPT0gdW5kZWZpbmVkVHlwZSkgJiYgKFxuICAgICAgICAvVHJpZGVudFxcL3xNU0lFIC8udGVzdCh3aW5kb3cubmF2aWdhdG9yLnVzZXJBZ2VudClcbiAgICApO1xuXG4gICAgdmFyIGxvZ01ldGhvZHMgPSBbXG4gICAgICAgIFwidHJhY2VcIixcbiAgICAgICAgXCJkZWJ1Z1wiLFxuICAgICAgICBcImluZm9cIixcbiAgICAgICAgXCJ3YXJuXCIsXG4gICAgICAgIFwiZXJyb3JcIlxuICAgIF07XG5cbiAgICB2YXIgX2xvZ2dlcnNCeU5hbWUgPSB7fTtcbiAgICB2YXIgZGVmYXVsdExvZ2dlciA9IG51bGw7XG5cbiAgICAvLyBDcm9zcy1icm93c2VyIGJpbmQgZXF1aXZhbGVudCB0aGF0IHdvcmtzIGF0IGxlYXN0IGJhY2sgdG8gSUU2XG4gICAgZnVuY3Rpb24gYmluZE1ldGhvZChvYmosIG1ldGhvZE5hbWUpIHtcbiAgICAgICAgdmFyIG1ldGhvZCA9IG9ialttZXRob2ROYW1lXTtcbiAgICAgICAgaWYgKHR5cGVvZiBtZXRob2QuYmluZCA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgICAgcmV0dXJuIG1ldGhvZC5iaW5kKG9iaik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIHJldHVybiBGdW5jdGlvbi5wcm90b3R5cGUuYmluZC5jYWxsKG1ldGhvZCwgb2JqKTtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgICAgICAvLyBNaXNzaW5nIGJpbmQgc2hpbSBvciBJRTggKyBNb2Rlcm5penIsIGZhbGxiYWNrIHRvIHdyYXBwaW5nXG4gICAgICAgICAgICAgICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gRnVuY3Rpb24ucHJvdG90eXBlLmFwcGx5LmFwcGx5KG1ldGhvZCwgW29iaiwgYXJndW1lbnRzXSk7XG4gICAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRyYWNlKCkgZG9lc24ndCBwcmludCB0aGUgbWVzc2FnZSBpbiBJRSwgc28gZm9yIHRoYXQgY2FzZSB3ZSBuZWVkIHRvIHdyYXAgaXRcbiAgICBmdW5jdGlvbiB0cmFjZUZvcklFKCkge1xuICAgICAgICBpZiAoY29uc29sZS5sb2cpIHtcbiAgICAgICAgICAgIGlmIChjb25zb2xlLmxvZy5hcHBseSkge1xuICAgICAgICAgICAgICAgIGNvbnNvbGUubG9nLmFwcGx5KGNvbnNvbGUsIGFyZ3VtZW50cyk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIC8vIEluIG9sZCBJRSwgbmF0aXZlIGNvbnNvbGUgbWV0aG9kcyB0aGVtc2VsdmVzIGRvbid0IGhhdmUgYXBwbHkoKS5cbiAgICAgICAgICAgICAgICBGdW5jdGlvbi5wcm90b3R5cGUuYXBwbHkuYXBwbHkoY29uc29sZS5sb2csIFtjb25zb2xlLCBhcmd1bWVudHNdKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoY29uc29sZS50cmFjZSkgY29uc29sZS50cmFjZSgpO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIHRoZSBiZXN0IGxvZ2dpbmcgbWV0aG9kIHBvc3NpYmxlIGZvciB0aGlzIGVudlxuICAgIC8vIFdoZXJldmVyIHBvc3NpYmxlIHdlIHdhbnQgdG8gYmluZCwgbm90IHdyYXAsIHRvIHByZXNlcnZlIHN0YWNrIHRyYWNlc1xuICAgIGZ1bmN0aW9uIHJlYWxNZXRob2QobWV0aG9kTmFtZSkge1xuICAgICAgICBpZiAobWV0aG9kTmFtZSA9PT0gJ2RlYnVnJykge1xuICAgICAgICAgICAgbWV0aG9kTmFtZSA9ICdsb2cnO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHR5cGVvZiBjb25zb2xlID09PSB1bmRlZmluZWRUeXBlKSB7XG4gICAgICAgICAgICByZXR1cm4gZmFsc2U7IC8vIE5vIG1ldGhvZCBwb3NzaWJsZSwgZm9yIG5vdyAtIGZpeGVkIGxhdGVyIGJ5IGVuYWJsZUxvZ2dpbmdXaGVuQ29uc29sZUFycml2ZXNcbiAgICAgICAgfSBlbHNlIGlmIChtZXRob2ROYW1lID09PSAndHJhY2UnICYmIGlzSUUpIHtcbiAgICAgICAgICAgIHJldHVybiB0cmFjZUZvcklFO1xuICAgICAgICB9IGVsc2UgaWYgKGNvbnNvbGVbbWV0aG9kTmFtZV0gIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgcmV0dXJuIGJpbmRNZXRob2QoY29uc29sZSwgbWV0aG9kTmFtZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY29uc29sZS5sb2cgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgcmV0dXJuIGJpbmRNZXRob2QoY29uc29sZSwgJ2xvZycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcmV0dXJuIG5vb3A7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUaGVzZSBwcml2YXRlIGZ1bmN0aW9ucyBhbHdheXMgbmVlZCBgdGhpc2AgdG8gYmUgc2V0IHByb3Blcmx5XG5cbiAgICBmdW5jdGlvbiByZXBsYWNlTG9nZ2luZ01ldGhvZHMoKSB7XG4gICAgICAgIC8qanNoaW50IHZhbGlkdGhpczp0cnVlICovXG4gICAgICAgIHZhciBsZXZlbCA9IHRoaXMuZ2V0TGV2ZWwoKTtcblxuICAgICAgICAvLyBSZXBsYWNlIHRoZSBhY3R1YWwgbWV0aG9kcy5cbiAgICAgICAgZm9yICh2YXIgaSA9IDA7IGkgPCBsb2dNZXRob2RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICB2YXIgbWV0aG9kTmFtZSA9IGxvZ01ldGhvZHNbaV07XG4gICAgICAgICAgICB0aGlzW21ldGhvZE5hbWVdID0gKGkgPCBsZXZlbCkgP1xuICAgICAgICAgICAgICAgIG5vb3AgOlxuICAgICAgICAgICAgICAgIHRoaXMubWV0aG9kRmFjdG9yeShtZXRob2ROYW1lLCBsZXZlbCwgdGhpcy5uYW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIERlZmluZSBsb2cubG9nIGFzIGFuIGFsaWFzIGZvciBsb2cuZGVidWdcbiAgICAgICAgdGhpcy5sb2cgPSB0aGlzLmRlYnVnO1xuXG4gICAgICAgIC8vIFJldHVybiBhbnkgaW1wb3J0YW50IHdhcm5pbmdzLlxuICAgICAgICBpZiAodHlwZW9mIGNvbnNvbGUgPT09IHVuZGVmaW5lZFR5cGUgJiYgbGV2ZWwgPCB0aGlzLmxldmVscy5TSUxFTlQpIHtcbiAgICAgICAgICAgIHJldHVybiBcIk5vIGNvbnNvbGUgYXZhaWxhYmxlIGZvciBsb2dnaW5nXCI7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBJbiBvbGQgSUUgdmVyc2lvbnMsIHRoZSBjb25zb2xlIGlzbid0IHByZXNlbnQgdW50aWwgeW91IGZpcnN0IG9wZW4gaXQuXG4gICAgLy8gV2UgYnVpbGQgcmVhbE1ldGhvZCgpIHJlcGxhY2VtZW50cyBoZXJlIHRoYXQgcmVnZW5lcmF0ZSBsb2dnaW5nIG1ldGhvZHNcbiAgICBmdW5jdGlvbiBlbmFibGVMb2dnaW5nV2hlbkNvbnNvbGVBcnJpdmVzKG1ldGhvZE5hbWUpIHtcbiAgICAgICAgcmV0dXJuIGZ1bmN0aW9uICgpIHtcbiAgICAgICAgICAgIGlmICh0eXBlb2YgY29uc29sZSAhPT0gdW5kZWZpbmVkVHlwZSkge1xuICAgICAgICAgICAgICAgIHJlcGxhY2VMb2dnaW5nTWV0aG9kcy5jYWxsKHRoaXMpO1xuICAgICAgICAgICAgICAgIHRoaXNbbWV0aG9kTmFtZV0uYXBwbHkodGhpcywgYXJndW1lbnRzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBCeSBkZWZhdWx0LCB3ZSB1c2UgY2xvc2VseSBib3VuZCByZWFsIG1ldGhvZHMgd2hlcmV2ZXIgcG9zc2libGUsIGFuZFxuICAgIC8vIG90aGVyd2lzZSB3ZSB3YWl0IGZvciBhIGNvbnNvbGUgdG8gYXBwZWFyLCBhbmQgdGhlbiB0cnkgYWdhaW4uXG4gICAgZnVuY3Rpb24gZGVmYXVsdE1ldGhvZEZhY3RvcnkobWV0aG9kTmFtZSwgX2xldmVsLCBfbG9nZ2VyTmFtZSkge1xuICAgICAgICAvKmpzaGludCB2YWxpZHRoaXM6dHJ1ZSAqL1xuICAgICAgICByZXR1cm4gcmVhbE1ldGhvZChtZXRob2ROYW1lKSB8fFxuICAgICAgICAgICAgICAgZW5hYmxlTG9nZ2luZ1doZW5Db25zb2xlQXJyaXZlcy5hcHBseSh0aGlzLCBhcmd1bWVudHMpO1xuICAgIH1cblxuICAgIGZ1bmN0aW9uIExvZ2dlcihuYW1lLCBmYWN0b3J5KSB7XG4gICAgICAvLyBQcml2YXRlIGluc3RhbmNlIHZhcmlhYmxlcy5cbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIC8qKlxuICAgICAgICogVGhlIGxldmVsIGluaGVyaXRlZCBmcm9tIGEgcGFyZW50IGxvZ2dlciAob3IgYSBnbG9iYWwgZGVmYXVsdCkuIFdlXG4gICAgICAgKiBjYWNoZSB0aGlzIGhlcmUgcmF0aGVyIHRoYW4gZGVsZWdhdGluZyB0byB0aGUgcGFyZW50IHNvIHRoYXQgaXQgc3RheXNcbiAgICAgICAqIGluIHN5bmMgd2l0aCB0aGUgYWN0dWFsIGxvZ2dpbmcgbWV0aG9kcyB0aGF0IHdlIGhhdmUgaW5zdGFsbGVkICh0aGVcbiAgICAgICAqIHBhcmVudCBjb3VsZCBjaGFuZ2UgbGV2ZWxzIGJ1dCB3ZSBtaWdodCBub3QgaGF2ZSByZWJ1aWx0IHRoZSBsb2dnZXJzXG4gICAgICAgKiBpbiB0aGlzIGNoaWxkIHlldCkuXG4gICAgICAgKiBAdHlwZSB7bnVtYmVyfVxuICAgICAgICovXG4gICAgICB2YXIgaW5oZXJpdGVkTGV2ZWw7XG4gICAgICAvKipcbiAgICAgICAqIFRoZSBkZWZhdWx0IGxldmVsIGZvciB0aGlzIGxvZ2dlciwgaWYgYW55LiBJZiBzZXQsIHRoaXMgb3ZlcnJpZGVzXG4gICAgICAgKiBgaW5oZXJpdGVkTGV2ZWxgLlxuICAgICAgICogQHR5cGUge251bWJlcnxudWxsfVxuICAgICAgICovXG4gICAgICB2YXIgZGVmYXVsdExldmVsO1xuICAgICAgLyoqXG4gICAgICAgKiBBIHVzZXItc3BlY2lmaWMgbGV2ZWwgZm9yIHRoaXMgbG9nZ2VyLiBJZiBzZXQsIHRoaXMgb3ZlcnJpZGVzXG4gICAgICAgKiBgZGVmYXVsdExldmVsYC5cbiAgICAgICAqIEB0eXBlIHtudW1iZXJ8bnVsbH1cbiAgICAgICAqL1xuICAgICAgdmFyIHVzZXJMZXZlbDtcblxuICAgICAgdmFyIHN0b3JhZ2VLZXkgPSBcImxvZ2xldmVsXCI7XG4gICAgICBpZiAodHlwZW9mIG5hbWUgPT09IFwic3RyaW5nXCIpIHtcbiAgICAgICAgc3RvcmFnZUtleSArPSBcIjpcIiArIG5hbWU7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBuYW1lID09PSBcInN5bWJvbFwiKSB7XG4gICAgICAgIHN0b3JhZ2VLZXkgPSB1bmRlZmluZWQ7XG4gICAgICB9XG5cbiAgICAgIGZ1bmN0aW9uIHBlcnNpc3RMZXZlbElmUG9zc2libGUobGV2ZWxOdW0pIHtcbiAgICAgICAgICB2YXIgbGV2ZWxOYW1lID0gKGxvZ01ldGhvZHNbbGV2ZWxOdW1dIHx8ICdzaWxlbnQnKS50b1VwcGVyQ2FzZSgpO1xuXG4gICAgICAgICAgaWYgKHR5cGVvZiB3aW5kb3cgPT09IHVuZGVmaW5lZFR5cGUgfHwgIXN0b3JhZ2VLZXkpIHJldHVybjtcblxuICAgICAgICAgIC8vIFVzZSBsb2NhbFN0b3JhZ2UgaWYgYXZhaWxhYmxlXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgd2luZG93LmxvY2FsU3RvcmFnZVtzdG9yYWdlS2V5XSA9IGxldmVsTmFtZTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH0gY2F0Y2ggKGlnbm9yZSkge31cblxuICAgICAgICAgIC8vIFVzZSBzZXNzaW9uIGNvb2tpZSBhcyBmYWxsYmFja1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIHdpbmRvdy5kb2N1bWVudC5jb29raWUgPVxuICAgICAgICAgICAgICAgIGVuY29kZVVSSUNvbXBvbmVudChzdG9yYWdlS2V5KSArIFwiPVwiICsgbGV2ZWxOYW1lICsgXCI7XCI7XG4gICAgICAgICAgfSBjYXRjaCAoaWdub3JlKSB7fVxuICAgICAgfVxuXG4gICAgICBmdW5jdGlvbiBnZXRQZXJzaXN0ZWRMZXZlbCgpIHtcbiAgICAgICAgICB2YXIgc3RvcmVkTGV2ZWw7XG5cbiAgICAgICAgICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gdW5kZWZpbmVkVHlwZSB8fCAhc3RvcmFnZUtleSkgcmV0dXJuO1xuXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgc3RvcmVkTGV2ZWwgPSB3aW5kb3cubG9jYWxTdG9yYWdlW3N0b3JhZ2VLZXldO1xuICAgICAgICAgIH0gY2F0Y2ggKGlnbm9yZSkge31cblxuICAgICAgICAgIC8vIEZhbGxiYWNrIHRvIGNvb2tpZXMgaWYgbG9jYWwgc3RvcmFnZSBnaXZlcyB1cyBub3RoaW5nXG4gICAgICAgICAgaWYgKHR5cGVvZiBzdG9yZWRMZXZlbCA9PT0gdW5kZWZpbmVkVHlwZSkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgICAgdmFyIGNvb2tpZSA9IHdpbmRvdy5kb2N1bWVudC5jb29raWU7XG4gICAgICAgICAgICAgICAgICB2YXIgY29va2llTmFtZSA9IGVuY29kZVVSSUNvbXBvbmVudChzdG9yYWdlS2V5KTtcbiAgICAgICAgICAgICAgICAgIHZhciBsb2NhdGlvbiA9IGNvb2tpZS5pbmRleE9mKGNvb2tpZU5hbWUgKyBcIj1cIik7XG4gICAgICAgICAgICAgICAgICBpZiAobG9jYXRpb24gIT09IC0xKSB7XG4gICAgICAgICAgICAgICAgICAgICAgc3RvcmVkTGV2ZWwgPSAvXihbXjtdKykvLmV4ZWMoXG4gICAgICAgICAgICAgICAgICAgICAgICAgIGNvb2tpZS5zbGljZShsb2NhdGlvbiArIGNvb2tpZU5hbWUubGVuZ3RoICsgMSlcbiAgICAgICAgICAgICAgICAgICAgICApWzFdO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9IGNhdGNoIChpZ25vcmUpIHt9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgdGhlIHN0b3JlZCBsZXZlbCBpcyBub3QgdmFsaWQsIHRyZWF0IGl0IGFzIGlmIG5vdGhpbmcgd2FzIHN0b3JlZC5cbiAgICAgICAgICBpZiAoc2VsZi5sZXZlbHNbc3RvcmVkTGV2ZWxdID09PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgICAgc3RvcmVkTGV2ZWwgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgcmV0dXJuIHN0b3JlZExldmVsO1xuICAgICAgfVxuXG4gICAgICBmdW5jdGlvbiBjbGVhclBlcnNpc3RlZExldmVsKCkge1xuICAgICAgICAgIGlmICh0eXBlb2Ygd2luZG93ID09PSB1bmRlZmluZWRUeXBlIHx8ICFzdG9yYWdlS2V5KSByZXR1cm47XG5cbiAgICAgICAgICAvLyBVc2UgbG9jYWxTdG9yYWdlIGlmIGF2YWlsYWJsZVxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2UucmVtb3ZlSXRlbShzdG9yYWdlS2V5KTtcbiAgICAgICAgICB9IGNhdGNoIChpZ25vcmUpIHt9XG5cbiAgICAgICAgICAvLyBVc2Ugc2Vzc2lvbiBjb29raWUgYXMgZmFsbGJhY2tcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICB3aW5kb3cuZG9jdW1lbnQuY29va2llID1cbiAgICAgICAgICAgICAgICBlbmNvZGVVUklDb21wb25lbnQoc3RvcmFnZUtleSkgKyBcIj07IGV4cGlyZXM9VGh1LCAwMSBKYW4gMTk3MCAwMDowMDowMCBVVENcIjtcbiAgICAgICAgICB9IGNhdGNoIChpZ25vcmUpIHt9XG4gICAgICB9XG5cbiAgICAgIGZ1bmN0aW9uIG5vcm1hbGl6ZUxldmVsKGlucHV0KSB7XG4gICAgICAgICAgdmFyIGxldmVsID0gaW5wdXQ7XG4gICAgICAgICAgaWYgKHR5cGVvZiBsZXZlbCA9PT0gXCJzdHJpbmdcIiAmJiBzZWxmLmxldmVsc1tsZXZlbC50b1VwcGVyQ2FzZSgpXSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgICAgICAgIGxldmVsID0gc2VsZi5sZXZlbHNbbGV2ZWwudG9VcHBlckNhc2UoKV07XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICh0eXBlb2YgbGV2ZWwgPT09IFwibnVtYmVyXCIgJiYgbGV2ZWwgPj0gMCAmJiBsZXZlbCA8PSBzZWxmLmxldmVscy5TSUxFTlQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIGxldmVsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHRocm93IG5ldyBUeXBlRXJyb3IoXCJsb2cuc2V0TGV2ZWwoKSBjYWxsZWQgd2l0aCBpbnZhbGlkIGxldmVsOiBcIiArIGlucHV0KTtcbiAgICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8qXG4gICAgICAgKlxuICAgICAgICogUHVibGljIGxvZ2dlciBBUEkgLSBzZWUgaHR0cHM6Ly9naXRodWIuY29tL3BpbXRlcnJ5L2xvZ2xldmVsIGZvciBkZXRhaWxzXG4gICAgICAgKlxuICAgICAgICovXG5cbiAgICAgIHNlbGYubmFtZSA9IG5hbWU7XG5cbiAgICAgIHNlbGYubGV2ZWxzID0geyBcIlRSQUNFXCI6IDAsIFwiREVCVUdcIjogMSwgXCJJTkZPXCI6IDIsIFwiV0FSTlwiOiAzLFxuICAgICAgICAgIFwiRVJST1JcIjogNCwgXCJTSUxFTlRcIjogNX07XG5cbiAgICAgIHNlbGYubWV0aG9kRmFjdG9yeSA9IGZhY3RvcnkgfHwgZGVmYXVsdE1ldGhvZEZhY3Rvcnk7XG5cbiAgICAgIHNlbGYuZ2V0TGV2ZWwgPSBmdW5jdGlvbiAoKSB7XG4gICAgICAgICAgaWYgKHVzZXJMZXZlbCAhPSBudWxsKSB7XG4gICAgICAgICAgICByZXR1cm4gdXNlckxldmVsO1xuICAgICAgICAgIH0gZWxzZSBpZiAoZGVmYXVsdExldmVsICE9IG51bGwpIHtcbiAgICAgICAgICAgIHJldHVybiBkZWZhdWx0TGV2ZWw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBpbmhlcml0ZWRMZXZlbDtcbiAgICAgICAgICB9XG4gICAgICB9O1xuXG4gICAgICBzZWxmLnNldExldmVsID0gZnVuY3Rpb24gKGxldmVsLCBwZXJzaXN0KSB7XG4gICAgICAgICAgdXNlckxldmVsID0gbm9ybWFsaXplTGV2ZWwobGV2ZWwpO1xuICAgICAgICAgIGlmIChwZXJzaXN0ICE9PSBmYWxzZSkgeyAgLy8gZGVmYXVsdHMgdG8gdHJ1ZVxuICAgICAgICAgICAgICBwZXJzaXN0TGV2ZWxJZlBvc3NpYmxlKHVzZXJMZXZlbCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gTk9URTogaW4gdjIsIHRoaXMgc2hvdWxkIGNhbGwgcmVidWlsZCgpLCB3aGljaCB1cGRhdGVzIGNoaWxkcmVuLlxuICAgICAgICAgIHJldHVybiByZXBsYWNlTG9nZ2luZ01ldGhvZHMuY2FsbChzZWxmKTtcbiAgICAgIH07XG5cbiAgICAgIHNlbGYuc2V0RGVmYXVsdExldmVsID0gZnVuY3Rpb24gKGxldmVsKSB7XG4gICAgICAgICAgZGVmYXVsdExldmVsID0gbm9ybWFsaXplTGV2ZWwobGV2ZWwpO1xuICAgICAgICAgIGlmICghZ2V0UGVyc2lzdGVkTGV2ZWwoKSkge1xuICAgICAgICAgICAgICBzZWxmLnNldExldmVsKGxldmVsLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgfTtcblxuICAgICAgc2VsZi5yZXNldExldmVsID0gZnVuY3Rpb24gKCkge1xuICAgICAgICAgIHVzZXJMZXZlbCA9IG51bGw7XG4gICAgICAgICAgY2xlYXJQZXJzaXN0ZWRMZXZlbCgpO1xuICAgICAgICAgIHJlcGxhY2VMb2dnaW5nTWV0aG9kcy5jYWxsKHNlbGYpO1xuICAgICAgfTtcblxuICAgICAgc2VsZi5lbmFibGVBbGwgPSBmdW5jdGlvbihwZXJzaXN0KSB7XG4gICAgICAgICAgc2VsZi5zZXRMZXZlbChzZWxmLmxldmVscy5UUkFDRSwgcGVyc2lzdCk7XG4gICAgICB9O1xuXG4gICAgICBzZWxmLmRpc2FibGVBbGwgPSBmdW5jdGlvbihwZXJzaXN0KSB7XG4gICAgICAgICAgc2VsZi5zZXRMZXZlbChzZWxmLmxldmVscy5TSUxFTlQsIHBlcnNpc3QpO1xuICAgICAgfTtcblxuICAgICAgc2VsZi5yZWJ1aWxkID0gZnVuY3Rpb24gKCkge1xuICAgICAgICAgIGlmIChkZWZhdWx0TG9nZ2VyICE9PSBzZWxmKSB7XG4gICAgICAgICAgICAgIGluaGVyaXRlZExldmVsID0gbm9ybWFsaXplTGV2ZWwoZGVmYXVsdExvZ2dlci5nZXRMZXZlbCgpKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmVwbGFjZUxvZ2dpbmdNZXRob2RzLmNhbGwoc2VsZik7XG5cbiAgICAgICAgICBpZiAoZGVmYXVsdExvZ2dlciA9PT0gc2VsZikge1xuICAgICAgICAgICAgICBmb3IgKHZhciBjaGlsZE5hbWUgaW4gX2xvZ2dlcnNCeU5hbWUpIHtcbiAgICAgICAgICAgICAgICBfbG9nZ2Vyc0J5TmFtZVtjaGlsZE5hbWVdLnJlYnVpbGQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgIH07XG5cbiAgICAgIC8vIEluaXRpYWxpemUgYWxsIHRoZSBpbnRlcm5hbCBsZXZlbHMuXG4gICAgICBpbmhlcml0ZWRMZXZlbCA9IG5vcm1hbGl6ZUxldmVsKFxuICAgICAgICAgIGRlZmF1bHRMb2dnZXIgPyBkZWZhdWx0TG9nZ2VyLmdldExldmVsKCkgOiBcIldBUk5cIlxuICAgICAgKTtcbiAgICAgIHZhciBpbml0aWFsTGV2ZWwgPSBnZXRQZXJzaXN0ZWRMZXZlbCgpO1xuICAgICAgaWYgKGluaXRpYWxMZXZlbCAhPSBudWxsKSB7XG4gICAgICAgICAgdXNlckxldmVsID0gbm9ybWFsaXplTGV2ZWwoaW5pdGlhbExldmVsKTtcbiAgICAgIH1cbiAgICAgIHJlcGxhY2VMb2dnaW5nTWV0aG9kcy5jYWxsKHNlbGYpO1xuICAgIH1cblxuICAgIC8qXG4gICAgICpcbiAgICAgKiBUb3AtbGV2ZWwgQVBJXG4gICAgICpcbiAgICAgKi9cblxuICAgIGRlZmF1bHRMb2dnZXIgPSBuZXcgTG9nZ2VyKCk7XG5cbiAgICBkZWZhdWx0TG9nZ2VyLmdldExvZ2dlciA9IGZ1bmN0aW9uIGdldExvZ2dlcihuYW1lKSB7XG4gICAgICAgIGlmICgodHlwZW9mIG5hbWUgIT09IFwic3ltYm9sXCIgJiYgdHlwZW9mIG5hbWUgIT09IFwic3RyaW5nXCIpIHx8IG5hbWUgPT09IFwiXCIpIHtcbiAgICAgICAgICAgIHRocm93IG5ldyBUeXBlRXJyb3IoXCJZb3UgbXVzdCBzdXBwbHkgYSBuYW1lIHdoZW4gY3JlYXRpbmcgYSBsb2dnZXIuXCIpO1xuICAgICAgICB9XG5cbiAgICAgICAgdmFyIGxvZ2dlciA9IF9sb2dnZXJzQnlOYW1lW25hbWVdO1xuICAgICAgICBpZiAoIWxvZ2dlcikge1xuICAgICAgICAgICAgbG9nZ2VyID0gX2xvZ2dlcnNCeU5hbWVbbmFtZV0gPSBuZXcgTG9nZ2VyKFxuICAgICAgICAgICAgICAgIG5hbWUsXG4gICAgICAgICAgICAgICAgZGVmYXVsdExvZ2dlci5tZXRob2RGYWN0b3J5XG4gICAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBsb2dnZXI7XG4gICAgfTtcblxuICAgIC8vIEdyYWIgdGhlIGN1cnJlbnQgZ2xvYmFsIGxvZyB2YXJpYWJsZSBpbiBjYXNlIG9mIG92ZXJ3cml0ZVxuICAgIHZhciBfbG9nID0gKHR5cGVvZiB3aW5kb3cgIT09IHVuZGVmaW5lZFR5cGUpID8gd2luZG93LmxvZyA6IHVuZGVmaW5lZDtcbiAgICBkZWZhdWx0TG9nZ2VyLm5vQ29uZmxpY3QgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB3aW5kb3cgIT09IHVuZGVmaW5lZFR5cGUgJiZcbiAgICAgICAgICAgICAgIHdpbmRvdy5sb2cgPT09IGRlZmF1bHRMb2dnZXIpIHtcbiAgICAgICAgICAgIHdpbmRvdy5sb2cgPSBfbG9nO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGRlZmF1bHRMb2dnZXI7XG4gICAgfTtcblxuICAgIGRlZmF1bHRMb2dnZXIuZ2V0TG9nZ2VycyA9IGZ1bmN0aW9uIGdldExvZ2dlcnMoKSB7XG4gICAgICAgIHJldHVybiBfbG9nZ2Vyc0J5TmFtZTtcbiAgICB9O1xuXG4gICAgLy8gRVM2IGRlZmF1bHQgZXhwb3J0LCBmb3IgY29tcGF0aWJpbGl0eVxuICAgIGRlZmF1bHRMb2dnZXJbJ2RlZmF1bHQnXSA9IGRlZmF1bHRMb2dnZXI7XG5cbiAgICByZXR1cm4gZGVmYXVsdExvZ2dlcjtcbn0pKTtcbiIsICIvKipcclxuICogQ29tbWFuZCB0eXBlLCBha2EgbW9kZSB2YWx1ZSB0byBiZSB3cml0dGVuIGludG8gTVNDIGN1cnJlbnQgc3RhdGUgcmVnaXN0ZXJcclxuICogKi9cclxuY29uc3QgQ29tbWFuZFR5cGUgPSB7XHJcblx0Tk9ORV9VTktOT1dOOiAwLCAvKioqIE1FQVNVUklORyBGRUFUVVJFUyBBRlRFUiBUSElTIFBPSU5UICoqKioqKiovXHJcblx0bUFfcGFzc2l2ZTogMSxcclxuXHRtQV9hY3RpdmU6IDIsXHJcblx0VjogMyxcclxuXHRtVjogNCxcclxuXHRUSEVSTU9fSjogNSwgLy8gVGVybW9jb3BwaWVcclxuXHRUSEVSTU9fSzogNixcclxuXHRUSEVSTU9fVDogNyxcclxuXHRUSEVSTU9fRTogOCxcclxuXHRUSEVSTU9fTDogOSxcclxuXHRUSEVSTU9fTjogMTAsXHJcblx0VEhFUk1PX1I6IDExLFxyXG5cdFRIRVJNT19TOiAxMixcclxuXHRUSEVSTU9fQjogMTMsXHJcblx0UFQxMDBfMlc6IDE0LCAvLyBSVEQgMiBmaWxpXHJcblx0UFQxMDBfM1c6IDE1LFxyXG5cdFBUMTAwXzRXOiAxNixcclxuXHRQVDUwMF8yVzogMTcsXHJcblx0UFQ1MDBfM1c6IDE4LFxyXG5cdFBUNTAwXzRXOiAxOSxcclxuXHRQVDEwMDBfMlc6IDIwLFxyXG5cdFBUMTAwMF8zVzogMjEsXHJcblx0UFQxMDAwXzRXOiAyMixcclxuXHRDdTUwXzJXOiAyMyxcclxuXHRDdTUwXzNXOiAyNCxcclxuXHRDdTUwXzRXOiAyNSxcclxuXHRDdTEwMF8yVzogMjYsXHJcblx0Q3UxMDBfM1c6IDI3LFxyXG5cdEN1MTAwXzRXOiAyOCxcclxuXHROaTEwMF8yVzogMjksXHJcblx0TmkxMDBfM1c6IDMwLFxyXG5cdE5pMTAwXzRXOiAzMSxcclxuXHROaTEyMF8yVzogMzIsXHJcblx0TmkxMjBfM1c6IDMzLFxyXG5cdE5pMTIwXzRXOiAzNCxcclxuXHRMb2FkQ2VsbDogMzUsICAgLy8gQ2VsbGUgZGkgY2FyaWNvXHJcblx0RnJlcXVlbmN5OiAzNiwgIC8vIEZyZXF1ZW56YVxyXG5cdFB1bHNlVHJhaW46IDM3LCAvLyBDb250ZWdnaW8gaW1wdWxzaVxyXG5cdFJFU0VSVkVEOiAzOCxcclxuXHRSRVNFUlZFRF8yOiA0MCxcclxuXHRDb250aW51aXR5OiA0MSxcclxuXHRPRkY6IDEwMCwgLy8gKioqKioqKioqIEdFTkVSQVRJT04gQUZURVIgVEhJUyBQT0lOVCAqKioqKioqKioqKioqKioqKi9cclxuXHRHRU5fbUFfcGFzc2l2ZTogMTAxLFxyXG5cdEdFTl9tQV9hY3RpdmU6IDEwMixcclxuXHRHRU5fVjogMTAzLFxyXG5cdEdFTl9tVjogMTA0LFxyXG5cdEdFTl9USEVSTU9fSjogMTA1LFxyXG5cdEdFTl9USEVSTU9fSzogMTA2LFxyXG5cdEdFTl9USEVSTU9fVDogMTA3LFxyXG5cdEdFTl9USEVSTU9fRTogMTA4LFxyXG5cdEdFTl9USEVSTU9fTDogMTA5LFxyXG5cdEdFTl9USEVSTU9fTjogMTEwLFxyXG5cdEdFTl9USEVSTU9fUjogMTExLFxyXG5cdEdFTl9USEVSTU9fUzogMTEyLFxyXG5cdEdFTl9USEVSTU9fQjogMTEzLFxyXG5cdEdFTl9QVDEwMF8yVzogMTE0LFxyXG5cdEdFTl9QVDUwMF8yVzogMTE3LFxyXG5cdEdFTl9QVDEwMDBfMlc6IDEyMCxcclxuXHRHRU5fQ3U1MF8yVzogMTIzLFxyXG5cdEdFTl9DdTEwMF8yVzogMTI2LFxyXG5cdEdFTl9OaTEwMF8yVzogMTI5LFxyXG5cdEdFTl9OaTEyMF8yVzogMTMyLFxyXG5cdEdFTl9Mb2FkQ2VsbDogMTM1LFxyXG5cdEdFTl9GcmVxdWVuY3k6IDEzNixcclxuXHRHRU5fUHVsc2VUcmFpbjogMTM3LFxyXG5cdEdFTl9SRVNFUlZFRDogMTM4LFxyXG5cdC8vIFNwZWNpYWwgc2V0dGluZ3MgYmVsb3cgdGhpcyBwb2ludHNcclxuXHRTRVRUSU5HX1JFU0VSVkVEOiAxMDAwLFxyXG5cdFNFVF9VVGhyZXNob2xkX0Y6IDEwMDEsXHJcblx0U0VUX1NlbnNpdGl2aXR5X3VTOiAxMDAyLFxyXG5cdFNFVF9Db2xkSnVuY3Rpb246IDEwMDMsXHJcblx0U0VUX1Vsb3c6IDEwMDQsXHJcblx0U0VUX1VoaWdoOiAxMDA1LFxyXG5cdFNFVF9TaHV0ZG93bkRlbGF5OiAxMDA2LFxyXG5cdFNFVF9Db250aW51aXR5VGhyZXNob2xkOiAxMDA3IC8vIExpYnJhcnkgc2V0dGluZywgbm90aGluZyBpcyB3cml0dGVuIHRvIHRoZSBtZXRlclxyXG59O1xyXG5cclxuY29uc3QgQ29udGludWl0eUltcGwgPSBDb21tYW5kVHlwZS5DdTUwXzJXO1xyXG5jb25zdCBDb250aW51aXR5VGhyZXNob2xkT2htcyA9IDc1OyAvLyBEZWZhdWx0IHZhbHVlLCBzZWUgU0VUX0NvbnRpbnVpdHlUaHJlc2hvbGRcclxuXHJcbi8qXHJcbiAqIEludGVybmFsIHN0YXRlIG1hY2hpbmUgZGVzY3JpcHRpb25zXHJcbiAqL1xyXG5jb25zdCBTdGF0ZSA9IHtcclxuXHROT1RfQ09OTkVDVEVEOiBcIk5vdCBjb25uZWN0ZWRcIixcclxuXHRDT05ORUNUSU5HOiBcIkJsdWV0b290aCBkZXZpY2UgcGFpcmluZy4uLlwiLFxyXG5cdERFVklDRV9QQUlSRUQ6IFwiRGV2aWNlIHBhaXJlZFwiLFxyXG5cdFNVQlNDUklCSU5HOiBcIkJsdWV0b290aCBpbnRlcmZhY2VzIGNvbm5lY3RpbmcuLi5cIixcclxuXHRJRExFOiBcIklkbGVcIixcclxuXHRCVVNZOiBcIkJ1c3lcIixcclxuXHRFUlJPUjogXCJFcnJvclwiLFxyXG5cdFNUT1BQSU5HOiBcIkNsb3NpbmcgQlQgaW50ZXJmYWNlcy4uLlwiLFxyXG5cdFNUT1BQRUQ6IFwiU3RvcHBlZFwiLFxyXG5cdE1FVEVSX0lOSVQ6IFwiTWV0ZXIgY29ubmVjdGVkXCIsXHJcblx0TUVURVJfSU5JVElBTElaSU5HOiBcIlJlYWRpbmcgbWV0ZXIgc3RhdGUuLi5cIlxyXG59O1xyXG5cclxuY29uc3QgUmVzdWx0Q29kZSA9IHtcclxuXHRGQUlMRURfTk9fUkVUUlk6IDEsXHJcblx0RkFJTEVEX1NIT1VMRF9SRVRSWTogMixcclxuXHRTVUNDRVNTOiAwXHJcbn07XHJcblxyXG5cclxuY29uc3QgTUFYX1VfR0VOID0gMjcuMDsgLy8gbWF4aW11bSB2b2x0YWdlIFxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSB7U3RhdGUsIENvbW1hbmRUeXBlLCBSZXN1bHRDb2RlLCBNQVhfVV9HRU4sIENvbnRpbnVpdHlJbXBsLCBDb250aW51aXR5VGhyZXNob2xkT2htc307XHJcbiIsICJ2YXIgY29uc3RhbnRzID0gcmVxdWlyZShcIi4vY29uc3RhbnRzXCIpO1xyXG52YXIgQ29tbWFuZFR5cGUgPSBjb25zdGFudHMuQ29tbWFuZFR5cGU7XHJcblxyXG5sZXQgc2xlZXAgPSBtcyA9PiBuZXcgUHJvbWlzZShyID0+IHNldFRpbWVvdXQociwgbXMpKTtcclxubGV0IHdhaXRGb3IgPSBhc3luYyBmdW5jdGlvbiB3YWl0Rm9yKGYpIHtcclxuXHR3aGlsZSAoIWYoKSkgYXdhaXQgc2xlZXAoMTAwICsgTWF0aC5yYW5kb20oKSAqIDI1KTtcclxuXHRyZXR1cm4gZigpO1xyXG59O1xyXG5cclxubGV0IHdhaXRGb3JUaW1lb3V0ID0gYXN5bmMgZnVuY3Rpb24gd2FpdEZvcihmLCB0aW1lb3V0U2VjKSB7XHJcblx0dmFyIHRvdGFsVGltZU1zID0gMDtcclxuXHR3aGlsZSAoIWYoKSAmJiB0b3RhbFRpbWVNcyA8IHRpbWVvdXRTZWMgKiAxMDAwKSB7XHJcblx0XHR2YXIgZGVsYXlNcyA9IDEwMCArIE1hdGgucmFuZG9tKCkgKiAyNTtcclxuXHRcdHRvdGFsVGltZU1zICs9IGRlbGF5TXM7XHJcblx0XHRhd2FpdCBzbGVlcChkZWxheU1zKTtcclxuXHR9XHJcblx0cmV0dXJuIGYoKTtcclxufTtcclxuXHJcbi8vIFRoZXNlIGZ1bmN0aW9ucyBtdXN0IGV4aXN0IHN0YW5kLWFsb25lIG91dHNpZGUgQ29tbWFuZCBvYmplY3QgYXMgdGhpcyBvYmplY3QgbWF5IGNvbWUgZnJvbSBKU09OIHdpdGhvdXQgdGhlbSFcclxuZnVuY3Rpb24gaXNHZW5lcmF0aW9uKGN0eXBlKSB7XHJcblx0cmV0dXJuIChjdHlwZSA+IENvbW1hbmRUeXBlLk9GRiAmJiBjdHlwZSA8IENvbW1hbmRUeXBlLkdFTl9SRVNFUlZFRCk7XHJcbn1cclxuZnVuY3Rpb24gaXNNZWFzdXJlbWVudChjdHlwZSkge1xyXG5cdHJldHVybiAoY3R5cGUgPiBDb21tYW5kVHlwZS5OT05FX1VOS05PV04gJiYgY3R5cGUgPCBDb21tYW5kVHlwZS5SRVNFUlZFRCB8fCBjdHlwZSA9PSBDb21tYW5kVHlwZS5Db250aW51aXR5KTtcclxufVxyXG5mdW5jdGlvbiBpc1NldHRpbmcoY3R5cGUpIHtcclxuXHRyZXR1cm4gKGN0eXBlID09IENvbW1hbmRUeXBlLk9GRiB8fCBjdHlwZSA+IENvbW1hbmRUeXBlLlNFVFRJTkdfUkVTRVJWRUQpO1xyXG59XHJcbmZ1bmN0aW9uIGlzVmFsaWQoY3R5cGUpIHtcclxuXHRyZXR1cm4gKGlzTWVhc3VyZW1lbnQoY3R5cGUpIHx8IGlzR2VuZXJhdGlvbihjdHlwZSkgfHwgaXNTZXR0aW5nKGN0eXBlKSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBIZWxwZXIgZnVuY3Rpb24gdG8gY29udmVydCBhIHZhbHVlIGludG8gYW4gZW51bSB2YWx1ZVxyXG4gKiBcclxuICogQHBhcmFtIHt0eXBlfSBlbnVtdHlwZVxyXG4gKiBAcGFyYW0ge251bWJlcn0gZW51bXZhbHVlXHJcbiAqL1xyXG5mdW5jdGlvbiBQYXJzZShlbnVtdHlwZSwgZW51bXZhbHVlKSB7XHJcblx0Zm9yICh2YXIgZW51bU5hbWUgaW4gZW51bXR5cGUpIHtcclxuXHRcdGlmIChlbnVtdHlwZVtlbnVtTmFtZV0gPT0gZW51bXZhbHVlKSB7XHJcblx0XHRcdHJldHVybiBlbnVtdHlwZVtlbnVtTmFtZV07XHJcblx0XHR9XHJcblx0fVxyXG5cdHJldHVybiBudWxsO1xyXG59XHJcblxyXG4vKipcclxuICogSGVscGVyIGZ1bmN0aW9uIHRvIGR1bXAgYXJyYXlidWZmZXIgYXMgaGV4IHN0cmluZ1xyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXJcclxuICovXHJcbmZ1bmN0aW9uIGJ1ZjJoZXgoYnVmZmVyKSB7IC8vIGJ1ZmZlciBpcyBhbiBBcnJheUJ1ZmZlclxyXG5cdHJldHVybiBbLi4ubmV3IFVpbnQ4QXJyYXkoYnVmZmVyKV1cclxuXHRcdC5tYXAoeCA9PiB4LnRvU3RyaW5nKDE2KS5wYWRTdGFydCgyLCBcIjBcIikpXHJcblx0XHQuam9pbihcIiBcIik7XHJcbn1cclxuXHJcbmZ1bmN0aW9uIGhleDJidWYoaW5wdXQpIHtcclxuXHRpZiAodHlwZW9mIGlucHV0ICE9PSBcInN0cmluZ1wiKSB7XHJcblx0XHR0aHJvdyBuZXcgVHlwZUVycm9yKFwiRXhwZWN0ZWQgaW5wdXQgdG8gYmUgYSBzdHJpbmdcIik7XHJcblx0fVxyXG5cdHZhciBoZXhzdHIgPSBpbnB1dC5yZXBsYWNlKC9cXHMrL2csIFwiXCIpO1xyXG5cdGlmICgoaGV4c3RyLmxlbmd0aCAlIDIpICE9PSAwKSB7XHJcblx0XHR0aHJvdyBuZXcgUmFuZ2VFcnJvcihcIkV4cGVjdGVkIHN0cmluZyB0byBiZSBhbiBldmVuIG51bWJlciBvZiBjaGFyYWN0ZXJzXCIpO1xyXG5cdH1cclxuXHJcblx0Y29uc3QgdmlldyA9IG5ldyBVaW50OEFycmF5KGhleHN0ci5sZW5ndGggLyAyKTtcclxuXHJcblx0Zm9yIChsZXQgaSA9IDA7IGkgPCBoZXhzdHIubGVuZ3RoOyBpICs9IDIpIHtcclxuXHRcdHZpZXdbaSAvIDJdID0gcGFyc2VJbnQoaGV4c3RyLnN1YnN0cmluZyhpLCBpICsgMiksIDE2KTtcclxuXHR9XHJcblxyXG5cdHJldHVybiB2aWV3LmJ1ZmZlcjtcclxufVxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSB7IHNsZWVwLCB3YWl0Rm9yLCB3YWl0Rm9yVGltZW91dCwgaXNHZW5lcmF0aW9uLCBpc01lYXN1cmVtZW50LCBpc1NldHRpbmcsIGlzVmFsaWQsIFBhcnNlLCBidWYyaGV4LCBoZXgyYnVmIH07IiwgInZhciBjb25zdGFudHMgPSByZXF1aXJlKFwiLi4vY29uc3RhbnRzXCIpO1xyXG52YXIgdXRpbHMgPSByZXF1aXJlKFwiLi4vdXRpbHNcIik7XHJcbnZhciBDb21tYW5kVHlwZSA9IGNvbnN0YW50cy5Db21tYW5kVHlwZTtcclxuXHJcbi8qKlxyXG4gKiBDb21tYW5kIHRvIHRoZSBtZXRlciwgbWF5IGluY2x1ZGUgc2V0cG9pbnRcclxuICogKi9cclxuY2xhc3MgQ29tbWFuZCB7XHJcblx0LyoqXHJcbiAgICAgKiBDcmVhdGVzIGEgbmV3IGNvbW1hbmRcclxuICAgICAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IGN0eXBlXHJcbiAgICAgKi9cclxuXHRjb25zdHJ1Y3RvcihjdHlwZSA9IENvbW1hbmRUeXBlLk5PTkVfVU5LTk9XTikge1xyXG5cdFx0dGhpcy50eXBlID0gcGFyc2VJbnQoY3R5cGUpO1xyXG5cdFx0dGhpcy5zZXRwb2ludCA9IG51bGw7XHJcblx0XHR0aGlzLnNldHBvaW50MiA9IG51bGw7XHJcblx0XHR0aGlzLmVycm9yID0gZmFsc2U7XHJcblx0XHR0aGlzLnBlbmRpbmcgPSB0cnVlO1xyXG5cdFx0dGhpcy5yZXF1ZXN0ID0gbnVsbDtcclxuXHRcdHRoaXMucmVzcG9uc2UgPSBudWxsO1xyXG5cdH1cclxuXHJcblx0c3RhdGljIENyZWF0ZU5vU1AoY3R5cGUpIHtcclxuXHRcdHZhciBjbWQgPSBuZXcgQ29tbWFuZChjdHlwZSk7XHJcblx0XHRyZXR1cm4gY21kO1xyXG5cdH1cclxuXHRzdGF0aWMgQ3JlYXRlT25lU1AoY3R5cGUsIHNldHBvaW50KSB7XHJcblx0XHR2YXIgY21kID0gbmV3IENvbW1hbmQoY3R5cGUpO1xyXG5cdFx0Y21kLnNldHBvaW50ID0gcGFyc2VGbG9hdChzZXRwb2ludCk7XHJcblx0XHRyZXR1cm4gY21kO1xyXG5cdH1cclxuXHRzdGF0aWMgQ3JlYXRlVHdvU1AoY3R5cGUsIHNldDEsIHNldDIpIHtcclxuXHRcdHZhciBjbWQgPSBuZXcgQ29tbWFuZChjdHlwZSk7XHJcblx0XHRjbWQuc2V0cG9pbnQgPSBwYXJzZUZsb2F0KHNldDEpO1xyXG5cdFx0Y21kLnNldHBvaW50MiA9IHBhcnNlRmxvYXQoc2V0Mik7XHJcblx0XHRyZXR1cm4gY21kO1xyXG5cdH1cclxuXHJcblx0dG9TdHJpbmcoKSB7XHJcblx0XHRyZXR1cm4gXCJUeXBlOiBcIiArIHV0aWxzLlBhcnNlKENvbW1hbmRUeXBlLCB0aGlzLnR5cGUpICsgXCIsIHNldHBvaW50OlwiICsgdGhpcy5zZXRwb2ludCArIFwiLCBzZXRwb2ludDI6IFwiICsgdGhpcy5zZXRwb2ludDIgKyBcIiwgcGVuZGluZzpcIiArIHRoaXMucGVuZGluZyArIFwiLCBlcnJvcjpcIiArIHRoaXMuZXJyb3I7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIEdldHMgdGhlIGRlZmF1bHQgc2V0cG9pbnQgZm9yIHRoaXMgY29tbWFuZCB0eXBlXHJcbiAgICAgKiBAcmV0dXJucyB7QXJyYXl9IHNldHBvaW50KHMpIGV4cGVjdGVkXHJcbiAgICAgKi9cclxuXHRkZWZhdWx0U2V0cG9pbnQoKSB7XHJcblx0XHRzd2l0Y2ggKHRoaXMudHlwZSkge1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0I6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fRTpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19KOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0s6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTDpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19OOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1I6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19UOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8zVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1NTBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTEwMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTAwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fTmkxMjBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUNTAwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUFQxMDAwXzJXOlxyXG5cdFx0XHRyZXR1cm4geyBcIlRlbXBlcmF0dXJlIChcdTAwQjBDKVwiOiAwLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1Y6XHJcblx0XHRcdHJldHVybiB7IFwiVm9sdGFnZSAoVilcIjogMC4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tVjpcclxuXHRcdFx0cmV0dXJuIHsgXCJWb2x0YWdlIChtVilcIjogMC4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9hY3RpdmU6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9wYXNzaXZlOlxyXG5cdFx0XHRyZXR1cm4geyBcIkN1cnJlbnQgKG1BKVwiOiAwLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0xvYWRDZWxsOlxyXG5cdFx0XHRyZXR1cm4geyBcIkltYmFsYW5jZSAobVYvVilcIjogMC4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9GcmVxdWVuY3k6XHJcblx0XHRcdHJldHVybiB7IFwiRnJlcXVlbmN5IChIeilcIjogMC4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QdWxzZVRyYWluOlxyXG5cdFx0XHRyZXR1cm4geyBcIlB1bHNlcyBjb3VudFwiOiAwLCBcIkZyZXF1ZW5jeSAoSHopXCI6IDAuMCB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVVRocmVzaG9sZF9GOlxyXG5cdFx0XHRyZXR1cm4geyBcIlV0aHJlc2hvbGQgKFYpXCI6IDIuMCB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfU2Vuc2l0aXZpdHlfdVM6XHJcblx0XHRcdHJldHVybiB7IFwiU2Vuc2liaWxpdHkgKHVTKVwiOiAyLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuU0VUX0NvbGRKdW5jdGlvbjpcclxuXHRcdFx0cmV0dXJuIHsgXCJDb2xkIGp1bmN0aW9uIGNvbXBlbnNhdGlvblwiOiAwLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1Vsb3c6XHJcblx0XHRcdHJldHVybiB7IFwiVSBsb3cgKFYpXCI6IDAuMCAvIGNvbnN0YW50cy5NQVhfVV9HRU4gfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1VoaWdoOlxyXG5cdFx0XHRyZXR1cm4geyBcIlUgaGlnaCAoVilcIjogNS4wIC8gY29uc3RhbnRzLk1BWF9VX0dFTiB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfU2h1dGRvd25EZWxheTpcclxuXHRcdFx0cmV0dXJuIHsgXCJEZWxheSAocylcIjogNjAgKiA1IH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLlNFVF9Db250aW51aXR5VGhyZXNob2xkOlxyXG5cdFx0XHRyZXR1cm4geyBcIlRocmVzaG9sZCAoT2htcylcIjogY29uc3RhbnRzLkNvbnRpbnVpdHlUaHJlc2hvbGRPaG1zIH07XHJcblx0XHRkZWZhdWx0OlxyXG5cdFx0XHRyZXR1cm4ge307XHJcblx0XHR9XHJcblx0fVxyXG5cdGlzR2VuZXJhdGlvbigpIHtcclxuXHRcdHJldHVybiB1dGlscy5pc0dlbmVyYXRpb24odGhpcy50eXBlKTtcclxuXHR9XHJcblx0aXNNZWFzdXJlbWVudCgpIHtcclxuXHRcdHJldHVybiB1dGlscy5pc01lYXN1cmVtZW50KHRoaXMudHlwZSk7XHJcblx0fVxyXG5cdGlzU2V0dGluZygpIHtcclxuXHRcdHJldHVybiB1dGlscy5pc1NldHRpbmcodGhpcy50eXBlKTtcclxuXHR9XHJcblx0aXNWYWxpZCgpIHtcclxuXHRcdHJldHVybiAodXRpbHMuaXNNZWFzdXJlbWVudCh0aGlzLnR5cGUpIHx8IHV0aWxzLmlzR2VuZXJhdGlvbih0aGlzLnR5cGUpIHx8IHV0aWxzLmlzU2V0dGluZyh0aGlzLnR5cGUpKTtcclxuXHR9XHJcbn1cclxuXHJcbm1vZHVsZS5leHBvcnRzID0gQ29tbWFuZDsiLCAiY2xhc3MgQ29tbWFuZFJlc3VsdCB7XHJcblx0dmFsdWUgPSAwLjA7XHJcblx0c3VjY2VzcyA9IGZhbHNlO1xyXG5cdG1lc3NhZ2UgPSBcIlwiO1xyXG5cdHVuaXQgPSBcIlwiO1xyXG5cdHNlY29uZGFyeV92YWx1ZSA9IDAuMDtcclxuXHRzZWNvbmRhcnlfdW5pdCA9IFwiXCI7XHJcbn1cclxuXHJcbm1vZHVsZS5leHBvcnRzID0gQ29tbWFuZFJlc3VsdDsiLCAidmFyIGNvbnN0YW50cyA9IHJlcXVpcmUoXCIuLi9jb25zdGFudHNcIik7XHJcblxyXG4vKipcclxuICogQ3VycmVudCBzdGF0ZSBvZiB0aGUgbWV0ZXJcclxuICogKi9cclxuY2xhc3MgTWV0ZXJTdGF0ZSB7XHJcblx0Y29uc3RydWN0b3IoKSB7XHJcblx0XHR0aGlzLmZpcm13YXJlID0gXCJcIjsgLy8gRmlybXdhcmUgdmVyc2lvblxyXG5cdFx0dGhpcy5zZXJpYWwgPSBcIlwiOyAvLyBTZXJpYWwgbnVtYmVyXHJcblx0XHR0aGlzLm1vZGUgPSBjb25zdGFudHMuQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOO1xyXG5cdFx0dGhpcy5iYXR0ZXJ5ID0gMC4wO1xyXG5cdH1cclxuXHJcblx0aXNNZWFzdXJlbWVudCgpIHtcclxuXHRcdHJldHVybiB0aGlzLm1vZGUgPiBjb25zdGFudHMuQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOICYmIHRoaXMubW9kZSA8IGNvbnN0YW50cy5Db21tYW5kVHlwZS5PRkY7XHJcblx0fVxyXG5cclxuXHRpc0dlbmVyYXRpb24oKSB7XHJcblx0XHRyZXR1cm4gdGhpcy5tb2RlID4gY29uc3RhbnRzLkNvbW1hbmRUeXBlLk9GRiAmJiB0aGlzLm1vZGUgPCBjb25zdGFudHMuQ29tbWFuZFR5cGUuR0VOX1JFU0VSVkVEO1xyXG5cdH1cclxufVxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSBNZXRlclN0YXRlOyIsICJ2YXIgY29uc3RhbnRzID0gcmVxdWlyZShcIi4uL2NvbnN0YW50c1wiKTtcclxudmFyIE1ldGVyU3RhdGUgPSByZXF1aXJlKFwiLi9NZXRlclN0YXRlXCIpO1xyXG5cclxuLy8gQ3VycmVudCBzdGF0ZSBvZiB0aGUgYmx1ZXRvb3RoXHJcbmNsYXNzIEFQSVN0YXRlIHtcclxuXHRjb25zdHJ1Y3RvcigpIHtcclxuXHRcdHRoaXMuc3RhdGUgPSBjb25zdGFudHMuU3RhdGUuTk9UX0NPTk5FQ1RFRDtcclxuXHRcdHRoaXMucHJldl9zdGF0ZSA9IGNvbnN0YW50cy5TdGF0ZS5OT1RfQ09OTkVDVEVEO1xyXG5cdFx0dGhpcy5zdGF0ZV9jcHQgPSAwO1xyXG5cclxuXHRcdHRoaXMuc3RhcnRlZCA9IGZhbHNlOyAvLyBTdGF0ZSBtYWNoaW5lIHN0YXR1c1xyXG5cdFx0dGhpcy5zdG9wUmVxdWVzdCA9IGZhbHNlOyAvLyBUbyByZXF1ZXN0IGRpc2Nvbm5lY3RcclxuXHRcdHRoaXMubGFzdE1lYXN1cmUgPSB7fTsgLy8gQXJyYXkgd2l0aCBcIk1lYXN1cmVOYW1lXCIgOiB2YWx1ZVxyXG5cdFx0dGhpcy5sYXN0U2V0cG9pbnQgPSB7fTsgLy8gQXJyYXkgd2l0aCBcIlNldHBvaW50VHlwZVwiIDogdmFsdWVcclxuXHJcblx0XHQvLyBzdGF0ZSBvZiBjb25uZWN0ZWQgbWV0ZXJcclxuXHRcdHRoaXMubWV0ZXIgPSBuZXcgTWV0ZXJTdGF0ZSgpO1xyXG5cclxuXHRcdC8vIGxhc3QgbW9kYnVzIFJUVSBjb21tYW5kXHJcblx0XHR0aGlzLmNvbW1hbmQgPSBudWxsO1xyXG5cclxuXHRcdC8vIGxhc3QgbW9kYnVzIFJUVSBhbnN3ZXJcclxuXHRcdHRoaXMucmVzcG9uc2UgPSBudWxsO1xyXG5cclxuXHRcdC8vIGJsdWV0b290aCBwcm9wZXJ0aWVzXHJcblx0XHR0aGlzLmNoYXJSZWFkID0gbnVsbDtcclxuXHRcdHRoaXMuY2hhcldyaXRlID0gbnVsbDtcclxuXHRcdHRoaXMuYnRTZXJ2aWNlID0gbnVsbDtcclxuXHRcdHRoaXMuYnREZXZpY2UgPSBudWxsO1xyXG5cclxuXHRcdC8vIGVtdWxhdGVkIGNvbnRpbnVpdHkgY2hlY2tlclxyXG5cdFx0dGhpcy5jb250aW51aXR5ID0gZmFsc2U7XHJcblx0XHQvLyByZXNpc3RhbmNlIChPaG1zKSBiZWxvdyB3aGljaCB0aGUgY2lyY3VpdCBpcyByZXBvcnRlZCBhcyBjb250aW51b3VzXHJcblx0XHR0aGlzLmNvbnRpbnVpdHlUaHJlc2hvbGQgPSBjb25zdGFudHMuQ29udGludWl0eVRocmVzaG9sZE9obXM7XHJcblxyXG5cdFx0Ly8gYmF0dGVyeSByZWZyZXNoIGNvdW50ZXIgZm9yIHJlZ3VsYXIgYmF0dGVyeSBzdGF0dXMgdXBkYXRlc1xyXG5cdFx0dGhpcy5iYXR0ZXJ5UmVmcmVzaENvdW50ZXIgPSAwO1xyXG5cclxuXHRcdC8vIGdlbmVyYWwgc3RhdGlzdGljcyBmb3IgZGVidWdnaW5nXHJcblx0XHR0aGlzLnN0YXRzID0ge1xyXG5cdFx0XHRcInJlcXVlc3RzXCI6IDAsXHJcblx0XHRcdFwicmVzcG9uc2VzXCI6IDAsXHJcblx0XHRcdFwibW9kYnVzX2Vycm9yc1wiOiAwLFxyXG5cdFx0XHRcIkdBVFQgZGlzY29ubmVjdHNcIjogMCxcclxuXHRcdFx0XCJleGNlcHRpb25zXCI6IDAsXHJcblx0XHRcdFwic3ViY3JpYmVzXCI6IDAsXHJcblx0XHRcdFwiY29tbWFuZHNcIjogMCxcclxuXHRcdFx0XCJyZXNwb25zZVRpbWVcIjogMC4wLFxyXG5cdFx0XHRcImxhc3RSZXNwb25zZVRpbWVcIjogXCJcIixcclxuXHRcdFx0XCJsYXN0X2Nvbm5lY3RcIjogbmV3IERhdGUoMjAyMCwgMSwgMSkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHJcblx0XHR0aGlzLm9wdGlvbnMgPSB7XHJcblx0XHRcdFwiZm9yY2VEZXZpY2VTZWxlY3Rpb25cIjogdHJ1ZVxyXG5cdFx0fTtcclxuXHR9XHJcbn1cclxuXHJcbmxldCBidFN0YXRlID0gbmV3IEFQSVN0YXRlKCk7XHJcblxyXG5tb2R1bGUuZXhwb3J0cyA9IHsgQVBJU3RhdGUsIGJ0U3RhdGUgfTsiLCAiXCJ1c2Ugc3RyaWN0XCI7XHJcblxyXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiogTU9EQlVTIFJUVSBoYW5kbGluZyAqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cclxuXHJcbnZhciBsb2cgPSByZXF1aXJlKFwibG9nbGV2ZWxcIik7XHJcblxyXG5jb25zdCBTRU5FQ0FfTUJfU0xBVkVfSUQgPSAyNTsgLy8gTW9kYnVzIFJUVSBzbGF2ZSBJRFxyXG5cclxuY2xhc3MgTW9kYnVzRXJyb3IgZXh0ZW5kcyBFcnJvciB7XHJcblx0LyoqXHJcbiAgICAgKiBDcmVhdGVzIGEgbmV3IG1vZGJ1cyBlcnJvclxyXG4gICAgICogQHBhcmFtIHtTdHJpbmd9IG1lc3NhZ2UgbWVzc2FnZVxyXG4gICAgICogQHBhcmFtIHtudW1iZXJ9IGZjIGZ1bmN0aW9uIGNvZGVcclxuICAgICAqL1xyXG5cdGNvbnN0cnVjdG9yKG1lc3NhZ2UsIGZjKSB7XHJcblx0XHRzdXBlcihtZXNzYWdlKTtcclxuXHRcdHRoaXMubWVzc2FnZSA9IG1lc3NhZ2U7XHJcblx0XHR0aGlzLmZjID0gZmM7XHJcblx0fVxyXG59XHJcblxyXG4vKipcclxuICogUmV0dXJucyB0aGUgNCBieXRlcyBDUkMgY29kZSBmcm9tIHRoZSBidWZmZXIgY29udGVudHNcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gYnVmZmVyXHJcbiAqL1xyXG5mdW5jdGlvbiBjcmMxNihidWZmZXIpIHtcclxuXHR2YXIgY3JjID0gMHhGRkZGO1xyXG5cdHZhciBvZGQ7XHJcblxyXG5cdGZvciAodmFyIGkgPSAwOyBpIDwgYnVmZmVyLmxlbmd0aDsgaSsrKSB7XHJcblx0XHRjcmMgPSBjcmMgXiBidWZmZXJbaV07XHJcblxyXG5cdFx0Zm9yICh2YXIgaiA9IDA7IGogPCA4OyBqKyspIHtcclxuXHRcdFx0b2RkID0gY3JjICYgMHgwMDAxO1xyXG5cdFx0XHRjcmMgPSBjcmMgPj4gMTtcclxuXHRcdFx0aWYgKG9kZCkge1xyXG5cdFx0XHRcdGNyYyA9IGNyYyBeIDB4QTAwMTtcclxuXHRcdFx0fVxyXG5cdFx0fVxyXG5cdH1cclxuXHJcblx0cmV0dXJuIGNyYztcclxufVxyXG5cclxuLyoqXHJcbiAqIE1ha2UgYSBNb2RidXMgUmVhZCBIb2xkaW5nIFJlZ2lzdGVycyAoRkM9MDMpIHRvIHNlcmlhbCBwb3J0XHJcbiAqIFxyXG4gKiBAcGFyYW0ge251bWJlcn0gSUQgc2xhdmUgSURcclxuICogQHBhcmFtIHtudW1iZXJ9IGNvdW50IG51bWJlciBvZiByZWdpc3RlcnMgdG8gcmVhZFxyXG4gKiBAcGFyYW0ge251bWJlcn0gcmVnaXN0ZXIgc3RhcnRpbmcgcmVnaXN0ZXJcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VGQzMoSUQsIGNvdW50LCByZWdpc3Rlcikge1xyXG5cdGNvbnN0IGJ1ZmZlciA9IG5ldyBBcnJheUJ1ZmZlcig4KTtcclxuXHRjb25zdCB2aWV3ID0gbmV3IERhdGFWaWV3KGJ1ZmZlcik7XHJcblx0dmlldy5zZXRVaW50OCgwLCBJRCk7XHJcblx0dmlldy5zZXRVaW50OCgxLCAzKTtcclxuXHR2aWV3LnNldFVpbnQxNigyLCByZWdpc3RlciwgZmFsc2UpO1xyXG5cdHZpZXcuc2V0VWludDE2KDQsIGNvdW50LCBmYWxzZSk7XHJcblx0dmFyIGNyYyA9IGNyYzE2KG5ldyBVaW50OEFycmF5KGJ1ZmZlci5zbGljZSgwLCAtMikpKTtcclxuXHR2aWV3LnNldFVpbnQxNig2LCBjcmMsIHRydWUpO1xyXG5cdHJldHVybiBidWZmZXI7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBXcml0ZSBhIE1vZGJ1cyBcIlByZXNldCBNdWx0aXBsZSBSZWdpc3RlcnNcIiAoRkM9MTYpIHRvIHNlcmlhbCBwb3J0LlxyXG4gKlxyXG4gKiBAcGFyYW0ge251bWJlcn0gYWRkcmVzcyB0aGUgc2xhdmUgdW5pdCBhZGRyZXNzLlxyXG4gKiBAcGFyYW0ge251bWJlcn0gZGF0YUFkZHJlc3MgdGhlIERhdGEgQWRkcmVzcyBvZiB0aGUgZmlyc3QgcmVnaXN0ZXIuXHJcbiAqIEBwYXJhbSB7QXJyYXl9IGFycmF5IHRoZSBhcnJheSBvZiB2YWx1ZXMgdG8gd3JpdGUgdG8gcmVnaXN0ZXJzLlxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZUZDMTYoYWRkcmVzcywgZGF0YUFkZHJlc3MsIGFycmF5KSB7XHJcblx0Y29uc3QgY29kZSA9IDE2O1xyXG5cclxuXHQvLyBzYW5pdHkgY2hlY2tcclxuXHRpZiAodHlwZW9mIGFkZHJlc3MgPT09IFwidW5kZWZpbmVkXCIgfHwgdHlwZW9mIGRhdGFBZGRyZXNzID09PSBcInVuZGVmaW5lZFwiKSB7XHJcblx0XHRyZXR1cm47XHJcblx0fVxyXG5cclxuXHRsZXQgZGF0YUxlbmd0aCA9IGFycmF5Lmxlbmd0aDtcclxuXHJcblx0Y29uc3QgY29kZUxlbmd0aCA9IDcgKyAyICogZGF0YUxlbmd0aDtcclxuXHRjb25zdCBidWYgPSBuZXcgQXJyYXlCdWZmZXIoY29kZUxlbmd0aCArIDIpOyAvLyBhZGQgMiBjcmMgYnl0ZXNcclxuXHRjb25zdCBkdiA9IG5ldyBEYXRhVmlldyhidWYpO1xyXG5cclxuXHRkdi5zZXRVaW50OCgwLCBhZGRyZXNzKTtcclxuXHRkdi5zZXRVaW50OCgxLCBjb2RlKTtcclxuXHRkdi5zZXRVaW50MTYoMiwgZGF0YUFkZHJlc3MsIGZhbHNlKTtcclxuXHRkdi5zZXRVaW50MTYoNCwgZGF0YUxlbmd0aCwgZmFsc2UpO1xyXG5cdGR2LnNldFVpbnQ4KDYsIGRhdGFMZW5ndGggKiAyKTtcclxuXHJcblx0Ly8gY29weSBjb250ZW50IG9mIGFycmF5IHRvIGJ1ZlxyXG5cdGZvciAobGV0IGkgPSAwOyBpIDwgZGF0YUxlbmd0aDsgaSsrKSB7XHJcblx0XHRkdi5zZXRVaW50MTYoNyArIDIgKiBpLCBhcnJheVtpXSwgZmFsc2UpO1xyXG5cdH1cclxuXHRjb25zdCBjcmMgPSBjcmMxNihuZXcgVWludDhBcnJheShidWYuc2xpY2UoMCwgLTIpKSk7XHJcblx0Ly8gYWRkIGNyYyBieXRlcyB0byBidWZmZXJcclxuXHRkdi5zZXRVaW50MTYoY29kZUxlbmd0aCwgY3JjLCB0cnVlKTtcclxuXHRyZXR1cm4gYnVmO1xyXG59XHJcblxyXG4vKipcclxuICogUmV0dXJucyB0aGUgcmVnaXN0ZXJzIHZhbHVlcyBmcm9tIGEgRkMwMyBhbnN3ZXIgYnkgUlRVIHNsYXZlXHJcbiAqIFxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSByZXNwb25zZVxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VGQzMocmVzcG9uc2UpIHtcclxuXHRpZiAoIShyZXNwb25zZSBpbnN0YW5jZW9mIEFycmF5QnVmZmVyKSkge1xyXG5cdFx0cmV0dXJuIG51bGw7XHJcblx0fVxyXG5cdGNvbnN0IHZpZXcgPSBuZXcgRGF0YVZpZXcocmVzcG9uc2UpO1xyXG5cclxuXHQvLyBJbnZhbGlkIG1vZGJ1cyBwYWNrZXRcclxuXHRpZiAocmVzcG9uc2UuYnl0ZUxlbmd0aCA8IDUpIHtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIkFuc3dlciB0b28gc2hvcnQgKFwiICsgcmVzcG9uc2UuYnl0ZUxlbmd0aCArIFwiIGJ5dGVzKVwiLCAzKTtcclxuXHR9XHJcblxyXG5cdHZhciBjb21wdXRlZF9jcmMgPSBjcmMxNihuZXcgVWludDhBcnJheShyZXNwb25zZS5zbGljZSgwLCAtMikpKTtcclxuXHR2YXIgYWN0dWFsX2NyYyA9IHZpZXcuZ2V0VWludDE2KHZpZXcuYnl0ZUxlbmd0aCAtIDIsIHRydWUpO1xyXG5cclxuXHRpZiAoY29tcHV0ZWRfY3JjICE9IGFjdHVhbF9jcmMpIHtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIldyb25nIENSQyAoZXhwZWN0ZWQ6XCIgKyBjb21wdXRlZF9jcmMgKyBcIixnb3Q6XCIgKyBhY3R1YWxfY3JjICsgXCIpXCIsIDMpO1xyXG5cdH1cclxuXHJcblx0dmFyIGFkZHJlc3MgPSB2aWV3LmdldFVpbnQ4KDApO1xyXG5cdGlmIChhZGRyZXNzICE9IFNFTkVDQV9NQl9TTEFWRV9JRCkge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3Jvbmcgc2xhdmUgSUQgOlwiICsgYWRkcmVzcywgMyk7XHJcblx0fVxyXG5cclxuXHR2YXIgZmMgPSB2aWV3LmdldFVpbnQ4KDEpO1xyXG5cdGlmIChmYyA+IDEyOCkge1xyXG5cdFx0dmFyIGV4cCA9IHZpZXcuZ2V0VWludDgoMik7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJFeGNlcHRpb24gYnkgc2xhdmU6XCIgKyBleHAsIDMpO1xyXG5cdH1cclxuXHRpZiAoZmMgIT0gMykge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3JvbmcgRkMgOlwiICsgZmMsIGZjKTtcclxuXHR9XHJcblxyXG5cdC8vIExlbmd0aCBpbiBieXRlcyBmcm9tIHNsYXZlIGFuc3dlclxyXG5cdHZhciBsZW5ndGggPSB2aWV3LmdldFVpbnQ4KDIpO1xyXG5cdGlmIChsZW5ndGggIT0gdmlldy5ieXRlTGVuZ3RoIC0gNSkge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3JvbmcgZGF0YSBsZW5ndGggKGFubm91bmNlZDpcIiArIGxlbmd0aCArIFwiLGdvdDpcIiArICh2aWV3LmJ5dGVMZW5ndGggLSA1KSArIFwiKVwiLCAzKTtcclxuXHR9XHJcblxyXG5cdGNvbnN0IGJ1ZmZlciA9IG5ldyBBcnJheUJ1ZmZlcihsZW5ndGgpO1xyXG5cdGNvbnN0IHJlZ2lzdGVycyA9IG5ldyBEYXRhVmlldyhidWZmZXIpO1xyXG5cclxuXHRmb3IgKHZhciBpID0gMzsgaSA8IHZpZXcuYnl0ZUxlbmd0aCAtIDI7IGkgKz0gMikge1xyXG5cdFx0dmFyIHJlZyA9IHZpZXcuZ2V0SW50MTYoaSwgZmFsc2UpO1xyXG5cdFx0cmVnaXN0ZXJzLnNldEludDE2KGkgLSAzLCByZWcsIGZhbHNlKTtcclxuXHRcdHZhciBpZHggPSAoKGkgLSAzKSAvIDIgKyAxKTtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlZ2lzdGVyIFwiICsgaWR4ICsgXCIvXCIgKyAobGVuZ3RoIC8gMikgKyBcIiA9IFwiICsgcmVnKTtcclxuXHR9XHJcblxyXG5cdHJldHVybiByZWdpc3RlcnM7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBDaGVjayBpZiB0aGUgRkMxNiByZXNwb25zZSBpcyBjb3JyZWN0IChDUkMsIHJldHVybiBjb2RlKSBBTkQgb3B0aW9uYWxseSBtYXRjaGluZyB0aGUgcmVnaXN0ZXIgbGVuZ3RoIGV4cGVjdGVkXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IHJlc3BvbnNlIG1vZGJ1cyBydHUgcmF3IG91dHB1dFxyXG4gKiBAcGFyYW0ge251bWJlcn0gZXhwZWN0ZWQgbnVtYmVyIG9mIGV4cGVjdGVkIHdyaXR0ZW4gcmVnaXN0ZXJzIGZyb20gc2xhdmUuIElmIDw9MCwgaXQgd2lsbCBub3QgYmUgY2hlY2tlZC5cclxuICogQHJldHVybnMge2Jvb2xlYW59IHRydWUgaWYgYWxsIHJlZ2lzdGVycyBoYXZlIGJlZW4gd3JpdHRlblxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VGQzE2Y2hlY2tlZChyZXNwb25zZSwgZXhwZWN0ZWQpIHtcclxuXHR0cnkge1xyXG5cdFx0Y29uc3QgcmVzdWx0ID0gcGFyc2VGQzE2KHJlc3BvbnNlKTtcclxuXHRcdHJldHVybiAoZXhwZWN0ZWQgPD0gMCB8fCByZXN1bHRbMV0gPT09IGV4cGVjdGVkKTsgLy8gY2hlY2sgaWYgbGVuZ3RoIGlzIG1hdGNoaW5nXHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy5lcnJvcihcIkZDMTYgYW5zd2VyIGVycm9yXCIsIGVycik7XHJcblx0XHRyZXR1cm4gZmFsc2U7XHJcblx0fVxyXG59XHJcblxyXG4vKipcclxuICogUGFyc2UgdGhlIGFuc3dlciB0byB0aGUgd3JpdGUgbXVsdGlwbGUgcmVnaXN0ZXJzIGZyb20gdGhlIHNsYXZlXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IHJlc3BvbnNlXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZUZDMTYocmVzcG9uc2UpIHtcclxuXHRpZiAoIShyZXNwb25zZSBpbnN0YW5jZW9mIEFycmF5QnVmZmVyKSkge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiTm8gYW5zd2VyXCIsIDE2KTtcclxuXHR9XHJcblx0Y29uc3QgdmlldyA9IG5ldyBEYXRhVmlldyhyZXNwb25zZSk7XHJcblxyXG5cdGlmIChyZXNwb25zZS5ieXRlTGVuZ3RoIDwgNSkge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiQW5zd2VyIHRvbyBzaG9ydCAoXCIgKyByZXNwb25zZS5ieXRlTGVuZ3RoICsgXCIgYnl0ZXMpXCIsIDE2KTtcclxuXHR9XHJcblxyXG5cdHZhciBzbGF2ZSA9IHZpZXcuZ2V0VWludDgoMCk7XHJcblxyXG5cdGlmIChzbGF2ZSAhPSBTRU5FQ0FfTUJfU0xBVkVfSUQpIHtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIldyb25nIHNsYXZlIElEIDpcIiArIHNsYXZlLCAxNik7XHJcblx0fVxyXG5cclxuXHR2YXIgZmMgPSB2aWV3LmdldFVpbnQ4KDEpO1xyXG5cdGlmIChmYyA+IDEyOCkge1xyXG5cdFx0dmFyIGV4cCA9IHZpZXcuZ2V0VWludDgoMik7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJFeGNlcHRpb24gOlwiICsgZXhwLCAxNik7XHJcblx0fVxyXG5cdGlmIChmYyAhPSAxNikge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3JvbmcgRkMgOlwiICsgZmMsIGZjKTtcclxuXHR9XHJcblx0dmFyIGNvbXB1dGVkX2NyYyA9IGNyYzE2KG5ldyBVaW50OEFycmF5KHJlc3BvbnNlLnNsaWNlKDAsIC0yKSkpO1xyXG5cdHZhciBhY3R1YWxfY3JjID0gdmlldy5nZXRVaW50MTYodmlldy5ieXRlTGVuZ3RoIC0gMiwgdHJ1ZSk7XHJcblxyXG5cdGlmIChjb21wdXRlZF9jcmMgIT0gYWN0dWFsX2NyYykge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3JvbmcgQ1JDIChleHBlY3RlZDpcIiArIGNvbXB1dGVkX2NyYyArIFwiLGdvdDpcIiArIGFjdHVhbF9jcmMgKyBcIilcIiwgMTYpO1xyXG5cdH1cclxuXHJcblx0aWYgKHJlc3BvbnNlLmJ5dGVMZW5ndGggPCA4KSB7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJBbnN3ZXIgdG9vIHNob3J0IChcIiArIHJlc3BvbnNlLmJ5dGVMZW5ndGggKyBcIiBieXRlcylcIiwgMTYpO1xyXG5cdH1cclxuXHJcblx0dmFyIGFkZHJlc3MgPSB2aWV3LmdldFVpbnQxNigyLCBmYWxzZSk7XHJcblx0dmFyIGxlbmd0aCA9IHZpZXcuZ2V0VWludDE2KDQsIGZhbHNlKTtcclxuXHRyZXR1cm4gW2FkZHJlc3MsIGxlbmd0aF07XHJcbn1cclxuXHJcblxyXG5cclxuXHJcbi8qKlxyXG4gKiBDb252ZXJ0cyB3aXRoIGJ5dGUgc3dhcCBBQiBDRCAtPiBDRCBBQiAtPiBmbG9hdFxyXG4gKiBAcGFyYW0ge0RhdGFWaWV3fSBkYXRhVmlldyBidWZmZXIgdmlldyB0byBwcm9jZXNzXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBvZmZzZXQgYnl0ZSBudW1iZXIgd2hlcmUgZmxvYXQgaW50byB0aGUgYnVmZmVyXHJcbiAqIEByZXR1cm5zIHtudW1iZXJ9IGNvbnZlcnRlZCB2YWx1ZVxyXG4gKi9cclxuZnVuY3Rpb24gZ2V0RmxvYXQzMkxFQlMoZGF0YVZpZXcsIG9mZnNldCkge1xyXG5cdGNvbnN0IGJ1ZmYgPSBuZXcgQXJyYXlCdWZmZXIoNCk7XHJcblx0Y29uc3QgZHYgPSBuZXcgRGF0YVZpZXcoYnVmZik7XHJcblx0ZHYuc2V0SW50MTYoMCwgZGF0YVZpZXcuZ2V0SW50MTYob2Zmc2V0ICsgMiwgZmFsc2UpLCBmYWxzZSk7XHJcblx0ZHYuc2V0SW50MTYoMiwgZGF0YVZpZXcuZ2V0SW50MTYob2Zmc2V0LCBmYWxzZSksIGZhbHNlKTtcclxuXHRyZXR1cm4gZHYuZ2V0RmxvYXQzMigwLCBmYWxzZSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBDb252ZXJ0cyB3aXRoIGJ5dGUgc3dhcCBBQiBDRCAtPiBDRCBBQiAtPiBVaW50MzJcclxuICogQHBhcmFtIHtEYXRhVmlld30gZGF0YVZpZXcgYnVmZmVyIHZpZXcgdG8gcHJvY2Vzc1xyXG4gKiBAcGFyYW0ge251bWJlcn0gb2Zmc2V0IGJ5dGUgbnVtYmVyIHdoZXJlIGZsb2F0IGludG8gdGhlIGJ1ZmZlclxyXG4gKiBAcmV0dXJucyB7bnVtYmVyfSBjb252ZXJ0ZWQgdmFsdWVcclxuICovXHJcbmZ1bmN0aW9uIGdldFVpbnQzMkxFQlMoZGF0YVZpZXcsIG9mZnNldCkge1xyXG5cdGNvbnN0IGJ1ZmYgPSBuZXcgQXJyYXlCdWZmZXIoNCk7XHJcblx0Y29uc3QgZHYgPSBuZXcgRGF0YVZpZXcoYnVmZik7XHJcblx0ZHYuc2V0SW50MTYoMCwgZGF0YVZpZXcuZ2V0SW50MTYob2Zmc2V0ICsgMiwgZmFsc2UpLCBmYWxzZSk7XHJcblx0ZHYuc2V0SW50MTYoMiwgZGF0YVZpZXcuZ2V0SW50MTYob2Zmc2V0LCBmYWxzZSksIGZhbHNlKTtcclxuXHRyZXR1cm4gZHYuZ2V0VWludDMyKDAsIGZhbHNlKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIENvbnZlcnRzIHdpdGggYnl0ZSBzd2FwIEFCIENEIC0+IENEIEFCIC0+IGZsb2F0XHJcbiAqIEBwYXJhbSB7RGF0YVZpZXd9IGRhdGFWaWV3IGJ1ZmZlciB2aWV3IHRvIHByb2Nlc3NcclxuICogQHBhcmFtIHtudW1iZXJ9IG9mZnNldCBieXRlIG51bWJlciB3aGVyZSBmbG9hdCBpbnRvIHRoZSBidWZmZXJcclxuICogQHBhcmFtIHt2YWx1ZX0gbnVtYmVyIHZhbHVlIHRvIHNldFxyXG4gKi9cclxuZnVuY3Rpb24gc2V0RmxvYXQzMkxFQlMoZGF0YVZpZXcsIG9mZnNldCwgdmFsdWUpIHtcclxuXHRjb25zdCBidWZmID0gbmV3IEFycmF5QnVmZmVyKDQpO1xyXG5cdGNvbnN0IGR2ID0gbmV3IERhdGFWaWV3KGJ1ZmYpO1xyXG5cdGR2LnNldEZsb2F0MzIoMCwgdmFsdWUsIGZhbHNlKTtcclxuXHRkYXRhVmlldy5zZXRJbnQxNihvZmZzZXQsIGR2LmdldEludDE2KDIsIGZhbHNlKSwgZmFsc2UpO1xyXG5cdGRhdGFWaWV3LnNldEludDE2KG9mZnNldCArIDIsIGR2LmdldEludDE2KDAsIGZhbHNlKSwgZmFsc2UpO1xyXG59XHJcblxyXG4vKipcclxuICogQ29udmVydHMgd2l0aCBieXRlIHN3YXAgQUIgQ0QgLT4gQ0QgQUIgXHJcbiAqIEBwYXJhbSB7RGF0YVZpZXd9IGRhdGFWaWV3IGJ1ZmZlciB2aWV3IHRvIHByb2Nlc3NcclxuICogQHBhcmFtIHtudW1iZXJ9IG9mZnNldCBieXRlIG51bWJlciB3aGVyZSB1aW50MzIgaW50byB0aGUgYnVmZmVyXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSB2YWx1ZSB2YWx1ZSB0byBzZXRcclxuICovXHJcbmZ1bmN0aW9uIHNldFVpbnQzMkxFQlMoZGF0YVZpZXcsIG9mZnNldCwgdmFsdWUpIHtcclxuXHRjb25zdCBidWZmID0gbmV3IEFycmF5QnVmZmVyKDQpO1xyXG5cdGNvbnN0IGR2ID0gbmV3IERhdGFWaWV3KGJ1ZmYpO1xyXG5cdGR2LnNldFVpbnQzMigwLCB2YWx1ZSwgZmFsc2UpO1xyXG5cdGRhdGFWaWV3LnNldEludDE2KG9mZnNldCwgZHYuZ2V0SW50MTYoMiwgZmFsc2UpLCBmYWxzZSk7XHJcblx0ZGF0YVZpZXcuc2V0SW50MTYob2Zmc2V0ICsgMiwgZHYuZ2V0SW50MTYoMCwgZmFsc2UpLCBmYWxzZSk7XHJcbn1cclxuXHJcbm1vZHVsZS5leHBvcnRzID0geyBtYWtlRkMzLCBnZXRGbG9hdDMyTEVCUywgbWFrZUZDMTYsIHNldEZsb2F0MzJMRUJTLCBzZXRVaW50MzJMRUJTLCBwYXJzZUZDMywgcGFyc2VGQzE2LCBwYXJzZUZDMTZjaGVja2VkLCBNb2RidXNFcnJvciwgU0VORUNBX01CX1NMQVZFX0lELCBnZXRVaW50MzJMRUJTLCBjcmMxNiB9OyIsICJcInVzZSBzdHJpY3RcIjtcclxuXHJcbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqIE1PREJVUyBSVFUgRlVOQ1RJT05TIEZPUiBTRU5FQ0EgKioqKioqKioqKioqKioqKioqKioqKi9cclxuXHJcbnZhciBtb2RidXMgPSByZXF1aXJlKFwiLi9tb2RidXNSdHVcIik7XHJcbnZhciBjb25zdGFudHMgPSByZXF1aXJlKFwiLi9jb25zdGFudHNcIik7XHJcbnZhciB1dGlscyA9IHJlcXVpcmUoXCIuL3V0aWxzXCIpO1xyXG5jb25zdCB7IGJ0U3RhdGUgfSA9IHJlcXVpcmUoXCIuL2NsYXNzZXMvQVBJU3RhdGVcIik7XHJcblxyXG52YXIgQ29tbWFuZFR5cGUgPSBjb25zdGFudHMuQ29tbWFuZFR5cGU7XHJcbmNvbnN0IFNFTkVDQV9NQl9TTEFWRV9JRCA9IG1vZGJ1cy5TRU5FQ0FfTUJfU0xBVkVfSUQ7IC8vIE1vZGJ1cyBSVFUgc2xhdmUgSURcclxuXHJcbi8vIEdlbmVyYXRpb24gdXNlcyAyMCBrSHogdGlja3MsIG9uZSB0aWNrIG1pbmltdW0gZm9yIGVhY2ggaGFsZiBwZXJpb2RcclxuY29uc3QgTUFYX0dFTl9GUkVRVUVOQ1lfSFogPSAxMDAwMDtcclxuY29uc3QgR0VOX1RJQ0tTX1BFUl9TRUNPTkQgPSAyMDAwMDtcclxuXHJcbi8vIFZhbHVlcyBvZiB0aGUgQ01EIHJlZ2lzdGVyIHVzZWQgdG8gYXBwbHkgc2V0dGluZ3NcclxuY29uc3QgQ01EX1NFVF9GTEFHUyA9IDI7IC8vIEFVWDEgPSBGTEFHU19TRVQgb3IgRkxBR1NfQ0xFQVIsIEFVWDIgPSBtYXNrXHJcbmNvbnN0IENNRF9TRVRfUE9XRVJfT0ZGX0RFTEFZID0gNzsgLy8gQVVYMSA9IGRlbGF5IGluIHNlY29uZHNcclxuY29uc3QgQ01EX1NFVF9UUklHR0VSX0xFVkVMID0gODsgLy8gQVVYMyA9IGxldmVsXHJcbmNvbnN0IEZMQUdTX1NFVCA9IDE7XHJcbmNvbnN0IEZMQUdfTUFOVUFMX0NPTERfSlVOQ1RJT05fTUVBUyA9IDB4MTAwMDtcclxuY29uc3QgRkxBR19NQU5VQUxfQ09MRF9KVU5DVElPTl9HRU4gPSAweDAwMDE7XHJcblxyXG4vLyBBdXRvIHBvd2VyIG9mZiBkZWxheXMgYWNjZXB0ZWQgYnkgdGhlIG1ldGVyIDogMCAoZGlzYWJsZWQpIG9yIHRoaXMgcmFuZ2VcclxuY29uc3QgTUlOX1BPV0VSX09GRl9ERUxBWV9TID0gNjA7XHJcbmNvbnN0IE1BWF9QT1dFUl9PRkZfREVMQVlfUyA9IDM2MDA7XHJcblxyXG4vKlxyXG4gKiBNb2RidXMgcmVnaXN0ZXJzIG1hcC4gRWFjaCByZWdpc3RlciBpcyAyIGJ5dGVzIHdpZGUuXHJcbiAqL1xyXG5jb25zdCBNU0NSZWdpc3RlcnMgPSB7XHJcblx0U2VyaWFsTnVtYmVyOiAxMCxcclxuXHRDdXJyZW50TW9kZTogMTAwLFxyXG5cdE1lYXN1cmVGbGFnczogMTAyLFxyXG5cdEFVWDM6IDEwNCxcclxuXHRDTUQ6IDEwNyxcclxuXHRBVVgxOiAxMDgsXHJcblx0TG9hZENlbGxNZWFzdXJlOiAxMTQsXHJcblx0VGVtcE1lYXN1cmU6IDEyMCxcclxuXHRSdGRUZW1wZXJhdHVyZU1lYXN1cmU6IDEyOCxcclxuXHRSdGRSZXNpc3RhbmNlTWVhc3VyZTogMTMwLFxyXG5cdEZyZXF1ZW5jeU1lYXN1cmU6IDE2NCxcclxuXHRNaW5NZWFzdXJlOiAxMzIsXHJcblx0TWF4TWVhc3VyZTogMTM0LFxyXG5cdEluc3RhbnRNZWFzdXJlOiAxMzYsXHJcblx0UG93ZXJPZmZEZWxheTogMTQyLFxyXG5cdFBvd2VyT2ZmUmVtYWluaW5nOiAxNDYsXHJcblx0UHVsc2VPRkZNZWFzdXJlOiAxNTAsXHJcblx0UHVsc2VPTk1lYXN1cmU6IDE1MixcclxuXHRTZW5zaWJpbGl0eV91U19PRkY6IDE2NixcclxuXHRTZW5zaWJpbGl0eV91U19PTjogMTY4LFxyXG5cdEJhdHRlcnlNZWFzdXJlOiAxNzQsXHJcblx0Q29sZEp1bmN0aW9uOiAxOTAsXHJcblx0VGhyZXNob2xkVV9GcmVxOiAxOTIsXHJcblx0R2VuZXJhdGlvbkZsYWdzOiAyMDIsXHJcblx0R0VOX0NNRDogMjA3LFxyXG5cdEdFTl9BVVgxOiAyMDgsXHJcblx0Q3VycmVudFNldHBvaW50OiAyMTAsXHJcblx0Vm9sdGFnZVNldHBvaW50OiAyMTIsXHJcblx0TG9hZENlbGxTZXRwb2ludDogMjE0LFxyXG5cdFRoZXJtb1RlbXBlcmF0dXJlU2V0cG9pbnQ6IDIyMCxcclxuXHRSVERUZW1wZXJhdHVyZVNldHBvaW50OiAyMjgsXHJcblx0R2VuQ29sZEp1bmN0aW9uOiAyNDAsXHJcblx0UHVsc2VzQ291bnQ6IDI1MixcclxuXHRGcmVxdWVuY3lUSUNLMTogMjU0LFxyXG5cdEZyZXF1ZW5jeVRJQ0syOiAyNTYsXHJcblx0R2VuVWhpZ2hQZXJjOiAyNjIsXHJcblx0R2VuVWxvd1BlcmM6IDI2NFxyXG59O1xyXG5cclxuLyoqXHJcbiAqIEdlbmVyYXRlIHRoZSBtb2RidXMgUlRVIHBhY2tldCB0byByZWFkIHRoZSBzZXJpYWwgbnVtYmVyXHJcbiAqICovXHJcbmZ1bmN0aW9uIG1ha2VTZXJpYWxOdW1iZXIoKSB7XHJcblx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMiwgTVNDUmVnaXN0ZXJzLlNlcmlhbE51bWJlcik7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBHZW5lcmF0ZSB0aGUgbW9kYnVzIFJUVSBwYWNrZXQgdG8gcmVhZCB0aGUgY3VycmVudCBtb2RlXHJcbiAqICovXHJcbmZ1bmN0aW9uIG1ha2VDdXJyZW50TW9kZSgpIHtcclxuXHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAxLCBNU0NSZWdpc3RlcnMuQ3VycmVudE1vZGUpO1xyXG59XHJcblxyXG4vKipcclxuICogR2VuZXJhdGUgdGhlIG1vZGJ1cyBSVFUgcGFja2V0IHRvIHJlYWQgdGhlIGN1cnJlbnQgYmF0dGVyeSBsZXZlbFxyXG4gKiAqL1xyXG5mdW5jdGlvbiBtYWtlQmF0dGVyeUxldmVsKCkge1xyXG5cdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5CYXR0ZXJ5TWVhc3VyZSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZXMgdGhlIHJlZ2lzdGVyIHdpdGggYmF0dGVyeSBsZXZlbFxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXIgRkMzIGFuc3dlciBcclxuICogQHJldHVybnMge251bWJlcn0gYmF0dGVyeSBsZXZlbCBpbiBWXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZUJhdHRlcnkoYnVmZmVyKSB7XHJcblx0dmFyIHJlZ2lzdGVycyA9IG1vZGJ1cy5wYXJzZUZDMyhidWZmZXIpO1xyXG5cdHJldHVybiBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVnaXN0ZXJzLCAwKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIFBhcnNlIHRoZSBTZW5lY2EgTVNDIHNlcmlhbCBhcyBwZXIgdGhlIFVJIGludGVyZmFjZVxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXIgbW9kYnVzIGFuc3dlciBwYWNrZXQgKEZDMylcclxuICovXHJcbmZ1bmN0aW9uIHBhcnNlU2VyaWFsTnVtYmVyKGJ1ZmZlcikge1xyXG5cdHZhciByZWdpc3RlcnMgPSBtb2RidXMucGFyc2VGQzMoYnVmZmVyKTtcclxuXHRpZiAocmVnaXN0ZXJzID09IG51bGwgfHwgcmVnaXN0ZXJzLmJ5dGVMZW5ndGggPCA0KSB7XHJcblx0XHR0aHJvdyBuZXcgRXJyb3IoXCJJbnZhbGlkIHNlcmlhbCBudW1iZXIgcmVzcG9uc2VcIik7XHJcblx0fVxyXG5cdGNvbnN0IHZhbDEgPSByZWdpc3RlcnMuZ2V0VWludDE2KDAsIGZhbHNlKTtcclxuXHRjb25zdCB2YWwyID0gcmVnaXN0ZXJzLmdldFVpbnQxNigyLCBmYWxzZSk7XHJcblx0Y29uc3Qgc2VyaWFsID0gKCh2YWwyIDw8IDE2KSArIHZhbDEpLnRvU3RyaW5nKCk7XHJcblx0aWYgKHNlcmlhbC5sZW5ndGggPiA1KSB7XHJcblx0XHRyZXR1cm4gc2VyaWFsLnN1YnN0cigwLCA1KSArIFwiX1wiICsgc2VyaWFsLnN1YnN0cig1LCBzZXJpYWwubGVuZ3RoIC0gNSk7XHJcblx0fVxyXG5cdHJldHVybiBzZXJpYWw7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZXMgdGhlIHN0YXRlIG9mIHRoZSBtZXRlci4gTWF5IHRocm93LlxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXIgbW9kYnVzIGFuc3dlciBwYWNrZXQgKEZDMylcclxuICogQHBhcmFtIHtDb21tYW5kVHlwZX0gY3VycmVudE1vZGUgaWYgdGhlIHJlZ2lzdGVycyBjb250YWlucyBhbiBJR05PUkUgdmFsdWUsIHJldHVybnMgdGhlIGN1cnJlbnQgbW9kZVxyXG4gKiBAcmV0dXJucyB7Q29tbWFuZFR5cGV9IG1ldGVyIG1vZGVcclxuICovXHJcbmZ1bmN0aW9uIHBhcnNlQ3VycmVudE1vZGUoYnVmZmVyLCBjdXJyZW50TW9kZSkge1xyXG5cdHZhciByZWdpc3RlcnMgPSBtb2RidXMucGFyc2VGQzMoYnVmZmVyKTtcclxuXHRpZiAocmVnaXN0ZXJzID09IG51bGwgfHwgcmVnaXN0ZXJzLmJ5dGVMZW5ndGggPCAyKSB7XHJcblx0XHR0aHJvdyBuZXcgRXJyb3IoXCJJbnZhbGlkIG1vZGUgcmVzcG9uc2VcIik7XHJcblx0fVxyXG5cdGNvbnN0IHZhbDEgPSByZWdpc3RlcnMuZ2V0VWludDE2KDAsIGZhbHNlKTtcclxuXHJcblx0aWYgKHZhbDEgPT0gQ29tbWFuZFR5cGUuUkVTRVJWRUQgfHwgdmFsMSA9PSBDb21tYW5kVHlwZS5HRU5fUkVTRVJWRUQgfHwgdmFsMSA9PSBDb21tYW5kVHlwZS5SRVNFUlZFRF8yKSB7IC8vIE11c3QgYmUgaWdub3JlZCwgaW50ZXJuYWwgc3RhdGVzIG9mIHRoZSBtZXRlclxyXG5cdFx0cmV0dXJuIGN1cnJlbnRNb2RlO1xyXG5cdH1cclxuXHRjb25zdCB2YWx1ZSA9IHV0aWxzLlBhcnNlKENvbW1hbmRUeXBlLCB2YWwxKTtcclxuXHRpZiAodmFsdWUgPT0gbnVsbClcclxuXHRcdHRocm93IG5ldyBFcnJvcihcIlVua25vd24gbWV0ZXIgbW9kZSA6IFwiICsgdmFsMSk7XHJcblxyXG5cdGlmICh2YWwxID09IGNvbnN0YW50cy5Db250aW51aXR5SW1wbCAmJiBidFN0YXRlLmNvbnRpbnVpdHkpXHJcblx0e1xyXG5cdFx0cmV0dXJuIENvbW1hbmRUeXBlLkNvbnRpbnVpdHk7XHJcblx0fVxyXG5cdHJldHVybiB2YWwxO1xyXG59XHJcbi8qKlxyXG4gKiBTZXRzIHRoZSBjdXJyZW50IG1vZGUuXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBtb2RlXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcnxudWxsfVxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZU1vZGVSZXF1ZXN0KG1vZGUpIHtcclxuXHRjb25zdCB2YWx1ZSA9IHV0aWxzLlBhcnNlKENvbW1hbmRUeXBlLCBtb2RlKTtcclxuXHRjb25zdCBDSEFOR0VfU1RBVFVTID0gMTtcclxuXHJcblx0Ly8gRmlsdGVyIGludmFsaWQgY29tbWFuZHNcclxuXHRpZiAodmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PSBDb21tYW5kVHlwZS5OT05FX1VOS05PV04pIHtcclxuXHRcdHJldHVybiBudWxsO1xyXG5cdH1cclxuXHJcblx0YnRTdGF0ZS5jb250aW51aXR5ID0gZmFsc2U7XHJcblxyXG5cdGlmIChtb2RlID4gQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOICYmIG1vZGUgPD0gQ29tbWFuZFR5cGUuT0ZGKSB7IC8vIE1lYXN1cmVtZW50c1xyXG5cdFx0aWYgKG1vZGUgPT0gQ29tbWFuZFR5cGUuQ29udGludWl0eSlcclxuXHRcdHtcclxuXHRcdFx0bW9kZSA9IGNvbnN0YW50cy5Db250aW51aXR5SW1wbDtcclxuXHRcdFx0YnRTdGF0ZS5jb250aW51aXR5ID0gdHJ1ZTtcclxuXHRcdH1cclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuQ01ELCBbQ0hBTkdFX1NUQVRVUywgbW9kZV0pO1xyXG5cdH1cclxuXHRlbHNlIGlmIChtb2RlID4gQ29tbWFuZFR5cGUuT0ZGICYmIG1vZGUgPCBDb21tYW5kVHlwZS5HRU5fUkVTRVJWRUQpIHsgLy8gR2VuZXJhdGlvbnNcclxuXHRcdHN3aXRjaCAobW9kZSkge1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0I6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fRTpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19KOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0s6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTDpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19OOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1I6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19UOlxyXG5cdFx0XHQvLyBDb2xkIGp1bmN0aW9uIG5vdCBjb25maWd1cmVkXHJcblx0XHRcdHJldHVybiBtb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuR0VOX0NNRCwgW0NIQU5HRV9TVEFUVVMsIG1vZGVdKTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1NTBfM1c6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTUwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3UxMDBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEwMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTIwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUFQxMDBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDUwMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwMF8yVzpcclxuXHRcdGRlZmF1bHQ6XHJcblx0XHRcdC8vIEFsbCB0aGUgc2ltcGxlIGNhc2VzIFxyXG5cdFx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkdFTl9DTUQsIFtDSEFOR0VfU1RBVFVTLCBtb2RlXSk7XHJcblx0XHR9XHJcblxyXG5cdH1cclxuXHRyZXR1cm4gbnVsbDtcclxufVxyXG5cclxuLyoqXHJcbiAqIFdoZW4gdGhlIG1ldGVyIGlzIG1lYXN1cmluZywgbWFrZSB0aGUgbW9kYnVzIHJlcXVlc3Qgb2YgdGhlIHZhbHVlXHJcbiAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IG1vZGVcclxuICogQHJldHVybnMge0FycmF5QnVmZmVyfSBtb2RidXMgUlRVIHBhY2tldFxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZU1lYXN1cmVSZXF1ZXN0KG1vZGUpIHtcclxuXHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRjYXNlIENvbW1hbmRUeXBlLk9GRjpcclxuXHRcdHJldHVybiBudWxsO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0I6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fRTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19KOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0s6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fTDpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19OOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX1I6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fUzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19UOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMiwgTVNDUmVnaXN0ZXJzLlRlbXBNZWFzdXJlKTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkNvbnRpbnVpdHk6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTUwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3U1MF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1NTBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1MTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3UxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEyMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTIwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMjBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDUwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUNTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQ1MDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfNFc6XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCA0LCBNU0NSZWdpc3RlcnMuUnRkVGVtcGVyYXR1cmVNZWFzdXJlKTsgLy8gVGVtcC1PaG1cclxuXHRjYXNlIENvbW1hbmRUeXBlLkZyZXF1ZW5jeTpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5GcmVxdWVuY3lNZWFzdXJlKTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLlB1bHNlVHJhaW46XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCA0LCBNU0NSZWdpc3RlcnMuUHVsc2VPRkZNZWFzdXJlKTsgLy8gT04tT0ZGXHJcblx0Y2FzZSBDb21tYW5kVHlwZS5Mb2FkQ2VsbDpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDQsIE1TQ1JlZ2lzdGVycy5Mb2FkQ2VsbE1lYXN1cmUpO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUubUFfcGFzc2l2ZTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLm1BX2FjdGl2ZTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlY6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5tVjpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDYsIE1TQ1JlZ2lzdGVycy5NaW5NZWFzdXJlKTsgLy8gTWluLU1heC1NZWFzXHJcblx0ZGVmYXVsdDpcclxuXHRcdHRocm93IG5ldyBFcnJvcihcIk1vZGUgbm90IG1hbmFnZWQgOlwiICsgYnRTdGF0ZS5tZXRlci5tb2RlKTtcclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZSB0aGUgbWVhc3VyZSByZWFkIGZyb20gdGhlIG1ldGVyXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGJ1ZmZlciBtb2RidXMgcnR1IGFuc3dlciAoRkMzKVxyXG4gKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBtb2RlIGN1cnJlbnQgbW9kZSBvZiB0aGUgbWV0ZXJcclxuICogQHJldHVybnMge2FycmF5fSBhbiBhcnJheSB3aXRoIGZpcnN0IGVsZW1lbnQgXCJNZWFzdXJlIG5hbWUgKHVuaXRzKVwiOlZhbHVlLCBzZWNvbmQgVGltZXN0YW1wOmFjcXVpc2l0aW9uXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZU1lYXN1cmUoYnVmZmVyLCBtb2RlKSB7XHJcblx0dmFyIHJlc3BvbnNlRkMzID0gbW9kYnVzLnBhcnNlRkMzKGJ1ZmZlcik7XHJcblx0dmFyIG1lYXMgPSAwLCBtZWFzMiwgbWluLCBtYXg7XHJcblxyXG5cdC8vIEFsbCBtZWFzdXJlcyBhcmUgZmxvYXRcclxuXHRpZiAocmVzcG9uc2VGQzMgPT0gbnVsbClcclxuXHRcdHJldHVybiB7fTtcclxuXHJcblx0c3dpdGNoIChtb2RlKSB7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fQjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19FOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0o6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fSzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19MOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX046XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fUjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19TOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX1Q6XHJcblx0XHRtZWFzID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdHZhciB2YWx1ZSA9IE1hdGgucm91bmQobWVhcyAqIDEwMCkgLyAxMDA7XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiVGVtcGVyYXR1cmVcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiB2YWx1ZSxcclxuXHRcdFx0XCJVbml0XCI6IFwiXHUwMEIwQ1wiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTUwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3U1MF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1NTBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1MTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3UxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEyMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTIwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMjBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDUwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUNTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQ1MDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfNFc6XHJcblx0XHRtZWFzID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdG1lYXMyID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCA0KTtcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJUZW1wZXJhdHVyZVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IE1hdGgucm91bmQobWVhcyAqIDEwKSAvIDEwLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJcdTAwQjBDXCIsXHJcblx0XHRcdFwiU2Vjb25kYXJ5RGVzY3JpcHRpb25cIjogXCJSZXNpc3RhbmNlXCIsXHJcblx0XHRcdFwiU2Vjb25kYXJ5VmFsdWVcIjogTWF0aC5yb3VuZChtZWFzMiAqIDEwKSAvIDEwLFxyXG5cdFx0XHRcIlNlY29uZGFyeVVuaXRcIjogXCJPaG1zXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkNvbnRpbnVpdHk6XHJcblx0XHRtZWFzMiA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgNCk7XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiQ29udGludWl0eVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IChtZWFzMiA8IGJ0U3RhdGUuY29udGludWl0eVRocmVzaG9sZCkgPyAxIDogMCxcclxuXHRcdFx0XCJVbml0XCI6IFwiTm9uZVwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeURlc2NyaXB0aW9uXCI6IFwiUmVzaXN0YW5jZVwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeVZhbHVlXCI6IE1hdGgucm91bmQobWVhczIgKiAxMCkgLyAxMCxcclxuXHRcdFx0XCJTZWNvbmRhcnlVbml0XCI6IFwiT2htc1wiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5GcmVxdWVuY3k6XHJcblx0XHRtZWFzID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdC8vIFNlbnNpYmlsaXRcdTAwRTAgbWFuY2FudGlcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJGcmVxdWVuY3lcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBNYXRoLnJvdW5kKG1lYXMgKiAxMCkgLyAxMCxcclxuXHRcdFx0XCJVbml0XCI6IFwiSHpcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUubUFfYWN0aXZlOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUubUFfcGFzc2l2ZTpcclxuXHRcdG1pbiA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgMCk7XHJcblx0XHRtYXggPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDQpO1xyXG5cdFx0bWVhcyA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgOCk7XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiQ3VycmVudFwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IE1hdGgucm91bmQobWVhcyAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiVW5pdFwiOiBcIm1BXCIsXHJcblx0XHRcdFwiTWluaW11bVwiOiBNYXRoLnJvdW5kKG1pbiAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiTWF4aW11bVwiOiBNYXRoLnJvdW5kKG1heCAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLlY6XHJcblx0XHRtaW4gPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDApO1xyXG5cdFx0bWF4ID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCA0KTtcclxuXHRcdG1lYXMgPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDgpO1xyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlZvbHRhZ2VcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBNYXRoLnJvdW5kKG1lYXMgKiAxMDApIC8gMTAwLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJWXCIsXHJcblx0XHRcdFwiTWluaW11bVwiOiBNYXRoLnJvdW5kKG1pbiAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiTWF4aW11bVwiOiBNYXRoLnJvdW5kKG1heCAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLm1WOlxyXG5cdFx0bWluID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdG1heCA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgNCk7XHJcblx0XHRtZWFzID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCA4KTtcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJWb2x0YWdlXCIsXHJcblx0XHRcdFwiVmFsdWVcIjogTWF0aC5yb3VuZChtZWFzICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJVbml0XCI6IFwibVZcIixcclxuXHRcdFx0XCJNaW5pbXVtXCI6IE1hdGgucm91bmQobWluICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJNYXhpbXVtXCI6IE1hdGgucm91bmQobWF4ICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUHVsc2VUcmFpbjpcclxuXHRcdC8vIFRoZSBtZXRlciBnaXZlcyB0aGUgY291bnQgb2YgZmFsbGluZyBlZGdlcyBmaXJzdCwgdGhlbiB0aGUgY291bnQgb2YgcmlzaW5nIGVkZ2VzXHJcblx0XHRtZWFzID0gbW9kYnVzLmdldFVpbnQzMkxFQlMocmVzcG9uc2VGQzMsIDQpO1xyXG5cdFx0bWVhczIgPSBtb2RidXMuZ2V0VWludDMyTEVCUyhyZXNwb25zZUZDMywgMCk7XHJcblx0XHQvLyBTb2dsaWEgZSBzZW5zaWJpbGl0XHUwMEUwIG1hbmNhbnRpXHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiUHVsc2UgT05cIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBtZWFzLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJcIixcclxuXHRcdFx0XCJTZWNvbmRhcnlEZXNjcmlwdGlvblwiOiBcIlB1bHNlIE9GRlwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeVZhbHVlXCI6IG1lYXMyLFxyXG5cdFx0XHRcIlNlY29uZGFyeVVuaXRcIjogXCJcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTG9hZENlbGw6XHJcblx0XHRtZWFzID0gTWF0aC5yb3VuZChtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDApICogMTAwMCkgLyAxMDAwO1xyXG5cdFx0Ly8gS2cgbWFuY2FudGlcclxuXHRcdC8vIFNlbnNpYmlsaXRcdTAwRTAsIHRhcmEsIHBvcnRhdGEgbWFuY2FudGlcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJJbWJhbGFuY2VcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBtZWFzLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJtVi9WXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRkZWZhdWx0OlxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlVua25vd25cIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBNYXRoLnJvdW5kKG1lYXMgKiAxMDAwKSAvIDEwMDAsXHJcblx0XHRcdFwiVW5pdFwiOiBcIj9cIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFJlYWRzIHRoZSBzdGF0dXMgZmxhZ3MgZnJvbSBtZWFzdXJlbWVudCBtb2RlXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gbW9kYnVzIFJUVSByZXF1ZXN0IHRvIHNlbmRcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VRdWFsaXR5Qml0UmVxdWVzdCgpIHtcclxuXHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAxLCBNU0NSZWdpc3RlcnMuTWVhc3VyZUZsYWdzKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIENoZWNrcyBpZiB0aGUgZXJyb3IgYml0IHN0YXR1c1xyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXJcclxuICogQHJldHVybnMge2Jvb2xlYW59IHRydWUgaWYgdGhlcmUgaXMgbm8gZXJyb3JcclxuICovXHJcbmZ1bmN0aW9uIGlzUXVhbGl0eVZhbGlkKGJ1ZmZlcikge1xyXG5cdHZhciByZXNwb25zZUZDMyA9IG1vZGJ1cy5wYXJzZUZDMyhidWZmZXIpO1xyXG5cdHJldHVybiAoKHJlc3BvbnNlRkMzLmdldFVpbnQxNigwLCBmYWxzZSkgJiAoMSA8PCAxMykpID09IDApO1xyXG59XHJcblxyXG4vKipcclxuICogUmVhZHMgdGhlIGdlbmVyYXRpb24gZmxhZ3Mgc3RhdHVzIGZyb20gdGhlIG1ldGVyXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gbW9kYnVzIFJUVSByZXF1ZXN0IHRvIHNlbmRcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VHZW5TdGF0dXNSZWFkKCkge1xyXG5cdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDEsIE1TQ1JlZ2lzdGVycy5HZW5lcmF0aW9uRmxhZ3MpO1xyXG59XHJcblxyXG4vKipcclxuICogQ2hlY2tzIGlmIHRoZSBlcnJvciBiaXQgaXMgTk9UIHNldCBpbiB0aGUgZ2VuZXJhdGlvbiBmbGFnc1xyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSByZXNwb25zZUZDM1xyXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gdHJ1ZSBpZiB0aGVyZSBpcyBubyBlcnJvclxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VHZW5TdGF0dXMoYnVmZmVyLCBtb2RlKSB7XHJcblx0dmFyIHJlc3BvbnNlRkMzID0gbW9kYnVzLnBhcnNlRkMzKGJ1ZmZlcik7XHJcblx0c3dpdGNoIChtb2RlKSB7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfYWN0aXZlOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21BX3Bhc3NpdmU6XHJcblx0XHRyZXR1cm4gKChyZXNwb25zZUZDMy5nZXRVaW50MTYoMCwgZmFsc2UpICYgKDEgPDwgMTUpKSA9PSAwKSAmJiAvLyBHZW4gZXJyb3JcclxuICAgICAgICAgICAgICAgICgocmVzcG9uc2VGQzMuZ2V0VWludDE2KDAsIGZhbHNlKSAmICgxIDw8IDE0KSkgPT0gMCk7IC8vIFNlbGYgZ2VuZXJhdGlvbiBJIGNoZWNrXHJcblx0ZGVmYXVsdDpcclxuXHRcdHJldHVybiAocmVzcG9uc2VGQzMuZ2V0VWludDE2KDAsIGZhbHNlKSAmICgxIDw8IDE1KSkgPT0gMDsgLy8gR2VuIGVycm9yXHJcblx0fVxyXG59XHJcblxyXG5cclxuLyoqXHJcbiAqIENoZWNrcyB0aGF0IHRoZSBzZXRwb2ludHMgb2YgYSBjb21tYW5kIG1ha2Ugc2Vuc2UgZm9yIHRoZSBtZXRlci5cclxuICogVGhlIHJlc3VsdCBpcyBhZHZpc29yeSA6IHRoZSBjb21tYW5kIGlzIHN0aWxsIGV4ZWN1dGVkLCBhcyBpdCBhbHdheXMgd2FzLlxyXG4gKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBtb2RlIGdlbmVyYXRpb24gb3Igc2V0dGluZyBjb21tYW5kXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBzZXRwb2ludCBmaXJzdCBzZXRwb2ludFxyXG4gKiBAcGFyYW0ge251bWJlcn0gc2V0cG9pbnQyIHNlY29uZCBzZXRwb2ludCAoZnJlcXVlbmN5IGluIEh6IGZvciBwdWxzZXMpXHJcbiAqIEByZXR1cm5zIHtzdHJpbmd8bnVsbH0gZGVzY3JpcHRpb24gb2YgdGhlIHByb2JsZW0sIG9yIG51bGwgaWYgdGhlIHNldHBvaW50cyBhcmUgdmFsaWRcclxuICovXHJcbmZ1bmN0aW9uIHZhbGlkYXRlU2V0cG9pbnRzKG1vZGUsIHNldHBvaW50LCBzZXRwb2ludDIpIHtcclxuXHRjb25zdCBpc1Bvc2l0aXZlID0gKHYpID0+IHR5cGVvZiB2ID09PSBcIm51bWJlclwiICYmIE51bWJlci5pc0Zpbml0ZSh2KSAmJiB2ID4gMDtcclxuXHRjb25zdCBpc0luUmFuZ2UgPSAodiwgbWluLCBtYXgpID0+IHR5cGVvZiB2ID09PSBcIm51bWJlclwiICYmIE51bWJlci5pc0Zpbml0ZSh2KSAmJiB2ID49IG1pbiAmJiB2IDw9IG1heDtcclxuXHJcblx0c3dpdGNoIChtb2RlKSB7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fRnJlcXVlbmN5OlxyXG5cdFx0aWYgKCFpc1Bvc2l0aXZlKHNldHBvaW50KSB8fCBzZXRwb2ludCA+IE1BWF9HRU5fRlJFUVVFTkNZX0haKVxyXG5cdFx0XHRyZXR1cm4gXCJGcmVxdWVuY3kgbXVzdCBiZSBhYm92ZSAwIGFuZCBhdCBtb3N0IFwiICsgTUFYX0dFTl9GUkVRVUVOQ1lfSFogKyBcIiBIelwiO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUHVsc2VUcmFpbjpcclxuXHRcdGlmICghaXNJblJhbmdlKHNldHBvaW50LCAwLCAweDdGRkZGRkZGKSlcclxuXHRcdFx0cmV0dXJuIFwiUHVsc2VzIGNvdW50IG11c3QgYmUgYSBwb3NpdGl2ZSBudW1iZXJcIjtcclxuXHRcdGlmICghaXNQb3NpdGl2ZShzZXRwb2ludDIpIHx8IHNldHBvaW50MiA+IE1BWF9HRU5fRlJFUVVFTkNZX0haKVxyXG5cdFx0XHRyZXR1cm4gXCJQdWxzZXMgZnJlcXVlbmN5IG11c3QgYmUgYWJvdmUgMCBhbmQgYXQgbW9zdCBcIiArIE1BWF9HRU5fRlJFUVVFTkNZX0haICsgXCIgSHpcIjtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1Vsb3c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVWhpZ2g6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVVRocmVzaG9sZF9GOlxyXG5cdFx0aWYgKCFpc0luUmFuZ2Uoc2V0cG9pbnQsIDAsIGNvbnN0YW50cy5NQVhfVV9HRU4pKVxyXG5cdFx0XHRyZXR1cm4gXCJWb2x0YWdlIG11c3QgYmUgYmV0d2VlbiAwIGFuZCBcIiArIGNvbnN0YW50cy5NQVhfVV9HRU4gKyBcIiBWXCI7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9TaHV0ZG93bkRlbGF5OlxyXG5cdFx0aWYgKHNldHBvaW50ICE9PSAwICYmICFpc0luUmFuZ2Uoc2V0cG9pbnQsIE1JTl9QT1dFUl9PRkZfREVMQVlfUywgTUFYX1BPV0VSX09GRl9ERUxBWV9TKSlcclxuXHRcdFx0cmV0dXJuIFwiRGVsYXkgbXVzdCBiZSAwIChubyBhdXRvIHBvd2VyIG9mZikgb3IgYmV0d2VlbiBcIiArIE1JTl9QT1dFUl9PRkZfREVMQVlfUyArIFwiIGFuZCBcIiArIE1BWF9QT1dFUl9PRkZfREVMQVlfUyArIFwiIHNcIjtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX0NvbnRpbnVpdHlUaHJlc2hvbGQ6XHJcblx0XHRpZiAoIWlzUG9zaXRpdmUoc2V0cG9pbnQpKVxyXG5cdFx0XHRyZXR1cm4gXCJDb250aW51aXR5IHRocmVzaG9sZCBtdXN0IGJlIGFib3ZlIDAgT2htXCI7XHJcblx0XHRicmVhaztcclxuXHRkZWZhdWx0OlxyXG5cdFx0YnJlYWs7XHJcblx0fVxyXG5cdHJldHVybiBudWxsO1xyXG59XHJcblxyXG4vKipcclxuICogU3BsaXRzIHRoZSBwZXJpb2Qgb2YgYSBmcmVxdWVuY3kgaW50byB0aGUgZHVyYXRpb25zIG9mIHRoZSB0d28gbGV2ZWxzLlxyXG4gKiBUaGUgbWV0ZXIgY291bnRzIDUwIFx1MDBCNXMgdGlja3MgYW5kIGEgZHVyYXRpb24gb2YgMCB0aWNrIGZyZWV6ZXMgaXRzIG91dHB1dCBmb3IgaG91cnMsXHJcbiAqIHNvIGVhY2ggbGV2ZWwgbGFzdHMgb25lIHRpY2sgYXQgbGVhc3Qgd2hlbiB0aGUgZnJlcXVlbmN5IGlzIGEgdXNhYmxlIG51bWJlci5cclxuICogQHBhcmFtIHtudW1iZXJ9IGZyZXF1ZW5jeSBpbiBIelxyXG4gKiBAcmV0dXJucyB7bnVtYmVyW119IFRJQ0sxIGFuZCBUSUNLMlxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZUdlblRpY2tzKGZyZXF1ZW5jeSkge1xyXG5cdHZhciB0b3RhbCA9IE1hdGgucm91bmQoR0VOX1RJQ0tTX1BFUl9TRUNPTkQgLyBmcmVxdWVuY3kpO1xyXG5cdGlmICh0eXBlb2YgZnJlcXVlbmN5ID09PSBcIm51bWJlclwiICYmIE51bWJlci5pc0Zpbml0ZShmcmVxdWVuY3kpICYmIGZyZXF1ZW5jeSA+IDApIHtcclxuXHRcdHRvdGFsID0gTWF0aC5tYXgodG90YWwsIDIpO1xyXG5cdH1cclxuXHRjb25zdCB0aWNrMSA9IE1hdGguZmxvb3IodG90YWwgLyAyKTtcclxuXHRyZXR1cm4gW3RpY2sxLCB0b3RhbCAtIHRpY2sxXTtcclxufVxyXG5cclxuLyoqXHJcbiAqIFJldHVybnMgYSBidWZmZXIgd2l0aCB0aGUgbW9kYnVzLXJ0dSByZXF1ZXN0IHRvIGJlIHNlbnQgdG8gU2VuZWNhXHJcbiAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IG1vZGUgZ2VuZXJhdGlvbiBtb2RlXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBzZXRwb2ludCB0aGUgdmFsdWUgdG8gc2V0IChtVi9WL0EvSHovXHUwMEIwQykgZXhjZXB0IGZvciBwdWxzZXMgbnVtX3B1bHNlc1xyXG4gKiBAcGFyYW0ge251bWJlcn0gc2V0cG9pbnQyIGZyZXF1ZW5jeSBpbiBIelxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZVNldHBvaW50UmVxdWVzdChtb2RlLCBzZXRwb2ludCwgc2V0cG9pbnQyKSB7XHJcblx0dmFyIHRpY2tzLCByZWdpc3RlcnM7XHJcblx0dmFyIGR0ID0gbmV3IEFycmF5QnVmZmVyKDQpO1xyXG5cdHZhciBkdiA9IG5ldyBEYXRhVmlldyhkdCk7XHJcblxyXG5cdG1vZGJ1cy5zZXRGbG9hdDMyTEVCUyhkdiwgMCwgc2V0cG9pbnQpO1xyXG5cdGNvbnN0IHNwID0gW2R2LmdldFVpbnQxNigwLCBmYWxzZSksIGR2LmdldFVpbnQxNigyLCBmYWxzZSldO1xyXG5cclxuXHR2YXIgZHRJbnQgPSBuZXcgQXJyYXlCdWZmZXIoNCk7XHJcblx0dmFyIGR2SW50ID0gbmV3IERhdGFWaWV3KGR0SW50KTtcclxuXHRtb2RidXMuc2V0VWludDMyTEVCUyhkdkludCwgMCwgc2V0cG9pbnQpO1xyXG5cdGNvbnN0IHNwSW50ID0gW2R2SW50LmdldFVpbnQxNigwLCBmYWxzZSksIGR2SW50LmdldFVpbnQxNigyLCBmYWxzZSldO1xyXG5cclxuXHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9WOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21WOlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuVm9sdGFnZVNldHBvaW50LCBzcCldOyAvLyBWIC8gbVYgc2V0cG9pbnRcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9hY3RpdmU6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfcGFzc2l2ZTpcclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkN1cnJlbnRTZXRwb2ludCwgc3ApXTsgLy8gSSBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1NTBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEyMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDUwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMDBfMlc6XHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5SVERUZW1wZXJhdHVyZVNldHBvaW50LCBzcCldOyAvLyBcdTAwQjBDIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0I6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0U6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0o6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0s6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0w6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX046XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1I6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1M6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1Q6XHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5UaGVybW9UZW1wZXJhdHVyZVNldHBvaW50LCBzcCldOyAvLyBcdTAwQjBDIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fTG9hZENlbGw6XHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5Mb2FkQ2VsbFNldHBvaW50LCBzcCldOyAvLyBtVi9WIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fRnJlcXVlbmN5OlxyXG5cdFx0ZHQgPSBuZXcgQXJyYXlCdWZmZXIoOCk7IC8vIDIgVWludDMyXHJcblx0XHRkdiA9IG5ldyBEYXRhVmlldyhkdCk7XHJcblxyXG5cdFx0dGlja3MgPSBtYWtlR2VuVGlja3Moc2V0cG9pbnQpO1xyXG5cdFx0ZHYuc2V0VWludDMyKDAsIHRpY2tzWzBdLCBmYWxzZSk7IC8vIFRJQ0sxXHJcblx0XHRkdi5zZXRVaW50MzIoNCwgdGlja3NbMV0sIGZhbHNlKTsgLy8gVElDSzJcclxuXHJcblx0XHQvLyBCeXRlLXN3YXBwZWQgbGl0dGxlIGVuZGlhblxyXG5cdFx0cmVnaXN0ZXJzID0gW2R2LmdldFVpbnQxNigyLCBmYWxzZSksIGR2LmdldFVpbnQxNigwLCBmYWxzZSksXHJcblx0XHRcdGR2LmdldFVpbnQxNig2LCBmYWxzZSksIGR2LmdldFVpbnQxNig0LCBmYWxzZSldO1xyXG5cclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkZyZXF1ZW5jeVRJQ0sxLCByZWdpc3RlcnMpXTtcclxuXHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUHVsc2VUcmFpbjpcclxuXHRcdGR0ID0gbmV3IEFycmF5QnVmZmVyKDEyKTsgLy8gMyBVaW50MzIgXHJcblx0XHRkdiA9IG5ldyBEYXRhVmlldyhkdCk7XHJcblxyXG5cdFx0dGlja3MgPSBtYWtlR2VuVGlja3Moc2V0cG9pbnQyKTtcclxuXHJcblx0XHQvLyBUaGUgbWV0ZXIgY291bnRzIHRoZSBsZXZlbCBjaGFuZ2VzIDogdHdvIGZvciBlYWNoIHB1bHNlXHJcblx0XHRkdi5zZXRVaW50MzIoMCwgMiAqIHNldHBvaW50LCBmYWxzZSk7IC8vIE5VTV9QVUxTRVNcclxuXHRcdGR2LnNldFVpbnQzMig0LCB0aWNrc1swXSwgZmFsc2UpOyAvLyBUSUNLMVxyXG5cdFx0ZHYuc2V0VWludDMyKDgsIHRpY2tzWzFdLCBmYWxzZSk7IC8vIFRJQ0syXHJcblxyXG5cdFx0cmVnaXN0ZXJzID0gW2R2LmdldFVpbnQxNigyLCBmYWxzZSksIGR2LmdldFVpbnQxNigwLCBmYWxzZSldO1xyXG5cdFx0dmFyIHAxID0gbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLlB1bHNlc0NvdW50LCByZWdpc3RlcnMpOyAvLyBtdXN0IHNwbGl0IGluIHR3byB0byBzdGF5IDw9IDIwIGJ5dGVzIGZvciB0aGUgZnVsbCBydHUgcGFja2V0XHJcbiAgICAgICAgICAgIFxyXG5cdFx0cmVnaXN0ZXJzID0gWyBkdi5nZXRVaW50MTYoNiwgZmFsc2UpLCBkdi5nZXRVaW50MTYoNCwgZmFsc2UpLFxyXG5cdFx0XHRkdi5nZXRVaW50MTYoMTAsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDgsIGZhbHNlKV07XHJcblx0XHR2YXIgcDIgPSBtb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuRnJlcXVlbmN5VElDSzEsIHJlZ2lzdGVycyk7XHJcblx0XHRyZXR1cm4gW3AxLCBwMl07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVVRocmVzaG9sZF9GOlxyXG5cdFx0Ly8gVSBtaW4gZm9yIGZyZXEgbWVhc3VyZW1lbnQuIFRoZSBjb21tYW5kIG1ha2VzIHRoZSBtZXRlciBsb2FkIHRoZSBsZXZlbCwgYSB3cml0ZSB0byBUaHJlc2hvbGRVX0ZyZXEgZG9lcyBub3QuXHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5BVVgzLCBzcCksXHJcblx0XHRcdG1vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5DTUQsIFtDTURfU0VUX1RSSUdHRVJfTEVWRUxdKV07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfU2Vuc2l0aXZpdHlfdVM6XHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5TZW5zaWJpbGl0eV91U19PRkYsXHJcblx0XHRcdFtzcEludFswXSwgc3BJbnRbMV0sIHNwSW50WzBdLCBzcEludFsxXV0pXTsgLy8gdVYgZm9yIHB1bHNlIHRyYWluIG1lYXN1cmVtZW50IHRvIE9OIC8gT0ZGXHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfQ29sZEp1bmN0aW9uOlxyXG5cdFx0Ly8gVm9sdGFnZSBvZiB0aGUgdGhlcm1vY291cGxlIGF0IHRoZSBjb2xkIGp1bmN0aW9uIHRlbXBlcmF0dXJlLCBpbiBtVi5cclxuXHRcdC8vIFRoZSBtZXRlciBvbmx5IHVzZXMgaXQgd2hlbiB0aGUgbWFudWFsIGNvbGQganVuY3Rpb24gZmxhZ3MgYXJlIHNldC5cclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkNvbGRKdW5jdGlvbiwgc3ApLFxyXG5cdFx0XHRtb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuR2VuQ29sZEp1bmN0aW9uLCBzcCksXHJcblx0XHRcdG1vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5DTUQsXHJcblx0XHRcdFx0W0NNRF9TRVRfRkxBR1MsIEZMQUdTX1NFVCwgRkxBR19NQU5VQUxfQ09MRF9KVU5DVElPTl9NRUFTIHwgRkxBR19NQU5VQUxfQ09MRF9KVU5DVElPTl9HRU5dKV07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVWxvdzpcclxuXHRcdG1vZGJ1cy5zZXRGbG9hdDMyTEVCUyhkdiwgMCwgc2V0cG9pbnQgLyBjb25zdGFudHMuTUFYX1VfR0VOKTsgLy8gTXVzdCBjb252ZXJ0IFYgaW50byBhICUgMC4uTUFYX1VfR0VOXHJcblx0XHR2YXIgc3AyID0gW2R2LmdldFVpbnQxNigwLCBmYWxzZSksIGR2LmdldFVpbnQxNigyLCBmYWxzZSldO1xyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuR2VuVWxvd1BlcmMsIHNwMildOyAvLyBVIGxvdyBmb3IgZnJlcSAvIHB1bHNlIGdlblxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1VoaWdoOlxyXG5cdFx0bW9kYnVzLnNldEZsb2F0MzJMRUJTKGR2LCAwLCBzZXRwb2ludCAvIGNvbnN0YW50cy5NQVhfVV9HRU4pOyAvLyBNdXN0IGNvbnZlcnQgViBpbnRvIGEgJSAwLi5NQVhfVV9HRU5cclxuXHRcdHZhciBzcDMgPSBbZHYuZ2V0VWludDE2KDAsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDIsIGZhbHNlKV07XHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5HZW5VaGlnaFBlcmMsIHNwMyldOyAvLyBVIGhpZ2ggZm9yIGZyZXEgLyBwdWxzZSBnZW4gICAgICAgICAgICBcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9TaHV0ZG93bkRlbGF5OlxyXG5cdFx0Ly8gRGVsYXkgaW4gc2VjLiBUaGUgY29tbWFuZCBhbHNvIHJlc3RhcnRzIHRoZSBjb3VudGRvd24gOiB3cml0aW5nIFBvd2VyT2ZmRGVsYXkgYWxvbmVcclxuXHRcdC8vIGNhbiBzd2l0Y2ggdGhlIG1ldGVyIG9mZiwgd2hlbiB0aGUgcHJldmlvdXMgY291bnRkb3duIGhhcyBhbHJlYWR5IGV4cGlyZWQuXHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5DTUQsIFtDTURfU0VUX1BPV0VSX09GRl9ERUxBWSwgTWF0aC5yb3VuZChzZXRwb2ludCldKV07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfQ29udGludWl0eVRocmVzaG9sZDpcclxuXHRcdHJldHVybiBbXTsgLy8gS2VwdCBieSB0aGUgbGlicmFyeSwgc2VlIFNlbmVjYU1TQy53cml0ZVNldHBvaW50c1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuT0ZGOlxyXG5cdFx0cmV0dXJuIFtdOyAvLyBObyBzZXRwb2ludFxyXG5cdGRlZmF1bHQ6XHJcblx0XHR0aHJvdyBuZXcgRXJyb3IoXCJOb3QgaGFuZGxlZFwiKTtcclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBSZWFkcyB0aGUgc2V0cG9pbnRcclxuICogQHBhcmFtIHtDb21tYW5kVHlwZX0gbW9kZVxyXG4gKiBAcmV0dXJucyB7QXJyYXlCdWZmZXJ9IG1vZGJ1cyBSVFUgcmVxdWVzdFxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZVNldHBvaW50UmVhZChtb2RlKSB7XHJcblx0c3dpdGNoIChtb2RlKSB7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tVjpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5Wb2x0YWdlU2V0cG9pbnQpOyAvLyBtViBvciBWIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfYWN0aXZlOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21BX3Bhc3NpdmU6XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAyLCBNU0NSZWdpc3RlcnMuQ3VycmVudFNldHBvaW50KTsgLy8gQSBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1NTBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEyMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDUwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMDBfMlc6XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAyLCBNU0NSZWdpc3RlcnMuUlREVGVtcGVyYXR1cmVTZXRwb2ludCk7IC8vIFx1MDBCMEMgc2V0cG9pbnRcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fQjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fRTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTDpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fVDpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5UaGVybW9UZW1wZXJhdHVyZVNldHBvaW50KTsgLy8gXHUwMEIwQyBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0ZyZXF1ZW5jeTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QdWxzZVRyYWluOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgNCwgTVNDUmVnaXN0ZXJzLkZyZXF1ZW5jeVRJQ0sxKTsgLy8gRnJlcXVlbmN5IHNldHBvaW50IChUSUNLUylcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9Mb2FkQ2VsbDpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5Mb2FkQ2VsbFNldHBvaW50KTsgLy8gbVYvViBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuT0ZGOlxyXG5cdFx0cmV0dXJuIG51bGw7XHJcblx0fVxyXG5cdHRocm93IG5ldyBFcnJvcihcIk5vdCBoYW5kbGVkXCIpO1xyXG59XHJcblxyXG4vKipcclxuICogUGFyc2VzIHRoZSBhbnN3ZXIgYWJvdXQgU2V0cG9pbnRSZWFkXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IHJlZ2lzdGVycyBGQzMgcGFyc2VkIGFuc3dlclxyXG4gKiBAcmV0dXJucyB7bnVtYmVyfSB0aGUgbGFzdCBzZXRwb2ludFxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VTZXRwb2ludFJlYWQoYnVmZmVyLCBtb2RlKSB7XHJcblx0Ly8gUm91bmQgdG8gdHdvIGRpZ2l0c1xyXG5cdHZhciByZWdpc3RlcnMgPSBtb2RidXMucGFyc2VGQzMoYnVmZmVyKTtcclxuXHR2YXIgcm91bmRlZCA9IE1hdGgucm91bmQobW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlZ2lzdGVycywgMCkgKiAxMDApIC8gMTAwO1xyXG5cclxuXHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9hY3RpdmU6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfcGFzc2l2ZTpcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJDdXJyZW50XCIsXHJcblx0XHRcdFwiVmFsdWVcIjogcm91bmRlZCxcclxuXHRcdFx0XCJVbml0XCI6IFwibUFcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1Y6XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiVm9sdGFnZVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IHJvdW5kZWQsXHJcblx0XHRcdFwiVW5pdFwiOiBcIlZcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21WOlxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlZvbHRhZ2VcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiByb3VuZGVkLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJtVlwiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fTG9hZENlbGw6XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiSW1iYWxhbmNlXCIsXHJcblx0XHRcdFwiVmFsdWVcIjogcm91bmRlZCxcclxuXHRcdFx0XCJVbml0XCI6IFwibVYvVlwiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fRnJlcXVlbmN5OlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1B1bHNlVHJhaW46XHJcblx0XHR2YXIgdGljazEgPSBtb2RidXMuZ2V0VWludDMyTEVCUyhyZWdpc3RlcnMsIDApO1xyXG5cdFx0dmFyIHRpY2syID0gbW9kYnVzLmdldFVpbnQzMkxFQlMocmVnaXN0ZXJzLCA0KTtcclxuXHRcdHZhciBmT04gPSAwLjA7XHJcblx0XHR2YXIgZk9GRiA9IDAuMDtcclxuXHRcdGlmICh0aWNrMSAhPSAwKVxyXG5cdFx0XHRmT04gPSBNYXRoLnJvdW5kKDEgLyAodGljazEgKiAyIC8gMjAwMDAuMCkgKiAxMC4wKSAvIDEwOyAvLyBOZWVkIG9uZSBkZWNpbWFsIHBsYWNlIGZvciBIWlxyXG5cdFx0aWYgKHRpY2syICE9IDApXHJcblx0XHRcdGZPRkYgPSBNYXRoLnJvdW5kKDEgLyAodGljazIgKiAyIC8gMjAwMDAuMCkgKiAxMC4wKSAvIDEwOyAvLyBOZWVkIG9uZSBkZWNpbWFsIHBsYWNlIGZvciBIWlxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIkZyZXF1ZW5jeSBPTlwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IGZPTixcclxuXHRcdFx0XCJVbml0XCI6IFwiSHpcIixcclxuXHRcdFx0XCJTZWNvbmRhcnlEZXNjcmlwdGlvblwiOiBcIkZyZXF1ZW5jeSBPRkZcIixcclxuXHRcdFx0XCJTZWNvbmRhcnlWYWx1ZVwiOiBmT0ZGLFxyXG5cdFx0XHRcIlNlY29uZGFyeVVuaXRcIjogXCJIelwiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEyMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDUwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0I6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0U6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0o6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0s6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0w6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX046XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1I6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1M6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1Q6XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiVGVtcGVyYXR1cmVcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiByb3VuZGVkLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJcdTAwQjBDXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRkZWZhdWx0OlxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlVua25vd25cIixcclxuXHRcdFx0XCJWYWx1ZVwiOiByb3VuZGVkLFxyXG5cdFx0XHRcIlVuaXRcIjogXCI/XCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHR9XHJcblxyXG59XHJcblxyXG5tb2R1bGUuZXhwb3J0cyA9IHtcclxuXHRNU0NSZWdpc3RlcnMsIG1ha2VTZXJpYWxOdW1iZXIsIG1ha2VDdXJyZW50TW9kZSwgbWFrZUJhdHRlcnlMZXZlbCwgcGFyc2VCYXR0ZXJ5LCBwYXJzZVNlcmlhbE51bWJlcixcclxuXHRwYXJzZUN1cnJlbnRNb2RlLCBtYWtlTW9kZVJlcXVlc3QsIG1ha2VNZWFzdXJlUmVxdWVzdCwgcGFyc2VNZWFzdXJlLCBtYWtlUXVhbGl0eUJpdFJlcXVlc3QsIGlzUXVhbGl0eVZhbGlkLFxyXG5cdG1ha2VHZW5TdGF0dXNSZWFkLCBwYXJzZUdlblN0YXR1cywgdmFsaWRhdGVTZXRwb2ludHMsIG1ha2VTZXRwb2ludFJlcXVlc3QsIG1ha2VTZXRwb2ludFJlYWQsIHBhcnNlU2V0cG9pbnRSZWFkLFxyXG5cdE1BWF9HRU5fRlJFUVVFTkNZX0haLCBNSU5fUE9XRVJfT0ZGX0RFTEFZX1MsIE1BWF9QT1dFUl9PRkZfREVMQVlfU1xyXG59OyIsICJcInVzZSBzdHJpY3RcIjtcclxuXHJcbi8qKlxyXG4gKiAgVGhpcyBtb2R1bGUgY29udGFpbnMgdGhlIFNlbmVjYU1TQyBvYmplY3QsIHdoaWNoIHByb3ZpZGVzIHRoZSBtYWluIG9wZXJhdGlvbnMgZm9yIGJsdWV0b290aCBtb2R1bGUuXHJcbiAqICBJdCB1c2VzIHRoZSBtb2RidXMgaGVscGVyIGZ1bmN0aW9ucyBmcm9tIHNlbmVjYU1vZGJ1cyAvIG1vZGJ1c1J0dSB0byBpbnRlcmFjdCB3aXRoIHRoZSBtZXRlciB3aXRoIFNlbmRBbmRSZXNwb25zZSBmdW5jdGlvblxyXG4gKi9cclxudmFyIGxvZyA9IHJlcXVpcmUoXCJsb2dsZXZlbFwiKTtcclxudmFyIHV0aWxzID0gcmVxdWlyZShcIi4uL3V0aWxzXCIpO1xyXG52YXIgc2VuZWNhTUIgPSByZXF1aXJlKFwiLi4vc2VuZWNhTW9kYnVzXCIpO1xyXG52YXIgbW9kYnVzID0gcmVxdWlyZShcIi4uL21vZGJ1c1J0dVwiKTtcclxudmFyIGNvbnN0YW50cyA9IHJlcXVpcmUoXCIuLi9jb25zdGFudHNcIik7XHJcbmNvbnN0IHsgYnRTdGF0ZSB9ID0gcmVxdWlyZShcIi4vQVBJU3RhdGVcIik7XHJcblxyXG52YXIgQ29tbWFuZFR5cGUgPSBjb25zdGFudHMuQ29tbWFuZFR5cGU7XHJcbnZhciBSZXN1bHRDb2RlID0gY29uc3RhbnRzLlJlc3VsdENvZGU7XHJcblxyXG5jb25zdCBSRVNFVF9QT1dFUl9PRkYgPSA2O1xyXG5jb25zdCBDTEVBUl9BVkdfTUlOX01BWCA9IDU7XHJcbmNvbnN0IFBVTFNFX0NNRCA9IDk7XHJcblxyXG5jbGFzcyBTZW5lY2FNU0Mge1xyXG5cdGNvbnN0cnVjdG9yKGZuU2VuZEFuZFJlc3BvbnNlKSB7XHJcblx0XHR0aGlzLlNlbmRBbmRSZXNwb25zZSA9IGZuU2VuZEFuZFJlc3BvbnNlO1xyXG5cdH1cclxuXHQvKipcclxuICAgICAqIEdldHMgdGhlIG1ldGVyIHNlcmlhbCBudW1iZXIgKDEyMzQ1XzEyMzQpXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtzdHJpbmd9XHJcbiAgICAgKi9cclxuXHRhc3luYyBnZXRTZXJpYWxOdW1iZXIoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZWFkaW5nIHNlcmlhbCBudW1iZXJcIik7XHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzZW5lY2FNQi5tYWtlU2VyaWFsTnVtYmVyKCkpO1xyXG5cdFx0cmV0dXJuIHNlbmVjYU1CLnBhcnNlU2VyaWFsTnVtYmVyKHJlc3BvbnNlKTtcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogR2V0cyB0aGUgY3VycmVudCBtb2RlIHNldCBvbiB0aGUgTVNDIGRldmljZVxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7Q29tbWFuZFR5cGV9IGFjdGl2ZSBtb2RlXHJcbiAgICAgKi9cclxuXHRhc3luYyBnZXRDdXJyZW50TW9kZSgpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlYWRpbmcgY3VycmVudCBtb2RlXCIpO1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZUN1cnJlbnRNb2RlKCkpO1xyXG5cdFx0cmV0dXJuIHNlbmVjYU1CLnBhcnNlQ3VycmVudE1vZGUocmVzcG9uc2UsIENvbW1hbmRUeXBlLk5PTkVfVU5LTk9XTik7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIEdldHMgdGhlIGJhdHRlcnkgdm9sdGFnZSBmcm9tIHRoZSBtZXRlciBmb3IgYmF0dGVyeSBsZXZlbCBpbmRpY2F0aW9uXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtudW1iZXJ9IHZvbHRhZ2UgKFYpXHJcbiAgICAgKi9cclxuXHRhc3luYyBnZXRCYXR0ZXJ5Vm9sdGFnZSgpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlYWRpbmcgYmF0dGVyeSB2b2x0YWdlXCIpO1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZUJhdHRlcnlMZXZlbCgpKTtcclxuXHRcdHJldHVybiBNYXRoLnJvdW5kKHNlbmVjYU1CLnBhcnNlQmF0dGVyeShyZXNwb25zZSkgKiAxMDApIC8gMTAwO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBDaGVjayBtZWFzdXJlbWVudCBlcnJvciBmbGFncyBmcm9tIG1ldGVyXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtib29sZWFufVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0UXVhbGl0eVZhbGlkKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBtZWFzdXJlIHF1YWxpdHkgYml0XCIpO1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZVF1YWxpdHlCaXRSZXF1ZXN0KCkpO1xyXG5cdFx0cmV0dXJuIHNlbmVjYU1CLmlzUXVhbGl0eVZhbGlkKHJlc3BvbnNlKTtcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogQ2hlY2sgZ2VuZXJhdGlvbiBlcnJvciBmbGFncyBmcm9tIG1ldGVyXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtib29sZWFufVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0R2VuUXVhbGl0eVZhbGlkKGN1cnJlbnRfbW9kZSkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBnZW5lcmF0aW9uIHF1YWxpdHkgYml0XCIpO1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZUdlblN0YXR1c1JlYWQoKSk7XHJcblx0XHRyZXR1cm4gc2VuZWNhTUIucGFyc2VHZW5TdGF0dXMocmVzcG9uc2UsIGN1cnJlbnRfbW9kZSk7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIFJlYWRzIHRoZSBtZWFzdXJlbWVudHMgZnJvbSB0aGUgbWV0ZXIsIGluY2x1ZGluZyBlcnJvciBmbGFnc1xyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBNYXkgdGhyb3cgaWYgdGhlIGFuc3dlciBpcyBsb3N0IDogdGhlIGNhbGxlciBuZXZlciBnZXRzIGEgbnVsbCBtZWFzdXJlbWVudFxyXG4gICAgICogQHBhcmFtIHtDb21tYW5kVHlwZX0gbW9kZSBjdXJyZW50IG1ldGVyIG1vZGUgXHJcbiAgICAgKiBAcmV0dXJucyB7b2JqZWN0fSBtZWFzdXJlbWVudCAoZGVzY3JpcHRpb24sIHZhbHVlLCB1bml0LCBlcnJvciBmbGFnKVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0TWVhc3VyZXMobW9kZSkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBtZWFzdXJlc1wiKTtcclxuXHRcdHZhciB2YWxpZCA9IGF3YWl0IHRoaXMuZ2V0UXVhbGl0eVZhbGlkKCk7XHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzZW5lY2FNQi5tYWtlTWVhc3VyZVJlcXVlc3QobW9kZSkpO1xyXG5cdFx0aWYgKHJlc3BvbnNlID09IG51bGwpIHtcclxuXHRcdFx0dGhyb3cgbmV3IEVycm9yKFwiTm8gYW5zd2VyIHRvIHRoZSBtZWFzdXJlIHJlcXVlc3RcIik7XHJcblx0XHR9XHJcblx0XHR2YXIgbWVhcyA9IHNlbmVjYU1CLnBhcnNlTWVhc3VyZShyZXNwb25zZSwgbW9kZSk7XHJcblx0XHRpZiAobW9kZSA9PSBDb21tYW5kVHlwZS5Db250aW51aXR5KSB7XHJcblx0XHRcdC8vIFRoZSBtZXRlcidzIGVycm9yIGZsYWcgaXMgYSB0ZW1wZXJhdHVyZSByYW5nZSBjaGVjayBvZiB0aGUgUlREIHVzZWQgdG8gcmVhZCB0aGUgcmVzaXN0YW5jZS5cclxuXHRcdFx0Ly8gSXQgaXMgcmFpc2VkIGJ5IGEgc2hvcnQgY2lyY3VpdCwgd2hpY2ggaXMgYSBnb29kIGNvbnRpbnVpdHkgOiBvbmx5IHRoZSByZXNpc3RhbmNlIHZhbHVlIGNvdW50cy5cclxuXHRcdFx0bWVhc1tcImVycm9yXCJdID0gIU51bWJlci5pc0Zpbml0ZShtZWFzW1wiU2Vjb25kYXJ5VmFsdWVcIl0pO1xyXG5cdFx0fSBlbHNlIHtcclxuXHRcdFx0bWVhc1tcImVycm9yXCJdID0gIXZhbGlkO1xyXG5cdFx0fVxyXG5cdFx0cmV0dXJuIG1lYXM7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIFJlYWRzIHRoZSBhY3RpdmUgc2V0cG9pbnRzIGZyb20gdGhlIG1ldGVyLCBpbmNsdWRpbmcgZXJyb3IgZmxhZ3NcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogTWF5IHRocm93IGlmIHRoZSBhbnN3ZXIgaXMgbG9zdCA6IHRoZSBjYWxsZXIgbmV2ZXIgZ2V0cyBhIG51bGwgc2V0cG9pbnRcclxuICAgICAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IG1vZGUgY3VycmVudCBtZXRlciBtb2RlIFxyXG4gICAgICogQHJldHVybnMge29iamVjdH0gc2V0cG9pbnQgKGRlc2NyaXB0aW9uLCB2YWx1ZSwgdW5pdCwgZXJyb3IgZmxhZylcclxuICAgICAqL1xyXG5cdGFzeW5jIGdldFNldHBvaW50cyhtb2RlKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZWFkaW5nIHNldHBvaW50c1wiKTtcclxuXHRcdHZhciB2YWxpZCA9IGF3YWl0IHRoaXMuZ2V0R2VuUXVhbGl0eVZhbGlkKG1vZGUpO1xyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZVNldHBvaW50UmVhZChtb2RlKSk7XHJcblx0XHRpZiAocmVzcG9uc2UgPT0gbnVsbCkge1xyXG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJObyBhbnN3ZXIgdG8gdGhlIHNldHBvaW50IHJlcXVlc3RcIik7XHJcblx0XHR9XHJcblx0XHR2YXIgcmVzdWx0cyA9IHNlbmVjYU1CLnBhcnNlU2V0cG9pbnRSZWFkKHJlc3BvbnNlLCBtb2RlKTtcclxuXHRcdHJlc3VsdHNbXCJlcnJvclwiXSA9ICF2YWxpZDtcclxuXHRcdHJldHVybiByZXN1bHRzO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBQdXRzIHRoZSBtZXRlciBpbiBPRkYgbW9kZVxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7UmVzdWx0Q29kZX0gcmVzdWx0IG9mIHRoZSBvcGVyYXRpb25cclxuICAgICAqL1xyXG5cdGFzeW5jIHN3aXRjaE9mZigpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFNldHRpbmcgbWV0ZXIgdG8gT0ZGXCIpO1xyXG5cdFx0dmFyIHBhY2tldCA9IHNlbmVjYU1CLm1ha2VNb2RlUmVxdWVzdChDb21tYW5kVHlwZS5PRkYpO1xyXG5cdFx0aWYgKHBhY2tldCA9PSBudWxsKVxyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblxyXG5cdFx0dmFyIHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2UocGFja2V0KTtcclxuXHRcdGlmICghbW9kYnVzLnBhcnNlRkMxNmNoZWNrZWQocmVzcG9uc2UsIDApKSB7XHJcblx0XHRcdHJldHVybiBSZXN1bHRDb2RlLkZBSUxFRF9TSE9VTERfUkVUUlk7XHJcblx0XHR9XHJcblx0XHRhd2FpdCB1dGlscy5zbGVlcCgxMDApO1xyXG5cclxuXHRcdHJldHVybiBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIFdyaXRlIHRoZSBzZXRwb2ludHMgdG8gdGhlIG1ldGVyXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IGNvbW1hbmRfdHlwZSB0eXBlIG9mIGdlbmVyYXRpb24gY29tbWFuZFxyXG4gICAgICogQHBhcmFtIHtudW1iZXJ9IHNldHBvaW50IHNldHBvaW50IG9mIGdlbmVyYXRpb25cclxuICAgICAqIEBwYXJhbSB7bnVtYmVyfSBzZXRwb2ludDIgZmFjdWx0YXRpdmUsIHNlY29uZCBzZXRwb2ludFxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyB3cml0ZVNldHBvaW50cyhjb21tYW5kX3R5cGUsIHNldHBvaW50LCBzZXRwb2ludDIpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFNldHRpbmcgY29tbWFuZDpcIisgY29tbWFuZF90eXBlICsgXCIsIHNldHBvaW50OiBcIiArIHNldHBvaW50ICsgXCIsIHNldHBvaW50IDI6IFwiICsgc2V0cG9pbnQyKTtcclxuXHRcdGlmIChjb21tYW5kX3R5cGUgPT0gQ29tbWFuZFR5cGUuU0VUX0NvbnRpbnVpdHlUaHJlc2hvbGQpIHtcclxuXHRcdFx0Ly8gTm90IGEgbWV0ZXIgc2V0dGluZyA6IHRoZSBjb250aW51aXR5IGlzIGRlY2lkZWQgYnkgdGhlIGxpYnJhcnksIGZyb20gdGhlIHJlc2lzdGFuY2UgcmVhZC5cclxuXHRcdFx0Ly8gQSB0aHJlc2hvbGQgdGhhdCBjYW5ub3QgYmUgdXNlZCBrZWVwcyB0aGUgcHJldmlvdXMgb25lLlxyXG5cdFx0XHRpZiAoc2VuZWNhTUIudmFsaWRhdGVTZXRwb2ludHMoY29tbWFuZF90eXBlLCBzZXRwb2ludCkgPT0gbnVsbCkge1xyXG5cdFx0XHRcdGJ0U3RhdGUuY29udGludWl0eVRocmVzaG9sZCA9IHNldHBvaW50O1xyXG5cdFx0XHR9XHJcblx0XHRcdHJldHVybiBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0XHR9XHJcblx0XHR2YXIgcGFja2V0cyA9IHNlbmVjYU1CLm1ha2VTZXRwb2ludFJlcXVlc3QoY29tbWFuZF90eXBlLCBzZXRwb2ludCwgc2V0cG9pbnQyKTtcclxuXHJcblx0XHRmb3IoY29uc3QgcCBvZiBwYWNrZXRzKSB7XHJcblx0XHRcdHZhciByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHApO1xyXG5cdFx0XHRpZiAoIW1vZGJ1cy5wYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCAwKSkge1xyXG5cdFx0XHRcdHJldHVybiBSZXN1bHRDb2RlLkZBSUxFRF9TSE9VTERfUkVUUlk7XHJcblx0XHRcdH1cclxuXHRcdH1cclxuXHRcdHJldHVybiBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIENsZWFyIEF2Zy9NaW4vTWF4IHN0YXRpc3RpY3NcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyBjbGVhclN0YXRpc3RpY3MoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZXNldHRpbmcgc3RhdGlzdGljc1wiKTtcclxuXHRcdHZhciBzdGFydEdlbiA9IG1vZGJ1cy5tYWtlRkMxNihtb2RidXMuU0VORUNBX01CX1NMQVZFX0lELCBzZW5lY2FNQi5NU0NSZWdpc3RlcnMuQ01ELCBbQ0xFQVJfQVZHX01JTl9NQVhdKTtcclxuXHRcdHZhciByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHN0YXJ0R2VuKTtcclxuXHRcdGlmICghbW9kYnVzLnBhcnNlRkMxNmNoZWNrZWQocmVzcG9uc2UsIDEpKSB7XHJcblx0XHRcdHJldHVybiBSZXN1bHRDb2RlLkZBSUxFRF9OT19SRVRSWTtcclxuXHRcdH1cclxuXHRcdHJldHVybiBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIEJlZ2lucyB0aGUgcHVsc2UgZ2VuZXJhdGlvblxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7UmVzdWx0Q29kZX0gcmVzdWx0IG9mIHRoZSBvcGVyYXRpb25cclxuICAgICAqL1xyXG5cdGFzeW5jIHN0YXJ0UHVsc2VHZW4oKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRTdGFydGluZyBwdWxzZSBnZW5lcmF0aW9uXCIpO1xyXG5cdFx0dmFyIHN0YXJ0R2VuID0gbW9kYnVzLm1ha2VGQzE2KG1vZGJ1cy5TRU5FQ0FfTUJfU0xBVkVfSUQsIHNlbmVjYU1CLk1TQ1JlZ2lzdGVycy5HRU5fQ01ELCBbUFVMU0VfQ01ELCAyXSk7IC8vIFN0YXJ0IHdpdGggbG93XHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzdGFydEdlbik7XHJcblx0XHRpZiAoIW1vZGJ1cy5wYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCAyKSkge1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblx0XHR9XHJcblx0XHRyZXR1cm4gUmVzdWx0Q29kZS5TVUNDRVNTO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBCZWdpbnMgdGhlIGZyZXF1ZW5jeSBnZW5lcmF0aW9uXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtSZXN1bHRDb2RlfSByZXN1bHQgb2YgdGhlIG9wZXJhdGlvblxyXG4gICAgICovXHJcblx0YXN5bmMgc3RhcnRGcmVxR2VuKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0U3RhcnRpbmcgZnJlcSBnZW5cIik7XHJcblx0XHR2YXIgc3RhcnRHZW4gPSBtb2RidXMubWFrZUZDMTYobW9kYnVzLlNFTkVDQV9NQl9TTEFWRV9JRCwgc2VuZWNhTUIuTVNDUmVnaXN0ZXJzLkdFTl9DTUQsIFtQVUxTRV9DTUQsIDFdKTsgLy8gc3RhcnQgZ2VuXHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzdGFydEdlbik7XHJcblx0XHRpZiAoIW1vZGJ1cy5wYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCAyKSkge1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblx0XHR9XHJcblx0XHRyZXR1cm4gUmVzdWx0Q29kZS5TVUNDRVNTO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBSZXN0YXJ0cyB0aGUgYXV0byBwb3dlciBvZmYgY291bnRkb3duIG9mIHRoZSBtZXRlci4gSXQgZG9lcyBub3QgZGlzYWJsZSBpdC5cclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyBkaXNhYmxlUG93ZXJPZmYoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHREaXNhYmxpbmcgcG93ZXIgb2ZmXCIpO1xyXG5cdFx0dmFyIHN0YXJ0R2VuID0gbW9kYnVzLm1ha2VGQzE2KG1vZGJ1cy5TRU5FQ0FfTUJfU0xBVkVfSUQsIHNlbmVjYU1CLk1TQ1JlZ2lzdGVycy5DTUQsIFtSRVNFVF9QT1dFUl9PRkZdKTtcclxuXHRcdGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHN0YXJ0R2VuKTtcclxuXHRcdHJldHVybiBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIENoYW5nZXMgdGhlIGN1cnJlbnQgbW9kZSBvbiB0aGUgbWV0ZXJcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHBhcmFtIHtDb21tYW5kVHlwZX0gY29tbWFuZF90eXBlIHRoZSBuZXcgbW9kZSB0byBzZXQgdGhlIG1ldGVyIGluXHJcbiAgICAgKiBAcmV0dXJucyB7UmVzdWx0Q29kZX0gcmVzdWx0IG9mIHRoZSBvcGVyYXRpb25cclxuICAgICAqL1xyXG5cdGFzeW5jIGNoYW5nZU1vZGUoY29tbWFuZF90eXBlKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRTZXR0aW5nIG1ldGVyIG1vZGUgdG8gOlwiICsgY29tbWFuZF90eXBlKTtcclxuXHRcdHZhciBwYWNrZXQgPSBzZW5lY2FNQi5tYWtlTW9kZVJlcXVlc3QoY29tbWFuZF90eXBlKTtcclxuXHRcdGlmIChwYWNrZXQgPT0gbnVsbCkge1xyXG5cdFx0XHRsb2cuZXJyb3IoXCJDb3VsZCBub3QgZ2VuZXJhdGUgbW9kYnVzIHBhY2tldCBmb3IgY29tbWFuZCB0eXBlXCIsIGNvbW1hbmRfdHlwZSk7XHJcblx0XHRcdHJldHVybiBSZXN1bHRDb2RlLkZBSUxFRF9OT19SRVRSWTtcclxuXHRcdH1cclxuXHJcblx0XHR2YXIgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShwYWNrZXQpO1xyXG5cclxuXHRcdGlmICghbW9kYnVzLnBhcnNlRkMxNmNoZWNrZWQocmVzcG9uc2UsIDApKSB7XHJcblx0XHRcdGxvZy5lcnJvcihcIk1ldGVyIGRpZCBub3QgY29uZmlybSB0aGUgbW9kZSBjaGFuZ2UgZm9yIGNvbW1hbmQgdHlwZVwiLCBjb21tYW5kX3R5cGUpO1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblx0XHR9XHJcblxyXG5cdFx0dmFyIHJlc3VsdCA9IFJlc3VsdENvZGUuU1VDQ0VTUztcclxuXHJcblx0XHQvLyBTb21lIGNvbW1hbmRzIHJlcXVpcmUgYWRkaXRpb25hbCBjb21tYW5kIHRvIGJlIGdpdmVuIHRvIHdvcmsgcHJvcGVybHksIGFmdGVyIGEgc2xpZ2h0IGRlbGF5XHJcblx0XHRzd2l0Y2ggKGNvbW1hbmRfdHlwZSkge1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5Db250aW51aXR5OlxyXG5cdFx0XHRidFN0YXRlLmNvbnRpbnVpdHkgPSB0cnVlO1xyXG5cdFx0XHRicmVhaztcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuVjpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUubVY6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLm1BX2FjdGl2ZTpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUubUFfcGFzc2l2ZTpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuUHVsc2VUcmFpbjpcclxuXHRcdFx0YXdhaXQgdXRpbHMuc2xlZXAoMTAwMCk7XHJcblx0XHRcdHJlc3VsdCA9IGF3YWl0IHRoaXMuY2xlYXJTdGF0aXN0aWNzKCk7XHJcblx0XHRcdGJyZWFrO1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUHVsc2VUcmFpbjpcclxuXHRcdFx0YXdhaXQgdXRpbHMuc2xlZXAoMTAwMCk7XHJcblx0XHRcdHJlc3VsdCA9IGF3YWl0IHRoaXMuc3RhcnRQdWxzZUdlbigpO1xyXG5cdFx0XHRicmVhaztcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0ZyZXF1ZW5jeTpcclxuXHRcdFx0YXdhaXQgdXRpbHMuc2xlZXAoMTAwMCk7XHJcblx0XHRcdHJlc3VsdCA9IGF3YWl0IHRoaXMuc3RhcnRGcmVxR2VuKCk7XHJcblx0XHRcdGJyZWFrO1xyXG5cdFx0fVxyXG5cclxuXHRcdGlmIChyZXN1bHQgPT0gUmVzdWx0Q29kZS5TVUNDRVNTKSB7XHJcblx0XHRcdHJlc3VsdCA9IGF3YWl0IHRoaXMuZGlzYWJsZVBvd2VyT2ZmKCk7XHJcblx0XHR9XHJcblxyXG5cdFx0cmV0dXJuIHJlc3VsdDtcclxuXHR9XHJcbn1cclxuXHJcbm1vZHVsZS5leHBvcnRzID0geyBTZW5lY2FNU0MgfTsiLCAiXCJ1c2Ugc3RyaWN0XCI7XHJcblxyXG5sZXQgdGVzdFRyYWNlcyA9IFtcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBkOSAzZSA0MCA4MCAwOCBjMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwMSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMSA1OSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMyA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwMiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMiAxOSA4N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA4MCAwMCAzOSA3NiBjMCAwMCAzYSAyZiA2MCAwMCAzOSBlZCAwNyA2N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA4MCAwMCAzOSA3NiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBhNCAwNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA4MCAwMCAzOSA3NiBjMCAwMCAzYSAyZiA4MCAwMCAzOSA3NiA3MSAwY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwMyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMyBkOCA0N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyAyZCA1YyAzYyA4NiAyZCA1YyAzYyA4NiBiNiBkOCAzYyA0YSBiNiAwM1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA0NyA3NCAzYyAxMSAyZCA1YyAzYyA4NiA0NyA3NCAzYyAxMSA5NiAyYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA4OCA3YyAzYiBmOSAyZCA1YyAzYyA4NiA4OCA3YyAzYiBmOSAwOCA2OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwNCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwNCA5OSA4NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBmNCBlMyBjMCBlYSBmNCBlMyBjMCBlYSBmNCBlMyBjMCBlYSAxNSA4Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBmNCBlMyBjMCBlYSBlYyBlNCBjMCBlYSBmNCBlMyBjMCBlYSA2MyBlNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBmNCBlMyBjMCBlYSBlYyBlNCBjMCBlYSBlYyBlNCBjMCBlYSBkNCA4N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBmYyBlMyBjMCBlYSBlYyBlNCBjMCBlYSBmYyBlMyBjMCBlYSA4MCA1OVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBmYyBlMyBjMCBlYSBlYyBlNCBjMCBlYSBmNCBlMyBjMCBlYSA4MiAzOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwNSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNiAxOSA5Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwNSA1OCA0NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA3ZiBkMiBjMyAwZCA0YSBlYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwNiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwNiAxOCA0NFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBkMSAwMCBjMyA3NSBjYSAxOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAyMCAwMCA4MSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzMyBkMyBjMyA3NiA0ZCA5OVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwNyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwNyBkOSA4NFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCA5MCBjMyA4NyA3MiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBmZSBiNyBjMyA4NiAzMiBhZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwOCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwOCA5OSA4MFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBiZSAyNyBjMiBlYiBlNyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBiYiBhZCBjMiBlYiBjNiAxOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwOSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwOSA1OCA0MFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAxZiBiNyBjMiBkMyBjNSAzZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA0NyA2MyBjMiBkMyA5NiA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAxZCA1NSBjMiBkMyA2NCBiM1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwYSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwYSAxOCA0MVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2YiA1ZSBjNiAzZSBjZCBiNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2MyA3ZCBjNiAzZSAzZSAxZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwYiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwYiBkOSA4MVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA3NyAyOSBjZiA3YyBmYyA1ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2MCBlZiBjZiA3ZCBkOCAxNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwYyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwYyA5OCA0M1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzNCA1MSBjZCBjZSBlOCBkN1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBhNiBlYSBjZCBjZSBiNCA0YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBmOSBlZSBjZCBjZCBhNyA5ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBhNSBiYyBjZCBjZSA1NCAxZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwZCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwZCA1OSA4M1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1NCA3NiBjYyBiMCBjNyA2Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA3YyA2ZSBjYyBiMCA0ZSBjYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwZSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwZSAxOSA4MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA0ZiA0NCA0NCA1YiAzNiBiNiA0MyBjNyA1ZiA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwZiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwZiBkOCA0MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBmMCA3NSBjMyBiMyAxYyA0ZSBjMyBjNyBhMiBmOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxMCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxMCA5OSA4YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA1ZCA2ZiA0NCA1YiAzZSBlZCA0MyBjNyAzNyAyMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxMSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxMSA1OCA0YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBmYiBiMSA0NSAyZiA0ZiA5YSA0NSA3ZCAxYiA5MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxMiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxMiAxOCA0YlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBjNiBiMCA0NSAyYSA2ZCAwMCBjNSA3ZCA0ZSA0OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxMyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxMyBkOSA4YlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBmYSBlZCA0NSAyZiA0ZSBmZSA0NSA3ZCAwNiA3OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxNCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxNCA5OCA0OVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA0MiA3YyA0NCA2MSA0ZiA5YSA0NSA3ZCBhNSA5ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxNSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxNSA1OSA4OVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA3ZiBjMCBjMyBjMCA4NyA5OCBjNSA3MiAwNyAxM1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAxMiA3NyBjMyBjZCA5YiBjMSBjNSA2YiAzYyAyMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA5ZCBlOCBjMyBiNyAxMyBhOSBjNSA3NyA2OSA3N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA4MiBkMCBjMyBhZCBmNiBkNiBjNSA3YiBjZSBlYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA1NyA4OSBjMyBkNCA0YiAxNCBjNSA2NyBkMyAxZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxNyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxNyBkOCA0OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA0MSAwNiA0NCAyZSAyOSA1MyA0MyA0NyAyNiA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxOCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxOCA5OCA0Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBhYyAyZiBjNCA0NSAyNSBhNSBjMyA0NyBlOSAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxOSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxOSA1OSA4Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA0ZiA5MiA0NCAyZSAzNSBjNiA0MyA0NyA2NSA3ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxYSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxYSAxOSA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBhZiA4MiA0MyA2NyAyOSA1MyA0MyA0NyBiMSAzM1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxYiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxYiBkOCA0ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA0NiBhNyBjNCAxMyAyNSBhNSBjMyA0NyAyNyAwZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxYyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxYyA5OSA4ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBjYyA5OCA0MyA2NyAzNSBjNiA0MyA0NyA1YiA3M1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxZCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxZCA1OCA0ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA3MCBlNSA0MyA5YSAzNiBiNiA0MyBjNyA5MCBiZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxZSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxZSAxOCA0ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwNCAzNCBjNyAwNiAxYyA0ZSBjMyBjNyA3MSAxNVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxZiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxZiBkOSA4ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA2ZSBkZiA0MyA5YSAzZSBlZCA0MyBjNyBmOSA4ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyMCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyMCA5OSA5ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBkZiBlZiA0MyA4OSAzNiBiNiA0MyBjNyBmNSA0NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyMSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyMSA1OCA1ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA2YSAxZSBjNSBkZCAxYyA0ZSBjMyBjNyAxOCA4MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyMiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyMiAxOCA1ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBlNSBlZCA0MyA4OSAzZSBlZCA0MyBjNyAyNiA1ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyMyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyMyBkOSA5ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwMCAwMCAwNCA0NyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA3ZiAwMCAwMSAwMCAwMCAyYyAwMCAwMSBhZCBjYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyNCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNCA5OCA1ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhNCAwMCAwMiA4NiAzMFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2YSA0OCAzZCBkNSAyZSBmM1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyNSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNSA1OSA5ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA5NiAwMCAwNCBhNyBmZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwMCAwMCAwMCAwMCAwMCAwMCAwMCBlYiA3N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkMiAwMCAwMiAwNCAwMCAwMCA0MCA4MCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkMiAwMCAwMiBlMiAyOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2NSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NSA1OCA2ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkMiAwMCAwMiA2NyBlYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MCA4MCA1MiA1MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyOCA5OCA1OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkMiAwMCAwMiAwNCAwMCAwMCA0MSAyMCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkMiAwMCAwMiBlMiAyOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2NiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NiAxOCA2Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkMiAwMCAwMiA2NyBlYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MSAyMCA1MyBiYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiA4MCAwMCBmOSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkNCAwMCAwMiAwNCAwMCAwMCA0MCBhMCBiMCAxOFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkNCAwMCAwMiAwMiAyOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2NyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NyBkOSBhY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkNCAwMCAwMiA4NyBlYlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MSAyMCA1MyBiYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkNCAwMCAwMiAwNCA3MCBhNCAzZiA5ZCAwYSBkYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkNCAwMCAwMiAwMiAyOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2OCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2OCA5OSBhOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkNCAwMCAwMiA4NyBlYlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2NiA2NiA0MCA4NiAyYyBjN1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiAwNCA2NiA2NiA0MCA4NiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiA4MyBlYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2OSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2OSA1OCA2OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkYyAwMCAwMiAwNiAyOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2NiA2NiA0MCA4NiAyYyBjN1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2YSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2YSAxOCA2OVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2YiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2YiBkOSBhOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2YyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2YyA5OCA2YlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2ZSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2ZSAxOSBhYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2ZCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2ZCA1OSBhYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2ZiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2ZiBkOCA2YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3MCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3MCA5OSBhMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3MSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3MSA1OCA2MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBlNCAwMCAwMiAwNCAwMCAwMCA0MSBjOCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBlNCAwMCAwMiAwMiAyN1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3MiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3MiAxOCA2M1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBlNCAwMCAwMiA4NyBlNFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MSBjOCA1MyBmNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNyBkOCA1Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjYyBlNyA0MCA4MCBkZCAzNVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3NSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3NSA1OSBhMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjZCA3NiA0MCA4MCA4ZCAyNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3OCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3OCA5OCA2NFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3YiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3YiBkOCA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjNyA0YiA0MCA4MCAxZiAzMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjYyA1OCA0MCA4MCBlYyBkMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3ZSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3ZSAxOCA2NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjYiBjOCA0MCA4MCBlZCA4OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA4MSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4MSA1OCAyNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjYSBhOSA0MCA4MCBiZCBhYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA4NCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4NCA5OCAyNVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjNSA5YyA0MCA4MCBhZSBiMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkOCAwMCAwMiAwNCAwMCAwMCA0MSBmMCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkOCAwMCAwMiBjMiAyYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA4NyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4NyBkOCAyNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkOCAwMCAwMiA0NyBlOFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MSBmMCA1MiAyNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHQvLyBOb3QgY2FwdHVyZWQgOiBzYW1lIGFuc3dlciBhdCB0aGUgcmVnaXN0ZXIgb2YgdGhlIGxvYWQgY2VsbCBzZXRwb2ludCAoMjE0KVxyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZDYgMDAgMDIgMjYgMmJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgMDAgNDEgZjAgNTIgMjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMDEgNGQgMDAgMDAgMDEgNGUgMDAgMDAgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODggZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDEgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDEgNGQgMDAgMDAgMDEgNGUgMDAgMDAgZDYgNTRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYWEgYWYgNDAgODAgNDMgYWJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzUgMGMgNDAgODAgYWUgOWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzkgODkgNDAgODAgYmMgMjRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgY2IgMzkgNDAgODAgYmMgN2JcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzcgZGIgNDAgODAgMWYgMWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzYgYmMgNDAgODAgYWYgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzQgN2QgNDAgODAgZmYgN2FcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzMgNWUgNDAgODAgMGYgYzRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzggNmIgNDAgODAgMWQgZWVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzYgMmMgNDAgODAgYWYgMTNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZTQgMDAgMDIgMDQgMDAgMDAgNDEgZjAgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZTQgMDAgMDIgMDIgMjdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzIgY2UgNDAgODAgMGUgMTVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgYzAgMDAgMDIgMDQgMDAgMDAgNDEgMjAgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgYzAgMDAgMDIgNDIgMmNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgN2QgNDEgNDAgNzcgNWIgYWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgZDMgNjdcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODggOTAgYjlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDEgZDAgZGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmMgMDAgMDIgMDQgMDAgNjQgMDAgMDAgYzMgYzFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmMgMDAgMDIgODIgMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgMmMgYWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODkgNTEgNzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDIgOTAgZGNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNDEgYzkgNDAgNzcgZDcgZDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNDEgYzkgNDAgNzcgZDcgZDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNDAgYTkgNDAgNzcgZDYgMzRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNDEgYzkgNDAgNzcgZDcgZDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNDAgYTkgNDAgNzcgZDYgMzRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2YgOGIgNDAgNzcgNmYgZWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2UgNmIgNDAgNzcgNmYgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2UgNmIgNDAgNzcgNmYgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2IgMGUgNDAgNzcgN2YgMzNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDEgNWEgOTRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDUgYzQgODhcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDEgMDggMDAgMDIgMDQgMDAgMDAgMDAgMDAgODEgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDEgMDggMDAgMDIgYzIgMmVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDEgMDYgMDAgMDIgMDQgYTEgMmYgM2UgYmQgYzIgOTFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDEgMDYgMDAgMDIgYTMgZWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmMgMDAgMDIgMDQgMDAgMGEgMDAgMDAgYTIgMWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmMgMDAgMDIgODIgMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMDAgNjQgMDAgMDAgMDAgNjQgMDAgMDAgNjAgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODkgNTEgNzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDIgOTAgZGNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgNjQgMDAgMDAgMDAgNjQgMDAgMDAgOGYgNmVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgNjQgMDAgMDAgMDAgNjQgMDAgMDAgOGYgNmVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgNjQgMDAgMDAgMDAgNjQgMDAgMDAgOGYgNmVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgNjQgMDAgMDAgMDAgNjQgMDAgMDAgOGYgNmVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgYWMgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODggOTAgYjlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDEgZDAgZGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgNDMgMWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgNDMgMWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgNDMgMWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgNDMgMWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgNDMgMWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgNDMgMWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZWYgZTEgNDAgNzYgYjYgZjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDMgZGIgNTVcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgOTQgMDBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNjcgZDEgMzVcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDEgZDAgZGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgN2IgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgN2IgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgN2IgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgN2IgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgN2IgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgN2IgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmMgMDAgMDIgMDQgMDAgMDUgMDAgMDAgOTIgMWZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmMgMDAgMDIgODIgMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgMzAgNWRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODkgNTEgNzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDIgOTAgZGNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMjQgOWIgNGZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjQgOTggNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYTQgMDAgMDIgODYgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgNWMgM2UgMTEgNzIgNGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjQgOTggNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYTQgMDAgMDIgODYgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgNWMgM2UgMTEgNzIgNGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjQgOTggNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYTQgMDAgMDIgODYgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgNWMgM2UgMTEgNzIgNGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjQgOTggNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYTQgMDAgMDIgODYgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgNWMgM2UgMTEgNzIgNGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjQgOTggNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYTQgMDAgMDIgODYgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgNWMgM2UgMTEgNzIgNGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH1cclxuXTtcclxuXHJcbmZ1bmN0aW9uIHVuaXFCeShhLCBrZXkpIHtcclxuXHR2YXIgc2VlbiA9IHt9O1xyXG5cdHJldHVybiBhLmZpbHRlcihmdW5jdGlvbiAoaXRlbSkge1xyXG5cdFx0dmFyIGsgPSBrZXkoaXRlbSk7XHJcblx0XHRyZXR1cm4gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eS5jYWxsKHNlZW4sIGspID8gZmFsc2UgOiAoc2VlbltrXSA9IHRydWUpO1xyXG5cdH0pO1xyXG59XHJcblxyXG5mdW5jdGlvbiBzYW1lTWVzc2FnZSh0cmFjZSkge1xyXG5cdHJldHVybiB0cmFjZVtcInJlcXVlc3RcIl0gKyBcIiAtPiBcIiArIHRyYWNlW1wiYW5zd2VyXCJdO1xyXG59XHJcblxyXG5mdW5jdGlvbiBHZXRKc29uVHJhY2VzKCkge1xyXG5cdHRlc3RUcmFjZXMgPSB1bmlxQnkodGVzdFRyYWNlcywgc2FtZU1lc3NhZ2UpO1xyXG5cdHJldHVybiBKU09OLnN0cmluZ2lmeSh0ZXN0VHJhY2VzKTtcclxufVxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSB7IHRlc3RUcmFjZXMsIEdldEpzb25UcmFjZXMgfTsiLCAiXCJ1c2Ugc3RyaWN0XCI7XHJcblxyXG4vKipcclxuICogIEJsdWV0b290aCBoYW5kbGluZyBtb2R1bGUsIGluY2x1ZGluZyBtYWluIHN0YXRlIG1hY2hpbmUgbG9vcC5cclxuICogIFRoaXMgbW9kdWxlIGludGVyYWN0cyB3aXRoIGJyb3dzZXIgZm9yIGJsdWV0b290aCBjb211bmljYXRpb25zIGFuZCBwYWlyaW5nLCBhbmQgd2l0aCBTZW5lY2FNU0Mgb2JqZWN0LlxyXG4gKi9cclxuXHJcbnZhciBBUElTdGF0ZSA9IHJlcXVpcmUoXCIuL2NsYXNzZXMvQVBJU3RhdGVcIik7XHJcbnZhciBsb2cgPSByZXF1aXJlKFwibG9nbGV2ZWxcIik7XHJcbnZhciBjb25zdGFudHMgPSByZXF1aXJlKFwiLi9jb25zdGFudHNcIik7XHJcbnZhciB1dGlscyA9IHJlcXVpcmUoXCIuL3V0aWxzXCIpO1xyXG52YXIgc2VuZWNhTW9kdWxlID0gcmVxdWlyZShcIi4vY2xhc3Nlcy9TZW5lY2FNU0NcIik7XHJcbnZhciBzZW5lY2FNQiA9IHJlcXVpcmUoXCIuL3NlbmVjYU1vZGJ1c1wiKTtcclxudmFyIG1vZGJ1cyA9IHJlcXVpcmUoXCIuL21vZGJ1c1J0dVwiKTtcclxudmFyIHRlc3REYXRhID0gcmVxdWlyZShcIi4vbW9kYnVzVGVzdERhdGFcIik7XHJcblxyXG52YXIgYnRTdGF0ZSA9IEFQSVN0YXRlLmJ0U3RhdGU7XHJcbnZhciBTdGF0ZSA9IGNvbnN0YW50cy5TdGF0ZTtcclxudmFyIENvbW1hbmRUeXBlID0gY29uc3RhbnRzLkNvbW1hbmRUeXBlO1xyXG52YXIgUmVzdWx0Q29kZSA9IGNvbnN0YW50cy5SZXN1bHRDb2RlO1xyXG52YXIgc2ltdWxhdGlvbiA9IGZhbHNlO1xyXG52YXIgbG9nZ2luZyA9IGZhbHNlO1xyXG5cclxuY29uc3QgUkVTUE9OU0VfVElNRU9VVF9NUyA9IDUwMDA7IC8vIEdpdmUgdXAgd2FpdGluZyBmb3IgYSBtb2RidXMgYW5zd2VyIGFmdGVyIHRoaXMgZGVsYXlcclxuY29uc3QgTUFYX0NPTU1BTkRfQVRURU1QVFMgPSAzOyAvLyBBIGZhaWxpbmcgY29tbWFuZCBpcyByZXBvcnRlZCBpbiBlcnJvciBhZnRlciB0aGlzIG51bWJlciBvZiBhdHRlbXB0c1xyXG5jb25zdCBNQVhfUkVGUkVTSF9BVFRFTVBUUyA9IDM7IC8vIFJlYWRpbmdzIG9mIHRoZSBtZXRlciBzdGF0ZSBhZnRlciBhIGNvbW1hbmQsIGJlZm9yZSBnaXZpbmcgdXBcclxuY29uc3QgTk9USUZJQ0FUSU9OU19USU1FT1VUX01TID0gMzAwMDsgLy8gRG8gbm90IHdhaXQgbG9uZ2VyIGZvciB0aGUgYnJvd3NlciB0byBjb25maXJtIG5vdGlmaWNhdGlvbnNcclxudmFyIGZhaWxlZENvbW1hbmQgPSBudWxsOyAvLyBMYXN0IGNvbW1hbmQgd2hpY2ggZmFpbGVkLCBhbmQgaG93IG1hbnkgdGltZXNcclxudmFyIGZhaWxlZEF0dGVtcHRzID0gMDtcclxuLypcclxuICogQmx1ZXRvb3RoIGNvbnN0YW50c1xyXG4gKi9cclxuY29uc3QgQmx1ZVRvb3RoTVNDID0ge1xyXG5cdFNlcnZpY2VVdWlkOiBcIjAwMDNjZGQwLTAwMDAtMTAwMC04MDAwLTAwODA1ZjliMDEzMVwiLCAvLyBibHVldG9vdGggbW9kYnVzIFJUVSBzZXJ2aWNlIGZvciBTZW5lY2EgTVNDXHJcblx0TW9kYnVzQW5zd2VyVXVpZDogXCIwMDAzY2RkMS0wMDAwLTEwMDAtODAwMC0wMDgwNWY5YjAxMzFcIiwgICAgIC8vIG1vZGJ1cyBSVFUgYW5zd2Vyc1xyXG5cdE1vZGJ1c1JlcXVlc3RVdWlkOiBcIjAwMDNjZGQyLTAwMDAtMTAwMC04MDAwLTAwODA1ZjliMDEzMVwiICAgIC8vIG1vZGJ1cyBSVFUgcmVxdWVzdHNcclxufTtcclxuXHJcblxyXG5jb25zdCBBTlNXRVJfUEFSVElBTCA9IDA7IC8vIG1vcmUgYnl0ZXMgYXJlIGV4cGVjdGVkXHJcbmNvbnN0IEFOU1dFUl9DT01QTEVURSA9IDE7IC8vIGNhbiBiZSByZXR1cm5lZCB0byB0aGUgY2FsbGVyXHJcbmNvbnN0IEFOU1dFUl9GT1JFSUdOID0gMjsgLy8gY29tcGxldGUsIGJ1dCBpdCBhbnN3ZXJzIGFub3RoZXIgcmVxdWVzdFxyXG5cclxuLyoqXHJcbiAqIENoZWNrcyB3aGF0IGhhcyBiZWVuIHJlY2VpdmVkIHNvIGZhciBhZ2FpbnN0IHRoZSByZXF1ZXN0IHNlbnQuXHJcbiAqIEFuIGFuc3dlciBtYXkgY29tZSBpbiBzZXZlcmFsIG5vdGlmaWNhdGlvbnMsIG9yIGJlbG9uZyB0byBhbiBlYXJsaWVyIHJlcXVlc3Qgd2hpY2ggdGltZWQgb3V0LlxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBjb21tYW5kIG1vZGJ1cyBSVFUgcmVxdWVzdCBzZW50XHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IHJlc3BvbnNlIGJ5dGVzIHJlY2VpdmVkIHNvIGZhclxyXG4gKiBAcmV0dXJucyB7bnVtYmVyfSBBTlNXRVJfUEFSVElBTCwgQU5TV0VSX0NPTVBMRVRFIG9yIEFOU1dFUl9GT1JFSUdOXHJcbiAqL1xyXG5mdW5jdGlvbiBjaGVja0Fuc3dlcihjb21tYW5kLCByZXNwb25zZSkge1xyXG5cdGNvbnN0IHJlcSA9IG5ldyBVaW50OEFycmF5KGNvbW1hbmQpO1xyXG5cdGNvbnN0IGFucyA9IG5ldyBVaW50OEFycmF5KHJlc3BvbnNlKTtcclxuXHJcblx0aWYgKGFucy5sZW5ndGggPCAzKVxyXG5cdFx0cmV0dXJuIEFOU1dFUl9QQVJUSUFMO1xyXG5cclxuXHRjb25zdCBmYyA9IGFuc1sxXTtcclxuXHRpZiAoYW5zWzBdICE9IHJlcVswXSB8fCAoZmMgIT0gMyAmJiBmYyAhPSAxNikpIHtcclxuXHRcdC8vIFdyb25nIHNsYXZlLCBtb2RidXMgZXhjZXB0aW9uIG9yIHVuZXhwZWN0ZWQgY29udGVudCA6IHRoZSBwYXJzZXJzIHdpbGwgcmVwb3J0IGl0XHJcblx0XHRyZXR1cm4gQU5TV0VSX0NPTVBMRVRFO1xyXG5cdH1cclxuXHRpZiAoZmMgIT0gcmVxWzFdKVxyXG5cdFx0cmV0dXJuIEFOU1dFUl9GT1JFSUdOO1xyXG5cclxuXHRpZiAoZmMgPT0gMykge1xyXG5cdFx0Y29uc3QgcmVnaXN0ZXJzID0gKHJlcVs0XSA8PCA4KSArIHJlcVs1XTtcclxuXHRcdGlmIChhbnNbMl0gIT0gcmVnaXN0ZXJzICogMilcclxuXHRcdFx0cmV0dXJuIEFOU1dFUl9GT1JFSUdOO1xyXG5cdFx0cmV0dXJuIChhbnMubGVuZ3RoID49IDUgKyBhbnNbMl0pID8gQU5TV0VSX0NPTVBMRVRFIDogQU5TV0VSX1BBUlRJQUw7XHJcblx0fVxyXG5cclxuXHQvLyBGQzE2IGFuc3dlcnMgcmVwZWF0IHRoZSBhZGRyZXNzIGFuZCB0aGUgbnVtYmVyIG9mIHJlZ2lzdGVycyBvZiB0aGUgcmVxdWVzdFxyXG5cdGZvciAodmFyIGkgPSAyOyBpIDwgTWF0aC5taW4oYW5zLmxlbmd0aCwgNik7IGkrKykge1xyXG5cdFx0aWYgKGFuc1tpXSAhPSByZXFbaV0pXHJcblx0XHRcdHJldHVybiBBTlNXRVJfRk9SRUlHTjtcclxuXHR9XHJcblx0cmV0dXJuIChhbnMubGVuZ3RoID49IDgpID8gQU5TV0VSX0NPTVBMRVRFIDogQU5TV0VSX1BBUlRJQUw7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBTZW5kIHRoZSBtZXNzYWdlIHVzaW5nIEJsdWV0b290aCBhbmQgd2FpdCBmb3IgYW4gYW5zd2VyXHJcbiAqIE1heSB0aHJvdyBNb2RidXNFcnJvciBpZiB0aGUgbWV0ZXIgZG9lcyBub3QgYW5zd2VyIGluIHRpbWVcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gY29tbWFuZCBtb2RidXMgUlRVIHBhY2tldCB0byBzZW5kXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gdGhlIG1vZGJ1cyBSVFUgYW5zd2VyXHJcbiAqL1xyXG5hc3luYyBmdW5jdGlvbiBTZW5kQW5kUmVzcG9uc2UoY29tbWFuZCkge1xyXG5cclxuXHRpZiAoY29tbWFuZCA9PSBudWxsKVxyXG5cdFx0cmV0dXJuIG51bGw7XHJcblxyXG5cdGxvZy5kZWJ1ZyhcIj4+IFwiICsgdXRpbHMuYnVmMmhleChjb21tYW5kKSk7XHJcblxyXG5cdGJ0U3RhdGUucmVzcG9uc2UgPSBudWxsO1xyXG5cdGJ0U3RhdGUuc3RhdHNbXCJyZXF1ZXN0c1wiXSsrO1xyXG5cclxuXHR2YXIgc3RhcnRUaW1lID0gbmV3IERhdGUoKS5nZXRUaW1lKCk7XHJcblx0aWYgKHNpbXVsYXRpb24pIHtcclxuXHRcdGJ0U3RhdGUucmVzcG9uc2UgPSBmYWtlUmVzcG9uc2UoY29tbWFuZCk7XHJcblx0XHRhd2FpdCB1dGlscy5zbGVlcCg1KTtcclxuXHR9XHJcblx0ZWxzZSB7XHJcblx0XHRhd2FpdCBidFN0YXRlLmNoYXJXcml0ZS53cml0ZVZhbHVlV2l0aG91dFJlc3BvbnNlKGNvbW1hbmQpO1xyXG5cdFx0d2hpbGUgKGJ0U3RhdGUuc3RhdGUgPT0gU3RhdGUuTUVURVJfSU5JVElBTElaSU5HIHx8XHJcblx0XHRcdGJ0U3RhdGUuc3RhdGUgPT0gU3RhdGUuQlVTWSkge1xyXG5cdFx0XHRpZiAoYnRTdGF0ZS5yZXNwb25zZSAhPSBudWxsKSB7XHJcblx0XHRcdFx0dmFyIHN0YXR1cyA9IGNoZWNrQW5zd2VyKGNvbW1hbmQsIGJ0U3RhdGUucmVzcG9uc2UpO1xyXG5cdFx0XHRcdGlmIChzdGF0dXMgPT0gQU5TV0VSX0NPTVBMRVRFKSBicmVhaztcclxuXHRcdFx0XHRpZiAoc3RhdHVzID09IEFOU1dFUl9GT1JFSUdOKSB7XHJcblx0XHRcdFx0XHRsb2cud2FybihcIklnbm9yaW5nIGFuIGFuc3dlciB0byBhbm90aGVyIHJlcXVlc3Q6IFwiICsgdXRpbHMuYnVmMmhleChidFN0YXRlLnJlc3BvbnNlKSk7XHJcblx0XHRcdFx0XHRidFN0YXRlLnJlc3BvbnNlID0gbnVsbDtcclxuXHRcdFx0XHR9XHJcblx0XHRcdH1cclxuXHRcdFx0aWYgKG5ldyBEYXRlKCkuZ2V0VGltZSgpIC0gc3RhcnRUaW1lID4gUkVTUE9OU0VfVElNRU9VVF9NUykge1xyXG5cdFx0XHRcdHRocm93IG5ldyBtb2RidXMuTW9kYnVzRXJyb3IoXCJObyBhbnN3ZXIgZnJvbSBtZXRlciBhZnRlciBcIiArIFJFU1BPTlNFX1RJTUVPVVRfTVMgKyBcIiBtc1wiLCAwKTtcclxuXHRcdFx0fVxyXG5cdFx0XHRhd2FpdCBuZXcgUHJvbWlzZShyZXNvbHZlID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgMzUpKTtcclxuXHRcdH1cclxuXHR9XHJcblxyXG5cdHZhciBlbmRUaW1lID0gbmV3IERhdGUoKS5nZXRUaW1lKCk7XHJcblxyXG5cdHZhciBhbnN3ZXIgPSBidFN0YXRlLnJlc3BvbnNlPy5zbGljZSgpO1xyXG5cdGJ0U3RhdGUucmVzcG9uc2UgPSBudWxsO1xyXG5cclxuXHQvLyBMb2cgdGhlIHBhY2tldHNcclxuXHRpZiAobG9nZ2luZykge1xyXG5cdFx0dmFyIHBhY2tldCA9IHsgXCJyZXF1ZXN0XCI6IHV0aWxzLmJ1ZjJoZXgoY29tbWFuZCksIFwiYW5zd2VyXCI6IHV0aWxzLmJ1ZjJoZXgoYW5zd2VyKSB9O1xyXG5cdFx0dmFyIHBhY2tldHMgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oXCJNb2RidXNSVFV0cmFjZVwiKTtcclxuXHRcdGlmIChwYWNrZXRzID09IG51bGwpIHtcclxuXHRcdFx0cGFja2V0cyA9IFtdOyAvLyBpbml0aWFsaXplIGFycmF5XHJcblx0XHR9XHJcblx0XHRlbHNlIHtcclxuXHRcdFx0cGFja2V0cyA9IEpTT04ucGFyc2UocGFja2V0cyk7IC8vIFJlc3RvcmUgdGhlIGpzb24gcGVyc2lzdGVkIG9iamVjdFxyXG5cdFx0fVxyXG5cdFx0cGFja2V0cy5wdXNoKHBhY2tldCk7IC8vIEFkZCB0aGUgbmV3IG9iamVjdFxyXG5cdFx0d2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFwiTW9kYnVzUlRVdHJhY2VcIiwgSlNPTi5zdHJpbmdpZnkocGFja2V0cykpO1xyXG5cdH1cclxuXHJcblx0YnRTdGF0ZS5zdGF0c1tcInJlc3BvbnNlVGltZVwiXSA9IE1hdGgucm91bmQoKDEuMCAqIGJ0U3RhdGUuc3RhdHNbXCJyZXNwb25zZVRpbWVcIl0gKiAoYnRTdGF0ZS5zdGF0c1tcInJlc3BvbnNlc1wiXSAlIDUwMCkgKyAoZW5kVGltZSAtIHN0YXJ0VGltZSkpIC8gKChidFN0YXRlLnN0YXRzW1wicmVzcG9uc2VzXCJdICUgNTAwKSArIDEpKTtcclxuXHRidFN0YXRlLnN0YXRzW1wibGFzdFJlc3BvbnNlVGltZVwiXSA9IE1hdGgucm91bmQoZW5kVGltZSAtIHN0YXJ0VGltZSkgKyBcIiBtc1wiO1xyXG5cdGJ0U3RhdGUuc3RhdHNbXCJyZXNwb25zZXNcIl0rKztcclxuXHJcblx0cmV0dXJuIGFuc3dlcjtcclxufVxyXG5cclxubGV0IHNlbmVjYU1TQyA9IG5ldyBzZW5lY2FNb2R1bGUuU2VuZWNhTVNDKFNlbmRBbmRSZXNwb25zZSk7XHJcblxyXG4vKipcclxuICogTWFpbiBsb29wIG9mIHRoZSBtZXRlciBoYW5kbGVyLlxyXG4gKiAqL1xyXG5hc3luYyBmdW5jdGlvbiBzdGF0ZU1hY2hpbmUoKSB7XHJcblx0dmFyIG5leHRBY3Rpb247XHJcblx0dmFyIERFTEFZX01TID0gKHNpbXVsYXRpb24gPyAyMCA6IDc1MCk7IC8vIFVwZGF0ZSB0aGUgc3RhdHVzIGV2ZXJ5IFggbXMuXHJcblx0dmFyIFRJTUVPVVRfTVMgPSAoc2ltdWxhdGlvbiA/IDEwMDAgOiAzMDAwMCk7IC8vIEdpdmUgdXAgc29tZSBvcGVyYXRpb25zIGFmdGVyIFggbXMuXHJcblx0YnRTdGF0ZS5zdGFydGVkID0gdHJ1ZTtcclxuXHJcblx0bG9nLmRlYnVnKFwiQ3VycmVudCBzdGF0ZTpcIiArIGJ0U3RhdGUuc3RhdGUpO1xyXG5cclxuXHQvLyBDb25zZWN1dGl2ZSBzdGF0ZSBjb3VudGVkLiBDYW4gYmUgdXNlZCB0byB0aW1lb3V0LlxyXG5cdGlmIChidFN0YXRlLnN0YXRlID09IGJ0U3RhdGUucHJldl9zdGF0ZSkge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZV9jcHQrKztcclxuXHR9IGVsc2Uge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZV9jcHQgPSAwO1xyXG5cdH1cclxuXHJcblx0Ly8gU3RvcCByZXF1ZXN0IGZyb20gQVBJXHJcblx0aWYgKGJ0U3RhdGUuc3RvcFJlcXVlc3QpIHtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5TVE9QUElORztcclxuXHR9XHJcblxyXG5cdGxvZy5kZWJ1ZyhcIlN0YXRlOlwiICsgYnRTdGF0ZS5zdGF0ZSk7XHJcblx0c3dpdGNoIChidFN0YXRlLnN0YXRlKSB7XHJcblx0Y2FzZSBTdGF0ZS5OT1RfQ09OTkVDVEVEOiAvLyBpbml0aWFsIHN0YXRlIG9uIFN0YXJ0KClcclxuXHRcdGlmIChzaW11bGF0aW9uKSB7XHJcblx0XHRcdG5leHRBY3Rpb24gPSBmYWtlUGFpckRldmljZTtcclxuXHRcdH0gZWxzZSB7XHJcblx0XHRcdG5leHRBY3Rpb24gPSBidFBhaXJEZXZpY2U7XHJcblx0XHR9XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLkNPTk5FQ1RJTkc6IC8vIHdhaXRpbmcgZm9yIGNvbm5lY3Rpb24gdG8gY29tcGxldGVcclxuXHRcdG5leHRBY3Rpb24gPSB1bmRlZmluZWQ7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLkRFVklDRV9QQUlSRUQ6IC8vIGNvbm5lY3Rpb24gY29tcGxldGUsIGFjcXVpcmUgbWV0ZXIgc3RhdGVcclxuXHRcdGlmIChzaW11bGF0aW9uKSB7XHJcblx0XHRcdG5leHRBY3Rpb24gPSBmYWtlU3Vic2NyaWJlO1xyXG5cdFx0fSBlbHNlIHtcclxuXHRcdFx0bmV4dEFjdGlvbiA9IGJ0U3Vic2NyaWJlO1xyXG5cdFx0fVxyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5TVUJTQ1JJQklORzogLy8gd2FpdGluZyBmb3IgQmx1ZXRvb3RoIGludGVyZmFjZXNcclxuXHRcdG5leHRBY3Rpb24gPSB1bmRlZmluZWQ7XHJcblx0XHRpZiAoYnRTdGF0ZS5zdGF0ZV9jcHQgPiBNYXRoLmZsb29yKFRJTUVPVVRfTVMgLyBERUxBWV9NUykpIHtcclxuXHRcdFx0Ly8gVGltZW91dCwgdHJ5IHRvIHJlc3Vic2NyaWJlXHJcblx0XHRcdGxvZy53YXJuKFwiVGltZW91dCBpbiBTVUJTQ1JJQklOR1wiKTtcclxuXHRcdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkRFVklDRV9QQUlSRUQ7XHJcblx0XHRcdGJ0U3RhdGUuc3RhdGVfY3B0ID0gMDtcclxuXHRcdH1cclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuTUVURVJfSU5JVDogLy8gcmVhZHkgdG8gY29tbXVuaWNhdGUsIGFjcXVpcmUgbWV0ZXIgc3RhdHVzXHJcblx0XHRuZXh0QWN0aW9uID0gbWV0ZXJJbml0O1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5NRVRFUl9JTklUSUFMSVpJTkc6IC8vIHJlYWRpbmcgdGhlIG1ldGVyIHN0YXR1c1xyXG5cdFx0aWYgKGJ0U3RhdGUuc3RhdGVfY3B0ID4gTWF0aC5mbG9vcihUSU1FT1VUX01TIC8gREVMQVlfTVMpKSB7XHJcblx0XHRcdGxvZy53YXJuKFwiVGltZW91dCBpbiBNRVRFUl9JTklUSUFMSVpJTkdcIik7XHJcblx0XHRcdC8vIFRpbWVvdXQsIHRyeSB0byByZXN1YnNjcmliZVxyXG5cdFx0XHRpZiAoc2ltdWxhdGlvbikge1xyXG5cdFx0XHRcdG5leHRBY3Rpb24gPSBmYWtlU3Vic2NyaWJlO1xyXG5cdFx0XHR9IGVsc2Uge1xyXG5cdFx0XHRcdG5leHRBY3Rpb24gPSBidFN1YnNjcmliZTtcclxuXHRcdFx0fVxyXG5cdFx0XHRidFN0YXRlLnN0YXRlX2NwdCA9IDA7XHJcblx0XHR9XHJcblx0XHRuZXh0QWN0aW9uID0gdW5kZWZpbmVkO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5JRExFOiAvLyByZWFkeSB0byBwcm9jZXNzIGNvbW1hbmRzIGZyb20gQVBJXHJcblx0XHRpZiAoYnRTdGF0ZS5jb21tYW5kICE9IG51bGwpXHJcblx0XHRcdG5leHRBY3Rpb24gPSBwcm9jZXNzQ29tbWFuZDtcclxuXHRcdGVsc2Uge1xyXG5cdFx0XHRuZXh0QWN0aW9uID0gcmVmcmVzaDtcclxuXHRcdH1cclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuRVJST1I6IC8vIGFueXRpbWUgYW4gZXJyb3IgaGFwcGVuc1xyXG5cdFx0bmV4dEFjdGlvbiA9IGRpc2Nvbm5lY3Q7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLkJVU1k6IC8vIHdoaWxlIGEgY29tbWFuZCBpbiBnb2luZyBvblxyXG5cdFx0aWYgKGJ0U3RhdGUuc3RhdGVfY3B0ID4gTWF0aC5mbG9vcihUSU1FT1VUX01TIC8gREVMQVlfTVMpKSB7XHJcblx0XHRcdGxvZy53YXJuKFwiVGltZW91dCBpbiBCVVNZXCIpO1xyXG5cdFx0XHQvLyBUaW1lb3V0LCB0cnkgdG8gcmVzdWJzY3JpYmVcclxuXHRcdFx0aWYgKHNpbXVsYXRpb24pIHtcclxuXHRcdFx0XHRuZXh0QWN0aW9uID0gZmFrZVN1YnNjcmliZTtcclxuXHRcdFx0fSBlbHNlIHtcclxuXHRcdFx0XHRuZXh0QWN0aW9uID0gYnRTdWJzY3JpYmU7XHJcblx0XHRcdH1cclxuXHRcdFx0YnRTdGF0ZS5zdGF0ZV9jcHQgPSAwO1xyXG5cdFx0fVxyXG5cdFx0bmV4dEFjdGlvbiA9IHVuZGVmaW5lZDtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuU1RPUFBJTkc6XHJcblx0XHRuZXh0QWN0aW9uID0gZGlzY29ubmVjdDtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuU1RPUFBFRDogLy8gYWZ0ZXIgYSBkaXNjb25uZWN0b3Igb3IgU3RvcCgpIHJlcXVlc3QsIHN0b3BzIHRoZSBzdGF0ZSBtYWNoaW5lLlxyXG5cdFx0bmV4dEFjdGlvbiA9IHVuZGVmaW5lZDtcclxuXHRcdGJyZWFrO1xyXG5cdGRlZmF1bHQ6XHJcblx0XHRicmVhaztcclxuXHR9XHJcblxyXG5cdGJ0U3RhdGUucHJldl9zdGF0ZSA9IGJ0U3RhdGUuc3RhdGU7XHJcblxyXG5cdGlmIChuZXh0QWN0aW9uICE9IHVuZGVmaW5lZCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0RXhlY3V0aW5nOlwiICsgbmV4dEFjdGlvbi5uYW1lKTtcclxuXHRcdHRyeSB7XHJcblx0XHRcdGF3YWl0IG5leHRBY3Rpb24oKTtcclxuXHRcdH1cclxuXHRcdGNhdGNoIChlKSB7XHJcblx0XHRcdGxvZy5lcnJvcihcIkV4Y2VwdGlvbiBpbiBzdGF0ZSBtYWNoaW5lXCIsIGUpO1xyXG5cdFx0fVxyXG5cdH1cclxuXHRpZiAoYnRTdGF0ZS5zdGF0ZSAhPSBTdGF0ZS5TVE9QUEVEKSB7XHJcblx0XHR1dGlscy5zbGVlcChERUxBWV9NUykudGhlbigoKSA9PiBzdGF0ZU1hY2hpbmUoKSkuY2F0Y2goKGVycikgPT4ge1xyXG5cdFx0XHRsb2cuZXJyb3IoXCJTdGF0ZSBtYWNoaW5lIGVycm9yOlwiLCBlcnIpO1xyXG5cdFx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuRVJST1I7XHJcblx0XHR9KTsgLy8gUmVjaGVjayBzdGF0dXMgaW4gREVMQVlfTVMgbXNcclxuXHR9XHJcblx0ZWxzZSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRUZXJtaW5hdGluZyBTdGF0ZSBtYWNoaW5lXCIpO1xyXG5cdFx0YnRTdGF0ZS5zdGFydGVkID0gZmFsc2U7XHJcblx0fVxyXG59XHJcblxyXG4vKipcclxuICogQ2FsbGVkIGZyb20gc3RhdGUgbWFjaGluZSB0byBleGVjdXRlIGEgc2luZ2xlIGNvbW1hbmQgZnJvbSBidFN0YXRlLmNvbW1hbmQgcHJvcGVydHlcclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gcHJvY2Vzc0NvbW1hbmQoKSB7XHJcblx0dmFyIGNvbW1hbmQgPSBidFN0YXRlLmNvbW1hbmQ7XHJcblx0dHJ5IHtcclxuXHRcdHZhciByZXN1bHQ7XHJcblxyXG5cdFx0aWYgKGNvbW1hbmQgPT0gbnVsbCkge1xyXG5cdFx0XHRyZXR1cm47XHJcblx0XHR9XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuQlVTWTtcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJjb21tYW5kc1wiXSsrO1xyXG5cclxuXHRcdGxvZy5pbmZvKFwiXFx0XFx0RXhlY3V0aW5nIGNvbW1hbmQgOlwiICsgY29tbWFuZCk7XHJcblxyXG5cdFx0Ly8gU3VzcGljaW91cyBjb21tYW5kcyBhcmUgb25seSByZXBvcnRlZCA6IHRoZXkgd2VyZSBhbHdheXMgYWNjZXB0ZWQsIGFuZCBjYWxsZXJzIG1heSByZWx5IG9uIGl0LlxyXG5cdFx0dmFyIHN1c3BpY2lvdXMgPSB1dGlscy5pc1ZhbGlkKGNvbW1hbmQudHlwZSkgPyBzZW5lY2FNQi52YWxpZGF0ZVNldHBvaW50cyhjb21tYW5kLnR5cGUsIGNvbW1hbmQuc2V0cG9pbnQsIGNvbW1hbmQuc2V0cG9pbnQyKSA6IFwiVW5rbm93biBjb21tYW5kIHR5cGVcIjtcclxuXHRcdGlmIChzdXNwaWNpb3VzICE9IG51bGwpIHtcclxuXHRcdFx0bG9nLndhcm4oXCJcdFx0U3VzcGljaW91cyBjb21tYW5kOiBcIiArIHN1c3BpY2lvdXMgKyBcIiAoXCIgKyBjb21tYW5kICsgXCIpXCIpO1xyXG5cdFx0fVxyXG5cclxuXHRcdC8vIEZpcnN0IHNldCBOT05FIGJlY2F1c2Ugd2UgZG9uJ3Qgd2FudCB0byB3cml0ZSBuZXcgc2V0cG9pbnRzIHdpdGggYWN0aXZlIGdlbmVyYXRpb25cclxuXHRcdHJlc3VsdCA9IGF3YWl0IHNlbmVjYU1TQy5zd2l0Y2hPZmYoKTtcclxuXHRcdGlmIChyZXN1bHQgIT0gUmVzdWx0Q29kZS5TVUNDRVNTKSB7XHJcblx0XHRcdHRocm93IG5ldyBFcnJvcihcIkNhbm5vdCBzd2l0Y2ggbWV0ZXIgb2ZmIGJlZm9yZSBjb21tYW5kIHdyaXRlIVwiKTtcclxuXHRcdH1cclxuXHJcblx0XHQvLyBOb3cgd3JpdGUgdGhlIHNldHBvaW50IG9yIHNldHRpbmdcclxuXHRcdGlmICh1dGlscy5pc0dlbmVyYXRpb24oY29tbWFuZC50eXBlKSB8fCB1dGlscy5pc1NldHRpbmcoY29tbWFuZC50eXBlKSAmJiBjb21tYW5kLnR5cGUgIT0gQ29tbWFuZFR5cGUuT0ZGKSB7XHJcblx0XHRcdHJlc3VsdCA9IGF3YWl0IHNlbmVjYU1TQy53cml0ZVNldHBvaW50cyhjb21tYW5kLnR5cGUsIGNvbW1hbmQuc2V0cG9pbnQsIGNvbW1hbmQuc2V0cG9pbnQyKTtcclxuXHRcdFx0aWYgKHJlc3VsdCAhPSBSZXN1bHRDb2RlLlNVQ0NFU1MpIHtcclxuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJGYWlsdXJlIHRvIHdyaXRlIHNldHBvaW50cyFcIik7XHJcblx0XHRcdH1cclxuXHRcdH1cclxuXHJcblx0XHRpZiAoIXV0aWxzLmlzU2V0dGluZyhjb21tYW5kLnR5cGUpICYmXHJcblx0XHRcdHV0aWxzLmlzVmFsaWQoY29tbWFuZC50eXBlKSAmJiBjb21tYW5kLnR5cGUgIT0gQ29tbWFuZFR5cGUuT0ZGKSAgLy8gSUYgdGhpcyBpcyBhIHNldHRpbmcsIHdlJ3JlIGRvbmUuXHJcblx0XHR7XHJcblx0XHRcdC8vIE5vdyB3cml0ZSB0aGUgbW9kZSBzZXRcclxuXHRcdFx0cmVzdWx0ID0gYXdhaXQgc2VuZWNhTVNDLmNoYW5nZU1vZGUoY29tbWFuZC50eXBlKTtcclxuXHRcdFx0aWYgKHJlc3VsdCAhPSBSZXN1bHRDb2RlLlNVQ0NFU1MpIHtcclxuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJGYWlsdXJlIHRvIGNoYW5nZSBtZXRlciBtb2RlIVwiKTtcclxuXHRcdFx0fVxyXG5cdFx0fVxyXG5cclxuXHRcdC8vIENhbGxlciBleHBlY3RzIGEgdmFsaWQgcHJvcGVydHkgaW4gR2V0U3RhdGUoKSBvbmNlIGNvbW1hbmQgaXMgZXhlY3V0ZWQuXHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZWZyZXNoaW5nIGN1cnJlbnQgc3RhdGVcIik7XHJcblx0XHR2YXIgcmVmcmVzaGVkID0gZmFsc2U7XHJcblx0XHRmb3IgKHZhciBhdHRlbXB0ID0gMDsgYXR0ZW1wdCA8IE1BWF9SRUZSRVNIX0FUVEVNUFRTICYmICFyZWZyZXNoZWQ7IGF0dGVtcHQrKykge1xyXG5cdFx0XHRyZWZyZXNoZWQgPSBhd2FpdCByZWZyZXNoKCk7XHJcblx0XHR9XHJcblx0XHRpZiAoIXJlZnJlc2hlZCkge1xyXG5cdFx0XHQvLyBUaGUgY29tbWFuZCBpcyBub3Qgc2VudCBhZ2FpbiA6IHRoZSBtZXRlciBtYXkgYmUgZXhlY3V0aW5nIGl0IChwdWxzZXMuLi4pLlxyXG5cdFx0XHQvLyBJdCBpcyByZXBvcnRlZCBpbiBlcnJvciwgc2luY2UgdGhlIHZhbHVlcyBvZiBHZXRTdGF0ZSgpIGFyZSB0aG9zZSBmcm9tIGJlZm9yZSB0aGUgY29tbWFuZC5cclxuXHRcdFx0bG9nLmVycm9yKFwiKiogY2Fubm90IHJlYWQgdGhlIG1ldGVyIHN0YXRlIGFmdGVyIGNvbW1hbmQ6IFwiICsgY29tbWFuZCk7XHJcblx0XHRcdGZhaWxDb21tYW5kKGNvbW1hbmQpO1xyXG5cdFx0XHRyZXR1cm47XHJcblx0XHR9XHJcblxyXG5cdFx0Y29tbWFuZC5lcnJvciA9IGZhbHNlO1xyXG5cdFx0Y29tbWFuZC5wZW5kaW5nID0gZmFsc2U7XHJcblx0XHQvLyBBIG5ldyBjb21tYW5kIG1heSBoYXZlIHJlcGxhY2VkIHRoaXMgb25lIGFmdGVyIGEgY2FsbGVyIHRpbWVvdXRcclxuXHRcdGlmIChidFN0YXRlLmNvbW1hbmQgPT09IGNvbW1hbmQpIHtcclxuXHRcdFx0YnRTdGF0ZS5jb21tYW5kID0gbnVsbDtcclxuXHRcdH1cclxuXHRcdGZhaWxlZENvbW1hbmQgPSBudWxsO1xyXG5cclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5JRExFO1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0Q29tcGxldGVkIGNvbW1hbmQgZXhlY3V0ZWRcIik7XHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy5lcnJvcihcIioqIGVycm9yIHdoaWxlIGV4ZWN1dGluZyBjb21tYW5kOiBcIiArIGVycik7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuTUVURVJfSU5JVDtcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJleGNlcHRpb25zXCJdKys7XHJcblx0XHRpZiAoZXJyIGluc3RhbmNlb2YgbW9kYnVzLk1vZGJ1c0Vycm9yKVxyXG5cdFx0XHRidFN0YXRlLnN0YXRzW1wibW9kYnVzX2Vycm9yc1wiXSsrO1xyXG5cclxuXHRcdC8vIFRoZSBjb21tYW5kIHN0YXlzIGFjdGl2ZSBhbmQgd2lsbCBiZSByZXRyaWVkLCBidXQgbm90IGZvcmV2ZXJcclxuXHRcdGlmIChmYWlsZWRDb21tYW5kICE9PSBjb21tYW5kKSB7XHJcblx0XHRcdGZhaWxlZENvbW1hbmQgPSBjb21tYW5kO1xyXG5cdFx0XHRmYWlsZWRBdHRlbXB0cyA9IDA7XHJcblx0XHR9XHJcblx0XHRmYWlsZWRBdHRlbXB0cysrO1xyXG5cdFx0aWYgKGZhaWxlZEF0dGVtcHRzID49IE1BWF9DT01NQU5EX0FUVEVNUFRTKSB7XHJcblx0XHRcdGxvZy5lcnJvcihcIioqIGNvbW1hbmQgYWJhbmRvbmVkIGFmdGVyIFwiICsgZmFpbGVkQXR0ZW1wdHMgKyBcIiBhdHRlbXB0czogXCIgKyBjb21tYW5kKTtcclxuXHRcdFx0ZmFpbENvbW1hbmQoY29tbWFuZCk7XHJcblx0XHR9XHJcblx0XHRyZXR1cm47XHJcblx0fVxyXG59XHJcblxyXG4vKipcclxuICogUmVwb3J0cyBhIGNvbW1hbmQgYXMgZmFpbGVkIHRvIHRoZSBjYWxsZXIgd2FpdGluZyBvbiBpdFxyXG4gKiBAcGFyYW0ge0NvbW1hbmR9IGNvbW1hbmRcclxuICovXHJcbmZ1bmN0aW9uIGZhaWxDb21tYW5kKGNvbW1hbmQpIHtcclxuXHRjb21tYW5kLmVycm9yID0gdHJ1ZTtcclxuXHRjb21tYW5kLnBlbmRpbmcgPSBmYWxzZTtcclxuXHRpZiAoYnRTdGF0ZS5jb21tYW5kID09PSBjb21tYW5kKSB7XHJcblx0XHRidFN0YXRlLmNvbW1hbmQgPSBudWxsO1xyXG5cdH1cclxuXHRmYWlsZWRDb21tYW5kID0gbnVsbDtcclxuXHRmYWlsZWRBdHRlbXB0cyA9IDA7XHJcbn1cclxuXHJcbmZ1bmN0aW9uIGdldEV4cGVjdGVkU3RhdGVIZXgoKSB7XHJcblx0Ly8gU2ltdWxhdGUgY3VycmVudCBtb2RlIGFuc3dlciBhY2NvcmRpbmcgdG8gbGFzdCBjb21tYW5kLlxyXG5cdHZhciBzdGF0ZUhleCA9IChDb21tYW5kVHlwZS5PRkYpLnRvU3RyaW5nKDE2KTtcclxuXHQvLyBTZXR0aW5ncyBhbmQgdW5rbm93biB0eXBlcyBhcmUgbm90IG1vZGVzIDogdGhlIG1ldGVyIHN0YXlzIE9GRiBhZnRlciB0aGVtXHJcblx0aWYgKHV0aWxzLmlzTWVhc3VyZW1lbnQoYnRTdGF0ZS5jb21tYW5kPy50eXBlKSB8fCB1dGlscy5pc0dlbmVyYXRpb24oYnRTdGF0ZS5jb21tYW5kPy50eXBlKSkge1xyXG5cdFx0c3RhdGVIZXggPSAoYnRTdGF0ZS5jb21tYW5kLnR5cGUpLnRvU3RyaW5nKDE2KTtcclxuXHR9XHJcblx0Ly8gQWRkIGxlYWRpbmcgMFxyXG5cdHdoaWxlIChzdGF0ZUhleC5sZW5ndGggPCAyKVxyXG5cdFx0c3RhdGVIZXggPSBcIjBcIiArIHN0YXRlSGV4O1xyXG5cdHJldHVybiBzdGF0ZUhleDtcclxufVxyXG4vKipcclxuICogVXNlZCB0byBzaW11bGF0ZSBSVFUgYW5zd2Vyc1xyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBjb21tYW5kIHJlYWwgcmVxdWVzdFxyXG4gKiBAcmV0dXJucyB7QXJyYXlCdWZmZXJ9IGZha2UgYW5zd2VyXHJcbiAqL1xyXG5mdW5jdGlvbiBmYWtlUmVzcG9uc2UoY29tbWFuZCkge1xyXG5cdHZhciBjb21tYW5kSGV4ID0gdXRpbHMuYnVmMmhleChjb21tYW5kKTtcclxuXHR2YXIgZm9yZ2VkQW5zd2VycyA9IHtcclxuXHRcdFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIjogXCIxOSAwMyAwMiAwMFwiICsgZ2V0RXhwZWN0ZWRTdGF0ZUhleCgpICsgXCIgJCQkJFwiLCAvLyBDdXJyZW50IHN0YXRlXHJcblx0XHRcImRlZmF1bHQgMDNcIjogXCIxOSAwMyAwNiAwMDAxIDAwMDEgMDAwMSAkJCQkXCIgLy8gZGVmYXVsdCBhbnN3ZXIgZm9yIEZDM1xyXG5cdH07XHJcblxyXG5cdC8vIFN0YXJ0IHdpdGggdGhlIGRlZmF1bHQgYW5zd2VyXHJcblx0dmFyIHJlc3BvbnNlSGV4ID0gZm9yZ2VkQW5zd2Vyc1tcImRlZmF1bHQgXCIgKyBjb21tYW5kSGV4LnNwbGl0KFwiIFwiKVsxXV07XHJcblx0aWYgKGNvbW1hbmRIZXguc3BsaXQoXCIgXCIpWzFdID09IFwiMTBcIikge1xyXG5cdFx0Ly8gQXMgdGhlIG1ldGVyIGRvZXMsIGNvbmZpcm0gdGhlIGFkZHJlc3MgYW5kIHRoZSBudW1iZXIgb2YgcmVnaXN0ZXJzIG9mIHRoZSByZXF1ZXN0XHJcblx0XHRyZXNwb25zZUhleCA9IGNvbW1hbmRIZXguc3BsaXQoXCIgXCIpLnNsaWNlKDAsIDYpLmpvaW4oXCIgXCIpICsgXCIgJCQkJFwiO1xyXG5cdH1cclxuXHJcblx0Ly8gRG8gd2UgaGF2ZSBhIGZvcmdlZCBhbnN3ZXI/XHJcblx0aWYgKGZvcmdlZEFuc3dlcnNbY29tbWFuZEhleF0gIT0gdW5kZWZpbmVkKSB7XHJcblx0XHRyZXNwb25zZUhleCA9IGZvcmdlZEFuc3dlcnNbY29tbWFuZEhleF07XHJcblx0fVxyXG5cdGVsc2Uge1xyXG5cdFx0Ly8gTG9vayBpbnRvIHJlZ2lzdGVyZWQgdHJhY2VzXHJcblx0XHR2YXIgZm91bmQgPSBbXTtcclxuXHRcdGZvciAoY29uc3QgdHJhY2Ugb2YgdGVzdERhdGEudGVzdFRyYWNlcykge1xyXG5cdFx0XHRpZiAodHJhY2VbXCJyZXF1ZXN0XCJdID09PSBjb21tYW5kSGV4KSB7XHJcblx0XHRcdFx0Zm91bmQucHVzaCh0cmFjZVtcImFuc3dlclwiXSk7XHJcblx0XHRcdH1cclxuXHRcdH1cclxuXHRcdGlmIChmb3VuZC5sZW5ndGggPiAwKSB7XHJcblx0XHRcdC8vIFNlbGVjdCBhIHJhbmRvbSBhbnN3ZXIgZnJvbSB0aGUgcmVnaXN0ZXJlZCB0cmFjZVxyXG5cdFx0XHRyZXNwb25zZUhleCA9IGZvdW5kW01hdGguZmxvb3IoKE1hdGgucmFuZG9tKCkgKiBmb3VuZC5sZW5ndGgpKV07XHJcblx0XHR9XHJcblx0XHRlbHNlIHtcclxuXHRcdFx0Y29uc29sZS5pbmZvKGNvbW1hbmRIZXggKyBcIiBub3QgZm91bmQgaW4gdGVzdCB0cmFjZXNcIik7XHJcblx0XHR9XHJcblx0fVxyXG5cclxuXHQvLyBDb21wdXRlIENSQyBpZiBuZWVkZWRcclxuXHRpZiAocmVzcG9uc2VIZXguaW5jbHVkZXMoXCIkJCQkXCIpKSB7XHJcblx0XHRyZXNwb25zZUhleCA9IHJlc3BvbnNlSGV4LnJlcGxhY2UoXCIkJCQkXCIsIFwiXCIpO1xyXG5cdFx0dmFyIGNyYyA9IG1vZGJ1cy5jcmMxNihuZXcgVWludDhBcnJheSh1dGlscy5oZXgyYnVmKHJlc3BvbnNlSGV4KSkpLnRvU3RyaW5nKDE2KTtcclxuXHRcdHdoaWxlIChjcmMubGVuZ3RoIDwgNClcclxuXHRcdFx0Y3JjID0gXCIwXCIgKyBjcmM7XHJcblx0XHRyZXNwb25zZUhleCA9IHJlc3BvbnNlSGV4ICsgY3JjLnN1YnN0cmluZygyLCA0KSArIGNyYy5zdWJzdHJpbmcoMCwgMik7XHJcblx0fVxyXG5cclxuXHRsb2cuZGVidWcoXCI8PCBcIiArIHJlc3BvbnNlSGV4KTtcclxuXHRyZXR1cm4gdXRpbHMuaGV4MmJ1ZihyZXNwb25zZUhleCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBBY3F1aXJlIHRoZSBjdXJyZW50IG1vZGUgYW5kIHNlcmlhbCBudW1iZXIgb2YgdGhlIGRldmljZS5cclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gbWV0ZXJJbml0KCkge1xyXG5cdHRyeSB7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuTUVURVJfSU5JVElBTElaSU5HO1xyXG5cdFx0YnRTdGF0ZS5tZXRlci5zZXJpYWwgPSBhd2FpdCBzZW5lY2FNU0MuZ2V0U2VyaWFsTnVtYmVyKCk7XHJcblx0XHRsb2cuaW5mbyhcIlxcdFxcdFNlcmlhbCBudW1iZXI6XCIgKyBidFN0YXRlLm1ldGVyLnNlcmlhbCk7XHJcblxyXG5cdFx0YnRTdGF0ZS5tZXRlci5tb2RlID0gYXdhaXQgc2VuZWNhTVNDLmdldEN1cnJlbnRNb2RlKCk7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRDdXJyZW50IG1vZGU6XCIgKyBidFN0YXRlLm1ldGVyLm1vZGUpO1xyXG5cclxuXHRcdGJ0U3RhdGUubWV0ZXIuYmF0dGVyeSA9IGF3YWl0IHNlbmVjYU1TQy5nZXRCYXR0ZXJ5Vm9sdGFnZSgpO1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0QmF0dGVyeSAoVik6XCIgKyBidFN0YXRlLm1ldGVyLmJhdHRlcnkpO1xyXG5cclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5JRExFO1xyXG5cdH1cclxuXHRjYXRjaCAoZXJyKSB7XHJcblx0XHRsb2cud2FybihcIkVycm9yIHdoaWxlIGluaXRpYWxpemluZyBtZXRlciA6XCIgKyBlcnIpO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImV4Y2VwdGlvbnNcIl0rKztcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5ERVZJQ0VfUEFJUkVEO1xyXG5cdFx0aWYgKGVyciBpbnN0YW5jZW9mIG1vZGJ1cy5Nb2RidXNFcnJvcilcclxuXHRcdFx0YnRTdGF0ZS5zdGF0c1tcIm1vZGJ1c19lcnJvcnNcIl0rKztcclxuXHR9XHJcbn1cclxuXHJcbi8qXHJcbiAqIENsb3NlIHRoZSBibHVldG9vdGggaW50ZXJmYWNlICh1bnBhaXIpXHJcbiAqICovXHJcbmFzeW5jIGZ1bmN0aW9uIGRpc2Nvbm5lY3QoKSB7XHJcblx0YnRTdGF0ZS5jb21tYW5kID0gbnVsbDtcclxuXHR0cnkge1xyXG5cdFx0aWYgKGJ0U3RhdGUuYnREZXZpY2UgIT0gbnVsbCkge1xyXG5cdFx0XHRpZiAoYnRTdGF0ZS5idERldmljZT8uZ2F0dD8uY29ubmVjdGVkKSB7XHJcblx0XHRcdFx0bG9nLndhcm4oXCIqIENhbGxpbmcgZGlzY29ubmVjdCBvbiBidGRldmljZVwiKTtcclxuXHRcdFx0XHQvLyBBdm9pZCB0aGUgZXZlbnQgZmlyaW5nIHdoaWNoIG1heSBsZWFkIHRvIGF1dG8tcmVjb25uZWN0XHJcblx0XHRcdFx0YnRTdGF0ZS5idERldmljZS5yZW1vdmVFdmVudExpc3RlbmVyKFwiZ2F0dHNlcnZlcmRpc2Nvbm5lY3RlZFwiLCBvbkRpc2Nvbm5lY3RlZCk7XHJcblx0XHRcdFx0YnRTdGF0ZS5idERldmljZS5nYXR0LmRpc2Nvbm5lY3QoKTtcclxuXHRcdFx0fVxyXG5cdFx0fVxyXG5cdFx0YnRTdGF0ZS5idFNlcnZpY2UgPSBudWxsO1xyXG5cdH1cclxuXHRjYXRjaCB7IC8qIGFscmVhZHkgZGlzY29ubmVjdGVkICovIH1cclxuXHRidFN0YXRlLnN0YXRlID0gU3RhdGUuU1RPUFBFRDtcclxufVxyXG5cclxuLyoqXHJcbiAqIEV2ZW50IGNhbGxlZCBieSBicm93c2VyIEJUIGFwaSB3aGVuIHRoZSBkZXZpY2UgZGlzY29ubmVjdFxyXG4gKiAqL1xyXG5hc3luYyBmdW5jdGlvbiBvbkRpc2Nvbm5lY3RlZCgpIHtcclxuXHRsb2cud2FybihcIiogR0FUVCBTZXJ2ZXIgZGlzY29ubmVjdGVkIGV2ZW50LCB3aWxsIHRyeSB0byByZWNvbm5lY3QgKlwiKTtcclxuXHRidFN0YXRlLmJ0U2VydmljZSA9IG51bGw7XHJcblx0YnRTdGF0ZS5zdGF0c1tcIkdBVFQgZGlzY29ubmVjdHNcIl0rKztcclxuXHRidFN0YXRlLnN0YXRlID0gU3RhdGUuREVWSUNFX1BBSVJFRDsgLy8gVHJ5IHRvIGF1dG8tcmVjb25uZWN0IHRoZSBpbnRlcmZhY2VzIHdpdGhvdXQgcGFpcmluZ1xyXG59XHJcblxyXG4vKipcclxuICogSm9pbnMgdGhlIGFyZ3VtZW50cyBpbnRvIGEgc2luZ2xlIGJ1ZmZlclxyXG4gKiBAcmV0dXJucyB7QnVmZmVyfSBjb25jYXRlbmF0ZWQgYnVmZmVyXHJcbiAqL1xyXG5mdW5jdGlvbiBhcnJheUJ1ZmZlckNvbmNhdCgpIHtcclxuXHR2YXIgbGVuZ3RoID0gMDtcclxuXHR2YXIgYnVmZmVyID0gbnVsbDtcclxuXHJcblx0Zm9yICh2YXIgaSBpbiBhcmd1bWVudHMpIHtcclxuXHRcdGJ1ZmZlciA9IGFyZ3VtZW50c1tpXTtcclxuXHRcdGxlbmd0aCArPSBidWZmZXIuYnl0ZUxlbmd0aDtcclxuXHR9XHJcblxyXG5cdHZhciBqb2luZWQgPSBuZXcgVWludDhBcnJheShsZW5ndGgpO1xyXG5cdHZhciBvZmZzZXQgPSAwO1xyXG5cclxuXHRmb3IgKGkgaW4gYXJndW1lbnRzKSB7XHJcblx0XHRidWZmZXIgPSBhcmd1bWVudHNbaV07XHJcblx0XHRqb2luZWQuc2V0KG5ldyBVaW50OEFycmF5KGJ1ZmZlciksIG9mZnNldCk7XHJcblx0XHRvZmZzZXQgKz0gYnVmZmVyLmJ5dGVMZW5ndGg7XHJcblx0fVxyXG5cclxuXHRyZXR1cm4gam9pbmVkLmJ1ZmZlcjtcclxufVxyXG5cclxuLyoqXHJcbiAqIEV2ZW50IGNhbGxlZCBieSBibHVldG9vdGggY2hhcmFjdGVyaXN0aWNzIHdoZW4gcmVjZWl2aW5nIGRhdGFcclxuICogQHBhcmFtIHthbnl9IGV2ZW50XHJcbiAqL1xyXG5mdW5jdGlvbiBoYW5kbGVOb3RpZmljYXRpb25zKGV2ZW50KSB7XHJcblx0bGV0IHZhbHVlID0gZXZlbnQudGFyZ2V0LnZhbHVlO1xyXG5cdGlmICh2YWx1ZSAhPSBudWxsKSB7XHJcblx0XHRsb2cuZGVidWcoXCI8PCBcIiArIHV0aWxzLmJ1ZjJoZXgodmFsdWUuYnVmZmVyKSk7XHJcblx0XHRpZiAoYnRTdGF0ZS5yZXNwb25zZSAhPSBudWxsKSB7XHJcblx0XHRcdC8vIFByZXZlbnQgbWVtb3J5IGxlYWsgYnkgbGltaXRpbmcgbWF4aW11bSByZXNwb25zZSBidWZmZXIgc2l6ZVxyXG5cdFx0XHRjb25zdCBNQVhfUkVTUE9OU0VfU0laRSA9IDEwMjQ7IC8vIDFLQiBsaW1pdCBmb3IgbW9kYnVzIHJlc3BvbnNlc1xyXG5cdFx0XHRjb25zdCBuZXdTaXplID0gYnRTdGF0ZS5yZXNwb25zZS5ieXRlTGVuZ3RoICsgdmFsdWUuYnVmZmVyLmJ5dGVMZW5ndGg7XHJcblx0XHRcdGlmIChuZXdTaXplID4gTUFYX1JFU1BPTlNFX1NJWkUpIHtcclxuXHRcdFx0XHRsb2cud2FybihcIlJlc3BvbnNlIGJ1ZmZlciB0b28gbGFyZ2UsIHJlc2V0dGluZ1wiKTtcclxuXHRcdFx0XHRidFN0YXRlLnJlc3BvbnNlID0gdmFsdWUuYnVmZmVyLnNsaWNlKCk7XHJcblx0XHRcdH0gZWxzZSB7XHJcblx0XHRcdFx0YnRTdGF0ZS5yZXNwb25zZSA9IGFycmF5QnVmZmVyQ29uY2F0KGJ0U3RhdGUucmVzcG9uc2UsIHZhbHVlLmJ1ZmZlcik7XHJcblx0XHRcdH1cclxuXHRcdH0gZWxzZSB7XHJcblx0XHRcdGJ0U3RhdGUucmVzcG9uc2UgPSB2YWx1ZS5idWZmZXIuc2xpY2UoKTtcclxuXHRcdH1cclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUaGlzIGZ1bmN0aW9uIHdpbGwgc3VjY2VlZCBvbmx5IGlmIGNhbGxlZCBhcyBhIGNvbnNlcXVlbmNlIG9mIGEgdXNlci1nZXN0dXJlXHJcbiAqIEUuZy4gYnV0dG9uIGNsaWNrLiBUaGlzIGlzIGR1ZSB0byBCbHVlVG9vdGggQVBJIHNlY3VyaXR5IG1vZGVsLlxyXG4gKiAqL1xyXG5hc3luYyBmdW5jdGlvbiBidFBhaXJEZXZpY2UoKSB7XHJcblx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkNPTk5FQ1RJTkc7XHJcblx0dmFyIGZvcmNlU2VsZWN0aW9uID0gYnRTdGF0ZS5vcHRpb25zW1wiZm9yY2VEZXZpY2VTZWxlY3Rpb25cIl07XHJcblx0bG9nLmRlYnVnKFwiYnRQYWlyRGV2aWNlKFwiICsgZm9yY2VTZWxlY3Rpb24gKyBcIilcIik7XHJcblx0dHJ5IHtcclxuXHRcdGlmICh0eXBlb2YgKG5hdmlnYXRvci5ibHVldG9vdGg/LmdldEF2YWlsYWJpbGl0eSkgPT0gXCJmdW5jdGlvblwiKSB7XHJcblx0XHRcdGNvbnN0IGF2YWlsYWJpbGl0eSA9IGF3YWl0IG5hdmlnYXRvci5ibHVldG9vdGguZ2V0QXZhaWxhYmlsaXR5KCk7XHJcblx0XHRcdGlmICghYXZhaWxhYmlsaXR5KSB7XHJcblx0XHRcdFx0bG9nLmVycm9yKFwiQmx1ZXRvb3RoIG5vdCBhdmFpbGFibGUgaW4gYnJvd3Nlci5cIik7XHJcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKFwiQnJvd3NlciBkb2VzIG5vdCBwcm92aWRlIGJsdWV0b290aFwiKTtcclxuXHRcdFx0fVxyXG5cdFx0fVxyXG5cdFx0dmFyIGRldmljZSA9IG51bGw7XHJcblxyXG5cdFx0Ly8gRG8gd2UgYWxyZWFkeSBoYXZlIHBlcm1pc3Npb24/XHJcblx0XHRpZiAodHlwZW9mIChuYXZpZ2F0b3IuYmx1ZXRvb3RoPy5nZXREZXZpY2VzKSA9PSBcImZ1bmN0aW9uXCJcclxuXHRcdFx0JiYgIWZvcmNlU2VsZWN0aW9uKSB7XHJcblx0XHRcdGNvbnN0IGF2YWlsYWJsZURldmljZXMgPSBhd2FpdCBuYXZpZ2F0b3IuYmx1ZXRvb3RoLmdldERldmljZXMoKTtcclxuXHRcdFx0YXZhaWxhYmxlRGV2aWNlcy5mb3JFYWNoKGZ1bmN0aW9uIChkZXYpIHtcclxuXHRcdFx0XHRsb2cuZGVidWcoXCJGb3VuZCBhdXRob3JpemVkIGRldmljZSA6XCIgKyBkZXYubmFtZSk7XHJcblx0XHRcdFx0aWYgKGRldi5uYW1lLnN0YXJ0c1dpdGgoXCJNU0NcIikpXHJcblx0XHRcdFx0XHRkZXZpY2UgPSBkZXY7XHJcblx0XHRcdH0pO1xyXG5cdFx0XHRsb2cuZGVidWcoXCJuYXZpZ2F0b3IuYmx1ZXRvb3RoLmdldERldmljZXMoKT1cIiArIGRldmljZSk7XHJcblx0XHR9XHJcblx0XHQvLyBJZiBub3QsIHJlcXVlc3QgZnJvbSB1c2VyXHJcblx0XHRpZiAoZGV2aWNlID09IG51bGwpIHtcclxuXHRcdFx0ZGV2aWNlID0gYXdhaXQgbmF2aWdhdG9yLmJsdWV0b290aFxyXG5cdFx0XHRcdC5yZXF1ZXN0RGV2aWNlKHtcclxuXHRcdFx0XHRcdGFjY2VwdEFsbERldmljZXM6IGZhbHNlLFxyXG5cdFx0XHRcdFx0ZmlsdGVyczogW3sgbmFtZVByZWZpeDogXCJNU0NcIiB9XSxcclxuXHRcdFx0XHRcdG9wdGlvbmFsU2VydmljZXM6IFtCbHVlVG9vdGhNU0MuU2VydmljZVV1aWRdXHJcblx0XHRcdFx0fSk7XHJcblx0XHR9XHJcblx0XHRidFN0YXRlLmJ0RGV2aWNlID0gZGV2aWNlO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkRFVklDRV9QQUlSRUQ7XHJcblx0XHRsb2cuaW5mbyhcIkJsdWV0b290aCBkZXZpY2UgXCIgKyBkZXZpY2UubmFtZSArIFwiIGNvbm5lY3RlZC5cIik7XHJcblx0XHRhd2FpdCB1dGlscy5zbGVlcCg1MDApO1xyXG5cdH1cclxuXHRjYXRjaCAoZXJyKSB7XHJcblx0XHRsb2cud2FybihcIioqIGVycm9yIHdoaWxlIGNvbm5lY3Rpbmc6IFwiICsgZXJyLm1lc3NhZ2UpO1xyXG5cdFx0YnRTdGF0ZS5idFNlcnZpY2UgPSBudWxsO1xyXG5cdFx0aWYgKGJ0U3RhdGUuY2hhclJlYWQgIT0gbnVsbCkge1xyXG5cdFx0XHR0cnkge1xyXG5cdFx0XHRcdGJ0U3RhdGUuY2hhclJlYWQuc3RvcE5vdGlmaWNhdGlvbnMoKTtcclxuXHRcdFx0fSBjYXRjaCAoZXJyb3IpIHsgLyogdGhlIGludGVyZmFjZSBpcyBiZWluZyBjbG9zZWQgYW55d2F5ICovIH1cclxuXHRcdH1cclxuXHRcdGJ0U3RhdGUuY2hhclJlYWQgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5jaGFyV3JpdGUgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkVSUk9SO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImV4Y2VwdGlvbnNcIl0rKztcclxuXHR9XHJcbn1cclxuXHJcbmFzeW5jIGZ1bmN0aW9uIGZha2VQYWlyRGV2aWNlKCkge1xyXG5cdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5DT05ORUNUSU5HO1xyXG5cdHZhciBmb3JjZVNlbGVjdGlvbiA9IGJ0U3RhdGUub3B0aW9uc1tcImZvcmNlRGV2aWNlU2VsZWN0aW9uXCJdO1xyXG5cdGxvZy5kZWJ1ZyhcImZha2VQYWlyRGV2aWNlKFwiICsgZm9yY2VTZWxlY3Rpb24gKyBcIilcIik7XHJcblx0dHJ5IHtcclxuXHRcdHZhciBkZXZpY2UgPSB7IG5hbWU6IFwiRmFrZUJURGV2aWNlXCIsIGdhdHQ6IHsgY29ubmVjdGVkOiB0cnVlIH0gfTtcclxuXHRcdGJ0U3RhdGUuYnREZXZpY2UgPSBkZXZpY2U7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuREVWSUNFX1BBSVJFRDtcclxuXHRcdGxvZy5pbmZvKFwiQmx1ZXRvb3RoIGRldmljZSBcIiArIGRldmljZS5uYW1lICsgXCIgY29ubmVjdGVkLlwiKTtcclxuXHRcdGF3YWl0IHV0aWxzLnNsZWVwKDUwKTtcclxuXHR9XHJcblx0Y2F0Y2ggKGVycikge1xyXG5cdFx0bG9nLndhcm4oXCIqKiBlcnJvciB3aGlsZSBjb25uZWN0aW5nOiBcIiArIGVyci5tZXNzYWdlKTtcclxuXHRcdGJ0U3RhdGUuYnRTZXJ2aWNlID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuY2hhclJlYWQgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5jaGFyV3JpdGUgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkVSUk9SO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImV4Y2VwdGlvbnNcIl0rKztcclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBPbmNlIHRoZSBkZXZpY2UgaXMgYXZhaWxhYmxlLCBpbml0aWFsaXplIHRoZSBzZXJ2aWNlIGFuZCB0aGUgMiBjaGFyYWN0ZXJpc3RpY3MgbmVlZGVkLlxyXG4gKiAqL1xyXG5hc3luYyBmdW5jdGlvbiBidFN1YnNjcmliZSgpIHtcclxuXHR0cnkge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLlNVQlNDUklCSU5HO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcInN1YmNyaWJlc1wiXSsrO1xyXG5cdFx0bGV0IGRldmljZSA9IGJ0U3RhdGUuYnREZXZpY2U7XHJcblx0XHRsZXQgc2VydmVyID0gbnVsbDtcclxuXHJcblx0XHRpZiAoIWRldmljZT8uZ2F0dD8uY29ubmVjdGVkKSB7XHJcblx0XHRcdGxvZy5kZWJ1ZyhgQ29ubmVjdGluZyB0byBHQVRUIFNlcnZlciBvbiAke2RldmljZS5uYW1lfS4uLmApO1xyXG5cdFx0XHRkZXZpY2UuYWRkRXZlbnRMaXN0ZW5lcihcImdhdHRzZXJ2ZXJkaXNjb25uZWN0ZWRcIiwgb25EaXNjb25uZWN0ZWQpO1xyXG5cdFx0XHR0cnkge1xyXG5cdFx0XHRcdGlmIChidFN0YXRlLmJ0U2VydmljZT8uY29ubmVjdGVkKSB7XHJcblx0XHRcdFx0XHRidFN0YXRlLmJ0U2VydmljZS5kaXNjb25uZWN0KCk7XHJcblx0XHRcdFx0XHRidFN0YXRlLmJ0U2VydmljZSA9IG51bGw7XHJcblx0XHRcdFx0XHRhd2FpdCB1dGlscy5zbGVlcCgxMDApO1xyXG5cdFx0XHRcdH1cclxuXHRcdFx0fSBjYXRjaCAoZXJyKSB7IC8qIHRoZSBzZXJ2aWNlIGlzIHJlcGxhY2VkIGJlbG93ICovIH1cclxuXHJcblx0XHRcdHNlcnZlciA9IGF3YWl0IGRldmljZS5nYXR0LmNvbm5lY3QoKTtcclxuXHRcdFx0bG9nLmRlYnVnKFwiPiBGb3VuZCBHQVRUIHNlcnZlclwiKTtcclxuXHRcdH1cclxuXHRcdGVsc2Uge1xyXG5cdFx0XHRsb2cuZGVidWcoXCJHQVRUIGFscmVhZHkgY29ubmVjdGVkXCIpO1xyXG5cdFx0XHRzZXJ2ZXIgPSBkZXZpY2UuZ2F0dDtcclxuXHRcdH1cclxuXHJcblx0XHRidFN0YXRlLmJ0U2VydmljZSA9IGF3YWl0IHNlcnZlci5nZXRQcmltYXJ5U2VydmljZShCbHVlVG9vdGhNU0MuU2VydmljZVV1aWQpO1xyXG5cdFx0aWYgKGJ0U3RhdGUuYnRTZXJ2aWNlID09IG51bGwpXHJcblx0XHRcdHRocm93IG5ldyBFcnJvcihcIkdBVFQgU2VydmljZSByZXF1ZXN0IGZhaWxlZFwiKTtcclxuXHRcdGxvZy5kZWJ1ZyhcIj4gRm91bmQgU2VyaWFsIHNlcnZpY2VcIik7XHJcblx0XHRidFN0YXRlLmNoYXJXcml0ZSA9IGF3YWl0IGJ0U3RhdGUuYnRTZXJ2aWNlLmdldENoYXJhY3RlcmlzdGljKEJsdWVUb290aE1TQy5Nb2RidXNSZXF1ZXN0VXVpZCk7XHJcblx0XHRsb2cuZGVidWcoXCI+IEZvdW5kIHdyaXRlIGNoYXJhY3RlcmlzdGljXCIpO1xyXG5cdFx0YnRTdGF0ZS5jaGFyUmVhZCA9IGF3YWl0IGJ0U3RhdGUuYnRTZXJ2aWNlLmdldENoYXJhY3RlcmlzdGljKEJsdWVUb290aE1TQy5Nb2RidXNBbnN3ZXJVdWlkKTtcclxuXHRcdGxvZy5kZWJ1ZyhcIj4gRm91bmQgcmVhZCBjaGFyYWN0ZXJpc3RpY1wiKTtcclxuXHRcdGJ0U3RhdGUucmVzcG9uc2UgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5jaGFyUmVhZC5hZGRFdmVudExpc3RlbmVyKFwiY2hhcmFjdGVyaXN0aWN2YWx1ZWNoYW5nZWRcIiwgaGFuZGxlTm90aWZpY2F0aW9ucyk7XHJcblx0XHQvLyBBIHJlamVjdGlvbiBtZWFucyB0aGF0IG5vIGFuc3dlciBjYW4gYmUgcmVjZWl2ZWQgOiByZXRyeSB0aGUgc3Vic2NyaXB0aW9uLlxyXG5cdFx0Ly8gU29tZSBicm93c2VycyBuZXZlciBzZXR0bGUgdGhpcyBwcm9taXNlIDogY2Fycnkgb24gYWZ0ZXIgYSBkZWxheSwgYXMgYmVmb3JlLlxyXG5cdFx0YXdhaXQgUHJvbWlzZS5yYWNlKFtidFN0YXRlLmNoYXJSZWFkLnN0YXJ0Tm90aWZpY2F0aW9ucygpLCB1dGlscy5zbGVlcChOT1RJRklDQVRJT05TX1RJTUVPVVRfTVMpXSk7XHJcblx0XHRsb2cuaW5mbyhcIj4gQmx1ZXRvb3RoIGludGVyZmFjZXMgcmVhZHkuXCIpO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImxhc3RfY29ubmVjdFwiXSA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKTtcclxuXHRcdGF3YWl0IHV0aWxzLnNsZWVwKDUwKTtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5NRVRFUl9JTklUO1xyXG5cdH1cclxuXHRjYXRjaCAoZXJyKSB7XHJcblx0XHRsb2cud2FybihcIioqIGVycm9yIHdoaWxlIHN1YnNjcmliaW5nOiBcIiArIGVyci5tZXNzYWdlKTtcclxuXHRcdGlmIChidFN0YXRlLmNoYXJSZWFkICE9IG51bGwpIHtcclxuXHRcdFx0dHJ5IHtcclxuXHRcdFx0XHRpZiAoYnRTdGF0ZS5idERldmljZT8uZ2F0dD8uY29ubmVjdGVkKSB7XHJcblx0XHRcdFx0XHRidFN0YXRlLmNoYXJSZWFkLnN0b3BOb3RpZmljYXRpb25zKCk7XHJcblx0XHRcdFx0fVxyXG5cdFx0XHRcdGJ0U3RhdGUuYnREZXZpY2U/LmdhdHQuZGlzY29ubmVjdCgpO1xyXG5cdFx0XHR9IGNhdGNoIChlcnJvcikgeyAvKiB0aGUgaW50ZXJmYWNlIGlzIGJlaW5nIGNsb3NlZCBhbnl3YXkgKi8gfVxyXG5cdFx0fVxyXG5cdFx0YnRTdGF0ZS5jaGFyUmVhZCA9IG51bGw7XHJcblx0XHRidFN0YXRlLmNoYXJXcml0ZSA9IG51bGw7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuREVWSUNFX1BBSVJFRDtcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJleGNlcHRpb25zXCJdKys7XHJcblx0fVxyXG59XHJcblxyXG5hc3luYyBmdW5jdGlvbiBmYWtlU3Vic2NyaWJlKCkge1xyXG5cdHRyeSB7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuU1VCU0NSSUJJTkc7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wic3ViY3JpYmVzXCJdKys7XHJcblx0XHRsZXQgZGV2aWNlID0gYnRTdGF0ZS5idERldmljZTtcclxuXHJcblx0XHRpZiAoIWRldmljZT8uZ2F0dD8uY29ubmVjdGVkKSB7XHJcblx0XHRcdGxvZy5kZWJ1ZyhgQ29ubmVjdGluZyB0byBHQVRUIFNlcnZlciBvbiAke2RldmljZS5uYW1lfS4uLmApO1xyXG5cdFx0XHRkZXZpY2VbXCJnYXR0XCJdW1wiY29ubmVjdGVkXCJdID0gdHJ1ZTtcclxuXHRcdFx0bG9nLmRlYnVnKFwiPiBGb3VuZCBHQVRUIHNlcnZlclwiKTtcclxuXHRcdH1cclxuXHRcdGVsc2Uge1xyXG5cdFx0XHRsb2cuZGVidWcoXCJHQVRUIGFscmVhZHkgY29ubmVjdGVkXCIpO1xyXG5cdFx0fVxyXG5cclxuXHRcdGJ0U3RhdGUuYnRTZXJ2aWNlID0ge307XHJcblx0XHRsb2cuZGVidWcoXCI+IEZvdW5kIFNlcmlhbCBzZXJ2aWNlXCIpO1xyXG5cdFx0YnRTdGF0ZS5jaGFyV3JpdGUgPSB7fTtcclxuXHRcdGxvZy5kZWJ1ZyhcIj4gRm91bmQgd3JpdGUgY2hhcmFjdGVyaXN0aWNcIik7XHJcblx0XHRidFN0YXRlLmNoYXJSZWFkID0ge307XHJcblx0XHRsb2cuZGVidWcoXCI+IEZvdW5kIHJlYWQgY2hhcmFjdGVyaXN0aWNcIik7XHJcblx0XHRidFN0YXRlLnJlc3BvbnNlID0gbnVsbDtcclxuXHRcdGxvZy5pbmZvKFwiPiBCbHVldG9vdGggaW50ZXJmYWNlcyByZWFkeS5cIik7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wibGFzdF9jb25uZWN0XCJdID0gbmV3IERhdGUoKS50b0lTT1N0cmluZygpO1xyXG5cdFx0YXdhaXQgdXRpbHMuc2xlZXAoMTApO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLk1FVEVSX0lOSVQ7XHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy53YXJuKFwiKiogZXJyb3Igd2hpbGUgc3Vic2NyaWJpbmc6IFwiICsgZXJyLm1lc3NhZ2UpO1xyXG5cdFx0YnRTdGF0ZS5jaGFyUmVhZCA9IG51bGw7XHJcblx0XHRidFN0YXRlLmNoYXJXcml0ZSA9IG51bGw7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuREVWSUNFX1BBSVJFRDtcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJleGNlcHRpb25zXCJdKys7XHJcblx0fVxyXG59XHJcblxyXG5cclxuLyoqXHJcbiAqIFdoZW4gaWRsZSwgdGhpcyBmdW5jdGlvbiBpcyBjYWxsZWRcclxuICogQHJldHVybnMge2Jvb2xlYW59IHRydWUgaWYgdGhlIHN0YXRlIG9mIHRoZSBtZXRlciB3YXMgcmVhZFxyXG4gKiAqL1xyXG5hc3luYyBmdW5jdGlvbiByZWZyZXNoKCkge1xyXG5cdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5CVVNZO1xyXG5cdHRyeSB7XHJcblx0XHQvLyBDaGVjayB0aGUgbW9kZSBmaXJzdFxyXG5cdFx0dmFyIG1vZGUgPSBhd2FpdCBzZW5lY2FNU0MuZ2V0Q3VycmVudE1vZGUoKTtcclxuXHJcblx0XHRpZiAobW9kZSAhPSBDb21tYW5kVHlwZS5OT05FX1VOS05PV04pIHtcclxuXHRcdFx0YnRTdGF0ZS5tZXRlci5tb2RlID0gbW9kZTtcclxuXHJcblx0XHRcdGlmIChidFN0YXRlLm1ldGVyLmlzR2VuZXJhdGlvbigpKSB7XHJcblx0XHRcdFx0dmFyIHNldHBvaW50cyA9IGF3YWl0IHNlbmVjYU1TQy5nZXRTZXRwb2ludHMoYnRTdGF0ZS5tZXRlci5tb2RlKTtcclxuXHRcdFx0XHRidFN0YXRlLmxhc3RTZXRwb2ludCA9IHNldHBvaW50cztcclxuXHRcdFx0fVxyXG5cclxuXHRcdFx0aWYgKGJ0U3RhdGUubWV0ZXIuaXNNZWFzdXJlbWVudCgpKSB7XHJcblx0XHRcdFx0dmFyIG1lYXMgPSBhd2FpdCBzZW5lY2FNU0MuZ2V0TWVhc3VyZXMoYnRTdGF0ZS5tZXRlci5tb2RlKTtcclxuXHRcdFx0XHRidFN0YXRlLmxhc3RNZWFzdXJlID0gbWVhcztcclxuXHRcdFx0fVxyXG5cdFx0fVxyXG5cclxuXHRcdC8vIFJlZnJlc2ggYmF0dGVyeSBzdGF0dXMgcmVndWxhcmx5IChldmVyeSAxMCByZWZyZXNoIGN5Y2xlcyB0byBhdm9pZCBleGNlc3NpdmUgY29tbXVuaWNhdGlvbilcclxuXHRcdGlmICghYnRTdGF0ZS5iYXR0ZXJ5UmVmcmVzaENvdW50ZXIpIHtcclxuXHRcdFx0YnRTdGF0ZS5iYXR0ZXJ5UmVmcmVzaENvdW50ZXIgPSAwO1xyXG5cdFx0fVxyXG5cdFx0YnRTdGF0ZS5iYXR0ZXJ5UmVmcmVzaENvdW50ZXIrKztcclxuXHJcblx0XHRpZiAoYnRTdGF0ZS5iYXR0ZXJ5UmVmcmVzaENvdW50ZXIgPj0gMTApIHtcclxuXHRcdFx0YnRTdGF0ZS5tZXRlci5iYXR0ZXJ5ID0gYXdhaXQgc2VuZWNhTVNDLmdldEJhdHRlcnlWb2x0YWdlKCk7XHJcblx0XHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdEJhdHRlcnkgcmVmcmVzaGVkOiBcIiArIGJ0U3RhdGUubWV0ZXIuYmF0dGVyeSArIFwiVlwiKTtcclxuXHRcdFx0YnRTdGF0ZS5iYXR0ZXJ5UmVmcmVzaENvdW50ZXIgPSAwO1xyXG5cdFx0fVxyXG5cclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdEZpbmlzaGVkIHJlZnJlc2hpbmcgY3VycmVudCBzdGF0ZVwiKTtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5JRExFO1xyXG5cdFx0cmV0dXJuIHRydWU7XHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy53YXJuKFwiRXJyb3Igd2hpbGUgcmVmcmVzaGluZyBtZWFzdXJlXCIgKyBlcnIpO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkRFVklDRV9QQUlSRUQ7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wiZXhjZXB0aW9uc1wiXSsrO1xyXG5cdFx0aWYgKGVyciBpbnN0YW5jZW9mIG1vZGJ1cy5Nb2RidXNFcnJvcilcclxuXHRcdFx0YnRTdGF0ZS5zdGF0c1tcIm1vZGJ1c19lcnJvcnNcIl0rKztcclxuXHRcdHJldHVybiBmYWxzZTtcclxuXHR9XHJcbn1cclxuXHJcbmZ1bmN0aW9uIFNldFNpbXVsYXRpb24odmFsdWUpIHtcclxuXHRzaW11bGF0aW9uID0gdmFsdWU7XHJcbn1cclxuXHJcbm1vZHVsZS5leHBvcnRzID0geyBzdGF0ZU1hY2hpbmUsIFNlbmRBbmRSZXNwb25zZSwgU2V0U2ltdWxhdGlvbiwgaGFuZGxlTm90aWZpY2F0aW9ucywgZmFrZVJlc3BvbnNlLCBSRVNQT05TRV9USU1FT1VUX01TIH07IiwgIi8qXHJcbiAqIFRoaXMgZmlsZSBjb250YWlucyB0aGUgcHVibGljIEFQSSBvZiB0aGUgbWV0ZXIsIGkuZS4gdGhlIGZ1bmN0aW9ucyBkZXNpZ25lZFxyXG4gKiB0byBiZSBjYWxsZWQgZnJvbSB0aGlyZCBwYXJ0eSBjb2RlLlxyXG4gKiAxLSBQYWlyKCkgOiBib29sXHJcbiAqIDItIEV4ZWN1dGUoQ29tbWFuZCkgOiBib29sICsgSlNPTiB2ZXJzaW9uXHJcbiAqIDMtIFN0b3AoKSA6IGJvb2xcclxuICogNC0gR2V0U3RhdGUoKSA6IGFycmF5ICsgSlNPTiB2ZXJzaW9uXHJcbiAqIDUtIFNpbXBsZUV4ZWN1dGUoQ29tbWFuZCkgOiByZXR1cm5zIHRoZSB1cGRhdGVkIG1lYXN1cmVtZW50IG9yIG51bGxcclxuICovXHJcblxyXG52YXIgQ29tbWFuZFJlc3VsdCA9IHJlcXVpcmUoXCIuL2NsYXNzZXMvQ29tbWFuZFJlc3VsdFwiKTtcclxudmFyIEFQSVN0YXRlID0gcmVxdWlyZShcIi4vY2xhc3Nlcy9BUElTdGF0ZVwiKTtcclxudmFyIGNvbnN0YW50cyA9IHJlcXVpcmUoXCIuL2NvbnN0YW50c1wiKTtcclxudmFyIGJsdWV0b290aCA9IHJlcXVpcmUoXCIuL2JsdWV0b290aFwiKTtcclxudmFyIHV0aWxzID0gcmVxdWlyZShcIi4vdXRpbHNcIik7XHJcbnZhciBsb2cgPSByZXF1aXJlKFwibG9nbGV2ZWxcIik7XHJcbnZhciBtZXRlckFwaSA9IHJlcXVpcmUoXCIuL21ldGVyQXBpXCIpO1xyXG5cclxudmFyIGJ0U3RhdGUgPSBBUElTdGF0ZS5idFN0YXRlO1xyXG52YXIgU3RhdGUgPSBjb25zdGFudHMuU3RhdGU7XHJcblxyXG4vKipcclxuICogUmV0dXJucyBhIGNvcHkgb2YgdGhlIGN1cnJlbnQgc3RhdGVcclxuICogQHJldHVybnMge2FycmF5fSBzdGF0dXMgb2YgbWV0ZXJcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIEdldFN0YXRlKCkge1xyXG5cdGxldCByZWFkeSA9IGZhbHNlO1xyXG5cdGxldCBpbml0aWFsaXppbmcgPSBmYWxzZTtcclxuXHRzd2l0Y2ggKGJ0U3RhdGUuc3RhdGUpIHtcclxuXHQvLyBTdGF0ZXMgcmVxdWlyaW5nIHVzZXIgaW5wdXRcclxuXHRjYXNlIFN0YXRlLkVSUk9SOlxyXG5cdGNhc2UgU3RhdGUuU1RPUFBFRDpcclxuXHRjYXNlIFN0YXRlLk5PVF9DT05ORUNURUQ6XHJcblx0XHRyZWFkeSA9IGZhbHNlO1xyXG5cdFx0aW5pdGlhbGl6aW5nID0gZmFsc2U7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLkJVU1k6XHJcblx0Y2FzZSBTdGF0ZS5JRExFOlxyXG5cdFx0cmVhZHkgPSB0cnVlO1xyXG5cdFx0aW5pdGlhbGl6aW5nID0gZmFsc2U7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLkNPTk5FQ1RJTkc6XHJcblx0Y2FzZSBTdGF0ZS5ERVZJQ0VfUEFJUkVEOlxyXG5cdGNhc2UgU3RhdGUuTUVURVJfSU5JVDpcclxuXHRjYXNlIFN0YXRlLk1FVEVSX0lOSVRJQUxJWklORzpcclxuXHRjYXNlIFN0YXRlLlNVQlNDUklCSU5HOlxyXG5cdFx0aW5pdGlhbGl6aW5nID0gdHJ1ZTtcclxuXHRcdHJlYWR5ID0gZmFsc2U7XHJcblx0XHRicmVhaztcclxuXHRkZWZhdWx0OlxyXG5cdFx0cmVhZHkgPSBmYWxzZTtcclxuXHRcdGluaXRpYWxpemluZyA9IGZhbHNlO1xyXG5cdH1cclxuXHRyZXR1cm4ge1xyXG5cdFx0XCJsYXN0U2V0cG9pbnRcIjogYnRTdGF0ZS5sYXN0U2V0cG9pbnQsXHJcblx0XHRcImxhc3RNZWFzdXJlXCI6IGJ0U3RhdGUubGFzdE1lYXN1cmUsXHJcblx0XHRcImRldmljZU5hbWVcIjogYnRTdGF0ZS5idERldmljZSA/IGJ0U3RhdGUuYnREZXZpY2UubmFtZSA6IFwiXCIsXHJcblx0XHRcImRldmljZVNlcmlhbFwiOiBidFN0YXRlLm1ldGVyPy5zZXJpYWwsXHJcblx0XHRcInN0YXRzXCI6IGJ0U3RhdGUuc3RhdHMsXHJcblx0XHRcImRldmljZU1vZGVcIjogYnRTdGF0ZS5tZXRlcj8ubW9kZSxcclxuXHRcdFwic3RhdHVzXCI6IGJ0U3RhdGUuc3RhdGUsXHJcblx0XHRcImJhdHRlcnlMZXZlbFwiOiBidFN0YXRlLm1ldGVyPy5iYXR0ZXJ5LFxyXG5cdFx0XCJyZWFkeVwiOiByZWFkeSxcclxuXHRcdFwiaW5pdGlhbGl6aW5nXCI6IGluaXRpYWxpemluZ1xyXG5cdH07XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQcm92aWRlZCBmb3IgY29tcGF0aWJpbGl0eSB3aXRoIEJsYXpvclxyXG4gKiBAcmV0dXJucyB7c3RyaW5nfSBKU09OIHN0YXRlIG9iamVjdFxyXG4gKi9cclxuYXN5bmMgZnVuY3Rpb24gR2V0U3RhdGVKU09OKCkge1xyXG5cdHJldHVybiBKU09OLnN0cmluZ2lmeShhd2FpdCBHZXRTdGF0ZSgpKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIEV4ZWN1dGUgY29tbWFuZCB3aXRoIHNldHBvaW50cywgSlNPTiB2ZXJzaW9uXHJcbiAqIEBwYXJhbSB7c3RyaW5nfSBqc29uQ29tbWFuZCB0aGUgY29tbWFuZCB0byBleGVjdXRlXHJcbiAqIEByZXR1cm5zIHtzdHJpbmd9IEpTT04gY29tbWFuZCBvYmplY3RcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIEV4ZWN1dGVKU09OKGpzb25Db21tYW5kKSB7XHJcblx0bGV0IGNvbW1hbmQgPSBKU09OLnBhcnNlKGpzb25Db21tYW5kKTtcclxuXHQvLyBkZXNlcmlhbGl6ZWQgb2JqZWN0IGhhcyBsb3N0IGl0cyBtZXRob2RzLCBsZXQncyByZWNyZWF0ZSBhIGNvbXBsZXRlIG9uZS5cclxuXHRsZXQgY29tbWFuZDIgPSBtZXRlckFwaS5Db21tYW5kLkNyZWF0ZVR3b1NQKGNvbW1hbmQudHlwZSwgY29tbWFuZC5zZXRwb2ludCwgY29tbWFuZC5zZXRwb2ludDIpO1xyXG5cdHJldHVybiBKU09OLnN0cmluZ2lmeShhd2FpdCBFeGVjdXRlKGNvbW1hbmQyKSk7XHJcbn1cclxuXHJcbmFzeW5jIGZ1bmN0aW9uIFNpbXBsZUV4ZWN1dGVKU09OKGpzb25Db21tYW5kKSB7XHJcblx0bGV0IGNvbW1hbmQgPSBKU09OLnBhcnNlKGpzb25Db21tYW5kKTtcclxuXHQvLyBkZXNlcmlhbGl6ZWQgb2JqZWN0IGhhcyBsb3N0IGl0cyBtZXRob2RzLCBsZXQncyByZWNyZWF0ZSBhIGNvbXBsZXRlIG9uZS5cclxuXHRsZXQgY29tbWFuZDIgPSBtZXRlckFwaS5Db21tYW5kLkNyZWF0ZVR3b1NQKGNvbW1hbmQudHlwZSwgY29tbWFuZC5zZXRwb2ludCwgY29tbWFuZC5zZXRwb2ludDIpO1xyXG5cdHJldHVybiBKU09OLnN0cmluZ2lmeShhd2FpdCBTaW1wbGVFeGVjdXRlKGNvbW1hbmQyKSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBFeGVjdXRlIGEgY29tbWFuZCBhbmQgcmV0dXJucyB0aGUgbWVhc3VyZW1lbnQgb3Igc2V0cG9pbnQgd2l0aCBlcnJvciBmbGFnIGFuZCBtZXNzYWdlXHJcbiAqIEBwYXJhbSB7Q29tbWFuZH0gY29tbWFuZFxyXG4gKi9cclxuYXN5bmMgZnVuY3Rpb24gU2ltcGxlRXhlY3V0ZShjb21tYW5kKSB7XHJcblx0Y29uc3QgU0lNUExFX0VYRUNVVEVfVElNRU9VVF9TID0gNTtcclxuXHR2YXIgY3IgPSBuZXcgQ29tbWFuZFJlc3VsdCgpO1xyXG5cclxuXHRsb2cuaW5mbyhcIlNpbXBsZUV4ZWN1dGUgY2FsbGVkLi4uXCIpO1xyXG5cclxuXHRpZiAoY29tbWFuZCA9PSBudWxsKSB7XHJcblx0XHRjci5zdWNjZXNzID0gZmFsc2U7XHJcblx0XHRjci5tZXNzYWdlID0gXCJJbnZhbGlkIGNvbW1hbmRcIjtcclxuXHRcdHJldHVybiBjcjtcclxuXHR9XHJcblxyXG5cdGNvbW1hbmQucGVuZGluZyA9IHRydWU7IC8vIEluIGNhc2UgY2FsbGVyIGRvZXMgbm90IHNldCBwZW5kaW5nIGZsYWdcclxuXHJcblx0Ly8gRmFpbCBpbW1lZGlhdGVseSBpZiBub3QgcGFpcmVkLlxyXG5cdGlmICghYnRTdGF0ZS5zdGFydGVkKSB7XHJcblx0XHRjci5zdWNjZXNzID0gZmFsc2U7XHJcblx0XHRjci5tZXNzYWdlID0gXCJEZXZpY2UgaXMgbm90IHBhaXJlZFwiO1xyXG5cdFx0bG9nLndhcm4oY3IubWVzc2FnZSk7XHJcblx0XHRyZXR1cm4gY3I7XHJcblx0fVxyXG5cclxuXHQvLyBBbm90aGVyIGNvbW1hbmQgbWF5IGJlIHBlbmRpbmcuXHJcblx0aWYgKGJ0U3RhdGUuY29tbWFuZCAhPSBudWxsICYmIGJ0U3RhdGUuY29tbWFuZC5wZW5kaW5nKSB7XHJcblx0XHRjci5zdWNjZXNzID0gZmFsc2U7XHJcblx0XHRjci5tZXNzYWdlID0gXCJBbm90aGVyIGNvbW1hbmQgaXMgcGVuZGluZ1wiO1xyXG5cdFx0bG9nLndhcm4oY3IubWVzc2FnZSk7XHJcblx0XHRyZXR1cm4gY3I7XHJcblx0fVxyXG5cclxuXHQvLyBXYWl0IGZvciBjb21wbGV0aW9uIG9mIHRoZSBjb21tYW5kLCBvciBoYWx0IG9mIHRoZSBzdGF0ZSBtYWNoaW5lXHJcblx0YnRTdGF0ZS5jb21tYW5kID0gY29tbWFuZDtcclxuXHRpZiAoY29tbWFuZCAhPSBudWxsKSB7XHJcblx0XHRhd2FpdCB1dGlscy53YWl0Rm9yVGltZW91dCgoKSA9PiAhY29tbWFuZC5wZW5kaW5nIHx8IGJ0U3RhdGUuc3RhdGUgPT0gU3RhdGUuU1RPUFBFRCwgU0lNUExFX0VYRUNVVEVfVElNRU9VVF9TKTtcclxuXHR9XHJcblxyXG5cdC8vIENoZWNrIGlmIGVycm9yIG9yIHRpbWVvdXRzXHJcblx0aWYgKGNvbW1hbmQuZXJyb3IgfHwgY29tbWFuZC5wZW5kaW5nKSB7XHJcblx0XHRjci5zdWNjZXNzID0gZmFsc2U7XHJcblx0XHRjci5tZXNzYWdlID0gXCJFcnJvciB3aGlsZSBleGVjdXRpbmcgdGhlIGNvbW1hbmQuXCI7XHJcblx0XHRsb2cud2Fybihjci5tZXNzYWdlKTtcclxuXHJcblx0XHQvLyBSZXNldCB0aGUgYWN0aXZlIGNvbW1hbmQsIHVubGVzcyBhbm90aGVyIG9uZSB0b29rIGl0cyBwbGFjZVxyXG5cdFx0aWYgKGJ0U3RhdGUuY29tbWFuZCA9PT0gY29tbWFuZCkge1xyXG5cdFx0XHRidFN0YXRlLmNvbW1hbmQgPSBudWxsO1xyXG5cdFx0fVxyXG5cdFx0cmV0dXJuIGNyO1xyXG5cdH1cclxuXHJcblx0Ly8gU3RhdGUgaXMgdXBkYXRlZCBieSBleGVjdXRlIGNvbW1hbmQsIHNvIHdlIGNhbiB1c2UgYnRTdGF0ZSByaWdodCBhd2F5XHJcblx0aWYgKHV0aWxzLmlzR2VuZXJhdGlvbihjb21tYW5kLnR5cGUpKSB7XHJcblx0XHRjci52YWx1ZSA9IGJ0U3RhdGUubGFzdFNldHBvaW50W1wiVmFsdWVcIl07XHJcblx0XHRjci51bml0ID0gYnRTdGF0ZS5sYXN0U2V0cG9pbnRbXCJVbml0XCJdO1xyXG5cdH1cclxuXHRlbHNlIGlmICh1dGlscy5pc01lYXN1cmVtZW50KGNvbW1hbmQudHlwZSkpIHtcclxuXHRcdGNyLnZhbHVlID0gYnRTdGF0ZS5sYXN0TWVhc3VyZVtcIlZhbHVlXCJdO1xyXG5cdFx0Y3IudW5pdCA9IGJ0U3RhdGUubGFzdE1lYXN1cmVbXCJVbml0XCJdO1xyXG5cdFx0Y3Iuc2Vjb25kYXJ5X3ZhbHVlID0gYnRTdGF0ZS5sYXN0TWVhc3VyZVtcIlNlY29uZGFyeVZhbHVlXCJdO1xyXG5cdFx0Y3Iuc2Vjb25kYXJ5X3VuaXQgPSBidFN0YXRlLmxhc3RNZWFzdXJlW1wiU2Vjb25kYXJ5VW5pdFwiXTtcclxuXHR9XHJcblx0ZWxzZSB7XHJcblx0XHRjci52YWx1ZSA9IDAuMDsgLy8gU2V0dGluZ3MgY29tbWFuZHM7XHJcblx0fVxyXG5cclxuXHRjci5zdWNjZXNzID0gdHJ1ZTtcclxuXHRjci5tZXNzYWdlID0gXCJDb21tYW5kIGV4ZWN1dGVkIHN1Y2Nlc3NmdWxseVwiO1xyXG5cdHJldHVybiBjcjtcclxufVxyXG5cclxuLyoqXHJcbiAqIEV4dGVybmFsIGludGVyZmFjZSB0byByZXF1aXJlIGEgY29tbWFuZCB0byBiZSBleGVjdXRlZC5cclxuICogVGhlIGJsdWV0b290aCBkZXZpY2UgcGFpcmluZyB3aW5kb3cgd2lsbCBvcGVuIGlmIGRldmljZSBpcyBub3QgY29ubmVjdGVkLlxyXG4gKiBUaGlzIG1heSBmYWlsIGlmIGNhbGxlZCBvdXRzaWRlIGEgdXNlciBnZXN0dXJlLlxyXG4gKiBAcGFyYW0ge0NvbW1hbmR9IGNvbW1hbmRcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIEV4ZWN1dGUoY29tbWFuZCkge1xyXG5cdGxvZy5pbmZvKFwiRXhlY3V0ZSBjYWxsZWQuLi5cIik7XHJcblxyXG5cdGlmIChjb21tYW5kID09IG51bGwpXHJcblx0XHRyZXR1cm4gbnVsbDtcclxuXHJcblx0Y29tbWFuZC5wZW5kaW5nID0gdHJ1ZTtcclxuXHJcblx0dmFyIGNwdCA9IDA7XHJcblx0d2hpbGUgKGJ0U3RhdGUuY29tbWFuZCAhPSBudWxsICYmIGJ0U3RhdGUuY29tbWFuZC5wZW5kaW5nICYmIGNwdCA8IDMwMCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiV2FpdGluZyBmb3IgY3VycmVudCBjb21tYW5kIHRvIGNvbXBsZXRlLi4uXCIpO1xyXG5cdFx0YXdhaXQgdXRpbHMuc2xlZXAoMTAwKTtcclxuXHRcdGNwdCsrO1xyXG5cdH1cclxuXHJcblx0bG9nLmluZm8oXCJTZXR0aW5nIG5ldyBjb21tYW5kIDpcIiArIGNvbW1hbmQpO1xyXG5cdGJ0U3RhdGUuY29tbWFuZCA9IGNvbW1hbmQ7XHJcblxyXG5cdC8vIFN0YXJ0IHRoZSByZWd1bGFyIHN0YXRlIG1hY2hpbmVcclxuXHRpZiAoIWJ0U3RhdGUuc3RhcnRlZCkge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLk5PVF9DT05ORUNURUQ7XHJcblx0XHR0cnkge1xyXG5cdFx0XHRhd2FpdCBibHVldG9vdGguc3RhdGVNYWNoaW5lKCk7XHJcblx0XHR9IGNhdGNoIChlcnIpIHtcclxuXHRcdFx0bG9nLmVycm9yKFwiRmFpbGVkIHRvIHN0YXJ0IHN0YXRlIG1hY2hpbmU6XCIsIGVycik7XHJcblx0XHRcdGNvbW1hbmQuZXJyb3IgPSB0cnVlO1xyXG5cdFx0XHRjb21tYW5kLnBlbmRpbmcgPSBmYWxzZTtcclxuXHRcdFx0cmV0dXJuIGNvbW1hbmQ7XHJcblx0XHR9XHJcblx0fVxyXG5cclxuXHQvLyBXYWl0IGZvciBjb21wbGV0aW9uIG9mIHRoZSBjb21tYW5kLCBvciBoYWx0IG9mIHRoZSBzdGF0ZSBtYWNoaW5lXHJcblx0aWYgKGNvbW1hbmQgIT0gbnVsbCkge1xyXG5cdFx0YXdhaXQgdXRpbHMud2FpdEZvcigoKSA9PiAhY29tbWFuZC5wZW5kaW5nIHx8IGJ0U3RhdGUuc3RhdGUgPT0gU3RhdGUuU1RPUFBFRCk7XHJcblx0fVxyXG5cclxuXHQvLyBSZXR1cm4gdGhlIGNvbW1hbmQgb2JqZWN0IHJlc3VsdFxyXG5cdHJldHVybiBjb21tYW5kO1xyXG59XHJcblxyXG4vKipcclxuICogTVVTVCBCRSBDQUxMRUQgRlJPTSBBIFVTRVIgR0VTVFVSRSBFVkVOVCBIQU5ETEVSXHJcbiAgKiBAcmV0dXJucyB7Ym9vbGVhbn0gdHJ1ZSBpZiBtZXRlciBpcyByZWFkeSB0byBleGVjdXRlIGNvbW1hbmRcclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gUGFpcihmb3JjZVNlbGVjdGlvbiA9IGZhbHNlKSB7XHJcblx0bG9nLmluZm8oXCJQYWlyKFwiICsgZm9yY2VTZWxlY3Rpb24gKyBcIikgY2FsbGVkLi4uXCIpO1xyXG5cclxuXHRidFN0YXRlLm9wdGlvbnNbXCJmb3JjZURldmljZVNlbGVjdGlvblwiXSA9IGZvcmNlU2VsZWN0aW9uO1xyXG5cclxuXHRpZiAoIWJ0U3RhdGUuc3RhcnRlZCkge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLk5PVF9DT05ORUNURUQ7XHJcblx0XHRibHVldG9vdGguc3RhdGVNYWNoaW5lKCkuY2F0Y2goKGVycikgPT4ge1xyXG5cdFx0XHRsb2cuZXJyb3IoXCJTdGF0ZSBtYWNoaW5lIGZhaWxlZCBkdXJpbmcgcGFpcmluZzpcIiwgZXJyKTtcclxuXHRcdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkVSUk9SO1xyXG5cdFx0fSk7IC8vIFN0YXJ0IGl0XHJcblx0fVxyXG5cdGVsc2UgaWYgKGJ0U3RhdGUuc3RhdGUgPT0gU3RhdGUuRVJST1IpIHtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5OT1RfQ09OTkVDVEVEOyAvLyBUcnkgdG8gcmVzdGFydFxyXG5cdH1cclxuXHRhd2FpdCB1dGlscy53YWl0Rm9yKCgpID0+IGJ0U3RhdGUuc3RhdGUgPT0gU3RhdGUuSURMRSB8fCBidFN0YXRlLnN0YXRlID09IFN0YXRlLlNUT1BQRUQpO1xyXG5cdGxvZy5pbmZvKFwiUGFpcmluZyBjb21wbGV0ZWQsIHN0YXRlIDpcIiwgYnRTdGF0ZS5zdGF0ZSk7XHJcblx0cmV0dXJuIChidFN0YXRlLnN0YXRlICE9IFN0YXRlLlNUT1BQRUQpO1xyXG59XHJcblxyXG4vKipcclxuICogU3RvcHMgdGhlIHN0YXRlIG1hY2hpbmUgYW5kIGRpc2Nvbm5lY3RzIGJsdWV0b290aC5cclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gU3RvcCgpIHtcclxuXHRsb2cuaW5mbyhcIlN0b3AgcmVxdWVzdCByZWNlaXZlZFwiKTtcclxuXHJcblx0YnRTdGF0ZS5zdG9wUmVxdWVzdCA9IHRydWU7XHJcblx0YXdhaXQgdXRpbHMuc2xlZXAoMTAwKTtcclxuXHJcblx0d2hpbGUgKGJ0U3RhdGUuc3RhcnRlZCB8fCAoYnRTdGF0ZS5zdGF0ZSAhPSBTdGF0ZS5TVE9QUEVEICYmIGJ0U3RhdGUuc3RhdGUgIT0gU3RhdGUuTk9UX0NPTk5FQ1RFRCkpIHtcclxuXHRcdGJ0U3RhdGUuc3RvcFJlcXVlc3QgPSB0cnVlO1xyXG5cdFx0YXdhaXQgdXRpbHMuc2xlZXAoMTAwKTtcclxuXHR9XHJcblx0YnRTdGF0ZS5jb21tYW5kID0gbnVsbDtcclxuXHRidFN0YXRlLnN0b3BSZXF1ZXN0ID0gZmFsc2U7XHJcblx0bG9nLndhcm4oXCJTdG9wcGVkIG9uIHJlcXVlc3QuXCIpO1xyXG5cdHJldHVybiB0cnVlO1xyXG59XHJcblxyXG5tb2R1bGUuZXhwb3J0cyA9IHsgU3RvcCwgUGFpciwgRXhlY3V0ZSwgRXhlY3V0ZUpTT04sIFNpbXBsZUV4ZWN1dGUsIFNpbXBsZUV4ZWN1dGVKU09OLCBHZXRTdGF0ZSwgR2V0U3RhdGVKU09OLCBsb2cgfTsiLCAiXHVGRUZGXCJ1c2Ugc3RyaWN0XCI7XHJcblxyXG5jb25zdCBsb2cgPSByZXF1aXJlKFwibG9nbGV2ZWxcIik7XHJcbmNvbnN0IGNvbnN0YW50cyA9IHJlcXVpcmUoXCIuL2NvbnN0YW50c1wiKTtcclxuY29uc3QgdXRpbHMgPSByZXF1aXJlKFwiLi91dGlsc1wiKTtcclxuY29uc3QgQ29tbWFuZCA9IHJlcXVpcmUoXCIuL2NsYXNzZXMvQ29tbWFuZFwiKTtcclxuY29uc3QgUHVibGljQVBJID0gcmVxdWlyZShcIi4vbWV0ZXJQdWJsaWNBUElcIik7XHJcbmNvbnN0IFRlc3REYXRhID0gcmVxdWlyZShcIi4vbW9kYnVzVGVzdERhdGFcIik7XHJcblxyXG5sb2cuc2V0TGV2ZWwobG9nLmxldmVscy5FUlJPUiwgdHJ1ZSk7XHJcblxyXG5leHBvcnRzLlN0b3AgPSBQdWJsaWNBUEkuU3RvcDtcclxuZXhwb3J0cy5QYWlyID0gUHVibGljQVBJLlBhaXI7XHJcbmV4cG9ydHMuRXhlY3V0ZSA9IFB1YmxpY0FQSS5FeGVjdXRlO1xyXG5leHBvcnRzLlNpbXBsZUV4ZWN1dGUgPSBQdWJsaWNBUEkuU2ltcGxlRXhlY3V0ZTtcclxuZXhwb3J0cy5HZXRTdGF0ZSA9IFB1YmxpY0FQSS5HZXRTdGF0ZTtcclxuZXhwb3J0cy5TdGF0ZSA9IGNvbnN0YW50cy5TdGF0ZTtcclxuZXhwb3J0cy5Db21tYW5kVHlwZSA9IGNvbnN0YW50cy5Db21tYW5kVHlwZTtcclxuZXhwb3J0cy5Db21tYW5kID0gQ29tbWFuZDtcclxuZXhwb3J0cy5QYXJzZSA9IHV0aWxzLlBhcnNlO1xyXG5leHBvcnRzLmxvZyA9IGxvZztcclxuZXhwb3J0cy5HZXRTdGF0ZUpTT04gPSBQdWJsaWNBUEkuR2V0U3RhdGVKU09OO1xyXG5leHBvcnRzLkV4ZWN1dGVKU09OID0gUHVibGljQVBJLkV4ZWN1dGVKU09OO1xyXG5leHBvcnRzLlNpbXBsZUV4ZWN1dGVKU09OID0gUHVibGljQVBJLlNpbXBsZUV4ZWN1dGVKU09OO1xyXG5leHBvcnRzLkdldEpzb25UcmFjZXMgPSBUZXN0RGF0YS5HZXRKc29uVHJhY2VzO1xyXG5cclxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQU1BLE9BQUMsU0FBVSxNQUFNLFlBQVk7QUFDekI7QUFDQSxZQUFJLE9BQU8sV0FBVyxjQUFjLE9BQU8sS0FBSztBQUM1QyxpQkFBTyxVQUFVO0FBQUEsUUFDckIsV0FBVyxPQUFPLFdBQVcsWUFBWSxPQUFPLFNBQVM7QUFDckQsaUJBQU8sVUFBVSxXQUFXO0FBQUEsUUFDaEMsT0FBTztBQUNILGVBQUssTUFBTSxXQUFXO0FBQUEsUUFDMUI7QUFBQSxNQUNKLEdBQUUsU0FBTSxXQUFZO0FBQ2hCO0FBR0EsWUFBSSxPQUFPLFdBQVc7QUFBQSxRQUFDO0FBQ3ZCLFlBQUksZ0JBQWdCO0FBQ3BCLFlBQUksT0FBUSxPQUFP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O0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQTtBQUFBLFVBRUMsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsVUFDQyxXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxVQUNDLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFVBQ0MsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFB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
