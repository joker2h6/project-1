"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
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

// src/studio/player/steam/steam-shell-runtime.ts
var steam_shell_runtime_exports = {};
__export(steam_shell_runtime_exports, {
  attachMacSteamOverlay: () => attachMacSteamOverlay,
  initializeSteamShellRuntime: () => initializeSteamShellRuntime,
  startWithSteamOverlay: () => startWithSteamOverlay
});
module.exports = __toCommonJS(steam_shell_runtime_exports);
var import_node_fs4 = __toESM(require("node:fs"));
var import_node_path5 = __toESM(require("node:path"));
var import_node_module2 = require("node:module");

// src/studio/shared/steam-config.ts
var DEFAULT_STEAM_CONFIG = {
  enabled: false,
  appId: ""
};
function normalizeSteamConfig(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ...DEFAULT_STEAM_CONFIG };
  }
  const config = value;
  return {
    enabled: config.enabled === true,
    appId: typeof config.appId === "string" ? config.appId.trim() : "",
    // Preserve the shape of legacy project configs; all new capabilities are opt-in.
    ...Object.fromEntries(["cloud", "overlay", "screenshots", "tools"].filter((key) => typeof config[key] === "boolean").map((key) => [key, config[key]]))
  };
}
function getSteamConfigError(value) {
  const config = normalizeSteamConfig(value);
  if (!config.enabled) return void 0;
  const appId = Number(config.appId);
  if (!/^[0-9]+$/.test(config.appId) || !Number.isSafeInteger(appId) || appId < 1 || appId > 4294967295) {
    return "Steam App ID \u5FC5\u987B\u662F 1 \u5230 4294967295 \u4E4B\u95F4\u7684\u6574\u6570";
  }
  return void 0;
}

// src/studio/shared/steam-native-files.ts
function getSteamNativeLayout(platform, arch) {
  if (platform === "win32" && arch === "x64") {
    return {
      directory: "win64",
      bindingFile: "steamworksjs.win32-x64-msvc.node",
      apiLibraryFile: "steam_api64.dll"
    };
  }
  if (platform === "darwin" && (arch === "x64" || arch === "arm64")) {
    return {
      directory: "osx",
      bindingFile: `steamworksjs.darwin-${arch}.node`,
      apiLibraryFile: "libsteam_api.dylib"
    };
  }
  if (platform === "linux" && arch === "x64") {
    return {
      directory: "linux64",
      bindingFile: "steamworksjs.linux-x64-gnu.node",
      apiLibraryFile: "libsteam_api.so"
    };
  }
  return null;
}

// src/studio/player/steam/steam-runtime.ts
var import_node_fs2 = __toESM(require("node:fs"));
var import_node_path3 = __toESM(require("node:path"));

// src/studio/player/steam/steam-features.ts
var import_node_path2 = __toESM(require("node:path"));

// src/studio/player/steam/steam-cloud.ts
var import_node_fs = __toESM(require("node:fs"));
var import_node_path = __toESM(require("node:path"));
var import_node_crypto = require("node:crypto");

// src/engine/common/modules/encrypt.ts
var import_crypto = __toESM(require("crypto"));
var AES_KEY_START = new TextEncoder().encode("A69ryp0Wm4nA4d8fG2o250lo7");
var ALGORITHM = "aes-256-cbc";
var avgEncrypt = (plainData) => {
  const iv = import_crypto.default.randomBytes(16);
  const keyEnd = import_crypto.default.randomBytes(32 - AES_KEY_START.length);
  const aesKey = new Uint8Array(32);
  aesKey.set(AES_KEY_START, 0);
  aesKey.set(new Uint8Array(keyEnd.buffer, keyEnd.byteOffset, keyEnd.length), AES_KEY_START.length);
  const cipher = import_crypto.default.createCipheriv(ALGORITHM, aesKey, iv);
  const plainText = JSON.stringify(plainData);
  let encryted = cipher.update(plainText, "utf-8", "hex");
  encryted += cipher.final("hex");
  return Buffer.from(`${iv.toString("base64")}~${encryted}~${keyEnd.toString("base64")}`).toString("base64");
};
var avgDecrypt = (cipherText) => {
  const formatData = Buffer.from(cipherText, "base64").toString().split("~");
  const iv = Buffer.from(formatData[0], "base64");
  const keyEnd = Buffer.from(formatData[2], "base64");
  const aesKey = new Uint8Array(32);
  aesKey.set(AES_KEY_START, 0);
  aesKey.set(new Uint8Array(keyEnd.buffer, keyEnd.byteOffset, keyEnd.length), AES_KEY_START.length);
  const encryted = Buffer.from(formatData[1], "hex");
  const decipher = import_crypto.default.createDecipheriv(ALGORITHM, aesKey, iv);
  let decrypted = decipher.update(encryted, "hex", "utf-8");
  decrypted += decipher.final("utf-8");
  return JSON.parse(decrypted);
};

// src/studio/player/steam/steam-cloud.ts
var MAX_BYTES = 64 * 1024 * 1024;
var MAX_FILES = 1024;
var DB_FILE = "AVGPLUS_ENGINE_COMMON_DB.json";
var SETTINGS = "AVGPLUS_ENGINE_GAME_SETTINGS_TABLE";
var TABLES = ["AVGPLUS_ENGINE_READ_CONTENT_TABLE", "AVGPLUS_ENGINE_GALLERY_DATA_TABLE", "shared_profile"];
var hash = (text2) => text2 === void 0 ? null : (0, import_node_crypto.createHash)("sha256").update(text2).digest("hex");
function assertSteamDataPath(root, filename) {
  root = import_node_path.default.resolve(root);
  filename = import_node_path.default.resolve(filename);
  const relative = import_node_path.default.relative(root, filename);
  if (relative === ".." || relative.startsWith(`..${import_node_path.default.sep}`) || import_node_path.default.isAbsolute(relative)) throw new Error("steam-cloud-path-invalid");
  let cursor = root;
  for (const candidate of [root, ...relative.split(import_node_path.default.sep).filter(Boolean).map((part) => {
    cursor = import_node_path.default.join(cursor, part);
    return cursor;
  })]) {
    try {
      if (import_node_fs.default.lstatSync(candidate).isSymbolicLink()) throw new Error("steam-cloud-symlink");
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  return filename;
}
function writeSteamJson(file, value) {
  import_node_fs.default.mkdirSync(import_node_path.default.dirname(file), { recursive: true, mode: 448 });
  const temporary = `${file}.${(0, import_node_crypto.randomUUID)()}.tmp`;
  try {
    import_node_fs.default.writeFileSync(temporary, JSON.stringify(value), { mode: 384 });
    import_node_fs.default.renameSync(temporary, file);
  } finally {
    import_node_fs.default.rmSync(temporary, { force: true });
  }
}
function createSteamCloud(options) {
  if (!/^[1-9]\d{0,19}$/.test(options.steamId) || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(options.gameId) || options.gameId.endsWith(".") || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(options.gameId)) {
    throw new Error("steam-storage-identity-invalid");
  }
  const namespace = `g-v1-${hash(options.gameId)}`;
  const relativeRoot = `./steam-data/${options.appId}/${options.steamId}/game_data`;
  const root = import_node_path.default.resolve(options.gameUserDataPath, relativeRoot);
  const bookkeeping = import_node_path.default.join(import_node_path.default.dirname(root), namespace);
  const ledgerFile = import_node_path.default.join(bookkeeping, "cloud-ledger.json");
  const importFile = import_node_path.default.join(bookkeeping, "import-local-next-launch.json");
  const remoteName = `avg-${namespace}-snapshot-v1.json`;
  const db = `games/${namespace}/db/${DB_FILE}`;
  const profile = `profile/${options.gameId}/shared.save`;
  const saves = `games/${namespace}/saves/`;
  let status = "idle";
  let message;
  let lastSync;
  let conflicts = [];
  let ledger = { version: 1, hashes: {}, resolutions: {} };
  let ledgerValid = true;
  const metadata = (name) => assertSteamDataPath(options.gameUserDataPath, import_node_path.default.join(bookkeeping, name));
  try {
    metadata("cloud-ledger.json");
    if (import_node_fs.default.existsSync(ledgerFile)) {
      if (import_node_fs.default.statSync(ledgerFile).size > 1024 * 1024) throw new Error("large ledger");
      const data = JSON.parse(import_node_fs.default.readFileSync(ledgerFile, "utf8"));
      if (data.version !== 1 || !data.hashes || typeof data.hashes !== "object" || Array.isArray(data.hashes) || !data.resolutions || typeof data.resolutions !== "object" || Array.isArray(data.resolutions) || Object.keys(data.hashes).length > MAX_FILES || Object.keys(data.resolutions).length > MAX_FILES || Object.entries(data.hashes).some(([key, value]) => !allowed(key) || typeof value !== "string" || !/^[a-f0-9]{64}$/.test(value)) || Object.entries(data.resolutions).some(([key, value]) => {
        const resolution = value;
        return !allowed(key) || !resolution || !["local", "remote"].includes(resolution.choice) || !(resolution.remoteHash === null || typeof resolution.remoteHash === "string" && /^[a-f0-9]{64}$/.test(resolution.remoteHash));
      })) throw new Error("invalid ledger");
      ledger = data;
    }
  } catch {
    ledgerValid = false;
    status = "failed";
    message = "steam-cloud-ledger-invalid";
  }
  function allowed(file) {
    return file === db || file === profile || file.startsWith(saves) && /^[A-Za-z0-9_-][A-Za-z0-9._-]{0,127}\.save$/.test(file.slice(saves.length)) && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(file.slice(saves.length));
  }
  function safeFile(base, file) {
    if (!allowed(file)) throw new Error("steam-cloud-file-invalid");
    return assertSteamDataPath(options.gameUserDataPath, import_node_path.default.join(base, file));
  }
  function cloudDb(text2) {
    const data = avgDecrypt(text2);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("steam-cloud-database-invalid");
    return JSON.stringify(Object.fromEntries(TABLES.map((key) => {
      if (data[key] !== void 0 && !Array.isArray(data[key])) throw new Error("steam-cloud-database-invalid");
      return [key, data[key] ?? []];
    })));
  }
  function localFiles(base = root) {
    const files = /* @__PURE__ */ Object.create(null);
    const directory = safeFile(base, `${saves}probe.save`);
    const names = import_node_fs.default.existsSync(import_node_path.default.dirname(directory)) ? import_node_fs.default.readdirSync(import_node_path.default.dirname(directory)) : [];
    if (names.length > MAX_FILES) throw new Error("steam-cloud-too-large");
    let bytes = 0;
    for (const file of [db, profile, ...names.map((name) => saves + name).filter(allowed)]) {
      const filename = safeFile(base, file);
      if (!import_node_fs.default.existsSync(filename)) continue;
      const stat = import_node_fs.default.lstatSync(filename);
      if (!stat.isFile() || stat.size > MAX_BYTES || (bytes += stat.size) > MAX_BYTES) throw new Error("steam-cloud-too-large");
      const content = import_node_fs.default.readFileSync(filename, "utf8");
      files[file] = file === db ? cloudDb(content) : content;
    }
    return files;
  }
  function readRemote(cloud) {
    if (!cloud.fileExists(remoteName)) {
      if (Object.keys(ledger.hashes).length) throw new Error("steam-cloud-snapshot-missing");
      return { version: 1, appId: options.appId, steamId: options.steamId, gameId: options.gameId, files: {} };
    }
    const contents = cloud.readFile(remoteName);
    if (typeof contents !== "string" || Buffer.byteLength(contents) > MAX_BYTES) throw new Error("steam-cloud-too-large");
    const data = JSON.parse(contents);
    if (data.version !== 1 || data.appId !== options.appId || data.steamId !== options.steamId || data.gameId !== options.gameId || !data.files || typeof data.files !== "object" || Array.isArray(data.files) || Object.keys(data.files).length > MAX_FILES || Object.entries(data.files).some(([file, content]) => !allowed(file) || typeof content !== "string")) throw new Error("steam-cloud-snapshot-invalid");
    return data;
  }
  function apply(file, content) {
    const filename = safeFile(root, file);
    if (content === void 0 && file === db && import_node_fs.default.existsSync(filename)) content = JSON.stringify(Object.fromEntries(TABLES.map((key) => [key, []])));
    if (content === void 0) {
      import_node_fs.default.rmSync(filename, { force: true });
      return;
    }
    if (file === db) {
      const remote = JSON.parse(content);
      if (!remote || typeof remote !== "object" || TABLES.some((key) => !Array.isArray(remote[key]))) throw new Error("steam-cloud-database-invalid");
      const previous = import_node_fs.default.existsSync(filename) ? avgDecrypt(import_node_fs.default.readFileSync(filename, "utf8")) : {};
      content = avgEncrypt({ ...previous, ...Object.fromEntries(TABLES.map((key) => [key, remote[key]])), [SETTINGS]: previous[SETTINGS] ?? [] });
    }
    import_node_fs.default.mkdirSync(import_node_path.default.dirname(filename), { recursive: true, mode: 448 });
    const temporary = `${filename}.${(0, import_node_crypto.randomUUID)()}.tmp`;
    try {
      import_node_fs.default.writeFileSync(temporary, content, { mode: 384 });
      import_node_fs.default.renameSync(temporary, filename);
    } finally {
      import_node_fs.default.rmSync(temporary, { force: true });
    }
  }
  function sync(restore = false) {
    if (!ledgerValid) return getState();
    try {
      metadata("cloud-ledger.json");
      metadata("import-local-next-launch.json");
      if (restore && import_node_fs.default.existsSync(importFile)) {
        if (import_node_fs.default.statSync(importFile).size > 1024) throw new Error("steam-cloud-import-invalid");
        const pending = JSON.parse(import_node_fs.default.readFileSync(importFile, "utf8"));
        const original = localFiles(importRoot(pending.source ?? "legacy"));
        const existing = localFiles();
        for (const [file, content2] of Object.entries(original)) {
          if (!Object.prototype.hasOwnProperty.call(existing, file)) apply(file, content2);
          else if (file === db) {
            const current = JSON.parse(existing[file]);
            const source = JSON.parse(content2);
            for (const key of TABLES) if (current[key].length === 0) current[key] = source[key];
            apply(file, JSON.stringify(current));
          }
        }
        import_node_fs.default.rmSync(importFile);
      }
      const cloud = options.getCloud();
      if (!cloud || !cloud.isEnabledForAccount() || !cloud.isEnabledForApp()) {
        status = "unavailable";
        return getState();
      }
      const remote = readRemote(cloud);
      if (remote.files[db]) {
        const data = JSON.parse(remote.files[db]);
        if (!data || typeof data !== "object" || TABLES.some((key) => !Array.isArray(data[key]))) throw new Error("steam-cloud-database-invalid");
      }
      const local = localFiles();
      const merged = { ...remote.files };
      const nextHashes = {};
      conflicts = [];
      const changes = [];
      for (const file of /* @__PURE__ */ new Set([...Object.keys(local), ...Object.keys(remote.files), ...Object.keys(ledger.hashes)])) {
        const l = hash(local[file]), r = hash(remote.files[file]), base = ledger.hashes[file] ?? null;
        const resolution = ledger.resolutions[file];
        let winner = local[file];
        if (l === r) {
        } else if (resolution?.remoteHash === r && resolution.choice === "local") {
        } else if (restore && (resolution?.remoteHash === r && resolution.choice === "remote" || l === base)) {
          winner = remote.files[file];
          changes.push([file, winner]);
        } else if (r !== base || resolution?.choice === "remote" && !restore) {
          conflicts.push(file);
          continue;
        }
        if (winner === void 0) delete merged[file];
        else {
          merged[file] = winner;
          nextHashes[file] = hash(winner);
        }
      }
      if (conflicts.length) {
        writeSteamJson(metadata("conflict-local.json"), { ...remote, files: local });
        writeSteamJson(metadata("conflict-remote.json"), remote);
        status = "conflict";
        return getState();
      }
      const content = JSON.stringify({ ...remote, files: merged });
      if (Buffer.byteLength(content) > MAX_BYTES) throw new Error("steam-cloud-too-large");
      for (const [file] of changes) safeFile(root, file);
      if (changes.length) writeSteamJson(metadata("before-restore-local.json"), { ...remote, files: local });
      if (JSON.stringify(merged) !== JSON.stringify(remote.files) && !cloud.writeFile(remoteName, content)) throw new Error("steam-cloud-write-failed");
      for (const [file, value] of changes) apply(file, value);
      ledger = { version: 1, hashes: nextHashes, resolutions: {} };
      writeSteamJson(metadata("cloud-ledger.json"), ledger);
      status = "synced";
      message = void 0;
      lastSync = (/* @__PURE__ */ new Date()).toISOString();
    } catch (error) {
      status = "failed";
      message = error instanceof Error ? error.message : "steam-cloud-failed";
    }
    return getState();
  }
  function resolve(file, choice) {
    if (!conflicts.includes(file) || !allowed(file) || !["local", "remote"].includes(choice)) throw new Error("steam-cloud-conflict-invalid");
    const saved = JSON.parse(import_node_fs.default.readFileSync(metadata("conflict-remote.json"), "utf8"));
    ledger.resolutions[file] = { choice, remoteHash: hash(saved.files[file]) };
    writeSteamJson(metadata("cloud-ledger.json"), ledger);
    return { restartRequired: choice === "remote", ...sync(false) };
  }
  function importRoot(source) {
    if (source !== "legacy" && source !== "offline") throw new Error("steam-cloud-import-invalid");
    return source === "offline" ? import_node_path.default.join(options.gameUserDataPath, "steam-data", String(options.appId), "offline", "game_data") : import_node_path.default.join(options.gameUserDataPath, "game_data");
  }
  function importLocal(source = "legacy") {
    if (!ledgerValid) throw new Error("steam-cloud-ledger-invalid");
    const original = localFiles(importRoot(source));
    writeSteamJson(metadata("import-local-next-launch.json"), { requested: true, source });
    return { files: Object.keys(original).length, restartRequired: true };
  }
  function getState() {
    return { enabled: true, status, conflicts: [...conflicts], lastSync, message };
  }
  return { relativeRoot, sync, resolve, importLocal, getState };
}

// src/studio/player/steam/steam-features.ts
var validName = (value, max = 128) => typeof value === "string" && value.trim() === value && value.length > 0 && value.length <= max && !/[\u0000-\u001f\u007f]/.test(value);
var validInt = (value) => typeof value === "number" && Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;
var validAppId = (value) => typeof value === "number" && Number.isInteger(value) && value > 0 && value <= 4294967295;
var text = (value) => typeof value === "string" ? value : "";
function achievementInfo(raw) {
  const entry = raw;
  if (!entry || typeof entry !== "object" || !validName(entry.apiName)) return null;
  const unlocked = entry.unlocked === true;
  const seconds = Number(entry.unlockTime);
  return {
    apiName: entry.apiName,
    name: text(entry.name),
    description: text(entry.description),
    hidden: entry.hidden === true,
    unlocked,
    ...unlocked && Number.isInteger(seconds) && seconds > 0 ? { unlockTime: seconds * 1e3 } : {}
  };
}
function createSteamFeatures(options) {
  let extras;
  let extrasTried = false;
  let disposed = false;
  let cloud;
  let storageAccount;
  let storageRoot;
  let initializedStorage = false;
  let overlayActive = false;
  let lastScreenshot = 0;
  const presenceKeys = /* @__PURE__ */ new Set();
  let statsDirty = false;
  let statsAccount;
  let featureAccount;
  const config = options.config;
  function binding() {
    const current = disposed ? void 0 : options.activeBinding();
    if (!current) throw new Error("steam-unavailable");
    const account = options.state().steamId;
    if (featureAccount && featureAccount !== account) throw new Error("steam-account-changed-restart-required");
    featureAccount = account;
    return current;
  }
  function native() {
    binding();
    if (!extrasTried) {
      extrasTried = true;
      try {
        extras = options.loadExtras?.();
      } catch {
      }
    }
    return extras;
  }
  function prepareStorage() {
    if (initializedStorage) return { gameDataDir: storageRoot };
    if (!config?.cloud) {
      initializedStorage = true;
      return {};
    }
    const current = options.activeBinding();
    storageAccount = current ? options.state().steamId : void 0;
    if (!storageAccount) {
      storageRoot = `./steam-data/${options.state().appId}/offline/game_data`;
      assertSteamDataPath(options.gameUserDataPath, import_node_path2.default.resolve(options.gameUserDataPath, storageRoot));
      initializedStorage = true;
      return { gameDataDir: storageRoot, offline: true };
    }
    binding();
    if (!options.gameId) throw new Error("steam-game-id-invalid");
    cloud = createSteamCloud({
      gameUserDataPath: options.gameUserDataPath,
      appId: options.state().appId,
      steamId: storageAccount,
      gameId: options.gameId,
      getCloud: () => {
        const active = options.activeBinding();
        return active && options.state().steamId === storageAccount ? active.cloud : void 0;
      }
    });
    storageRoot = cloud.relativeRoot;
    assertSteamDataPath(options.gameUserDataPath, import_node_path2.default.resolve(options.gameUserDataPath, storageRoot));
    cloud.sync(true);
    initializedStorage = true;
    return { gameDataDir: storageRoot };
  }
  function diagnostics() {
    const current = options.activeBinding();
    let playerName, language, overlayEnabled = false;
    try {
      playerName = current?.localplayer.getName?.();
      language = current?.apps?.currentGameLanguage();
      overlayEnabled = native()?.isOverlayEnabled() ?? false;
    } catch {
    }
    const changedAccount = featureAccount && options.state().steamId && featureAccount !== options.state().steamId;
    return {
      ...options.state(),
      ...changedAccount ? { status: "unavailable", message: "steam-account-changed-restart-required" } : {},
      playerName,
      language,
      nativeExtras: Boolean(extras),
      overlayEnabled,
      overlayActive,
      cloud: cloud?.getState() ?? { enabled: config?.cloud === true, status: config?.cloud ? "unavailable" : "disabled", conflicts: [] }
    };
  }
  async function request(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw) || typeof raw.type !== "string") return { status: "invalid" };
    const request2 = raw;
    if (options.state().status === "disabled") return { status: "disabled" };
    try {
      if (request2.type === "diagnostics") return { status: "ok", data: diagnostics() };
      if (request2.type === "reconnect") {
        options.reconnect();
        extrasTried = Boolean(extras);
        return { status: "ok", data: diagnostics() };
      }
      if (request2.type === "storage.prepare") return { status: "ok", data: prepareStorage() };
      const current = binding();
      let data;
      switch (request2.type) {
        case "presence.set": {
          if (!validName(request2.key, 63) || Buffer.byteLength(request2.key) > 63 || typeof request2.value !== "string" || Buffer.byteLength(request2.value) > 255 || /\0/.test(request2.value)) return { status: "invalid" };
          if (!current.localplayer.setRichPresence) throw new Error("steam-presence-unavailable");
          if (!presenceKeys.has(request2.key) && presenceKeys.size >= 20) return { status: "invalid", message: "steam-presence-too-many-keys" };
          current.localplayer.setRichPresence(request2.key, request2.value || null);
          if (request2.value) presenceKeys.add(request2.key);
          else presenceKeys.delete(request2.key);
          break;
        }
        case "presence.clear":
          for (const key of presenceKeys) current.localplayer.setRichPresence?.(key, null);
          presenceKeys.clear();
          break;
        case "stat.get":
        case "stat.set":
        case "stat.add": {
          if (!validName(request2.name) || request2.type !== "stat.get" && !validInt(request2.value)) return { status: "invalid" };
          if (!current.stats) throw new Error("steam-stats-unavailable");
          if (request2.type === "stat.get") {
            data = current.stats.getInt(request2.name);
            if (data === null) throw new Error("steam-stat-not-ready");
          } else {
            const old = request2.type === "stat.add" ? current.stats.getInt(request2.name) : 0;
            if (old === null) throw new Error("steam-stat-not-ready");
            const value = request2.type === "stat.add" ? old + request2.value : request2.value;
            if (!validInt(value)) return { status: "invalid" };
            if (!current.stats.setInt(request2.name, value)) throw new Error("steam-stat-not-accepted");
            statsAccount = options.state().steamId;
            statsDirty = !current.stats.store();
            data = value;
            if (statsDirty) return { status: "failed", data, message: "steam-stat-store-pending" };
          }
          break;
        }
        case "achievement.progress": {
          if (!validName(request2.name) || !Number.isInteger(request2.current) || !Number.isInteger(request2.maximum) || request2.current < 0 || request2.current >= request2.maximum || request2.maximum > 4294967295) return { status: "invalid" };
          if (!native()?.achievementProgress(request2.name, request2.current, request2.maximum)) throw new Error("steam-progress-not-accepted");
          break;
        }
        case "achievement.list": {
          const list = native()?.achievements?.();
          if (!Array.isArray(list)) throw new Error("steam-achievement-list-unavailable");
          data = list.map(achievementInfo).filter((entry) => entry !== null);
          break;
        }
        case "dlc.get":
          if (!validAppId(request2.appId)) return { status: "invalid" };
          if (!current.apps) throw new Error("steam-dlc-unavailable");
          data = { owned: current.apps.isSubscribedApp(request2.appId), installed: current.apps.isDlcInstalled(request2.appId) };
          break;
        case "overlay.open": {
          if (!config?.overlay || !current.overlay || !native()?.isOverlayEnabled()) throw new Error("steam-overlay-unavailable");
          if (request2.target === "store") {
            const appId = request2.appId ?? options.state().appId;
            if (!validAppId(appId)) return { status: "invalid" };
            current.overlay.activateToStore(appId, 0);
          } else if (["friends", "community", "achievements"].includes(request2.target)) current.overlay.activateDialog({ friends: 0, community: 1, achievements: 6 }[request2.target]);
          else return { status: "invalid" };
          break;
        }
        case "screenshot": {
          if (!config?.screenshots || !config.overlay || !options.captureScreenshot || !native()?.isOverlayEnabled()) throw new Error("steam-screenshot-unavailable");
          if (request2.caption !== void 0 && (typeof request2.caption !== "string" || Buffer.byteLength(request2.caption) > 1024 || /\0/.test(request2.caption))) return { status: "invalid" };
          if (Date.now() - lastScreenshot < 1e3) throw new Error("steam-screenshot-busy");
          lastScreenshot = Date.now();
          const steamId = options.state().steamId;
          const capture = await options.captureScreenshot();
          binding();
          if (steamId !== options.state().steamId) throw new Error("steam-account-changed-restart-required");
          const handle = native().screenshot(capture.filename, capture.width, capture.height, request2.caption ?? "");
          if (!handle) throw new Error("steam-screenshot-not-accepted");
          data = { handle };
          break;
        }
        case "cloud.sync":
        case "cloud.import-local":
        case "cloud.resolve":
          if (!cloud || options.state().steamId !== storageAccount) throw new Error("steam-cloud-account-unavailable");
          if (request2.type === "cloud.sync") data = cloud.sync(false);
          else if (request2.type === "cloud.import-local") data = cloud.importLocal(request2.source);
          else data = cloud.resolve(request2.file, request2.choice);
          break;
        default:
          return { status: "invalid" };
      }
      return { status: "ok", ...data === void 0 ? {} : { data } };
    } catch (error) {
      return { status: options.state().status === "ready" ? "failed" : "unavailable", message: error instanceof Error ? error.message : "steam-request-failed" };
    }
  }
  function poll() {
    if (disposed || !config?.overlay) return;
    try {
      const active = native()?.pollOverlay();
      if (typeof active === "boolean" && active !== overlayActive) {
        overlayActive = active;
        options.onOverlay?.(active);
      }
    } catch {
    }
  }
  function flush() {
    if (disposed) return;
    try {
      const current = options.activeBinding();
      if (statsDirty && current?.stats && options.state().steamId === statsAccount) statsDirty = !current.stats.store();
      if (cloud) cloud.sync(false);
    } catch {
    }
  }
  function dispose() {
    if (disposed) return;
    flush();
    try {
      const current = binding();
      for (const key of presenceKeys) current.localplayer.setRichPresence?.(key, null);
    } catch {
    }
    try {
      extras?.dispose();
    } catch {
    }
    disposed = true;
    options.onOverlay?.(false);
  }
  return { request, poll, flush, dispose };
}

// src/studio/player/steam/steam-runtime.ts
var MAX_QUEUE_ENTRIES = 4096;
var MAX_QUEUE_BYTES = 1024 * 1024;
function validApiName(value) {
  return typeof value === "string" && value.length > 0 && value.length <= 128 && value.trim() === value && !/[\u0000-\u001f\u007f]/.test(value);
}
function validSteamId(value) {
  if (typeof value !== "string" || !/^[1-9]\d{0,19}$/.test(value)) return false;
  return BigInt(value) <= 18446744073709551615n;
}
function createSteamRuntime(options) {
  const accounts = /* @__PURE__ */ new Map();
  let binding;
  let initialized = false;
  let disposed = false;
  let callbacksFailed = false;
  let callbackTimer;
  let retryTimer;
  let state = {
    status: options.enabled ? "unavailable" : "disabled",
    appId: options.appId,
    pendingCount: 0
  };
  const features = createSteamFeatures({
    ...options,
    state: getState,
    activeBinding: () => activeAccount() ? binding : void 0,
    reconnect: () => {
      if (initialized && callbacksFailed) {
        updateState(void 0, "steam-restart-required");
        return getState();
      }
      return init();
    }
  });
  function warn(message, error) {
    try {
      options.logger?.warn(`[Steam] ${message}`, error);
    } catch {
    }
  }
  function queueFile(steamId) {
    return import_node_path3.default.join(options.gameUserDataPath, "steam", `${options.appId}-${steamId}.json`);
  }
  function loadQueue(steamId) {
    const existing = accounts.get(steamId);
    if (existing) return existing;
    const account = {
      steamId,
      records: /* @__PURE__ */ new Map(),
      acceptedThisSession: /* @__PURE__ */ new Set(),
      writable: true
    };
    accounts.set(steamId, account);
    try {
      const filename = queueFile(steamId);
      if (import_node_fs2.default.statSync(filename).size > MAX_QUEUE_BYTES) throw new Error("Steam queue is too large");
      const data = JSON.parse(import_node_fs2.default.readFileSync(filename, "utf8"));
      if (data.version !== 1 || data.appId !== options.appId || data.steamId !== steamId || !Array.isArray(data.achievements) || data.achievements.length > MAX_QUEUE_ENTRIES) {
        throw new Error("Invalid Steam queue identity or format");
      }
      for (const entry of data.achievements) {
        if (!entry || !validApiName(entry.apiName) || entry.state !== "pending" && entry.state !== "accepted") {
          throw new Error("Invalid Steam queue achievement");
        }
      }
      for (const entry of data.achievements) account.records.set(entry.apiName, entry.state);
    } catch (error) {
      if (error.code !== "ENOENT") {
        account.writable = false;
        warn("Could not read achievement queue; preserving the original file", error);
      }
    }
    return account;
  }
  function persist(account) {
    if (!account.writable) return false;
    const filename = queueFile(account.steamId);
    const temporary = `${filename}.${process.pid}.tmp`;
    try {
      import_node_fs2.default.mkdirSync(import_node_path3.default.dirname(filename), { recursive: true, mode: 448 });
      import_node_fs2.default.writeFileSync(temporary, JSON.stringify({
        version: 1,
        appId: options.appId,
        steamId: account.steamId,
        achievements: [...account.records].map(([apiName, value]) => ({ apiName, state: value }))
      }), { mode: 384 });
      import_node_fs2.default.renameSync(temporary, filename);
      return true;
    } catch (error) {
      warn("Could not persist achievement queue", error);
      try {
        import_node_fs2.default.unlinkSync(temporary);
      } catch {
      }
      return false;
    }
  }
  function updateState(account, message) {
    state = {
      status: !options.enabled ? "disabled" : account ? "ready" : "unavailable",
      appId: options.appId,
      pendingCount: account ? [...account.records.values()].filter((value) => value === "pending").length : 0,
      ...account ? { steamId: account.steamId } : {},
      ...message ? { message } : {}
    };
  }
  function activeAccount() {
    if (!binding || !initialized || disposed || callbacksFailed) return void 0;
    try {
      if (binding.utils.getAppId() !== options.appId) {
        updateState(void 0, "steam-app-id-mismatch");
        return void 0;
      }
      const rawId = binding.localplayer.getSteamId().steamId64;
      const steamId = typeof rawId === "bigint" ? rawId.toString() : rawId;
      if (!validSteamId(steamId)) {
        updateState(void 0, "steam-user-unavailable");
        return void 0;
      }
      const account = loadQueue(steamId);
      updateState(account);
      return account;
    } catch (error) {
      warn("Could not determine the current Steam account", error);
      updateState(void 0, "steam-user-unavailable");
      return void 0;
    }
  }
  function attempt(account, apiName) {
    if (activeAccount() !== account || !binding) return { status: "unavailable" };
    try {
      if (binding.achievement.activate(apiName)) {
        account.records.set(apiName, "accepted");
        account.acceptedThisSession.add(apiName);
        persist(account);
        updateState(account);
        return { status: "unlocked" };
      }
    } catch (error) {
      warn("Steam did not accept the achievement", error);
    }
    account.records.set(apiName, "pending");
    const saved = persist(account);
    updateState(account);
    return saved ? { status: "queued" } : { status: "failed", message: "steam-queue-write-failed" };
  }
  function reconcileAccepted(account, apiName) {
    if (activeAccount() !== account || !binding) return { status: "unavailable" };
    try {
      if (binding.achievement.isActivated(apiName)) {
        account.records.delete(apiName);
        account.acceptedThisSession.add(apiName);
        persist(account);
        updateState(account);
        return { status: "already-unlocked" };
      }
    } catch (error) {
      warn("Steam achievement state is not ready", error);
    }
    account.records.set(apiName, "pending");
    persist(account);
    return attempt(account, apiName);
  }
  async function retryPending() {
    const account = activeAccount();
    if (!account) return;
    for (const [apiName, recordState] of [...account.records]) {
      if (disposed || activeAccount() !== account) return;
      if (account.acceptedThisSession.has(apiName)) continue;
      if (recordState === "accepted") reconcileAccepted(account, apiName);
      else {
        attempt(account, apiName);
      }
    }
  }
  function init() {
    if (disposed || initialized || !options.enabled) return getState();
    if (!Number.isInteger(options.appId) || options.appId <= 0 || options.appId > 4294967295) {
      updateState(void 0, "steam-app-id-invalid");
      return getState();
    }
    if (!import_node_path3.default.isAbsolute(options.gameUserDataPath)) {
      updateState(void 0, "steam-user-data-path-invalid");
      return getState();
    }
    try {
      const loaded = options.loadBinding();
      loaded.init(options.appId);
      binding = loaded;
      initialized = true;
      activeAccount();
      callbackTimer = setInterval(() => {
        if (!binding || disposed) return;
        try {
          binding.runCallbacks();
          features.poll();
        } catch (error) {
          warn("Steam callback processing failed", error);
          if (callbackTimer) clearInterval(callbackTimer);
          if (retryTimer) clearInterval(retryTimer);
          callbackTimer = void 0;
          retryTimer = void 0;
          callbacksFailed = true;
          updateState(void 0, "steam-callback-failed");
        }
      }, Math.max(16, options.callbackIntervalMs ?? 1e3 / 30));
      callbackTimer.unref?.();
      retryTimer = setInterval(() => {
        void retryPending();
        features.flush();
      }, Math.max(1e3, options.retryIntervalMs ?? 3e4));
      retryTimer.unref?.();
      void retryPending();
    } catch (error) {
      warn("Steam initialization is unavailable; the game will continue", error);
      binding = void 0;
      updateState(void 0, "steam-init-failed");
    }
    return getState();
  }
  async function unlock(apiName) {
    if (!options.enabled) return { status: "disabled" };
    if (!validApiName(apiName)) return { status: "invalid", message: "steam-achievement-api-name-invalid" };
    const account = activeAccount();
    if (!account || !binding) return { status: "unavailable" };
    if (account.acceptedThisSession.has(apiName)) return { status: "already-unlocked" };
    const previous = account.records.get(apiName);
    if (previous === "accepted") return reconcileAccepted(account, apiName);
    if (previous === "pending") {
      return persist(account) ? { status: "queued" } : { status: "failed", message: "steam-queue-write-failed" };
    }
    try {
      if (binding.achievement.isActivated(apiName)) {
        account.acceptedThisSession.add(apiName);
        return { status: "already-unlocked" };
      }
    } catch (error) {
      warn("Steam achievement state is not ready", error);
    }
    if (account.records.size >= MAX_QUEUE_ENTRIES) return { status: "failed", message: "steam-queue-full" };
    account.records.set(apiName, "pending");
    persist(account);
    return attempt(account, apiName);
  }
  function getState() {
    return { ...state };
  }
  function dispose() {
    if (disposed) return;
    features.dispose();
    disposed = true;
    if (callbackTimer) clearInterval(callbackTimer);
    if (retryTimer) clearInterval(retryTimer);
    callbackTimer = void 0;
    retryTimer = void 0;
    for (const account of accounts.values()) {
      if (account.records.size > 0) persist(account);
    }
    try {
      binding?.shutdown?.();
    } catch (error) {
      warn("Steam shutdown failed", error);
    }
    binding = void 0;
    updateState(void 0, options.enabled ? "steam-runtime-disposed" : void 0);
  }
  return { init, getState, unlock, retryPending, request: features.request, flush: features.flush, dispose };
}

// src/studio/player/steam/steam-overlay-macos.ts
var import_node_fs3 = __toESM(require("node:fs"));
var import_node_path4 = __toESM(require("node:path"));
var import_node_child_process = require("node:child_process");
var import_node_module = require("node:module");
var relaunchKey = "AVG_STEAM_OVERLAY_RELAUNCHED";
var readyMessage = "avg-steam-overlay-ready";
function loadOverlay(appDir) {
  return (0, import_node_module.createRequire)(import_node_path4.default.join(appDir, "steam-runtime.cjs"))(import_node_path4.default.join(appDir, "native/steam/steam-overlay.node"));
}
function startWithSteamOverlay(options) {
  const { app, config, start } = options;
  const appId = Number(config.appId);
  if (process.platform !== "darwin" || config.enabled !== true || config.overlay !== true || !Number.isInteger(appId) || appId <= 0 || appId > 4294967295) {
    start();
    return;
  }
  let started = false;
  const fallback = () => {
    if (!started) {
      started = true;
      start();
    }
  };
  try {
    const relaunched = process.env[relaunchKey] === process.execPath;
    if (relaunched) {
      if (process.connected && process.send) process.send(readyMessage);
      fallback();
      return;
    }
    if (loadOverlay(options.appDir).isLoaded()) {
      fallback();
      return;
    }
    const steamRoot = import_node_path4.default.join(app.getPath("appData"), "Steam");
    const library = [
      import_node_path4.default.join(steamRoot, "Steam.AppBundle/Steam/Contents/MacOS/gameoverlayrenderer.dylib"),
      import_node_path4.default.join(steamRoot, "gameoverlayrenderer.dylib")
    ].find((file) => import_node_fs3.default.existsSync(file) && import_node_fs3.default.statSync(file).isFile());
    if (!library) {
      fallback();
      return;
    }
    const libraries = (process.env.DYLD_INSERT_LIBRARIES || "").split(":").filter(Boolean);
    if (!libraries.includes(library)) libraries.push(library);
    const env = {
      ...process.env,
      [relaunchKey]: process.execPath,
      SteamAppId: String(appId),
      // Steam may supply a non-Steam shortcut ID; preserve its overlay session identity.
      SteamGameId: process.env.SteamGameId || String(appId),
      SteamOverlayGameId: process.env.SteamOverlayGameId || process.env.SteamGameId || String(appId),
      DYLD_INSERT_LIBRARIES: libraries.join(":")
    };
    const child = (0, import_node_child_process.spawn)(process.execPath, process.argv.slice(1), { env, detached: true, stdio: ["ignore", "ignore", "ignore", "ipc"] });
    const timer = setTimeout(() => {
      if (started) return;
      child.kill();
      fallback();
    }, 3e4);
    timer.unref?.();
    child.once("error", (error) => {
      clearTimeout(timer);
      console.warn("[Steam] Overlay relaunch unavailable", error);
      fallback();
    });
    child.once("exit", () => {
      clearTimeout(timer);
      fallback();
    });
    child.on("message", (message) => {
      if (message !== readyMessage || started) return;
      started = true;
      clearTimeout(timer);
      if (child.connected) child.disconnect();
      child.unref();
      app.exit(0);
    });
  } catch (error) {
    console.warn("[Steam] Overlay bootstrap unavailable", error);
    fallback();
  }
}
function attachMacSteamOverlay(appDir, win, app) {
  if (process.platform !== "darwin") return false;
  try {
    const native = loadOverlay(appDir);
    if (!native.isLoaded()) return false;
    const contents = win.webContents;
    const backgroundThrottling = contents.getBackgroundThrottling();
    const id = native.attach(win.getNativeWindowHandle());
    const lifecycle = win;
    const events = ["show", "hide", "minimize", "restore"];
    let disposed = false;
    const syncPaused = () => {
      if (disposed) return;
      const paused = win.isDestroyed() || !win.isVisible() || win.isMinimized();
      native.setPaused(id, paused);
      if (!contents.isDestroyed()) contents.setBackgroundThrottling(paused ? backgroundThrottling : false);
    };
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      for (const event of events) lifecycle.removeListener(event, syncPaused);
      win.removeListener("closed", dispose);
      app.removeListener("before-quit", dispose);
      native.detach(id);
      if (!contents.isDestroyed()) contents.setBackgroundThrottling(backgroundThrottling);
    };
    for (const event of events) lifecycle.on(event, syncPaused);
    win.once("closed", dispose);
    app.once("before-quit", dispose);
    syncPaused();
    return true;
  } catch (error) {
    console.warn("[Steam] Metal overlay unavailable", error);
    return false;
  }
}

// src/studio/player/steam/steam-shell-runtime.ts
function initializeSteamShellRuntime(options) {
  const config = JSON.parse(import_node_fs4.default.readFileSync(import_node_path5.default.join(options.appDir, "web", "config.json"), "utf8"));
  const steam = normalizeSteamConfig(config.steam);
  const error = getSteamConfigError(steam);
  if (error) throw new Error(error);
  const runtime = createSteamRuntime({
    enabled: steam.enabled,
    appId: Number(steam.appId),
    config: steam,
    gameId: config.gameId,
    onOverlay: options.onOverlay,
    captureScreenshot: options.captureScreenshot,
    gameUserDataPath: options.gameUserDataPath,
    logger: console,
    loadBinding: () => {
      const layout = getSteamNativeLayout(process.platform, process.arch);
      if (!layout) throw new Error("Unsupported Steam runtime platform");
      const load = (0, import_node_module2.createRequire)(import_node_path5.default.join(options.appDir, "steam-runtime.cjs"));
      return load(import_node_path5.default.join(options.appDir, "native", "steam", layout.bindingFile));
    },
    loadExtras: () => {
      const layout = getSteamNativeLayout(process.platform, process.arch);
      if (!layout) throw new Error("Unsupported Steam runtime platform");
      const load = (0, import_node_module2.createRequire)(import_node_path5.default.join(options.appDir, "steam-runtime.cjs"));
      const root = import_node_path5.default.join(options.appDir, "native", "steam");
      const extras = load(import_node_path5.default.join(root, "steam-extras.node"));
      extras.initialize(import_node_path5.default.join(root, layout.apiLibraryFile));
      return extras;
    }
  });
  const state = runtime.init();
  if (steam.enabled && state.status !== "ready") {
    console.warn("[Steam] Integration unavailable", state.message);
  }
  return runtime;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  attachMacSteamOverlay,
  initializeSteamShellRuntime,
  startWithSteamOverlay
});
