var y=Object.defineProperty;var x=(p,e,t)=>e in p?y(p,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):p[e]=t;var c=(p,e,t)=>x(p,typeof e!="symbol"?e+"":e,t);const S=String.raw`
"use strict";
(function () {
  var g = globalThis;
  var hostRandom = g.__hostRandom;
  var hostLog = g.__hostLog;
  var hostVariable = g.__hostVariable;
  delete g.__hostRandom;
  delete g.__hostLog;
  delete g.__hostVariable;

  var modules = Object.create(null);
  var defs = Object.create(null);

  function param(kind) {
    return function (value, options) {
      var out = { __param: true, kind: kind, default: value };
      if (options && typeof options === "object") {
        for (var key in options) if (Object.prototype.hasOwnProperty.call(options, key)) out[key] = options[key];
      }
      return out;
    };
  }
  var params = {};
  ["number", "integer", "seconds", "percent", "toggle", "choice", "text", "color", "image", "sound", "character", "variable", "table"].forEach(function (kind) {
    params[kind] = param(kind);
  });
  Object.freeze(params);

  function text(value) {
    if (typeof value === "string") return value;
    try { var json = JSON.stringify(value); return json === undefined ? String(value) : json; } catch (e) { return String(value); }
  }
  function log() {
    var parts = [];
    for (var i = 0; i < arguments.length; i += 1) parts.push(text(arguments[i]));
    hostLog(parts.join(" "));
  }
  function random() { return hostRandom(); }
  function variable(name) {
    var json = hostVariable(String(name));
    return json === undefined ? undefined : JSON.parse(json);
  }

  var tools = {
    param: params,
    defineRule: function (spec) { return { __kind: "rule", spec: spec }; },
    onEvent: function (event, run) { return { __kind: "event", event: event, run: run }; },
    clamp: function (value, min, max) { return Math.min(Math.max(value, min), max); },
    round: function (value, digits) { var f = Math.pow(10, digits || 0); return Math.round(value * f) / f; },
    random: random,
    randomInt: function (min, max) { return Math.floor(random() * (max - min + 1)) + min; },
    pick: function (list) { return list.length ? list[Math.floor(random() * list.length)] : undefined; },
    variable: variable,
    log: log,
    console: Object.freeze({ log: log, info: log, warn: log, error: log }),
  };
  for (var name in tools) {
    Object.defineProperty(g, name, { value: tools[name], writable: false, enumerable: false, configurable: false });
  }
  Math.random = random;
  // 规则里拿不到真实时间：读档、快进时会算出不一样的结果
  g.Date = undefined;

  function describeParams(spec) {
    var out = {};
    var declared = spec && spec.params;
    if (!declared || typeof declared !== "object") return out;
    for (var key in declared) {
      var item = declared[key];
      if (item && item.__param) {
        var copy = {};
        for (var field in item) if (field !== "__param") copy[field] = item[field];
        out[key] = copy;
      }
    }
    return JSON.parse(JSON.stringify(out));
  }

  Object.defineProperty(g, "__define", {
    value: function (key, factory) { modules[key] = factory; },
  });

  Object.defineProperty(g, "__register", {
    value: function (key) {
      var factory = modules[key];
      var module = { exports: {} };
      factory(module.exports, module);
      var exported = module.exports.default !== undefined ? module.exports.default : module.exports;
      if (!exported || (exported.__kind !== "rule" && exported.__kind !== "event")) {
        throw new Error("The code must end with export default defineRule({ ... }) or export default onEvent(...).");
      }
      if (exported.__kind === "rule" && (!exported.spec || typeof exported.spec.run !== "function")) {
        throw new Error("defineRule needs a run(input, params) function.");
      }
      if (exported.__kind === "event" && typeof exported.run !== "function") {
        throw new Error("onEvent needs a function as its second argument.");
      }
      defs[key] = exported;
      return JSON.stringify(exported.__kind === "rule"
        ? { kind: "rule", params: describeParams(exported.spec) }
        : { kind: "event", event: String(exported.event) });
    },
  });

  Object.defineProperty(g, "__invoke", {
    value: function (key, inputJson, paramsJson, actionsJson) {
      var def = defs[key];
      if (!def) throw new Error("Rule is not loaded: " + key);
      var input = JSON.parse(inputJson);
      var values = JSON.parse(paramsJson);
      var value;
      var actions = [];
      if (def.__kind === "rule") {
        value = def.spec.run(input, values);
      } else {
        var allowed = JSON.parse(actionsJson);
        var game = {};
        allowed.forEach(function (action) {
          game[action] = function () {
            var args = [];
            for (var i = 0; i < arguments.length; i += 1) args.push(arguments[i]);
            actions.push({ action: action, args: JSON.parse(JSON.stringify(args)) });
          };
        });
        Object.freeze(game);
        value = def.run(input, game, values);
      }
      var json = JSON.stringify(value === undefined ? null : value);
      return JSON.stringify({ value: json === undefined ? null : JSON.parse(json), actions: actions });
    },
  });
})();
`,h=50,w=2e5,b=16*1024*1024,k=512*1024,g=4,_="rule-";function v(p){return`k${p}`}function O(p){return`${_}${p}.js`}class J{constructor(e,t={}){c(this,"runtime",null);c(this,"context",null);c(this,"invoke",null);c(this,"register",null);c(this,"sources",new Map);c(this,"loaded",new Set);c(this,"nextIndex",1);c(this,"currentRandom",()=>0);c(this,"currentReadVariable",null);c(this,"currentKey","");c(this,"deadline",0);c(this,"disposed",!1);this.module=e,this.options=t}now(){return(this.options.now??Date.now)()}ensureContext(){if(this.disposed)throw new Error("RuleSandbox is disposed");if(this.context)return this.context;const e=this.module.newRuntime();e.setMemoryLimit(this.options.memoryLimitBytes??b),e.setMaxStackSize(k),e.setInterruptHandler(()=>this.now()>this.deadline);const t=e.newContext(),d=t.newFunction("__hostRandom",()=>{const s=Number(this.currentRandom());return t.newNumber(Number.isFinite(s)?Math.min(Math.max(s,0),.9999999999):0)});t.setProp(t.global,"__hostRandom",d),d.dispose();const r=t.newFunction("__hostLog",s=>{var o,a;(a=(o=this.options).onLog)==null||a.call(o,this.currentKey,String(t.getString(s)).slice(0,2e3))});t.setProp(t.global,"__hostLog",r),r.dispose();const n=t.newFunction("__hostVariable",s=>{var a;let o;try{const u=(a=this.currentReadVariable)==null?void 0:a.call(this,String(t.getString(s)));o=u===void 0?void 0:JSON.stringify(u)}catch{o=void 0}return o===void 0||o.length>w?t.undefined:t.newString(o)});t.setProp(t.global,"__hostVariable",n),n.dispose(),this.deadline=this.now()+h*g;const l=t.evalCode(S,"prelude.js");if(l.error){const s=String(t.dump(l.error));throw l.error.dispose(),t.dispose(),e.dispose(),new Error(`Rule prelude failed: ${s}`)}return l.value.dispose(),this.runtime=e,this.context=t,this.invoke=t.getProp(t.global,"__invoke"),this.register=t.getProp(t.global,"__register"),this.loaded.clear(),t}reset(){var e,t,d,r;(e=this.invoke)==null||e.dispose(),(t=this.register)==null||t.dispose(),this.invoke=null,this.register=null;try{(d=this.context)==null||d.dispose()}catch{}try{(r=this.runtime)==null||r.dispose()}catch{}this.context=null,this.runtime=null,this.loaded.clear()}failure(e,t,d="error"){const r=this.now()-t,n=e&&typeof e=="object"?e:{},l=typeof n.message=="string"?n.message:typeof e=="string"?e:String(e),s=typeof n.stack=="string"?n.stack:"",o=/interrupted/i.test(l)||n.name==="InternalError"&&/interrupt/i.test(s),a=/out of memory/i.test(l)||/stack overflow/i.test(l),u=o?"timeout":a?"memory":d,f=new RegExp(`${_}\\d+\\.js:(\\d+)`).exec(s),i=f?Number(f[1]):void 0;(u==="timeout"||u==="memory")&&this.reset();const m=typeof n.name=="string"&&n.name&&u!=="timeout"&&u!=="memory"?`${n.name}: `:"";return{ok:!1,kind:u,message:`${m}${l}`,...i?{line:i}:{},elapsedMs:r}}load(e,t){const d=this.now(),r=this.sources.get(e),n=r&&r.js===t?r.index:this.nextIndex++;return this.sources.set(e,{js:t,index:n}),this.loaded.delete(e),this.loadSource(e,d)}loadSource(e,t){const d=this.sources.get(e);if(!d)return{ok:!1,kind:"compile",message:`No code for ${e}`,elapsedMs:0};let r;try{r=this.ensureContext()}catch(f){return this.failure(f,t,"compile")}this.currentKey=e,this.deadline=this.now()+(this.options.timeLimitMs??h)*g;const n=v(d.index),l=`__define(${JSON.stringify(n)}, function (exports, module) {${d.js}
});`,s=r.evalCode(l,O(d.index));if(s.error){const f=r.dump(s.error);return s.error.dispose(),this.failure(f,t,"compile")}s.value.dispose();const o=r.newString(n),a=r.callFunction(this.register,r.undefined,o);if(o.dispose(),a.error){const f=r.dump(a.error);return a.error.dispose(),this.failure(f,t,"compile")}const u=r.getString(a.value);return a.value.dispose(),this.loaded.add(e),{ok:!0,description:JSON.parse(u)}}has(e){return this.sources.has(e)}unload(e){this.sources.delete(e),this.loaded.delete(e)}call(e,t,d,r={}){const n=this.now();if(!this.sources.has(e))return{ok:!1,kind:"compile",message:`No code for ${e}`,elapsedMs:0};if(!this.loaded.has(e)||!this.context){const i=this.loadSource(e,n);if(!i.ok)return i}let l,s;try{l=JSON.stringify(t??null),s=JSON.stringify(d??{})}catch(i){return this.failure(i,n,"output")}const o=this.context;this.currentKey=e,this.currentRandom=r.random??Math.random,this.currentReadVariable=r.readVariable??null,this.deadline=this.now()+(this.options.timeLimitMs??h);const a=[o.newString(v(this.sources.get(e).index)),o.newString(l),o.newString(s),o.newString(JSON.stringify(r.actions??[]))];let u;try{u=o.callFunction(this.invoke,o.undefined,...a)}catch(i){return a.forEach(m=>m.alive&&m.dispose()),this.failure(i,n,"memory")}if(a.forEach(i=>i.dispose()),u.error){const i=o.dump(u.error);return u.error.dispose(),this.failure(i,n)}const f=o.getString(u.value);u.value.dispose();try{const i=JSON.parse(f);return{ok:!0,value:i.value,actions:i.actions,elapsedMs:this.now()-n}}catch(i){return this.failure(i,n,"output")}}dispose(){this.reset(),this.sources.clear(),this.disposed=!0}}export{J as RuleSandbox};
