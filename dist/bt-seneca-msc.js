var MSC = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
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

  // meterApi.js
  var meterApi_exports = {};
  __export(meterApi_exports, {
    Command: () => Command_default,
    CommandType: () => CommandType,
    Execute: () => Execute,
    ExecuteJSON: () => ExecuteJSON,
    GetJsonTraces: () => GetJsonTraces,
    GetState: () => GetState,
    GetStateJSON: () => GetStateJSON,
    Pair: () => Pair,
    Parse: () => Parse,
    SimpleExecute: () => SimpleExecute,
    SimpleExecuteJSON: () => SimpleExecuteJSON,
    State: () => State,
    Stop: () => Stop,
    default: () => meterApi_default,
    log: () => import_loglevel5.default
  });
  var import_loglevel5 = __toESM(require_loglevel(), 1);

  // constants.js
  var CommandType = (
    /** @type {const} */
    {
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
    }
  );
  var ContinuityImpl = CommandType.Cu50_2W;
  var ContinuityThresholdOhms = 75;
  var State = (
    /** @type {const} */
    {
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
    }
  );
  var ResultCode = (
    /** @type {const} */
    {
      FAILED_NO_RETRY: 1,
      FAILED_SHOULD_RETRY: 2,
      SUCCESS: 0
    }
  );
  var MAX_U_GEN = 27;

  // utils.js
  var CommandType2 = CommandType;
  var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  var waitFor = async function waitFor2(f) {
    while (!f()) await sleep(100 + Math.random() * 25);
    return f();
  };
  var waitForTimeout = async function waitFor3(f, timeoutSec) {
    let totalTimeMs = 0;
    while (!f() && totalTimeMs < timeoutSec * 1e3) {
      const delayMs = 100 + Math.random() * 25;
      totalTimeMs += delayMs;
      await sleep(delayMs);
    }
    return f();
  };
  function isGeneration(ctype) {
    return ctype > CommandType2.OFF && ctype < CommandType2.GEN_RESERVED;
  }
  function isMeasurement(ctype) {
    return ctype > CommandType2.NONE_UNKNOWN && ctype < CommandType2.RESERVED || Number(ctype) === CommandType2.Continuity;
  }
  function isSetting(ctype) {
    return Number(ctype) === CommandType2.OFF || ctype > CommandType2.SETTING_RESERVED;
  }
  function isLibrarySetting(ctype) {
    return Number(ctype) === CommandType2.SET_ContinuityThreshold;
  }
  function isValid(ctype) {
    return isMeasurement(ctype) || isGeneration(ctype) || isSetting(ctype);
  }
  function Parse(enumtype, enumvalue) {
    for (const enumName in enumtype) {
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
    const hexstr = input.replace(/\s+/g, "");
    if (hexstr.length % 2 !== 0) {
      throw new RangeError("Expected string to be an even number of characters");
    }
    const view = new Uint8Array(hexstr.length / 2);
    for (let i = 0; i < hexstr.length; i += 2) {
      view[i / 2] = parseInt(hexstr.substring(i, i + 2), 16);
    }
    return view.buffer;
  }

  // classes/Command.js
  var CommandType3 = CommandType;
  var Command = class _Command {
    /**
        * Creates a new command
        * @param {number|string} [ctype] a CommandType value
        */
    constructor(ctype = CommandType3.NONE_UNKNOWN) {
      this.type = parseInt(ctype);
      this.setpoint = null;
      this.setpoint2 = null;
      this.error = false;
      this.pending = true;
      this.request = null;
      this.response = null;
    }
    /**
     * @param {number|string} ctype a CommandType value
     * @returns {Command}
     */
    static CreateNoSP(ctype) {
      const cmd = new _Command(ctype);
      return cmd;
    }
    /**
     * @param {number|string} ctype a CommandType value
     * @param {number|string} setpoint
     * @returns {Command}
     */
    static CreateOneSP(ctype, setpoint) {
      const cmd = new _Command(ctype);
      cmd.setpoint = parseFloat(setpoint);
      return cmd;
    }
    /**
     * @param {number|string} ctype a CommandType value
     * @param {number|string} set1 first setpoint
     * @param {number|string} set2 second setpoint
     * @returns {Command}
     */
    static CreateTwoSP(ctype, set1, set2) {
      const cmd = new _Command(ctype);
      cmd.setpoint = parseFloat(set1);
      cmd.setpoint2 = parseFloat(set2);
      return cmd;
    }
    toString() {
      return "Type: " + Parse(CommandType3, this.type) + ", setpoint:" + this.setpoint + ", setpoint2: " + this.setpoint2 + ", pending:" + this.pending + ", error:" + this.error;
    }
    /**
        * Gets the default setpoint for this command type
        * @returns {Record<string, number>} setpoint(s) expected, by description
        */
    defaultSetpoint() {
      switch (this.type) {
        case CommandType3.GEN_THERMO_B:
        case CommandType3.GEN_THERMO_E:
        case CommandType3.GEN_THERMO_J:
        case CommandType3.GEN_THERMO_K:
        case CommandType3.GEN_THERMO_L:
        case CommandType3.GEN_THERMO_N:
        case CommandType3.GEN_THERMO_R:
        case CommandType3.GEN_THERMO_S:
        case CommandType3.GEN_THERMO_T:
        case CommandType3.GEN_Cu50_3W:
        case CommandType3.GEN_Cu50_2W:
        case CommandType3.GEN_Cu100_2W:
        case CommandType3.GEN_Ni100_2W:
        case CommandType3.GEN_Ni120_2W:
        case CommandType3.GEN_PT100_2W:
        case CommandType3.GEN_PT500_2W:
        case CommandType3.GEN_PT1000_2W:
          return { "Temperature (\xB0C)": 0 };
        case CommandType3.GEN_V:
          return { "Voltage (V)": 0 };
        case CommandType3.GEN_mV:
          return { "Voltage (mV)": 0 };
        case CommandType3.GEN_mA_active:
        case CommandType3.GEN_mA_passive:
          return { "Current (mA)": 0 };
        case CommandType3.GEN_LoadCell:
          return { "Imbalance (mV/V)": 0 };
        case CommandType3.GEN_Frequency:
          return { "Frequency (Hz)": 0 };
        case CommandType3.GEN_PulseTrain:
          return { "Pulses count": 0, "Frequency (Hz)": 0 };
        case CommandType3.SET_UThreshold_F:
          return { "Uthreshold (V)": 2 };
        case CommandType3.SET_Sensitivity_uS:
          return { "Sensibility (uS)": 2 };
        case CommandType3.SET_ColdJunction:
          return { "Cold junction compensation": 0 };
        case CommandType3.SET_Ulow:
          return { "U low (V)": 0 / MAX_U_GEN };
        case CommandType3.SET_Uhigh:
          return { "U high (V)": 5 / MAX_U_GEN };
        case CommandType3.SET_ShutdownDelay:
          return { "Delay (s)": 60 * 5 };
        case CommandType3.SET_ContinuityThreshold:
          return { "Threshold (Ohms)": ContinuityThresholdOhms };
        case CommandType3.SET_ERROR_BEEP:
          return { "Error beep (0/1)": 1 };
        default:
          return {};
      }
    }
    isGeneration() {
      return isGeneration(this.type);
    }
    isMeasurement() {
      return isMeasurement(this.type);
    }
    isSetting() {
      return isSetting(this.type);
    }
    isValid() {
      return isMeasurement(this.type) || isGeneration(this.type) || isSetting(this.type);
    }
  };
  var Command_default = Command;

  // classes/CommandResult.js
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
  var CommandResult_default = CommandResult;

  // classes/MeterState.js
  var MeterState = class {
    constructor() {
      this.firmware = "";
      this.serial = "";
      this.mode = CommandType.NONE_UNKNOWN;
      this.battery = 0;
      this.errorBeep = null;
    }
    isMeasurement() {
      return this.mode > CommandType.NONE_UNKNOWN && this.mode < CommandType.OFF;
    }
    isGeneration() {
      return this.mode > CommandType.OFF && this.mode < CommandType.GEN_RESERVED;
    }
  };
  var MeterState_default = MeterState;

  // classes/APIState.js
  var APIState = class {
    constructor() {
      this.state = State.NOT_CONNECTED;
      this.prev_state = State.NOT_CONNECTED;
      this.state_cpt = 0;
      this.started = false;
      this.stopRequest = false;
      this.lastMeasure = {};
      this.lastSetpoint = {};
      this.meter = new MeterState_default();
      this.command = null;
      this.response = null;
      this.charRead = null;
      this.charWrite = null;
      this.btService = null;
      this.btDevice = null;
      this.lastError = "";
      this.continuity = false;
      this.continuityThreshold = ContinuityThresholdOhms;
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

  // bluetooth.js
  var import_loglevel3 = __toESM(require_loglevel(), 1);

  // classes/SenecaMSC.js
  var import_loglevel2 = __toESM(require_loglevel(), 1);

  // modbusRtu.js
  var import_loglevel = __toESM(require_loglevel(), 1);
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
    let crc = 65535;
    let odd;
    for (let i = 0; i < buffer.length; i++) {
      crc = crc ^ buffer[i];
      for (let j = 0; j < 8; j++) {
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
    const crc = crc16(new Uint8Array(buffer.slice(0, -2)));
    view.setUint16(6, crc, true);
    return buffer;
  }
  function makeFC16(address, dataAddress, array) {
    const code = 16;
    if (typeof address === "undefined" || typeof dataAddress === "undefined") {
      return;
    }
    const dataLength = array.length;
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
    const computed_crc = crc16(new Uint8Array(response.slice(0, -2)));
    const actual_crc = view.getUint16(view.byteLength - 2, true);
    if (computed_crc !== actual_crc) {
      throw new ModbusError("Wrong CRC (expected:" + computed_crc + ",got:" + actual_crc + ")", 3);
    }
    const address = view.getUint8(0);
    if (address !== SENECA_MB_SLAVE_ID) {
      throw new ModbusError("Wrong slave ID :" + address, 3);
    }
    const fc = view.getUint8(1);
    if (fc > 128) {
      const exp = view.getUint8(2);
      throw new ModbusError("Exception by slave:" + exp, 3);
    }
    if (fc !== 3) {
      throw new ModbusError("Wrong FC :" + fc, fc);
    }
    const length = view.getUint8(2);
    if (length !== view.byteLength - 5) {
      throw new ModbusError("Wrong data length (announced:" + length + ",got:" + (view.byteLength - 5) + ")", 3);
    }
    const buffer = new ArrayBuffer(length);
    const registers = new DataView(buffer);
    for (let i = 3; i < view.byteLength - 2; i += 2) {
      const reg = view.getInt16(i, false);
      registers.setInt16(i - 3, reg, false);
      const idx = (i - 3) / 2 + 1;
      import_loglevel.default.debug("		Register " + idx + "/" + length / 2 + " = " + reg);
    }
    return registers;
  }
  function parseFC16checked(response, expected) {
    try {
      const result = parseFC16(response);
      return expected <= 0 || result[1] === expected;
    } catch (err) {
      import_loglevel.default.error("FC16 answer error", err);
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
    const slave = view.getUint8(0);
    if (slave !== SENECA_MB_SLAVE_ID) {
      throw new ModbusError("Wrong slave ID :" + slave, 16);
    }
    const fc = view.getUint8(1);
    if (fc > 128) {
      const exp = view.getUint8(2);
      throw new ModbusError("Exception :" + exp, 16);
    }
    if (fc !== 16) {
      throw new ModbusError("Wrong FC :" + fc, fc);
    }
    const computed_crc = crc16(new Uint8Array(response.slice(0, -2)));
    const actual_crc = view.getUint16(view.byteLength - 2, true);
    if (computed_crc !== actual_crc) {
      throw new ModbusError("Wrong CRC (expected:" + computed_crc + ",got:" + actual_crc + ")", 16);
    }
    if (response.byteLength < 8) {
      throw new ModbusError("Answer too short (" + response.byteLength + " bytes)", 16);
    }
    const address = view.getUint16(2, false);
    const length = view.getUint16(4, false);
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

  // senecaModbus.js
  var CommandType4 = CommandType;
  var SENECA_MB_SLAVE_ID2 = SENECA_MB_SLAVE_ID;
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
    return makeFC3(SENECA_MB_SLAVE_ID2, 2, MSCRegisters.SerialNumber);
  }
  function makeFirmwareVersion() {
    return makeFC3(SENECA_MB_SLAVE_ID2, 4, MSCRegisters.MachineId);
  }
  function parseFirmwareVersion(buffer) {
    const registers = parseFC3(buffer);
    if (registers == null || registers.byteLength < 6) {
      throw new ModbusError("No firmware version in the answer", 3);
    }
    return [2, 3, 4, 5].map((offset) => registers.getUint8(offset)).join(".");
  }
  function makeCurrentMode() {
    return makeFC3(SENECA_MB_SLAVE_ID2, 1, MSCRegisters.CurrentMode);
  }
  function makeBatteryLevel() {
    return makeFC3(SENECA_MB_SLAVE_ID2, 2, MSCRegisters.BatteryMeasure);
  }
  function parseBattery(buffer) {
    const registers = parseFC3(buffer);
    return getFloat32LEBS(registers, 0);
  }
  function makeMainFlagsRequest() {
    return makeFC3(SENECA_MB_SLAVE_ID2, 1, MSCRegisters.MainFlags);
  }
  function parseErrorBeep(buffer) {
    const registers = parseFC3(buffer);
    if (registers == null || registers.byteLength < 2) {
      throw new ModbusError("No main flags in the answer", 3);
    }
    return (registers.getUint16(0, false) & FLAG_ERROR_BEEP_MUTE) === 0;
  }
  function parseSerialNumber(buffer) {
    const registers = parseFC3(buffer);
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
    const registers = parseFC3(buffer);
    if (registers == null || registers.byteLength < 2) {
      throw new Error("Invalid mode response");
    }
    const val1 = registers.getUint16(0, false);
    if (val1 === CommandType4.RESERVED || val1 === CommandType4.GEN_RESERVED || val1 === CommandType4.RESERVED_2) {
      return currentMode;
    }
    const value = Parse(CommandType4, val1);
    if (value == null)
      throw new Error("Unknown meter mode : " + val1);
    if (val1 === ContinuityImpl && btState.continuity) {
      return CommandType4.Continuity;
    }
    return val1;
  }
  function makeModeRequest(mode) {
    const value = Parse(CommandType4, mode);
    const CHANGE_STATUS = 1;
    if (value == null || value === CommandType4.NONE_UNKNOWN) {
      return null;
    }
    btState.continuity = false;
    if (mode > CommandType4.NONE_UNKNOWN && mode <= CommandType4.OFF) {
      if (Number(mode) === CommandType4.Continuity) {
        mode = ContinuityImpl;
        btState.continuity = true;
      }
      return makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.CMD, [CHANGE_STATUS, mode]);
    } else if (mode > CommandType4.OFF && mode < CommandType4.GEN_RESERVED) {
      switch (mode) {
        case CommandType4.GEN_THERMO_B:
        case CommandType4.GEN_THERMO_E:
        case CommandType4.GEN_THERMO_J:
        case CommandType4.GEN_THERMO_K:
        case CommandType4.GEN_THERMO_L:
        case CommandType4.GEN_THERMO_N:
        case CommandType4.GEN_THERMO_R:
        case CommandType4.GEN_THERMO_S:
        case CommandType4.GEN_THERMO_T:
          return makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.GEN_CMD, [CHANGE_STATUS, mode]);
        case CommandType4.GEN_Cu50_3W:
        case CommandType4.GEN_Cu50_2W:
        case CommandType4.GEN_Cu100_2W:
        case CommandType4.GEN_Ni100_2W:
        case CommandType4.GEN_Ni120_2W:
        case CommandType4.GEN_PT100_2W:
        case CommandType4.GEN_PT500_2W:
        case CommandType4.GEN_PT1000_2W:
        default:
          return makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.GEN_CMD, [CHANGE_STATUS, mode]);
      }
    }
    return null;
  }
  function makeMeasureRequest(mode) {
    switch (mode) {
      case CommandType4.OFF:
        return null;
      case CommandType4.THERMO_B:
      case CommandType4.THERMO_E:
      case CommandType4.THERMO_J:
      case CommandType4.THERMO_K:
      case CommandType4.THERMO_L:
      case CommandType4.THERMO_N:
      case CommandType4.THERMO_R:
      case CommandType4.THERMO_S:
      case CommandType4.THERMO_T:
        return makeFC3(SENECA_MB_SLAVE_ID2, 2, MSCRegisters.TempMeasure);
      case CommandType4.Continuity:
      case CommandType4.Cu50_2W:
      case CommandType4.Cu50_3W:
      case CommandType4.Cu50_4W:
      case CommandType4.Cu100_2W:
      case CommandType4.Cu100_3W:
      case CommandType4.Cu100_4W:
      case CommandType4.Ni100_2W:
      case CommandType4.Ni100_3W:
      case CommandType4.Ni100_4W:
      case CommandType4.Ni120_2W:
      case CommandType4.Ni120_3W:
      case CommandType4.Ni120_4W:
      case CommandType4.PT100_2W:
      case CommandType4.PT100_3W:
      case CommandType4.PT100_4W:
      case CommandType4.PT500_2W:
      case CommandType4.PT500_3W:
      case CommandType4.PT500_4W:
      case CommandType4.PT1000_2W:
      case CommandType4.PT1000_3W:
      case CommandType4.PT1000_4W:
        return makeFC3(SENECA_MB_SLAVE_ID2, 4, MSCRegisters.RtdTemperatureMeasure);
      // Temp-Ohm
      case CommandType4.Frequency:
        return makeFC3(SENECA_MB_SLAVE_ID2, 2, MSCRegisters.FrequencyMeasure);
      case CommandType4.PulseTrain:
        return makeFC3(SENECA_MB_SLAVE_ID2, 4, MSCRegisters.PulseOFFMeasure);
      // ON-OFF
      case CommandType4.LoadCell:
        return makeFC3(SENECA_MB_SLAVE_ID2, 4, MSCRegisters.LoadCellMeasure);
      case CommandType4.mA_passive:
      case CommandType4.mA_active:
      case CommandType4.V:
      case CommandType4.mV:
        return makeFC3(SENECA_MB_SLAVE_ID2, 6, MSCRegisters.MinMeasure);
      // Min-Max-Meas
      default:
        throw new Error("Mode not managed :" + btState.meter.mode);
    }
  }
  function parseMeasure(buffer, mode) {
    const responseFC3 = parseFC3(buffer);
    let meas = 0, meas2, min, max, value;
    if (responseFC3 == null)
      return {};
    switch (mode) {
      case CommandType4.THERMO_B:
      case CommandType4.THERMO_E:
      case CommandType4.THERMO_J:
      case CommandType4.THERMO_K:
      case CommandType4.THERMO_L:
      case CommandType4.THERMO_N:
      case CommandType4.THERMO_R:
      case CommandType4.THERMO_S:
      case CommandType4.THERMO_T:
        meas = getFloat32LEBS(responseFC3, 0);
        value = Math.round(meas * 100) / 100;
        return {
          "Description": "Temperature",
          "Value": value,
          "Unit": "\xB0C",
          "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
        };
      case CommandType4.Cu50_2W:
      case CommandType4.Cu50_3W:
      case CommandType4.Cu50_4W:
      case CommandType4.Cu100_2W:
      case CommandType4.Cu100_3W:
      case CommandType4.Cu100_4W:
      case CommandType4.Ni100_2W:
      case CommandType4.Ni100_3W:
      case CommandType4.Ni100_4W:
      case CommandType4.Ni120_2W:
      case CommandType4.Ni120_3W:
      case CommandType4.Ni120_4W:
      case CommandType4.PT100_2W:
      case CommandType4.PT100_3W:
      case CommandType4.PT100_4W:
      case CommandType4.PT500_2W:
      case CommandType4.PT500_3W:
      case CommandType4.PT500_4W:
      case CommandType4.PT1000_2W:
      case CommandType4.PT1000_3W:
      case CommandType4.PT1000_4W:
        meas = getFloat32LEBS(responseFC3, 0);
        meas2 = getFloat32LEBS(responseFC3, 4);
        return {
          "Description": "Temperature",
          "Value": Math.round(meas * 10) / 10,
          "Unit": "\xB0C",
          "SecondaryDescription": "Resistance",
          "SecondaryValue": Math.round(meas2 * 10) / 10,
          "SecondaryUnit": "Ohms",
          "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
        };
      case CommandType4.Continuity:
        meas2 = getFloat32LEBS(responseFC3, 4);
        return {
          "Description": "Continuity",
          "Value": meas2 < btState.continuityThreshold ? 1 : 0,
          "Unit": "None",
          "SecondaryDescription": "Resistance",
          "SecondaryValue": Math.round(meas2 * 10) / 10,
          "SecondaryUnit": "Ohms",
          "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
        };
      case CommandType4.Frequency:
        meas = getFloat32LEBS(responseFC3, 0);
        return {
          "Description": "Frequency",
          "Value": Math.round(meas * 10) / 10,
          "Unit": "Hz",
          "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
        };
      case CommandType4.mA_active:
      case CommandType4.mA_passive:
        min = getFloat32LEBS(responseFC3, 0);
        max = getFloat32LEBS(responseFC3, 4);
        meas = getFloat32LEBS(responseFC3, 8);
        return {
          "Description": "Current",
          "Value": Math.round(meas * 100) / 100,
          "Unit": "mA",
          "Minimum": Math.round(min * 100) / 100,
          "Maximum": Math.round(max * 100) / 100,
          "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
        };
      case CommandType4.V:
        min = getFloat32LEBS(responseFC3, 0);
        max = getFloat32LEBS(responseFC3, 4);
        meas = getFloat32LEBS(responseFC3, 8);
        return {
          "Description": "Voltage",
          "Value": Math.round(meas * 100) / 100,
          "Unit": "V",
          "Minimum": Math.round(min * 100) / 100,
          "Maximum": Math.round(max * 100) / 100,
          "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
        };
      case CommandType4.mV:
        min = getFloat32LEBS(responseFC3, 0);
        max = getFloat32LEBS(responseFC3, 4);
        meas = getFloat32LEBS(responseFC3, 8);
        return {
          "Description": "Voltage",
          "Value": Math.round(meas * 100) / 100,
          "Unit": "mV",
          "Minimum": Math.round(min * 100) / 100,
          "Maximum": Math.round(max * 100) / 100,
          "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
        };
      case CommandType4.PulseTrain:
        meas = getUint32LEBS(responseFC3, 4);
        meas2 = getUint32LEBS(responseFC3, 0);
        return {
          "Description": "Pulse ON",
          "Value": meas,
          "Unit": "",
          "SecondaryDescription": "Pulse OFF",
          "SecondaryValue": meas2,
          "SecondaryUnit": "",
          "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
        };
      case CommandType4.LoadCell:
        meas = Math.round(getFloat32LEBS(responseFC3, 0) * 1e3) / 1e3;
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
    return makeFC3(SENECA_MB_SLAVE_ID2, 1, MSCRegisters.MeasureFlags);
  }
  function isQualityValid(buffer) {
    const responseFC3 = parseFC3(buffer);
    return (responseFC3.getUint16(0, false) & 1 << 13) === 0;
  }
  function makeGenStatusRead() {
    return makeFC3(SENECA_MB_SLAVE_ID2, 1, MSCRegisters.GenerationFlags);
  }
  function parseGenStatus(buffer, mode) {
    const responseFC3 = parseFC3(buffer);
    switch (mode) {
      case CommandType4.GEN_mA_active:
      case CommandType4.GEN_mA_passive:
        return (responseFC3.getUint16(0, false) & 1 << 15) === 0 && // Gen error
        (responseFC3.getUint16(0, false) & 1 << 14) === 0;
      // Self generation I check
      default:
        return (responseFC3.getUint16(0, false) & 1 << 15) === 0;
    }
  }
  function validateSetpoints(mode, setpoint, setpoint2) {
    const isPositive = (v) => typeof v === "number" && Number.isFinite(v) && v > 0;
    const isInRange = (v, min, max) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
    switch (mode) {
      case CommandType4.GEN_Frequency:
        if (!isPositive(setpoint) || setpoint > MAX_GEN_FREQUENCY_HZ)
          return "Frequency must be above 0 and at most " + MAX_GEN_FREQUENCY_HZ + " Hz";
        break;
      case CommandType4.GEN_PulseTrain:
        if (!isInRange(setpoint, 0, 2147483647))
          return "Pulses count must be a positive number";
        if (!isPositive(setpoint2) || setpoint2 > MAX_GEN_FREQUENCY_HZ)
          return "Pulses frequency must be above 0 and at most " + MAX_GEN_FREQUENCY_HZ + " Hz";
        break;
      case CommandType4.SET_Ulow:
      case CommandType4.SET_Uhigh:
      case CommandType4.SET_UThreshold_F:
        if (!isInRange(setpoint, 0, MAX_U_GEN))
          return "Voltage must be between 0 and " + MAX_U_GEN + " V";
        break;
      case CommandType4.SET_ShutdownDelay:
        if (setpoint !== 0 && !isInRange(setpoint, MIN_POWER_OFF_DELAY_S, MAX_POWER_OFF_DELAY_S))
          return "Delay must be 0 (no auto power off) or between " + MIN_POWER_OFF_DELAY_S + " and " + MAX_POWER_OFF_DELAY_S + " s";
        break;
      case CommandType4.SET_ContinuityThreshold:
        if (!isPositive(setpoint))
          return "Continuity threshold must be above 0 Ohm";
        break;
      case CommandType4.SET_ERROR_BEEP:
        if (setpoint !== 0 && setpoint !== 1)
          return "Error beep must be 0 (muted) or 1 (active)";
        break;
      default:
        break;
    }
    return null;
  }
  function makeGenTicks(frequency) {
    let total = Math.round(GEN_TICKS_PER_SECOND / frequency);
    if (typeof frequency === "number" && Number.isFinite(frequency) && frequency > 0) {
      total = Math.max(total, 2);
    }
    const tick1 = Math.floor(total / 2);
    return [tick1, total - tick1];
  }
  function makeSetpointRequest(mode, setpoint, setpoint2) {
    let ticks, registers, p1, p2, sp2, sp3;
    let dt = new ArrayBuffer(4);
    let dv = new DataView(dt);
    setFloat32LEBS(dv, 0, setpoint);
    const sp = [dv.getUint16(0, false), dv.getUint16(2, false)];
    const dtInt = new ArrayBuffer(4);
    const dvInt = new DataView(dtInt);
    setUint32LEBS(dvInt, 0, setpoint);
    const spInt = [dvInt.getUint16(0, false), dvInt.getUint16(2, false)];
    switch (mode) {
      case CommandType4.GEN_V:
      case CommandType4.GEN_mV:
        return [makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.VoltageSetpoint, sp)];
      // V / mV setpoint
      case CommandType4.GEN_mA_active:
      case CommandType4.GEN_mA_passive:
        return [makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.CurrentSetpoint, sp)];
      // I setpoint
      case CommandType4.GEN_Cu50_3W:
      case CommandType4.GEN_Cu50_2W:
      case CommandType4.GEN_Cu100_2W:
      case CommandType4.GEN_Ni100_2W:
      case CommandType4.GEN_Ni120_2W:
      case CommandType4.GEN_PT100_2W:
      case CommandType4.GEN_PT500_2W:
      case CommandType4.GEN_PT1000_2W:
        return [makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.RTDTemperatureSetpoint, sp)];
      // °C setpoint
      case CommandType4.GEN_THERMO_B:
      case CommandType4.GEN_THERMO_E:
      case CommandType4.GEN_THERMO_J:
      case CommandType4.GEN_THERMO_K:
      case CommandType4.GEN_THERMO_L:
      case CommandType4.GEN_THERMO_N:
      case CommandType4.GEN_THERMO_R:
      case CommandType4.GEN_THERMO_S:
      case CommandType4.GEN_THERMO_T:
        return [makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.ThermoTemperatureSetpoint, sp)];
      // °C setpoint
      case CommandType4.GEN_LoadCell:
        return [makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.LoadCellSetpoint, sp)];
      // mV/V setpoint
      case CommandType4.GEN_Frequency:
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
        return [makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.FrequencyTICK1, registers)];
      case CommandType4.GEN_PulseTrain:
        dt = new ArrayBuffer(12);
        dv = new DataView(dt);
        ticks = makeGenTicks(setpoint2);
        dv.setUint32(0, 2 * setpoint, false);
        dv.setUint32(4, ticks[0], false);
        dv.setUint32(8, ticks[1], false);
        registers = [dv.getUint16(2, false), dv.getUint16(0, false)];
        p1 = makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.PulsesCount, registers);
        registers = [
          dv.getUint16(6, false),
          dv.getUint16(4, false),
          dv.getUint16(10, false),
          dv.getUint16(8, false)
        ];
        p2 = makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.FrequencyTICK1, registers);
        return [p1, p2];
      case CommandType4.SET_UThreshold_F:
        return [
          makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.AUX3, sp),
          makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.CMD, [CMD_SET_TRIGGER_LEVEL])
        ];
      case CommandType4.SET_Sensitivity_uS:
        return [makeFC16(
          SENECA_MB_SLAVE_ID2,
          MSCRegisters.Sensibility_uS_OFF,
          [spInt[0], spInt[1], spInt[0], spInt[1]]
        )];
      // uV for pulse train measurement to ON / OFF
      case CommandType4.SET_ColdJunction:
        return [
          makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.ColdJunction, sp),
          makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.GenColdJunction, sp),
          makeFC16(
            SENECA_MB_SLAVE_ID2,
            MSCRegisters.CMD,
            [CMD_SET_FLAGS, FLAGS_SET, FLAG_MANUAL_COLD_JUNCTION_MEAS | FLAG_MANUAL_COLD_JUNCTION_GEN]
          )
        ];
      case CommandType4.SET_Ulow:
        setFloat32LEBS(dv, 0, setpoint / MAX_U_GEN);
        sp2 = [dv.getUint16(0, false), dv.getUint16(2, false)];
        return [makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.GenUlowPerc, sp2)];
      // U low for freq / pulse gen
      case CommandType4.SET_Uhigh:
        setFloat32LEBS(dv, 0, setpoint / MAX_U_GEN);
        sp3 = [dv.getUint16(0, false), dv.getUint16(2, false)];
        return [makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.GenUhighPerc, sp3)];
      // U high for freq / pulse gen            
      case CommandType4.SET_ShutdownDelay:
        return [makeFC16(SENECA_MB_SLAVE_ID2, MSCRegisters.CMD, [CMD_SET_POWER_OFF_DELAY, Math.round(setpoint)])];
      case CommandType4.SET_ContinuityThreshold:
        return [];
      // Kept by the library, see SenecaMSC.writeSetpoints
      case CommandType4.SET_ERROR_BEEP:
        return [makeFC16(
          SENECA_MB_SLAVE_ID2,
          MSCRegisters.CMD,
          [CMD_SET_FLAGS, setpoint === 0 ? FLAGS_SET : FLAGS_CLEAR, FLAG_ERROR_BEEP_MUTE]
        )];
      case CommandType4.OFF:
        return [];
      // No setpoint
      default:
        throw new Error("Not handled");
    }
  }
  function makeSetpointRead(mode) {
    switch (mode) {
      case CommandType4.GEN_V:
      case CommandType4.GEN_mV:
        return makeFC3(SENECA_MB_SLAVE_ID2, 2, MSCRegisters.VoltageSetpoint);
      // mV or V setpoint
      case CommandType4.GEN_mA_active:
      case CommandType4.GEN_mA_passive:
        return makeFC3(SENECA_MB_SLAVE_ID2, 2, MSCRegisters.CurrentSetpoint);
      // A setpoint
      case CommandType4.GEN_Cu50_3W:
      case CommandType4.GEN_Cu50_2W:
      case CommandType4.GEN_Cu100_2W:
      case CommandType4.GEN_Ni100_2W:
      case CommandType4.GEN_Ni120_2W:
      case CommandType4.GEN_PT100_2W:
      case CommandType4.GEN_PT500_2W:
      case CommandType4.GEN_PT1000_2W:
        return makeFC3(SENECA_MB_SLAVE_ID2, 2, MSCRegisters.RTDTemperatureSetpoint);
      // °C setpoint
      case CommandType4.GEN_THERMO_B:
      case CommandType4.GEN_THERMO_E:
      case CommandType4.GEN_THERMO_J:
      case CommandType4.GEN_THERMO_K:
      case CommandType4.GEN_THERMO_L:
      case CommandType4.GEN_THERMO_N:
      case CommandType4.GEN_THERMO_R:
      case CommandType4.GEN_THERMO_S:
      case CommandType4.GEN_THERMO_T:
        return makeFC3(SENECA_MB_SLAVE_ID2, 2, MSCRegisters.ThermoTemperatureSetpoint);
      // °C setpoint
      case CommandType4.GEN_Frequency:
      case CommandType4.GEN_PulseTrain:
        return makeFC3(SENECA_MB_SLAVE_ID2, 4, MSCRegisters.FrequencyTICK1);
      // Frequency setpoint (TICKS)
      case CommandType4.GEN_LoadCell:
        return makeFC3(SENECA_MB_SLAVE_ID2, 2, MSCRegisters.LoadCellSetpoint);
      // mV/V setpoint
      case CommandType4.NONE_UNKNOWN:
      case CommandType4.OFF:
        return null;
    }
    throw new Error("Not handled");
  }
  function parseSetpointRead(buffer, mode) {
    const registers = parseFC3(buffer);
    const rounded = Math.round(getFloat32LEBS(registers, 0) * 100) / 100;
    let tick1, tick2, fON, fOFF;
    switch (mode) {
      case CommandType4.GEN_mA_active:
      case CommandType4.GEN_mA_passive:
        return {
          "Description": "Current",
          "Value": rounded,
          "Unit": "mA",
          "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
        };
      case CommandType4.GEN_V:
        return {
          "Description": "Voltage",
          "Value": rounded,
          "Unit": "V",
          "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
        };
      case CommandType4.GEN_mV:
        return {
          "Description": "Voltage",
          "Value": rounded,
          "Unit": "mV",
          "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
        };
      case CommandType4.GEN_LoadCell:
        return {
          "Description": "Imbalance",
          "Value": rounded,
          "Unit": "mV/V",
          "Timestamp": (/* @__PURE__ */ new Date()).toISOString()
        };
      case CommandType4.GEN_Frequency:
      case CommandType4.GEN_PulseTrain:
        tick1 = getUint32LEBS(registers, 0);
        tick2 = getUint32LEBS(registers, 4);
        fON = 0;
        fOFF = 0;
        if (tick1 !== 0)
          fON = Math.round(1 / (tick1 * 2 / 2e4) * 10) / 10;
        if (tick2 !== 0)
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
      case CommandType4.GEN_Cu50_2W:
      case CommandType4.GEN_Cu100_2W:
      case CommandType4.GEN_Ni100_2W:
      case CommandType4.GEN_Ni120_2W:
      case CommandType4.GEN_PT100_2W:
      case CommandType4.GEN_PT500_2W:
      case CommandType4.GEN_PT1000_2W:
      case CommandType4.GEN_THERMO_B:
      case CommandType4.GEN_THERMO_E:
      case CommandType4.GEN_THERMO_J:
      case CommandType4.GEN_THERMO_K:
      case CommandType4.GEN_THERMO_L:
      case CommandType4.GEN_THERMO_N:
      case CommandType4.GEN_THERMO_R:
      case CommandType4.GEN_THERMO_S:
      case CommandType4.GEN_THERMO_T:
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

  // classes/SenecaMSC.js
  var CommandType5 = CommandType;
  var ResultCode2 = ResultCode;
  var RESET_POWER_OFF = 6;
  var CLEAR_AVG_MIN_MAX = 5;
  var PULSE_CMD = 9;
  var STATISTICS_MODES = [CommandType5.V, CommandType5.mV, CommandType5.mA_active, CommandType5.mA_passive, CommandType5.PulseTrain];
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
      import_loglevel2.default.debug("		Reading serial number");
      const response = await this.SendAndResponse(makeSerialNumber());
      return parseSerialNumber(response);
    }
    /**
        * Gets the firmware version of the meter (1.0.0.44)
        * May throw ModbusError
        * @returns {string}
        */
    async getFirmwareVersion() {
      import_loglevel2.default.debug("		Reading firmware version");
      const response = await this.SendAndResponse(makeFirmwareVersion());
      return parseFirmwareVersion(response);
    }
    /**
        * Gets the current mode set on the MSC device
        * May throw ModbusError
        * @returns {CommandType} active mode
        */
    async getCurrentMode() {
      import_loglevel2.default.debug("		Reading current mode");
      const response = await this.SendAndResponse(makeCurrentMode());
      return parseCurrentMode(response, CommandType5.NONE_UNKNOWN);
    }
    /**
        * Gets the battery voltage from the meter for battery level indication
        * May throw ModbusError
        * @returns {number} voltage (V)
        */
    async getBatteryVoltage() {
      import_loglevel2.default.debug("		Reading battery voltage");
      const response = await this.SendAndResponse(makeBatteryLevel());
      return Math.round(parseBattery(response) * 100) / 100;
    }
    /**
        * Tells if the meter beeps while a measurement error is active (see SET_ERROR_BEEP)
        * May throw ModbusError
        * @returns {boolean} true if the beep is active
        */
    async getErrorBeep() {
      import_loglevel2.default.debug("		Reading main flags");
      const response = await this.SendAndResponse(makeMainFlagsRequest());
      return parseErrorBeep(response);
    }
    /**
        * Check measurement error flags from meter
        * May throw ModbusError
        * @returns {boolean}
        */
    async getQualityValid() {
      import_loglevel2.default.debug("		Reading measure quality bit");
      const response = await this.SendAndResponse(makeQualityBitRequest());
      return isQualityValid(response);
    }
    /**
        * Check generation error flags from meter
        * May throw ModbusError
        * @returns {boolean}
        */
    async getGenQualityValid(current_mode) {
      import_loglevel2.default.debug("		Reading generation quality bit");
      const response = await this.SendAndResponse(makeGenStatusRead());
      return parseGenStatus(response, current_mode);
    }
    /**
        * Reads the measurements from the meter, including error flags
        * May throw ModbusError
        * May throw if the answer is lost : the caller never gets a null measurement
        * @param {CommandType} mode current meter mode 
        * @returns {object} measurement (description, value, unit, error flag)
        */
    async getMeasures(mode) {
      import_loglevel2.default.debug("		Reading measures");
      const valid = await this.getQualityValid();
      const response = await this.SendAndResponse(makeMeasureRequest(mode));
      if (response == null) {
        throw new Error("No answer to the measure request");
      }
      const meas = parseMeasure(response, mode);
      if (Number(mode) === CommandType5.Continuity) {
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
      import_loglevel2.default.debug("		Reading setpoints");
      const valid = await this.getGenQualityValid(mode);
      const response = await this.SendAndResponse(makeSetpointRead(mode));
      if (response == null) {
        throw new Error("No answer to the setpoint request");
      }
      const results = parseSetpointRead(response, mode);
      results["error"] = !valid;
      return results;
    }
    /**
        * Puts the meter in OFF mode
        * May throw ModbusError
        * @returns {ResultCode} result of the operation
        */
    async switchOff() {
      import_loglevel2.default.debug("		Setting meter to OFF");
      const packet = makeModeRequest(CommandType5.OFF);
      if (packet == null)
        return ResultCode2.FAILED_NO_RETRY;
      const response = await this.SendAndResponse(packet);
      if (!parseFC16checked(response, 0)) {
        return ResultCode2.FAILED_SHOULD_RETRY;
      }
      await sleep(100);
      return ResultCode2.SUCCESS;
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
      import_loglevel2.default.debug("		Setting command:" + command_type + ", setpoint: " + setpoint + ", setpoint 2: " + setpoint2);
      if (Number(command_type) === CommandType5.SET_ContinuityThreshold) {
        if (validateSetpoints(command_type, setpoint) == null) {
          btState.continuityThreshold = setpoint;
        }
        return ResultCode2.SUCCESS;
      }
      const packets = makeSetpointRequest(command_type, setpoint, setpoint2);
      for (const p of packets) {
        const response = await this.SendAndResponse(p);
        if (!parseFC16checked(response, 0)) {
          return ResultCode2.FAILED_SHOULD_RETRY;
        }
      }
      return ResultCode2.SUCCESS;
    }
    /**
        * Clear Avg/Min/Max statistics
        * May throw ModbusError
        * @returns {ResultCode} result of the operation
        */
    async clearStatistics() {
      import_loglevel2.default.debug("		Resetting statistics");
      const startGen = makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.CMD, [CLEAR_AVG_MIN_MAX]);
      const response = await this.SendAndResponse(startGen);
      if (!parseFC16checked(response, 1)) {
        return ResultCode2.FAILED_NO_RETRY;
      }
      await sleep(STATISTICS_CLEAR_DELAY_MS);
      return ResultCode2.SUCCESS;
    }
    /**
        * Begins the pulse generation
        * May throw ModbusError
        * @returns {ResultCode} result of the operation
        */
    async startPulseGen() {
      import_loglevel2.default.debug("		Starting pulse generation");
      const startGen = makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.GEN_CMD, [PULSE_CMD, 2]);
      const response = await this.SendAndResponse(startGen);
      if (!parseFC16checked(response, 2)) {
        return ResultCode2.FAILED_NO_RETRY;
      }
      return ResultCode2.SUCCESS;
    }
    /**
        * Begins the frequency generation
        * May throw ModbusError
        * @returns {ResultCode} result of the operation
        */
    async startFreqGen() {
      import_loglevel2.default.debug("		Starting freq gen");
      const startGen = makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.GEN_CMD, [PULSE_CMD, 1]);
      const response = await this.SendAndResponse(startGen);
      if (!parseFC16checked(response, 2)) {
        return ResultCode2.FAILED_NO_RETRY;
      }
      return ResultCode2.SUCCESS;
    }
    /**
        * Restarts the auto power off countdown of the meter. It does not disable it.
        * May throw ModbusError
        * @returns {ResultCode} result of the operation
        */
    async disablePowerOff() {
      import_loglevel2.default.debug("		Disabling power off");
      const startGen = makeFC16(SENECA_MB_SLAVE_ID, MSCRegisters.CMD, [RESET_POWER_OFF]);
      await this.SendAndResponse(startGen);
      return ResultCode2.SUCCESS;
    }
    /**
        * Changes the current mode on the meter
        * May throw ModbusError
        * @param {CommandType} command_type the new mode to set the meter in
        * @returns {ResultCode} result of the operation
        */
    async changeMode(command_type) {
      import_loglevel2.default.debug("		Setting meter mode to :" + command_type);
      const packet = makeModeRequest(command_type);
      if (packet == null) {
        import_loglevel2.default.error("Could not generate modbus packet for command type", command_type);
        return ResultCode2.FAILED_NO_RETRY;
      }
      const response = await this.SendAndResponse(packet);
      if (!parseFC16checked(response, 0)) {
        import_loglevel2.default.error("Meter did not confirm the mode change for command type", command_type);
        return ResultCode2.FAILED_NO_RETRY;
      }
      let result = ResultCode2.SUCCESS;
      switch (command_type) {
        case CommandType5.Continuity:
          btState.continuity = true;
          break;
        case CommandType5.GEN_PulseTrain:
          await sleep(1e3);
          result = await this.startPulseGen();
          break;
        case CommandType5.GEN_Frequency:
          await sleep(1e3);
          result = await this.startFreqGen();
          break;
      }
      if (STATISTICS_MODES.includes(command_type)) {
        await sleep(1e3);
        result = await this.clearStatistics();
      }
      if (result === ResultCode2.SUCCESS) {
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
      import_loglevel2.default.debug("		Meter already in mode " + command_type + ", not switched");
      let result = ResultCode2.SUCCESS;
      if (STATISTICS_MODES.includes(command_type)) {
        result = await this.clearStatistics();
      }
      if (result === ResultCode2.SUCCESS) {
        result = await this.disablePowerOff();
      }
      return result;
    }
  };

  // modbusTestData.js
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
    const seen = {};
    return a.filter(function(item) {
      const k = key(item);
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

  // bluetooth.js
  var btState2 = btState;
  var State2 = State;
  var CommandType6 = CommandType;
  var ResultCode3 = ResultCode;
  var simulation = false;
  var simulatedFlags = 1;
  var logging = false;
  var RESPONSE_TIMEOUT_MS = 5e3;
  var MAX_COMMAND_ATTEMPTS = 3;
  var MAX_REFRESH_ATTEMPTS = 3;
  var NOTIFICATIONS_TIMEOUT_MS = 3e3;
  var BLUETOOTH_UNSUPPORTED = "Web Bluetooth is not supported by this browser";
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
    if (ans[0] !== req[0] || fc !== 3 && fc !== 16) {
      return ANSWER_COMPLETE;
    }
    if (fc !== req[1])
      return ANSWER_FOREIGN;
    if (fc === 3) {
      const registers = (req[4] << 8) + req[5];
      if (ans[2] !== registers * 2)
        return ANSWER_FOREIGN;
      return ans.length >= 5 + ans[2] ? ANSWER_COMPLETE : ANSWER_PARTIAL;
    }
    for (let i = 2; i < Math.min(ans.length, 6); i++) {
      if (ans[i] !== req[i])
        return ANSWER_FOREIGN;
    }
    return ans.length >= 8 ? ANSWER_COMPLETE : ANSWER_PARTIAL;
  }
  async function SendAndResponse(command) {
    if (command == null)
      return null;
    import_loglevel3.default.debug(">> " + buf2hex(command));
    btState2.response = null;
    btState2.stats["requests"]++;
    const startTime = (/* @__PURE__ */ new Date()).getTime();
    if (simulation) {
      btState2.response = fakeResponse(command);
      await sleep(5);
    } else {
      await btState2.charWrite.writeValueWithoutResponse(command);
      while (btState2.state === State2.METER_INITIALIZING || btState2.state === State2.BUSY) {
        if (btState2.response != null) {
          const status = checkAnswer(command, btState2.response);
          if (status === ANSWER_COMPLETE) break;
          if (status === ANSWER_FOREIGN) {
            import_loglevel3.default.warn("Ignoring an answer to another request: " + buf2hex(btState2.response));
            btState2.response = null;
          }
        }
        if ((/* @__PURE__ */ new Date()).getTime() - startTime > RESPONSE_TIMEOUT_MS) {
          throw new ModbusError("No answer from meter after " + RESPONSE_TIMEOUT_MS + " ms", 0);
        }
        await new Promise((resolve) => setTimeout(resolve, 35));
      }
    }
    const endTime = (/* @__PURE__ */ new Date()).getTime();
    const answer = btState2.response?.slice();
    btState2.response = null;
    if (logging) {
      const packet = { "request": buf2hex(command), "answer": buf2hex(answer) };
      let packets = window.localStorage.getItem("ModbusRTUtrace");
      if (packets == null) {
        packets = [];
      } else {
        packets = JSON.parse(packets);
      }
      packets.push(packet);
      window.localStorage.setItem("ModbusRTUtrace", JSON.stringify(packets));
    }
    btState2.stats["responseTime"] = Math.round((1 * btState2.stats["responseTime"] * (btState2.stats["responses"] % 500) + (endTime - startTime)) / (btState2.stats["responses"] % 500 + 1));
    btState2.stats["lastResponseTime"] = Math.round(endTime - startTime) + " ms";
    btState2.stats["responses"]++;
    return answer;
  }
  var senecaMSC = new SenecaMSC(SendAndResponse);
  var CONNECTION_STEPS = {
    [State2.NOT_CONNECTED]: State2.DEVICE_PAIRED,
    [State2.DEVICE_PAIRED]: State2.METER_INIT,
    [State2.METER_INIT]: State2.IDLE
  };
  async function stateMachine() {
    let nextAction;
    const DELAY_MS = simulation ? 20 : 750;
    const TIMEOUT_MS = simulation ? 1e3 : 3e4;
    btState2.started = true;
    import_loglevel3.default.debug("Current state:" + btState2.state);
    if (btState2.state === btState2.prev_state) {
      btState2.state_cpt++;
    } else {
      btState2.state_cpt = 0;
    }
    if (btState2.stopRequest) {
      btState2.state = State2.STOPPING;
    }
    import_loglevel3.default.debug("State:" + btState2.state);
    switch (btState2.state) {
      case State2.NOT_CONNECTED:
        if (simulation) {
          nextAction = fakePairDevice;
        } else {
          nextAction = btPairDevice;
        }
        break;
      case State2.CONNECTING:
        nextAction = void 0;
        break;
      case State2.DEVICE_PAIRED:
        if (simulation) {
          nextAction = fakeSubscribe;
        } else {
          nextAction = btSubscribe;
        }
        break;
      case State2.SUBSCRIBING:
        nextAction = void 0;
        if (btState2.state_cpt > Math.floor(TIMEOUT_MS / DELAY_MS)) {
          import_loglevel3.default.warn("Timeout in SUBSCRIBING");
          btState2.state = State2.DEVICE_PAIRED;
          btState2.state_cpt = 0;
        }
        break;
      case State2.METER_INIT:
        nextAction = meterInit;
        break;
      case State2.METER_INITIALIZING:
        nextAction = void 0;
        break;
      case State2.IDLE:
        if (btState2.command != null)
          nextAction = processCommand;
        else {
          nextAction = refresh;
        }
        break;
      case State2.ERROR:
        nextAction = disconnect;
        break;
      case State2.BUSY:
        nextAction = void 0;
        break;
      case State2.STOPPING:
        nextAction = disconnect;
        break;
      case State2.STOPPED:
        nextAction = void 0;
        break;
      default:
        break;
    }
    btState2.prev_state = btState2.state;
    const stateBefore = btState2.state;
    if (nextAction !== void 0) {
      const actionStart = Date.now();
      import_loglevel3.default.debug("	Executing:" + nextAction.name);
      try {
        await nextAction();
        import_loglevel3.default.debug("	" + nextAction.name + " took " + (Date.now() - actionStart) + " ms");
      } catch (e) {
        import_loglevel3.default.error("Exception in state machine", e);
      }
    }
    if (btState2.state !== State2.STOPPED) {
      const nextIsCommand = btState2.state === State2.IDLE && btState2.command != null && btState2.command !== failedCommand;
      const delay = CONNECTION_STEPS[stateBefore] === btState2.state || nextIsCommand ? 0 : DELAY_MS;
      pause(delay).then(() => stateMachine()).catch((err) => {
        import_loglevel3.default.error("State machine error:", err);
        btState2.state = State2.ERROR;
      });
    } else {
      import_loglevel3.default.debug("	Terminating State machine");
      btState2.started = false;
    }
  }
  function pause(ms) {
    return new Promise((resolve) => {
      let timer = null;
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
    if (endPause != null && btState2.state === State2.IDLE) {
      endPause();
    }
  }
  async function isInMeasurementMode(type) {
    if (!isMeasurement(type) || btState2.meter.mode !== Number(type)) {
      return false;
    }
    return await senecaMSC.getCurrentMode() === Number(type);
  }
  async function processCommand() {
    const command = btState2.command;
    try {
      let result;
      if (command == null) {
        return;
      }
      btState2.state = State2.BUSY;
      btState2.stats["commands"]++;
      import_loglevel3.default.info("		Executing command :" + command);
      const suspicious = isValid(command.type) ? validateSetpoints(command.type, command.setpoint, command.setpoint2) : "Unknown command type";
      if (suspicious != null) {
        import_loglevel3.default.warn("		Suspicious command: " + suspicious + " (" + command + ")");
      }
      let keepMode = false;
      if (!isLibrarySetting(command.type)) {
        keepMode = await isInMeasurementMode(command.type);
        if (!keepMode) {
          result = await senecaMSC.switchOff();
          if (result !== ResultCode3.SUCCESS) {
            throw new Error("Cannot switch meter off before command write!");
          }
        }
      }
      if (isGeneration(command.type) || isSetting(command.type) && Number(command.type) !== CommandType6.OFF) {
        result = await senecaMSC.writeSetpoints(command.type, command.setpoint, command.setpoint2);
        if (result !== ResultCode3.SUCCESS) {
          throw new Error("Failure to write setpoints!");
        }
        if (Number(command.type) === CommandType6.SET_ERROR_BEEP) {
          btState2.optionsChanged = true;
        }
      }
      if (!isSetting(command.type) && isValid(command.type) && Number(command.type) !== CommandType6.OFF) {
        result = keepMode ? await senecaMSC.keepMode(command.type) : await senecaMSC.changeMode(command.type);
        if (result !== ResultCode3.SUCCESS) {
          throw new Error("Failure to change meter mode!");
        }
      }
      import_loglevel3.default.debug("		Refreshing current state");
      let refreshed = false;
      for (let attempt = 0; attempt < MAX_REFRESH_ATTEMPTS && !refreshed; attempt++) {
        refreshed = await refresh();
      }
      if (!refreshed) {
        import_loglevel3.default.error("** cannot read the meter state after command: " + command);
        failCommand(command);
        return;
      }
      command.error = false;
      command.pending = false;
      if (btState2.command === command) {
        btState2.command = null;
      }
      failedCommand = null;
      btState2.state = State2.IDLE;
      import_loglevel3.default.debug("		Completed command executed");
    } catch (err) {
      import_loglevel3.default.error("** error while executing command: " + err);
      btState2.state = State2.METER_INIT;
      btState2.stats["exceptions"]++;
      if (err instanceof ModbusError)
        btState2.stats["modbus_errors"]++;
      if (failedCommand !== command) {
        failedCommand = command;
        failedAttempts = 0;
      }
      failedAttempts++;
      if (failedAttempts >= MAX_COMMAND_ATTEMPTS) {
        import_loglevel3.default.error("** command abandoned after " + failedAttempts + " attempts: " + command);
        failCommand(command);
      }
      return;
    }
  }
  function failCommand(command) {
    command.error = true;
    command.pending = false;
    if (btState2.command === command) {
      btState2.command = null;
    }
    failedCommand = null;
    failedAttempts = 0;
  }
  function getExpectedStateHex() {
    let stateHex = CommandType6.OFF.toString(16);
    if (isMeasurement(btState2.command?.type) || isGeneration(btState2.command?.type)) {
      stateHex = btState2.command.type.toString(16);
    }
    while (stateHex.length < 2)
      stateHex = "0" + stateHex;
    return stateHex;
  }
  function fakeResponse(command) {
    const commandHex = buf2hex(command);
    const forgedAnswers = {
      "19 03 00 64 00 01 c6 0d": "19 03 02 00" + getExpectedStateHex() + " $$$$",
      // Current state
      "default 03": "19 03 06 0001 0001 0001 $$$$"
      // default answer for FC3
    };
    forgedAnswers[buf2hex(makeMainFlagsRequest())] = "19 03 02 " + simulatedFlags.toString(16).padStart(4, "0") + " $$$$";
    const request = new DataView(command);
    if (request.byteLength >= 13 && request.getUint8(1) === 16 && request.getUint16(2, false) === MSCRegisters.CMD && request.getUint16(4, false) === 3 && request.getUint16(7, false) === 2) {
      const mask = request.getUint16(11, false) & 45087;
      simulatedFlags = request.getUint16(9, false) === 2 ? simulatedFlags & ~mask : simulatedFlags | mask;
    }
    let responseHex = forgedAnswers["default " + commandHex.split(" ")[1]];
    if (commandHex.split(" ")[1] === "10") {
      responseHex = commandHex.split(" ").slice(0, 6).join(" ") + " $$$$";
    }
    if (forgedAnswers[commandHex] !== void 0) {
      responseHex = forgedAnswers[commandHex];
    } else {
      const found = [];
      for (const trace of testTraces) {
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
      let crc = crc16(new Uint8Array(hex2buf(responseHex))).toString(16);
      while (crc.length < 4)
        crc = "0" + crc;
      responseHex = responseHex + crc.substring(2, 4) + crc.substring(0, 2);
    }
    import_loglevel3.default.debug("<< " + responseHex);
    return hex2buf(responseHex);
  }
  async function meterInit() {
    try {
      btState2.state = State2.METER_INITIALIZING;
      btState2.meter.serial = await senecaMSC.getSerialNumber();
      import_loglevel3.default.info("		Serial number:" + btState2.meter.serial);
      btState2.meter.firmware = await senecaMSC.getFirmwareVersion();
      import_loglevel3.default.info("		Firmware version:" + btState2.meter.firmware);
      btState2.meter.mode = await senecaMSC.getCurrentMode();
      import_loglevel3.default.debug("		Current mode:" + btState2.meter.mode);
      btState2.meter.battery = await senecaMSC.getBatteryVoltage();
      import_loglevel3.default.debug("		Battery (V):" + btState2.meter.battery);
      btState2.meter.errorBeep = await senecaMSC.getErrorBeep();
      import_loglevel3.default.debug("		Error beep:" + btState2.meter.errorBeep);
      btState2.state = State2.IDLE;
    } catch (err) {
      import_loglevel3.default.warn("Error while initializing meter :" + err);
      btState2.stats["exceptions"]++;
      btState2.state = State2.DEVICE_PAIRED;
      if (err instanceof ModbusError)
        btState2.stats["modbus_errors"]++;
    }
  }
  async function disconnect() {
    btState2.command = null;
    try {
      if (btState2.btDevice != null) {
        if (btState2.btDevice?.gatt?.connected) {
          import_loglevel3.default.warn("* Calling disconnect on btdevice");
          btState2.btDevice.removeEventListener("gattserverdisconnected", onDisconnected);
          btState2.btDevice.gatt.disconnect();
        }
      }
      btState2.btService = null;
    } catch {
    }
    btState2.state = State2.STOPPED;
  }
  async function onDisconnected() {
    import_loglevel3.default.warn("* GATT Server disconnected event, will try to reconnect *");
    btState2.btService = null;
    btState2.stats["GATT disconnects"]++;
    btState2.state = State2.DEVICE_PAIRED;
  }
  function arrayBufferConcat(...buffers) {
    let length = 0;
    for (const buffer of buffers) {
      length += buffer.byteLength;
    }
    const joined = new Uint8Array(length);
    let offset = 0;
    for (const buffer of buffers) {
      joined.set(new Uint8Array(buffer), offset);
      offset += buffer.byteLength;
    }
    return joined.buffer;
  }
  function handleNotifications(event) {
    const value = event.target.value;
    if (value != null) {
      const start = value.byteOffset ?? 0;
      const received = value.buffer.slice(start, start + (value.byteLength ?? value.buffer.byteLength));
      import_loglevel3.default.debug("<< " + buf2hex(received));
      if (btState2.response != null) {
        const MAX_RESPONSE_SIZE = 1024;
        const newSize = btState2.response.byteLength + received.byteLength;
        if (newSize > MAX_RESPONSE_SIZE) {
          import_loglevel3.default.warn("Response buffer too large, resetting");
          btState2.response = received;
        } else {
          btState2.response = arrayBufferConcat(btState2.response, received);
        }
      } else {
        btState2.response = received;
      }
    }
  }
  function describeError(err) {
    const name = err?.name && err.name !== "Error" ? err.name + ": " : "";
    return name + (err?.message ?? err);
  }
  function pairDevice() {
    return simulation ? fakePairDevice() : btPairDevice();
  }
  async function btPairDevice() {
    btState2.state = State2.CONNECTING;
    const forceSelection = btState2.options["forceDeviceSelection"];
    import_loglevel3.default.debug("btPairDevice(" + forceSelection + ")");
    btState2.lastError = "";
    try {
      const bt = typeof navigator !== "undefined" ? navigator.bluetooth : null;
      if (bt == null || typeof bt.requestDevice !== "function") {
        throw new Error(BLUETOOTH_UNSUPPORTED);
      }
      let device = null;
      if (typeof bt.getDevices === "function" && !forceSelection) {
        if (typeof bt.getAvailability === "function") {
          const availability = await bt.getAvailability();
          if (!availability) {
            import_loglevel3.default.error("Bluetooth not available in browser.");
            throw new Error("Browser does not provide bluetooth");
          }
        }
        const availableDevices = await bt.getDevices();
        availableDevices.forEach(function(dev) {
          import_loglevel3.default.debug("Found authorized device :" + dev.name);
          if (dev.name?.startsWith("MSC"))
            device = dev;
        });
        import_loglevel3.default.debug("navigator.bluetooth.getDevices()=" + device);
      }
      if (device == null) {
        device = await bt.requestDevice({
          acceptAllDevices: false,
          filters: [{ namePrefix: "MSC" }],
          optionalServices: [BlueToothMSC.ServiceUuid]
        });
      }
      btState2.btDevice = device;
      btState2.state = State2.DEVICE_PAIRED;
      import_loglevel3.default.info("Bluetooth device " + device.name + " connected.");
    } catch (err) {
      import_loglevel3.default.warn("** error while connecting: " + err.message);
      btState2.lastError = describeError(err);
      btState2.btService = null;
      if (btState2.charRead != null) {
        try {
          btState2.charRead.stopNotifications();
        } catch {
        }
      }
      btState2.charRead = null;
      btState2.charWrite = null;
      btState2.state = State2.ERROR;
      btState2.stats["exceptions"]++;
    }
  }
  async function fakePairDevice() {
    btState2.state = State2.CONNECTING;
    const forceSelection = btState2.options["forceDeviceSelection"];
    import_loglevel3.default.debug("fakePairDevice(" + forceSelection + ")");
    btState2.lastError = "";
    try {
      const device = { name: "FakeBTDevice", gatt: { connected: true } };
      btState2.btDevice = device;
      btState2.state = State2.DEVICE_PAIRED;
      import_loglevel3.default.info("Bluetooth device " + device.name + " connected.");
      await sleep(50);
    } catch (err) {
      import_loglevel3.default.warn("** error while connecting: " + err.message);
      btState2.btService = null;
      btState2.charRead = null;
      btState2.charWrite = null;
      btState2.state = State2.ERROR;
      btState2.stats["exceptions"]++;
    }
  }
  async function btSubscribe() {
    try {
      btState2.state = State2.SUBSCRIBING;
      btState2.stats["subcribes"]++;
      const device = btState2.btDevice;
      let server = null;
      if (!device?.gatt?.connected) {
        import_loglevel3.default.debug(`Connecting to GATT Server on ${device.name}...`);
        device.addEventListener("gattserverdisconnected", onDisconnected);
        try {
          if (btState2.btService?.connected) {
            btState2.btService.disconnect();
            btState2.btService = null;
            await sleep(100);
          }
        } catch {
        }
        server = await device.gatt.connect();
        import_loglevel3.default.debug("> Found GATT server");
      } else {
        import_loglevel3.default.debug("GATT already connected");
        server = device.gatt;
      }
      btState2.btService = await server.getPrimaryService(BlueToothMSC.ServiceUuid);
      if (btState2.btService == null)
        throw new Error("GATT Service request failed");
      import_loglevel3.default.debug("> Found Serial service");
      btState2.charWrite = await btState2.btService.getCharacteristic(BlueToothMSC.ModbusRequestUuid);
      import_loglevel3.default.debug("> Found write characteristic");
      btState2.charRead = await btState2.btService.getCharacteristic(BlueToothMSC.ModbusAnswerUuid);
      import_loglevel3.default.debug("> Found read characteristic");
      btState2.response = null;
      btState2.charRead.addEventListener("characteristicvaluechanged", handleNotifications);
      await Promise.race([btState2.charRead.startNotifications(), sleep(NOTIFICATIONS_TIMEOUT_MS)]);
      import_loglevel3.default.info("> Bluetooth interfaces ready.");
      btState2.stats["last_connect"] = (/* @__PURE__ */ new Date()).toISOString();
      btState2.lastError = "";
      btState2.state = State2.METER_INIT;
    } catch (err) {
      import_loglevel3.default.warn("** error while subscribing: " + err.message);
      btState2.lastError = describeError(err);
      if (btState2.charRead != null) {
        try {
          if (btState2.btDevice?.gatt?.connected) {
            btState2.charRead.stopNotifications();
          }
          btState2.btDevice?.gatt.disconnect();
        } catch {
        }
      }
      btState2.charRead = null;
      btState2.charWrite = null;
      btState2.state = State2.DEVICE_PAIRED;
      btState2.stats["exceptions"]++;
    }
  }
  async function fakeSubscribe() {
    try {
      btState2.state = State2.SUBSCRIBING;
      btState2.stats["subcribes"]++;
      const device = btState2.btDevice;
      if (!device?.gatt?.connected) {
        import_loglevel3.default.debug(`Connecting to GATT Server on ${device.name}...`);
        device["gatt"]["connected"] = true;
        import_loglevel3.default.debug("> Found GATT server");
      } else {
        import_loglevel3.default.debug("GATT already connected");
      }
      btState2.btService = {};
      import_loglevel3.default.debug("> Found Serial service");
      btState2.charWrite = {};
      import_loglevel3.default.debug("> Found write characteristic");
      btState2.charRead = {};
      import_loglevel3.default.debug("> Found read characteristic");
      btState2.response = null;
      import_loglevel3.default.info("> Bluetooth interfaces ready.");
      btState2.stats["last_connect"] = (/* @__PURE__ */ new Date()).toISOString();
      await sleep(10);
      btState2.state = State2.METER_INIT;
    } catch (err) {
      import_loglevel3.default.warn("** error while subscribing: " + err.message);
      btState2.charRead = null;
      btState2.charWrite = null;
      btState2.state = State2.DEVICE_PAIRED;
      btState2.stats["exceptions"]++;
    }
  }
  async function refresh() {
    btState2.state = State2.BUSY;
    try {
      const mode = await senecaMSC.getCurrentMode();
      if (mode !== CommandType6.NONE_UNKNOWN) {
        btState2.meter.mode = mode;
        if (btState2.meter.isGeneration()) {
          const setpoints = await senecaMSC.getSetpoints(btState2.meter.mode);
          btState2.lastSetpoint = setpoints;
        }
        if (btState2.meter.isMeasurement()) {
          const meas = await senecaMSC.getMeasures(btState2.meter.mode);
          btState2.lastMeasure = meas;
        }
      }
      if (!btState2.batteryRefreshCounter) {
        btState2.batteryRefreshCounter = 0;
      }
      btState2.batteryRefreshCounter++;
      if (btState2.batteryRefreshCounter >= 10) {
        btState2.meter.battery = await senecaMSC.getBatteryVoltage();
        import_loglevel3.default.debug("		Battery refreshed: " + btState2.meter.battery + "V");
        btState2.batteryRefreshCounter = 0;
        btState2.optionsChanged = true;
      }
      if (btState2.optionsChanged) {
        btState2.meter.errorBeep = await senecaMSC.getErrorBeep();
        import_loglevel3.default.debug("		Error beep refreshed: " + btState2.meter.errorBeep);
        btState2.optionsChanged = false;
      }
      import_loglevel3.default.debug("		Finished refreshing current state");
      btState2.state = State2.IDLE;
      return true;
    } catch (err) {
      import_loglevel3.default.warn("Error while refreshing measure" + err);
      btState2.state = State2.DEVICE_PAIRED;
      btState2.stats["exceptions"]++;
      if (err instanceof ModbusError)
        btState2.stats["modbus_errors"]++;
      return false;
    }
  }

  // meterPublicAPI.js
  var import_loglevel4 = __toESM(require_loglevel(), 1);
  var btState3 = btState;
  var State3 = State;
  async function GetState() {
    let ready;
    let initializing;
    switch (btState3.state) {
      // States requiring user input
      case State3.ERROR:
      case State3.STOPPED:
      case State3.NOT_CONNECTED:
        ready = false;
        initializing = false;
        break;
      case State3.BUSY:
      case State3.IDLE:
        ready = true;
        initializing = false;
        break;
      case State3.CONNECTING:
      case State3.DEVICE_PAIRED:
      case State3.METER_INIT:
      case State3.METER_INITIALIZING:
      case State3.SUBSCRIBING:
        initializing = true;
        ready = false;
        break;
      default:
        ready = false;
        initializing = false;
    }
    return {
      "lastSetpoint": btState3.lastSetpoint,
      "lastMeasure": btState3.lastMeasure,
      "deviceName": btState3.btDevice ? btState3.btDevice.name : "",
      "deviceSerial": btState3.meter?.serial,
      "deviceFirmware": btState3.meter?.firmware,
      "stats": btState3.stats,
      "deviceMode": btState3.meter?.mode,
      "status": btState3.state,
      "batteryLevel": btState3.meter?.battery,
      "errorBeep": btState3.meter?.errorBeep ?? null,
      "lastError": btState3.lastError ?? "",
      "ready": ready,
      "initializing": initializing
    };
  }
  async function GetStateJSON() {
    return JSON.stringify(await GetState());
  }
  async function ExecuteJSON(jsonCommand) {
    const command = JSON.parse(jsonCommand);
    const command2 = Command_default.CreateTwoSP(command.type, command.setpoint, command.setpoint2);
    return JSON.stringify(await Execute(command2));
  }
  async function SimpleExecuteJSON(jsonCommand) {
    const command = JSON.parse(jsonCommand);
    const command2 = Command_default.CreateTwoSP(command.type, command.setpoint, command.setpoint2);
    return JSON.stringify(await SimpleExecute(command2));
  }
  async function SimpleExecute(command) {
    const SIMPLE_EXECUTE_TIMEOUT_S = 5;
    const cr = new CommandResult_default();
    import_loglevel4.default.info("SimpleExecute called...");
    if (command == null) {
      cr.success = false;
      cr.message = "Invalid command";
      return cr;
    }
    command.pending = true;
    if (!btState3.started) {
      cr.success = false;
      cr.message = "Device is not paired";
      import_loglevel4.default.warn(cr.message);
      return cr;
    }
    if (btState3.command != null && btState3.command.pending) {
      cr.success = false;
      cr.message = "Another command is pending";
      import_loglevel4.default.warn(cr.message);
      return cr;
    }
    btState3.command = command;
    wakeForCommand();
    await waitForTimeout(() => !command.pending || btState3.state === State3.STOPPED, SIMPLE_EXECUTE_TIMEOUT_S);
    if (command.error || command.pending) {
      cr.success = false;
      cr.message = "Error while executing the command.";
      import_loglevel4.default.warn(cr.message);
      if (btState3.command === command) {
        btState3.command = null;
      }
      return cr;
    }
    if (isGeneration(command.type)) {
      cr.value = btState3.lastSetpoint["Value"];
      cr.unit = btState3.lastSetpoint["Unit"];
    } else if (isMeasurement(command.type)) {
      cr.value = btState3.lastMeasure["Value"];
      cr.unit = btState3.lastMeasure["Unit"];
      cr.secondary_value = btState3.lastMeasure["SecondaryValue"];
      cr.secondary_unit = btState3.lastMeasure["SecondaryUnit"];
    } else {
      cr.value = 0;
    }
    cr.success = true;
    cr.message = "Command executed successfully";
    return cr;
  }
  async function Execute(command) {
    import_loglevel4.default.info("Execute called...");
    if (command == null)
      return null;
    command.pending = true;
    let cpt = 0;
    while (btState3.command != null && btState3.command.pending && cpt < 300) {
      import_loglevel4.default.debug("Waiting for current command to complete...");
      await sleep(100);
      cpt++;
    }
    import_loglevel4.default.info("Setting new command :" + command);
    btState3.command = command;
    if (!btState3.started) {
      btState3.state = State3.NOT_CONNECTED;
      try {
        await stateMachine();
      } catch (err) {
        import_loglevel4.default.error("Failed to start state machine:", err);
        command.error = true;
        command.pending = false;
        return command;
      }
    } else {
      wakeForCommand();
    }
    await waitFor(() => !command.pending || btState3.state === State3.STOPPED);
    return command;
  }
  async function Pair(forceSelection = false) {
    import_loglevel4.default.info("Pair(" + forceSelection + ") called...");
    btState3.options["forceDeviceSelection"] = forceSelection;
    if (!btState3.started) {
      btState3.state = State3.NOT_CONNECTED;
      stateMachine().catch((err) => {
        import_loglevel4.default.error("State machine failed during pairing:", err);
        btState3.state = State3.ERROR;
      });
    } else if (btState3.state === State3.ERROR) {
      pairDevice();
    }
    await waitFor(() => btState3.state === State3.IDLE || btState3.state === State3.STOPPED);
    import_loglevel4.default.info("Pairing completed, state :", btState3.state);
    return btState3.state !== State3.STOPPED;
  }
  async function Stop() {
    import_loglevel4.default.info("Stop request received");
    btState3.stopRequest = true;
    await sleep(100);
    while (btState3.started || btState3.state !== State3.STOPPED && btState3.state !== State3.NOT_CONNECTED) {
      btState3.stopRequest = true;
      await sleep(100);
    }
    btState3.command = null;
    btState3.stopRequest = false;
    import_loglevel4.default.warn("Stopped on request.");
    return true;
  }

  // meterApi.js
  import_loglevel5.default.setLevel(import_loglevel5.default.levels.ERROR, true);
  var meterApi_default = {
    Stop,
    Pair,
    Execute,
    SimpleExecute,
    GetState,
    State,
    CommandType,
    Command: Command_default,
    Parse,
    log: import_loglevel5.default,
    GetStateJSON,
    ExecuteJSON,
    SimpleExecuteJSON,
    GetJsonTraces
  };
  return __toCommonJS(meterApi_exports);
})();
if (typeof module === "object" && module.exports) module.exports = MSC; else if (typeof define === "function" && define.amd) define([], function () { return MSC; });
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vbm9kZV9tb2R1bGVzL2xvZ2xldmVsL2xpYi9sb2dsZXZlbC5qcyIsICIuLi9tZXRlckFwaS5qcyIsICIuLi9jb25zdGFudHMuanMiLCAiLi4vdXRpbHMuanMiLCAiLi4vY2xhc3Nlcy9Db21tYW5kLmpzIiwgIi4uL2NsYXNzZXMvQ29tbWFuZFJlc3VsdC5qcyIsICIuLi9jbGFzc2VzL01ldGVyU3RhdGUuanMiLCAiLi4vY2xhc3Nlcy9BUElTdGF0ZS5qcyIsICIuLi9ibHVldG9vdGguanMiLCAiLi4vY2xhc3Nlcy9TZW5lY2FNU0MuanMiLCAiLi4vbW9kYnVzUnR1LmpzIiwgIi4uL3NlbmVjYU1vZGJ1cy5qcyIsICIuLi9tb2RidXNUZXN0RGF0YS5qcyIsICIuLi9tZXRlclB1YmxpY0FQSS5qcyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLypcbiogbG9nbGV2ZWwgLSBodHRwczovL2dpdGh1Yi5jb20vcGltdGVycnkvbG9nbGV2ZWxcbipcbiogQ29weXJpZ2h0IChjKSAyMDEzIFRpbSBQZXJyeVxuKiBMaWNlbnNlZCB1bmRlciB0aGUgTUlUIGxpY2Vuc2UuXG4qL1xuKGZ1bmN0aW9uIChyb290LCBkZWZpbml0aW9uKSB7XG4gICAgXCJ1c2Ugc3RyaWN0XCI7XG4gICAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgICAgICBkZWZpbmUoZGVmaW5pdGlvbik7XG4gICAgfSBlbHNlIGlmICh0eXBlb2YgbW9kdWxlID09PSAnb2JqZWN0JyAmJiBtb2R1bGUuZXhwb3J0cykge1xuICAgICAgICBtb2R1bGUuZXhwb3J0cyA9IGRlZmluaXRpb24oKTtcbiAgICB9IGVsc2Uge1xuICAgICAgICByb290LmxvZyA9IGRlZmluaXRpb24oKTtcbiAgICB9XG59KHRoaXMsIGZ1bmN0aW9uICgpIHtcbiAgICBcInVzZSBzdHJpY3RcIjtcblxuICAgIC8vIFNsaWdodGx5IGR1YmlvdXMgdHJpY2tzIHRvIGN1dCBkb3duIG1pbmltaXplZCBmaWxlIHNpemVcbiAgICB2YXIgbm9vcCA9IGZ1bmN0aW9uKCkge307XG4gICAgdmFyIHVuZGVmaW5lZFR5cGUgPSBcInVuZGVmaW5lZFwiO1xuICAgIHZhciBpc0lFID0gKHR5cGVvZiB3aW5kb3cgIT09IHVuZGVmaW5lZFR5cGUpICYmICh0eXBlb2Ygd2luZG93Lm5hdmlnYXRvciAhPT0gdW5kZWZpbmVkVHlwZSkgJiYgKFxuICAgICAgICAvVHJpZGVudFxcL3xNU0lFIC8udGVzdCh3aW5kb3cubmF2aWdhdG9yLnVzZXJBZ2VudClcbiAgICApO1xuXG4gICAgdmFyIGxvZ01ldGhvZHMgPSBbXG4gICAgICAgIFwidHJhY2VcIixcbiAgICAgICAgXCJkZWJ1Z1wiLFxuICAgICAgICBcImluZm9cIixcbiAgICAgICAgXCJ3YXJuXCIsXG4gICAgICAgIFwiZXJyb3JcIlxuICAgIF07XG5cbiAgICB2YXIgX2xvZ2dlcnNCeU5hbWUgPSB7fTtcbiAgICB2YXIgZGVmYXVsdExvZ2dlciA9IG51bGw7XG5cbiAgICAvLyBDcm9zcy1icm93c2VyIGJpbmQgZXF1aXZhbGVudCB0aGF0IHdvcmtzIGF0IGxlYXN0IGJhY2sgdG8gSUU2XG4gICAgZnVuY3Rpb24gYmluZE1ldGhvZChvYmosIG1ldGhvZE5hbWUpIHtcbiAgICAgICAgdmFyIG1ldGhvZCA9IG9ialttZXRob2ROYW1lXTtcbiAgICAgICAgaWYgKHR5cGVvZiBtZXRob2QuYmluZCA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgICAgcmV0dXJuIG1ldGhvZC5iaW5kKG9iaik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIHJldHVybiBGdW5jdGlvbi5wcm90b3R5cGUuYmluZC5jYWxsKG1ldGhvZCwgb2JqKTtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgICAgICAvLyBNaXNzaW5nIGJpbmQgc2hpbSBvciBJRTggKyBNb2Rlcm5penIsIGZhbGxiYWNrIHRvIHdyYXBwaW5nXG4gICAgICAgICAgICAgICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gRnVuY3Rpb24ucHJvdG90eXBlLmFwcGx5LmFwcGx5KG1ldGhvZCwgW29iaiwgYXJndW1lbnRzXSk7XG4gICAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRyYWNlKCkgZG9lc24ndCBwcmludCB0aGUgbWVzc2FnZSBpbiBJRSwgc28gZm9yIHRoYXQgY2FzZSB3ZSBuZWVkIHRvIHdyYXAgaXRcbiAgICBmdW5jdGlvbiB0cmFjZUZvcklFKCkge1xuICAgICAgICBpZiAoY29uc29sZS5sb2cpIHtcbiAgICAgICAgICAgIGlmIChjb25zb2xlLmxvZy5hcHBseSkge1xuICAgICAgICAgICAgICAgIGNvbnNvbGUubG9nLmFwcGx5KGNvbnNvbGUsIGFyZ3VtZW50cyk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIC8vIEluIG9sZCBJRSwgbmF0aXZlIGNvbnNvbGUgbWV0aG9kcyB0aGVtc2VsdmVzIGRvbid0IGhhdmUgYXBwbHkoKS5cbiAgICAgICAgICAgICAgICBGdW5jdGlvbi5wcm90b3R5cGUuYXBwbHkuYXBwbHkoY29uc29sZS5sb2csIFtjb25zb2xlLCBhcmd1bWVudHNdKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoY29uc29sZS50cmFjZSkgY29uc29sZS50cmFjZSgpO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIHRoZSBiZXN0IGxvZ2dpbmcgbWV0aG9kIHBvc3NpYmxlIGZvciB0aGlzIGVudlxuICAgIC8vIFdoZXJldmVyIHBvc3NpYmxlIHdlIHdhbnQgdG8gYmluZCwgbm90IHdyYXAsIHRvIHByZXNlcnZlIHN0YWNrIHRyYWNlc1xuICAgIGZ1bmN0aW9uIHJlYWxNZXRob2QobWV0aG9kTmFtZSkge1xuICAgICAgICBpZiAobWV0aG9kTmFtZSA9PT0gJ2RlYnVnJykge1xuICAgICAgICAgICAgbWV0aG9kTmFtZSA9ICdsb2cnO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHR5cGVvZiBjb25zb2xlID09PSB1bmRlZmluZWRUeXBlKSB7XG4gICAgICAgICAgICByZXR1cm4gZmFsc2U7IC8vIE5vIG1ldGhvZCBwb3NzaWJsZSwgZm9yIG5vdyAtIGZpeGVkIGxhdGVyIGJ5IGVuYWJsZUxvZ2dpbmdXaGVuQ29uc29sZUFycml2ZXNcbiAgICAgICAgfSBlbHNlIGlmIChtZXRob2ROYW1lID09PSAndHJhY2UnICYmIGlzSUUpIHtcbiAgICAgICAgICAgIHJldHVybiB0cmFjZUZvcklFO1xuICAgICAgICB9IGVsc2UgaWYgKGNvbnNvbGVbbWV0aG9kTmFtZV0gIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgcmV0dXJuIGJpbmRNZXRob2QoY29uc29sZSwgbWV0aG9kTmFtZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY29uc29sZS5sb2cgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgcmV0dXJuIGJpbmRNZXRob2QoY29uc29sZSwgJ2xvZycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcmV0dXJuIG5vb3A7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUaGVzZSBwcml2YXRlIGZ1bmN0aW9ucyBhbHdheXMgbmVlZCBgdGhpc2AgdG8gYmUgc2V0IHByb3Blcmx5XG5cbiAgICBmdW5jdGlvbiByZXBsYWNlTG9nZ2luZ01ldGhvZHMoKSB7XG4gICAgICAgIC8qanNoaW50IHZhbGlkdGhpczp0cnVlICovXG4gICAgICAgIHZhciBsZXZlbCA9IHRoaXMuZ2V0TGV2ZWwoKTtcblxuICAgICAgICAvLyBSZXBsYWNlIHRoZSBhY3R1YWwgbWV0aG9kcy5cbiAgICAgICAgZm9yICh2YXIgaSA9IDA7IGkgPCBsb2dNZXRob2RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICB2YXIgbWV0aG9kTmFtZSA9IGxvZ01ldGhvZHNbaV07XG4gICAgICAgICAgICB0aGlzW21ldGhvZE5hbWVdID0gKGkgPCBsZXZlbCkgP1xuICAgICAgICAgICAgICAgIG5vb3AgOlxuICAgICAgICAgICAgICAgIHRoaXMubWV0aG9kRmFjdG9yeShtZXRob2ROYW1lLCBsZXZlbCwgdGhpcy5uYW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIERlZmluZSBsb2cubG9nIGFzIGFuIGFsaWFzIGZvciBsb2cuZGVidWdcbiAgICAgICAgdGhpcy5sb2cgPSB0aGlzLmRlYnVnO1xuXG4gICAgICAgIC8vIFJldHVybiBhbnkgaW1wb3J0YW50IHdhcm5pbmdzLlxuICAgICAgICBpZiAodHlwZW9mIGNvbnNvbGUgPT09IHVuZGVmaW5lZFR5cGUgJiYgbGV2ZWwgPCB0aGlzLmxldmVscy5TSUxFTlQpIHtcbiAgICAgICAgICAgIHJldHVybiBcIk5vIGNvbnNvbGUgYXZhaWxhYmxlIGZvciBsb2dnaW5nXCI7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBJbiBvbGQgSUUgdmVyc2lvbnMsIHRoZSBjb25zb2xlIGlzbid0IHByZXNlbnQgdW50aWwgeW91IGZpcnN0IG9wZW4gaXQuXG4gICAgLy8gV2UgYnVpbGQgcmVhbE1ldGhvZCgpIHJlcGxhY2VtZW50cyBoZXJlIHRoYXQgcmVnZW5lcmF0ZSBsb2dnaW5nIG1ldGhvZHNcbiAgICBmdW5jdGlvbiBlbmFibGVMb2dnaW5nV2hlbkNvbnNvbGVBcnJpdmVzKG1ldGhvZE5hbWUpIHtcbiAgICAgICAgcmV0dXJuIGZ1bmN0aW9uICgpIHtcbiAgICAgICAgICAgIGlmICh0eXBlb2YgY29uc29sZSAhPT0gdW5kZWZpbmVkVHlwZSkge1xuICAgICAgICAgICAgICAgIHJlcGxhY2VMb2dnaW5nTWV0aG9kcy5jYWxsKHRoaXMpO1xuICAgICAgICAgICAgICAgIHRoaXNbbWV0aG9kTmFtZV0uYXBwbHkodGhpcywgYXJndW1lbnRzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBCeSBkZWZhdWx0LCB3ZSB1c2UgY2xvc2VseSBib3VuZCByZWFsIG1ldGhvZHMgd2hlcmV2ZXIgcG9zc2libGUsIGFuZFxuICAgIC8vIG90aGVyd2lzZSB3ZSB3YWl0IGZvciBhIGNvbnNvbGUgdG8gYXBwZWFyLCBhbmQgdGhlbiB0cnkgYWdhaW4uXG4gICAgZnVuY3Rpb24gZGVmYXVsdE1ldGhvZEZhY3RvcnkobWV0aG9kTmFtZSwgX2xldmVsLCBfbG9nZ2VyTmFtZSkge1xuICAgICAgICAvKmpzaGludCB2YWxpZHRoaXM6dHJ1ZSAqL1xuICAgICAgICByZXR1cm4gcmVhbE1ldGhvZChtZXRob2ROYW1lKSB8fFxuICAgICAgICAgICAgICAgZW5hYmxlTG9nZ2luZ1doZW5Db25zb2xlQXJyaXZlcy5hcHBseSh0aGlzLCBhcmd1bWVudHMpO1xuICAgIH1cblxuICAgIGZ1bmN0aW9uIExvZ2dlcihuYW1lLCBmYWN0b3J5KSB7XG4gICAgICAvLyBQcml2YXRlIGluc3RhbmNlIHZhcmlhYmxlcy5cbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIC8qKlxuICAgICAgICogVGhlIGxldmVsIGluaGVyaXRlZCBmcm9tIGEgcGFyZW50IGxvZ2dlciAob3IgYSBnbG9iYWwgZGVmYXVsdCkuIFdlXG4gICAgICAgKiBjYWNoZSB0aGlzIGhlcmUgcmF0aGVyIHRoYW4gZGVsZWdhdGluZyB0byB0aGUgcGFyZW50IHNvIHRoYXQgaXQgc3RheXNcbiAgICAgICAqIGluIHN5bmMgd2l0aCB0aGUgYWN0dWFsIGxvZ2dpbmcgbWV0aG9kcyB0aGF0IHdlIGhhdmUgaW5zdGFsbGVkICh0aGVcbiAgICAgICAqIHBhcmVudCBjb3VsZCBjaGFuZ2UgbGV2ZWxzIGJ1dCB3ZSBtaWdodCBub3QgaGF2ZSByZWJ1aWx0IHRoZSBsb2dnZXJzXG4gICAgICAgKiBpbiB0aGlzIGNoaWxkIHlldCkuXG4gICAgICAgKiBAdHlwZSB7bnVtYmVyfVxuICAgICAgICovXG4gICAgICB2YXIgaW5oZXJpdGVkTGV2ZWw7XG4gICAgICAvKipcbiAgICAgICAqIFRoZSBkZWZhdWx0IGxldmVsIGZvciB0aGlzIGxvZ2dlciwgaWYgYW55LiBJZiBzZXQsIHRoaXMgb3ZlcnJpZGVzXG4gICAgICAgKiBgaW5oZXJpdGVkTGV2ZWxgLlxuICAgICAgICogQHR5cGUge251bWJlcnxudWxsfVxuICAgICAgICovXG4gICAgICB2YXIgZGVmYXVsdExldmVsO1xuICAgICAgLyoqXG4gICAgICAgKiBBIHVzZXItc3BlY2lmaWMgbGV2ZWwgZm9yIHRoaXMgbG9nZ2VyLiBJZiBzZXQsIHRoaXMgb3ZlcnJpZGVzXG4gICAgICAgKiBgZGVmYXVsdExldmVsYC5cbiAgICAgICAqIEB0eXBlIHtudW1iZXJ8bnVsbH1cbiAgICAgICAqL1xuICAgICAgdmFyIHVzZXJMZXZlbDtcblxuICAgICAgdmFyIHN0b3JhZ2VLZXkgPSBcImxvZ2xldmVsXCI7XG4gICAgICBpZiAodHlwZW9mIG5hbWUgPT09IFwic3RyaW5nXCIpIHtcbiAgICAgICAgc3RvcmFnZUtleSArPSBcIjpcIiArIG5hbWU7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBuYW1lID09PSBcInN5bWJvbFwiKSB7XG4gICAgICAgIHN0b3JhZ2VLZXkgPSB1bmRlZmluZWQ7XG4gICAgICB9XG5cbiAgICAgIGZ1bmN0aW9uIHBlcnNpc3RMZXZlbElmUG9zc2libGUobGV2ZWxOdW0pIHtcbiAgICAgICAgICB2YXIgbGV2ZWxOYW1lID0gKGxvZ01ldGhvZHNbbGV2ZWxOdW1dIHx8ICdzaWxlbnQnKS50b1VwcGVyQ2FzZSgpO1xuXG4gICAgICAgICAgaWYgKHR5cGVvZiB3aW5kb3cgPT09IHVuZGVmaW5lZFR5cGUgfHwgIXN0b3JhZ2VLZXkpIHJldHVybjtcblxuICAgICAgICAgIC8vIFVzZSBsb2NhbFN0b3JhZ2UgaWYgYXZhaWxhYmxlXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgd2luZG93LmxvY2FsU3RvcmFnZVtzdG9yYWdlS2V5XSA9IGxldmVsTmFtZTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH0gY2F0Y2ggKGlnbm9yZSkge31cblxuICAgICAgICAgIC8vIFVzZSBzZXNzaW9uIGNvb2tpZSBhcyBmYWxsYmFja1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIHdpbmRvdy5kb2N1bWVudC5jb29raWUgPVxuICAgICAgICAgICAgICAgIGVuY29kZVVSSUNvbXBvbmVudChzdG9yYWdlS2V5KSArIFwiPVwiICsgbGV2ZWxOYW1lICsgXCI7XCI7XG4gICAgICAgICAgfSBjYXRjaCAoaWdub3JlKSB7fVxuICAgICAgfVxuXG4gICAgICBmdW5jdGlvbiBnZXRQZXJzaXN0ZWRMZXZlbCgpIHtcbiAgICAgICAgICB2YXIgc3RvcmVkTGV2ZWw7XG5cbiAgICAgICAgICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gdW5kZWZpbmVkVHlwZSB8fCAhc3RvcmFnZUtleSkgcmV0dXJuO1xuXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgc3RvcmVkTGV2ZWwgPSB3aW5kb3cubG9jYWxTdG9yYWdlW3N0b3JhZ2VLZXldO1xuICAgICAgICAgIH0gY2F0Y2ggKGlnbm9yZSkge31cblxuICAgICAgICAgIC8vIEZhbGxiYWNrIHRvIGNvb2tpZXMgaWYgbG9jYWwgc3RvcmFnZSBnaXZlcyB1cyBub3RoaW5nXG4gICAgICAgICAgaWYgKHR5cGVvZiBzdG9yZWRMZXZlbCA9PT0gdW5kZWZpbmVkVHlwZSkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgICAgdmFyIGNvb2tpZSA9IHdpbmRvdy5kb2N1bWVudC5jb29raWU7XG4gICAgICAgICAgICAgICAgICB2YXIgY29va2llTmFtZSA9IGVuY29kZVVSSUNvbXBvbmVudChzdG9yYWdlS2V5KTtcbiAgICAgICAgICAgICAgICAgIHZhciBsb2NhdGlvbiA9IGNvb2tpZS5pbmRleE9mKGNvb2tpZU5hbWUgKyBcIj1cIik7XG4gICAgICAgICAgICAgICAgICBpZiAobG9jYXRpb24gIT09IC0xKSB7XG4gICAgICAgICAgICAgICAgICAgICAgc3RvcmVkTGV2ZWwgPSAvXihbXjtdKykvLmV4ZWMoXG4gICAgICAgICAgICAgICAgICAgICAgICAgIGNvb2tpZS5zbGljZShsb2NhdGlvbiArIGNvb2tpZU5hbWUubGVuZ3RoICsgMSlcbiAgICAgICAgICAgICAgICAgICAgICApWzFdO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9IGNhdGNoIChpZ25vcmUpIHt9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgdGhlIHN0b3JlZCBsZXZlbCBpcyBub3QgdmFsaWQsIHRyZWF0IGl0IGFzIGlmIG5vdGhpbmcgd2FzIHN0b3JlZC5cbiAgICAgICAgICBpZiAoc2VsZi5sZXZlbHNbc3RvcmVkTGV2ZWxdID09PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgICAgc3RvcmVkTGV2ZWwgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgcmV0dXJuIHN0b3JlZExldmVsO1xuICAgICAgfVxuXG4gICAgICBmdW5jdGlvbiBjbGVhclBlcnNpc3RlZExldmVsKCkge1xuICAgICAgICAgIGlmICh0eXBlb2Ygd2luZG93ID09PSB1bmRlZmluZWRUeXBlIHx8ICFzdG9yYWdlS2V5KSByZXR1cm47XG5cbiAgICAgICAgICAvLyBVc2UgbG9jYWxTdG9yYWdlIGlmIGF2YWlsYWJsZVxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2UucmVtb3ZlSXRlbShzdG9yYWdlS2V5KTtcbiAgICAgICAgICB9IGNhdGNoIChpZ25vcmUpIHt9XG5cbiAgICAgICAgICAvLyBVc2Ugc2Vzc2lvbiBjb29raWUgYXMgZmFsbGJhY2tcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICB3aW5kb3cuZG9jdW1lbnQuY29va2llID1cbiAgICAgICAgICAgICAgICBlbmNvZGVVUklDb21wb25lbnQoc3RvcmFnZUtleSkgKyBcIj07IGV4cGlyZXM9VGh1LCAwMSBKYW4gMTk3MCAwMDowMDowMCBVVENcIjtcbiAgICAgICAgICB9IGNhdGNoIChpZ25vcmUpIHt9XG4gICAgICB9XG5cbiAgICAgIGZ1bmN0aW9uIG5vcm1hbGl6ZUxldmVsKGlucHV0KSB7XG4gICAgICAgICAgdmFyIGxldmVsID0gaW5wdXQ7XG4gICAgICAgICAgaWYgKHR5cGVvZiBsZXZlbCA9PT0gXCJzdHJpbmdcIiAmJiBzZWxmLmxldmVsc1tsZXZlbC50b1VwcGVyQ2FzZSgpXSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgICAgICAgIGxldmVsID0gc2VsZi5sZXZlbHNbbGV2ZWwudG9VcHBlckNhc2UoKV07XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICh0eXBlb2YgbGV2ZWwgPT09IFwibnVtYmVyXCIgJiYgbGV2ZWwgPj0gMCAmJiBsZXZlbCA8PSBzZWxmLmxldmVscy5TSUxFTlQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIGxldmVsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHRocm93IG5ldyBUeXBlRXJyb3IoXCJsb2cuc2V0TGV2ZWwoKSBjYWxsZWQgd2l0aCBpbnZhbGlkIGxldmVsOiBcIiArIGlucHV0KTtcbiAgICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8qXG4gICAgICAgKlxuICAgICAgICogUHVibGljIGxvZ2dlciBBUEkgLSBzZWUgaHR0cHM6Ly9naXRodWIuY29tL3BpbXRlcnJ5L2xvZ2xldmVsIGZvciBkZXRhaWxzXG4gICAgICAgKlxuICAgICAgICovXG5cbiAgICAgIHNlbGYubmFtZSA9IG5hbWU7XG5cbiAgICAgIHNlbGYubGV2ZWxzID0geyBcIlRSQUNFXCI6IDAsIFwiREVCVUdcIjogMSwgXCJJTkZPXCI6IDIsIFwiV0FSTlwiOiAzLFxuICAgICAgICAgIFwiRVJST1JcIjogNCwgXCJTSUxFTlRcIjogNX07XG5cbiAgICAgIHNlbGYubWV0aG9kRmFjdG9yeSA9IGZhY3RvcnkgfHwgZGVmYXVsdE1ldGhvZEZhY3Rvcnk7XG5cbiAgICAgIHNlbGYuZ2V0TGV2ZWwgPSBmdW5jdGlvbiAoKSB7XG4gICAgICAgICAgaWYgKHVzZXJMZXZlbCAhPSBudWxsKSB7XG4gICAgICAgICAgICByZXR1cm4gdXNlckxldmVsO1xuICAgICAgICAgIH0gZWxzZSBpZiAoZGVmYXVsdExldmVsICE9IG51bGwpIHtcbiAgICAgICAgICAgIHJldHVybiBkZWZhdWx0TGV2ZWw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBpbmhlcml0ZWRMZXZlbDtcbiAgICAgICAgICB9XG4gICAgICB9O1xuXG4gICAgICBzZWxmLnNldExldmVsID0gZnVuY3Rpb24gKGxldmVsLCBwZXJzaXN0KSB7XG4gICAgICAgICAgdXNlckxldmVsID0gbm9ybWFsaXplTGV2ZWwobGV2ZWwpO1xuICAgICAgICAgIGlmIChwZXJzaXN0ICE9PSBmYWxzZSkgeyAgLy8gZGVmYXVsdHMgdG8gdHJ1ZVxuICAgICAgICAgICAgICBwZXJzaXN0TGV2ZWxJZlBvc3NpYmxlKHVzZXJMZXZlbCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gTk9URTogaW4gdjIsIHRoaXMgc2hvdWxkIGNhbGwgcmVidWlsZCgpLCB3aGljaCB1cGRhdGVzIGNoaWxkcmVuLlxuICAgICAgICAgIHJldHVybiByZXBsYWNlTG9nZ2luZ01ldGhvZHMuY2FsbChzZWxmKTtcbiAgICAgIH07XG5cbiAgICAgIHNlbGYuc2V0RGVmYXVsdExldmVsID0gZnVuY3Rpb24gKGxldmVsKSB7XG4gICAgICAgICAgZGVmYXVsdExldmVsID0gbm9ybWFsaXplTGV2ZWwobGV2ZWwpO1xuICAgICAgICAgIGlmICghZ2V0UGVyc2lzdGVkTGV2ZWwoKSkge1xuICAgICAgICAgICAgICBzZWxmLnNldExldmVsKGxldmVsLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgfTtcblxuICAgICAgc2VsZi5yZXNldExldmVsID0gZnVuY3Rpb24gKCkge1xuICAgICAgICAgIHVzZXJMZXZlbCA9IG51bGw7XG4gICAgICAgICAgY2xlYXJQZXJzaXN0ZWRMZXZlbCgpO1xuICAgICAgICAgIHJlcGxhY2VMb2dnaW5nTWV0aG9kcy5jYWxsKHNlbGYpO1xuICAgICAgfTtcblxuICAgICAgc2VsZi5lbmFibGVBbGwgPSBmdW5jdGlvbihwZXJzaXN0KSB7XG4gICAgICAgICAgc2VsZi5zZXRMZXZlbChzZWxmLmxldmVscy5UUkFDRSwgcGVyc2lzdCk7XG4gICAgICB9O1xuXG4gICAgICBzZWxmLmRpc2FibGVBbGwgPSBmdW5jdGlvbihwZXJzaXN0KSB7XG4gICAgICAgICAgc2VsZi5zZXRMZXZlbChzZWxmLmxldmVscy5TSUxFTlQsIHBlcnNpc3QpO1xuICAgICAgfTtcblxuICAgICAgc2VsZi5yZWJ1aWxkID0gZnVuY3Rpb24gKCkge1xuICAgICAgICAgIGlmIChkZWZhdWx0TG9nZ2VyICE9PSBzZWxmKSB7XG4gICAgICAgICAgICAgIGluaGVyaXRlZExldmVsID0gbm9ybWFsaXplTGV2ZWwoZGVmYXVsdExvZ2dlci5nZXRMZXZlbCgpKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmVwbGFjZUxvZ2dpbmdNZXRob2RzLmNhbGwoc2VsZik7XG5cbiAgICAgICAgICBpZiAoZGVmYXVsdExvZ2dlciA9PT0gc2VsZikge1xuICAgICAgICAgICAgICBmb3IgKHZhciBjaGlsZE5hbWUgaW4gX2xvZ2dlcnNCeU5hbWUpIHtcbiAgICAgICAgICAgICAgICBfbG9nZ2Vyc0J5TmFtZVtjaGlsZE5hbWVdLnJlYnVpbGQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgIH07XG5cbiAgICAgIC8vIEluaXRpYWxpemUgYWxsIHRoZSBpbnRlcm5hbCBsZXZlbHMuXG4gICAgICBpbmhlcml0ZWRMZXZlbCA9IG5vcm1hbGl6ZUxldmVsKFxuICAgICAgICAgIGRlZmF1bHRMb2dnZXIgPyBkZWZhdWx0TG9nZ2VyLmdldExldmVsKCkgOiBcIldBUk5cIlxuICAgICAgKTtcbiAgICAgIHZhciBpbml0aWFsTGV2ZWwgPSBnZXRQZXJzaXN0ZWRMZXZlbCgpO1xuICAgICAgaWYgKGluaXRpYWxMZXZlbCAhPSBudWxsKSB7XG4gICAgICAgICAgdXNlckxldmVsID0gbm9ybWFsaXplTGV2ZWwoaW5pdGlhbExldmVsKTtcbiAgICAgIH1cbiAgICAgIHJlcGxhY2VMb2dnaW5nTWV0aG9kcy5jYWxsKHNlbGYpO1xuICAgIH1cblxuICAgIC8qXG4gICAgICpcbiAgICAgKiBUb3AtbGV2ZWwgQVBJXG4gICAgICpcbiAgICAgKi9cblxuICAgIGRlZmF1bHRMb2dnZXIgPSBuZXcgTG9nZ2VyKCk7XG5cbiAgICBkZWZhdWx0TG9nZ2VyLmdldExvZ2dlciA9IGZ1bmN0aW9uIGdldExvZ2dlcihuYW1lKSB7XG4gICAgICAgIGlmICgodHlwZW9mIG5hbWUgIT09IFwic3ltYm9sXCIgJiYgdHlwZW9mIG5hbWUgIT09IFwic3RyaW5nXCIpIHx8IG5hbWUgPT09IFwiXCIpIHtcbiAgICAgICAgICAgIHRocm93IG5ldyBUeXBlRXJyb3IoXCJZb3UgbXVzdCBzdXBwbHkgYSBuYW1lIHdoZW4gY3JlYXRpbmcgYSBsb2dnZXIuXCIpO1xuICAgICAgICB9XG5cbiAgICAgICAgdmFyIGxvZ2dlciA9IF9sb2dnZXJzQnlOYW1lW25hbWVdO1xuICAgICAgICBpZiAoIWxvZ2dlcikge1xuICAgICAgICAgICAgbG9nZ2VyID0gX2xvZ2dlcnNCeU5hbWVbbmFtZV0gPSBuZXcgTG9nZ2VyKFxuICAgICAgICAgICAgICAgIG5hbWUsXG4gICAgICAgICAgICAgICAgZGVmYXVsdExvZ2dlci5tZXRob2RGYWN0b3J5XG4gICAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBsb2dnZXI7XG4gICAgfTtcblxuICAgIC8vIEdyYWIgdGhlIGN1cnJlbnQgZ2xvYmFsIGxvZyB2YXJpYWJsZSBpbiBjYXNlIG9mIG92ZXJ3cml0ZVxuICAgIHZhciBfbG9nID0gKHR5cGVvZiB3aW5kb3cgIT09IHVuZGVmaW5lZFR5cGUpID8gd2luZG93LmxvZyA6IHVuZGVmaW5lZDtcbiAgICBkZWZhdWx0TG9nZ2VyLm5vQ29uZmxpY3QgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB3aW5kb3cgIT09IHVuZGVmaW5lZFR5cGUgJiZcbiAgICAgICAgICAgICAgIHdpbmRvdy5sb2cgPT09IGRlZmF1bHRMb2dnZXIpIHtcbiAgICAgICAgICAgIHdpbmRvdy5sb2cgPSBfbG9nO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGRlZmF1bHRMb2dnZXI7XG4gICAgfTtcblxuICAgIGRlZmF1bHRMb2dnZXIuZ2V0TG9nZ2VycyA9IGZ1bmN0aW9uIGdldExvZ2dlcnMoKSB7XG4gICAgICAgIHJldHVybiBfbG9nZ2Vyc0J5TmFtZTtcbiAgICB9O1xuXG4gICAgLy8gRVM2IGRlZmF1bHQgZXhwb3J0LCBmb3IgY29tcGF0aWJpbGl0eVxuICAgIGRlZmF1bHRMb2dnZXJbJ2RlZmF1bHQnXSA9IGRlZmF1bHRMb2dnZXI7XG5cbiAgICByZXR1cm4gZGVmYXVsdExvZ2dlcjtcbn0pKTtcbiIsICJpbXBvcnQgbG9nIGZyb20gXCJsb2dsZXZlbFwiO1xyXG5pbXBvcnQgeyBTdGF0ZSwgQ29tbWFuZFR5cGUgfSBmcm9tIFwiLi9jb25zdGFudHMuanNcIjtcclxuaW1wb3J0IHsgUGFyc2UgfSBmcm9tIFwiLi91dGlscy5qc1wiO1xyXG5pbXBvcnQgQ29tbWFuZCBmcm9tIFwiLi9jbGFzc2VzL0NvbW1hbmQuanNcIjtcclxuaW1wb3J0IHsgU3RvcCwgUGFpciwgRXhlY3V0ZSwgRXhlY3V0ZUpTT04sIFNpbXBsZUV4ZWN1dGUsIFNpbXBsZUV4ZWN1dGVKU09OLCBHZXRTdGF0ZSwgR2V0U3RhdGVKU09OIH0gZnJvbSBcIi4vbWV0ZXJQdWJsaWNBUEkuanNcIjtcclxuaW1wb3J0IHsgR2V0SnNvblRyYWNlcyB9IGZyb20gXCIuL21vZGJ1c1Rlc3REYXRhLmpzXCI7XHJcblxyXG5sb2cuc2V0TGV2ZWwobG9nLmxldmVscy5FUlJPUiwgdHJ1ZSk7XHJcblxyXG5leHBvcnQge1xyXG5cdFN0b3AsIFBhaXIsIEV4ZWN1dGUsIFNpbXBsZUV4ZWN1dGUsIEdldFN0YXRlLCBTdGF0ZSwgQ29tbWFuZFR5cGUsIENvbW1hbmQsIFBhcnNlLCBsb2csXHJcblx0R2V0U3RhdGVKU09OLCBFeGVjdXRlSlNPTiwgU2ltcGxlRXhlY3V0ZUpTT04sIEdldEpzb25UcmFjZXNcclxufTtcclxuXHJcbi8vIFRoZSBzYW1lIEFQSSBhcyBvbmUgb2JqZWN0IDogYGltcG9ydCBNU0MgZnJvbSBcImJ0LXNlbmVjYS1tc2NcImBcclxuZXhwb3J0IGRlZmF1bHQge1xyXG5cdFN0b3AsIFBhaXIsIEV4ZWN1dGUsIFNpbXBsZUV4ZWN1dGUsIEdldFN0YXRlLCBTdGF0ZSwgQ29tbWFuZFR5cGUsIENvbW1hbmQsIFBhcnNlLCBsb2csXHJcblx0R2V0U3RhdGVKU09OLCBFeGVjdXRlSlNPTiwgU2ltcGxlRXhlY3V0ZUpTT04sIEdldEpzb25UcmFjZXNcclxufTtcclxuIiwgIi8qKlxyXG4gKiBDb21tYW5kIHR5cGUsIGFrYSBtb2RlIHZhbHVlIHRvIGJlIHdyaXR0ZW4gaW50byBNU0MgY3VycmVudCBzdGF0ZSByZWdpc3RlclxyXG4gKiAqL1xyXG5jb25zdCBDb21tYW5kVHlwZSA9IC8qKiBAdHlwZSB7Y29uc3R9ICovICh7XHJcblx0Tk9ORV9VTktOT1dOOiAwLCAvKioqIE1FQVNVUklORyBGRUFUVVJFUyBBRlRFUiBUSElTIFBPSU5UICoqKioqKiovXHJcblx0bUFfcGFzc2l2ZTogMSxcclxuXHRtQV9hY3RpdmU6IDIsXHJcblx0VjogMyxcclxuXHRtVjogNCxcclxuXHRUSEVSTU9fSjogNSwgLy8gVGVybW9jb3BwaWVcclxuXHRUSEVSTU9fSzogNixcclxuXHRUSEVSTU9fVDogNyxcclxuXHRUSEVSTU9fRTogOCxcclxuXHRUSEVSTU9fTDogOSxcclxuXHRUSEVSTU9fTjogMTAsXHJcblx0VEhFUk1PX1I6IDExLFxyXG5cdFRIRVJNT19TOiAxMixcclxuXHRUSEVSTU9fQjogMTMsXHJcblx0UFQxMDBfMlc6IDE0LCAvLyBSVEQgMiBmaWxpXHJcblx0UFQxMDBfM1c6IDE1LFxyXG5cdFBUMTAwXzRXOiAxNixcclxuXHRQVDUwMF8yVzogMTcsXHJcblx0UFQ1MDBfM1c6IDE4LFxyXG5cdFBUNTAwXzRXOiAxOSxcclxuXHRQVDEwMDBfMlc6IDIwLFxyXG5cdFBUMTAwMF8zVzogMjEsXHJcblx0UFQxMDAwXzRXOiAyMixcclxuXHRDdTUwXzJXOiAyMyxcclxuXHRDdTUwXzNXOiAyNCxcclxuXHRDdTUwXzRXOiAyNSxcclxuXHRDdTEwMF8yVzogMjYsXHJcblx0Q3UxMDBfM1c6IDI3LFxyXG5cdEN1MTAwXzRXOiAyOCxcclxuXHROaTEwMF8yVzogMjksXHJcblx0TmkxMDBfM1c6IDMwLFxyXG5cdE5pMTAwXzRXOiAzMSxcclxuXHROaTEyMF8yVzogMzIsXHJcblx0TmkxMjBfM1c6IDMzLFxyXG5cdE5pMTIwXzRXOiAzNCxcclxuXHRMb2FkQ2VsbDogMzUsICAgLy8gQ2VsbGUgZGkgY2FyaWNvXHJcblx0RnJlcXVlbmN5OiAzNiwgIC8vIEZyZXF1ZW56YVxyXG5cdFB1bHNlVHJhaW46IDM3LCAvLyBDb250ZWdnaW8gaW1wdWxzaVxyXG5cdFJFU0VSVkVEOiAzOCxcclxuXHRSRVNFUlZFRF8yOiA0MCxcclxuXHRDb250aW51aXR5OiA0MSxcclxuXHRPRkY6IDEwMCwgLy8gKioqKioqKioqIEdFTkVSQVRJT04gQUZURVIgVEhJUyBQT0lOVCAqKioqKioqKioqKioqKioqKi9cclxuXHRHRU5fbUFfcGFzc2l2ZTogMTAxLFxyXG5cdEdFTl9tQV9hY3RpdmU6IDEwMixcclxuXHRHRU5fVjogMTAzLFxyXG5cdEdFTl9tVjogMTA0LFxyXG5cdEdFTl9USEVSTU9fSjogMTA1LFxyXG5cdEdFTl9USEVSTU9fSzogMTA2LFxyXG5cdEdFTl9USEVSTU9fVDogMTA3LFxyXG5cdEdFTl9USEVSTU9fRTogMTA4LFxyXG5cdEdFTl9USEVSTU9fTDogMTA5LFxyXG5cdEdFTl9USEVSTU9fTjogMTEwLFxyXG5cdEdFTl9USEVSTU9fUjogMTExLFxyXG5cdEdFTl9USEVSTU9fUzogMTEyLFxyXG5cdEdFTl9USEVSTU9fQjogMTEzLFxyXG5cdEdFTl9QVDEwMF8yVzogMTE0LFxyXG5cdEdFTl9QVDUwMF8yVzogMTE3LFxyXG5cdEdFTl9QVDEwMDBfMlc6IDEyMCxcclxuXHRHRU5fQ3U1MF8yVzogMTIzLFxyXG5cdEdFTl9DdTEwMF8yVzogMTI2LFxyXG5cdEdFTl9OaTEwMF8yVzogMTI5LFxyXG5cdEdFTl9OaTEyMF8yVzogMTMyLFxyXG5cdEdFTl9Mb2FkQ2VsbDogMTM1LFxyXG5cdEdFTl9GcmVxdWVuY3k6IDEzNixcclxuXHRHRU5fUHVsc2VUcmFpbjogMTM3LFxyXG5cdEdFTl9SRVNFUlZFRDogMTM4LFxyXG5cdC8vIFNwZWNpYWwgc2V0dGluZ3MgYmVsb3cgdGhpcyBwb2ludHNcclxuXHRTRVRUSU5HX1JFU0VSVkVEOiAxMDAwLFxyXG5cdFNFVF9VVGhyZXNob2xkX0Y6IDEwMDEsXHJcblx0U0VUX1NlbnNpdGl2aXR5X3VTOiAxMDAyLFxyXG5cdFNFVF9Db2xkSnVuY3Rpb246IDEwMDMsXHJcblx0U0VUX1Vsb3c6IDEwMDQsXHJcblx0U0VUX1VoaWdoOiAxMDA1LFxyXG5cdFNFVF9TaHV0ZG93bkRlbGF5OiAxMDA2LFxyXG5cdFNFVF9Db250aW51aXR5VGhyZXNob2xkOiAxMDA3LCAvLyBMaWJyYXJ5IHNldHRpbmcsIG5vdGhpbmcgaXMgd3JpdHRlbiB0byB0aGUgbWV0ZXJcclxuXHRTRVRfRVJST1JfQkVFUDogMTAwOCAvLyAxID0gdGhlIG1ldGVyIGJlZXBzIG9uIGEgbWVhc3VyZW1lbnQgZXJyb3IsIDAgPSBtdXRlZFxyXG59KTtcclxuXHJcbmNvbnN0IENvbnRpbnVpdHlJbXBsID0gQ29tbWFuZFR5cGUuQ3U1MF8yVztcclxuY29uc3QgQ29udGludWl0eVRocmVzaG9sZE9obXMgPSA3NTsgLy8gRGVmYXVsdCB2YWx1ZSwgc2VlIFNFVF9Db250aW51aXR5VGhyZXNob2xkXHJcblxyXG4vKlxyXG4gKiBJbnRlcm5hbCBzdGF0ZSBtYWNoaW5lIGRlc2NyaXB0aW9uc1xyXG4gKi9cclxuY29uc3QgU3RhdGUgPSAvKiogQHR5cGUge2NvbnN0fSAqLyAoe1xyXG5cdE5PVF9DT05ORUNURUQ6IFwiTm90IGNvbm5lY3RlZFwiLFxyXG5cdENPTk5FQ1RJTkc6IFwiQmx1ZXRvb3RoIGRldmljZSBwYWlyaW5nLi4uXCIsXHJcblx0REVWSUNFX1BBSVJFRDogXCJEZXZpY2UgcGFpcmVkXCIsXHJcblx0U1VCU0NSSUJJTkc6IFwiQmx1ZXRvb3RoIGludGVyZmFjZXMgY29ubmVjdGluZy4uLlwiLFxyXG5cdElETEU6IFwiSWRsZVwiLFxyXG5cdEJVU1k6IFwiQnVzeVwiLFxyXG5cdEVSUk9SOiBcIkVycm9yXCIsXHJcblx0U1RPUFBJTkc6IFwiQ2xvc2luZyBCVCBpbnRlcmZhY2VzLi4uXCIsXHJcblx0U1RPUFBFRDogXCJTdG9wcGVkXCIsXHJcblx0TUVURVJfSU5JVDogXCJNZXRlciBjb25uZWN0ZWRcIixcclxuXHRNRVRFUl9JTklUSUFMSVpJTkc6IFwiUmVhZGluZyBtZXRlciBzdGF0ZS4uLlwiXHJcbn0pO1xyXG5cclxuY29uc3QgUmVzdWx0Q29kZSA9IC8qKiBAdHlwZSB7Y29uc3R9ICovICh7XHJcblx0RkFJTEVEX05PX1JFVFJZOiAxLFxyXG5cdEZBSUxFRF9TSE9VTERfUkVUUlk6IDIsXHJcblx0U1VDQ0VTUzogMFxyXG59KTtcclxuXHJcblxyXG5jb25zdCBNQVhfVV9HRU4gPSAyNy4wOyAvLyBtYXhpbXVtIHZvbHRhZ2UgXHJcblxyXG5leHBvcnQge1N0YXRlLCBDb21tYW5kVHlwZSwgUmVzdWx0Q29kZSwgTUFYX1VfR0VOLCBDb250aW51aXR5SW1wbCwgQ29udGludWl0eVRocmVzaG9sZE9obXN9O1xyXG4iLCAiaW1wb3J0ICogYXMgY29uc3RhbnRzIGZyb20gXCIuL2NvbnN0YW50cy5qc1wiO1xyXG5jb25zdCBDb21tYW5kVHlwZSA9IGNvbnN0YW50cy5Db21tYW5kVHlwZTtcclxuXHJcbmNvbnN0IHNsZWVwID0gbXMgPT4gbmV3IFByb21pc2UociA9PiBzZXRUaW1lb3V0KHIsIG1zKSk7XHJcbmNvbnN0IHdhaXRGb3IgPSBhc3luYyBmdW5jdGlvbiB3YWl0Rm9yKGYpIHtcclxuXHR3aGlsZSAoIWYoKSkgYXdhaXQgc2xlZXAoMTAwICsgTWF0aC5yYW5kb20oKSAqIDI1KTtcclxuXHRyZXR1cm4gZigpO1xyXG59O1xyXG5cclxuY29uc3Qgd2FpdEZvclRpbWVvdXQgPSBhc3luYyBmdW5jdGlvbiB3YWl0Rm9yKGYsIHRpbWVvdXRTZWMpIHtcclxuXHRsZXQgdG90YWxUaW1lTXMgPSAwO1xyXG5cdHdoaWxlICghZigpICYmIHRvdGFsVGltZU1zIDwgdGltZW91dFNlYyAqIDEwMDApIHtcclxuXHRcdGNvbnN0IGRlbGF5TXMgPSAxMDAgKyBNYXRoLnJhbmRvbSgpICogMjU7XHJcblx0XHR0b3RhbFRpbWVNcyArPSBkZWxheU1zO1xyXG5cdFx0YXdhaXQgc2xlZXAoZGVsYXlNcyk7XHJcblx0fVxyXG5cdHJldHVybiBmKCk7XHJcbn07XHJcblxyXG4vLyBUaGVzZSBmdW5jdGlvbnMgbXVzdCBleGlzdCBzdGFuZC1hbG9uZSBvdXRzaWRlIENvbW1hbmQgb2JqZWN0IGFzIHRoaXMgb2JqZWN0IG1heSBjb21lIGZyb20gSlNPTiB3aXRob3V0IHRoZW0hXHJcbmZ1bmN0aW9uIGlzR2VuZXJhdGlvbihjdHlwZSkge1xyXG5cdHJldHVybiAoY3R5cGUgPiBDb21tYW5kVHlwZS5PRkYgJiYgY3R5cGUgPCBDb21tYW5kVHlwZS5HRU5fUkVTRVJWRUQpO1xyXG59XHJcbmZ1bmN0aW9uIGlzTWVhc3VyZW1lbnQoY3R5cGUpIHtcclxuXHRyZXR1cm4gKGN0eXBlID4gQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOICYmIGN0eXBlIDwgQ29tbWFuZFR5cGUuUkVTRVJWRUQgfHwgTnVtYmVyKGN0eXBlKSA9PT0gQ29tbWFuZFR5cGUuQ29udGludWl0eSk7XHJcbn1cclxuZnVuY3Rpb24gaXNTZXR0aW5nKGN0eXBlKSB7XHJcblx0cmV0dXJuIChOdW1iZXIoY3R5cGUpID09PSBDb21tYW5kVHlwZS5PRkYgfHwgY3R5cGUgPiBDb21tYW5kVHlwZS5TRVRUSU5HX1JFU0VSVkVEKTtcclxufVxyXG4vLyBTZXR0aW5ncyBrZXB0IGJ5IHRoZSBsaWJyYXJ5IDogbm90aGluZyBpcyB3cml0dGVuIHRvIHRoZSBtZXRlciBmb3IgdGhlbVxyXG5mdW5jdGlvbiBpc0xpYnJhcnlTZXR0aW5nKGN0eXBlKSB7XHJcblx0cmV0dXJuIChOdW1iZXIoY3R5cGUpID09PSBDb21tYW5kVHlwZS5TRVRfQ29udGludWl0eVRocmVzaG9sZCk7XHJcbn1cclxuZnVuY3Rpb24gaXNWYWxpZChjdHlwZSkge1xyXG5cdHJldHVybiAoaXNNZWFzdXJlbWVudChjdHlwZSkgfHwgaXNHZW5lcmF0aW9uKGN0eXBlKSB8fCBpc1NldHRpbmcoY3R5cGUpKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIEhlbHBlciBmdW5jdGlvbiB0byBjb252ZXJ0IGEgdmFsdWUgaW50byBhbiBlbnVtIHZhbHVlXHJcbiAqIFxyXG4gKiBAcGFyYW0ge1JlY29yZDxzdHJpbmcsIGFueT59IGVudW10eXBlIGVudW1lcmF0aW9uLCBzdWNoIGFzIENvbW1hbmRUeXBlIG9yIFN0YXRlXHJcbiAqIEBwYXJhbSB7bnVtYmVyfHN0cmluZ30gZW51bXZhbHVlXHJcbiAqIEByZXR1cm5zIHthbnl9IHRoZSB2YWx1ZSBvZiB0aGUgZW51bWVyYXRpb24sIG9yIG51bGwgaWYgaXQgaGFzIG5vIHN1Y2ggdmFsdWVcclxuICovXHJcbmZ1bmN0aW9uIFBhcnNlKGVudW10eXBlLCBlbnVtdmFsdWUpIHtcclxuXHRmb3IgKGNvbnN0IGVudW1OYW1lIGluIGVudW10eXBlKSB7XHJcblx0XHQvLyBMb29zZSBvbiBwdXJwb3NlIDogdGhlIHZhbHVlIG1heSBiZSB0aGUgc3RyaW5nIG9mIGEgbnVtZXJpYyBlbnVtIHZhbHVlXHJcblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgZXFlcWVxXHJcblx0XHRpZiAoZW51bXR5cGVbZW51bU5hbWVdID09IGVudW12YWx1ZSkge1xyXG5cdFx0XHRyZXR1cm4gZW51bXR5cGVbZW51bU5hbWVdO1xyXG5cdFx0fVxyXG5cdH1cclxuXHRyZXR1cm4gbnVsbDtcclxufVxyXG5cclxuLyoqXHJcbiAqIEhlbHBlciBmdW5jdGlvbiB0byBkdW1wIGFycmF5YnVmZmVyIGFzIGhleCBzdHJpbmdcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gYnVmZmVyXHJcbiAqL1xyXG5mdW5jdGlvbiBidWYyaGV4KGJ1ZmZlcikgeyAvLyBidWZmZXIgaXMgYW4gQXJyYXlCdWZmZXJcclxuXHRyZXR1cm4gWy4uLm5ldyBVaW50OEFycmF5KGJ1ZmZlcildXHJcblx0XHQubWFwKHggPT4geC50b1N0cmluZygxNikucGFkU3RhcnQoMiwgXCIwXCIpKVxyXG5cdFx0LmpvaW4oXCIgXCIpO1xyXG59XHJcblxyXG5mdW5jdGlvbiBoZXgyYnVmKGlucHV0KSB7XHJcblx0aWYgKHR5cGVvZiBpbnB1dCAhPT0gXCJzdHJpbmdcIikge1xyXG5cdFx0dGhyb3cgbmV3IFR5cGVFcnJvcihcIkV4cGVjdGVkIGlucHV0IHRvIGJlIGEgc3RyaW5nXCIpO1xyXG5cdH1cclxuXHRjb25zdCBoZXhzdHIgPSBpbnB1dC5yZXBsYWNlKC9cXHMrL2csIFwiXCIpO1xyXG5cdGlmICgoaGV4c3RyLmxlbmd0aCAlIDIpICE9PSAwKSB7XHJcblx0XHR0aHJvdyBuZXcgUmFuZ2VFcnJvcihcIkV4cGVjdGVkIHN0cmluZyB0byBiZSBhbiBldmVuIG51bWJlciBvZiBjaGFyYWN0ZXJzXCIpO1xyXG5cdH1cclxuXHJcblx0Y29uc3QgdmlldyA9IG5ldyBVaW50OEFycmF5KGhleHN0ci5sZW5ndGggLyAyKTtcclxuXHJcblx0Zm9yIChsZXQgaSA9IDA7IGkgPCBoZXhzdHIubGVuZ3RoOyBpICs9IDIpIHtcclxuXHRcdHZpZXdbaSAvIDJdID0gcGFyc2VJbnQoaGV4c3RyLnN1YnN0cmluZyhpLCBpICsgMiksIDE2KTtcclxuXHR9XHJcblxyXG5cdHJldHVybiB2aWV3LmJ1ZmZlcjtcclxufVxyXG5cclxuZXhwb3J0IHsgc2xlZXAsIHdhaXRGb3IsIHdhaXRGb3JUaW1lb3V0LCBpc0dlbmVyYXRpb24sIGlzTWVhc3VyZW1lbnQsIGlzU2V0dGluZywgaXNMaWJyYXJ5U2V0dGluZywgaXNWYWxpZCwgUGFyc2UsIGJ1ZjJoZXgsIGhleDJidWYgfTsiLCAiaW1wb3J0ICogYXMgY29uc3RhbnRzIGZyb20gXCIuLi9jb25zdGFudHMuanNcIjtcclxuaW1wb3J0ICogYXMgdXRpbHMgZnJvbSBcIi4uL3V0aWxzLmpzXCI7XHJcbmNvbnN0IENvbW1hbmRUeXBlID0gY29uc3RhbnRzLkNvbW1hbmRUeXBlO1xyXG5cclxuLyoqXHJcbiAqIENvbW1hbmQgdG8gdGhlIG1ldGVyLCBtYXkgaW5jbHVkZSBzZXRwb2ludFxyXG4gKiAqL1xyXG5jbGFzcyBDb21tYW5kIHtcclxuXHQvKipcclxuICAgICAqIENyZWF0ZXMgYSBuZXcgY29tbWFuZFxyXG4gICAgICogQHBhcmFtIHtudW1iZXJ8c3RyaW5nfSBbY3R5cGVdIGEgQ29tbWFuZFR5cGUgdmFsdWVcclxuICAgICAqL1xyXG5cdGNvbnN0cnVjdG9yKGN0eXBlID0gQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOKSB7XHJcblx0XHQvKiogQHR5cGUge251bWJlcn0gKi9cclxuXHRcdHRoaXMudHlwZSA9IHBhcnNlSW50KGN0eXBlKTtcclxuXHRcdC8qKiBAdHlwZSB7bnVtYmVyfG51bGx9ICovXHJcblx0XHR0aGlzLnNldHBvaW50ID0gbnVsbDtcclxuXHRcdC8qKiBAdHlwZSB7bnVtYmVyfG51bGx9ICovXHJcblx0XHR0aGlzLnNldHBvaW50MiA9IG51bGw7XHJcblx0XHR0aGlzLmVycm9yID0gZmFsc2U7XHJcblx0XHR0aGlzLnBlbmRpbmcgPSB0cnVlO1xyXG5cdFx0dGhpcy5yZXF1ZXN0ID0gbnVsbDtcclxuXHRcdHRoaXMucmVzcG9uc2UgPSBudWxsO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcblx0ICogQHBhcmFtIHtudW1iZXJ8c3RyaW5nfSBjdHlwZSBhIENvbW1hbmRUeXBlIHZhbHVlXHJcblx0ICogQHJldHVybnMge0NvbW1hbmR9XHJcblx0ICovXHJcblx0c3RhdGljIENyZWF0ZU5vU1AoY3R5cGUpIHtcclxuXHRcdGNvbnN0IGNtZCA9IG5ldyBDb21tYW5kKGN0eXBlKTtcclxuXHRcdHJldHVybiBjbWQ7XHJcblx0fVxyXG5cdC8qKlxyXG5cdCAqIEBwYXJhbSB7bnVtYmVyfHN0cmluZ30gY3R5cGUgYSBDb21tYW5kVHlwZSB2YWx1ZVxyXG5cdCAqIEBwYXJhbSB7bnVtYmVyfHN0cmluZ30gc2V0cG9pbnRcclxuXHQgKiBAcmV0dXJucyB7Q29tbWFuZH1cclxuXHQgKi9cclxuXHRzdGF0aWMgQ3JlYXRlT25lU1AoY3R5cGUsIHNldHBvaW50KSB7XHJcblx0XHRjb25zdCBjbWQgPSBuZXcgQ29tbWFuZChjdHlwZSk7XHJcblx0XHRjbWQuc2V0cG9pbnQgPSBwYXJzZUZsb2F0KHNldHBvaW50KTtcclxuXHRcdHJldHVybiBjbWQ7XHJcblx0fVxyXG5cdC8qKlxyXG5cdCAqIEBwYXJhbSB7bnVtYmVyfHN0cmluZ30gY3R5cGUgYSBDb21tYW5kVHlwZSB2YWx1ZVxyXG5cdCAqIEBwYXJhbSB7bnVtYmVyfHN0cmluZ30gc2V0MSBmaXJzdCBzZXRwb2ludFxyXG5cdCAqIEBwYXJhbSB7bnVtYmVyfHN0cmluZ30gc2V0MiBzZWNvbmQgc2V0cG9pbnRcclxuXHQgKiBAcmV0dXJucyB7Q29tbWFuZH1cclxuXHQgKi9cclxuXHRzdGF0aWMgQ3JlYXRlVHdvU1AoY3R5cGUsIHNldDEsIHNldDIpIHtcclxuXHRcdGNvbnN0IGNtZCA9IG5ldyBDb21tYW5kKGN0eXBlKTtcclxuXHRcdGNtZC5zZXRwb2ludCA9IHBhcnNlRmxvYXQoc2V0MSk7XHJcblx0XHRjbWQuc2V0cG9pbnQyID0gcGFyc2VGbG9hdChzZXQyKTtcclxuXHRcdHJldHVybiBjbWQ7XHJcblx0fVxyXG5cclxuXHR0b1N0cmluZygpIHtcclxuXHRcdHJldHVybiBcIlR5cGU6IFwiICsgdXRpbHMuUGFyc2UoQ29tbWFuZFR5cGUsIHRoaXMudHlwZSkgKyBcIiwgc2V0cG9pbnQ6XCIgKyB0aGlzLnNldHBvaW50ICsgXCIsIHNldHBvaW50MjogXCIgKyB0aGlzLnNldHBvaW50MiArIFwiLCBwZW5kaW5nOlwiICsgdGhpcy5wZW5kaW5nICsgXCIsIGVycm9yOlwiICsgdGhpcy5lcnJvcjtcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogR2V0cyB0aGUgZGVmYXVsdCBzZXRwb2ludCBmb3IgdGhpcyBjb21tYW5kIHR5cGVcclxuICAgICAqIEByZXR1cm5zIHtSZWNvcmQ8c3RyaW5nLCBudW1iZXI+fSBzZXRwb2ludChzKSBleHBlY3RlZCwgYnkgZGVzY3JpcHRpb25cclxuICAgICAqL1xyXG5cdGRlZmF1bHRTZXRwb2ludCgpIHtcclxuXHRcdHN3aXRjaCAodGhpcy50eXBlKSB7XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fQjpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19FOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0o6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19MOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX046XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUjpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19TOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1Q6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTUwXzNXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1MTAwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fTmkxMDBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEyMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUFQ1MDBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMDBfMlc6XHJcblx0XHRcdHJldHVybiB7IFwiVGVtcGVyYXR1cmUgKFx1MDBCMEMpXCI6IDAuMCB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVjpcclxuXHRcdFx0cmV0dXJuIHsgXCJWb2x0YWdlIChWKVwiOiAwLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21WOlxyXG5cdFx0XHRyZXR1cm4geyBcIlZvbHRhZ2UgKG1WKVwiOiAwLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21BX2FjdGl2ZTpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21BX3Bhc3NpdmU6XHJcblx0XHRcdHJldHVybiB7IFwiQ3VycmVudCAobUEpXCI6IDAuMCB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fTG9hZENlbGw6XHJcblx0XHRcdHJldHVybiB7IFwiSW1iYWxhbmNlIChtVi9WKVwiOiAwLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0ZyZXF1ZW5jeTpcclxuXHRcdFx0cmV0dXJuIHsgXCJGcmVxdWVuY3kgKEh6KVwiOiAwLjAgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1B1bHNlVHJhaW46XHJcblx0XHRcdHJldHVybiB7IFwiUHVsc2VzIGNvdW50XCI6IDAsIFwiRnJlcXVlbmN5IChIeilcIjogMC4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLlNFVF9VVGhyZXNob2xkX0Y6XHJcblx0XHRcdHJldHVybiB7IFwiVXRocmVzaG9sZCAoVilcIjogMi4wIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLlNFVF9TZW5zaXRpdml0eV91UzpcclxuXHRcdFx0cmV0dXJuIHsgXCJTZW5zaWJpbGl0eSAodVMpXCI6IDIuMCB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfQ29sZEp1bmN0aW9uOlxyXG5cdFx0XHRyZXR1cm4geyBcIkNvbGQganVuY3Rpb24gY29tcGVuc2F0aW9uXCI6IDAuMCB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVWxvdzpcclxuXHRcdFx0cmV0dXJuIHsgXCJVIGxvdyAoVilcIjogMC4wIC8gY29uc3RhbnRzLk1BWF9VX0dFTiB9O1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVWhpZ2g6XHJcblx0XHRcdHJldHVybiB7IFwiVSBoaWdoIChWKVwiOiA1LjAgLyBjb25zdGFudHMuTUFYX1VfR0VOIH07XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLlNFVF9TaHV0ZG93bkRlbGF5OlxyXG5cdFx0XHRyZXR1cm4geyBcIkRlbGF5IChzKVwiOiA2MCAqIDUgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuU0VUX0NvbnRpbnVpdHlUaHJlc2hvbGQ6XHJcblx0XHRcdHJldHVybiB7IFwiVGhyZXNob2xkIChPaG1zKVwiOiBjb25zdGFudHMuQ29udGludWl0eVRocmVzaG9sZE9obXMgfTtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuU0VUX0VSUk9SX0JFRVA6XHJcblx0XHRcdHJldHVybiB7IFwiRXJyb3IgYmVlcCAoMC8xKVwiOiAxIH07XHJcblx0XHRkZWZhdWx0OlxyXG5cdFx0XHRyZXR1cm4ge307XHJcblx0XHR9XHJcblx0fVxyXG5cdGlzR2VuZXJhdGlvbigpIHtcclxuXHRcdHJldHVybiB1dGlscy5pc0dlbmVyYXRpb24odGhpcy50eXBlKTtcclxuXHR9XHJcblx0aXNNZWFzdXJlbWVudCgpIHtcclxuXHRcdHJldHVybiB1dGlscy5pc01lYXN1cmVtZW50KHRoaXMudHlwZSk7XHJcblx0fVxyXG5cdGlzU2V0dGluZygpIHtcclxuXHRcdHJldHVybiB1dGlscy5pc1NldHRpbmcodGhpcy50eXBlKTtcclxuXHR9XHJcblx0aXNWYWxpZCgpIHtcclxuXHRcdHJldHVybiAodXRpbHMuaXNNZWFzdXJlbWVudCh0aGlzLnR5cGUpIHx8IHV0aWxzLmlzR2VuZXJhdGlvbih0aGlzLnR5cGUpIHx8IHV0aWxzLmlzU2V0dGluZyh0aGlzLnR5cGUpKTtcclxuXHR9XHJcbn1cclxuXHJcbmV4cG9ydCBkZWZhdWx0IENvbW1hbmQ7IiwgImNsYXNzIENvbW1hbmRSZXN1bHQge1xyXG5cdHZhbHVlID0gMC4wO1xyXG5cdHN1Y2Nlc3MgPSBmYWxzZTtcclxuXHRtZXNzYWdlID0gXCJcIjtcclxuXHR1bml0ID0gXCJcIjtcclxuXHRzZWNvbmRhcnlfdmFsdWUgPSAwLjA7XHJcblx0c2Vjb25kYXJ5X3VuaXQgPSBcIlwiO1xyXG59XHJcblxyXG5leHBvcnQgZGVmYXVsdCBDb21tYW5kUmVzdWx0OyIsICJpbXBvcnQgKiBhcyBjb25zdGFudHMgZnJvbSBcIi4uL2NvbnN0YW50cy5qc1wiO1xyXG5cclxuLyoqXHJcbiAqIEN1cnJlbnQgc3RhdGUgb2YgdGhlIG1ldGVyXHJcbiAqICovXHJcbmNsYXNzIE1ldGVyU3RhdGUge1xyXG5cdGNvbnN0cnVjdG9yKCkge1xyXG5cdFx0dGhpcy5maXJtd2FyZSA9IFwiXCI7IC8vIEZpcm13YXJlIHZlcnNpb25cclxuXHRcdHRoaXMuc2VyaWFsID0gXCJcIjsgLy8gU2VyaWFsIG51bWJlclxyXG5cdFx0dGhpcy5tb2RlID0gY29uc3RhbnRzLkNvbW1hbmRUeXBlLk5PTkVfVU5LTk9XTjtcclxuXHRcdHRoaXMuYmF0dGVyeSA9IDAuMDtcclxuXHRcdHRoaXMuZXJyb3JCZWVwID0gbnVsbDsgLy8gdHJ1ZSBpZiB0aGUgbWV0ZXIgYmVlcHMgb24gYSBtZWFzdXJlbWVudCBlcnJvciwgbnVsbCB1bnRpbCBpdCBpcyByZWFkXHJcblx0fVxyXG5cclxuXHRpc01lYXN1cmVtZW50KCkge1xyXG5cdFx0cmV0dXJuIHRoaXMubW9kZSA+IGNvbnN0YW50cy5Db21tYW5kVHlwZS5OT05FX1VOS05PV04gJiYgdGhpcy5tb2RlIDwgY29uc3RhbnRzLkNvbW1hbmRUeXBlLk9GRjtcclxuXHR9XHJcblxyXG5cdGlzR2VuZXJhdGlvbigpIHtcclxuXHRcdHJldHVybiB0aGlzLm1vZGUgPiBjb25zdGFudHMuQ29tbWFuZFR5cGUuT0ZGICYmIHRoaXMubW9kZSA8IGNvbnN0YW50cy5Db21tYW5kVHlwZS5HRU5fUkVTRVJWRUQ7XHJcblx0fVxyXG59XHJcblxyXG5leHBvcnQgZGVmYXVsdCBNZXRlclN0YXRlOyIsICJpbXBvcnQgKiBhcyBjb25zdGFudHMgZnJvbSBcIi4uL2NvbnN0YW50cy5qc1wiO1xyXG5pbXBvcnQgTWV0ZXJTdGF0ZSBmcm9tIFwiLi9NZXRlclN0YXRlLmpzXCI7XHJcblxyXG4vLyBDdXJyZW50IHN0YXRlIG9mIHRoZSBibHVldG9vdGhcclxuY2xhc3MgQVBJU3RhdGUge1xyXG5cdGNvbnN0cnVjdG9yKCkge1xyXG5cdFx0dGhpcy5zdGF0ZSA9IGNvbnN0YW50cy5TdGF0ZS5OT1RfQ09OTkVDVEVEO1xyXG5cdFx0dGhpcy5wcmV2X3N0YXRlID0gY29uc3RhbnRzLlN0YXRlLk5PVF9DT05ORUNURUQ7XHJcblx0XHR0aGlzLnN0YXRlX2NwdCA9IDA7XHJcblxyXG5cdFx0dGhpcy5zdGFydGVkID0gZmFsc2U7IC8vIFN0YXRlIG1hY2hpbmUgc3RhdHVzXHJcblx0XHR0aGlzLnN0b3BSZXF1ZXN0ID0gZmFsc2U7IC8vIFRvIHJlcXVlc3QgZGlzY29ubmVjdFxyXG5cdFx0dGhpcy5sYXN0TWVhc3VyZSA9IHt9OyAvLyBBcnJheSB3aXRoIFwiTWVhc3VyZU5hbWVcIiA6IHZhbHVlXHJcblx0XHR0aGlzLmxhc3RTZXRwb2ludCA9IHt9OyAvLyBBcnJheSB3aXRoIFwiU2V0cG9pbnRUeXBlXCIgOiB2YWx1ZVxyXG5cclxuXHRcdC8vIHN0YXRlIG9mIGNvbm5lY3RlZCBtZXRlclxyXG5cdFx0dGhpcy5tZXRlciA9IG5ldyBNZXRlclN0YXRlKCk7XHJcblxyXG5cdFx0Ly8gbGFzdCBtb2RidXMgUlRVIGNvbW1hbmRcclxuXHRcdHRoaXMuY29tbWFuZCA9IG51bGw7XHJcblxyXG5cdFx0Ly8gbGFzdCBtb2RidXMgUlRVIGFuc3dlclxyXG5cdFx0dGhpcy5yZXNwb25zZSA9IG51bGw7XHJcblxyXG5cdFx0Ly8gYmx1ZXRvb3RoIHByb3BlcnRpZXNcclxuXHRcdHRoaXMuY2hhclJlYWQgPSBudWxsO1xyXG5cdFx0dGhpcy5jaGFyV3JpdGUgPSBudWxsO1xyXG5cdFx0dGhpcy5idFNlcnZpY2UgPSBudWxsO1xyXG5cdFx0dGhpcy5idERldmljZSA9IG51bGw7XHJcblxyXG5cdFx0Ly8gd2h5IHRoZSBsYXN0IGNvbm5lY3Rpb24gYXR0ZW1wdCBmYWlsZWQsIGVtcHR5IHdoZW4gaXQgc3VjY2VlZGVkXHJcblx0XHR0aGlzLmxhc3RFcnJvciA9IFwiXCI7XHJcblxyXG5cdFx0Ly8gZW11bGF0ZWQgY29udGludWl0eSBjaGVja2VyXHJcblx0XHR0aGlzLmNvbnRpbnVpdHkgPSBmYWxzZTtcclxuXHRcdC8vIHJlc2lzdGFuY2UgKE9obXMpIGJlbG93IHdoaWNoIHRoZSBjaXJjdWl0IGlzIHJlcG9ydGVkIGFzIGNvbnRpbnVvdXNcclxuXHRcdHRoaXMuY29udGludWl0eVRocmVzaG9sZCA9IGNvbnN0YW50cy5Db250aW51aXR5VGhyZXNob2xkT2htcztcclxuXHJcblx0XHQvLyBiYXR0ZXJ5IHJlZnJlc2ggY291bnRlciBmb3IgcmVndWxhciBiYXR0ZXJ5IHN0YXR1cyB1cGRhdGVzXHJcblx0XHR0aGlzLmJhdHRlcnlSZWZyZXNoQ291bnRlciA9IDA7XHJcblx0XHQvLyBzZXQgd2hlbiBhIGNvbW1hbmQgaGFzIGNoYW5nZWQgdGhlIG9wdGlvbnMgb2YgdGhlIG1ldGVyIDogdGhlIG5leHQgcmVmcmVzaCByZWFkcyB0aGVtIGFnYWluXHJcblx0XHR0aGlzLm9wdGlvbnNDaGFuZ2VkID0gZmFsc2U7XHJcblxyXG5cdFx0Ly8gZ2VuZXJhbCBzdGF0aXN0aWNzIGZvciBkZWJ1Z2dpbmdcclxuXHRcdHRoaXMuc3RhdHMgPSB7XHJcblx0XHRcdFwicmVxdWVzdHNcIjogMCxcclxuXHRcdFx0XCJyZXNwb25zZXNcIjogMCxcclxuXHRcdFx0XCJtb2RidXNfZXJyb3JzXCI6IDAsXHJcblx0XHRcdFwiR0FUVCBkaXNjb25uZWN0c1wiOiAwLFxyXG5cdFx0XHRcImV4Y2VwdGlvbnNcIjogMCxcclxuXHRcdFx0XCJzdWJjcmliZXNcIjogMCxcclxuXHRcdFx0XCJjb21tYW5kc1wiOiAwLFxyXG5cdFx0XHRcInJlc3BvbnNlVGltZVwiOiAwLjAsXHJcblx0XHRcdFwibGFzdFJlc3BvbnNlVGltZVwiOiBcIlwiLFxyXG5cdFx0XHRcImxhc3RfY29ubmVjdFwiOiBuZXcgRGF0ZSgyMDIwLCAxLCAxKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cclxuXHRcdHRoaXMub3B0aW9ucyA9IHtcclxuXHRcdFx0XCJmb3JjZURldmljZVNlbGVjdGlvblwiOiB0cnVlXHJcblx0XHR9O1xyXG5cdH1cclxufVxyXG5cclxuY29uc3QgYnRTdGF0ZSA9IG5ldyBBUElTdGF0ZSgpO1xyXG5cclxuZXhwb3J0IHsgQVBJU3RhdGUsIGJ0U3RhdGUgfTsiLCAiLyoqXHJcbiAqICBCbHVldG9vdGggaGFuZGxpbmcgbW9kdWxlLCBpbmNsdWRpbmcgbWFpbiBzdGF0ZSBtYWNoaW5lIGxvb3AuXHJcbiAqICBUaGlzIG1vZHVsZSBpbnRlcmFjdHMgd2l0aCBicm93c2VyIGZvciBibHVldG9vdGggY29tdW5pY2F0aW9ucyBhbmQgcGFpcmluZywgYW5kIHdpdGggU2VuZWNhTVNDIG9iamVjdC5cclxuICovXHJcblxyXG5pbXBvcnQgKiBhcyBBUElTdGF0ZSBmcm9tIFwiLi9jbGFzc2VzL0FQSVN0YXRlLmpzXCI7XHJcbmltcG9ydCBsb2cgZnJvbSBcImxvZ2xldmVsXCI7XHJcbmltcG9ydCAqIGFzIGNvbnN0YW50cyBmcm9tIFwiLi9jb25zdGFudHMuanNcIjtcclxuaW1wb3J0ICogYXMgdXRpbHMgZnJvbSBcIi4vdXRpbHMuanNcIjtcclxuaW1wb3J0ICogYXMgc2VuZWNhTW9kdWxlIGZyb20gXCIuL2NsYXNzZXMvU2VuZWNhTVNDLmpzXCI7XHJcbmltcG9ydCAqIGFzIHNlbmVjYU1CIGZyb20gXCIuL3NlbmVjYU1vZGJ1cy5qc1wiO1xyXG5pbXBvcnQgKiBhcyBtb2RidXMgZnJvbSBcIi4vbW9kYnVzUnR1LmpzXCI7XHJcbmltcG9ydCAqIGFzIHRlc3REYXRhIGZyb20gXCIuL21vZGJ1c1Rlc3REYXRhLmpzXCI7XHJcblxyXG5jb25zdCBidFN0YXRlID0gQVBJU3RhdGUuYnRTdGF0ZTtcclxuY29uc3QgU3RhdGUgPSBjb25zdGFudHMuU3RhdGU7XHJcbmNvbnN0IENvbW1hbmRUeXBlID0gY29uc3RhbnRzLkNvbW1hbmRUeXBlO1xyXG5jb25zdCBSZXN1bHRDb2RlID0gY29uc3RhbnRzLlJlc3VsdENvZGU7XHJcbmxldCBzaW11bGF0aW9uID0gZmFsc2U7XHJcbmxldCBzaW11bGF0ZWRGbGFncyA9IDB4MDAwMTsgLy8gbWFpbiBmbGFncyBvZiB0aGUgc2ltdWxhdGVkIG1ldGVyXHJcbmNvbnN0IGxvZ2dpbmcgPSBmYWxzZTtcclxuXHJcbmNvbnN0IFJFU1BPTlNFX1RJTUVPVVRfTVMgPSA1MDAwOyAvLyBHaXZlIHVwIHdhaXRpbmcgZm9yIGEgbW9kYnVzIGFuc3dlciBhZnRlciB0aGlzIGRlbGF5XHJcbmNvbnN0IE1BWF9DT01NQU5EX0FUVEVNUFRTID0gMzsgLy8gQSBmYWlsaW5nIGNvbW1hbmQgaXMgcmVwb3J0ZWQgaW4gZXJyb3IgYWZ0ZXIgdGhpcyBudW1iZXIgb2YgYXR0ZW1wdHNcclxuY29uc3QgTUFYX1JFRlJFU0hfQVRURU1QVFMgPSAzOyAvLyBSZWFkaW5ncyBvZiB0aGUgbWV0ZXIgc3RhdGUgYWZ0ZXIgYSBjb21tYW5kLCBiZWZvcmUgZ2l2aW5nIHVwXHJcbmNvbnN0IE5PVElGSUNBVElPTlNfVElNRU9VVF9NUyA9IDMwMDA7IC8vIERvIG5vdCB3YWl0IGxvbmdlciBmb3IgdGhlIGJyb3dzZXIgdG8gY29uZmlybSBub3RpZmljYXRpb25zXHJcbmNvbnN0IEJMVUVUT09USF9VTlNVUFBPUlRFRCA9IFwiV2ViIEJsdWV0b290aCBpcyBub3Qgc3VwcG9ydGVkIGJ5IHRoaXMgYnJvd3NlclwiOyAvLyBsYXN0RXJyb3Igd2l0aG91dCBuYXZpZ2F0b3IuYmx1ZXRvb3RoXHJcbmxldCBmYWlsZWRDb21tYW5kID0gbnVsbDsgLy8gTGFzdCBjb21tYW5kIHdoaWNoIGZhaWxlZCwgYW5kIGhvdyBtYW55IHRpbWVzXHJcbmxldCBmYWlsZWRBdHRlbXB0cyA9IDA7XHJcbmxldCBlbmRQYXVzZSA9IG51bGw7IC8vIEVuZHMgdGhlIHBhdXNlIG9mIHRoZSBzdGF0ZSBtYWNoaW5lIGJldHdlZW4gdHdvIHRpY2tzLCB3aGlsZSBpdCB3YWl0c1xyXG4vKlxyXG4gKiBCbHVldG9vdGggY29uc3RhbnRzXHJcbiAqL1xyXG5jb25zdCBCbHVlVG9vdGhNU0MgPSB7XHJcblx0U2VydmljZVV1aWQ6IFwiMDAwM2NkZDAtMDAwMC0xMDAwLTgwMDAtMDA4MDVmOWIwMTMxXCIsIC8vIGJsdWV0b290aCBtb2RidXMgUlRVIHNlcnZpY2UgZm9yIFNlbmVjYSBNU0NcclxuXHRNb2RidXNBbnN3ZXJVdWlkOiBcIjAwMDNjZGQxLTAwMDAtMTAwMC04MDAwLTAwODA1ZjliMDEzMVwiLCAgICAgLy8gbW9kYnVzIFJUVSBhbnN3ZXJzXHJcblx0TW9kYnVzUmVxdWVzdFV1aWQ6IFwiMDAwM2NkZDItMDAwMC0xMDAwLTgwMDAtMDA4MDVmOWIwMTMxXCIgICAgLy8gbW9kYnVzIFJUVSByZXF1ZXN0c1xyXG59O1xyXG5cclxuXHJcbmNvbnN0IEFOU1dFUl9QQVJUSUFMID0gMDsgLy8gbW9yZSBieXRlcyBhcmUgZXhwZWN0ZWRcclxuY29uc3QgQU5TV0VSX0NPTVBMRVRFID0gMTsgLy8gY2FuIGJlIHJldHVybmVkIHRvIHRoZSBjYWxsZXJcclxuY29uc3QgQU5TV0VSX0ZPUkVJR04gPSAyOyAvLyBjb21wbGV0ZSwgYnV0IGl0IGFuc3dlcnMgYW5vdGhlciByZXF1ZXN0XHJcblxyXG4vKipcclxuICogQ2hlY2tzIHdoYXQgaGFzIGJlZW4gcmVjZWl2ZWQgc28gZmFyIGFnYWluc3QgdGhlIHJlcXVlc3Qgc2VudC5cclxuICogQW4gYW5zd2VyIG1heSBjb21lIGluIHNldmVyYWwgbm90aWZpY2F0aW9ucywgb3IgYmVsb25nIHRvIGFuIGVhcmxpZXIgcmVxdWVzdCB3aGljaCB0aW1lZCBvdXQuXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGNvbW1hbmQgbW9kYnVzIFJUVSByZXF1ZXN0IHNlbnRcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gcmVzcG9uc2UgYnl0ZXMgcmVjZWl2ZWQgc28gZmFyXHJcbiAqIEByZXR1cm5zIHtudW1iZXJ9IEFOU1dFUl9QQVJUSUFMLCBBTlNXRVJfQ09NUExFVEUgb3IgQU5TV0VSX0ZPUkVJR05cclxuICovXHJcbmZ1bmN0aW9uIGNoZWNrQW5zd2VyKGNvbW1hbmQsIHJlc3BvbnNlKSB7XHJcblx0Y29uc3QgcmVxID0gbmV3IFVpbnQ4QXJyYXkoY29tbWFuZCk7XHJcblx0Y29uc3QgYW5zID0gbmV3IFVpbnQ4QXJyYXkocmVzcG9uc2UpO1xyXG5cclxuXHRpZiAoYW5zLmxlbmd0aCA8IDMpXHJcblx0XHRyZXR1cm4gQU5TV0VSX1BBUlRJQUw7XHJcblxyXG5cdGNvbnN0IGZjID0gYW5zWzFdO1xyXG5cdGlmIChhbnNbMF0gIT09IHJlcVswXSB8fCAoZmMgIT09IDMgJiYgZmMgIT09IDE2KSkge1xyXG5cdFx0Ly8gV3Jvbmcgc2xhdmUsIG1vZGJ1cyBleGNlcHRpb24gb3IgdW5leHBlY3RlZCBjb250ZW50IDogdGhlIHBhcnNlcnMgd2lsbCByZXBvcnQgaXRcclxuXHRcdHJldHVybiBBTlNXRVJfQ09NUExFVEU7XHJcblx0fVxyXG5cdGlmIChmYyAhPT0gcmVxWzFdKVxyXG5cdFx0cmV0dXJuIEFOU1dFUl9GT1JFSUdOO1xyXG5cclxuXHRpZiAoZmMgPT09IDMpIHtcclxuXHRcdGNvbnN0IHJlZ2lzdGVycyA9IChyZXFbNF0gPDwgOCkgKyByZXFbNV07XHJcblx0XHRpZiAoYW5zWzJdICE9PSByZWdpc3RlcnMgKiAyKVxyXG5cdFx0XHRyZXR1cm4gQU5TV0VSX0ZPUkVJR047XHJcblx0XHRyZXR1cm4gKGFucy5sZW5ndGggPj0gNSArIGFuc1syXSkgPyBBTlNXRVJfQ09NUExFVEUgOiBBTlNXRVJfUEFSVElBTDtcclxuXHR9XHJcblxyXG5cdC8vIEZDMTYgYW5zd2VycyByZXBlYXQgdGhlIGFkZHJlc3MgYW5kIHRoZSBudW1iZXIgb2YgcmVnaXN0ZXJzIG9mIHRoZSByZXF1ZXN0XHJcblx0Zm9yIChsZXQgaSA9IDI7IGkgPCBNYXRoLm1pbihhbnMubGVuZ3RoLCA2KTsgaSsrKSB7XHJcblx0XHRpZiAoYW5zW2ldICE9PSByZXFbaV0pXHJcblx0XHRcdHJldHVybiBBTlNXRVJfRk9SRUlHTjtcclxuXHR9XHJcblx0cmV0dXJuIChhbnMubGVuZ3RoID49IDgpID8gQU5TV0VSX0NPTVBMRVRFIDogQU5TV0VSX1BBUlRJQUw7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBTZW5kIHRoZSBtZXNzYWdlIHVzaW5nIEJsdWV0b290aCBhbmQgd2FpdCBmb3IgYW4gYW5zd2VyXHJcbiAqIE1heSB0aHJvdyBNb2RidXNFcnJvciBpZiB0aGUgbWV0ZXIgZG9lcyBub3QgYW5zd2VyIGluIHRpbWVcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gY29tbWFuZCBtb2RidXMgUlRVIHBhY2tldCB0byBzZW5kXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gdGhlIG1vZGJ1cyBSVFUgYW5zd2VyXHJcbiAqL1xyXG5hc3luYyBmdW5jdGlvbiBTZW5kQW5kUmVzcG9uc2UoY29tbWFuZCkge1xyXG5cclxuXHRpZiAoY29tbWFuZCA9PSBudWxsKVxyXG5cdFx0cmV0dXJuIG51bGw7XHJcblxyXG5cdGxvZy5kZWJ1ZyhcIj4+IFwiICsgdXRpbHMuYnVmMmhleChjb21tYW5kKSk7XHJcblxyXG5cdGJ0U3RhdGUucmVzcG9uc2UgPSBudWxsO1xyXG5cdGJ0U3RhdGUuc3RhdHNbXCJyZXF1ZXN0c1wiXSsrO1xyXG5cclxuXHRjb25zdCBzdGFydFRpbWUgPSBuZXcgRGF0ZSgpLmdldFRpbWUoKTtcclxuXHRpZiAoc2ltdWxhdGlvbikge1xyXG5cdFx0YnRTdGF0ZS5yZXNwb25zZSA9IGZha2VSZXNwb25zZShjb21tYW5kKTtcclxuXHRcdGF3YWl0IHV0aWxzLnNsZWVwKDUpO1xyXG5cdH1cclxuXHRlbHNlIHtcclxuXHRcdGF3YWl0IGJ0U3RhdGUuY2hhcldyaXRlLndyaXRlVmFsdWVXaXRob3V0UmVzcG9uc2UoY29tbWFuZCk7XHJcblx0XHR3aGlsZSAoYnRTdGF0ZS5zdGF0ZSA9PT0gU3RhdGUuTUVURVJfSU5JVElBTElaSU5HIHx8XHJcblx0XHRcdGJ0U3RhdGUuc3RhdGUgPT09IFN0YXRlLkJVU1kpIHtcclxuXHRcdFx0aWYgKGJ0U3RhdGUucmVzcG9uc2UgIT0gbnVsbCkge1xyXG5cdFx0XHRcdGNvbnN0IHN0YXR1cyA9IGNoZWNrQW5zd2VyKGNvbW1hbmQsIGJ0U3RhdGUucmVzcG9uc2UpO1xyXG5cdFx0XHRcdGlmIChzdGF0dXMgPT09IEFOU1dFUl9DT01QTEVURSkgYnJlYWs7XHJcblx0XHRcdFx0aWYgKHN0YXR1cyA9PT0gQU5TV0VSX0ZPUkVJR04pIHtcclxuXHRcdFx0XHRcdGxvZy53YXJuKFwiSWdub3JpbmcgYW4gYW5zd2VyIHRvIGFub3RoZXIgcmVxdWVzdDogXCIgKyB1dGlscy5idWYyaGV4KGJ0U3RhdGUucmVzcG9uc2UpKTtcclxuXHRcdFx0XHRcdGJ0U3RhdGUucmVzcG9uc2UgPSBudWxsO1xyXG5cdFx0XHRcdH1cclxuXHRcdFx0fVxyXG5cdFx0XHRpZiAobmV3IERhdGUoKS5nZXRUaW1lKCkgLSBzdGFydFRpbWUgPiBSRVNQT05TRV9USU1FT1VUX01TKSB7XHJcblx0XHRcdFx0dGhyb3cgbmV3IG1vZGJ1cy5Nb2RidXNFcnJvcihcIk5vIGFuc3dlciBmcm9tIG1ldGVyIGFmdGVyIFwiICsgUkVTUE9OU0VfVElNRU9VVF9NUyArIFwiIG1zXCIsIDApO1xyXG5cdFx0XHR9XHJcblx0XHRcdGF3YWl0IG5ldyBQcm9taXNlKHJlc29sdmUgPT4gc2V0VGltZW91dChyZXNvbHZlLCAzNSkpO1xyXG5cdFx0fVxyXG5cdH1cclxuXHJcblx0Y29uc3QgZW5kVGltZSA9IG5ldyBEYXRlKCkuZ2V0VGltZSgpO1xyXG5cclxuXHRjb25zdCBhbnN3ZXIgPSBidFN0YXRlLnJlc3BvbnNlPy5zbGljZSgpO1xyXG5cdGJ0U3RhdGUucmVzcG9uc2UgPSBudWxsO1xyXG5cclxuXHQvLyBMb2cgdGhlIHBhY2tldHNcclxuXHRpZiAobG9nZ2luZykge1xyXG5cdFx0Y29uc3QgcGFja2V0ID0geyBcInJlcXVlc3RcIjogdXRpbHMuYnVmMmhleChjb21tYW5kKSwgXCJhbnN3ZXJcIjogdXRpbHMuYnVmMmhleChhbnN3ZXIpIH07XHJcblx0XHRsZXQgcGFja2V0cyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShcIk1vZGJ1c1JUVXRyYWNlXCIpO1xyXG5cdFx0aWYgKHBhY2tldHMgPT0gbnVsbCkge1xyXG5cdFx0XHRwYWNrZXRzID0gW107IC8vIGluaXRpYWxpemUgYXJyYXlcclxuXHRcdH1cclxuXHRcdGVsc2Uge1xyXG5cdFx0XHRwYWNrZXRzID0gSlNPTi5wYXJzZShwYWNrZXRzKTsgLy8gUmVzdG9yZSB0aGUganNvbiBwZXJzaXN0ZWQgb2JqZWN0XHJcblx0XHR9XHJcblx0XHRwYWNrZXRzLnB1c2gocGFja2V0KTsgLy8gQWRkIHRoZSBuZXcgb2JqZWN0XHJcblx0XHR3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oXCJNb2RidXNSVFV0cmFjZVwiLCBKU09OLnN0cmluZ2lmeShwYWNrZXRzKSk7XHJcblx0fVxyXG5cclxuXHRidFN0YXRlLnN0YXRzW1wicmVzcG9uc2VUaW1lXCJdID0gTWF0aC5yb3VuZCgoMS4wICogYnRTdGF0ZS5zdGF0c1tcInJlc3BvbnNlVGltZVwiXSAqIChidFN0YXRlLnN0YXRzW1wicmVzcG9uc2VzXCJdICUgNTAwKSArIChlbmRUaW1lIC0gc3RhcnRUaW1lKSkgLyAoKGJ0U3RhdGUuc3RhdHNbXCJyZXNwb25zZXNcIl0gJSA1MDApICsgMSkpO1xyXG5cdGJ0U3RhdGUuc3RhdHNbXCJsYXN0UmVzcG9uc2VUaW1lXCJdID0gTWF0aC5yb3VuZChlbmRUaW1lIC0gc3RhcnRUaW1lKSArIFwiIG1zXCI7XHJcblx0YnRTdGF0ZS5zdGF0c1tcInJlc3BvbnNlc1wiXSsrO1xyXG5cclxuXHRyZXR1cm4gYW5zd2VyO1xyXG59XHJcblxyXG5jb25zdCBzZW5lY2FNU0MgPSBuZXcgc2VuZWNhTW9kdWxlLlNlbmVjYU1TQyhTZW5kQW5kUmVzcG9uc2UpO1xyXG5cclxuLy8gU3RhdGUgcmVhY2hlZCBieSBlYWNoIHN0ZXAgb2YgdGhlIGNvbm5lY3Rpb24gd2hlbiBpdCBzdWNjZWVkc1xyXG5jb25zdCBDT05ORUNUSU9OX1NURVBTID0ge1xyXG5cdFtTdGF0ZS5OT1RfQ09OTkVDVEVEXTogU3RhdGUuREVWSUNFX1BBSVJFRCxcclxuXHRbU3RhdGUuREVWSUNFX1BBSVJFRF06IFN0YXRlLk1FVEVSX0lOSVQsXHJcblx0W1N0YXRlLk1FVEVSX0lOSVRdOiBTdGF0ZS5JRExFXHJcbn07XHJcblxyXG4vKipcclxuICogTWFpbiBsb29wIG9mIHRoZSBtZXRlciBoYW5kbGVyLlxyXG4gKiAqL1xyXG5hc3luYyBmdW5jdGlvbiBzdGF0ZU1hY2hpbmUoKSB7XHJcblx0bGV0IG5leHRBY3Rpb247XHJcblx0Y29uc3QgREVMQVlfTVMgPSAoc2ltdWxhdGlvbiA/IDIwIDogNzUwKTsgLy8gVXBkYXRlIHRoZSBzdGF0dXMgZXZlcnkgWCBtcy5cclxuXHRjb25zdCBUSU1FT1VUX01TID0gKHNpbXVsYXRpb24gPyAxMDAwIDogMzAwMDApOyAvLyBHaXZlIHVwIHNvbWUgb3BlcmF0aW9ucyBhZnRlciBYIG1zLlxyXG5cdGJ0U3RhdGUuc3RhcnRlZCA9IHRydWU7XHJcblxyXG5cdGxvZy5kZWJ1ZyhcIkN1cnJlbnQgc3RhdGU6XCIgKyBidFN0YXRlLnN0YXRlKTtcclxuXHJcblx0Ly8gQ29uc2VjdXRpdmUgc3RhdGUgY291bnRlZC4gQ2FuIGJlIHVzZWQgdG8gdGltZW91dC5cclxuXHRpZiAoYnRTdGF0ZS5zdGF0ZSA9PT0gYnRTdGF0ZS5wcmV2X3N0YXRlKSB7XHJcblx0XHRidFN0YXRlLnN0YXRlX2NwdCsrO1xyXG5cdH0gZWxzZSB7XHJcblx0XHRidFN0YXRlLnN0YXRlX2NwdCA9IDA7XHJcblx0fVxyXG5cclxuXHQvLyBTdG9wIHJlcXVlc3QgZnJvbSBBUElcclxuXHRpZiAoYnRTdGF0ZS5zdG9wUmVxdWVzdCkge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLlNUT1BQSU5HO1xyXG5cdH1cclxuXHJcblx0bG9nLmRlYnVnKFwiU3RhdGU6XCIgKyBidFN0YXRlLnN0YXRlKTtcclxuXHRzd2l0Y2ggKGJ0U3RhdGUuc3RhdGUpIHtcclxuXHRjYXNlIFN0YXRlLk5PVF9DT05ORUNURUQ6IC8vIGluaXRpYWwgc3RhdGUgb24gU3RhcnQoKVxyXG5cdFx0aWYgKHNpbXVsYXRpb24pIHtcclxuXHRcdFx0bmV4dEFjdGlvbiA9IGZha2VQYWlyRGV2aWNlO1xyXG5cdFx0fSBlbHNlIHtcclxuXHRcdFx0bmV4dEFjdGlvbiA9IGJ0UGFpckRldmljZTtcclxuXHRcdH1cclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuQ09OTkVDVElORzogLy8gd2FpdGluZyBmb3IgY29ubmVjdGlvbiB0byBjb21wbGV0ZVxyXG5cdFx0bmV4dEFjdGlvbiA9IHVuZGVmaW5lZDtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuREVWSUNFX1BBSVJFRDogLy8gY29ubmVjdGlvbiBjb21wbGV0ZSwgYWNxdWlyZSBtZXRlciBzdGF0ZVxyXG5cdFx0aWYgKHNpbXVsYXRpb24pIHtcclxuXHRcdFx0bmV4dEFjdGlvbiA9IGZha2VTdWJzY3JpYmU7XHJcblx0XHR9IGVsc2Uge1xyXG5cdFx0XHRuZXh0QWN0aW9uID0gYnRTdWJzY3JpYmU7XHJcblx0XHR9XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLlNVQlNDUklCSU5HOiAvLyB3YWl0aW5nIGZvciBCbHVldG9vdGggaW50ZXJmYWNlc1xyXG5cdFx0bmV4dEFjdGlvbiA9IHVuZGVmaW5lZDtcclxuXHRcdGlmIChidFN0YXRlLnN0YXRlX2NwdCA+IE1hdGguZmxvb3IoVElNRU9VVF9NUyAvIERFTEFZX01TKSkge1xyXG5cdFx0XHQvLyBUaW1lb3V0LCB0cnkgdG8gcmVzdWJzY3JpYmVcclxuXHRcdFx0bG9nLndhcm4oXCJUaW1lb3V0IGluIFNVQlNDUklCSU5HXCIpO1xyXG5cdFx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuREVWSUNFX1BBSVJFRDtcclxuXHRcdFx0YnRTdGF0ZS5zdGF0ZV9jcHQgPSAwO1xyXG5cdFx0fVxyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5NRVRFUl9JTklUOiAvLyByZWFkeSB0byBjb21tdW5pY2F0ZSwgYWNxdWlyZSBtZXRlciBzdGF0dXNcclxuXHRcdG5leHRBY3Rpb24gPSBtZXRlckluaXQ7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLk1FVEVSX0lOSVRJQUxJWklORzogLy8gcmVhZGluZyB0aGUgbWV0ZXIgc3RhdHVzIDogbWV0ZXJJbml0KCkgYWx3YXlzIGxlYXZlcyB0aGlzIHN0YXRlXHJcblx0XHRuZXh0QWN0aW9uID0gdW5kZWZpbmVkO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5JRExFOiAvLyByZWFkeSB0byBwcm9jZXNzIGNvbW1hbmRzIGZyb20gQVBJXHJcblx0XHRpZiAoYnRTdGF0ZS5jb21tYW5kICE9IG51bGwpXHJcblx0XHRcdG5leHRBY3Rpb24gPSBwcm9jZXNzQ29tbWFuZDtcclxuXHRcdGVsc2Uge1xyXG5cdFx0XHRuZXh0QWN0aW9uID0gcmVmcmVzaDtcclxuXHRcdH1cclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgU3RhdGUuRVJST1I6IC8vIGFueXRpbWUgYW4gZXJyb3IgaGFwcGVuc1xyXG5cdFx0bmV4dEFjdGlvbiA9IGRpc2Nvbm5lY3Q7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLkJVU1k6IC8vIHdoaWxlIGEgY29tbWFuZCBpbiBnb2luZyBvbiA6IHRoZSBhY3Rpb24gYWx3YXlzIGxlYXZlcyB0aGlzIHN0YXRlXHJcblx0XHRuZXh0QWN0aW9uID0gdW5kZWZpbmVkO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5TVE9QUElORzpcclxuXHRcdG5leHRBY3Rpb24gPSBkaXNjb25uZWN0O1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBTdGF0ZS5TVE9QUEVEOiAvLyBhZnRlciBhIGRpc2Nvbm5lY3RvciBvciBTdG9wKCkgcmVxdWVzdCwgc3RvcHMgdGhlIHN0YXRlIG1hY2hpbmUuXHJcblx0XHRuZXh0QWN0aW9uID0gdW5kZWZpbmVkO1xyXG5cdFx0YnJlYWs7XHJcblx0ZGVmYXVsdDpcclxuXHRcdGJyZWFrO1xyXG5cdH1cclxuXHJcblx0YnRTdGF0ZS5wcmV2X3N0YXRlID0gYnRTdGF0ZS5zdGF0ZTtcclxuXHRjb25zdCBzdGF0ZUJlZm9yZSA9IGJ0U3RhdGUuc3RhdGU7XHJcblxyXG5cdGlmIChuZXh0QWN0aW9uICE9PSB1bmRlZmluZWQpIHtcclxuXHRcdGNvbnN0IGFjdGlvblN0YXJ0ID0gRGF0ZS5ub3coKTtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdEV4ZWN1dGluZzpcIiArIG5leHRBY3Rpb24ubmFtZSk7XHJcblx0XHR0cnkge1xyXG5cdFx0XHRhd2FpdCBuZXh0QWN0aW9uKCk7XHJcblx0XHRcdGxvZy5kZWJ1ZyhcIlxcdFwiICsgbmV4dEFjdGlvbi5uYW1lICsgXCIgdG9vayBcIiArIChEYXRlLm5vdygpIC0gYWN0aW9uU3RhcnQpICsgXCIgbXNcIik7XHJcblx0XHR9XHJcblx0XHRjYXRjaCAoZSkge1xyXG5cdFx0XHRsb2cuZXJyb3IoXCJFeGNlcHRpb24gaW4gc3RhdGUgbWFjaGluZVwiLCBlKTtcclxuXHRcdH1cclxuXHR9XHJcblx0aWYgKGJ0U3RhdGUuc3RhdGUgIT09IFN0YXRlLlNUT1BQRUQpIHtcclxuXHRcdC8vIEEgY29ubmVjdGlvbiBzdGVwIHRoYXQgc3VjY2VlZGVkIGlzIGZvbGxvd2VkIGJ5IHRoZSBuZXh0IG9uZSByaWdodCBhd2F5IDpcclxuXHRcdC8vIHdhaXRpbmcgYSBmdWxsIHBlcmlvZCBiZXR3ZWVuIGVhY2ggc3RlcCBvbmx5IG1ha2VzIHRoZSBjb25uZWN0aW9uIGxvbmdlci5cclxuXHRcdC8vIEZhaWx1cmVzIGtlZXAgdGhlIHBlcmlvZCwgc28gdGhhdCB0aGUgcmV0cmllcyBkbyBub3QgZmxvb2QgdGhlIG1ldGVyLlxyXG5cdFx0Ly8gQSBjb21tYW5kIHNldCB3aGlsZSB0aGUgYWN0aW9uIHdhcyBydW5uaW5nIGlzIG5vdCBsZWZ0IHdhaXRpbmcgZm9yIGEgZnVsbCBwZXJpb2QgZWl0aGVyLlxyXG5cdFx0Y29uc3QgbmV4dElzQ29tbWFuZCA9IChidFN0YXRlLnN0YXRlID09PSBTdGF0ZS5JRExFICYmIGJ0U3RhdGUuY29tbWFuZCAhPSBudWxsICYmIGJ0U3RhdGUuY29tbWFuZCAhPT0gZmFpbGVkQ29tbWFuZCk7XHJcblx0XHRjb25zdCBkZWxheSA9IChDT05ORUNUSU9OX1NURVBTW3N0YXRlQmVmb3JlXSA9PT0gYnRTdGF0ZS5zdGF0ZSB8fCBuZXh0SXNDb21tYW5kKSA/IDAgOiBERUxBWV9NUztcclxuXHRcdHBhdXNlKGRlbGF5KS50aGVuKCgpID0+IHN0YXRlTWFjaGluZSgpKS5jYXRjaCgoZXJyKSA9PiB7XHJcblx0XHRcdGxvZy5lcnJvcihcIlN0YXRlIG1hY2hpbmUgZXJyb3I6XCIsIGVycik7XHJcblx0XHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5FUlJPUjtcclxuXHRcdH0pOyAvLyBSZWNoZWNrIHN0YXR1cyBpbiBERUxBWV9NUyBtc1xyXG5cdH1cclxuXHRlbHNlIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFRlcm1pbmF0aW5nIFN0YXRlIG1hY2hpbmVcIik7XHJcblx0XHRidFN0YXRlLnN0YXJ0ZWQgPSBmYWxzZTtcclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXVzZSBvZiB0aGUgc3RhdGUgbWFjaGluZSBiZXR3ZWVuIHR3byB0aWNrcywgd2hpY2ggd2FrZUZvckNvbW1hbmQoKSBjYW4gZW5kIGVhcmx5XHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBtcyBkdXJhdGlvbiBvZiB0aGUgcGF1c2VcclxuICogQHJldHVybnMge1Byb21pc2V9IHJlc29sdmVkIGF0IHRoZSBlbmQgb2YgdGhlIHBhdXNlXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXVzZShtcykge1xyXG5cdHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xyXG5cdFx0bGV0IHRpbWVyID0gbnVsbDtcclxuXHRcdGNvbnN0IGRvbmUgPSAoKSA9PiB7XHJcblx0XHRcdGNsZWFyVGltZW91dCh0aW1lcik7XHJcblx0XHRcdGlmIChlbmRQYXVzZSA9PT0gZG9uZSkge1xyXG5cdFx0XHRcdGVuZFBhdXNlID0gbnVsbDtcclxuXHRcdFx0fVxyXG5cdFx0XHRyZXNvbHZlKCk7XHJcblx0XHR9O1xyXG5cdFx0ZW5kUGF1c2UgPSBkb25lO1xyXG5cdFx0dGltZXIgPSBzZXRUaW1lb3V0KGRvbmUsIG1zKTtcclxuXHR9KTtcclxufVxyXG5cclxuLyoqXHJcbiAqIENhbGxlZCBieSB0aGUgQVBJIHdoZW4gaXQgc2V0cyBhIG5ldyBjb21tYW5kIDogYW4gaWRsZSBzdGF0ZSBtYWNoaW5lIHJ1bnMgaXQgYXQgb25jZSxcclxuICogaW5zdGVhZCBvZiB3YWl0aW5nIGZvciB0aGUgZW5kIG9mIGl0cyBwb2xsaW5nIHBlcmlvZC5cclxuICogT3RoZXIgc3RhdGVzIGtlZXAgdGhlaXIgcGVyaW9kLCB3aGljaCBwYWNlcyB0aGUgY29ubmVjdGlvbiByZXRyaWVzIGFuZCB0aGUgdGltZW91dHMuXHJcbiAqL1xyXG5mdW5jdGlvbiB3YWtlRm9yQ29tbWFuZCgpIHtcclxuXHRpZiAoZW5kUGF1c2UgIT0gbnVsbCAmJiBidFN0YXRlLnN0YXRlID09PSBTdGF0ZS5JRExFKSB7XHJcblx0XHRlbmRQYXVzZSgpO1xyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFRlbGxzIHdoZXRoZXIgdGhlIG1ldGVyIGlzIGFscmVhZHkgaW4gdGhlIG1lYXN1cmVtZW50IG1vZGUgb2YgYSBjb21tYW5kLCBzbyB0aGF0IHRoZSBtb2RlXHJcbiAqIGRvZXMgbm90IG5lZWQgdG8gYmUgd3JpdHRlbiBhZ2Fpbi4gVGhlIG1vZGUgaXMgcmVhZCBhZ2FpbiBmcm9tIHRoZSBtZXRlciwgc2luY2UgaXQgbWF5IGhhdmVcclxuICogYmVlbiBjaGFuZ2VkIGFmdGVyIHRoZSBsYXN0IHJlZnJlc2gsIGJ5IGEgcmVzdGFydCBvZiB0aGUgbWV0ZXIgb3IgYnkgYW5vdGhlciBjb25uZWN0aW9uIHRvIGl0IChVU0IpLlxyXG4gKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICogQHBhcmFtIHtDb21tYW5kVHlwZX0gdHlwZSB0eXBlIG9mIHRoZSBjb21tYW5kXHJcbiAqIEByZXR1cm5zIHtib29sZWFufSB0cnVlIGlmIHRoZSBtZXRlciBtZWFzdXJlcyBpbiB0aGlzIG1vZGVcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIGlzSW5NZWFzdXJlbWVudE1vZGUodHlwZSkge1xyXG5cdGlmICghdXRpbHMuaXNNZWFzdXJlbWVudCh0eXBlKSB8fCBidFN0YXRlLm1ldGVyLm1vZGUgIT09IE51bWJlcih0eXBlKSkge1xyXG5cdFx0cmV0dXJuIGZhbHNlO1xyXG5cdH1cclxuXHRyZXR1cm4gKGF3YWl0IHNlbmVjYU1TQy5nZXRDdXJyZW50TW9kZSgpKSA9PT0gTnVtYmVyKHR5cGUpO1xyXG59XHJcblxyXG4vKipcclxuICogQ2FsbGVkIGZyb20gc3RhdGUgbWFjaGluZSB0byBleGVjdXRlIGEgc2luZ2xlIGNvbW1hbmQgZnJvbSBidFN0YXRlLmNvbW1hbmQgcHJvcGVydHlcclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gcHJvY2Vzc0NvbW1hbmQoKSB7XHJcblx0Y29uc3QgY29tbWFuZCA9IGJ0U3RhdGUuY29tbWFuZDtcclxuXHR0cnkge1xyXG5cdFx0bGV0IHJlc3VsdDtcclxuXHJcblx0XHRpZiAoY29tbWFuZCA9PSBudWxsKSB7XHJcblx0XHRcdHJldHVybjtcclxuXHRcdH1cclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5CVVNZO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImNvbW1hbmRzXCJdKys7XHJcblxyXG5cdFx0bG9nLmluZm8oXCJcXHRcXHRFeGVjdXRpbmcgY29tbWFuZCA6XCIgKyBjb21tYW5kKTtcclxuXHJcblx0XHQvLyBTdXNwaWNpb3VzIGNvbW1hbmRzIGFyZSBvbmx5IHJlcG9ydGVkIDogdGhleSB3ZXJlIGFsd2F5cyBhY2NlcHRlZCwgYW5kIGNhbGxlcnMgbWF5IHJlbHkgb24gaXQuXHJcblx0XHRjb25zdCBzdXNwaWNpb3VzID0gdXRpbHMuaXNWYWxpZChjb21tYW5kLnR5cGUpID8gc2VuZWNhTUIudmFsaWRhdGVTZXRwb2ludHMoY29tbWFuZC50eXBlLCBjb21tYW5kLnNldHBvaW50LCBjb21tYW5kLnNldHBvaW50MikgOiBcIlVua25vd24gY29tbWFuZCB0eXBlXCI7XHJcblx0XHRpZiAoc3VzcGljaW91cyAhPSBudWxsKSB7XHJcblx0XHRcdGxvZy53YXJuKFwiXHRcdFN1c3BpY2lvdXMgY29tbWFuZDogXCIgKyBzdXNwaWNpb3VzICsgXCIgKFwiICsgY29tbWFuZCArIFwiKVwiKTtcclxuXHRcdH1cclxuXHJcblx0XHQvLyBUaGUgbWV0ZXIgaXMgc3dpdGNoZWQgT0ZGIGZpcnN0LCBiZWNhdXNlIHNldHBvaW50cyBtdXN0IG5vdCBiZSB3cml0dGVuIHdpdGggYW4gYWN0aXZlIGdlbmVyYXRpb24uXHJcblx0XHQvLyBUd28gY29tbWFuZHMgZG8gbm90IG5lZWQgaXQsIGFuZCBrZWVwIHRoZSBtZXRlciBtZWFzdXJpbmc6XHJcblx0XHQvLyBhIGxpYnJhcnkgc2V0dGluZyBzZW5kcyBub3RoaW5nIHRvIHRoZSBtZXRlciwgYW5kIGEgbWVhc3VyZW1lbnQgaW4gdGhlIGN1cnJlbnQgbW9kZSBjaGFuZ2VzIG5vdGhpbmcgb24gaXQuXHJcblx0XHRsZXQga2VlcE1vZGUgPSBmYWxzZTtcclxuXHRcdGlmICghdXRpbHMuaXNMaWJyYXJ5U2V0dGluZyhjb21tYW5kLnR5cGUpKSB7XHJcblx0XHRcdGtlZXBNb2RlID0gYXdhaXQgaXNJbk1lYXN1cmVtZW50TW9kZShjb21tYW5kLnR5cGUpO1xyXG5cdFx0XHRpZiAoIWtlZXBNb2RlKSB7XHJcblx0XHRcdFx0cmVzdWx0ID0gYXdhaXQgc2VuZWNhTVNDLnN3aXRjaE9mZigpO1xyXG5cdFx0XHRcdGlmIChyZXN1bHQgIT09IFJlc3VsdENvZGUuU1VDQ0VTUykge1xyXG5cdFx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKFwiQ2Fubm90IHN3aXRjaCBtZXRlciBvZmYgYmVmb3JlIGNvbW1hbmQgd3JpdGUhXCIpO1xyXG5cdFx0XHRcdH1cclxuXHRcdFx0fVxyXG5cdFx0fVxyXG5cclxuXHRcdC8vIE5vdyB3cml0ZSB0aGUgc2V0cG9pbnQgb3Igc2V0dGluZ1xyXG5cdFx0aWYgKHV0aWxzLmlzR2VuZXJhdGlvbihjb21tYW5kLnR5cGUpIHx8IHV0aWxzLmlzU2V0dGluZyhjb21tYW5kLnR5cGUpICYmIE51bWJlcihjb21tYW5kLnR5cGUpICE9PSBDb21tYW5kVHlwZS5PRkYpIHtcclxuXHRcdFx0cmVzdWx0ID0gYXdhaXQgc2VuZWNhTVNDLndyaXRlU2V0cG9pbnRzKGNvbW1hbmQudHlwZSwgY29tbWFuZC5zZXRwb2ludCwgY29tbWFuZC5zZXRwb2ludDIpO1xyXG5cdFx0XHRpZiAocmVzdWx0ICE9PSBSZXN1bHRDb2RlLlNVQ0NFU1MpIHtcclxuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJGYWlsdXJlIHRvIHdyaXRlIHNldHBvaW50cyFcIik7XHJcblx0XHRcdH1cclxuXHRcdFx0aWYgKE51bWJlcihjb21tYW5kLnR5cGUpID09PSBDb21tYW5kVHlwZS5TRVRfRVJST1JfQkVFUCkge1xyXG5cdFx0XHRcdGJ0U3RhdGUub3B0aW9uc0NoYW5nZWQgPSB0cnVlO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblxyXG5cdFx0aWYgKCF1dGlscy5pc1NldHRpbmcoY29tbWFuZC50eXBlKSAmJlxyXG5cdFx0XHR1dGlscy5pc1ZhbGlkKGNvbW1hbmQudHlwZSkgJiYgTnVtYmVyKGNvbW1hbmQudHlwZSkgIT09IENvbW1hbmRUeXBlLk9GRikgIC8vIElGIHRoaXMgaXMgYSBzZXR0aW5nLCB3ZSdyZSBkb25lLlxyXG5cdFx0e1xyXG5cdFx0XHQvLyBOb3cgd3JpdGUgdGhlIG1vZGUgc2V0XHJcblx0XHRcdHJlc3VsdCA9IGtlZXBNb2RlID8gYXdhaXQgc2VuZWNhTVNDLmtlZXBNb2RlKGNvbW1hbmQudHlwZSkgOiBhd2FpdCBzZW5lY2FNU0MuY2hhbmdlTW9kZShjb21tYW5kLnR5cGUpO1xyXG5cdFx0XHRpZiAocmVzdWx0ICE9PSBSZXN1bHRDb2RlLlNVQ0NFU1MpIHtcclxuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJGYWlsdXJlIHRvIGNoYW5nZSBtZXRlciBtb2RlIVwiKTtcclxuXHRcdFx0fVxyXG5cdFx0fVxyXG5cclxuXHRcdC8vIENhbGxlciBleHBlY3RzIGEgdmFsaWQgcHJvcGVydHkgaW4gR2V0U3RhdGUoKSBvbmNlIGNvbW1hbmQgaXMgZXhlY3V0ZWQuXHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZWZyZXNoaW5nIGN1cnJlbnQgc3RhdGVcIik7XHJcblx0XHRsZXQgcmVmcmVzaGVkID0gZmFsc2U7XHJcblx0XHRmb3IgKGxldCBhdHRlbXB0ID0gMDsgYXR0ZW1wdCA8IE1BWF9SRUZSRVNIX0FUVEVNUFRTICYmICFyZWZyZXNoZWQ7IGF0dGVtcHQrKykge1xyXG5cdFx0XHRyZWZyZXNoZWQgPSBhd2FpdCByZWZyZXNoKCk7XHJcblx0XHR9XHJcblx0XHRpZiAoIXJlZnJlc2hlZCkge1xyXG5cdFx0XHQvLyBUaGUgY29tbWFuZCBpcyBub3Qgc2VudCBhZ2FpbiA6IHRoZSBtZXRlciBtYXkgYmUgZXhlY3V0aW5nIGl0IChwdWxzZXMuLi4pLlxyXG5cdFx0XHQvLyBJdCBpcyByZXBvcnRlZCBpbiBlcnJvciwgc2luY2UgdGhlIHZhbHVlcyBvZiBHZXRTdGF0ZSgpIGFyZSB0aG9zZSBmcm9tIGJlZm9yZSB0aGUgY29tbWFuZC5cclxuXHRcdFx0bG9nLmVycm9yKFwiKiogY2Fubm90IHJlYWQgdGhlIG1ldGVyIHN0YXRlIGFmdGVyIGNvbW1hbmQ6IFwiICsgY29tbWFuZCk7XHJcblx0XHRcdGZhaWxDb21tYW5kKGNvbW1hbmQpO1xyXG5cdFx0XHRyZXR1cm47XHJcblx0XHR9XHJcblxyXG5cdFx0Y29tbWFuZC5lcnJvciA9IGZhbHNlO1xyXG5cdFx0Y29tbWFuZC5wZW5kaW5nID0gZmFsc2U7XHJcblx0XHQvLyBBIG5ldyBjb21tYW5kIG1heSBoYXZlIHJlcGxhY2VkIHRoaXMgb25lIGFmdGVyIGEgY2FsbGVyIHRpbWVvdXRcclxuXHRcdGlmIChidFN0YXRlLmNvbW1hbmQgPT09IGNvbW1hbmQpIHtcclxuXHRcdFx0YnRTdGF0ZS5jb21tYW5kID0gbnVsbDtcclxuXHRcdH1cclxuXHRcdGZhaWxlZENvbW1hbmQgPSBudWxsO1xyXG5cclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5JRExFO1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0Q29tcGxldGVkIGNvbW1hbmQgZXhlY3V0ZWRcIik7XHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy5lcnJvcihcIioqIGVycm9yIHdoaWxlIGV4ZWN1dGluZyBjb21tYW5kOiBcIiArIGVycik7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuTUVURVJfSU5JVDtcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJleGNlcHRpb25zXCJdKys7XHJcblx0XHRpZiAoZXJyIGluc3RhbmNlb2YgbW9kYnVzLk1vZGJ1c0Vycm9yKVxyXG5cdFx0XHRidFN0YXRlLnN0YXRzW1wibW9kYnVzX2Vycm9yc1wiXSsrO1xyXG5cclxuXHRcdC8vIFRoZSBjb21tYW5kIHN0YXlzIGFjdGl2ZSBhbmQgd2lsbCBiZSByZXRyaWVkLCBidXQgbm90IGZvcmV2ZXJcclxuXHRcdGlmIChmYWlsZWRDb21tYW5kICE9PSBjb21tYW5kKSB7XHJcblx0XHRcdGZhaWxlZENvbW1hbmQgPSBjb21tYW5kO1xyXG5cdFx0XHRmYWlsZWRBdHRlbXB0cyA9IDA7XHJcblx0XHR9XHJcblx0XHRmYWlsZWRBdHRlbXB0cysrO1xyXG5cdFx0aWYgKGZhaWxlZEF0dGVtcHRzID49IE1BWF9DT01NQU5EX0FUVEVNUFRTKSB7XHJcblx0XHRcdGxvZy5lcnJvcihcIioqIGNvbW1hbmQgYWJhbmRvbmVkIGFmdGVyIFwiICsgZmFpbGVkQXR0ZW1wdHMgKyBcIiBhdHRlbXB0czogXCIgKyBjb21tYW5kKTtcclxuXHRcdFx0ZmFpbENvbW1hbmQoY29tbWFuZCk7XHJcblx0XHR9XHJcblx0XHRyZXR1cm47XHJcblx0fVxyXG59XHJcblxyXG4vKipcclxuICogUmVwb3J0cyBhIGNvbW1hbmQgYXMgZmFpbGVkIHRvIHRoZSBjYWxsZXIgd2FpdGluZyBvbiBpdFxyXG4gKiBAcGFyYW0ge0NvbW1hbmR9IGNvbW1hbmRcclxuICovXHJcbmZ1bmN0aW9uIGZhaWxDb21tYW5kKGNvbW1hbmQpIHtcclxuXHRjb21tYW5kLmVycm9yID0gdHJ1ZTtcclxuXHRjb21tYW5kLnBlbmRpbmcgPSBmYWxzZTtcclxuXHRpZiAoYnRTdGF0ZS5jb21tYW5kID09PSBjb21tYW5kKSB7XHJcblx0XHRidFN0YXRlLmNvbW1hbmQgPSBudWxsO1xyXG5cdH1cclxuXHRmYWlsZWRDb21tYW5kID0gbnVsbDtcclxuXHRmYWlsZWRBdHRlbXB0cyA9IDA7XHJcbn1cclxuXHJcbmZ1bmN0aW9uIGdldEV4cGVjdGVkU3RhdGVIZXgoKSB7XHJcblx0Ly8gU2ltdWxhdGUgY3VycmVudCBtb2RlIGFuc3dlciBhY2NvcmRpbmcgdG8gbGFzdCBjb21tYW5kLlxyXG5cdGxldCBzdGF0ZUhleCA9IChDb21tYW5kVHlwZS5PRkYpLnRvU3RyaW5nKDE2KTtcclxuXHQvLyBTZXR0aW5ncyBhbmQgdW5rbm93biB0eXBlcyBhcmUgbm90IG1vZGVzIDogdGhlIG1ldGVyIHN0YXlzIE9GRiBhZnRlciB0aGVtXHJcblx0aWYgKHV0aWxzLmlzTWVhc3VyZW1lbnQoYnRTdGF0ZS5jb21tYW5kPy50eXBlKSB8fCB1dGlscy5pc0dlbmVyYXRpb24oYnRTdGF0ZS5jb21tYW5kPy50eXBlKSkge1xyXG5cdFx0c3RhdGVIZXggPSAoYnRTdGF0ZS5jb21tYW5kLnR5cGUpLnRvU3RyaW5nKDE2KTtcclxuXHR9XHJcblx0Ly8gQWRkIGxlYWRpbmcgMFxyXG5cdHdoaWxlIChzdGF0ZUhleC5sZW5ndGggPCAyKVxyXG5cdFx0c3RhdGVIZXggPSBcIjBcIiArIHN0YXRlSGV4O1xyXG5cdHJldHVybiBzdGF0ZUhleDtcclxufVxyXG4vKipcclxuICogVXNlZCB0byBzaW11bGF0ZSBSVFUgYW5zd2Vyc1xyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBjb21tYW5kIHJlYWwgcmVxdWVzdFxyXG4gKiBAcmV0dXJucyB7QXJyYXlCdWZmZXJ9IGZha2UgYW5zd2VyXHJcbiAqL1xyXG5mdW5jdGlvbiBmYWtlUmVzcG9uc2UoY29tbWFuZCkge1xyXG5cdGNvbnN0IGNvbW1hbmRIZXggPSB1dGlscy5idWYyaGV4KGNvbW1hbmQpO1xyXG5cdGNvbnN0IGZvcmdlZEFuc3dlcnMgPSB7XHJcblx0XHRcIjE5IDAzIDAwIDY0IDAwIDAxIGM2IDBkXCI6IFwiMTkgMDMgMDIgMDBcIiArIGdldEV4cGVjdGVkU3RhdGVIZXgoKSArIFwiICQkJCRcIiwgLy8gQ3VycmVudCBzdGF0ZVxyXG5cdFx0XCJkZWZhdWx0IDAzXCI6IFwiMTkgMDMgMDYgMDAwMSAwMDAxIDAwMDEgJCQkJFwiIC8vIGRlZmF1bHQgYW5zd2VyIGZvciBGQzNcclxuXHR9O1xyXG5cdGZvcmdlZEFuc3dlcnNbdXRpbHMuYnVmMmhleChzZW5lY2FNQi5tYWtlTWFpbkZsYWdzUmVxdWVzdCgpKV0gPVxyXG5cdFx0XCIxOSAwMyAwMiBcIiArIHNpbXVsYXRlZEZsYWdzLnRvU3RyaW5nKDE2KS5wYWRTdGFydCg0LCBcIjBcIikgKyBcIiAkJCQkXCI7IC8vIE1haW4gZmxhZ3NcclxuXHJcblx0Ly8gQXMgdGhlIG1ldGVyIGRvZXMsIGtlZXAgdGhlIGZsYWdzIGNoYW5nZWQgdGhyb3VnaCB0aGUgQ01EIHJlZ2lzdGVyXHJcblx0Y29uc3QgcmVxdWVzdCA9IG5ldyBEYXRhVmlldyhjb21tYW5kKTtcclxuXHRpZiAocmVxdWVzdC5ieXRlTGVuZ3RoID49IDEzICYmIHJlcXVlc3QuZ2V0VWludDgoMSkgPT09IDE2ICYmIHJlcXVlc3QuZ2V0VWludDE2KDIsIGZhbHNlKSA9PT0gc2VuZWNhTUIuTVNDUmVnaXN0ZXJzLkNNRFxyXG5cdFx0JiYgcmVxdWVzdC5nZXRVaW50MTYoNCwgZmFsc2UpID09PSAzICYmIHJlcXVlc3QuZ2V0VWludDE2KDcsIGZhbHNlKSA9PT0gMikge1xyXG5cdFx0Y29uc3QgbWFzayA9IHJlcXVlc3QuZ2V0VWludDE2KDExLCBmYWxzZSkgJiAweGIwMWY7XHJcblx0XHRzaW11bGF0ZWRGbGFncyA9IChyZXF1ZXN0LmdldFVpbnQxNig5LCBmYWxzZSkgPT09IDIpID8gKHNpbXVsYXRlZEZsYWdzICYgfm1hc2spIDogKHNpbXVsYXRlZEZsYWdzIHwgbWFzayk7XHJcblx0fVxyXG5cclxuXHQvLyBTdGFydCB3aXRoIHRoZSBkZWZhdWx0IGFuc3dlclxyXG5cdGxldCByZXNwb25zZUhleCA9IGZvcmdlZEFuc3dlcnNbXCJkZWZhdWx0IFwiICsgY29tbWFuZEhleC5zcGxpdChcIiBcIilbMV1dO1xyXG5cdGlmIChjb21tYW5kSGV4LnNwbGl0KFwiIFwiKVsxXSA9PT0gXCIxMFwiKSB7XHJcblx0XHQvLyBBcyB0aGUgbWV0ZXIgZG9lcywgY29uZmlybSB0aGUgYWRkcmVzcyBhbmQgdGhlIG51bWJlciBvZiByZWdpc3RlcnMgb2YgdGhlIHJlcXVlc3RcclxuXHRcdHJlc3BvbnNlSGV4ID0gY29tbWFuZEhleC5zcGxpdChcIiBcIikuc2xpY2UoMCwgNikuam9pbihcIiBcIikgKyBcIiAkJCQkXCI7XHJcblx0fVxyXG5cclxuXHQvLyBEbyB3ZSBoYXZlIGEgZm9yZ2VkIGFuc3dlcj9cclxuXHRpZiAoZm9yZ2VkQW5zd2Vyc1tjb21tYW5kSGV4XSAhPT0gdW5kZWZpbmVkKSB7XHJcblx0XHRyZXNwb25zZUhleCA9IGZvcmdlZEFuc3dlcnNbY29tbWFuZEhleF07XHJcblx0fVxyXG5cdGVsc2Uge1xyXG5cdFx0Ly8gTG9vayBpbnRvIHJlZ2lzdGVyZWQgdHJhY2VzXHJcblx0XHRjb25zdCBmb3VuZCA9IFtdO1xyXG5cdFx0Zm9yIChjb25zdCB0cmFjZSBvZiB0ZXN0RGF0YS50ZXN0VHJhY2VzKSB7XHJcblx0XHRcdGlmICh0cmFjZVtcInJlcXVlc3RcIl0gPT09IGNvbW1hbmRIZXgpIHtcclxuXHRcdFx0XHRmb3VuZC5wdXNoKHRyYWNlW1wiYW5zd2VyXCJdKTtcclxuXHRcdFx0fVxyXG5cdFx0fVxyXG5cdFx0aWYgKGZvdW5kLmxlbmd0aCA+IDApIHtcclxuXHRcdFx0Ly8gU2VsZWN0IGEgcmFuZG9tIGFuc3dlciBmcm9tIHRoZSByZWdpc3RlcmVkIHRyYWNlXHJcblx0XHRcdHJlc3BvbnNlSGV4ID0gZm91bmRbTWF0aC5mbG9vcigoTWF0aC5yYW5kb20oKSAqIGZvdW5kLmxlbmd0aCkpXTtcclxuXHRcdH1cclxuXHRcdGVsc2Uge1xyXG5cdFx0XHRjb25zb2xlLmluZm8oY29tbWFuZEhleCArIFwiIG5vdCBmb3VuZCBpbiB0ZXN0IHRyYWNlc1wiKTtcclxuXHRcdH1cclxuXHR9XHJcblxyXG5cdC8vIENvbXB1dGUgQ1JDIGlmIG5lZWRlZFxyXG5cdGlmIChyZXNwb25zZUhleC5pbmNsdWRlcyhcIiQkJCRcIikpIHtcclxuXHRcdHJlc3BvbnNlSGV4ID0gcmVzcG9uc2VIZXgucmVwbGFjZShcIiQkJCRcIiwgXCJcIik7XHJcblx0XHRsZXQgY3JjID0gbW9kYnVzLmNyYzE2KG5ldyBVaW50OEFycmF5KHV0aWxzLmhleDJidWYocmVzcG9uc2VIZXgpKSkudG9TdHJpbmcoMTYpO1xyXG5cdFx0d2hpbGUgKGNyYy5sZW5ndGggPCA0KVxyXG5cdFx0XHRjcmMgPSBcIjBcIiArIGNyYztcclxuXHRcdHJlc3BvbnNlSGV4ID0gcmVzcG9uc2VIZXggKyBjcmMuc3Vic3RyaW5nKDIsIDQpICsgY3JjLnN1YnN0cmluZygwLCAyKTtcclxuXHR9XHJcblxyXG5cdGxvZy5kZWJ1ZyhcIjw8IFwiICsgcmVzcG9uc2VIZXgpO1xyXG5cdHJldHVybiB1dGlscy5oZXgyYnVmKHJlc3BvbnNlSGV4KTtcclxufVxyXG5cclxuLyoqXHJcbiAqIEFjcXVpcmUgdGhlIGN1cnJlbnQgbW9kZSBhbmQgc2VyaWFsIG51bWJlciBvZiB0aGUgZGV2aWNlLlxyXG4gKiAqL1xyXG5hc3luYyBmdW5jdGlvbiBtZXRlckluaXQoKSB7XHJcblx0dHJ5IHtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5NRVRFUl9JTklUSUFMSVpJTkc7XHJcblx0XHRidFN0YXRlLm1ldGVyLnNlcmlhbCA9IGF3YWl0IHNlbmVjYU1TQy5nZXRTZXJpYWxOdW1iZXIoKTtcclxuXHRcdGxvZy5pbmZvKFwiXFx0XFx0U2VyaWFsIG51bWJlcjpcIiArIGJ0U3RhdGUubWV0ZXIuc2VyaWFsKTtcclxuXHJcblx0XHRidFN0YXRlLm1ldGVyLmZpcm13YXJlID0gYXdhaXQgc2VuZWNhTVNDLmdldEZpcm13YXJlVmVyc2lvbigpO1xyXG5cdFx0bG9nLmluZm8oXCJcXHRcXHRGaXJtd2FyZSB2ZXJzaW9uOlwiICsgYnRTdGF0ZS5tZXRlci5maXJtd2FyZSk7XHJcblxyXG5cdFx0YnRTdGF0ZS5tZXRlci5tb2RlID0gYXdhaXQgc2VuZWNhTVNDLmdldEN1cnJlbnRNb2RlKCk7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRDdXJyZW50IG1vZGU6XCIgKyBidFN0YXRlLm1ldGVyLm1vZGUpO1xyXG5cclxuXHRcdGJ0U3RhdGUubWV0ZXIuYmF0dGVyeSA9IGF3YWl0IHNlbmVjYU1TQy5nZXRCYXR0ZXJ5Vm9sdGFnZSgpO1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0QmF0dGVyeSAoVik6XCIgKyBidFN0YXRlLm1ldGVyLmJhdHRlcnkpO1xyXG5cclxuXHRcdGJ0U3RhdGUubWV0ZXIuZXJyb3JCZWVwID0gYXdhaXQgc2VuZWNhTVNDLmdldEVycm9yQmVlcCgpO1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0RXJyb3IgYmVlcDpcIiArIGJ0U3RhdGUubWV0ZXIuZXJyb3JCZWVwKTtcclxuXHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuSURMRTtcclxuXHR9XHJcblx0Y2F0Y2ggKGVycikge1xyXG5cdFx0bG9nLndhcm4oXCJFcnJvciB3aGlsZSBpbml0aWFsaXppbmcgbWV0ZXIgOlwiICsgZXJyKTtcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJleGNlcHRpb25zXCJdKys7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuREVWSUNFX1BBSVJFRDtcclxuXHRcdGlmIChlcnIgaW5zdGFuY2VvZiBtb2RidXMuTW9kYnVzRXJyb3IpXHJcblx0XHRcdGJ0U3RhdGUuc3RhdHNbXCJtb2RidXNfZXJyb3JzXCJdKys7XHJcblx0fVxyXG59XHJcblxyXG4vKlxyXG4gKiBDbG9zZSB0aGUgYmx1ZXRvb3RoIGludGVyZmFjZSAodW5wYWlyKVxyXG4gKiAqL1xyXG5hc3luYyBmdW5jdGlvbiBkaXNjb25uZWN0KCkge1xyXG5cdGJ0U3RhdGUuY29tbWFuZCA9IG51bGw7XHJcblx0dHJ5IHtcclxuXHRcdGlmIChidFN0YXRlLmJ0RGV2aWNlICE9IG51bGwpIHtcclxuXHRcdFx0aWYgKGJ0U3RhdGUuYnREZXZpY2U/LmdhdHQ/LmNvbm5lY3RlZCkge1xyXG5cdFx0XHRcdGxvZy53YXJuKFwiKiBDYWxsaW5nIGRpc2Nvbm5lY3Qgb24gYnRkZXZpY2VcIik7XHJcblx0XHRcdFx0Ly8gQXZvaWQgdGhlIGV2ZW50IGZpcmluZyB3aGljaCBtYXkgbGVhZCB0byBhdXRvLXJlY29ubmVjdFxyXG5cdFx0XHRcdGJ0U3RhdGUuYnREZXZpY2UucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImdhdHRzZXJ2ZXJkaXNjb25uZWN0ZWRcIiwgb25EaXNjb25uZWN0ZWQpO1xyXG5cdFx0XHRcdGJ0U3RhdGUuYnREZXZpY2UuZ2F0dC5kaXNjb25uZWN0KCk7XHJcblx0XHRcdH1cclxuXHRcdH1cclxuXHRcdGJ0U3RhdGUuYnRTZXJ2aWNlID0gbnVsbDtcclxuXHR9XHJcblx0Y2F0Y2ggeyAvKiBhbHJlYWR5IGRpc2Nvbm5lY3RlZCAqLyB9XHJcblx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLlNUT1BQRUQ7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBFdmVudCBjYWxsZWQgYnkgYnJvd3NlciBCVCBhcGkgd2hlbiB0aGUgZGV2aWNlIGRpc2Nvbm5lY3RcclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gb25EaXNjb25uZWN0ZWQoKSB7XHJcblx0bG9nLndhcm4oXCIqIEdBVFQgU2VydmVyIGRpc2Nvbm5lY3RlZCBldmVudCwgd2lsbCB0cnkgdG8gcmVjb25uZWN0ICpcIik7XHJcblx0YnRTdGF0ZS5idFNlcnZpY2UgPSBudWxsO1xyXG5cdGJ0U3RhdGUuc3RhdHNbXCJHQVRUIGRpc2Nvbm5lY3RzXCJdKys7XHJcblx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkRFVklDRV9QQUlSRUQ7IC8vIFRyeSB0byBhdXRvLXJlY29ubmVjdCB0aGUgaW50ZXJmYWNlcyB3aXRob3V0IHBhaXJpbmdcclxufVxyXG5cclxuLyoqXHJcbiAqIEpvaW5zIHRoZSBhcmd1bWVudHMgaW50byBhIHNpbmdsZSBidWZmZXJcclxuICogQHJldHVybnMge0J1ZmZlcn0gY29uY2F0ZW5hdGVkIGJ1ZmZlclxyXG4gKi9cclxuZnVuY3Rpb24gYXJyYXlCdWZmZXJDb25jYXQoLi4uYnVmZmVycykge1xyXG5cdGxldCBsZW5ndGggPSAwO1xyXG5cclxuXHRmb3IgKGNvbnN0IGJ1ZmZlciBvZiBidWZmZXJzKSB7XHJcblx0XHRsZW5ndGggKz0gYnVmZmVyLmJ5dGVMZW5ndGg7XHJcblx0fVxyXG5cclxuXHRjb25zdCBqb2luZWQgPSBuZXcgVWludDhBcnJheShsZW5ndGgpO1xyXG5cdGxldCBvZmZzZXQgPSAwO1xyXG5cclxuXHRmb3IgKGNvbnN0IGJ1ZmZlciBvZiBidWZmZXJzKSB7XHJcblx0XHRqb2luZWQuc2V0KG5ldyBVaW50OEFycmF5KGJ1ZmZlciksIG9mZnNldCk7XHJcblx0XHRvZmZzZXQgKz0gYnVmZmVyLmJ5dGVMZW5ndGg7XHJcblx0fVxyXG5cclxuXHRyZXR1cm4gam9pbmVkLmJ1ZmZlcjtcclxufVxyXG5cclxuLyoqXHJcbiAqIEV2ZW50IGNhbGxlZCBieSBibHVldG9vdGggY2hhcmFjdGVyaXN0aWNzIHdoZW4gcmVjZWl2aW5nIGRhdGFcclxuICogQHBhcmFtIHthbnl9IGV2ZW50XHJcbiAqL1xyXG5mdW5jdGlvbiBoYW5kbGVOb3RpZmljYXRpb25zKGV2ZW50KSB7XHJcblx0Y29uc3QgdmFsdWUgPSBldmVudC50YXJnZXQudmFsdWU7XHJcblx0aWYgKHZhbHVlICE9IG51bGwpIHtcclxuXHRcdC8vIFRoZSB2YWx1ZSBpcyBhIHZpZXcgOiBpdCBtYXkgY292ZXIgb25seSBhIHBhcnQgb2YgaXRzIGJ1ZmZlclxyXG5cdFx0Y29uc3Qgc3RhcnQgPSB2YWx1ZS5ieXRlT2Zmc2V0ID8/IDA7XHJcblx0XHRjb25zdCByZWNlaXZlZCA9IHZhbHVlLmJ1ZmZlci5zbGljZShzdGFydCwgc3RhcnQgKyAodmFsdWUuYnl0ZUxlbmd0aCA/PyB2YWx1ZS5idWZmZXIuYnl0ZUxlbmd0aCkpO1xyXG5cdFx0bG9nLmRlYnVnKFwiPDwgXCIgKyB1dGlscy5idWYyaGV4KHJlY2VpdmVkKSk7XHJcblx0XHRpZiAoYnRTdGF0ZS5yZXNwb25zZSAhPSBudWxsKSB7XHJcblx0XHRcdC8vIFByZXZlbnQgbWVtb3J5IGxlYWsgYnkgbGltaXRpbmcgbWF4aW11bSByZXNwb25zZSBidWZmZXIgc2l6ZVxyXG5cdFx0XHRjb25zdCBNQVhfUkVTUE9OU0VfU0laRSA9IDEwMjQ7IC8vIDFLQiBsaW1pdCBmb3IgbW9kYnVzIHJlc3BvbnNlc1xyXG5cdFx0XHRjb25zdCBuZXdTaXplID0gYnRTdGF0ZS5yZXNwb25zZS5ieXRlTGVuZ3RoICsgcmVjZWl2ZWQuYnl0ZUxlbmd0aDtcclxuXHRcdFx0aWYgKG5ld1NpemUgPiBNQVhfUkVTUE9OU0VfU0laRSkge1xyXG5cdFx0XHRcdGxvZy53YXJuKFwiUmVzcG9uc2UgYnVmZmVyIHRvbyBsYXJnZSwgcmVzZXR0aW5nXCIpO1xyXG5cdFx0XHRcdGJ0U3RhdGUucmVzcG9uc2UgPSByZWNlaXZlZDtcclxuXHRcdFx0fSBlbHNlIHtcclxuXHRcdFx0XHRidFN0YXRlLnJlc3BvbnNlID0gYXJyYXlCdWZmZXJDb25jYXQoYnRTdGF0ZS5yZXNwb25zZSwgcmVjZWl2ZWQpO1xyXG5cdFx0XHR9XHJcblx0XHR9IGVsc2Uge1xyXG5cdFx0XHRidFN0YXRlLnJlc3BvbnNlID0gcmVjZWl2ZWQ7XHJcblx0XHR9XHJcblx0fVxyXG59XHJcblxyXG4vKipcclxuICogVGV4dCBrZXB0IGluIGJ0U3RhdGUubGFzdEVycm9yIGZvciBhIGZhaWxlZCBjb25uZWN0aW9uIHN0ZXAuXHJcbiAqIFRoZSBuYW1lIHRlbGxzIHRoZSBicm93c2VyIGVycm9ycyBhcGFydCAoTm90Rm91bmRFcnJvciB3aGVuIHRoZSB1c2VyIGNsb3NlcyB0aGUgZGV2aWNlIGNob29zZXIpLlxyXG4gKiBAcGFyYW0ge0Vycm9yfSBlcnJcclxuICogQHJldHVybnMge3N0cmluZ30gZGVzY3JpcHRpb24gb2YgdGhlIGVycm9yXHJcbiAqL1xyXG5mdW5jdGlvbiBkZXNjcmliZUVycm9yKGVycikge1xyXG5cdGNvbnN0IG5hbWUgPSAoZXJyPy5uYW1lICYmIGVyci5uYW1lICE9PSBcIkVycm9yXCIpID8gZXJyLm5hbWUgKyBcIjogXCIgOiBcIlwiO1xyXG5cdHJldHVybiBuYW1lICsgKGVycj8ubWVzc2FnZSA/PyBlcnIpO1xyXG59XHJcblxyXG4vKipcclxuICogU3RhcnRzIHRoZSBzZWxlY3Rpb24gb2YgdGhlIGRldmljZS4gVGhlIEFQSSBjYWxscyBpdCBkaXJlY3RseSB3aGVuIHRoZSBzdGF0ZSBtYWNoaW5lXHJcbiAqIHdvdWxkIG9ubHkgZG8gaXQgYXQgaXRzIG5leHQgdGljaywgd2hpY2ggaXMgb3V0c2lkZSB0aGUgdXNlciBnZXN0dXJlLlxyXG4gKiBOZXZlciByZWplY3RzIDogYSBmYWlsdXJlIGVuZHMgaW4gdGhlIEVSUk9SIHN0YXRlLlxyXG4gKiBAcmV0dXJucyB7UHJvbWlzZX0gcmVzb2x2ZWQgd2hlbiB0aGUgZGV2aWNlIGlzIHNlbGVjdGVkLCBvciB0aGUgc2VsZWN0aW9uIGhhcyBmYWlsZWRcclxuICovXHJcbmZ1bmN0aW9uIHBhaXJEZXZpY2UoKSB7XHJcblx0cmV0dXJuIHNpbXVsYXRpb24gPyBmYWtlUGFpckRldmljZSgpIDogYnRQYWlyRGV2aWNlKCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUaGlzIGZ1bmN0aW9uIHdpbGwgc3VjY2VlZCBvbmx5IGlmIGNhbGxlZCBhcyBhIGNvbnNlcXVlbmNlIG9mIGEgdXNlci1nZXN0dXJlXHJcbiAqIEUuZy4gYnV0dG9uIGNsaWNrLiBUaGlzIGlzIGR1ZSB0byBCbHVlVG9vdGggQVBJIHNlY3VyaXR5IG1vZGVsLlxyXG4gKiAqL1xyXG5hc3luYyBmdW5jdGlvbiBidFBhaXJEZXZpY2UoKSB7XHJcblx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkNPTk5FQ1RJTkc7XHJcblx0Y29uc3QgZm9yY2VTZWxlY3Rpb24gPSBidFN0YXRlLm9wdGlvbnNbXCJmb3JjZURldmljZVNlbGVjdGlvblwiXTtcclxuXHRsb2cuZGVidWcoXCJidFBhaXJEZXZpY2UoXCIgKyBmb3JjZVNlbGVjdGlvbiArIFwiKVwiKTtcclxuXHRidFN0YXRlLmxhc3RFcnJvciA9IFwiXCI7XHJcblx0dHJ5IHtcclxuXHRcdGNvbnN0IGJ0ID0gKHR5cGVvZiBuYXZpZ2F0b3IgIT09IFwidW5kZWZpbmVkXCIpID8gbmF2aWdhdG9yLmJsdWV0b290aCA6IG51bGw7XHJcblx0XHRpZiAoYnQgPT0gbnVsbCB8fCB0eXBlb2YgKGJ0LnJlcXVlc3REZXZpY2UpICE9PSBcImZ1bmN0aW9uXCIpIHtcclxuXHRcdFx0dGhyb3cgbmV3IEVycm9yKEJMVUVUT09USF9VTlNVUFBPUlRFRCk7XHJcblx0XHR9XHJcblx0XHRsZXQgZGV2aWNlID0gbnVsbDtcclxuXHJcblx0XHQvLyBEbyB3ZSBhbHJlYWR5IGhhdmUgcGVybWlzc2lvbj9cclxuXHRcdC8vIE5vdGhpbmcgaXMgYXdhaXRlZCBiZWZvcmUgcmVxdWVzdERldmljZSgpIG90aGVyd2lzZSA6IHRoZSBkZXZpY2UgY2hvb3NlciBvbmx5IG9wZW5zXHJcblx0XHQvLyBkdXJpbmcgYSB1c2VyIGdlc3R1cmUsIHdoaWNoIHNvbWUgaW1wbGVtZW50YXRpb25zIGNvbnNpZGVyIG92ZXIgYWZ0ZXIgdGhlIGZpcnN0IHdhaXQuXHJcblx0XHRpZiAodHlwZW9mIChidC5nZXREZXZpY2VzKSA9PT0gXCJmdW5jdGlvblwiICYmICFmb3JjZVNlbGVjdGlvbikge1xyXG5cdFx0XHRpZiAodHlwZW9mIChidC5nZXRBdmFpbGFiaWxpdHkpID09PSBcImZ1bmN0aW9uXCIpIHtcclxuXHRcdFx0XHRjb25zdCBhdmFpbGFiaWxpdHkgPSBhd2FpdCBidC5nZXRBdmFpbGFiaWxpdHkoKTtcclxuXHRcdFx0XHRpZiAoIWF2YWlsYWJpbGl0eSkge1xyXG5cdFx0XHRcdFx0bG9nLmVycm9yKFwiQmx1ZXRvb3RoIG5vdCBhdmFpbGFibGUgaW4gYnJvd3Nlci5cIik7XHJcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJCcm93c2VyIGRvZXMgbm90IHByb3ZpZGUgYmx1ZXRvb3RoXCIpO1xyXG5cdFx0XHRcdH1cclxuXHRcdFx0fVxyXG5cdFx0XHRjb25zdCBhdmFpbGFibGVEZXZpY2VzID0gYXdhaXQgYnQuZ2V0RGV2aWNlcygpO1xyXG5cdFx0XHRhdmFpbGFibGVEZXZpY2VzLmZvckVhY2goZnVuY3Rpb24gKGRldikge1xyXG5cdFx0XHRcdGxvZy5kZWJ1ZyhcIkZvdW5kIGF1dGhvcml6ZWQgZGV2aWNlIDpcIiArIGRldi5uYW1lKTtcclxuXHRcdFx0XHRpZiAoZGV2Lm5hbWU/LnN0YXJ0c1dpdGgoXCJNU0NcIikpXHJcblx0XHRcdFx0XHRkZXZpY2UgPSBkZXY7XHJcblx0XHRcdH0pO1xyXG5cdFx0XHRsb2cuZGVidWcoXCJuYXZpZ2F0b3IuYmx1ZXRvb3RoLmdldERldmljZXMoKT1cIiArIGRldmljZSk7XHJcblx0XHR9XHJcblx0XHQvLyBJZiBub3QsIHJlcXVlc3QgZnJvbSB1c2VyXHJcblx0XHRpZiAoZGV2aWNlID09IG51bGwpIHtcclxuXHRcdFx0ZGV2aWNlID0gYXdhaXQgYnQucmVxdWVzdERldmljZSh7XHJcblx0XHRcdFx0YWNjZXB0QWxsRGV2aWNlczogZmFsc2UsXHJcblx0XHRcdFx0ZmlsdGVyczogW3sgbmFtZVByZWZpeDogXCJNU0NcIiB9XSxcclxuXHRcdFx0XHRvcHRpb25hbFNlcnZpY2VzOiBbQmx1ZVRvb3RoTVNDLlNlcnZpY2VVdWlkXVxyXG5cdFx0XHR9KTtcclxuXHRcdH1cclxuXHRcdGJ0U3RhdGUuYnREZXZpY2UgPSBkZXZpY2U7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuREVWSUNFX1BBSVJFRDtcclxuXHRcdGxvZy5pbmZvKFwiQmx1ZXRvb3RoIGRldmljZSBcIiArIGRldmljZS5uYW1lICsgXCIgY29ubmVjdGVkLlwiKTtcclxuXHR9XHJcblx0Y2F0Y2ggKGVycikge1xyXG5cdFx0bG9nLndhcm4oXCIqKiBlcnJvciB3aGlsZSBjb25uZWN0aW5nOiBcIiArIGVyci5tZXNzYWdlKTtcclxuXHRcdGJ0U3RhdGUubGFzdEVycm9yID0gZGVzY3JpYmVFcnJvcihlcnIpO1xyXG5cdFx0YnRTdGF0ZS5idFNlcnZpY2UgPSBudWxsO1xyXG5cdFx0aWYgKGJ0U3RhdGUuY2hhclJlYWQgIT0gbnVsbCkge1xyXG5cdFx0XHR0cnkge1xyXG5cdFx0XHRcdGJ0U3RhdGUuY2hhclJlYWQuc3RvcE5vdGlmaWNhdGlvbnMoKTtcclxuXHRcdFx0fSBjYXRjaCB7IC8qIHRoZSBpbnRlcmZhY2UgaXMgYmVpbmcgY2xvc2VkIGFueXdheSAqLyB9XHJcblx0XHR9XHJcblx0XHRidFN0YXRlLmNoYXJSZWFkID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuY2hhcldyaXRlID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5FUlJPUjtcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJleGNlcHRpb25zXCJdKys7XHJcblx0fVxyXG59XHJcblxyXG5hc3luYyBmdW5jdGlvbiBmYWtlUGFpckRldmljZSgpIHtcclxuXHRidFN0YXRlLnN0YXRlID0gU3RhdGUuQ09OTkVDVElORztcclxuXHRjb25zdCBmb3JjZVNlbGVjdGlvbiA9IGJ0U3RhdGUub3B0aW9uc1tcImZvcmNlRGV2aWNlU2VsZWN0aW9uXCJdO1xyXG5cdGxvZy5kZWJ1ZyhcImZha2VQYWlyRGV2aWNlKFwiICsgZm9yY2VTZWxlY3Rpb24gKyBcIilcIik7XHJcblx0YnRTdGF0ZS5sYXN0RXJyb3IgPSBcIlwiO1xyXG5cdHRyeSB7XHJcblx0XHRjb25zdCBkZXZpY2UgPSB7IG5hbWU6IFwiRmFrZUJURGV2aWNlXCIsIGdhdHQ6IHsgY29ubmVjdGVkOiB0cnVlIH0gfTtcclxuXHRcdGJ0U3RhdGUuYnREZXZpY2UgPSBkZXZpY2U7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuREVWSUNFX1BBSVJFRDtcclxuXHRcdGxvZy5pbmZvKFwiQmx1ZXRvb3RoIGRldmljZSBcIiArIGRldmljZS5uYW1lICsgXCIgY29ubmVjdGVkLlwiKTtcclxuXHRcdGF3YWl0IHV0aWxzLnNsZWVwKDUwKTtcclxuXHR9XHJcblx0Y2F0Y2ggKGVycikge1xyXG5cdFx0bG9nLndhcm4oXCIqKiBlcnJvciB3aGlsZSBjb25uZWN0aW5nOiBcIiArIGVyci5tZXNzYWdlKTtcclxuXHRcdGJ0U3RhdGUuYnRTZXJ2aWNlID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuY2hhclJlYWQgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5jaGFyV3JpdGUgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkVSUk9SO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImV4Y2VwdGlvbnNcIl0rKztcclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBPbmNlIHRoZSBkZXZpY2UgaXMgYXZhaWxhYmxlLCBpbml0aWFsaXplIHRoZSBzZXJ2aWNlIGFuZCB0aGUgMiBjaGFyYWN0ZXJpc3RpY3MgbmVlZGVkLlxyXG4gKiAqL1xyXG5hc3luYyBmdW5jdGlvbiBidFN1YnNjcmliZSgpIHtcclxuXHR0cnkge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLlNVQlNDUklCSU5HO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcInN1YmNyaWJlc1wiXSsrO1xyXG5cdFx0Y29uc3QgZGV2aWNlID0gYnRTdGF0ZS5idERldmljZTtcclxuXHRcdGxldCBzZXJ2ZXIgPSBudWxsO1xyXG5cclxuXHRcdGlmICghZGV2aWNlPy5nYXR0Py5jb25uZWN0ZWQpIHtcclxuXHRcdFx0bG9nLmRlYnVnKGBDb25uZWN0aW5nIHRvIEdBVFQgU2VydmVyIG9uICR7ZGV2aWNlLm5hbWV9Li4uYCk7XHJcblx0XHRcdGRldmljZS5hZGRFdmVudExpc3RlbmVyKFwiZ2F0dHNlcnZlcmRpc2Nvbm5lY3RlZFwiLCBvbkRpc2Nvbm5lY3RlZCk7XHJcblx0XHRcdHRyeSB7XHJcblx0XHRcdFx0aWYgKGJ0U3RhdGUuYnRTZXJ2aWNlPy5jb25uZWN0ZWQpIHtcclxuXHRcdFx0XHRcdGJ0U3RhdGUuYnRTZXJ2aWNlLmRpc2Nvbm5lY3QoKTtcclxuXHRcdFx0XHRcdGJ0U3RhdGUuYnRTZXJ2aWNlID0gbnVsbDtcclxuXHRcdFx0XHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMCk7XHJcblx0XHRcdFx0fVxyXG5cdFx0XHR9IGNhdGNoIHsgLyogdGhlIHNlcnZpY2UgaXMgcmVwbGFjZWQgYmVsb3cgKi8gfVxyXG5cclxuXHRcdFx0c2VydmVyID0gYXdhaXQgZGV2aWNlLmdhdHQuY29ubmVjdCgpO1xyXG5cdFx0XHRsb2cuZGVidWcoXCI+IEZvdW5kIEdBVFQgc2VydmVyXCIpO1xyXG5cdFx0fVxyXG5cdFx0ZWxzZSB7XHJcblx0XHRcdGxvZy5kZWJ1ZyhcIkdBVFQgYWxyZWFkeSBjb25uZWN0ZWRcIik7XHJcblx0XHRcdHNlcnZlciA9IGRldmljZS5nYXR0O1xyXG5cdFx0fVxyXG5cclxuXHRcdGJ0U3RhdGUuYnRTZXJ2aWNlID0gYXdhaXQgc2VydmVyLmdldFByaW1hcnlTZXJ2aWNlKEJsdWVUb290aE1TQy5TZXJ2aWNlVXVpZCk7XHJcblx0XHRpZiAoYnRTdGF0ZS5idFNlcnZpY2UgPT0gbnVsbClcclxuXHRcdFx0dGhyb3cgbmV3IEVycm9yKFwiR0FUVCBTZXJ2aWNlIHJlcXVlc3QgZmFpbGVkXCIpO1xyXG5cdFx0bG9nLmRlYnVnKFwiPiBGb3VuZCBTZXJpYWwgc2VydmljZVwiKTtcclxuXHRcdGJ0U3RhdGUuY2hhcldyaXRlID0gYXdhaXQgYnRTdGF0ZS5idFNlcnZpY2UuZ2V0Q2hhcmFjdGVyaXN0aWMoQmx1ZVRvb3RoTVNDLk1vZGJ1c1JlcXVlc3RVdWlkKTtcclxuXHRcdGxvZy5kZWJ1ZyhcIj4gRm91bmQgd3JpdGUgY2hhcmFjdGVyaXN0aWNcIik7XHJcblx0XHRidFN0YXRlLmNoYXJSZWFkID0gYXdhaXQgYnRTdGF0ZS5idFNlcnZpY2UuZ2V0Q2hhcmFjdGVyaXN0aWMoQmx1ZVRvb3RoTVNDLk1vZGJ1c0Fuc3dlclV1aWQpO1xyXG5cdFx0bG9nLmRlYnVnKFwiPiBGb3VuZCByZWFkIGNoYXJhY3RlcmlzdGljXCIpO1xyXG5cdFx0YnRTdGF0ZS5yZXNwb25zZSA9IG51bGw7XHJcblx0XHRidFN0YXRlLmNoYXJSZWFkLmFkZEV2ZW50TGlzdGVuZXIoXCJjaGFyYWN0ZXJpc3RpY3ZhbHVlY2hhbmdlZFwiLCBoYW5kbGVOb3RpZmljYXRpb25zKTtcclxuXHRcdC8vIEEgcmVqZWN0aW9uIG1lYW5zIHRoYXQgbm8gYW5zd2VyIGNhbiBiZSByZWNlaXZlZCA6IHJldHJ5IHRoZSBzdWJzY3JpcHRpb24uXHJcblx0XHQvLyBTb21lIGJyb3dzZXJzIG5ldmVyIHNldHRsZSB0aGlzIHByb21pc2UgOiBjYXJyeSBvbiBhZnRlciBhIGRlbGF5LCBhcyBiZWZvcmUuXHJcblx0XHRhd2FpdCBQcm9taXNlLnJhY2UoW2J0U3RhdGUuY2hhclJlYWQuc3RhcnROb3RpZmljYXRpb25zKCksIHV0aWxzLnNsZWVwKE5PVElGSUNBVElPTlNfVElNRU9VVF9NUyldKTtcclxuXHRcdGxvZy5pbmZvKFwiPiBCbHVldG9vdGggaW50ZXJmYWNlcyByZWFkeS5cIik7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wibGFzdF9jb25uZWN0XCJdID0gbmV3IERhdGUoKS50b0lTT1N0cmluZygpO1xyXG5cdFx0YnRTdGF0ZS5sYXN0RXJyb3IgPSBcIlwiO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLk1FVEVSX0lOSVQ7XHJcblx0fVxyXG5cdGNhdGNoIChlcnIpIHtcclxuXHRcdGxvZy53YXJuKFwiKiogZXJyb3Igd2hpbGUgc3Vic2NyaWJpbmc6IFwiICsgZXJyLm1lc3NhZ2UpO1xyXG5cdFx0YnRTdGF0ZS5sYXN0RXJyb3IgPSBkZXNjcmliZUVycm9yKGVycik7XHJcblx0XHRpZiAoYnRTdGF0ZS5jaGFyUmVhZCAhPSBudWxsKSB7XHJcblx0XHRcdHRyeSB7XHJcblx0XHRcdFx0aWYgKGJ0U3RhdGUuYnREZXZpY2U/LmdhdHQ/LmNvbm5lY3RlZCkge1xyXG5cdFx0XHRcdFx0YnRTdGF0ZS5jaGFyUmVhZC5zdG9wTm90aWZpY2F0aW9ucygpO1xyXG5cdFx0XHRcdH1cclxuXHRcdFx0XHRidFN0YXRlLmJ0RGV2aWNlPy5nYXR0LmRpc2Nvbm5lY3QoKTtcclxuXHRcdFx0fSBjYXRjaCB7IC8qIHRoZSBpbnRlcmZhY2UgaXMgYmVpbmcgY2xvc2VkIGFueXdheSAqLyB9XHJcblx0XHR9XHJcblx0XHRidFN0YXRlLmNoYXJSZWFkID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuY2hhcldyaXRlID0gbnVsbDtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5ERVZJQ0VfUEFJUkVEO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImV4Y2VwdGlvbnNcIl0rKztcclxuXHR9XHJcbn1cclxuXHJcbmFzeW5jIGZ1bmN0aW9uIGZha2VTdWJzY3JpYmUoKSB7XHJcblx0dHJ5IHtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5TVUJTQ1JJQklORztcclxuXHRcdGJ0U3RhdGUuc3RhdHNbXCJzdWJjcmliZXNcIl0rKztcclxuXHRcdGNvbnN0IGRldmljZSA9IGJ0U3RhdGUuYnREZXZpY2U7XHJcblxyXG5cdFx0aWYgKCFkZXZpY2U/LmdhdHQ/LmNvbm5lY3RlZCkge1xyXG5cdFx0XHRsb2cuZGVidWcoYENvbm5lY3RpbmcgdG8gR0FUVCBTZXJ2ZXIgb24gJHtkZXZpY2UubmFtZX0uLi5gKTtcclxuXHRcdFx0ZGV2aWNlW1wiZ2F0dFwiXVtcImNvbm5lY3RlZFwiXSA9IHRydWU7XHJcblx0XHRcdGxvZy5kZWJ1ZyhcIj4gRm91bmQgR0FUVCBzZXJ2ZXJcIik7XHJcblx0XHR9XHJcblx0XHRlbHNlIHtcclxuXHRcdFx0bG9nLmRlYnVnKFwiR0FUVCBhbHJlYWR5IGNvbm5lY3RlZFwiKTtcclxuXHRcdH1cclxuXHJcblx0XHRidFN0YXRlLmJ0U2VydmljZSA9IHt9O1xyXG5cdFx0bG9nLmRlYnVnKFwiPiBGb3VuZCBTZXJpYWwgc2VydmljZVwiKTtcclxuXHRcdGJ0U3RhdGUuY2hhcldyaXRlID0ge307XHJcblx0XHRsb2cuZGVidWcoXCI+IEZvdW5kIHdyaXRlIGNoYXJhY3RlcmlzdGljXCIpO1xyXG5cdFx0YnRTdGF0ZS5jaGFyUmVhZCA9IHt9O1xyXG5cdFx0bG9nLmRlYnVnKFwiPiBGb3VuZCByZWFkIGNoYXJhY3RlcmlzdGljXCIpO1xyXG5cdFx0YnRTdGF0ZS5yZXNwb25zZSA9IG51bGw7XHJcblx0XHRsb2cuaW5mbyhcIj4gQmx1ZXRvb3RoIGludGVyZmFjZXMgcmVhZHkuXCIpO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImxhc3RfY29ubmVjdFwiXSA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKTtcclxuXHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwKTtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5NRVRFUl9JTklUO1xyXG5cdH1cclxuXHRjYXRjaCAoZXJyKSB7XHJcblx0XHRsb2cud2FybihcIioqIGVycm9yIHdoaWxlIHN1YnNjcmliaW5nOiBcIiArIGVyci5tZXNzYWdlKTtcclxuXHRcdGJ0U3RhdGUuY2hhclJlYWQgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5jaGFyV3JpdGUgPSBudWxsO1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkRFVklDRV9QQUlSRUQ7XHJcblx0XHRidFN0YXRlLnN0YXRzW1wiZXhjZXB0aW9uc1wiXSsrO1xyXG5cdH1cclxufVxyXG5cclxuXHJcbi8qKlxyXG4gKiBXaGVuIGlkbGUsIHRoaXMgZnVuY3Rpb24gaXMgY2FsbGVkXHJcbiAqIEByZXR1cm5zIHtib29sZWFufSB0cnVlIGlmIHRoZSBzdGF0ZSBvZiB0aGUgbWV0ZXIgd2FzIHJlYWRcclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gcmVmcmVzaCgpIHtcclxuXHRidFN0YXRlLnN0YXRlID0gU3RhdGUuQlVTWTtcclxuXHR0cnkge1xyXG5cdFx0Ly8gQ2hlY2sgdGhlIG1vZGUgZmlyc3RcclxuXHRcdGNvbnN0IG1vZGUgPSBhd2FpdCBzZW5lY2FNU0MuZ2V0Q3VycmVudE1vZGUoKTtcclxuXHJcblx0XHRpZiAobW9kZSAhPT0gQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOKSB7XHJcblx0XHRcdGJ0U3RhdGUubWV0ZXIubW9kZSA9IG1vZGU7XHJcblxyXG5cdFx0XHRpZiAoYnRTdGF0ZS5tZXRlci5pc0dlbmVyYXRpb24oKSkge1xyXG5cdFx0XHRcdGNvbnN0IHNldHBvaW50cyA9IGF3YWl0IHNlbmVjYU1TQy5nZXRTZXRwb2ludHMoYnRTdGF0ZS5tZXRlci5tb2RlKTtcclxuXHRcdFx0XHRidFN0YXRlLmxhc3RTZXRwb2ludCA9IHNldHBvaW50cztcclxuXHRcdFx0fVxyXG5cclxuXHRcdFx0aWYgKGJ0U3RhdGUubWV0ZXIuaXNNZWFzdXJlbWVudCgpKSB7XHJcblx0XHRcdFx0Y29uc3QgbWVhcyA9IGF3YWl0IHNlbmVjYU1TQy5nZXRNZWFzdXJlcyhidFN0YXRlLm1ldGVyLm1vZGUpO1xyXG5cdFx0XHRcdGJ0U3RhdGUubGFzdE1lYXN1cmUgPSBtZWFzO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblxyXG5cdFx0Ly8gUmVmcmVzaCBiYXR0ZXJ5IHN0YXR1cyByZWd1bGFybHkgKGV2ZXJ5IDEwIHJlZnJlc2ggY3ljbGVzIHRvIGF2b2lkIGV4Y2Vzc2l2ZSBjb21tdW5pY2F0aW9uKVxyXG5cdFx0aWYgKCFidFN0YXRlLmJhdHRlcnlSZWZyZXNoQ291bnRlcikge1xyXG5cdFx0XHRidFN0YXRlLmJhdHRlcnlSZWZyZXNoQ291bnRlciA9IDA7XHJcblx0XHR9XHJcblx0XHRidFN0YXRlLmJhdHRlcnlSZWZyZXNoQ291bnRlcisrO1xyXG5cclxuXHRcdGlmIChidFN0YXRlLmJhdHRlcnlSZWZyZXNoQ291bnRlciA+PSAxMCkge1xyXG5cdFx0XHRidFN0YXRlLm1ldGVyLmJhdHRlcnkgPSBhd2FpdCBzZW5lY2FNU0MuZ2V0QmF0dGVyeVZvbHRhZ2UoKTtcclxuXHRcdFx0bG9nLmRlYnVnKFwiXFx0XFx0QmF0dGVyeSByZWZyZXNoZWQ6IFwiICsgYnRTdGF0ZS5tZXRlci5iYXR0ZXJ5ICsgXCJWXCIpO1xyXG5cdFx0XHRidFN0YXRlLmJhdHRlcnlSZWZyZXNoQ291bnRlciA9IDA7XHJcblx0XHRcdGJ0U3RhdGUub3B0aW9uc0NoYW5nZWQgPSB0cnVlOyAvLyB0aGUgb3B0aW9ucyBjYW4gYWxzbyBiZSBjaGFuZ2VkIG9uIHRoZSBtZXRlciBpdHNlbGZcclxuXHRcdH1cclxuXHJcblx0XHQvLyBSZWFkIGxhc3QgOiB0aGUgbWV0ZXIgYXBwbGllcyBhIGNoYW5nZSBvZiBpdHMgb3B0aW9ucyBhZnRlciBpdCBoYXMgYW5zd2VyZWQgdGhlIGNvbW1hbmRcclxuXHRcdGlmIChidFN0YXRlLm9wdGlvbnNDaGFuZ2VkKSB7XHJcblx0XHRcdGJ0U3RhdGUubWV0ZXIuZXJyb3JCZWVwID0gYXdhaXQgc2VuZWNhTVNDLmdldEVycm9yQmVlcCgpO1xyXG5cdFx0XHRsb2cuZGVidWcoXCJcXHRcXHRFcnJvciBiZWVwIHJlZnJlc2hlZDogXCIgKyBidFN0YXRlLm1ldGVyLmVycm9yQmVlcCk7XHJcblx0XHRcdGJ0U3RhdGUub3B0aW9uc0NoYW5nZWQgPSBmYWxzZTtcclxuXHRcdH1cclxuXHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRGaW5pc2hlZCByZWZyZXNoaW5nIGN1cnJlbnQgc3RhdGVcIik7XHJcblx0XHRidFN0YXRlLnN0YXRlID0gU3RhdGUuSURMRTtcclxuXHRcdHJldHVybiB0cnVlO1xyXG5cdH1cclxuXHRjYXRjaCAoZXJyKSB7XHJcblx0XHRsb2cud2FybihcIkVycm9yIHdoaWxlIHJlZnJlc2hpbmcgbWVhc3VyZVwiICsgZXJyKTtcclxuXHRcdGJ0U3RhdGUuc3RhdGUgPSBTdGF0ZS5ERVZJQ0VfUEFJUkVEO1xyXG5cdFx0YnRTdGF0ZS5zdGF0c1tcImV4Y2VwdGlvbnNcIl0rKztcclxuXHRcdGlmIChlcnIgaW5zdGFuY2VvZiBtb2RidXMuTW9kYnVzRXJyb3IpXHJcblx0XHRcdGJ0U3RhdGUuc3RhdHNbXCJtb2RidXNfZXJyb3JzXCJdKys7XHJcblx0XHRyZXR1cm4gZmFsc2U7XHJcblx0fVxyXG59XHJcblxyXG5mdW5jdGlvbiBTZXRTaW11bGF0aW9uKHZhbHVlKSB7XHJcblx0c2ltdWxhdGlvbiA9IHZhbHVlO1xyXG59XHJcblxyXG5leHBvcnQgeyBzdGF0ZU1hY2hpbmUsIHdha2VGb3JDb21tYW5kLCBwYWlyRGV2aWNlLCBCTFVFVE9PVEhfVU5TVVBQT1JURUQsIFNlbmRBbmRSZXNwb25zZSwgU2V0U2ltdWxhdGlvbiwgaGFuZGxlTm90aWZpY2F0aW9ucywgZmFrZVJlc3BvbnNlLCBSRVNQT05TRV9USU1FT1VUX01TIH07IiwgIi8qKlxyXG4gKiAgVGhpcyBtb2R1bGUgY29udGFpbnMgdGhlIFNlbmVjYU1TQyBvYmplY3QsIHdoaWNoIHByb3ZpZGVzIHRoZSBtYWluIG9wZXJhdGlvbnMgZm9yIGJsdWV0b290aCBtb2R1bGUuXHJcbiAqICBJdCB1c2VzIHRoZSBtb2RidXMgaGVscGVyIGZ1bmN0aW9ucyBmcm9tIHNlbmVjYU1vZGJ1cyAvIG1vZGJ1c1J0dSB0byBpbnRlcmFjdCB3aXRoIHRoZSBtZXRlciB3aXRoIFNlbmRBbmRSZXNwb25zZSBmdW5jdGlvblxyXG4gKi9cclxuaW1wb3J0IGxvZyBmcm9tIFwibG9nbGV2ZWxcIjtcclxuaW1wb3J0ICogYXMgdXRpbHMgZnJvbSBcIi4uL3V0aWxzLmpzXCI7XHJcbmltcG9ydCAqIGFzIHNlbmVjYU1CIGZyb20gXCIuLi9zZW5lY2FNb2RidXMuanNcIjtcclxuaW1wb3J0ICogYXMgbW9kYnVzIGZyb20gXCIuLi9tb2RidXNSdHUuanNcIjtcclxuaW1wb3J0ICogYXMgY29uc3RhbnRzIGZyb20gXCIuLi9jb25zdGFudHMuanNcIjtcclxuaW1wb3J0IHsgYnRTdGF0ZSB9IGZyb20gXCIuL0FQSVN0YXRlLmpzXCI7XHJcblxyXG5jb25zdCBDb21tYW5kVHlwZSA9IGNvbnN0YW50cy5Db21tYW5kVHlwZTtcclxuY29uc3QgUmVzdWx0Q29kZSA9IGNvbnN0YW50cy5SZXN1bHRDb2RlO1xyXG5cclxuY29uc3QgUkVTRVRfUE9XRVJfT0ZGID0gNjtcclxuY29uc3QgQ0xFQVJfQVZHX01JTl9NQVggPSA1O1xyXG5jb25zdCBQVUxTRV9DTUQgPSA5O1xyXG5cclxuLy8gTWVhc3VyZW1lbnRzIHdob3NlIHN0YXRpc3RpY3MgYXJlIGNsZWFyZWQgYnkgYSBuZXcgY29tbWFuZFxyXG5jb25zdCBTVEFUSVNUSUNTX01PREVTID0gW0NvbW1hbmRUeXBlLlYsIENvbW1hbmRUeXBlLm1WLCBDb21tYW5kVHlwZS5tQV9hY3RpdmUsIENvbW1hbmRUeXBlLm1BX3Bhc3NpdmUsIENvbW1hbmRUeXBlLlB1bHNlVHJhaW5dO1xyXG5jb25zdCBTVEFUSVNUSUNTX0NMRUFSX0RFTEFZX01TID0gNDAwOyAvLyBUaW1lIGxlZnQgdG8gdGhlIG1ldGVyIHRvIGNsZWFyIGl0cyBzdGF0aXN0aWNzLCBzZWUgY2xlYXJTdGF0aXN0aWNzKClcclxuXHJcbmNsYXNzIFNlbmVjYU1TQyB7XHJcblx0Y29uc3RydWN0b3IoZm5TZW5kQW5kUmVzcG9uc2UpIHtcclxuXHRcdHRoaXMuU2VuZEFuZFJlc3BvbnNlID0gZm5TZW5kQW5kUmVzcG9uc2U7XHJcblx0fVxyXG5cdC8qKlxyXG4gICAgICogR2V0cyB0aGUgbWV0ZXIgc2VyaWFsIG51bWJlciAoMTIzNDVfMTIzNClcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge3N0cmluZ31cclxuICAgICAqL1xyXG5cdGFzeW5jIGdldFNlcmlhbE51bWJlcigpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlYWRpbmcgc2VyaWFsIG51bWJlclwiKTtcclxuXHRcdGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZVNlcmlhbE51bWJlcigpKTtcclxuXHRcdHJldHVybiBzZW5lY2FNQi5wYXJzZVNlcmlhbE51bWJlcihyZXNwb25zZSk7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIEdldHMgdGhlIGZpcm13YXJlIHZlcnNpb24gb2YgdGhlIG1ldGVyICgxLjAuMC40NClcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge3N0cmluZ31cclxuICAgICAqL1xyXG5cdGFzeW5jIGdldEZpcm13YXJlVmVyc2lvbigpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlYWRpbmcgZmlybXdhcmUgdmVyc2lvblwiKTtcclxuXHRcdGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZUZpcm13YXJlVmVyc2lvbigpKTtcclxuXHRcdHJldHVybiBzZW5lY2FNQi5wYXJzZUZpcm13YXJlVmVyc2lvbihyZXNwb25zZSk7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIEdldHMgdGhlIGN1cnJlbnQgbW9kZSBzZXQgb24gdGhlIE1TQyBkZXZpY2VcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge0NvbW1hbmRUeXBlfSBhY3RpdmUgbW9kZVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0Q3VycmVudE1vZGUoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZWFkaW5nIGN1cnJlbnQgbW9kZVwiKTtcclxuXHRcdGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZUN1cnJlbnRNb2RlKCkpO1xyXG5cdFx0cmV0dXJuIHNlbmVjYU1CLnBhcnNlQ3VycmVudE1vZGUocmVzcG9uc2UsIENvbW1hbmRUeXBlLk5PTkVfVU5LTk9XTik7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIEdldHMgdGhlIGJhdHRlcnkgdm9sdGFnZSBmcm9tIHRoZSBtZXRlciBmb3IgYmF0dGVyeSBsZXZlbCBpbmRpY2F0aW9uXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtudW1iZXJ9IHZvbHRhZ2UgKFYpXHJcbiAgICAgKi9cclxuXHRhc3luYyBnZXRCYXR0ZXJ5Vm9sdGFnZSgpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlYWRpbmcgYmF0dGVyeSB2b2x0YWdlXCIpO1xyXG5cdFx0Y29uc3QgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzZW5lY2FNQi5tYWtlQmF0dGVyeUxldmVsKCkpO1xyXG5cdFx0cmV0dXJuIE1hdGgucm91bmQoc2VuZWNhTUIucGFyc2VCYXR0ZXJ5KHJlc3BvbnNlKSAqIDEwMCkgLyAxMDA7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIFRlbGxzIGlmIHRoZSBtZXRlciBiZWVwcyB3aGlsZSBhIG1lYXN1cmVtZW50IGVycm9yIGlzIGFjdGl2ZSAoc2VlIFNFVF9FUlJPUl9CRUVQKVxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcmV0dXJucyB7Ym9vbGVhbn0gdHJ1ZSBpZiB0aGUgYmVlcCBpcyBhY3RpdmVcclxuICAgICAqL1xyXG5cdGFzeW5jIGdldEVycm9yQmVlcCgpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlYWRpbmcgbWFpbiBmbGFnc1wiKTtcclxuXHRcdGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc2VuZWNhTUIubWFrZU1haW5GbGFnc1JlcXVlc3QoKSk7XHJcblx0XHRyZXR1cm4gc2VuZWNhTUIucGFyc2VFcnJvckJlZXAocmVzcG9uc2UpO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBDaGVjayBtZWFzdXJlbWVudCBlcnJvciBmbGFncyBmcm9tIG1ldGVyXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIEByZXR1cm5zIHtib29sZWFufVxyXG4gICAgICovXHJcblx0YXN5bmMgZ2V0UXVhbGl0eVZhbGlkKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBtZWFzdXJlIHF1YWxpdHkgYml0XCIpO1xyXG5cdFx0Y29uc3QgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzZW5lY2FNQi5tYWtlUXVhbGl0eUJpdFJlcXVlc3QoKSk7XHJcblx0XHRyZXR1cm4gc2VuZWNhTUIuaXNRdWFsaXR5VmFsaWQocmVzcG9uc2UpO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBDaGVjayBnZW5lcmF0aW9uIGVycm9yIGZsYWdzIGZyb20gbWV0ZXJcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge2Jvb2xlYW59XHJcbiAgICAgKi9cclxuXHRhc3luYyBnZXRHZW5RdWFsaXR5VmFsaWQoY3VycmVudF9tb2RlKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZWFkaW5nIGdlbmVyYXRpb24gcXVhbGl0eSBiaXRcIik7XHJcblx0XHRjb25zdCByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHNlbmVjYU1CLm1ha2VHZW5TdGF0dXNSZWFkKCkpO1xyXG5cdFx0cmV0dXJuIHNlbmVjYU1CLnBhcnNlR2VuU3RhdHVzKHJlc3BvbnNlLCBjdXJyZW50X21vZGUpO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBSZWFkcyB0aGUgbWVhc3VyZW1lbnRzIGZyb20gdGhlIG1ldGVyLCBpbmNsdWRpbmcgZXJyb3IgZmxhZ3NcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogTWF5IHRocm93IGlmIHRoZSBhbnN3ZXIgaXMgbG9zdCA6IHRoZSBjYWxsZXIgbmV2ZXIgZ2V0cyBhIG51bGwgbWVhc3VyZW1lbnRcclxuICAgICAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IG1vZGUgY3VycmVudCBtZXRlciBtb2RlIFxyXG4gICAgICogQHJldHVybnMge29iamVjdH0gbWVhc3VyZW1lbnQgKGRlc2NyaXB0aW9uLCB2YWx1ZSwgdW5pdCwgZXJyb3IgZmxhZylcclxuICAgICAqL1xyXG5cdGFzeW5jIGdldE1lYXN1cmVzKG1vZGUpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFJlYWRpbmcgbWVhc3VyZXNcIik7XHJcblx0XHRjb25zdCB2YWxpZCA9IGF3YWl0IHRoaXMuZ2V0UXVhbGl0eVZhbGlkKCk7XHJcblx0XHRjb25zdCByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHNlbmVjYU1CLm1ha2VNZWFzdXJlUmVxdWVzdChtb2RlKSk7XHJcblx0XHRpZiAocmVzcG9uc2UgPT0gbnVsbCkge1xyXG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoXCJObyBhbnN3ZXIgdG8gdGhlIG1lYXN1cmUgcmVxdWVzdFwiKTtcclxuXHRcdH1cclxuXHRcdGNvbnN0IG1lYXMgPSBzZW5lY2FNQi5wYXJzZU1lYXN1cmUocmVzcG9uc2UsIG1vZGUpO1xyXG5cdFx0aWYgKE51bWJlcihtb2RlKSA9PT0gQ29tbWFuZFR5cGUuQ29udGludWl0eSkge1xyXG5cdFx0XHQvLyBUaGUgbWV0ZXIncyBlcnJvciBmbGFnIGlzIGEgdGVtcGVyYXR1cmUgcmFuZ2UgY2hlY2sgb2YgdGhlIFJURCB1c2VkIHRvIHJlYWQgdGhlIHJlc2lzdGFuY2UuXHJcblx0XHRcdC8vIEl0IGlzIHJhaXNlZCBieSBhIHNob3J0IGNpcmN1aXQsIHdoaWNoIGlzIGEgZ29vZCBjb250aW51aXR5IDogb25seSB0aGUgcmVzaXN0YW5jZSB2YWx1ZSBjb3VudHMuXHJcblx0XHRcdG1lYXNbXCJlcnJvclwiXSA9ICFOdW1iZXIuaXNGaW5pdGUobWVhc1tcIlNlY29uZGFyeVZhbHVlXCJdKTtcclxuXHRcdH0gZWxzZSB7XHJcblx0XHRcdG1lYXNbXCJlcnJvclwiXSA9ICF2YWxpZDtcclxuXHRcdH1cclxuXHRcdHJldHVybiBtZWFzO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBSZWFkcyB0aGUgYWN0aXZlIHNldHBvaW50cyBmcm9tIHRoZSBtZXRlciwgaW5jbHVkaW5nIGVycm9yIGZsYWdzXHJcbiAgICAgKiBNYXkgdGhyb3cgTW9kYnVzRXJyb3JcclxuICAgICAqIE1heSB0aHJvdyBpZiB0aGUgYW5zd2VyIGlzIGxvc3QgOiB0aGUgY2FsbGVyIG5ldmVyIGdldHMgYSBudWxsIHNldHBvaW50XHJcbiAgICAgKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBtb2RlIGN1cnJlbnQgbWV0ZXIgbW9kZSBcclxuICAgICAqIEByZXR1cm5zIHtvYmplY3R9IHNldHBvaW50IChkZXNjcmlwdGlvbiwgdmFsdWUsIHVuaXQsIGVycm9yIGZsYWcpXHJcbiAgICAgKi9cclxuXHRhc3luYyBnZXRTZXRwb2ludHMobW9kZSkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0UmVhZGluZyBzZXRwb2ludHNcIik7XHJcblx0XHRjb25zdCB2YWxpZCA9IGF3YWl0IHRoaXMuZ2V0R2VuUXVhbGl0eVZhbGlkKG1vZGUpO1xyXG5cdFx0Y29uc3QgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzZW5lY2FNQi5tYWtlU2V0cG9pbnRSZWFkKG1vZGUpKTtcclxuXHRcdGlmIChyZXNwb25zZSA9PSBudWxsKSB7XHJcblx0XHRcdHRocm93IG5ldyBFcnJvcihcIk5vIGFuc3dlciB0byB0aGUgc2V0cG9pbnQgcmVxdWVzdFwiKTtcclxuXHRcdH1cclxuXHRcdGNvbnN0IHJlc3VsdHMgPSBzZW5lY2FNQi5wYXJzZVNldHBvaW50UmVhZChyZXNwb25zZSwgbW9kZSk7XHJcblx0XHRyZXN1bHRzW1wiZXJyb3JcIl0gPSAhdmFsaWQ7XHJcblx0XHRyZXR1cm4gcmVzdWx0cztcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogUHV0cyB0aGUgbWV0ZXIgaW4gT0ZGIG1vZGVcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyBzd2l0Y2hPZmYoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRTZXR0aW5nIG1ldGVyIHRvIE9GRlwiKTtcclxuXHRcdGNvbnN0IHBhY2tldCA9IHNlbmVjYU1CLm1ha2VNb2RlUmVxdWVzdChDb21tYW5kVHlwZS5PRkYpO1xyXG5cdFx0aWYgKHBhY2tldCA9PSBudWxsKVxyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblxyXG5cdFx0Y29uc3QgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShwYWNrZXQpO1xyXG5cdFx0aWYgKCFtb2RidXMucGFyc2VGQzE2Y2hlY2tlZChyZXNwb25zZSwgMCkpIHtcclxuXHRcdFx0cmV0dXJuIFJlc3VsdENvZGUuRkFJTEVEX1NIT1VMRF9SRVRSWTtcclxuXHRcdH1cclxuXHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMCk7XHJcblxyXG5cdFx0cmV0dXJuIFJlc3VsdENvZGUuU1VDQ0VTUztcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogV3JpdGUgdGhlIHNldHBvaW50cyB0byB0aGUgbWV0ZXJcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHBhcmFtIHtDb21tYW5kVHlwZX0gY29tbWFuZF90eXBlIHR5cGUgb2YgZ2VuZXJhdGlvbiBjb21tYW5kXHJcbiAgICAgKiBAcGFyYW0ge251bWJlcn0gc2V0cG9pbnQgc2V0cG9pbnQgb2YgZ2VuZXJhdGlvblxyXG4gICAgICogQHBhcmFtIHtudW1iZXJ9IHNldHBvaW50MiBmYWN1bHRhdGl2ZSwgc2Vjb25kIHNldHBvaW50XHJcbiAgICAgKiBAcmV0dXJucyB7UmVzdWx0Q29kZX0gcmVzdWx0IG9mIHRoZSBvcGVyYXRpb25cclxuICAgICAqL1xyXG5cdGFzeW5jIHdyaXRlU2V0cG9pbnRzKGNvbW1hbmRfdHlwZSwgc2V0cG9pbnQsIHNldHBvaW50Mikge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0U2V0dGluZyBjb21tYW5kOlwiKyBjb21tYW5kX3R5cGUgKyBcIiwgc2V0cG9pbnQ6IFwiICsgc2V0cG9pbnQgKyBcIiwgc2V0cG9pbnQgMjogXCIgKyBzZXRwb2ludDIpO1xyXG5cdFx0aWYgKE51bWJlcihjb21tYW5kX3R5cGUpID09PSBDb21tYW5kVHlwZS5TRVRfQ29udGludWl0eVRocmVzaG9sZCkge1xyXG5cdFx0XHQvLyBOb3QgYSBtZXRlciBzZXR0aW5nIDogdGhlIGNvbnRpbnVpdHkgaXMgZGVjaWRlZCBieSB0aGUgbGlicmFyeSwgZnJvbSB0aGUgcmVzaXN0YW5jZSByZWFkLlxyXG5cdFx0XHQvLyBBIHRocmVzaG9sZCB0aGF0IGNhbm5vdCBiZSB1c2VkIGtlZXBzIHRoZSBwcmV2aW91cyBvbmUuXHJcblx0XHRcdGlmIChzZW5lY2FNQi52YWxpZGF0ZVNldHBvaW50cyhjb21tYW5kX3R5cGUsIHNldHBvaW50KSA9PSBudWxsKSB7XHJcblx0XHRcdFx0YnRTdGF0ZS5jb250aW51aXR5VGhyZXNob2xkID0gc2V0cG9pbnQ7XHJcblx0XHRcdH1cclxuXHRcdFx0cmV0dXJuIFJlc3VsdENvZGUuU1VDQ0VTUztcclxuXHRcdH1cclxuXHRcdGNvbnN0IHBhY2tldHMgPSBzZW5lY2FNQi5tYWtlU2V0cG9pbnRSZXF1ZXN0KGNvbW1hbmRfdHlwZSwgc2V0cG9pbnQsIHNldHBvaW50Mik7XHJcblxyXG5cdFx0Zm9yKGNvbnN0IHAgb2YgcGFja2V0cykge1xyXG5cdFx0XHRjb25zdCByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHApO1xyXG5cdFx0XHRpZiAoIW1vZGJ1cy5wYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCAwKSkge1xyXG5cdFx0XHRcdHJldHVybiBSZXN1bHRDb2RlLkZBSUxFRF9TSE9VTERfUkVUUlk7XHJcblx0XHRcdH1cclxuXHRcdH1cclxuXHRcdHJldHVybiBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIENsZWFyIEF2Zy9NaW4vTWF4IHN0YXRpc3RpY3NcclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyBjbGVhclN0YXRpc3RpY3MoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZXNldHRpbmcgc3RhdGlzdGljc1wiKTtcclxuXHRcdGNvbnN0IHN0YXJ0R2VuID0gbW9kYnVzLm1ha2VGQzE2KG1vZGJ1cy5TRU5FQ0FfTUJfU0xBVkVfSUQsIHNlbmVjYU1CLk1TQ1JlZ2lzdGVycy5DTUQsIFtDTEVBUl9BVkdfTUlOX01BWF0pO1xyXG5cdFx0Y29uc3QgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzdGFydEdlbik7XHJcblx0XHRpZiAoIW1vZGJ1cy5wYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCAxKSkge1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblx0XHR9XHJcblx0XHQvLyBUaGUgbWV0ZXIgY2xlYXJzIHRoZW0gaW4gaXRzIG1haW4gbG9vcCwgYWZ0ZXIgaXQgaGFzIGFuc3dlcmVkIDogbWVhc3VyZWQgYmV0d2VlbiAyNTAgYW5kIDM2MCBtc1xyXG5cdFx0Ly8gb24gZmlybXdhcmUgMS4wLjAuNDMuIFdpdGhvdXQgdGhpcyB3YWl0LCB0aGUgbWVhc3VyZSByZWFkIG5leHQgc3RpbGwgaG9sZHMgdGhlIG9sZCBtaW5pbXVtIGFuZCBtYXhpbXVtLlxyXG5cdFx0YXdhaXQgdXRpbHMuc2xlZXAoU1RBVElTVElDU19DTEVBUl9ERUxBWV9NUyk7XHJcblx0XHRyZXR1cm4gUmVzdWx0Q29kZS5TVUNDRVNTO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBCZWdpbnMgdGhlIHB1bHNlIGdlbmVyYXRpb25cclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyBzdGFydFB1bHNlR2VuKCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0U3RhcnRpbmcgcHVsc2UgZ2VuZXJhdGlvblwiKTtcclxuXHRcdGNvbnN0IHN0YXJ0R2VuID0gbW9kYnVzLm1ha2VGQzE2KG1vZGJ1cy5TRU5FQ0FfTUJfU0xBVkVfSUQsIHNlbmVjYU1CLk1TQ1JlZ2lzdGVycy5HRU5fQ01ELCBbUFVMU0VfQ01ELCAyXSk7IC8vIFN0YXJ0IHdpdGggbG93XHJcblx0XHRjb25zdCByZXNwb25zZSA9IGF3YWl0IHRoaXMuU2VuZEFuZFJlc3BvbnNlKHN0YXJ0R2VuKTtcclxuXHRcdGlmICghbW9kYnVzLnBhcnNlRkMxNmNoZWNrZWQocmVzcG9uc2UsIDIpKSB7XHJcblx0XHRcdHJldHVybiBSZXN1bHRDb2RlLkZBSUxFRF9OT19SRVRSWTtcclxuXHRcdH1cclxuXHRcdHJldHVybiBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIEJlZ2lucyB0aGUgZnJlcXVlbmN5IGdlbmVyYXRpb25cclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyBzdGFydEZyZXFHZW4oKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRTdGFydGluZyBmcmVxIGdlblwiKTtcclxuXHRcdGNvbnN0IHN0YXJ0R2VuID0gbW9kYnVzLm1ha2VGQzE2KG1vZGJ1cy5TRU5FQ0FfTUJfU0xBVkVfSUQsIHNlbmVjYU1CLk1TQ1JlZ2lzdGVycy5HRU5fQ01ELCBbUFVMU0VfQ01ELCAxXSk7IC8vIHN0YXJ0IGdlblxyXG5cdFx0Y29uc3QgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShzdGFydEdlbik7XHJcblx0XHRpZiAoIW1vZGJ1cy5wYXJzZUZDMTZjaGVja2VkKHJlc3BvbnNlLCAyKSkge1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblx0XHR9XHJcblx0XHRyZXR1cm4gUmVzdWx0Q29kZS5TVUNDRVNTO1xyXG5cdH1cclxuXHJcblx0LyoqXHJcbiAgICAgKiBSZXN0YXJ0cyB0aGUgYXV0byBwb3dlciBvZmYgY291bnRkb3duIG9mIHRoZSBtZXRlci4gSXQgZG9lcyBub3QgZGlzYWJsZSBpdC5cclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHJldHVybnMge1Jlc3VsdENvZGV9IHJlc3VsdCBvZiB0aGUgb3BlcmF0aW9uXHJcbiAgICAgKi9cclxuXHRhc3luYyBkaXNhYmxlUG93ZXJPZmYoKSB7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHREaXNhYmxpbmcgcG93ZXIgb2ZmXCIpO1xyXG5cdFx0Y29uc3Qgc3RhcnRHZW4gPSBtb2RidXMubWFrZUZDMTYobW9kYnVzLlNFTkVDQV9NQl9TTEFWRV9JRCwgc2VuZWNhTUIuTVNDUmVnaXN0ZXJzLkNNRCwgW1JFU0VUX1BPV0VSX09GRl0pO1xyXG5cdFx0YXdhaXQgdGhpcy5TZW5kQW5kUmVzcG9uc2Uoc3RhcnRHZW4pO1xyXG5cdFx0cmV0dXJuIFJlc3VsdENvZGUuU1VDQ0VTUztcclxuXHR9XHJcblxyXG5cdC8qKlxyXG4gICAgICogQ2hhbmdlcyB0aGUgY3VycmVudCBtb2RlIG9uIHRoZSBtZXRlclxyXG4gICAgICogTWF5IHRocm93IE1vZGJ1c0Vycm9yXHJcbiAgICAgKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBjb21tYW5kX3R5cGUgdGhlIG5ldyBtb2RlIHRvIHNldCB0aGUgbWV0ZXIgaW5cclxuICAgICAqIEByZXR1cm5zIHtSZXN1bHRDb2RlfSByZXN1bHQgb2YgdGhlIG9wZXJhdGlvblxyXG4gICAgICovXHJcblx0YXN5bmMgY2hhbmdlTW9kZShjb21tYW5kX3R5cGUpIHtcclxuXHRcdGxvZy5kZWJ1ZyhcIlxcdFxcdFNldHRpbmcgbWV0ZXIgbW9kZSB0byA6XCIgKyBjb21tYW5kX3R5cGUpO1xyXG5cdFx0Y29uc3QgcGFja2V0ID0gc2VuZWNhTUIubWFrZU1vZGVSZXF1ZXN0KGNvbW1hbmRfdHlwZSk7XHJcblx0XHRpZiAocGFja2V0ID09IG51bGwpIHtcclxuXHRcdFx0bG9nLmVycm9yKFwiQ291bGQgbm90IGdlbmVyYXRlIG1vZGJ1cyBwYWNrZXQgZm9yIGNvbW1hbmQgdHlwZVwiLCBjb21tYW5kX3R5cGUpO1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblx0XHR9XHJcblxyXG5cdFx0Y29uc3QgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLlNlbmRBbmRSZXNwb25zZShwYWNrZXQpO1xyXG5cclxuXHRcdGlmICghbW9kYnVzLnBhcnNlRkMxNmNoZWNrZWQocmVzcG9uc2UsIDApKSB7XHJcblx0XHRcdGxvZy5lcnJvcihcIk1ldGVyIGRpZCBub3QgY29uZmlybSB0aGUgbW9kZSBjaGFuZ2UgZm9yIGNvbW1hbmQgdHlwZVwiLCBjb21tYW5kX3R5cGUpO1xyXG5cdFx0XHRyZXR1cm4gUmVzdWx0Q29kZS5GQUlMRURfTk9fUkVUUlk7XHJcblx0XHR9XHJcblxyXG5cdFx0bGV0IHJlc3VsdCA9IFJlc3VsdENvZGUuU1VDQ0VTUztcclxuXHJcblx0XHQvLyBTb21lIGNvbW1hbmRzIHJlcXVpcmUgYWRkaXRpb25hbCBjb21tYW5kIHRvIGJlIGdpdmVuIHRvIHdvcmsgcHJvcGVybHksIGFmdGVyIGEgc2xpZ2h0IGRlbGF5XHJcblx0XHRzd2l0Y2ggKGNvbW1hbmRfdHlwZSkge1xyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5Db250aW51aXR5OlxyXG5cdFx0XHRidFN0YXRlLmNvbnRpbnVpdHkgPSB0cnVlO1xyXG5cdFx0XHRicmVhaztcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1B1bHNlVHJhaW46XHJcblx0XHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMDApO1xyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCB0aGlzLnN0YXJ0UHVsc2VHZW4oKTtcclxuXHRcdFx0YnJlYWs7XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9GcmVxdWVuY3k6XHJcblx0XHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMDApO1xyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCB0aGlzLnN0YXJ0RnJlcUdlbigpO1xyXG5cdFx0XHRicmVhaztcclxuXHRcdH1cclxuXHRcdGlmIChTVEFUSVNUSUNTX01PREVTLmluY2x1ZGVzKGNvbW1hbmRfdHlwZSkpIHtcclxuXHRcdFx0Ly8gQWZ0ZXIgYSBtb2RlIGNoYW5nZSB0aGUgbWV0ZXIgcmVwb3J0cyB3cm9uZyB2YWx1ZXMgZm9yIGEgd2hpbGUgKC0yMjQgViBmb3IgMC44IHMgd2hlbiBlbnRlcmluZyBWLFxyXG5cdFx0XHQvLyBtZWFzdXJlZCBvbiBmaXJtd2FyZSAxLjAuMC40MykgOiB0aGV5IG11c3QgYmUgb3ZlciBiZWZvcmUgdGhlIHN0YXRpc3RpY3MgYXJlIGNsZWFyZWQuXHJcblx0XHRcdGF3YWl0IHV0aWxzLnNsZWVwKDEwMDApO1xyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCB0aGlzLmNsZWFyU3RhdGlzdGljcygpO1xyXG5cdFx0fVxyXG5cclxuXHRcdGlmIChyZXN1bHQgPT09IFJlc3VsdENvZGUuU1VDQ0VTUykge1xyXG5cdFx0XHRyZXN1bHQgPSBhd2FpdCB0aGlzLmRpc2FibGVQb3dlck9mZigpO1xyXG5cdFx0fVxyXG5cclxuXHRcdHJldHVybiByZXN1bHQ7XHJcblx0fVxyXG5cclxuXHQvKipcclxuICAgICAqIFVzZWQgaW4gcGxhY2Ugb2YgY2hhbmdlTW9kZSB3aGVuIHRoZSBtZXRlciBpcyBhbHJlYWR5IGluIHRoZSBtZWFzdXJlbWVudCBtb2RlIG9mIHRoZSBjb21tYW5kLlxyXG4gICAgICogVGhlIG1vZGUgaXMgbm90IHdyaXR0ZW4gYWdhaW4gOiBvbmx5IHdoYXQgYSBuZXcgY29tbWFuZCBpcyBleHBlY3RlZCB0byByZXNldCBpcyBkb25lLlxyXG4gICAgICogVGhlIHBhdXNlIG9mIGNoYW5nZU1vZGUgaXMgbm90IG5lZWRlZCwgc2luY2UgdGhlIG1ldGVyIGRvZXMgbm90IGNoYW5nZSBpdHMgbW9kZS5cclxuICAgICAqIE1heSB0aHJvdyBNb2RidXNFcnJvclxyXG4gICAgICogQHBhcmFtIHtDb21tYW5kVHlwZX0gY29tbWFuZF90eXBlIHRoZSBtZWFzdXJlbWVudCBtb2RlIHRoZSBtZXRlciBpcyBhbHJlYWR5IGluXHJcbiAgICAgKiBAcmV0dXJucyB7UmVzdWx0Q29kZX0gcmVzdWx0IG9mIHRoZSBvcGVyYXRpb25cclxuICAgICAqL1xyXG5cdGFzeW5jIGtlZXBNb2RlKGNvbW1hbmRfdHlwZSkge1xyXG5cdFx0bG9nLmRlYnVnKFwiXFx0XFx0TWV0ZXIgYWxyZWFkeSBpbiBtb2RlIFwiICsgY29tbWFuZF90eXBlICsgXCIsIG5vdCBzd2l0Y2hlZFwiKTtcclxuXHRcdGxldCByZXN1bHQgPSBSZXN1bHRDb2RlLlNVQ0NFU1M7XHJcblx0XHRpZiAoU1RBVElTVElDU19NT0RFUy5pbmNsdWRlcyhjb21tYW5kX3R5cGUpKSB7XHJcblx0XHRcdHJlc3VsdCA9IGF3YWl0IHRoaXMuY2xlYXJTdGF0aXN0aWNzKCk7XHJcblx0XHR9XHJcblx0XHRpZiAocmVzdWx0ID09PSBSZXN1bHRDb2RlLlNVQ0NFU1MpIHtcclxuXHRcdFx0cmVzdWx0ID0gYXdhaXQgdGhpcy5kaXNhYmxlUG93ZXJPZmYoKTtcclxuXHRcdH1cclxuXHRcdHJldHVybiByZXN1bHQ7XHJcblx0fVxyXG59XHJcblxyXG5leHBvcnQgeyBTZW5lY2FNU0MgfTsiLCAiLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqIE1PREJVUyBSVFUgaGFuZGxpbmcgKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXHJcblxyXG5pbXBvcnQgbG9nIGZyb20gXCJsb2dsZXZlbFwiO1xyXG5cclxuY29uc3QgU0VORUNBX01CX1NMQVZFX0lEID0gMjU7IC8vIE1vZGJ1cyBSVFUgc2xhdmUgSURcclxuXHJcbmNsYXNzIE1vZGJ1c0Vycm9yIGV4dGVuZHMgRXJyb3Ige1xyXG5cdC8qKlxyXG4gICAgICogQ3JlYXRlcyBhIG5ldyBtb2RidXMgZXJyb3JcclxuICAgICAqIEBwYXJhbSB7U3RyaW5nfSBtZXNzYWdlIG1lc3NhZ2VcclxuICAgICAqIEBwYXJhbSB7bnVtYmVyfSBmYyBmdW5jdGlvbiBjb2RlXHJcbiAgICAgKi9cclxuXHRjb25zdHJ1Y3RvcihtZXNzYWdlLCBmYykge1xyXG5cdFx0c3VwZXIobWVzc2FnZSk7XHJcblx0XHR0aGlzLm1lc3NhZ2UgPSBtZXNzYWdlO1xyXG5cdFx0dGhpcy5mYyA9IGZjO1xyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFJldHVybnMgdGhlIDQgYnl0ZXMgQ1JDIGNvZGUgZnJvbSB0aGUgYnVmZmVyIGNvbnRlbnRzXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGJ1ZmZlclxyXG4gKi9cclxuZnVuY3Rpb24gY3JjMTYoYnVmZmVyKSB7XHJcblx0bGV0IGNyYyA9IDB4RkZGRjtcclxuXHRsZXQgb2RkO1xyXG5cclxuXHRmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlci5sZW5ndGg7IGkrKykge1xyXG5cdFx0Y3JjID0gY3JjIF4gYnVmZmVyW2ldO1xyXG5cclxuXHRcdGZvciAobGV0IGogPSAwOyBqIDwgODsgaisrKSB7XHJcblx0XHRcdG9kZCA9IGNyYyAmIDB4MDAwMTtcclxuXHRcdFx0Y3JjID0gY3JjID4+IDE7XHJcblx0XHRcdGlmIChvZGQpIHtcclxuXHRcdFx0XHRjcmMgPSBjcmMgXiAweEEwMDE7XHJcblx0XHRcdH1cclxuXHRcdH1cclxuXHR9XHJcblxyXG5cdHJldHVybiBjcmM7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBNYWtlIGEgTW9kYnVzIFJlYWQgSG9sZGluZyBSZWdpc3RlcnMgKEZDPTAzKSB0byBzZXJpYWwgcG9ydFxyXG4gKiBcclxuICogQHBhcmFtIHtudW1iZXJ9IElEIHNsYXZlIElEXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBjb3VudCBudW1iZXIgb2YgcmVnaXN0ZXJzIHRvIHJlYWRcclxuICogQHBhcmFtIHtudW1iZXJ9IHJlZ2lzdGVyIHN0YXJ0aW5nIHJlZ2lzdGVyXHJcbiAqL1xyXG5mdW5jdGlvbiBtYWtlRkMzKElELCBjb3VudCwgcmVnaXN0ZXIpIHtcclxuXHRjb25zdCBidWZmZXIgPSBuZXcgQXJyYXlCdWZmZXIoOCk7XHJcblx0Y29uc3QgdmlldyA9IG5ldyBEYXRhVmlldyhidWZmZXIpO1xyXG5cdHZpZXcuc2V0VWludDgoMCwgSUQpO1xyXG5cdHZpZXcuc2V0VWludDgoMSwgMyk7XHJcblx0dmlldy5zZXRVaW50MTYoMiwgcmVnaXN0ZXIsIGZhbHNlKTtcclxuXHR2aWV3LnNldFVpbnQxNig0LCBjb3VudCwgZmFsc2UpO1xyXG5cdGNvbnN0IGNyYyA9IGNyYzE2KG5ldyBVaW50OEFycmF5KGJ1ZmZlci5zbGljZSgwLCAtMikpKTtcclxuXHR2aWV3LnNldFVpbnQxNig2LCBjcmMsIHRydWUpO1xyXG5cdHJldHVybiBidWZmZXI7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBXcml0ZSBhIE1vZGJ1cyBcIlByZXNldCBNdWx0aXBsZSBSZWdpc3RlcnNcIiAoRkM9MTYpIHRvIHNlcmlhbCBwb3J0LlxyXG4gKlxyXG4gKiBAcGFyYW0ge251bWJlcn0gYWRkcmVzcyB0aGUgc2xhdmUgdW5pdCBhZGRyZXNzLlxyXG4gKiBAcGFyYW0ge251bWJlcn0gZGF0YUFkZHJlc3MgdGhlIERhdGEgQWRkcmVzcyBvZiB0aGUgZmlyc3QgcmVnaXN0ZXIuXHJcbiAqIEBwYXJhbSB7QXJyYXl9IGFycmF5IHRoZSBhcnJheSBvZiB2YWx1ZXMgdG8gd3JpdGUgdG8gcmVnaXN0ZXJzLlxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZUZDMTYoYWRkcmVzcywgZGF0YUFkZHJlc3MsIGFycmF5KSB7XHJcblx0Y29uc3QgY29kZSA9IDE2O1xyXG5cclxuXHQvLyBzYW5pdHkgY2hlY2tcclxuXHRpZiAodHlwZW9mIGFkZHJlc3MgPT09IFwidW5kZWZpbmVkXCIgfHwgdHlwZW9mIGRhdGFBZGRyZXNzID09PSBcInVuZGVmaW5lZFwiKSB7XHJcblx0XHRyZXR1cm47XHJcblx0fVxyXG5cclxuXHRjb25zdCBkYXRhTGVuZ3RoID0gYXJyYXkubGVuZ3RoO1xyXG5cclxuXHRjb25zdCBjb2RlTGVuZ3RoID0gNyArIDIgKiBkYXRhTGVuZ3RoO1xyXG5cdGNvbnN0IGJ1ZiA9IG5ldyBBcnJheUJ1ZmZlcihjb2RlTGVuZ3RoICsgMik7IC8vIGFkZCAyIGNyYyBieXRlc1xyXG5cdGNvbnN0IGR2ID0gbmV3IERhdGFWaWV3KGJ1Zik7XHJcblxyXG5cdGR2LnNldFVpbnQ4KDAsIGFkZHJlc3MpO1xyXG5cdGR2LnNldFVpbnQ4KDEsIGNvZGUpO1xyXG5cdGR2LnNldFVpbnQxNigyLCBkYXRhQWRkcmVzcywgZmFsc2UpO1xyXG5cdGR2LnNldFVpbnQxNig0LCBkYXRhTGVuZ3RoLCBmYWxzZSk7XHJcblx0ZHYuc2V0VWludDgoNiwgZGF0YUxlbmd0aCAqIDIpO1xyXG5cclxuXHQvLyBjb3B5IGNvbnRlbnQgb2YgYXJyYXkgdG8gYnVmXHJcblx0Zm9yIChsZXQgaSA9IDA7IGkgPCBkYXRhTGVuZ3RoOyBpKyspIHtcclxuXHRcdGR2LnNldFVpbnQxNig3ICsgMiAqIGksIGFycmF5W2ldLCBmYWxzZSk7XHJcblx0fVxyXG5cdGNvbnN0IGNyYyA9IGNyYzE2KG5ldyBVaW50OEFycmF5KGJ1Zi5zbGljZSgwLCAtMikpKTtcclxuXHQvLyBhZGQgY3JjIGJ5dGVzIHRvIGJ1ZmZlclxyXG5cdGR2LnNldFVpbnQxNihjb2RlTGVuZ3RoLCBjcmMsIHRydWUpO1xyXG5cdHJldHVybiBidWY7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBSZXR1cm5zIHRoZSByZWdpc3RlcnMgdmFsdWVzIGZyb20gYSBGQzAzIGFuc3dlciBieSBSVFUgc2xhdmVcclxuICogXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IHJlc3BvbnNlXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZUZDMyhyZXNwb25zZSkge1xyXG5cdGlmICghKHJlc3BvbnNlIGluc3RhbmNlb2YgQXJyYXlCdWZmZXIpKSB7XHJcblx0XHRyZXR1cm4gbnVsbDtcclxuXHR9XHJcblx0Y29uc3QgdmlldyA9IG5ldyBEYXRhVmlldyhyZXNwb25zZSk7XHJcblxyXG5cdC8vIEludmFsaWQgbW9kYnVzIHBhY2tldFxyXG5cdGlmIChyZXNwb25zZS5ieXRlTGVuZ3RoIDwgNSkge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiQW5zd2VyIHRvbyBzaG9ydCAoXCIgKyByZXNwb25zZS5ieXRlTGVuZ3RoICsgXCIgYnl0ZXMpXCIsIDMpO1xyXG5cdH1cclxuXHJcblx0Y29uc3QgY29tcHV0ZWRfY3JjID0gY3JjMTYobmV3IFVpbnQ4QXJyYXkocmVzcG9uc2Uuc2xpY2UoMCwgLTIpKSk7XHJcblx0Y29uc3QgYWN0dWFsX2NyYyA9IHZpZXcuZ2V0VWludDE2KHZpZXcuYnl0ZUxlbmd0aCAtIDIsIHRydWUpO1xyXG5cclxuXHRpZiAoY29tcHV0ZWRfY3JjICE9PSBhY3R1YWxfY3JjKSB7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJXcm9uZyBDUkMgKGV4cGVjdGVkOlwiICsgY29tcHV0ZWRfY3JjICsgXCIsZ290OlwiICsgYWN0dWFsX2NyYyArIFwiKVwiLCAzKTtcclxuXHR9XHJcblxyXG5cdGNvbnN0IGFkZHJlc3MgPSB2aWV3LmdldFVpbnQ4KDApO1xyXG5cdGlmIChhZGRyZXNzICE9PSBTRU5FQ0FfTUJfU0xBVkVfSUQpIHtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIldyb25nIHNsYXZlIElEIDpcIiArIGFkZHJlc3MsIDMpO1xyXG5cdH1cclxuXHJcblx0Y29uc3QgZmMgPSB2aWV3LmdldFVpbnQ4KDEpO1xyXG5cdGlmIChmYyA+IDEyOCkge1xyXG5cdFx0Y29uc3QgZXhwID0gdmlldy5nZXRVaW50OCgyKTtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIkV4Y2VwdGlvbiBieSBzbGF2ZTpcIiArIGV4cCwgMyk7XHJcblx0fVxyXG5cdGlmIChmYyAhPT0gMykge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3JvbmcgRkMgOlwiICsgZmMsIGZjKTtcclxuXHR9XHJcblxyXG5cdC8vIExlbmd0aCBpbiBieXRlcyBmcm9tIHNsYXZlIGFuc3dlclxyXG5cdGNvbnN0IGxlbmd0aCA9IHZpZXcuZ2V0VWludDgoMik7XHJcblx0aWYgKGxlbmd0aCAhPT0gdmlldy5ieXRlTGVuZ3RoIC0gNSkge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3JvbmcgZGF0YSBsZW5ndGggKGFubm91bmNlZDpcIiArIGxlbmd0aCArIFwiLGdvdDpcIiArICh2aWV3LmJ5dGVMZW5ndGggLSA1KSArIFwiKVwiLCAzKTtcclxuXHR9XHJcblxyXG5cdGNvbnN0IGJ1ZmZlciA9IG5ldyBBcnJheUJ1ZmZlcihsZW5ndGgpO1xyXG5cdGNvbnN0IHJlZ2lzdGVycyA9IG5ldyBEYXRhVmlldyhidWZmZXIpO1xyXG5cclxuXHRmb3IgKGxldCBpID0gMzsgaSA8IHZpZXcuYnl0ZUxlbmd0aCAtIDI7IGkgKz0gMikge1xyXG5cdFx0Y29uc3QgcmVnID0gdmlldy5nZXRJbnQxNihpLCBmYWxzZSk7XHJcblx0XHRyZWdpc3RlcnMuc2V0SW50MTYoaSAtIDMsIHJlZywgZmFsc2UpO1xyXG5cdFx0Y29uc3QgaWR4ID0gKChpIC0gMykgLyAyICsgMSk7XHJcblx0XHRsb2cuZGVidWcoXCJcXHRcXHRSZWdpc3RlciBcIiArIGlkeCArIFwiL1wiICsgKGxlbmd0aCAvIDIpICsgXCIgPSBcIiArIHJlZyk7XHJcblx0fVxyXG5cclxuXHRyZXR1cm4gcmVnaXN0ZXJzO1xyXG59XHJcblxyXG4vKipcclxuICogQ2hlY2sgaWYgdGhlIEZDMTYgcmVzcG9uc2UgaXMgY29ycmVjdCAoQ1JDLCByZXR1cm4gY29kZSkgQU5EIG9wdGlvbmFsbHkgbWF0Y2hpbmcgdGhlIHJlZ2lzdGVyIGxlbmd0aCBleHBlY3RlZFxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSByZXNwb25zZSBtb2RidXMgcnR1IHJhdyBvdXRwdXRcclxuICogQHBhcmFtIHtudW1iZXJ9IGV4cGVjdGVkIG51bWJlciBvZiBleHBlY3RlZCB3cml0dGVuIHJlZ2lzdGVycyBmcm9tIHNsYXZlLiBJZiA8PTAsIGl0IHdpbGwgbm90IGJlIGNoZWNrZWQuXHJcbiAqIEByZXR1cm5zIHtib29sZWFufSB0cnVlIGlmIGFsbCByZWdpc3RlcnMgaGF2ZSBiZWVuIHdyaXR0ZW5cclxuICovXHJcbmZ1bmN0aW9uIHBhcnNlRkMxNmNoZWNrZWQocmVzcG9uc2UsIGV4cGVjdGVkKSB7XHJcblx0dHJ5IHtcclxuXHRcdGNvbnN0IHJlc3VsdCA9IHBhcnNlRkMxNihyZXNwb25zZSk7XHJcblx0XHRyZXR1cm4gKGV4cGVjdGVkIDw9IDAgfHwgcmVzdWx0WzFdID09PSBleHBlY3RlZCk7IC8vIGNoZWNrIGlmIGxlbmd0aCBpcyBtYXRjaGluZ1xyXG5cdH1cclxuXHRjYXRjaCAoZXJyKSB7XHJcblx0XHRsb2cuZXJyb3IoXCJGQzE2IGFuc3dlciBlcnJvclwiLCBlcnIpO1xyXG5cdFx0cmV0dXJuIGZhbHNlO1xyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFBhcnNlIHRoZSBhbnN3ZXIgdG8gdGhlIHdyaXRlIG11bHRpcGxlIHJlZ2lzdGVycyBmcm9tIHRoZSBzbGF2ZVxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSByZXNwb25zZVxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VGQzE2KHJlc3BvbnNlKSB7XHJcblx0aWYgKCEocmVzcG9uc2UgaW5zdGFuY2VvZiBBcnJheUJ1ZmZlcikpIHtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIk5vIGFuc3dlclwiLCAxNik7XHJcblx0fVxyXG5cdGNvbnN0IHZpZXcgPSBuZXcgRGF0YVZpZXcocmVzcG9uc2UpO1xyXG5cclxuXHRpZiAocmVzcG9uc2UuYnl0ZUxlbmd0aCA8IDUpIHtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIkFuc3dlciB0b28gc2hvcnQgKFwiICsgcmVzcG9uc2UuYnl0ZUxlbmd0aCArIFwiIGJ5dGVzKVwiLCAxNik7XHJcblx0fVxyXG5cclxuXHRjb25zdCBzbGF2ZSA9IHZpZXcuZ2V0VWludDgoMCk7XHJcblxyXG5cdGlmIChzbGF2ZSAhPT0gU0VORUNBX01CX1NMQVZFX0lEKSB7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJXcm9uZyBzbGF2ZSBJRCA6XCIgKyBzbGF2ZSwgMTYpO1xyXG5cdH1cclxuXHJcblx0Y29uc3QgZmMgPSB2aWV3LmdldFVpbnQ4KDEpO1xyXG5cdGlmIChmYyA+IDEyOCkge1xyXG5cdFx0Y29uc3QgZXhwID0gdmlldy5nZXRVaW50OCgyKTtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIkV4Y2VwdGlvbiA6XCIgKyBleHAsIDE2KTtcclxuXHR9XHJcblx0aWYgKGZjICE9PSAxNikge1xyXG5cdFx0dGhyb3cgbmV3IE1vZGJ1c0Vycm9yKFwiV3JvbmcgRkMgOlwiICsgZmMsIGZjKTtcclxuXHR9XHJcblx0Y29uc3QgY29tcHV0ZWRfY3JjID0gY3JjMTYobmV3IFVpbnQ4QXJyYXkocmVzcG9uc2Uuc2xpY2UoMCwgLTIpKSk7XHJcblx0Y29uc3QgYWN0dWFsX2NyYyA9IHZpZXcuZ2V0VWludDE2KHZpZXcuYnl0ZUxlbmd0aCAtIDIsIHRydWUpO1xyXG5cclxuXHRpZiAoY29tcHV0ZWRfY3JjICE9PSBhY3R1YWxfY3JjKSB7XHJcblx0XHR0aHJvdyBuZXcgTW9kYnVzRXJyb3IoXCJXcm9uZyBDUkMgKGV4cGVjdGVkOlwiICsgY29tcHV0ZWRfY3JjICsgXCIsZ290OlwiICsgYWN0dWFsX2NyYyArIFwiKVwiLCAxNik7XHJcblx0fVxyXG5cclxuXHRpZiAocmVzcG9uc2UuYnl0ZUxlbmd0aCA8IDgpIHtcclxuXHRcdHRocm93IG5ldyBNb2RidXNFcnJvcihcIkFuc3dlciB0b28gc2hvcnQgKFwiICsgcmVzcG9uc2UuYnl0ZUxlbmd0aCArIFwiIGJ5dGVzKVwiLCAxNik7XHJcblx0fVxyXG5cclxuXHRjb25zdCBhZGRyZXNzID0gdmlldy5nZXRVaW50MTYoMiwgZmFsc2UpO1xyXG5cdGNvbnN0IGxlbmd0aCA9IHZpZXcuZ2V0VWludDE2KDQsIGZhbHNlKTtcclxuXHRyZXR1cm4gW2FkZHJlc3MsIGxlbmd0aF07XHJcbn1cclxuXHJcblxyXG5cclxuXHJcbi8qKlxyXG4gKiBDb252ZXJ0cyB3aXRoIGJ5dGUgc3dhcCBBQiBDRCAtPiBDRCBBQiAtPiBmbG9hdFxyXG4gKiBAcGFyYW0ge0RhdGFWaWV3fSBkYXRhVmlldyBidWZmZXIgdmlldyB0byBwcm9jZXNzXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBvZmZzZXQgYnl0ZSBudW1iZXIgd2hlcmUgZmxvYXQgaW50byB0aGUgYnVmZmVyXHJcbiAqIEByZXR1cm5zIHtudW1iZXJ9IGNvbnZlcnRlZCB2YWx1ZVxyXG4gKi9cclxuZnVuY3Rpb24gZ2V0RmxvYXQzMkxFQlMoZGF0YVZpZXcsIG9mZnNldCkge1xyXG5cdGNvbnN0IGJ1ZmYgPSBuZXcgQXJyYXlCdWZmZXIoNCk7XHJcblx0Y29uc3QgZHYgPSBuZXcgRGF0YVZpZXcoYnVmZik7XHJcblx0ZHYuc2V0SW50MTYoMCwgZGF0YVZpZXcuZ2V0SW50MTYob2Zmc2V0ICsgMiwgZmFsc2UpLCBmYWxzZSk7XHJcblx0ZHYuc2V0SW50MTYoMiwgZGF0YVZpZXcuZ2V0SW50MTYob2Zmc2V0LCBmYWxzZSksIGZhbHNlKTtcclxuXHRyZXR1cm4gZHYuZ2V0RmxvYXQzMigwLCBmYWxzZSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBDb252ZXJ0cyB3aXRoIGJ5dGUgc3dhcCBBQiBDRCAtPiBDRCBBQiAtPiBVaW50MzJcclxuICogQHBhcmFtIHtEYXRhVmlld30gZGF0YVZpZXcgYnVmZmVyIHZpZXcgdG8gcHJvY2Vzc1xyXG4gKiBAcGFyYW0ge251bWJlcn0gb2Zmc2V0IGJ5dGUgbnVtYmVyIHdoZXJlIGZsb2F0IGludG8gdGhlIGJ1ZmZlclxyXG4gKiBAcmV0dXJucyB7bnVtYmVyfSBjb252ZXJ0ZWQgdmFsdWVcclxuICovXHJcbmZ1bmN0aW9uIGdldFVpbnQzMkxFQlMoZGF0YVZpZXcsIG9mZnNldCkge1xyXG5cdGNvbnN0IGJ1ZmYgPSBuZXcgQXJyYXlCdWZmZXIoNCk7XHJcblx0Y29uc3QgZHYgPSBuZXcgRGF0YVZpZXcoYnVmZik7XHJcblx0ZHYuc2V0SW50MTYoMCwgZGF0YVZpZXcuZ2V0SW50MTYob2Zmc2V0ICsgMiwgZmFsc2UpLCBmYWxzZSk7XHJcblx0ZHYuc2V0SW50MTYoMiwgZGF0YVZpZXcuZ2V0SW50MTYob2Zmc2V0LCBmYWxzZSksIGZhbHNlKTtcclxuXHRyZXR1cm4gZHYuZ2V0VWludDMyKDAsIGZhbHNlKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIENvbnZlcnRzIHdpdGggYnl0ZSBzd2FwIEFCIENEIC0+IENEIEFCIC0+IGZsb2F0XHJcbiAqIEBwYXJhbSB7RGF0YVZpZXd9IGRhdGFWaWV3IGJ1ZmZlciB2aWV3IHRvIHByb2Nlc3NcclxuICogQHBhcmFtIHtudW1iZXJ9IG9mZnNldCBieXRlIG51bWJlciB3aGVyZSBmbG9hdCBpbnRvIHRoZSBidWZmZXJcclxuICogQHBhcmFtIHt2YWx1ZX0gbnVtYmVyIHZhbHVlIHRvIHNldFxyXG4gKi9cclxuZnVuY3Rpb24gc2V0RmxvYXQzMkxFQlMoZGF0YVZpZXcsIG9mZnNldCwgdmFsdWUpIHtcclxuXHRjb25zdCBidWZmID0gbmV3IEFycmF5QnVmZmVyKDQpO1xyXG5cdGNvbnN0IGR2ID0gbmV3IERhdGFWaWV3KGJ1ZmYpO1xyXG5cdGR2LnNldEZsb2F0MzIoMCwgdmFsdWUsIGZhbHNlKTtcclxuXHRkYXRhVmlldy5zZXRJbnQxNihvZmZzZXQsIGR2LmdldEludDE2KDIsIGZhbHNlKSwgZmFsc2UpO1xyXG5cdGRhdGFWaWV3LnNldEludDE2KG9mZnNldCArIDIsIGR2LmdldEludDE2KDAsIGZhbHNlKSwgZmFsc2UpO1xyXG59XHJcblxyXG4vKipcclxuICogQ29udmVydHMgd2l0aCBieXRlIHN3YXAgQUIgQ0QgLT4gQ0QgQUIgXHJcbiAqIEBwYXJhbSB7RGF0YVZpZXd9IGRhdGFWaWV3IGJ1ZmZlciB2aWV3IHRvIHByb2Nlc3NcclxuICogQHBhcmFtIHtudW1iZXJ9IG9mZnNldCBieXRlIG51bWJlciB3aGVyZSB1aW50MzIgaW50byB0aGUgYnVmZmVyXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSB2YWx1ZSB2YWx1ZSB0byBzZXRcclxuICovXHJcbmZ1bmN0aW9uIHNldFVpbnQzMkxFQlMoZGF0YVZpZXcsIG9mZnNldCwgdmFsdWUpIHtcclxuXHRjb25zdCBidWZmID0gbmV3IEFycmF5QnVmZmVyKDQpO1xyXG5cdGNvbnN0IGR2ID0gbmV3IERhdGFWaWV3KGJ1ZmYpO1xyXG5cdGR2LnNldFVpbnQzMigwLCB2YWx1ZSwgZmFsc2UpO1xyXG5cdGRhdGFWaWV3LnNldEludDE2KG9mZnNldCwgZHYuZ2V0SW50MTYoMiwgZmFsc2UpLCBmYWxzZSk7XHJcblx0ZGF0YVZpZXcuc2V0SW50MTYob2Zmc2V0ICsgMiwgZHYuZ2V0SW50MTYoMCwgZmFsc2UpLCBmYWxzZSk7XHJcbn1cclxuXHJcbmV4cG9ydCB7IG1ha2VGQzMsIGdldEZsb2F0MzJMRUJTLCBtYWtlRkMxNiwgc2V0RmxvYXQzMkxFQlMsIHNldFVpbnQzMkxFQlMsIHBhcnNlRkMzLCBwYXJzZUZDMTYsIHBhcnNlRkMxNmNoZWNrZWQsIE1vZGJ1c0Vycm9yLCBTRU5FQ0FfTUJfU0xBVkVfSUQsIGdldFVpbnQzMkxFQlMsIGNyYzE2IH07IiwgIi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqIE1PREJVUyBSVFUgRlVOQ1RJT05TIEZPUiBTRU5FQ0EgKioqKioqKioqKioqKioqKioqKioqKi9cclxuXHJcbmltcG9ydCAqIGFzIG1vZGJ1cyBmcm9tIFwiLi9tb2RidXNSdHUuanNcIjtcclxuaW1wb3J0ICogYXMgY29uc3RhbnRzIGZyb20gXCIuL2NvbnN0YW50cy5qc1wiO1xyXG5pbXBvcnQgKiBhcyB1dGlscyBmcm9tIFwiLi91dGlscy5qc1wiO1xyXG5pbXBvcnQgeyBidFN0YXRlIH0gZnJvbSBcIi4vY2xhc3Nlcy9BUElTdGF0ZS5qc1wiO1xyXG5cclxuY29uc3QgQ29tbWFuZFR5cGUgPSBjb25zdGFudHMuQ29tbWFuZFR5cGU7XHJcbmNvbnN0IFNFTkVDQV9NQl9TTEFWRV9JRCA9IG1vZGJ1cy5TRU5FQ0FfTUJfU0xBVkVfSUQ7IC8vIE1vZGJ1cyBSVFUgc2xhdmUgSURcclxuXHJcbi8vIEdlbmVyYXRpb24gdXNlcyAyMCBrSHogdGlja3MsIG9uZSB0aWNrIG1pbmltdW0gZm9yIGVhY2ggaGFsZiBwZXJpb2RcclxuY29uc3QgTUFYX0dFTl9GUkVRVUVOQ1lfSFogPSAxMDAwMDtcclxuY29uc3QgR0VOX1RJQ0tTX1BFUl9TRUNPTkQgPSAyMDAwMDtcclxuXHJcbi8vIFZhbHVlcyBvZiB0aGUgQ01EIHJlZ2lzdGVyIHVzZWQgdG8gYXBwbHkgc2V0dGluZ3NcclxuY29uc3QgQ01EX1NFVF9GTEFHUyA9IDI7IC8vIEFVWDEgPSBGTEFHU19TRVQgb3IgRkxBR1NfQ0xFQVIsIEFVWDIgPSBtYXNrXHJcbmNvbnN0IENNRF9TRVRfUE9XRVJfT0ZGX0RFTEFZID0gNzsgLy8gQVVYMSA9IGRlbGF5IGluIHNlY29uZHNcclxuY29uc3QgQ01EX1NFVF9UUklHR0VSX0xFVkVMID0gODsgLy8gQVVYMyA9IGxldmVsXHJcbmNvbnN0IEZMQUdTX1NFVCA9IDE7XHJcbmNvbnN0IEZMQUdTX0NMRUFSID0gMjtcclxuY29uc3QgRkxBR19FUlJPUl9CRUVQX01VVEUgPSAweDAwMTA7IC8vIHNldCA9IG5vIGJlZXAgd2hpbGUgYSBtZWFzdXJlbWVudCBlcnJvciBpcyBhY3RpdmVcclxuY29uc3QgRkxBR19NQU5VQUxfQ09MRF9KVU5DVElPTl9NRUFTID0gMHgxMDAwO1xyXG5jb25zdCBGTEFHX01BTlVBTF9DT0xEX0pVTkNUSU9OX0dFTiA9IDB4MDAwMTtcclxuXHJcbi8vIEF1dG8gcG93ZXIgb2ZmIGRlbGF5cyBhY2NlcHRlZCBieSB0aGUgbWV0ZXIgOiAwIChkaXNhYmxlZCkgb3IgdGhpcyByYW5nZVxyXG5jb25zdCBNSU5fUE9XRVJfT0ZGX0RFTEFZX1MgPSA2MDtcclxuY29uc3QgTUFYX1BPV0VSX09GRl9ERUxBWV9TID0gMzYwMDtcclxuXHJcbi8qXHJcbiAqIE1vZGJ1cyByZWdpc3RlcnMgbWFwLiBFYWNoIHJlZ2lzdGVyIGlzIDIgYnl0ZXMgd2lkZS5cclxuICovXHJcbmNvbnN0IE1TQ1JlZ2lzdGVycyA9IHtcclxuXHRNYWNoaW5lSWQ6IDAsXHJcblx0RmlybXdhcmVWZXJzaW9uOiAxLFxyXG5cdFNlcmlhbE51bWJlcjogMTAsXHJcblx0Q3VycmVudE1vZGU6IDEwMCxcclxuXHRNZWFzdXJlRmxhZ3M6IDEwMixcclxuXHRBVVgzOiAxMDQsXHJcblx0TWFpbkZsYWdzOiAxMDYsXHJcblx0Q01EOiAxMDcsXHJcblx0QVVYMTogMTA4LFxyXG5cdExvYWRDZWxsTWVhc3VyZTogMTE0LFxyXG5cdFRlbXBNZWFzdXJlOiAxMjAsXHJcblx0UnRkVGVtcGVyYXR1cmVNZWFzdXJlOiAxMjgsXHJcblx0UnRkUmVzaXN0YW5jZU1lYXN1cmU6IDEzMCxcclxuXHRGcmVxdWVuY3lNZWFzdXJlOiAxNjQsXHJcblx0TWluTWVhc3VyZTogMTMyLFxyXG5cdE1heE1lYXN1cmU6IDEzNCxcclxuXHRJbnN0YW50TWVhc3VyZTogMTM2LFxyXG5cdFBvd2VyT2ZmRGVsYXk6IDE0MixcclxuXHRQb3dlck9mZlJlbWFpbmluZzogMTQ2LFxyXG5cdFB1bHNlT0ZGTWVhc3VyZTogMTUwLFxyXG5cdFB1bHNlT05NZWFzdXJlOiAxNTIsXHJcblx0U2Vuc2liaWxpdHlfdVNfT0ZGOiAxNjYsXHJcblx0U2Vuc2liaWxpdHlfdVNfT046IDE2OCxcclxuXHRCYXR0ZXJ5TWVhc3VyZTogMTc0LFxyXG5cdENvbGRKdW5jdGlvbjogMTkwLFxyXG5cdFRocmVzaG9sZFVfRnJlcTogMTkyLFxyXG5cdEdlbmVyYXRpb25GbGFnczogMjAyLFxyXG5cdEdFTl9DTUQ6IDIwNyxcclxuXHRHRU5fQVVYMTogMjA4LFxyXG5cdEN1cnJlbnRTZXRwb2ludDogMjEwLFxyXG5cdFZvbHRhZ2VTZXRwb2ludDogMjEyLFxyXG5cdExvYWRDZWxsU2V0cG9pbnQ6IDIxNCxcclxuXHRUaGVybW9UZW1wZXJhdHVyZVNldHBvaW50OiAyMjAsXHJcblx0UlREVGVtcGVyYXR1cmVTZXRwb2ludDogMjI4LFxyXG5cdEdlbkNvbGRKdW5jdGlvbjogMjQwLFxyXG5cdFB1bHNlc0NvdW50OiAyNTIsXHJcblx0RnJlcXVlbmN5VElDSzE6IDI1NCxcclxuXHRGcmVxdWVuY3lUSUNLMjogMjU2LFxyXG5cdEdlblVoaWdoUGVyYzogMjYyLFxyXG5cdEdlblVsb3dQZXJjOiAyNjRcclxufTtcclxuXHJcbi8qKlxyXG4gKiBHZW5lcmF0ZSB0aGUgbW9kYnVzIFJUVSBwYWNrZXQgdG8gcmVhZCB0aGUgc2VyaWFsIG51bWJlclxyXG4gKiAqL1xyXG5mdW5jdGlvbiBtYWtlU2VyaWFsTnVtYmVyKCkge1xyXG5cdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5TZXJpYWxOdW1iZXIpO1xyXG59XHJcblxyXG4vKipcclxuICogR2VuZXJhdGUgdGhlIG1vZGJ1cyBSVFUgcGFja2V0IHRvIHJlYWQgdGhlIGlkZW50aXR5IG9mIHRoZSBtZXRlciA6IG1hY2hpbmUgSUQgdGhlbiBmaXJtd2FyZSB2ZXJzaW9uLlxyXG4gKiBJdCBpcyB0aGUgcmVxdWVzdCBjYXB0dXJlZCBmcm9tIGEgcmVhbCBtZXRlciwgc28gdGhlIHNpbXVsYXRpb24gYW5zd2VycyBpdCBmcm9tIHRoZSB0cmFjZXMuXHJcbiAqICovXHJcbmZ1bmN0aW9uIG1ha2VGaXJtd2FyZVZlcnNpb24oKSB7XHJcblx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgNCwgTVNDUmVnaXN0ZXJzLk1hY2hpbmVJZCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZXMgdGhlIGZpcm13YXJlIHZlcnNpb24gb2YgdGhlIG1ldGVyXHJcbiAqIEBwYXJhbSB7QXJyYXlCdWZmZXJ9IGJ1ZmZlciBGQzMgYW5zd2VyIHRvIG1ha2VGaXJtd2FyZVZlcnNpb25cclxuICogQHJldHVybnMge3N0cmluZ30gdmVyc2lvbiBhcyBzaG93biBieSB0aGUgU2VuZWNhIGFwcGxpY2F0aW9uLCBmb3IgZXhhbXBsZSAxLjAuMC40NFxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VGaXJtd2FyZVZlcnNpb24oYnVmZmVyKSB7XHJcblx0Y29uc3QgcmVnaXN0ZXJzID0gbW9kYnVzLnBhcnNlRkMzKGJ1ZmZlcik7XHJcblx0aWYgKHJlZ2lzdGVycyA9PSBudWxsIHx8IHJlZ2lzdGVycy5ieXRlTGVuZ3RoIDwgNikge1xyXG5cdFx0dGhyb3cgbmV3IG1vZGJ1cy5Nb2RidXNFcnJvcihcIk5vIGZpcm13YXJlIHZlcnNpb24gaW4gdGhlIGFuc3dlclwiLCAzKTtcclxuXHR9XHJcblx0Ly8gT25lIHJlZ2lzdGVyIGZvciB0aGUgbWFjaGluZSBJRCwgdGhlbiBvbmUgYnl0ZSBmb3IgZWFjaCBudW1iZXIgb2YgdGhlIHZlcnNpb25cclxuXHRyZXR1cm4gWzIsIDMsIDQsIDVdLm1hcCgob2Zmc2V0KSA9PiByZWdpc3RlcnMuZ2V0VWludDgob2Zmc2V0KSkuam9pbihcIi5cIik7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBHZW5lcmF0ZSB0aGUgbW9kYnVzIFJUVSBwYWNrZXQgdG8gcmVhZCB0aGUgY3VycmVudCBtb2RlXHJcbiAqICovXHJcbmZ1bmN0aW9uIG1ha2VDdXJyZW50TW9kZSgpIHtcclxuXHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAxLCBNU0NSZWdpc3RlcnMuQ3VycmVudE1vZGUpO1xyXG59XHJcblxyXG4vKipcclxuICogR2VuZXJhdGUgdGhlIG1vZGJ1cyBSVFUgcGFja2V0IHRvIHJlYWQgdGhlIGN1cnJlbnQgYmF0dGVyeSBsZXZlbFxyXG4gKiAqL1xyXG5mdW5jdGlvbiBtYWtlQmF0dGVyeUxldmVsKCkge1xyXG5cdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5CYXR0ZXJ5TWVhc3VyZSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZXMgdGhlIHJlZ2lzdGVyIHdpdGggYmF0dGVyeSBsZXZlbFxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXIgRkMzIGFuc3dlciBcclxuICogQHJldHVybnMge251bWJlcn0gYmF0dGVyeSBsZXZlbCBpbiBWXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZUJhdHRlcnkoYnVmZmVyKSB7XHJcblx0Y29uc3QgcmVnaXN0ZXJzID0gbW9kYnVzLnBhcnNlRkMzKGJ1ZmZlcik7XHJcblx0cmV0dXJuIG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZWdpc3RlcnMsIDApO1xyXG59XHJcblxyXG4vKipcclxuICogR2VuZXJhdGUgdGhlIG1vZGJ1cyBSVFUgcGFja2V0IHRvIHJlYWQgdGhlIG1haW4gZmxhZ3MgKG9wdGlvbnMgb2YgdGhlIG1ldGVyKVxyXG4gKiAqL1xyXG5mdW5jdGlvbiBtYWtlTWFpbkZsYWdzUmVxdWVzdCgpIHtcclxuXHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAxLCBNU0NSZWdpc3RlcnMuTWFpbkZsYWdzKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIFRlbGxzIGlmIHRoZSBtZXRlciBiZWVwcyB3aGlsZSBhIG1lYXN1cmVtZW50IGVycm9yIGlzIGFjdGl2ZVxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXIgRkMzIGFuc3dlciB0byBtYWtlTWFpbkZsYWdzUmVxdWVzdFxyXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gdHJ1ZSBpZiB0aGUgZXJyb3IgYmVlcCBpcyBhY3RpdmVcclxuICovXHJcbmZ1bmN0aW9uIHBhcnNlRXJyb3JCZWVwKGJ1ZmZlcikge1xyXG5cdGNvbnN0IHJlZ2lzdGVycyA9IG1vZGJ1cy5wYXJzZUZDMyhidWZmZXIpO1xyXG5cdGlmIChyZWdpc3RlcnMgPT0gbnVsbCB8fCByZWdpc3RlcnMuYnl0ZUxlbmd0aCA8IDIpIHtcclxuXHRcdHRocm93IG5ldyBtb2RidXMuTW9kYnVzRXJyb3IoXCJObyBtYWluIGZsYWdzIGluIHRoZSBhbnN3ZXJcIiwgMyk7XHJcblx0fVxyXG5cdHJldHVybiAocmVnaXN0ZXJzLmdldFVpbnQxNigwLCBmYWxzZSkgJiBGTEFHX0VSUk9SX0JFRVBfTVVURSkgPT09IDA7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZSB0aGUgU2VuZWNhIE1TQyBzZXJpYWwgYXMgcGVyIHRoZSBVSSBpbnRlcmZhY2VcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gYnVmZmVyIG1vZGJ1cyBhbnN3ZXIgcGFja2V0IChGQzMpXHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZVNlcmlhbE51bWJlcihidWZmZXIpIHtcclxuXHRjb25zdCByZWdpc3RlcnMgPSBtb2RidXMucGFyc2VGQzMoYnVmZmVyKTtcclxuXHRpZiAocmVnaXN0ZXJzID09IG51bGwgfHwgcmVnaXN0ZXJzLmJ5dGVMZW5ndGggPCA0KSB7XHJcblx0XHR0aHJvdyBuZXcgRXJyb3IoXCJJbnZhbGlkIHNlcmlhbCBudW1iZXIgcmVzcG9uc2VcIik7XHJcblx0fVxyXG5cdGNvbnN0IHZhbDEgPSByZWdpc3RlcnMuZ2V0VWludDE2KDAsIGZhbHNlKTtcclxuXHRjb25zdCB2YWwyID0gcmVnaXN0ZXJzLmdldFVpbnQxNigyLCBmYWxzZSk7XHJcblx0Y29uc3Qgc2VyaWFsID0gKCh2YWwyIDw8IDE2KSArIHZhbDEpLnRvU3RyaW5nKCk7XHJcblx0aWYgKHNlcmlhbC5sZW5ndGggPiA1KSB7XHJcblx0XHRyZXR1cm4gc2VyaWFsLnN1YnN0cigwLCA1KSArIFwiX1wiICsgc2VyaWFsLnN1YnN0cig1LCBzZXJpYWwubGVuZ3RoIC0gNSk7XHJcblx0fVxyXG5cdHJldHVybiBzZXJpYWw7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZXMgdGhlIHN0YXRlIG9mIHRoZSBtZXRlci4gTWF5IHRocm93LlxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXIgbW9kYnVzIGFuc3dlciBwYWNrZXQgKEZDMylcclxuICogQHBhcmFtIHtDb21tYW5kVHlwZX0gY3VycmVudE1vZGUgaWYgdGhlIHJlZ2lzdGVycyBjb250YWlucyBhbiBJR05PUkUgdmFsdWUsIHJldHVybnMgdGhlIGN1cnJlbnQgbW9kZVxyXG4gKiBAcmV0dXJucyB7Q29tbWFuZFR5cGV9IG1ldGVyIG1vZGVcclxuICovXHJcbmZ1bmN0aW9uIHBhcnNlQ3VycmVudE1vZGUoYnVmZmVyLCBjdXJyZW50TW9kZSkge1xyXG5cdGNvbnN0IHJlZ2lzdGVycyA9IG1vZGJ1cy5wYXJzZUZDMyhidWZmZXIpO1xyXG5cdGlmIChyZWdpc3RlcnMgPT0gbnVsbCB8fCByZWdpc3RlcnMuYnl0ZUxlbmd0aCA8IDIpIHtcclxuXHRcdHRocm93IG5ldyBFcnJvcihcIkludmFsaWQgbW9kZSByZXNwb25zZVwiKTtcclxuXHR9XHJcblx0Y29uc3QgdmFsMSA9IHJlZ2lzdGVycy5nZXRVaW50MTYoMCwgZmFsc2UpO1xyXG5cclxuXHRpZiAodmFsMSA9PT0gQ29tbWFuZFR5cGUuUkVTRVJWRUQgfHwgdmFsMSA9PT0gQ29tbWFuZFR5cGUuR0VOX1JFU0VSVkVEIHx8IHZhbDEgPT09IENvbW1hbmRUeXBlLlJFU0VSVkVEXzIpIHsgLy8gTXVzdCBiZSBpZ25vcmVkLCBpbnRlcm5hbCBzdGF0ZXMgb2YgdGhlIG1ldGVyXHJcblx0XHRyZXR1cm4gY3VycmVudE1vZGU7XHJcblx0fVxyXG5cdGNvbnN0IHZhbHVlID0gdXRpbHMuUGFyc2UoQ29tbWFuZFR5cGUsIHZhbDEpO1xyXG5cdGlmICh2YWx1ZSA9PSBudWxsKVxyXG5cdFx0dGhyb3cgbmV3IEVycm9yKFwiVW5rbm93biBtZXRlciBtb2RlIDogXCIgKyB2YWwxKTtcclxuXHJcblx0aWYgKHZhbDEgPT09IGNvbnN0YW50cy5Db250aW51aXR5SW1wbCAmJiBidFN0YXRlLmNvbnRpbnVpdHkpXHJcblx0e1xyXG5cdFx0cmV0dXJuIENvbW1hbmRUeXBlLkNvbnRpbnVpdHk7XHJcblx0fVxyXG5cdHJldHVybiB2YWwxO1xyXG59XHJcbi8qKlxyXG4gKiBTZXRzIHRoZSBjdXJyZW50IG1vZGUuXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBtb2RlXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcnxudWxsfVxyXG4gKi9cclxuZnVuY3Rpb24gbWFrZU1vZGVSZXF1ZXN0KG1vZGUpIHtcclxuXHRjb25zdCB2YWx1ZSA9IHV0aWxzLlBhcnNlKENvbW1hbmRUeXBlLCBtb2RlKTtcclxuXHRjb25zdCBDSEFOR0VfU1RBVFVTID0gMTtcclxuXHJcblx0Ly8gRmlsdGVyIGludmFsaWQgY29tbWFuZHNcclxuXHRpZiAodmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PT0gQ29tbWFuZFR5cGUuTk9ORV9VTktOT1dOKSB7XHJcblx0XHRyZXR1cm4gbnVsbDtcclxuXHR9XHJcblxyXG5cdGJ0U3RhdGUuY29udGludWl0eSA9IGZhbHNlO1xyXG5cclxuXHRpZiAobW9kZSA+IENvbW1hbmRUeXBlLk5PTkVfVU5LTk9XTiAmJiBtb2RlIDw9IENvbW1hbmRUeXBlLk9GRikgeyAvLyBNZWFzdXJlbWVudHNcclxuXHRcdGlmIChOdW1iZXIobW9kZSkgPT09IENvbW1hbmRUeXBlLkNvbnRpbnVpdHkpXHJcblx0XHR7XHJcblx0XHRcdG1vZGUgPSBjb25zdGFudHMuQ29udGludWl0eUltcGw7XHJcblx0XHRcdGJ0U3RhdGUuY29udGludWl0eSA9IHRydWU7XHJcblx0XHR9XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkNNRCwgW0NIQU5HRV9TVEFUVVMsIG1vZGVdKTtcclxuXHR9XHJcblx0ZWxzZSBpZiAobW9kZSA+IENvbW1hbmRUeXBlLk9GRiAmJiBtb2RlIDwgQ29tbWFuZFR5cGUuR0VOX1JFU0VSVkVEKSB7IC8vIEdlbmVyYXRpb25zXHJcblx0XHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19COlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0U6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSjpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19LOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX0w6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTjpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19SOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fVEhFUk1PX1M6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fVDpcclxuXHRcdFx0Ly8gQ29sZCBqdW5jdGlvbiBub3QgY29uZmlndXJlZFxyXG5cdFx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkdFTl9DTUQsIFtDSEFOR0VfU1RBVFVTLCBtb2RlXSk7XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTUwXzNXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1MTAwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fTmkxMDBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9OaTEyMF8yVzpcclxuXHRcdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwXzJXOlxyXG5cdFx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fUFQ1MDBfMlc6XHJcblx0XHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QVDEwMDBfMlc6XHJcblx0XHRkZWZhdWx0OlxyXG5cdFx0XHQvLyBBbGwgdGhlIHNpbXBsZSBjYXNlcyBcclxuXHRcdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5HRU5fQ01ELCBbQ0hBTkdFX1NUQVRVUywgbW9kZV0pO1xyXG5cdFx0fVxyXG5cclxuXHR9XHJcblx0cmV0dXJuIG51bGw7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBXaGVuIHRoZSBtZXRlciBpcyBtZWFzdXJpbmcsIG1ha2UgdGhlIG1vZGJ1cyByZXF1ZXN0IG9mIHRoZSB2YWx1ZVxyXG4gKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBtb2RlXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gbW9kYnVzIFJUVSBwYWNrZXRcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VNZWFzdXJlUmVxdWVzdChtb2RlKSB7XHJcblx0c3dpdGNoIChtb2RlKSB7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5PRkY6XHJcblx0XHRyZXR1cm4gbnVsbDtcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19COlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0U6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fSjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19LOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0w6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fTjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19SOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX1M6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fVDpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5UZW1wTWVhc3VyZSk7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5Db250aW51aXR5OlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3U1MF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1NTBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTUwXzRXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3UxMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTEwMF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1MTAwXzRXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEwMF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTAwXzRXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMjBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEyMF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTIwXzRXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQxMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwXzRXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQ1MDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDUwMF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUNTAwXzRXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQxMDAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQxMDAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQxMDAwXzRXOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgNCwgTVNDUmVnaXN0ZXJzLlJ0ZFRlbXBlcmF0dXJlTWVhc3VyZSk7IC8vIFRlbXAtT2htXHJcblx0Y2FzZSBDb21tYW5kVHlwZS5GcmVxdWVuY3k6XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAyLCBNU0NSZWdpc3RlcnMuRnJlcXVlbmN5TWVhc3VyZSk7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QdWxzZVRyYWluOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgNCwgTVNDUmVnaXN0ZXJzLlB1bHNlT0ZGTWVhc3VyZSk7IC8vIE9OLU9GRlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTG9hZENlbGw6XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCA0LCBNU0NSZWdpc3RlcnMuTG9hZENlbGxNZWFzdXJlKTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLm1BX3Bhc3NpdmU6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5tQV9hY3RpdmU6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5WOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUubVY6XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCA2LCBNU0NSZWdpc3RlcnMuTWluTWVhc3VyZSk7IC8vIE1pbi1NYXgtTWVhc1xyXG5cdGRlZmF1bHQ6XHJcblx0XHR0aHJvdyBuZXcgRXJyb3IoXCJNb2RlIG5vdCBtYW5hZ2VkIDpcIiArIGJ0U3RhdGUubWV0ZXIubW9kZSk7XHJcblx0fVxyXG59XHJcblxyXG4vKipcclxuICogUGFyc2UgdGhlIG1lYXN1cmUgcmVhZCBmcm9tIHRoZSBtZXRlclxyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXIgbW9kYnVzIHJ0dSBhbnN3ZXIgKEZDMylcclxuICogQHBhcmFtIHtDb21tYW5kVHlwZX0gbW9kZSBjdXJyZW50IG1vZGUgb2YgdGhlIG1ldGVyXHJcbiAqIEByZXR1cm5zIHthcnJheX0gYW4gYXJyYXkgd2l0aCBmaXJzdCBlbGVtZW50IFwiTWVhc3VyZSBuYW1lICh1bml0cylcIjpWYWx1ZSwgc2Vjb25kIFRpbWVzdGFtcDphY3F1aXNpdGlvblxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VNZWFzdXJlKGJ1ZmZlciwgbW9kZSkge1xyXG5cdGNvbnN0IHJlc3BvbnNlRkMzID0gbW9kYnVzLnBhcnNlRkMzKGJ1ZmZlcik7XHJcblx0bGV0IG1lYXMgPSAwLCBtZWFzMiwgbWluLCBtYXgsIHZhbHVlO1xyXG5cclxuXHQvLyBBbGwgbWVhc3VyZXMgYXJlIGZsb2F0XHJcblx0aWYgKHJlc3BvbnNlRkMzID09IG51bGwpXHJcblx0XHRyZXR1cm4ge307XHJcblxyXG5cdHN3aXRjaCAobW9kZSkge1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0I6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fRTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19KOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX0s6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fTDpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19OOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuVEhFUk1PX1I6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5USEVSTU9fUzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlRIRVJNT19UOlxyXG5cdFx0bWVhcyA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgMCk7XHJcblx0XHR2YWx1ZSA9IE1hdGgucm91bmQobWVhcyAqIDEwMCkgLyAxMDA7XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiVGVtcGVyYXR1cmVcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiB2YWx1ZSxcclxuXHRcdFx0XCJVbml0XCI6IFwiXHUwMEIwQ1wiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTUwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3U1MF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1NTBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5DdTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkN1MTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuQ3UxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OaTEyMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLk5pMTIwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTmkxMjBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUMTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQxMDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDUwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlBUNTAwXzNXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUFQ1MDBfNFc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfMlc6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfM1c6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5QVDEwMDBfNFc6XHJcblx0XHRtZWFzID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdG1lYXMyID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCA0KTtcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJUZW1wZXJhdHVyZVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IE1hdGgucm91bmQobWVhcyAqIDEwKSAvIDEwLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJcdTAwQjBDXCIsXHJcblx0XHRcdFwiU2Vjb25kYXJ5RGVzY3JpcHRpb25cIjogXCJSZXNpc3RhbmNlXCIsXHJcblx0XHRcdFwiU2Vjb25kYXJ5VmFsdWVcIjogTWF0aC5yb3VuZChtZWFzMiAqIDEwKSAvIDEwLFxyXG5cdFx0XHRcIlNlY29uZGFyeVVuaXRcIjogXCJPaG1zXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkNvbnRpbnVpdHk6XHJcblx0XHRtZWFzMiA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgNCk7XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiQ29udGludWl0eVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IChtZWFzMiA8IGJ0U3RhdGUuY29udGludWl0eVRocmVzaG9sZCkgPyAxIDogMCxcclxuXHRcdFx0XCJVbml0XCI6IFwiTm9uZVwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeURlc2NyaXB0aW9uXCI6IFwiUmVzaXN0YW5jZVwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeVZhbHVlXCI6IE1hdGgucm91bmQobWVhczIgKiAxMCkgLyAxMCxcclxuXHRcdFx0XCJTZWNvbmRhcnlVbml0XCI6IFwiT2htc1wiLFxyXG5cdFx0XHRcIlRpbWVzdGFtcFwiOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcclxuXHRcdH07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5GcmVxdWVuY3k6XHJcblx0XHRtZWFzID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdC8vIFNlbnNpYmlsaXRcdTAwRTAgbWFuY2FudGlcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJGcmVxdWVuY3lcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBNYXRoLnJvdW5kKG1lYXMgKiAxMCkgLyAxMCxcclxuXHRcdFx0XCJVbml0XCI6IFwiSHpcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUubUFfYWN0aXZlOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUubUFfcGFzc2l2ZTpcclxuXHRcdG1pbiA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgMCk7XHJcblx0XHRtYXggPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDQpO1xyXG5cdFx0bWVhcyA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgOCk7XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiQ3VycmVudFwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IE1hdGgucm91bmQobWVhcyAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiVW5pdFwiOiBcIm1BXCIsXHJcblx0XHRcdFwiTWluaW11bVwiOiBNYXRoLnJvdW5kKG1pbiAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiTWF4aW11bVwiOiBNYXRoLnJvdW5kKG1heCAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLlY6XHJcblx0XHRtaW4gPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDApO1xyXG5cdFx0bWF4ID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCA0KTtcclxuXHRcdG1lYXMgPSBtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDgpO1xyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlZvbHRhZ2VcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBNYXRoLnJvdW5kKG1lYXMgKiAxMDApIC8gMTAwLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJWXCIsXHJcblx0XHRcdFwiTWluaW11bVwiOiBNYXRoLnJvdW5kKG1pbiAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiTWF4aW11bVwiOiBNYXRoLnJvdW5kKG1heCAqIDEwMCkgLyAxMDAsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLm1WOlxyXG5cdFx0bWluID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCAwKTtcclxuXHRcdG1heCA9IG1vZGJ1cy5nZXRGbG9hdDMyTEVCUyhyZXNwb25zZUZDMywgNCk7XHJcblx0XHRtZWFzID0gbW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlc3BvbnNlRkMzLCA4KTtcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJWb2x0YWdlXCIsXHJcblx0XHRcdFwiVmFsdWVcIjogTWF0aC5yb3VuZChtZWFzICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJVbml0XCI6IFwibVZcIixcclxuXHRcdFx0XCJNaW5pbXVtXCI6IE1hdGgucm91bmQobWluICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJNYXhpbXVtXCI6IE1hdGgucm91bmQobWF4ICogMTAwKSAvIDEwMCxcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuUHVsc2VUcmFpbjpcclxuXHRcdC8vIFRoZSBtZXRlciBnaXZlcyB0aGUgY291bnQgb2YgZmFsbGluZyBlZGdlcyBmaXJzdCwgdGhlbiB0aGUgY291bnQgb2YgcmlzaW5nIGVkZ2VzXHJcblx0XHRtZWFzID0gbW9kYnVzLmdldFVpbnQzMkxFQlMocmVzcG9uc2VGQzMsIDQpO1xyXG5cdFx0bWVhczIgPSBtb2RidXMuZ2V0VWludDMyTEVCUyhyZXNwb25zZUZDMywgMCk7XHJcblx0XHQvLyBTb2dsaWEgZSBzZW5zaWJpbGl0XHUwMEUwIG1hbmNhbnRpXHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiUHVsc2UgT05cIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBtZWFzLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJcIixcclxuXHRcdFx0XCJTZWNvbmRhcnlEZXNjcmlwdGlvblwiOiBcIlB1bHNlIE9GRlwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeVZhbHVlXCI6IG1lYXMyLFxyXG5cdFx0XHRcIlNlY29uZGFyeVVuaXRcIjogXCJcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuTG9hZENlbGw6XHJcblx0XHRtZWFzID0gTWF0aC5yb3VuZChtb2RidXMuZ2V0RmxvYXQzMkxFQlMocmVzcG9uc2VGQzMsIDApICogMTAwMCkgLyAxMDAwO1xyXG5cdFx0Ly8gS2cgbWFuY2FudGlcclxuXHRcdC8vIFNlbnNpYmlsaXRcdTAwRTAsIHRhcmEsIHBvcnRhdGEgbWFuY2FudGlcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJJbWJhbGFuY2VcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBtZWFzLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJtVi9WXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRkZWZhdWx0OlxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlVua25vd25cIixcclxuXHRcdFx0XCJWYWx1ZVwiOiBNYXRoLnJvdW5kKG1lYXMgKiAxMDAwKSAvIDEwMDAsXHJcblx0XHRcdFwiVW5pdFwiOiBcIj9cIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFJlYWRzIHRoZSBzdGF0dXMgZmxhZ3MgZnJvbSBtZWFzdXJlbWVudCBtb2RlXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gbW9kYnVzIFJUVSByZXF1ZXN0IHRvIHNlbmRcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VRdWFsaXR5Qml0UmVxdWVzdCgpIHtcclxuXHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCAxLCBNU0NSZWdpc3RlcnMuTWVhc3VyZUZsYWdzKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIENoZWNrcyBpZiB0aGUgZXJyb3IgYml0IHN0YXR1c1xyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSBidWZmZXJcclxuICogQHJldHVybnMge2Jvb2xlYW59IHRydWUgaWYgdGhlcmUgaXMgbm8gZXJyb3JcclxuICovXHJcbmZ1bmN0aW9uIGlzUXVhbGl0eVZhbGlkKGJ1ZmZlcikge1xyXG5cdGNvbnN0IHJlc3BvbnNlRkMzID0gbW9kYnVzLnBhcnNlRkMzKGJ1ZmZlcik7XHJcblx0cmV0dXJuICgocmVzcG9uc2VGQzMuZ2V0VWludDE2KDAsIGZhbHNlKSAmICgxIDw8IDEzKSkgPT09IDApO1xyXG59XHJcblxyXG4vKipcclxuICogUmVhZHMgdGhlIGdlbmVyYXRpb24gZmxhZ3Mgc3RhdHVzIGZyb20gdGhlIG1ldGVyXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gbW9kYnVzIFJUVSByZXF1ZXN0IHRvIHNlbmRcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VHZW5TdGF0dXNSZWFkKCkge1xyXG5cdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDEsIE1TQ1JlZ2lzdGVycy5HZW5lcmF0aW9uRmxhZ3MpO1xyXG59XHJcblxyXG4vKipcclxuICogQ2hlY2tzIGlmIHRoZSBlcnJvciBiaXQgaXMgTk9UIHNldCBpbiB0aGUgZ2VuZXJhdGlvbiBmbGFnc1xyXG4gKiBAcGFyYW0ge0FycmF5QnVmZmVyfSByZXNwb25zZUZDM1xyXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gdHJ1ZSBpZiB0aGVyZSBpcyBubyBlcnJvclxyXG4gKi9cclxuZnVuY3Rpb24gcGFyc2VHZW5TdGF0dXMoYnVmZmVyLCBtb2RlKSB7XHJcblx0Y29uc3QgcmVzcG9uc2VGQzMgPSBtb2RidXMucGFyc2VGQzMoYnVmZmVyKTtcclxuXHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9hY3RpdmU6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfcGFzc2l2ZTpcclxuXHRcdHJldHVybiAoKHJlc3BvbnNlRkMzLmdldFVpbnQxNigwLCBmYWxzZSkgJiAoMSA8PCAxNSkpID09PSAwKSAmJiAvLyBHZW4gZXJyb3JcclxuICAgICAgICAgICAgICAgICgocmVzcG9uc2VGQzMuZ2V0VWludDE2KDAsIGZhbHNlKSAmICgxIDw8IDE0KSkgPT09IDApOyAvLyBTZWxmIGdlbmVyYXRpb24gSSBjaGVja1xyXG5cdGRlZmF1bHQ6XHJcblx0XHRyZXR1cm4gKHJlc3BvbnNlRkMzLmdldFVpbnQxNigwLCBmYWxzZSkgJiAoMSA8PCAxNSkpID09PSAwOyAvLyBHZW4gZXJyb3JcclxuXHR9XHJcbn1cclxuXHJcblxyXG4vKipcclxuICogQ2hlY2tzIHRoYXQgdGhlIHNldHBvaW50cyBvZiBhIGNvbW1hbmQgbWFrZSBzZW5zZSBmb3IgdGhlIG1ldGVyLlxyXG4gKiBUaGUgcmVzdWx0IGlzIGFkdmlzb3J5IDogdGhlIGNvbW1hbmQgaXMgc3RpbGwgZXhlY3V0ZWQsIGFzIGl0IGFsd2F5cyB3YXMuXHJcbiAqIEBwYXJhbSB7Q29tbWFuZFR5cGV9IG1vZGUgZ2VuZXJhdGlvbiBvciBzZXR0aW5nIGNvbW1hbmRcclxuICogQHBhcmFtIHtudW1iZXJ9IHNldHBvaW50IGZpcnN0IHNldHBvaW50XHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBzZXRwb2ludDIgc2Vjb25kIHNldHBvaW50IChmcmVxdWVuY3kgaW4gSHogZm9yIHB1bHNlcylcclxuICogQHJldHVybnMge3N0cmluZ3xudWxsfSBkZXNjcmlwdGlvbiBvZiB0aGUgcHJvYmxlbSwgb3IgbnVsbCBpZiB0aGUgc2V0cG9pbnRzIGFyZSB2YWxpZFxyXG4gKi9cclxuZnVuY3Rpb24gdmFsaWRhdGVTZXRwb2ludHMobW9kZSwgc2V0cG9pbnQsIHNldHBvaW50Mikge1xyXG5cdGNvbnN0IGlzUG9zaXRpdmUgPSAodikgPT4gdHlwZW9mIHYgPT09IFwibnVtYmVyXCIgJiYgTnVtYmVyLmlzRmluaXRlKHYpICYmIHYgPiAwO1xyXG5cdGNvbnN0IGlzSW5SYW5nZSA9ICh2LCBtaW4sIG1heCkgPT4gdHlwZW9mIHYgPT09IFwibnVtYmVyXCIgJiYgTnVtYmVyLmlzRmluaXRlKHYpICYmIHYgPj0gbWluICYmIHYgPD0gbWF4O1xyXG5cclxuXHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9GcmVxdWVuY3k6XHJcblx0XHRpZiAoIWlzUG9zaXRpdmUoc2V0cG9pbnQpIHx8IHNldHBvaW50ID4gTUFYX0dFTl9GUkVRVUVOQ1lfSFopXHJcblx0XHRcdHJldHVybiBcIkZyZXF1ZW5jeSBtdXN0IGJlIGFib3ZlIDAgYW5kIGF0IG1vc3QgXCIgKyBNQVhfR0VOX0ZSRVFVRU5DWV9IWiArIFwiIEh6XCI7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QdWxzZVRyYWluOlxyXG5cdFx0aWYgKCFpc0luUmFuZ2Uoc2V0cG9pbnQsIDAsIDB4N0ZGRkZGRkYpKVxyXG5cdFx0XHRyZXR1cm4gXCJQdWxzZXMgY291bnQgbXVzdCBiZSBhIHBvc2l0aXZlIG51bWJlclwiO1xyXG5cdFx0aWYgKCFpc1Bvc2l0aXZlKHNldHBvaW50MikgfHwgc2V0cG9pbnQyID4gTUFYX0dFTl9GUkVRVUVOQ1lfSFopXHJcblx0XHRcdHJldHVybiBcIlB1bHNlcyBmcmVxdWVuY3kgbXVzdCBiZSBhYm92ZSAwIGFuZCBhdCBtb3N0IFwiICsgTUFYX0dFTl9GUkVRVUVOQ1lfSFogKyBcIiBIelwiO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVWxvdzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9VaGlnaDpcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9VVGhyZXNob2xkX0Y6XHJcblx0XHRpZiAoIWlzSW5SYW5nZShzZXRwb2ludCwgMCwgY29uc3RhbnRzLk1BWF9VX0dFTikpXHJcblx0XHRcdHJldHVybiBcIlZvbHRhZ2UgbXVzdCBiZSBiZXR3ZWVuIDAgYW5kIFwiICsgY29uc3RhbnRzLk1BWF9VX0dFTiArIFwiIFZcIjtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX1NodXRkb3duRGVsYXk6XHJcblx0XHRpZiAoc2V0cG9pbnQgIT09IDAgJiYgIWlzSW5SYW5nZShzZXRwb2ludCwgTUlOX1BPV0VSX09GRl9ERUxBWV9TLCBNQVhfUE9XRVJfT0ZGX0RFTEFZX1MpKVxyXG5cdFx0XHRyZXR1cm4gXCJEZWxheSBtdXN0IGJlIDAgKG5vIGF1dG8gcG93ZXIgb2ZmKSBvciBiZXR3ZWVuIFwiICsgTUlOX1BPV0VSX09GRl9ERUxBWV9TICsgXCIgYW5kIFwiICsgTUFYX1BPV0VSX09GRl9ERUxBWV9TICsgXCIgc1wiO1xyXG5cdFx0YnJlYWs7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfQ29udGludWl0eVRocmVzaG9sZDpcclxuXHRcdGlmICghaXNQb3NpdGl2ZShzZXRwb2ludCkpXHJcblx0XHRcdHJldHVybiBcIkNvbnRpbnVpdHkgdGhyZXNob2xkIG11c3QgYmUgYWJvdmUgMCBPaG1cIjtcclxuXHRcdGJyZWFrO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX0VSUk9SX0JFRVA6XHJcblx0XHRpZiAoc2V0cG9pbnQgIT09IDAgJiYgc2V0cG9pbnQgIT09IDEpXHJcblx0XHRcdHJldHVybiBcIkVycm9yIGJlZXAgbXVzdCBiZSAwIChtdXRlZCkgb3IgMSAoYWN0aXZlKVwiO1xyXG5cdFx0YnJlYWs7XHJcblx0ZGVmYXVsdDpcclxuXHRcdGJyZWFrO1xyXG5cdH1cclxuXHRyZXR1cm4gbnVsbDtcclxufVxyXG5cclxuLyoqXHJcbiAqIFNwbGl0cyB0aGUgcGVyaW9kIG9mIGEgZnJlcXVlbmN5IGludG8gdGhlIGR1cmF0aW9ucyBvZiB0aGUgdHdvIGxldmVscy5cclxuICogVGhlIG1ldGVyIGNvdW50cyA1MCBcdTAwQjVzIHRpY2tzIGFuZCBhIGR1cmF0aW9uIG9mIDAgdGljayBmcmVlemVzIGl0cyBvdXRwdXQgZm9yIGhvdXJzLFxyXG4gKiBzbyBlYWNoIGxldmVsIGxhc3RzIG9uZSB0aWNrIGF0IGxlYXN0IHdoZW4gdGhlIGZyZXF1ZW5jeSBpcyBhIHVzYWJsZSBudW1iZXIuXHJcbiAqIEBwYXJhbSB7bnVtYmVyfSBmcmVxdWVuY3kgaW4gSHpcclxuICogQHJldHVybnMge251bWJlcltdfSBUSUNLMSBhbmQgVElDSzJcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VHZW5UaWNrcyhmcmVxdWVuY3kpIHtcclxuXHRsZXQgdG90YWwgPSBNYXRoLnJvdW5kKEdFTl9USUNLU19QRVJfU0VDT05EIC8gZnJlcXVlbmN5KTtcclxuXHRpZiAodHlwZW9mIGZyZXF1ZW5jeSA9PT0gXCJudW1iZXJcIiAmJiBOdW1iZXIuaXNGaW5pdGUoZnJlcXVlbmN5KSAmJiBmcmVxdWVuY3kgPiAwKSB7XHJcblx0XHR0b3RhbCA9IE1hdGgubWF4KHRvdGFsLCAyKTtcclxuXHR9XHJcblx0Y29uc3QgdGljazEgPSBNYXRoLmZsb29yKHRvdGFsIC8gMik7XHJcblx0cmV0dXJuIFt0aWNrMSwgdG90YWwgLSB0aWNrMV07XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBSZXR1cm5zIGEgYnVmZmVyIHdpdGggdGhlIG1vZGJ1cy1ydHUgcmVxdWVzdCB0byBiZSBzZW50IHRvIFNlbmVjYVxyXG4gKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBtb2RlIGdlbmVyYXRpb24gbW9kZVxyXG4gKiBAcGFyYW0ge251bWJlcn0gc2V0cG9pbnQgdGhlIHZhbHVlIHRvIHNldCAobVYvVi9BL0h6L1x1MDBCMEMpIGV4Y2VwdCBmb3IgcHVsc2VzIG51bV9wdWxzZXNcclxuICogQHBhcmFtIHtudW1iZXJ9IHNldHBvaW50MiBmcmVxdWVuY3kgaW4gSHpcclxuICovXHJcbmZ1bmN0aW9uIG1ha2VTZXRwb2ludFJlcXVlc3QobW9kZSwgc2V0cG9pbnQsIHNldHBvaW50Mikge1xyXG5cdGxldCB0aWNrcywgcmVnaXN0ZXJzLCBwMSwgcDIsIHNwMiwgc3AzO1xyXG5cdGxldCBkdCA9IG5ldyBBcnJheUJ1ZmZlcig0KTtcclxuXHRsZXQgZHYgPSBuZXcgRGF0YVZpZXcoZHQpO1xyXG5cclxuXHRtb2RidXMuc2V0RmxvYXQzMkxFQlMoZHYsIDAsIHNldHBvaW50KTtcclxuXHRjb25zdCBzcCA9IFtkdi5nZXRVaW50MTYoMCwgZmFsc2UpLCBkdi5nZXRVaW50MTYoMiwgZmFsc2UpXTtcclxuXHJcblx0Y29uc3QgZHRJbnQgPSBuZXcgQXJyYXlCdWZmZXIoNCk7XHJcblx0Y29uc3QgZHZJbnQgPSBuZXcgRGF0YVZpZXcoZHRJbnQpO1xyXG5cdG1vZGJ1cy5zZXRVaW50MzJMRUJTKGR2SW50LCAwLCBzZXRwb2ludCk7XHJcblx0Y29uc3Qgc3BJbnQgPSBbZHZJbnQuZ2V0VWludDE2KDAsIGZhbHNlKSwgZHZJbnQuZ2V0VWludDE2KDIsIGZhbHNlKV07XHJcblxyXG5cdHN3aXRjaCAobW9kZSkge1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1Y6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbVY6XHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5Wb2x0YWdlU2V0cG9pbnQsIHNwKV07IC8vIFYgLyBtViBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21BX2FjdGl2ZTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9wYXNzaXZlOlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuQ3VycmVudFNldHBvaW50LCBzcCldOyAvLyBJIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTUwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1MTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTIwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUNTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwMF8yVzpcclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLlJURFRlbXBlcmF0dXJlU2V0cG9pbnQsIHNwKV07IC8vIFx1MDBCMEMgc2V0cG9pbnRcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fQjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fRTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTDpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fVDpcclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLlRoZXJtb1RlbXBlcmF0dXJlU2V0cG9pbnQsIHNwKV07IC8vIFx1MDBCMEMgc2V0cG9pbnRcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9Mb2FkQ2VsbDpcclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkxvYWRDZWxsU2V0cG9pbnQsIHNwKV07IC8vIG1WL1Ygc2V0cG9pbnRcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9GcmVxdWVuY3k6XHJcblx0XHRkdCA9IG5ldyBBcnJheUJ1ZmZlcig4KTsgLy8gMiBVaW50MzJcclxuXHRcdGR2ID0gbmV3IERhdGFWaWV3KGR0KTtcclxuXHJcblx0XHR0aWNrcyA9IG1ha2VHZW5UaWNrcyhzZXRwb2ludCk7XHJcblx0XHRkdi5zZXRVaW50MzIoMCwgdGlja3NbMF0sIGZhbHNlKTsgLy8gVElDSzFcclxuXHRcdGR2LnNldFVpbnQzMig0LCB0aWNrc1sxXSwgZmFsc2UpOyAvLyBUSUNLMlxyXG5cclxuXHRcdC8vIEJ5dGUtc3dhcHBlZCBsaXR0bGUgZW5kaWFuXHJcblx0XHRyZWdpc3RlcnMgPSBbZHYuZ2V0VWludDE2KDIsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDAsIGZhbHNlKSxcclxuXHRcdFx0ZHYuZ2V0VWludDE2KDYsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDQsIGZhbHNlKV07XHJcblxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuRnJlcXVlbmN5VElDSzEsIHJlZ2lzdGVycyldO1xyXG5cclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QdWxzZVRyYWluOlxyXG5cdFx0ZHQgPSBuZXcgQXJyYXlCdWZmZXIoMTIpOyAvLyAzIFVpbnQzMiBcclxuXHRcdGR2ID0gbmV3IERhdGFWaWV3KGR0KTtcclxuXHJcblx0XHR0aWNrcyA9IG1ha2VHZW5UaWNrcyhzZXRwb2ludDIpO1xyXG5cclxuXHRcdC8vIFRoZSBtZXRlciBjb3VudHMgdGhlIGxldmVsIGNoYW5nZXMgOiB0d28gZm9yIGVhY2ggcHVsc2VcclxuXHRcdGR2LnNldFVpbnQzMigwLCAyICogc2V0cG9pbnQsIGZhbHNlKTsgLy8gTlVNX1BVTFNFU1xyXG5cdFx0ZHYuc2V0VWludDMyKDQsIHRpY2tzWzBdLCBmYWxzZSk7IC8vIFRJQ0sxXHJcblx0XHRkdi5zZXRVaW50MzIoOCwgdGlja3NbMV0sIGZhbHNlKTsgLy8gVElDSzJcclxuXHJcblx0XHRyZWdpc3RlcnMgPSBbZHYuZ2V0VWludDE2KDIsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDAsIGZhbHNlKV07XHJcblx0XHRwMSA9IG1vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5QdWxzZXNDb3VudCwgcmVnaXN0ZXJzKTsgLy8gbXVzdCBzcGxpdCBpbiB0d28gdG8gc3RheSA8PSAyMCBieXRlcyBmb3IgdGhlIGZ1bGwgcnR1IHBhY2tldFxyXG4gICAgICAgICAgICBcclxuXHRcdHJlZ2lzdGVycyA9IFsgZHYuZ2V0VWludDE2KDYsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDQsIGZhbHNlKSxcclxuXHRcdFx0ZHYuZ2V0VWludDE2KDEwLCBmYWxzZSksIGR2LmdldFVpbnQxNig4LCBmYWxzZSldO1xyXG5cdFx0cDIgPSBtb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuRnJlcXVlbmN5VElDSzEsIHJlZ2lzdGVycyk7XHJcblx0XHRyZXR1cm4gW3AxLCBwMl07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVVRocmVzaG9sZF9GOlxyXG5cdFx0Ly8gVSBtaW4gZm9yIGZyZXEgbWVhc3VyZW1lbnQuIFRoZSBjb21tYW5kIG1ha2VzIHRoZSBtZXRlciBsb2FkIHRoZSBsZXZlbCwgYSB3cml0ZSB0byBUaHJlc2hvbGRVX0ZyZXEgZG9lcyBub3QuXHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5BVVgzLCBzcCksXHJcblx0XHRcdG1vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5DTUQsIFtDTURfU0VUX1RSSUdHRVJfTEVWRUxdKV07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfU2Vuc2l0aXZpdHlfdVM6XHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5TZW5zaWJpbGl0eV91U19PRkYsXHJcblx0XHRcdFtzcEludFswXSwgc3BJbnRbMV0sIHNwSW50WzBdLCBzcEludFsxXV0pXTsgLy8gdVYgZm9yIHB1bHNlIHRyYWluIG1lYXN1cmVtZW50IHRvIE9OIC8gT0ZGXHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfQ29sZEp1bmN0aW9uOlxyXG5cdFx0Ly8gVm9sdGFnZSBvZiB0aGUgdGhlcm1vY291cGxlIGF0IHRoZSBjb2xkIGp1bmN0aW9uIHRlbXBlcmF0dXJlLCBpbiBtVi5cclxuXHRcdC8vIFRoZSBtZXRlciBvbmx5IHVzZXMgaXQgd2hlbiB0aGUgbWFudWFsIGNvbGQganVuY3Rpb24gZmxhZ3MgYXJlIHNldC5cclxuXHRcdHJldHVybiBbbW9kYnVzLm1ha2VGQzE2KFNFTkVDQV9NQl9TTEFWRV9JRCwgTVNDUmVnaXN0ZXJzLkNvbGRKdW5jdGlvbiwgc3ApLFxyXG5cdFx0XHRtb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuR2VuQ29sZEp1bmN0aW9uLCBzcCksXHJcblx0XHRcdG1vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5DTUQsXHJcblx0XHRcdFx0W0NNRF9TRVRfRkxBR1MsIEZMQUdTX1NFVCwgRkxBR19NQU5VQUxfQ09MRF9KVU5DVElPTl9NRUFTIHwgRkxBR19NQU5VQUxfQ09MRF9KVU5DVElPTl9HRU5dKV07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVWxvdzpcclxuXHRcdG1vZGJ1cy5zZXRGbG9hdDMyTEVCUyhkdiwgMCwgc2V0cG9pbnQgLyBjb25zdGFudHMuTUFYX1VfR0VOKTsgLy8gTXVzdCBjb252ZXJ0IFYgaW50byBhICUgMC4uTUFYX1VfR0VOXHJcblx0XHRzcDIgPSBbZHYuZ2V0VWludDE2KDAsIGZhbHNlKSwgZHYuZ2V0VWludDE2KDIsIGZhbHNlKV07XHJcblx0XHRyZXR1cm4gW21vZGJ1cy5tYWtlRkMxNihTRU5FQ0FfTUJfU0xBVkVfSUQsIE1TQ1JlZ2lzdGVycy5HZW5VbG93UGVyYywgc3AyKV07IC8vIFUgbG93IGZvciBmcmVxIC8gcHVsc2UgZ2VuXHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfVWhpZ2g6XHJcblx0XHRtb2RidXMuc2V0RmxvYXQzMkxFQlMoZHYsIDAsIHNldHBvaW50IC8gY29uc3RhbnRzLk1BWF9VX0dFTik7IC8vIE11c3QgY29udmVydCBWIGludG8gYSAlIDAuLk1BWF9VX0dFTlxyXG5cdFx0c3AzID0gW2R2LmdldFVpbnQxNigwLCBmYWxzZSksIGR2LmdldFVpbnQxNigyLCBmYWxzZSldO1xyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuR2VuVWhpZ2hQZXJjLCBzcDMpXTsgLy8gVSBoaWdoIGZvciBmcmVxIC8gcHVsc2UgZ2VuICAgICAgICAgICAgXHJcblx0Y2FzZSBDb21tYW5kVHlwZS5TRVRfU2h1dGRvd25EZWxheTpcclxuXHRcdC8vIERlbGF5IGluIHNlYy4gVGhlIGNvbW1hbmQgYWxzbyByZXN0YXJ0cyB0aGUgY291bnRkb3duIDogd3JpdGluZyBQb3dlck9mZkRlbGF5IGFsb25lXHJcblx0XHQvLyBjYW4gc3dpdGNoIHRoZSBtZXRlciBvZmYsIHdoZW4gdGhlIHByZXZpb3VzIGNvdW50ZG93biBoYXMgYWxyZWFkeSBleHBpcmVkLlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuQ01ELCBbQ01EX1NFVF9QT1dFUl9PRkZfREVMQVksIE1hdGgucm91bmQoc2V0cG9pbnQpXSldO1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuU0VUX0NvbnRpbnVpdHlUaHJlc2hvbGQ6XHJcblx0XHRyZXR1cm4gW107IC8vIEtlcHQgYnkgdGhlIGxpYnJhcnksIHNlZSBTZW5lY2FNU0Mud3JpdGVTZXRwb2ludHNcclxuXHRjYXNlIENvbW1hbmRUeXBlLlNFVF9FUlJPUl9CRUVQOlxyXG5cdFx0Ly8gVGhlIGZsYWcgb2YgdGhlIG1ldGVyIGlzIGEgbXV0ZSA6IG9ubHkgMCBzZXRzIGl0LCBhbnkgb3RoZXIgdmFsdWUgZ2l2ZXMgdGhlIGJlZXAgYmFjay5cclxuXHRcdC8vIFRoZSBtZXRlciBrZWVwcyB0aGUgZmxhZyBpbiBpdHMgZmxhc2ggbWVtb3J5LCBhbmQgb25seSB3cml0ZXMgaXQgd2hlbiBpdCBjaGFuZ2VzLlxyXG5cdFx0cmV0dXJuIFttb2RidXMubWFrZUZDMTYoU0VORUNBX01CX1NMQVZFX0lELCBNU0NSZWdpc3RlcnMuQ01ELFxyXG5cdFx0XHRbQ01EX1NFVF9GTEFHUywgc2V0cG9pbnQgPT09IDAgPyBGTEFHU19TRVQgOiBGTEFHU19DTEVBUiwgRkxBR19FUlJPUl9CRUVQX01VVEVdKV07XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5PRkY6XHJcblx0XHRyZXR1cm4gW107IC8vIE5vIHNldHBvaW50XHJcblx0ZGVmYXVsdDpcclxuXHRcdHRocm93IG5ldyBFcnJvcihcIk5vdCBoYW5kbGVkXCIpO1xyXG5cdH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFJlYWRzIHRoZSBzZXRwb2ludFxyXG4gKiBAcGFyYW0ge0NvbW1hbmRUeXBlfSBtb2RlXHJcbiAqIEByZXR1cm5zIHtBcnJheUJ1ZmZlcn0gbW9kYnVzIFJUVSByZXF1ZXN0XHJcbiAqL1xyXG5mdW5jdGlvbiBtYWtlU2V0cG9pbnRSZWFkKG1vZGUpIHtcclxuXHRzd2l0Y2ggKG1vZGUpIHtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9WOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21WOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMiwgTVNDUmVnaXN0ZXJzLlZvbHRhZ2VTZXRwb2ludCk7IC8vIG1WIG9yIFYgc2V0cG9pbnRcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tQV9hY3RpdmU6XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfcGFzc2l2ZTpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5DdXJyZW50U2V0cG9pbnQpOyAvLyBBIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fQ3U1MF8zVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTUwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1MTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTIwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUNTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwMF8yVzpcclxuXHRcdHJldHVybiBtb2RidXMubWFrZUZDMyhTRU5FQ0FfTUJfU0xBVkVfSUQsIDIsIE1TQ1JlZ2lzdGVycy5SVERUZW1wZXJhdHVyZVNldHBvaW50KTsgLy8gXHUwMEIwQyBzZXRwb2ludFxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19COlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19FOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19KOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19LOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19MOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19OOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19SOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19TOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1RIRVJNT19UOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMiwgTVNDUmVnaXN0ZXJzLlRoZXJtb1RlbXBlcmF0dXJlU2V0cG9pbnQpOyAvLyBcdTAwQjBDIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fRnJlcXVlbmN5OlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1B1bHNlVHJhaW46XHJcblx0XHRyZXR1cm4gbW9kYnVzLm1ha2VGQzMoU0VORUNBX01CX1NMQVZFX0lELCA0LCBNU0NSZWdpc3RlcnMuRnJlcXVlbmN5VElDSzEpOyAvLyBGcmVxdWVuY3kgc2V0cG9pbnQgKFRJQ0tTKVxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0xvYWRDZWxsOlxyXG5cdFx0cmV0dXJuIG1vZGJ1cy5tYWtlRkMzKFNFTkVDQV9NQl9TTEFWRV9JRCwgMiwgTVNDUmVnaXN0ZXJzLkxvYWRDZWxsU2V0cG9pbnQpOyAvLyBtVi9WIHNldHBvaW50XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5OT05FX1VOS05PV046XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5PRkY6XHJcblx0XHRyZXR1cm4gbnVsbDtcclxuXHR9XHJcblx0dGhyb3cgbmV3IEVycm9yKFwiTm90IGhhbmRsZWRcIik7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBQYXJzZXMgdGhlIGFuc3dlciBhYm91dCBTZXRwb2ludFJlYWRcclxuICogQHBhcmFtIHtBcnJheUJ1ZmZlcn0gcmVnaXN0ZXJzIEZDMyBwYXJzZWQgYW5zd2VyXHJcbiAqIEByZXR1cm5zIHtudW1iZXJ9IHRoZSBsYXN0IHNldHBvaW50XHJcbiAqL1xyXG5mdW5jdGlvbiBwYXJzZVNldHBvaW50UmVhZChidWZmZXIsIG1vZGUpIHtcclxuXHQvLyBSb3VuZCB0byB0d28gZGlnaXRzXHJcblx0Y29uc3QgcmVnaXN0ZXJzID0gbW9kYnVzLnBhcnNlRkMzKGJ1ZmZlcik7XHJcblx0Y29uc3Qgcm91bmRlZCA9IE1hdGgucm91bmQobW9kYnVzLmdldEZsb2F0MzJMRUJTKHJlZ2lzdGVycywgMCkgKiAxMDApIC8gMTAwO1xyXG5cdGxldCB0aWNrMSwgdGljazIsIGZPTiwgZk9GRjtcclxuXHJcblx0c3dpdGNoIChtb2RlKSB7XHJcblx0Y2FzZSBDb21tYW5kVHlwZS5HRU5fbUFfYWN0aXZlOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX21BX3Bhc3NpdmU6XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiQ3VycmVudFwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IHJvdW5kZWQsXHJcblx0XHRcdFwiVW5pdFwiOiBcIm1BXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9WOlxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIlZvbHRhZ2VcIixcclxuXHRcdFx0XCJWYWx1ZVwiOiByb3VuZGVkLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJWXCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9tVjpcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJWb2x0YWdlXCIsXHJcblx0XHRcdFwiVmFsdWVcIjogcm91bmRlZCxcclxuXHRcdFx0XCJVbml0XCI6IFwibVZcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0xvYWRDZWxsOlxyXG5cdFx0cmV0dXJuIHtcclxuXHRcdFx0XCJEZXNjcmlwdGlvblwiOiBcIkltYmFsYW5jZVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IHJvdW5kZWQsXHJcblx0XHRcdFwiVW5pdFwiOiBcIm1WL1ZcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0ZyZXF1ZW5jeTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9QdWxzZVRyYWluOlxyXG5cdFx0dGljazEgPSBtb2RidXMuZ2V0VWludDMyTEVCUyhyZWdpc3RlcnMsIDApO1xyXG5cdFx0dGljazIgPSBtb2RidXMuZ2V0VWludDMyTEVCUyhyZWdpc3RlcnMsIDQpO1xyXG5cdFx0Zk9OID0gMC4wO1xyXG5cdFx0Zk9GRiA9IDAuMDtcclxuXHRcdGlmICh0aWNrMSAhPT0gMClcclxuXHRcdFx0Zk9OID0gTWF0aC5yb3VuZCgxIC8gKHRpY2sxICogMiAvIDIwMDAwLjApICogMTAuMCkgLyAxMDsgLy8gTmVlZCBvbmUgZGVjaW1hbCBwbGFjZSBmb3IgSFpcclxuXHRcdGlmICh0aWNrMiAhPT0gMClcclxuXHRcdFx0Zk9GRiA9IE1hdGgucm91bmQoMSAvICh0aWNrMiAqIDIgLyAyMDAwMC4wKSAqIDEwLjApIC8gMTA7IC8vIE5lZWQgb25lIGRlY2ltYWwgcGxhY2UgZm9yIEhaXHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiRnJlcXVlbmN5IE9OXCIsXHJcblx0XHRcdFwiVmFsdWVcIjogZk9OLFxyXG5cdFx0XHRcIlVuaXRcIjogXCJIelwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeURlc2NyaXB0aW9uXCI6IFwiRnJlcXVlbmN5IE9GRlwiLFxyXG5cdFx0XHRcIlNlY29uZGFyeVZhbHVlXCI6IGZPRkYsXHJcblx0XHRcdFwiU2Vjb25kYXJ5VW5pdFwiOiBcIkh6XCIsXHJcblx0XHRcdFwiVGltZXN0YW1wXCI6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxyXG5cdFx0fTtcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9DdTUwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX0N1MTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX05pMTIwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUNTAwXzJXOlxyXG5cdGNhc2UgQ29tbWFuZFR5cGUuR0VOX1BUMTAwMF8yVzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fQjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fRTpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fSzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTDpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fTjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUjpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fUzpcclxuXHRjYXNlIENvbW1hbmRUeXBlLkdFTl9USEVSTU9fVDpcclxuXHRcdHJldHVybiB7XHJcblx0XHRcdFwiRGVzY3JpcHRpb25cIjogXCJUZW1wZXJhdHVyZVwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IHJvdW5kZWQsXHJcblx0XHRcdFwiVW5pdFwiOiBcIlx1MDBCMENcIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdGRlZmF1bHQ6XHJcblx0XHRyZXR1cm4ge1xyXG5cdFx0XHRcIkRlc2NyaXB0aW9uXCI6IFwiVW5rbm93blwiLFxyXG5cdFx0XHRcIlZhbHVlXCI6IHJvdW5kZWQsXHJcblx0XHRcdFwiVW5pdFwiOiBcIj9cIixcclxuXHRcdFx0XCJUaW1lc3RhbXBcIjogbmV3IERhdGUoKS50b0lTT1N0cmluZygpXHJcblx0XHR9O1xyXG5cdH1cclxuXHJcbn1cclxuXHJcbmV4cG9ydCB7XHJcblx0TVNDUmVnaXN0ZXJzLCBtYWtlU2VyaWFsTnVtYmVyLCBtYWtlQ3VycmVudE1vZGUsIG1ha2VCYXR0ZXJ5TGV2ZWwsIHBhcnNlQmF0dGVyeSwgcGFyc2VTZXJpYWxOdW1iZXIsXHJcblx0bWFrZU1haW5GbGFnc1JlcXVlc3QsIHBhcnNlRXJyb3JCZWVwLCBtYWtlRmlybXdhcmVWZXJzaW9uLCBwYXJzZUZpcm13YXJlVmVyc2lvbixcclxuXHRwYXJzZUN1cnJlbnRNb2RlLCBtYWtlTW9kZVJlcXVlc3QsIG1ha2VNZWFzdXJlUmVxdWVzdCwgcGFyc2VNZWFzdXJlLCBtYWtlUXVhbGl0eUJpdFJlcXVlc3QsIGlzUXVhbGl0eVZhbGlkLFxyXG5cdG1ha2VHZW5TdGF0dXNSZWFkLCBwYXJzZUdlblN0YXR1cywgdmFsaWRhdGVTZXRwb2ludHMsIG1ha2VTZXRwb2ludFJlcXVlc3QsIG1ha2VTZXRwb2ludFJlYWQsIHBhcnNlU2V0cG9pbnRSZWFkLFxyXG5cdE1BWF9HRU5fRlJFUVVFTkNZX0haLCBNSU5fUE9XRVJfT0ZGX0RFTEFZX1MsIE1BWF9QT1dFUl9PRkZfREVMQVlfU1xyXG59OyIsICJsZXQgdGVzdFRyYWNlcyA9IFtcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwYSAwMCAwMiBlNyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1ZiA0MyAzYSA5MCA5MyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NCA5OSBhZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBkOSAzZSA0MCA4MCAwOCBjMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCA2NCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwMSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSAwMiAwMCAwNiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMSA3MyBjZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMSA1OSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBjMyA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwMiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMiAxOSA4N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA4MCAwMCAzOSA3NiBjMCAwMCAzYSAyZiA2MCAwMCAzOSBlZCAwNyA2N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA4MCAwMCAzOSA3NiBjMCAwMCAzYSAyZiBjMCAwMCAzYSAyZiBhNCAwNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA4MCAwMCAzOSA3NiBjMCAwMCAzYSAyZiA4MCAwMCAzOSA3NiA3MSAwY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwMyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMyBkOCA0N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyAyZCA1YyAzYyA4NiAyZCA1YyAzYyA4NiBiNiBkOCAzYyA0YSBiNiAwM1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA0NyA3NCAzYyAxMSAyZCA1YyAzYyA4NiA0NyA3NCAzYyAxMSA5NiAyYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyA4OCA3YyAzYiBmOSAyZCA1YyAzYyA4NiA4OCA3YyAzYiBmOSAwOCA2OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwNCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwNCA5OSA4NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBmNCBlMyBjMCBlYSBmNCBlMyBjMCBlYSBmNCBlMyBjMCBlYSAxNSA4Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBmNCBlMyBjMCBlYSBlYyBlNCBjMCBlYSBmNCBlMyBjMCBlYSA2MyBlNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBmNCBlMyBjMCBlYSBlYyBlNCBjMCBlYSBlYyBlNCBjMCBlYSBkNCA4N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBmYyBlMyBjMCBlYSBlYyBlNCBjMCBlYSBmYyBlMyBjMCBlYSA4MCA1OVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4NCAwMCAwNiA4NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwYyBmYyBlMyBjMCBlYSBlYyBlNCBjMCBlYSBmNCBlMyBjMCBlYSA4MiAzOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwNSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNiAxOSA5Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwNSA1OCA0NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA3ZiBkMiBjMyAwZCA0YSBlYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwNiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwNiAxOCA0NFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBkMSAwMCBjMyA3NSBjYSAxOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NiAwMCAwMSA2NyBjZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAyMCAwMCA4MSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzMyBkMyBjMyA3NiA0ZCA5OVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwNyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwNyBkOSA4NFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCA5MCBjMyA4NyA3MiA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBmZSBiNyBjMyA4NiAzMiBhZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwOCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwOCA5OSA4MFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBiZSAyNyBjMiBlYiBlNyAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBiYiBhZCBjMiBlYiBjNiAxOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwOSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwOSA1OCA0MFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAxZiBiNyBjMiBkMyBjNSAzZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA0NyA2MyBjMiBkMyA5NiA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAxZCA1NSBjMiBkMyA2NCBiM1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwYSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwYSAxOCA0MVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2YiA1ZSBjNiAzZSBjZCBiNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2MyA3ZCBjNiAzZSAzZSAxZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwYiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwYiBkOSA4MVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA3NyAyOSBjZiA3YyBmYyA1ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2MCBlZiBjZiA3ZCBkOCAxNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwYyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwYyA5OCA0M1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAzNCA1MSBjZCBjZSBlOCBkN1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBhNiBlYSBjZCBjZSBiNCA0YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBmOSBlZSBjZCBjZCBhNyA5ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBhNSBiYyBjZCBjZSA1NCAxZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwZCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwZCA1OSA4M1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA1NCA3NiBjYyBiMCBjNyA2Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA3OCAwMCAwMiA0NyBjYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA3YyA2ZSBjYyBiMCA0ZSBjYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwZSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwZSAxOSA4MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA0ZiA0NCA0NCA1YiAzNiBiNiA0MyBjNyA1ZiA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAwZiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwZiBkOCA0MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBmMCA3NSBjMyBiMyAxYyA0ZSBjMyBjNyBhMiBmOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxMCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxMCA5OSA4YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA1ZCA2ZiA0NCA1YiAzZSBlZCA0MyBjNyAzNyAyMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxMSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxMSA1OCA0YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBmYiBiMSA0NSAyZiA0ZiA5YSA0NSA3ZCAxYiA5MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxMiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxMiAxOCA0YlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBjNiBiMCA0NSAyYSA2ZCAwMCBjNSA3ZCA0ZSA0OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxMyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxMyBkOSA4YlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBmYSBlZCA0NSAyZiA0ZSBmZSA0NSA3ZCAwNiA3OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxNCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxNCA5OCA0OVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA0MiA3YyA0NCA2MSA0ZiA5YSA0NSA3ZCBhNSA5ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxNSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxNSA1OSA4OVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA3ZiBjMCBjMyBjMCA4NyA5OCBjNSA3MiAwNyAxM1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAxMiA3NyBjMyBjZCA5YiBjMSBjNSA2YiAzYyAyMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA5ZCBlOCBjMyBiNyAxMyBhOSBjNSA3NyA2OSA3N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA4MiBkMCBjMyBhZCBmNiBkNiBjNSA3YiBjZSBlYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA1NyA4OSBjMyBkNCA0YiAxNCBjNSA2NyBkMyAxZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxNyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxNyBkOCA0OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA0MSAwNiA0NCAyZSAyOSA1MyA0MyA0NyAyNiA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxOCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxOCA5OCA0Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBhYyAyZiBjNCA0NSAyNSBhNSBjMyA0NyBlOSAzZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxOSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxOSA1OSA4Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA0ZiA5MiA0NCAyZSAzNSBjNiA0MyA0NyA2NSA3ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxYSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxYSAxOSA4ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBhZiA4MiA0MyA2NyAyOSA1MyA0MyA0NyBiMSAzM1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxYiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxYiBkOCA0ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA0NiBhNyBjNCAxMyAyNSBhNSBjMyA0NyAyNyAwZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxYyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxYyA5OSA4ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBjYyA5OCA0MyA2NyAzNSBjNiA0MyA0NyA1YiA3M1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxZCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxZCA1OCA0ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA3MCBlNSA0MyA5YSAzNiBiNiA0MyBjNyA5MCBiZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxZSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxZSAxOCA0ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwNCAzNCBjNyAwNiAxYyA0ZSBjMyBjNyA3MSAxNVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAxZiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAxZiBkOSA4ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA2ZSBkZiA0MyA5YSAzZSBlZCA0MyBjNyBmOSA4ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyMCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyMCA5OSA5ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBkZiBlZiA0MyA4OSAzNiBiNiA0MyBjNyBmNSA0NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyMSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyMSA1OCA1ZVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA2YSAxZSBjNSBkZCAxYyA0ZSBjMyBjNyAxOCA4MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyMiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyMiAxOCA1ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA4MCAwMCAwNCA0NiAzOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCBlNSBlZCA0MyA4OSAzZSBlZCA0MyBjNyAyNiA1ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyMyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyMyBkOSA5ZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCAwMCAwMCAwNCA0NyBkMVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCA3ZiAwMCAwMSAwMCAwMCAyYyAwMCAwMSBhZCBjYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyNCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNCA5OCA1ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhNCAwMCAwMiA4NiAzMFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2YSA0OCAzZCBkNSAyZSBmM1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAwNCAwMCAwMSAwMCAyNSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCA2YiAwMCAwMiAzMyBjY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNSA1OSA5ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA5NiAwMCAwNCBhNyBmZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwOCAwMCAwMCAwMCAwMCAwMCAwMCAwMCAwMCBlYiA3N1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkMiAwMCAwMiAwNCAwMCAwMCA0MCA4MCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkMiAwMCAwMiBlMiAyOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2NSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NSA1OCA2ZFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAwMCA5OCA0NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkMiAwMCAwMiA2NyBlYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MCA4MCA1MiA1MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyOCA5OCA1OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkMiAwMCAwMiAwNCAwMCAwMCA0MSAyMCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkMiAwMCAwMiBlMiAyOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2NiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NiAxOCA2Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkMiAwMCAwMiA2NyBlYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MSAyMCA1MyBiYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBjYSAwMCAwMSBhNyBlY1wiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiA4MCAwMCBmOSA4NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkNCAwMCAwMiAwNCAwMCAwMCA0MCBhMCBiMCAxOFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkNCAwMCAwMiAwMiAyOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2NyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2NyBkOSBhY1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkNCAwMCAwMiA4NyBlYlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MSAyMCA1MyBiYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkNCAwMCAwMiAwNCA3MCBhNCAzZiA5ZCAwYSBkYVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkNCAwMCAwMiAwMiAyOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2OCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2OCA5OSBhOFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkNCAwMCAwMiA4NyBlYlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2NiA2NiA0MCA4NiAyYyBjN1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiAwNCA2NiA2NiA0MCA4NiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkYyAwMCAwMiA4MyBlYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2OSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2OSA1OCA2OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkYyAwMCAwMiAwNiAyOVwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCA2NiA2NiA0MCA4NiAyYyBjN1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2YSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2YSAxOCA2OVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2YiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2YiBkOSBhOVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2YyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2YyA5OCA2YlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2ZSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2ZSAxOSBhYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2ZCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2ZCA1OSBhYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA2ZiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA2ZiBkOCA2YVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3MCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3MCA5OSBhMlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3MSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3MSA1OCA2MlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBlNCAwMCAwMiAwNCAwMCAwMCA0MSBjOCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBlNCAwMCAwMiAwMiAyN1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3MiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3MiAxOCA2M1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBlNCAwMCAwMiA4NyBlNFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MSBjOCA1MyBmNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCAyNyBkOCA1Y1wiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjYyBlNyA0MCA4MCBkZCAzNVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3NSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3NSA1OSBhMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjZCA3NiA0MCA4MCA4ZCAyNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3OCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3OCA5OCA2NFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3YiBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3YiBkOCA2NVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjNyA0YiA0MCA4MCAxZiAzMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjYyA1OCA0MCA4MCBlYyBkMVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA3ZSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA3ZSAxOCA2NlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjYiBjOCA0MCA4MCBlZCA4OFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA4MSBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4MSA1OCAyNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjYSBhOSA0MCA4MCBiZCBhYVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA4NCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4NCA5OCAyNVwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBhZSAwMCAwMiBhNiAzMlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCBjNSA5YyA0MCA4MCBhZSBiMFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBkOCAwMCAwMiAwNCAwMCAwMCA0MSBmMCBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBkOCAwMCAwMiBjMiAyYlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiAwNCAwMCAwMSAwMCA4NyBmZiBmZlwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAxMCAwMCBjZiAwMCAwMiA3MiAyZlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCA2NCAwMCAwMSBjNiAwZFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwMiAwMCA4NyBkOCAyNFwiXHJcblx0fSxcclxuXHR7XHJcblx0XHRcInJlcXVlc3RcIjogXCIxOSAwMyAwMCBkOCAwMCAwMiA0NyBlOFwiLFxyXG5cdFx0XCJhbnN3ZXJcIjogXCIxOSAwMyAwNCAwMCAwMCA0MSBmMCA1MiAyNlwiXHJcblx0fSxcclxuXHR7XHJcblx0XHQvLyBOb3QgY2FwdHVyZWQgOiBzYW1lIGFuc3dlciBhdCB0aGUgcmVnaXN0ZXIgb2YgdGhlIGxvYWQgY2VsbCBzZXRwb2ludCAoMjE0KVxyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZDYgMDAgMDIgMjYgMmJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgMDAgNDEgZjAgNTIgMjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMDEgNGQgMDAgMDAgMDEgNGUgMDAgMDAgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODggZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDEgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDEgNGQgMDAgMDAgMDEgNGUgMDAgMDAgZDYgNTRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYWEgYWYgNDAgODAgNDMgYWJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzUgMGMgNDAgODAgYWUgOWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzkgODkgNDAgODAgYmMgMjRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgY2IgMzkgNDAgODAgYmMgN2JcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzcgZGIgNDAgODAgMWYgMWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzYgYmMgNDAgODAgYWYgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzQgN2QgNDAgODAgZmYgN2FcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzMgNWUgNDAgODAgMGYgYzRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzggNmIgNDAgODAgMWQgZWVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzYgMmMgNDAgODAgYWYgMTNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZTQgMDAgMDIgMDQgMDAgMDAgNDEgZjAgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZTQgMDAgMDIgMDIgMjdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzIgY2UgNDAgODAgMGUgMTVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgYzAgMDAgMDIgMDQgMDAgMDAgNDEgMjAgZmYgZmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgYzAgMDAgMDIgNDIgMmNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgN2QgNDEgNDAgNzcgNWIgYWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgZDMgNjdcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODggOTAgYjlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDEgZDAgZGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMDYgMDAgMDAgMDAgMDcgMDAgMDAgM2MgYjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmMgMDAgMDIgMDQgMDAgNjQgMDAgMDAgYzMgYzFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmMgMDAgMDIgODIgMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgMmMgYWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODkgNTEgNzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDIgOTAgZGNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgMjggMDAgMDAgMDAgMjggMDAgMDAgYzMgN2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNDEgYzkgNDAgNzcgZDcgZDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNDEgYzkgNDAgNzcgZDcgZDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNDAgYTkgNDAgNzcgZDYgMzRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNDEgYzkgNDAgNzcgZDcgZDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNDAgYTkgNDAgNzcgZDYgMzRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2YgOGIgNDAgNzcgNmYgZWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2UgNmIgNDAgNzcgNmYgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2UgNmIgNDAgNzcgNmYgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2QgNGMgNDAgNzcgZGYgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2MgMmUgNDAgNzcgN2YgOGRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2IgMGUgNDAgNzcgN2YgMzNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDEgNWEgOTRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDUgYzQgODhcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDEgNTkgODZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzAgMDAgM2EgMmYgYzMgNjVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDEgMDggMDAgMDIgMDQgMDAgMDAgMDAgMDAgODEgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDEgMDggMDAgMDIgYzIgMmVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDEgMDYgMDAgMDIgMDQgYTEgMmYgM2UgYmQgYzIgOTFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDEgMDYgMDAgMDIgYTMgZWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmMgMDAgMDIgMDQgMDAgMGEgMDAgMDAgYTIgMWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmMgMDAgMDIgODIgMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMDAgNjQgMDAgMDAgMDAgNjQgMDAgMDAgNjAgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODkgNTEgNzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDIgOTAgZGNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgNjQgMDAgMDAgMDAgNjQgMDAgMDAgOGYgNmVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgNjQgMDAgMDAgMDAgNjQgMDAgMDAgOGYgNmVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgNjQgMDAgMDAgMDAgNjQgMDAgMDAgOGYgNmVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDAgNjQgMDAgMDAgMDAgNjQgMDAgMDAgOGYgNmVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgYWMgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODggOTAgYjlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDEgZDAgZGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgNDMgMWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgNDMgMWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgNDMgMWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgNDMgMWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgNDMgMWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDMgZTggMDAgMDAgMDMgZTggMDAgMDAgNDMgMWNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWYgNDMgM2EgOTAgOTMgM2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZWYgZTEgNDAgNzYgYjYgZjZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDMgZGIgNTVcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgOTQgMDBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNjcgZDEgMzVcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDEgZDAgZGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgN2IgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgN2IgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgN2IgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgN2IgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgN2IgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODggOTggMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMDcgZDAgMDAgMDAgMDcgZDAgMDAgMDAgN2IgZDFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmMgMDAgMDIgMDQgMDAgMDUgMDAgMDAgOTIgMWZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmMgMDAgMDIgODIgMjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgMzAgNWRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZmUgMDAgMDQgYTMgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgODkgNTEgNzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDkgMDAgMDIgOTAgZGNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgODkgNTkgZTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgY2EgMDAgMDEgYTcgZWNcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZmUgMDAgMDQgMjYgMjFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggMjAgOGQgMDAgMDAgMjAgOGUgMDAgMDAgZGYgOGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMjQgOWIgNGZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgMDIgMDAgMDYgODQgODlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDEgNzMgY2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjQgOTggNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYTQgMDAgMDIgODYgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgNWMgM2UgMTEgNzIgNGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjQgOTggNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYTQgMDAgMDIgODYgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgNWMgM2UgMTEgNzIgNGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjQgOTggNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYTQgMDAgMDIgODYgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgNWMgM2UgMTEgNzIgNGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjQgOTggNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYTQgMDAgMDIgODYgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgNWMgM2UgMTEgNzIgNGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMjQgOTggNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjYgMDAgMDEgNjcgY2RcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgMDAgOTggNDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYTQgMDAgMDIgODYgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgNWMgM2UgMTEgNzIgNGNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgNjQgOWEgYmZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNjQgMDAgMDEgYzYgMGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgMDAgNjQgOTkgYWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMjUgNWEgOGZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNmEgMDAgMDEgYTcgY2VcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgNTEgMTAgYTQgMWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNWIgY2EgNDAgNjkgYTAgYzZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZWEgNzcgNDAgNjggZDYgMWVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZWQgZDQgNDAgNjggMjcgNDhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZjAgMTMgNDAgNjggOTAgZDlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZjMgNzEgNDAgNjggMzEgNDNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZjIgNTEgNDAgNjggMzEgNzVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZWUgZjQgNDAgNjggMjYgYzZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZWMgYjYgNDAgNjggODcgNmFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZTggMzggNDAgNjggZTYgNzFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZWIgOTUgNDAgNjggNzcgZDRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZjEgMzEgNDAgNjggMzEgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2IgNDAgNDAgNjkgOWYgMmNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZTkgNTcgNDAgNjggZDcgOTBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZTcgMWEgNDAgNjggNDUgNmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZDAgYTggNDAgNjggZWIgM2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZDggODMgNDAgNjggOTkgNTRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgZGEgZTggM2MgMDUgYWYgNzEgM2MgMjYgYWYgNzEgM2MgMjYgMTUgZmVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgZGEgZTggM2MgMDUgYWYgNzEgM2MgMjYgOTQgZGYgM2MgMjIgNzggZjhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgZGEgZTggM2MgMDUgNGMgZTIgM2MgYzggNGMgZTIgM2MgYzggNTcgNThcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgZGEgZTggM2MgMDUgOTMgZWMgM2UgNGMgOTMgZWMgM2UgNGMgNWYgNmNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgZGEgZTggM2MgMDUgNTkgZGYgM2YgYTYgNTkgZGYgM2YgYTYgODcgOGVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgZGEgZTggM2MgMDUgNTkgZGYgM2YgYTYgMGEgYzQgM2YgNjEgYTcgNWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgZGEgZTggM2MgMDUgNTkgZGYgM2YgYTYgYzIgYzkgM2MgNzggYzkgYzZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgNzUgMmUgM2IgMGQgNTkgZGYgM2YgYTYgNzUgMmUgM2IgMGQgM2UgZDZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgNzUgMmUgM2IgMGQgNTkgZGYgM2YgYTYgMzMgZDkgM2QgODYgZDkgYWJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgNzUgMmMgM2IgMGQgNTkgZGYgM2YgYTYgNzUgMmMgM2IgMGQgOTQgYWVcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgNzUgMmMgM2IgMGQgNzUgMmMgM2IgMGQgNzUgMmMgM2IgMGQgNzEgYjBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgMTUgY2UgM2EgZmEgNzUgMmMgM2IgMGQgMTUgY2UgM2EgZmEgMjAgOWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgMTUgY2UgM2EgZmEgNzUgMmMgM2IgMGQgNzUgMmMgM2IgMGQgZGUgYmFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgMzUgYTAgYmMgODggMTMgYTIgM2UgNzQgMTMgYTIgM2UgNzQgYzcgM2RcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgMzUgYTAgYmMgODggNTkgZGYgM2YgYTYgNTkgZGYgM2YgYTYgNTAgN2JcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgMzUgYTAgYmMgODggNTkgZGYgM2YgYTYgZWMgNGQgM2QgOGUgZDYgZTRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgMzUgYTAgYmMgODggNTkgZGYgM2YgYTYgNzUgMmMgM2IgMGQgZWIgYTdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZGMgMDAgMDIgMDQgMDAgMDAgNDIgYzggYjEgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZGMgMDAgMDIgODMgZWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZGMgMDAgMDIgMDQgMDAgMDAgNDMgNDggYjEgMDBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZGMgMDAgMDIgODMgZWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZGMgMDAgMDIgMDQgMDAgMDAgNDMgOTYgMzEgNThcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZGMgMDAgMDIgODMgZWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZGMgMDAgMDIgMDQgMDAgMDAgMDAgMDAgODAgMDZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZGMgMDAgMDIgODMgZWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgZGMgMDAgMDIgMDQgMDAgMDAgNDIgNDggYjAgOTBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgZGMgMDAgMDIgODMgZWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgMDQgMDAgMDEgMDAgNmEgMTAgZjBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgY2YgMDAgMDIgNzIgMmZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZGMgMDAgMDIgMDYgMjlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgMDAgNDIgYzggNTMgMDRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZGMgMDAgMDIgMDYgMjlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgMDAgNDMgNDggNTMgMzRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZGMgMDAgMDIgMDYgMjlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgMDAgNDMgOTYgZDMgNmNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZGMgMDAgMDIgMDYgMjlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgMDAgMDAgMDAgNjIgMzJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgZGMgMDAgMDIgMDYgMjlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMDAgMDAgNDIgNDggNTIgYTRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNTYgMmUgNDAgNjkgZTIgNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZDIgZTcgNDAgNjggZGIgNTNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZDQgMDUgNDAgNjggN2IgZWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZGYgM2UgNDAgNjggMDggMDRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZDcgNjQgNDAgNjggMmEgNzdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNDggYjcgNDAgNjkgMzQgNWFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDQgOWEgOTdcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDIgMWEgOTVcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMDYgMWIgNTZcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMGUgMWEgOTBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMTAgOWEgOThcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMTcgZGIgNWFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMDQgMDAgMDEgMDAgMjMgZGEgOGRcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMTAgMDAgNmIgMDAgMDIgMzMgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgNDQgMjQgYzAgZWIgM2MgMjUgYzAgZWIgNDQgMjQgYzAgZWIgN2MgOTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgMzQgMjUgYzAgZWIgMzQgMjUgYzAgZWIgMzQgMjUgYzAgZWIgNzMgYjdcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgNDQgMjQgYzAgZWIgNDQgMjQgYzAgZWIgNDQgMjQgYzAgZWIgNmEgZDBcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgMzkgMWUgYzAgMDAgMzkgMWUgYzAgMDAgMzkgMWUgZDYgMjhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgYzAgMDAgMzkgMWUgYzAgMDAgMzkgMWUgYzggMDAgM2EgMTkgOTUgN2FcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgMTkgYjYgM2MgMzcgMTkgYjYgM2MgMzcgMTkgYjYgM2MgMzcgZmMgMWJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODQgMDAgMDYgODYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMGMgMTkgYjYgM2MgMzcgNGUgZDggM2MgM2YgMTkgYjYgM2MgMzcgZDYgYzZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYjkgMzIgYzMgYzUgNzYgMDJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgODQgMzEgYzMgYzYgY2IgYWZcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzggMDAgMDIgNDcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYzggMjkgYzMgYzYgNWQgMzhcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggNmYgNWMgNDQgNWIgNDkgNTIgNDMgYzcgOWMgYmNcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggN2EgMTkgNDQgNWIgNGYgOGMgNDMgYzcgMjkgZjlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgODAgMDAgMDQgNDYgMzlcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggNTAgNjYgNDQgMmUgMzYgN2MgNDMgNDcgYjAgNWRcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNzIgMDAgMDQgZTcgY2FcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDggM2YgNmQgNDAgYjAgMWQgYzUgYzAgZWIgNWQgZTFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYTQgMDAgMDIgODYgMzBcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYTIgNGQgM2UgNDQgYzEgY2VcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZWEgYTIgNDAgNjcgODcgZTJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgYjMgN2IgNDAgNjggMDQgODFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNmIgYWMgNDAgNjggOGUgMTlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgZmEgMmIgNDAgNjggMTIgY2NcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMWEgYjUgNDAgNjkgODUgMjJcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgM2UgOWUgNDAgNjkgZmYgZGFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgYWUgMDAgMDIgYTYgMzJcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgMmEgNmMgNDAgNjkgNWIgZDlcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgNmEgMDAgMDEgYTcgY2VcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDIgNTAgMTAgYTUgOGFcIlxyXG5cdH0sXHJcblx0e1xyXG5cdFx0XCJyZXF1ZXN0XCI6IFwiMTkgMDMgMDAgMGEgMDAgMDIgZTcgZDFcIixcclxuXHRcdFwiYW5zd2VyXCI6IFwiMTkgMDMgMDQgNTMgYTYgM2EgZTAgODAgN2RcIlxyXG5cdH1cclxuXTtcclxuXHJcbmZ1bmN0aW9uIHVuaXFCeShhLCBrZXkpIHtcclxuXHRjb25zdCBzZWVuID0ge307XHJcblx0cmV0dXJuIGEuZmlsdGVyKGZ1bmN0aW9uIChpdGVtKSB7XHJcblx0XHRjb25zdCBrID0ga2V5KGl0ZW0pO1xyXG5cdFx0cmV0dXJuIE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChzZWVuLCBrKSA/IGZhbHNlIDogKHNlZW5ba10gPSB0cnVlKTtcclxuXHR9KTtcclxufVxyXG5cclxuZnVuY3Rpb24gc2FtZU1lc3NhZ2UodHJhY2UpIHtcclxuXHRyZXR1cm4gdHJhY2VbXCJyZXF1ZXN0XCJdICsgXCIgLT4gXCIgKyB0cmFjZVtcImFuc3dlclwiXTtcclxufVxyXG5cclxuZnVuY3Rpb24gR2V0SnNvblRyYWNlcygpIHtcclxuXHR0ZXN0VHJhY2VzID0gdW5pcUJ5KHRlc3RUcmFjZXMsIHNhbWVNZXNzYWdlKTtcclxuXHRyZXR1cm4gSlNPTi5zdHJpbmdpZnkodGVzdFRyYWNlcyk7XHJcbn1cclxuXHJcbmV4cG9ydCB7IHRlc3RUcmFjZXMsIEdldEpzb25UcmFjZXMgfTsiLCAiLypcclxuICogVGhpcyBmaWxlIGNvbnRhaW5zIHRoZSBwdWJsaWMgQVBJIG9mIHRoZSBtZXRlciwgaS5lLiB0aGUgZnVuY3Rpb25zIGRlc2lnbmVkXHJcbiAqIHRvIGJlIGNhbGxlZCBmcm9tIHRoaXJkIHBhcnR5IGNvZGUuXHJcbiAqIDEtIFBhaXIoKSA6IGJvb2xcclxuICogMi0gRXhlY3V0ZShDb21tYW5kKSA6IGJvb2wgKyBKU09OIHZlcnNpb25cclxuICogMy0gU3RvcCgpIDogYm9vbFxyXG4gKiA0LSBHZXRTdGF0ZSgpIDogYXJyYXkgKyBKU09OIHZlcnNpb25cclxuICogNS0gU2ltcGxlRXhlY3V0ZShDb21tYW5kKSA6IHJldHVybnMgdGhlIHVwZGF0ZWQgbWVhc3VyZW1lbnQgb3IgbnVsbFxyXG4gKi9cclxuXHJcbmltcG9ydCBDb21tYW5kUmVzdWx0IGZyb20gXCIuL2NsYXNzZXMvQ29tbWFuZFJlc3VsdC5qc1wiO1xyXG5pbXBvcnQgKiBhcyBBUElTdGF0ZSBmcm9tIFwiLi9jbGFzc2VzL0FQSVN0YXRlLmpzXCI7XHJcbmltcG9ydCAqIGFzIGNvbnN0YW50cyBmcm9tIFwiLi9jb25zdGFudHMuanNcIjtcclxuaW1wb3J0ICogYXMgYmx1ZXRvb3RoIGZyb20gXCIuL2JsdWV0b290aC5qc1wiO1xyXG5pbXBvcnQgKiBhcyB1dGlscyBmcm9tIFwiLi91dGlscy5qc1wiO1xyXG5pbXBvcnQgbG9nIGZyb20gXCJsb2dsZXZlbFwiO1xyXG5pbXBvcnQgQ29tbWFuZCBmcm9tIFwiLi9jbGFzc2VzL0NvbW1hbmQuanNcIjtcclxuXHJcbmNvbnN0IGJ0U3RhdGUgPSBBUElTdGF0ZS5idFN0YXRlO1xyXG5jb25zdCBTdGF0ZSA9IGNvbnN0YW50cy5TdGF0ZTtcclxuXHJcbi8qKlxyXG4gKiBTdGF0ZSBvZiB0aGUgbWV0ZXIgYW5kIG9mIHRoZSBjb25uZWN0aW9uLCBhcyByZXR1cm5lZCBieSBHZXRTdGF0ZSgpXHJcbiAqIEB0eXBlZGVmIHtvYmplY3R9IE1ldGVyU3RhdHVzXHJcbiAqIEBwcm9wZXJ0eSB7UmVjb3JkPHN0cmluZywgYW55Pn0gbGFzdFNldHBvaW50IGxhc3Qgc2V0cG9pbnQgcmVhZCBmcm9tIHRoZSBtZXRlciAoRGVzY3JpcHRpb24sIFZhbHVlLCBVbml0LCBUaW1lc3RhbXAuLi4pLCBlbXB0eSBiZWZvcmUgdGhlIGZpcnN0IG9uZVxyXG4gKiBAcHJvcGVydHkge1JlY29yZDxzdHJpbmcsIGFueT59IGxhc3RNZWFzdXJlIGxhc3QgbWVhc3VyZSByZWFkIGZyb20gdGhlIG1ldGVyIChEZXNjcmlwdGlvbiwgVmFsdWUsIFVuaXQsIFRpbWVzdGFtcC4uLiksIGVtcHR5IGJlZm9yZSB0aGUgZmlyc3Qgb25lXHJcbiAqIEBwcm9wZXJ0eSB7c3RyaW5nfSBkZXZpY2VOYW1lIEJsdWV0b290aCBuYW1lIG9mIHRoZSBtZXRlciwgZW1wdHkgd2hlbiBub25lIGlzIHNlbGVjdGVkXHJcbiAqIEBwcm9wZXJ0eSB7c3RyaW5nfSBkZXZpY2VTZXJpYWwgc2VyaWFsIG51bWJlciBvZiB0aGUgbWV0ZXJcclxuICogQHByb3BlcnR5IHtzdHJpbmd9IGRldmljZUZpcm13YXJlIGZpcm13YXJlIHZlcnNpb24gb2YgdGhlIG1ldGVyLCBlbXB0eSB1bnRpbCBpdCBpcyByZWFkXHJcbiAqIEBwcm9wZXJ0eSB7UmVjb3JkPHN0cmluZywgYW55Pn0gc3RhdHMgc3RhdGlzdGljcyBmb3IgZGVidWdnaW5nXHJcbiAqIEBwcm9wZXJ0eSB7bnVtYmVyfSBkZXZpY2VNb2RlIGN1cnJlbnQgbW9kZSBvZiB0aGUgbWV0ZXIsIGEgQ29tbWFuZFR5cGUgdmFsdWVcclxuICogQHByb3BlcnR5IHtzdHJpbmd9IHN0YXR1cyBzdGF0ZSBvZiB0aGUgc3RhdGUgbWFjaGluZSwgYSBTdGF0ZSB2YWx1ZVxyXG4gKiBAcHJvcGVydHkge251bWJlcn0gYmF0dGVyeUxldmVsIGJhdHRlcnkgdm9sdGFnZVxyXG4gKiBAcHJvcGVydHkge2Jvb2xlYW58bnVsbH0gZXJyb3JCZWVwIHRydWUgaWYgdGhlIG1ldGVyIGJlZXBzIG9uIGEgbWVhc3VyZW1lbnQgZXJyb3IsIG51bGwgdW50aWwgaXQgaXMgcmVhZFxyXG4gKiBAcHJvcGVydHkge3N0cmluZ30gbGFzdEVycm9yIHdoeSB0aGUgbGFzdCBjb25uZWN0aW9uIGF0dGVtcHQgZmFpbGVkLCBlbXB0eSB3aGVuIGl0IHN1Y2NlZWRlZFxyXG4gKiBAcHJvcGVydHkge2Jvb2xlYW59IHJlYWR5IHRydWUgd2hlbiBjb21tYW5kcyBjYW4gYmUgZXhlY3V0ZWRcclxuICogQHByb3BlcnR5IHtib29sZWFufSBpbml0aWFsaXppbmcgdHJ1ZSB3aGlsZSB0aGUgY29ubmVjdGlvbiBpcyBiZWluZyBlc3RhYmxpc2hlZFxyXG4gKi9cclxuXHJcbi8qKlxyXG4gKiBSZXR1cm5zIHRoZSBjdXJyZW50IHN0YXRlXHJcbiAqIEByZXR1cm5zIHtQcm9taXNlPE1ldGVyU3RhdHVzPn0gc3RhdHVzIG9mIG1ldGVyXHJcbiAqL1xyXG5hc3luYyBmdW5jdGlvbiBHZXRTdGF0ZSgpIHtcclxuXHRsZXQgcmVhZHk7XHJcblx0bGV0IGluaXRpYWxpemluZztcclxuXHRzd2l0Y2ggKGJ0U3RhdGUuc3RhdGUpIHtcclxuXHQvLyBTdGF0ZXMgcmVxdWlyaW5nIHVzZXIgaW5wdXRcclxuXHRjYXNlIFN0YXRlLkVSUk9SOlxyXG5cdGNhc2UgU3RhdGUuU1RPUFBFRDpcclxuXHRjYXNlIFN0YXRlLk5PVF9DT05ORUNURUQ6XHJcblx0XHRyZWFkeSA9IGZhbHNlO1xyXG5cdFx0aW5pdGlhbGl6aW5nID0gZmFsc2U7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLkJVU1k6XHJcblx0Y2FzZSBTdGF0ZS5JRExFOlxyXG5cdFx0cmVhZHkgPSB0cnVlO1xyXG5cdFx0aW5pdGlhbGl6aW5nID0gZmFsc2U7XHJcblx0XHRicmVhaztcclxuXHRjYXNlIFN0YXRlLkNPTk5FQ1RJTkc6XHJcblx0Y2FzZSBTdGF0ZS5ERVZJQ0VfUEFJUkVEOlxyXG5cdGNhc2UgU3RhdGUuTUVURVJfSU5JVDpcclxuXHRjYXNlIFN0YXRlLk1FVEVSX0lOSVRJQUxJWklORzpcclxuXHRjYXNlIFN0YXRlLlNVQlNDUklCSU5HOlxyXG5cdFx0aW5pdGlhbGl6aW5nID0gdHJ1ZTtcclxuXHRcdHJlYWR5ID0gZmFsc2U7XHJcblx0XHRicmVhaztcclxuXHRkZWZhdWx0OlxyXG5cdFx0cmVhZHkgPSBmYWxzZTtcclxuXHRcdGluaXRpYWxpemluZyA9IGZhbHNlO1xyXG5cdH1cclxuXHRyZXR1cm4ge1xyXG5cdFx0XCJsYXN0U2V0cG9pbnRcIjogYnRTdGF0ZS5sYXN0U2V0cG9pbnQsXHJcblx0XHRcImxhc3RNZWFzdXJlXCI6IGJ0U3RhdGUubGFzdE1lYXN1cmUsXHJcblx0XHRcImRldmljZU5hbWVcIjogYnRTdGF0ZS5idERldmljZSA/IGJ0U3RhdGUuYnREZXZpY2UubmFtZSA6IFwiXCIsXHJcblx0XHRcImRldmljZVNlcmlhbFwiOiBidFN0YXRlLm1ldGVyPy5zZXJpYWwsXHJcblx0XHRcImRldmljZUZpcm13YXJlXCI6IGJ0U3RhdGUubWV0ZXI/LmZpcm13YXJlLFxyXG5cdFx0XCJzdGF0c1wiOiBidFN0YXRlLnN0YXRzLFxyXG5cdFx0XCJkZXZpY2VNb2RlXCI6IGJ0U3RhdGUubWV0ZXI/Lm1vZGUsXHJcblx0XHRcInN0YXR1c1wiOiBidFN0YXRlLnN0YXRlLFxyXG5cdFx0XCJiYXR0ZXJ5TGV2ZWxcIjogYnRTdGF0ZS5tZXRlcj8uYmF0dGVyeSxcclxuXHRcdFwiZXJyb3JCZWVwXCI6IGJ0U3RhdGUubWV0ZXI/LmVycm9yQmVlcCA/PyBudWxsLFxyXG5cdFx0XCJsYXN0RXJyb3JcIjogYnRTdGF0ZS5sYXN0RXJyb3IgPz8gXCJcIixcclxuXHRcdFwicmVhZHlcIjogcmVhZHksXHJcblx0XHRcImluaXRpYWxpemluZ1wiOiBpbml0aWFsaXppbmdcclxuXHR9O1xyXG59XHJcblxyXG4vKipcclxuICogUHJvdmlkZWQgZm9yIGNvbXBhdGliaWxpdHkgd2l0aCBCbGF6b3JcclxuICogQHJldHVybnMge1Byb21pc2U8c3RyaW5nPn0gSlNPTiBzdGF0ZSBvYmplY3RcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIEdldFN0YXRlSlNPTigpIHtcclxuXHRyZXR1cm4gSlNPTi5zdHJpbmdpZnkoYXdhaXQgR2V0U3RhdGUoKSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBFeGVjdXRlIGNvbW1hbmQgd2l0aCBzZXRwb2ludHMsIEpTT04gdmVyc2lvblxyXG4gKiBAcGFyYW0ge3N0cmluZ30ganNvbkNvbW1hbmQgdGhlIGNvbW1hbmQgdG8gZXhlY3V0ZVxyXG4gKiBAcmV0dXJucyB7UHJvbWlzZTxzdHJpbmc+fSBKU09OIGNvbW1hbmQgb2JqZWN0XHJcbiAqL1xyXG5hc3luYyBmdW5jdGlvbiBFeGVjdXRlSlNPTihqc29uQ29tbWFuZCkge1xyXG5cdGNvbnN0IGNvbW1hbmQgPSBKU09OLnBhcnNlKGpzb25Db21tYW5kKTtcclxuXHQvLyBkZXNlcmlhbGl6ZWQgb2JqZWN0IGhhcyBsb3N0IGl0cyBtZXRob2RzLCBsZXQncyByZWNyZWF0ZSBhIGNvbXBsZXRlIG9uZS5cclxuXHRjb25zdCBjb21tYW5kMiA9IENvbW1hbmQuQ3JlYXRlVHdvU1AoY29tbWFuZC50eXBlLCBjb21tYW5kLnNldHBvaW50LCBjb21tYW5kLnNldHBvaW50Mik7XHJcblx0cmV0dXJuIEpTT04uc3RyaW5naWZ5KGF3YWl0IEV4ZWN1dGUoY29tbWFuZDIpKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIEV4ZWN1dGUgYSBjb21tYW5kIGFuZCByZXR1cm5zIHRoZSByZXN1bHQsIEpTT04gdmVyc2lvblxyXG4gKiBAcGFyYW0ge3N0cmluZ30ganNvbkNvbW1hbmQgdGhlIGNvbW1hbmQgdG8gZXhlY3V0ZVxyXG4gKiBAcmV0dXJucyB7UHJvbWlzZTxzdHJpbmc+fSBKU09OIENvbW1hbmRSZXN1bHQgb2JqZWN0XHJcbiAqL1xyXG5hc3luYyBmdW5jdGlvbiBTaW1wbGVFeGVjdXRlSlNPTihqc29uQ29tbWFuZCkge1xyXG5cdGNvbnN0IGNvbW1hbmQgPSBKU09OLnBhcnNlKGpzb25Db21tYW5kKTtcclxuXHQvLyBkZXNlcmlhbGl6ZWQgb2JqZWN0IGhhcyBsb3N0IGl0cyBtZXRob2RzLCBsZXQncyByZWNyZWF0ZSBhIGNvbXBsZXRlIG9uZS5cclxuXHRjb25zdCBjb21tYW5kMiA9IENvbW1hbmQuQ3JlYXRlVHdvU1AoY29tbWFuZC50eXBlLCBjb21tYW5kLnNldHBvaW50LCBjb21tYW5kLnNldHBvaW50Mik7XHJcblx0cmV0dXJuIEpTT04uc3RyaW5naWZ5KGF3YWl0IFNpbXBsZUV4ZWN1dGUoY29tbWFuZDIpKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIEV4ZWN1dGUgYSBjb21tYW5kIGFuZCByZXR1cm5zIHRoZSBtZWFzdXJlbWVudCBvciBzZXRwb2ludCB3aXRoIGVycm9yIGZsYWcgYW5kIG1lc3NhZ2VcclxuICogQHBhcmFtIHtDb21tYW5kfSBjb21tYW5kXHJcbiAqIEByZXR1cm5zIHtQcm9taXNlPENvbW1hbmRSZXN1bHQ+fSByZXN1bHQgb2YgdGhlIGNvbW1hbmRcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIFNpbXBsZUV4ZWN1dGUoY29tbWFuZCkge1xyXG5cdGNvbnN0IFNJTVBMRV9FWEVDVVRFX1RJTUVPVVRfUyA9IDU7XHJcblx0Y29uc3QgY3IgPSBuZXcgQ29tbWFuZFJlc3VsdCgpO1xyXG5cclxuXHRsb2cuaW5mbyhcIlNpbXBsZUV4ZWN1dGUgY2FsbGVkLi4uXCIpO1xyXG5cclxuXHRpZiAoY29tbWFuZCA9PSBudWxsKSB7XHJcblx0XHRjci5zdWNjZXNzID0gZmFsc2U7XHJcblx0XHRjci5tZXNzYWdlID0gXCJJbnZhbGlkIGNvbW1hbmRcIjtcclxuXHRcdHJldHVybiBjcjtcclxuXHR9XHJcblxyXG5cdGNvbW1hbmQucGVuZGluZyA9IHRydWU7IC8vIEluIGNhc2UgY2FsbGVyIGRvZXMgbm90IHNldCBwZW5kaW5nIGZsYWdcclxuXHJcblx0Ly8gRmFpbCBpbW1lZGlhdGVseSBpZiBub3QgcGFpcmVkLlxyXG5cdGlmICghYnRTdGF0ZS5zdGFydGVkKSB7XHJcblx0XHRjci5zdWNjZXNzID0gZmFsc2U7XHJcblx0XHRjci5tZXNzYWdlID0gXCJEZXZpY2UgaXMgbm90IHBhaXJlZFwiO1xyXG5cdFx0bG9nLndhcm4oY3IubWVzc2FnZSk7XHJcblx0XHRyZXR1cm4gY3I7XHJcblx0fVxyXG5cclxuXHQvLyBBbm90aGVyIGNvbW1hbmQgbWF5IGJlIHBlbmRpbmcuXHJcblx0aWYgKGJ0U3RhdGUuY29tbWFuZCAhPSBudWxsICYmIGJ0U3RhdGUuY29tbWFuZC5wZW5kaW5nKSB7XHJcblx0XHRjci5zdWNjZXNzID0gZmFsc2U7XHJcblx0XHRjci5tZXNzYWdlID0gXCJBbm90aGVyIGNvbW1hbmQgaXMgcGVuZGluZ1wiO1xyXG5cdFx0bG9nLndhcm4oY3IubWVzc2FnZSk7XHJcblx0XHRyZXR1cm4gY3I7XHJcblx0fVxyXG5cclxuXHQvLyBXYWl0IGZvciBjb21wbGV0aW9uIG9mIHRoZSBjb21tYW5kLCBvciBoYWx0IG9mIHRoZSBzdGF0ZSBtYWNoaW5lXHJcblx0YnRTdGF0ZS5jb21tYW5kID0gY29tbWFuZDtcclxuXHRibHVldG9vdGgud2FrZUZvckNvbW1hbmQoKTtcclxuXHRhd2FpdCB1dGlscy53YWl0Rm9yVGltZW91dCgoKSA9PiAhY29tbWFuZC5wZW5kaW5nIHx8IGJ0U3RhdGUuc3RhdGUgPT09IFN0YXRlLlNUT1BQRUQsIFNJTVBMRV9FWEVDVVRFX1RJTUVPVVRfUyk7XHJcblxyXG5cdC8vIENoZWNrIGlmIGVycm9yIG9yIHRpbWVvdXRzXHJcblx0aWYgKGNvbW1hbmQuZXJyb3IgfHwgY29tbWFuZC5wZW5kaW5nKSB7XHJcblx0XHRjci5zdWNjZXNzID0gZmFsc2U7XHJcblx0XHRjci5tZXNzYWdlID0gXCJFcnJvciB3aGlsZSBleGVjdXRpbmcgdGhlIGNvbW1hbmQuXCI7XHJcblx0XHRsb2cud2Fybihjci5tZXNzYWdlKTtcclxuXHJcblx0XHQvLyBSZXNldCB0aGUgYWN0aXZlIGNvbW1hbmQsIHVubGVzcyBhbm90aGVyIG9uZSB0b29rIGl0cyBwbGFjZVxyXG5cdFx0aWYgKGJ0U3RhdGUuY29tbWFuZCA9PT0gY29tbWFuZCkge1xyXG5cdFx0XHRidFN0YXRlLmNvbW1hbmQgPSBudWxsO1xyXG5cdFx0fVxyXG5cdFx0cmV0dXJuIGNyO1xyXG5cdH1cclxuXHJcblx0Ly8gU3RhdGUgaXMgdXBkYXRlZCBieSBleGVjdXRlIGNvbW1hbmQsIHNvIHdlIGNhbiB1c2UgYnRTdGF0ZSByaWdodCBhd2F5XHJcblx0aWYgKHV0aWxzLmlzR2VuZXJhdGlvbihjb21tYW5kLnR5cGUpKSB7XHJcblx0XHRjci52YWx1ZSA9IGJ0U3RhdGUubGFzdFNldHBvaW50W1wiVmFsdWVcIl07XHJcblx0XHRjci51bml0ID0gYnRTdGF0ZS5sYXN0U2V0cG9pbnRbXCJVbml0XCJdO1xyXG5cdH1cclxuXHRlbHNlIGlmICh1dGlscy5pc01lYXN1cmVtZW50KGNvbW1hbmQudHlwZSkpIHtcclxuXHRcdGNyLnZhbHVlID0gYnRTdGF0ZS5sYXN0TWVhc3VyZVtcIlZhbHVlXCJdO1xyXG5cdFx0Y3IudW5pdCA9IGJ0U3RhdGUubGFzdE1lYXN1cmVbXCJVbml0XCJdO1xyXG5cdFx0Y3Iuc2Vjb25kYXJ5X3ZhbHVlID0gYnRTdGF0ZS5sYXN0TWVhc3VyZVtcIlNlY29uZGFyeVZhbHVlXCJdO1xyXG5cdFx0Y3Iuc2Vjb25kYXJ5X3VuaXQgPSBidFN0YXRlLmxhc3RNZWFzdXJlW1wiU2Vjb25kYXJ5VW5pdFwiXTtcclxuXHR9XHJcblx0ZWxzZSB7XHJcblx0XHRjci52YWx1ZSA9IDAuMDsgLy8gU2V0dGluZ3MgY29tbWFuZHM7XHJcblx0fVxyXG5cclxuXHRjci5zdWNjZXNzID0gdHJ1ZTtcclxuXHRjci5tZXNzYWdlID0gXCJDb21tYW5kIGV4ZWN1dGVkIHN1Y2Nlc3NmdWxseVwiO1xyXG5cdHJldHVybiBjcjtcclxufVxyXG5cclxuLyoqXHJcbiAqIEV4dGVybmFsIGludGVyZmFjZSB0byByZXF1aXJlIGEgY29tbWFuZCB0byBiZSBleGVjdXRlZC5cclxuICogVGhlIGJsdWV0b290aCBkZXZpY2UgcGFpcmluZyB3aW5kb3cgd2lsbCBvcGVuIGlmIGRldmljZSBpcyBub3QgY29ubmVjdGVkLlxyXG4gKiBUaGlzIG1heSBmYWlsIGlmIGNhbGxlZCBvdXRzaWRlIGEgdXNlciBnZXN0dXJlLlxyXG4gKiBAcGFyYW0ge0NvbW1hbmR9IGNvbW1hbmRcclxuICogQHJldHVybnMge1Byb21pc2U8Q29tbWFuZHxudWxsPn0gdGhlIGNvbW1hbmQsIHdpdGggaXRzIGVycm9yIGFuZCBwZW5kaW5nIGZsYWdzIHVwZGF0ZWRcclxuICovXHJcbmFzeW5jIGZ1bmN0aW9uIEV4ZWN1dGUoY29tbWFuZCkge1xyXG5cdGxvZy5pbmZvKFwiRXhlY3V0ZSBjYWxsZWQuLi5cIik7XHJcblxyXG5cdGlmIChjb21tYW5kID09IG51bGwpXHJcblx0XHRyZXR1cm4gbnVsbDtcclxuXHJcblx0Y29tbWFuZC5wZW5kaW5nID0gdHJ1ZTtcclxuXHJcblx0bGV0IGNwdCA9IDA7XHJcblx0d2hpbGUgKGJ0U3RhdGUuY29tbWFuZCAhPSBudWxsICYmIGJ0U3RhdGUuY29tbWFuZC5wZW5kaW5nICYmIGNwdCA8IDMwMCkge1xyXG5cdFx0bG9nLmRlYnVnKFwiV2FpdGluZyBmb3IgY3VycmVudCBjb21tYW5kIHRvIGNvbXBsZXRlLi4uXCIpO1xyXG5cdFx0YXdhaXQgdXRpbHMuc2xlZXAoMTAwKTtcclxuXHRcdGNwdCsrO1xyXG5cdH1cclxuXHJcblx0bG9nLmluZm8oXCJTZXR0aW5nIG5ldyBjb21tYW5kIDpcIiArIGNvbW1hbmQpO1xyXG5cdGJ0U3RhdGUuY29tbWFuZCA9IGNvbW1hbmQ7XHJcblxyXG5cdC8vIFN0YXJ0IHRoZSByZWd1bGFyIHN0YXRlIG1hY2hpbmVcclxuXHRpZiAoIWJ0U3RhdGUuc3RhcnRlZCkge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLk5PVF9DT05ORUNURUQ7XHJcblx0XHR0cnkge1xyXG5cdFx0XHRhd2FpdCBibHVldG9vdGguc3RhdGVNYWNoaW5lKCk7XHJcblx0XHR9IGNhdGNoIChlcnIpIHtcclxuXHRcdFx0bG9nLmVycm9yKFwiRmFpbGVkIHRvIHN0YXJ0IHN0YXRlIG1hY2hpbmU6XCIsIGVycik7XHJcblx0XHRcdGNvbW1hbmQuZXJyb3IgPSB0cnVlO1xyXG5cdFx0XHRjb21tYW5kLnBlbmRpbmcgPSBmYWxzZTtcclxuXHRcdFx0cmV0dXJuIGNvbW1hbmQ7XHJcblx0XHR9XHJcblx0fVxyXG5cdGVsc2Uge1xyXG5cdFx0Ymx1ZXRvb3RoLndha2VGb3JDb21tYW5kKCk7XHJcblx0fVxyXG5cclxuXHQvLyBXYWl0IGZvciBjb21wbGV0aW9uIG9mIHRoZSBjb21tYW5kLCBvciBoYWx0IG9mIHRoZSBzdGF0ZSBtYWNoaW5lXHJcblx0YXdhaXQgdXRpbHMud2FpdEZvcigoKSA9PiAhY29tbWFuZC5wZW5kaW5nIHx8IGJ0U3RhdGUuc3RhdGUgPT09IFN0YXRlLlNUT1BQRUQpO1xyXG5cclxuXHQvLyBSZXR1cm4gdGhlIGNvbW1hbmQgb2JqZWN0IHJlc3VsdFxyXG5cdHJldHVybiBjb21tYW5kO1xyXG59XHJcblxyXG4vKipcclxuICogTVVTVCBCRSBDQUxMRUQgRlJPTSBBIFVTRVIgR0VTVFVSRSBFVkVOVCBIQU5ETEVSXHJcbiAqIEBwYXJhbSB7Ym9vbGVhbn0gW2ZvcmNlU2VsZWN0aW9uXSB0cnVlIHRvIGFsd2F5cyBzaG93IHRoZSBkZXZpY2UgY2hvb3NlciBvZiB0aGUgYnJvd3NlclxyXG4gKiBAcmV0dXJucyB7UHJvbWlzZTxib29sZWFuPn0gdHJ1ZSBpZiBtZXRlciBpcyByZWFkeSB0byBleGVjdXRlIGNvbW1hbmRcclxuICogKi9cclxuYXN5bmMgZnVuY3Rpb24gUGFpcihmb3JjZVNlbGVjdGlvbiA9IGZhbHNlKSB7XHJcblx0bG9nLmluZm8oXCJQYWlyKFwiICsgZm9yY2VTZWxlY3Rpb24gKyBcIikgY2FsbGVkLi4uXCIpO1xyXG5cclxuXHRidFN0YXRlLm9wdGlvbnNbXCJmb3JjZURldmljZVNlbGVjdGlvblwiXSA9IGZvcmNlU2VsZWN0aW9uO1xyXG5cclxuXHRpZiAoIWJ0U3RhdGUuc3RhcnRlZCkge1xyXG5cdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLk5PVF9DT05ORUNURUQ7XHJcblx0XHRibHVldG9vdGguc3RhdGVNYWNoaW5lKCkuY2F0Y2goKGVycikgPT4ge1xyXG5cdFx0XHRsb2cuZXJyb3IoXCJTdGF0ZSBtYWNoaW5lIGZhaWxlZCBkdXJpbmcgcGFpcmluZzpcIiwgZXJyKTtcclxuXHRcdFx0YnRTdGF0ZS5zdGF0ZSA9IFN0YXRlLkVSUk9SO1xyXG5cdFx0fSk7IC8vIFN0YXJ0IGl0XHJcblx0fVxyXG5cdGVsc2UgaWYgKGJ0U3RhdGUuc3RhdGUgPT09IFN0YXRlLkVSUk9SKSB7XHJcblx0XHQvLyBUcnkgdG8gcmVzdGFydC4gVGhlIHN0YXRlIG1hY2hpbmUgd291bGQgb25seSBvcGVuIHRoZSBkZXZpY2UgY2hvb3NlciBhdCBpdHMgbmV4dCB0aWNrLFxyXG5cdFx0Ly8gZnJvbSBhIHRpbWVyIDogaXQgaXMgb3BlbmVkIGhlcmUsIHdoaWxlIHRoZSB1c2VyIGdlc3R1cmUgaXMgc3RpbGwgdmFsaWQuXHJcblx0XHRibHVldG9vdGgucGFpckRldmljZSgpO1xyXG5cdH1cclxuXHRhd2FpdCB1dGlscy53YWl0Rm9yKCgpID0+IGJ0U3RhdGUuc3RhdGUgPT09IFN0YXRlLklETEUgfHwgYnRTdGF0ZS5zdGF0ZSA9PT0gU3RhdGUuU1RPUFBFRCk7XHJcblx0bG9nLmluZm8oXCJQYWlyaW5nIGNvbXBsZXRlZCwgc3RhdGUgOlwiLCBidFN0YXRlLnN0YXRlKTtcclxuXHRyZXR1cm4gKGJ0U3RhdGUuc3RhdGUgIT09IFN0YXRlLlNUT1BQRUQpO1xyXG59XHJcblxyXG4vKipcclxuICogU3RvcHMgdGhlIHN0YXRlIG1hY2hpbmUgYW5kIGRpc2Nvbm5lY3RzIGJsdWV0b290aC5cclxuICogQHJldHVybnMge1Byb21pc2U8Ym9vbGVhbj59IHRydWUgd2hlbiBzdG9wcGVkXHJcbiAqICovXHJcbmFzeW5jIGZ1bmN0aW9uIFN0b3AoKSB7XHJcblx0bG9nLmluZm8oXCJTdG9wIHJlcXVlc3QgcmVjZWl2ZWRcIik7XHJcblxyXG5cdGJ0U3RhdGUuc3RvcFJlcXVlc3QgPSB0cnVlO1xyXG5cdGF3YWl0IHV0aWxzLnNsZWVwKDEwMCk7XHJcblxyXG5cdHdoaWxlIChidFN0YXRlLnN0YXJ0ZWQgfHwgKGJ0U3RhdGUuc3RhdGUgIT09IFN0YXRlLlNUT1BQRUQgJiYgYnRTdGF0ZS5zdGF0ZSAhPT0gU3RhdGUuTk9UX0NPTk5FQ1RFRCkpIHtcclxuXHRcdGJ0U3RhdGUuc3RvcFJlcXVlc3QgPSB0cnVlO1xyXG5cdFx0YXdhaXQgdXRpbHMuc2xlZXAoMTAwKTtcclxuXHR9XHJcblx0YnRTdGF0ZS5jb21tYW5kID0gbnVsbDtcclxuXHRidFN0YXRlLnN0b3BSZXF1ZXN0ID0gZmFsc2U7XHJcblx0bG9nLndhcm4oXCJTdG9wcGVkIG9uIHJlcXVlc3QuXCIpO1xyXG5cdHJldHVybiB0cnVlO1xyXG59XHJcblxyXG5leHBvcnQgeyBTdG9wLCBQYWlyLCBFeGVjdXRlLCBFeGVjdXRlSlNPTiwgU2ltcGxlRXhlY3V0ZSwgU2ltcGxlRXhlY3V0ZUpTT04sIEdldFN0YXRlLCBHZXRTdGF0ZUpTT04sIGxvZyB9OyJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFNQSxPQUFDLFNBQVUsTUFBTSxZQUFZO0FBQ3pCO0FBQ0EsWUFBSSxPQUFPLFdBQVcsY0FBYyxPQUFPLEtBQUs7QUFDNUMsaUJBQU8sVUFBVTtBQUFBLFFBQ3JCLFdBQVcsT0FBTyxXQUFXLFlBQVksT0FBTyxTQUFTO0FBQ3JELGlCQUFPLFVBQVUsV0FBVztBQUFBLFFBQ2hDLE9BQU87QUFDSCxlQUFLLE1BQU0sV0FBVztBQUFBLFFBQzFCO0FBQUEsTUFDSixHQUFFLFNBQU0sV0FBWTtBQUNoQjtBQUdBLFlBQUksT0FBTyxXQUFXO0FBQUEsUUFBQztBQUN2QixZQUFJLGdCQUFnQjtBQUNwQixZQUFJLE9BQVEsT0FBTyxXQUFXLGlCQUFtQixPQUFPLE9BQU8sY0FBYyxpQkFDekUsa0JBQWtCLEtBQUssT0FBTyxVQUFVLFNBQVM7QUFHckQsWUFBSSxhQUFhO0FBQUEsVUFDYjtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxRQUNKO0FBRUEsWUFBSSxpQkFBaUIsQ0FBQztBQUN0QixZQUFJLGdCQUFnQjtBQUdwQixpQkFBUyxXQUFXLEtBQUssWUFBWTtBQUNqQyxjQUFJLFNBQVMsSUFBSSxVQUFVO0FBQzNCLGNBQUksT0FBTyxPQUFPLFNBQVMsWUFBWTtBQUNuQyxtQkFBTyxPQUFPLEtBQUssR0FBRztBQUFBLFVBQzFCLE9BQU87QUFDSCxnQkFBSTtBQUNBLHFCQUFPLFNBQVMsVUFBVSxLQUFLLEtBQUssUUFBUSxHQUFHO0FBQUEsWUFDbkQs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Q1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUE7QUFBQSxNQUVDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNDLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0MsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDQyxXQUFXO0FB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QUFDdEIsWUFBWSxNQUFNLEdBQUc7QUFBQSxJQUN0QjtBQUNBLElBQUFBLFNBQVEsVUFBVTtBQUNsQixJQUFBQSxTQUFRLGNBQWM7QUFDdEIscUJBQUFFLFFBQUksS0FBSyxxQkFBcUI7QUFDOUIsV0FBTztBQUFBLEVBQ1I7OztBWnZSQSxtQkFBQUMsUUFBSSxTQUFTLGlCQUFBQSxRQUFJLE9BQU8sT0FBTyxJQUFJO0FBUW5DLE1BQU8sbUJBQVE7QUFBQSxJQUNkO0FBQUEsSUFBTTtBQUFBLElBQU07QUFBQSxJQUFTO0FBQUEsSUFBZTtBQUFBLElBQVU7QUFBQSxJQUFPO0FBQUEsSUFBYTtBQUFBLElBQVM7QUFBQSxJQUFPLHNCQUFBQztBQUFBLElBQ2xGO0FBQUEsSUFBYztBQUFBLElBQWE7QUFBQSxJQUFtQjtBQUFBLEVBQy9DOyIsCiAgIm5hbWVzIjogWyJsb2ciLCAiaW1wb3J0X2xvZ2xldmVsIiwgIkNvbW1hbmRUeXBlIiwgIndhaXRGb3IiLCAiQ29tbWFuZFR5cGUiLCAiaW1wb3J0X2xvZ2xldmVsIiwgImltcG9ydF9sb2dsZXZlbCIsICJsb2ciLCAiQ29tbWFuZFR5cGUiLCAiU0VORUNBX01CX1NMQVZFX0lEIiwgIkNvbW1hbmRUeXBlIiwgIlJlc3VsdENvZGUiLCAibG9nIiwgImJ0U3RhdGUiLCAiU3RhdGUiLCAiQ29tbWFuZFR5cGUiLCAiUmVzdWx0Q29kZSIsICJsb2ciLCAiaW1wb3J0X2xvZ2xldmVsIiwgImJ0U3RhdGUiLCAiU3RhdGUiLCAibG9nIiwgImxvZyIsICJsb2ciXQp9Cg==
