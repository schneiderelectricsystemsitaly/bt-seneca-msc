import log from "loglevel";
import { State, CommandType } from "./constants.js";
import { Parse } from "./utils.js";
import Command from "./classes/Command.js";
import { Stop, Pair, Execute, ExecuteJSON, SimpleExecute, SimpleExecuteJSON, GetState, GetStateJSON } from "./meterPublicAPI.js";
import { GetJsonTraces } from "./modbusTestData.js";

log.setLevel(log.levels.ERROR, true);

export {
	Stop, Pair, Execute, SimpleExecute, GetState, State, CommandType, Command, Parse, log,
	GetStateJSON, ExecuteJSON, SimpleExecuteJSON, GetJsonTraces
};

// The same API as one object : `import MSC from "bt-seneca-msc"`
export default {
	Stop, Pair, Execute, SimpleExecute, GetState, State, CommandType, Command, Parse, log,
	GetStateJSON, ExecuteJSON, SimpleExecuteJSON, GetJsonTraces
};
