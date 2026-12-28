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

// src/studio/shared/lgpak/lgpak-shell-runtime.ts
var lgpak_shell_runtime_exports = {};
__export(lgpak_shell_runtime_exports, {
  diskFileResponse: () => diskFileResponse,
  fileUrlToPath: () => fileUrlToPath,
  lgpakUrlToLogicalPath: () => lgpakUrlToLogicalPath,
  openLgpakProtocol: () => openLgpakProtocol
});
module.exports = __toCommonJS(lgpak_shell_runtime_exports);
var import_fs3 = __toESM(require("fs"));
var import_path2 = __toESM(require("path"));

// src/studio/shared/lgpak/lgpak-reader.ts
var import_crypto = __toESM(require("crypto"));
var import_fs = __toESM(require("fs"));

// src/studio/shared/lgpak/lgpak-format.ts
var MAGIC = Buffer.from([137, 76, 71, 80, 65, 75, 13, 10]);
var DEFAULT_CHUNK_SIZE = 1024 * 1024;
var SALT_LENGTH = 16;
var NONCE_LENGTH = 12;
var TAG_LENGTH = 16;
var LGPAK_DEBUG_MARKER_PATH = "resources/.letsgal-debug-mode";
var HEADER_FIXED_LENGTH = MAGIC.length + 2 + 2 + SALT_LENGTH + NONCE_LENGTH + TAG_LENGTH + 4;

// src/studio/shared/lgpak/lgpak-reader.ts
var LgpakReader = class _LgpakReader {
  constructor(buf, cek, dataStart, index, salt) {
    this.buf = buf;
    this.cek = cek;
    this.dataStart = dataStart;
    this.index = index;
    this.salt = salt;
  }
  /** 只读出头部的 salt（用于先派生密钥再打开）。 */
  static readSaltSync(filePath) {
    const fd = import_fs.default.openSync(filePath, "r");
    try {
      const head = Buffer.alloc(MAGIC.length + 2 + 2 + SALT_LENGTH);
      import_fs.default.readSync(fd, head, 0, head.length, 0);
      if (!head.subarray(0, MAGIC.length).equals(MAGIC)) {
        throw new Error("lgpak: magic \u4E0D\u7B26\uFF0C\u4E0D\u662F\u5408\u6CD5\u7684 .lgpak \u5BB9\u5668");
      }
      return Buffer.from(head.subarray(MAGIC.length + 4, MAGIC.length + 4 + SALT_LENGTH));
    } finally {
      import_fs.default.closeSync(fd);
    }
  }
  static openSync(filePath, cek) {
    const buf = import_fs.default.readFileSync(filePath);
    return _LgpakReader.fromBuffer(buf, cek);
  }
  static fromBuffer(buf, cek) {
    if (buf.length < MAGIC.length + 4 + SALT_LENGTH + 12 + 16 + 4) {
      throw new Error("lgpak: \u6587\u4EF6\u8FC7\u77ED\uFF0C\u683C\u5F0F\u975E\u6CD5");
    }
    if (!buf.subarray(0, MAGIC.length).equals(MAGIC)) {
      throw new Error("lgpak: magic \u4E0D\u7B26\uFF0C\u4E0D\u662F\u5408\u6CD5\u7684 .lgpak \u5BB9\u5668");
    }
    let p = MAGIC.length + 2 + 2;
    const salt = Buffer.from(buf.subarray(p, p + SALT_LENGTH));
    p += SALT_LENGTH;
    const headerNonce = buf.subarray(p, p + 12);
    p += 12;
    const headerTag = buf.subarray(p, p + 16);
    p += 16;
    const indexLen = buf.readUInt32LE(p);
    p += 4;
    const indexEnc = buf.subarray(p, p + indexLen);
    const dataStart = p + indexLen;
    const dec = import_crypto.default.createDecipheriv("aes-256-gcm", cek, headerNonce);
    dec.setAuthTag(headerTag);
    let indexJson;
    try {
      indexJson = Buffer.concat([dec.update(indexEnc), dec.final()]).toString("utf8");
    } catch (e) {
      throw new Error(`lgpak: \u7D22\u5F15\u89E3\u5BC6\u5931\u8D25\uFF08\u5BC6\u94A5\u9519\u8BEF\u6216\u6587\u4EF6\u635F\u574F\uFF09: ${e.message}`);
    }
    const index = JSON.parse(indexJson);
    const map = /* @__PURE__ */ new Map();
    for (const e of index.entries) map.set(e.pathHash, e);
    return new _LgpakReader(buf, cek, dataStart, map, salt);
  }
  has(pathHash) {
    return this.index.has(pathHash);
  }
  /** 返回明文字节长度；未命中返回 -1。 */
  size(pathHash) {
    const e = this.index.get(pathHash);
    return e ? e.plainLength : -1;
  }
  decryptChunkAt(entry, chunkIdx, clenOffsetInData) {
    const meta = entry.chunks[chunkIdx];
    const start = this.dataStart + entry.offset + clenOffsetInData;
    const cipherWithTag = this.buf.subarray(start, start + meta.clen);
    const body = cipherWithTag.subarray(0, meta.clen - 16);
    const tag = cipherWithTag.subarray(meta.clen - 16);
    const nonce = Buffer.from(meta.nonce, "hex");
    const dec = import_crypto.default.createDecipheriv("aes-256-gcm", this.cek, nonce);
    dec.setAuthTag(tag);
    return Buffer.concat([dec.update(body), dec.final()]);
  }
  /** 整文件解密。 */
  readAll(pathHash) {
    const entry = this.index.get(pathHash);
    if (!entry) throw new Error(`lgpak: \u672A\u627E\u5230\u6761\u76EE ${pathHash}`);
    const parts = [];
    let clenOffset = 0;
    for (let i = 0; i < entry.chunks.length; i++) {
      parts.push(this.decryptChunkAt(entry, i, clenOffset));
      clenOffset += entry.chunks[i].clen;
    }
    return Buffer.concat(parts);
  }
  /**
   * 按明文字节区间 [start, end]（end inclusive，对齐 HTTP Range）随机解密。
   * 只解密覆盖该区间的 chunk。
   */
  readRange(pathHash, start, end) {
    const entry = this.index.get(pathHash);
    if (!entry) throw new Error(`lgpak: \u672A\u627E\u5230\u6761\u76EE ${pathHash}`);
    const total = entry.plainLength;
    if (start < 0 || end < start || start >= total) {
      throw new Error(`lgpak: \u975E\u6CD5\u533A\u95F4 [${start},${end}]\uFF0C\u660E\u6587\u957F\u5EA6 ${total}`);
    }
    const clampedEnd = Math.min(end, total - 1);
    const parts = [];
    let plainCursor = 0;
    let clenOffset = 0;
    for (let i = 0; i < entry.chunks.length; i++) {
      const meta = entry.chunks[i];
      const chunkPlainStart = plainCursor;
      const chunkPlainEnd = plainCursor + meta.plen - 1;
      if (chunkPlainEnd >= start && chunkPlainStart <= clampedEnd) {
        const plain = this.decryptChunkAt(entry, i, clenOffset);
        const sliceStart = Math.max(start - chunkPlainStart, 0);
        const sliceEnd = Math.min(clampedEnd - chunkPlainStart, meta.plen - 1);
        parts.push(plain.subarray(sliceStart, sliceEnd + 1));
      }
      plainCursor += meta.plen;
      clenOffset += meta.clen;
      if (chunkPlainStart > clampedEnd) break;
    }
    return Buffer.concat(parts);
  }
};

// src/studio/shared/lgpak/lgpak-writer.ts
var import_crypto2 = __toESM(require("crypto"));
function hashLogicalPath(logicalPath) {
  return import_crypto2.default.createHash("sha256").update(logicalPath, "utf8").digest("hex").slice(0, 32);
}

// src/studio/shared/lgpak/lgpak-local-response.ts
var import_fs2 = __toESM(require("fs"));
var import_path = __toESM(require("path"));
var MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".mjs": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ogg": "audio/ogg",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".otf": "font/otf"
};
var HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "no-store"
};
function mimeOf(logicalPath) {
  return MIME[import_path.default.extname(logicalPath).toLowerCase()] ?? "application/octet-stream";
}
function parseRange(rangeHeader, size) {
  if (!rangeHeader) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) return null;
  const [, rawStart, rawEnd] = match;
  if (!rawStart && !rawEnd) return null;
  let start;
  let end;
  if (!rawStart) {
    const suffixLength = Number(rawEnd);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) return null;
    start = Math.max(size - suffixLength, 0);
    end = size - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd ? Number(rawEnd) : size - 1;
  }
  if (!Number.isInteger(start) || !Number.isInteger(end)) return null;
  if (start < 0 || end < start || start >= size) return null;
  return { start, end: Math.min(end, size - 1) };
}
function createLgpakResponse(reader, logicalPath, rangeHeader) {
  const pathHash = hashLogicalPath(logicalPath);
  if (!reader.has(pathHash)) {
    return new Response("Not Found", { status: 404 });
  }
  const size = reader.size(pathHash);
  const mime = mimeOf(logicalPath);
  const range = parseRange(rangeHeader, size);
  if (rangeHeader && !range) {
    return new Response(null, {
      status: 416,
      headers: {
        "Accept-Ranges": "bytes",
        "Content-Range": `bytes */${size}`
      }
    });
  }
  if (range) {
    const body2 = reader.readRange(pathHash, range.start, range.end);
    return new Response(body2, {
      status: 206,
      headers: {
        "Accept-Ranges": "bytes",
        ...HEADERS,
        "Content-Length": String(range.end - range.start + 1),
        "Content-Range": `bytes ${range.start}-${range.end}/${size}`,
        "Content-Type": mime
      }
    });
  }
  const body = reader.readAll(pathHash);
  return new Response(body, {
    status: 200,
    headers: {
      "Accept-Ranges": "bytes",
      ...HEADERS,
      "Content-Length": String(size),
      "Content-Type": mime
    }
  });
}
function createDiskFileResponse(absPath, rangeHeader) {
  let stat;
  try {
    stat = import_fs2.default.statSync(absPath);
  } catch {
    return new Response("Not Found", { status: 404 });
  }
  if (!stat.isFile()) return new Response("Not Found", { status: 404 });
  const size = stat.size;
  const mime = mimeOf(absPath);
  const range = parseRange(rangeHeader, size);
  if (rangeHeader && !range) {
    return new Response(null, {
      status: 416,
      headers: { "Accept-Ranges": "bytes", "Content-Range": `bytes */${size}` }
    });
  }
  if (range) {
    const buf2 = import_fs2.default.readFileSync(absPath).subarray(range.start, range.end + 1);
    return new Response(buf2, {
      status: 206,
      headers: {
        "Accept-Ranges": "bytes",
        ...HEADERS,
        "Content-Length": String(range.end - range.start + 1),
        "Content-Range": `bytes ${range.start}-${range.end}/${size}`,
        "Content-Type": mime
      }
    });
  }
  const buf = import_fs2.default.readFileSync(absPath);
  return new Response(buf, {
    status: 200,
    headers: {
      "Accept-Ranges": "bytes",
      ...HEADERS,
      "Content-Length": String(size),
      "Content-Type": mime
    }
  });
}

// src/studio/shared/lgpak/lgpak-keying.ts
var import_crypto3 = __toESM(require("crypto"));
var FRAGMENT_A = Buffer.from(
  "3f7c1a9e5d2b8064f1e3a7c90b4d6e82a5f8c1039e7b2d6045a9c3e18f7b0d2c",
  "hex"
);
var FRAGMENT_B = Buffer.from(
  "9b2e5f81c4a7d0362e9f1b8574c6a3d05f28e1b9740c6a3d18e5f2b90c7a4d63",
  "hex"
);
function xorInto(target, other) {
  const out = Buffer.alloc(target.length);
  for (let i = 0; i < target.length; i++) {
    out[i] = target[i] ^ other[i % other.length];
  }
  return out;
}
var KDF_DOMAIN = "lgpak/v1/native";
var KDF_ROUNDS = 4096;
function sha256(...parts) {
  const h = import_crypto3.default.createHash("sha256");
  for (const p of parts) h.update(p);
  return h.digest();
}
function deriveContentKey(input) {
  if (input.salt.length !== SALT_LENGTH) {
    throw new Error(`lgpak-keying: salt \u5FC5\u987B\u4E3A ${SALT_LENGTH} \u5B57\u8282\uFF0C\u5B9E\u9645 ${input.salt.length}`);
  }
  const mixed = xorInto(xorInto(FRAGMENT_A, FRAGMENT_B), input.salt);
  let cur = sha256(mixed, Buffer.from(KDF_DOMAIN, "utf8"));
  for (let r = 0; r < KDF_ROUNDS; r++) {
    cur = sha256(cur);
  }
  return cur;
}

// src/studio/shared/lgpak/lgpak-crypto-backend.ts
var nativeBackend = void 0;
function loadNativeBackend(addonPath) {
  try {
    const mod = require(addonPath);
    if (mod && typeof mod.deriveKey === "function") {
      return { deriveKey: (salt) => mod.deriveKey(salt) };
    }
  } catch {
  }
  return null;
}
function useNativeBackend(backend) {
  nativeBackend = backend;
}
function deriveKeyWithBackend(salt) {
  if (salt.length !== SALT_LENGTH) {
    throw new Error(`lgpak: salt \u5FC5\u987B\u4E3A ${SALT_LENGTH} \u5B57\u8282`);
  }
  if (nativeBackend) {
    return nativeBackend.deriveKey(salt);
  }
  return deriveContentKey({ salt });
}

// src/studio/shared/lgpak/lgpak-shell-runtime.ts
function diskFileResponse(filePath, rangeHeader) {
  return createDiskFileResponse(import_path2.default.resolve(filePath), rangeHeader);
}
function fileUrlToPath(url) {
  const u = new URL(url);
  let p = decodeURIComponent(u.pathname);
  if (/^\/[A-Za-z]:/.test(p)) p = p.slice(1);
  return import_path2.default.normalize(p);
}
function lgpakUrlToLogicalPath(url) {
  const u = new URL(url);
  const joined = `${u.host}${decodeURIComponent(u.pathname)}`;
  return joined.replace(/\/+/g, "/").replace(/^\//, "");
}
function openLgpakProtocol(webDir, containerRel) {
  const platformDir = process.platform === "darwin" ? `darwin-${process.arch}` : process.platform === "win32" ? `win32-${process.arch}` : `linux-${process.arch}`;
  const addonPath = import_path2.default.join(webDir, "..", "native", platformDir, "lgcrypto.node");
  useNativeBackend(loadNativeBackend(addonPath));
  const containerPath = import_path2.default.join(webDir, containerRel);
  const salt = LgpakReader.readSaltSync(containerPath);
  const cek = deriveKeyWithBackend(salt);
  const reader = LgpakReader.openSync(containerPath, cek);
  const webDirResolved = import_path2.default.resolve(webDir);
  return {
    isDebugBuild() {
      return reader.has(hashLogicalPath(LGPAK_DEBUG_MARKER_PATH));
    },
    handle(url, rangeHeader) {
      try {
        const logicalPath = lgpakUrlToLogicalPath(url);
        return createLgpakResponse(reader, logicalPath, rangeHeader);
      } catch (e) {
        return new Response(`lgpak error: ${e.message}`, { status: 404 });
      }
    },
    handleFile(filePath, rangeHeader) {
      const abs = import_path2.default.resolve(filePath);
      const rel = import_path2.default.relative(webDirResolved, abs);
      if (rel.startsWith("..") || import_path2.default.isAbsolute(rel)) return null;
      if (import_fs3.default.existsSync(abs)) {
        return createDiskFileResponse(abs, rangeHeader);
      }
      const logicalPath = rel.split(import_path2.default.sep).join("/");
      try {
        return createLgpakResponse(reader, logicalPath, rangeHeader);
      } catch (e) {
        return new Response(`lgpak error: ${e.message}`, { status: 404 });
      }
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  diskFileResponse,
  fileUrlToPath,
  lgpakUrlToLogicalPath,
  openLgpakProtocol
});
