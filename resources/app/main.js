"use strict";
// 玩家壳入口（极薄）。真正逻辑在 main-core.jsc（V8 字节码）里。
require("bytenode");
require("v8").setFlagsFromString("--no-lazy");
require("./main-core.jsc");
