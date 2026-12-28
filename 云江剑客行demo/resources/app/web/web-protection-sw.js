// Native <img>, <video>, CSS fonts, XHR and model subresources still use ordinary
// URLs. Only handle this game's virtual media namespace, never navigations.
const prefix = new URL("__lg__/", self.registration.scope).href;
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  const { request, clientId } = event;
  if (!clientId || request.mode === "navigate" || !request.url.startsWith(prefix)) return;
  if (request.method !== "GET" && request.method !== "HEAD") return;
  event.respondWith(serve(request, clientId));
});

const types = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif",
  webp: "image/webp", avif: "image/avif", svg: "image/svg+xml", bmp: "image/bmp",
  ogg: "audio/ogg", opus: "audio/ogg", wav: "audio/wav", mp3: "audio/mpeg",
  flac: "audio/flac", m4a: "audio/mp4", aac: "audio/aac",
  mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime", webm: "video/webm", ogv: "video/ogg",
  ttf: "font/ttf", otf: "font/otf", woff: "font/woff", woff2: "font/woff2",
  css: "text/css", js: "application/javascript", json: "application/json",
};

async function describe(url, clientId) {
  const client = await self.clients.get(clientId);
  if (!client) return null;
  const { port1, port2 } = new MessageChannel();
  try {
    return await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Media client unavailable")), 15000);
      port1.onmessage = event => {
        clearTimeout(timer);
        resolve(event.data);
      };
      client.postMessage({ type: "lg-media", url }, [port2]);
    });
  } finally {
    port1.close();
  }
}

// Single HTTP byte ranges, including suffix requests made by media decoders.
function rangeOf(value, size) {
  if (!value) return [0, size];
  const match = /^bytes=(\d*)-(\d*)$/i.exec(value);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size, Number(match[2]) + 1) : size;
  return start < end ? [start, end] : null;
}

async function serve(request, clientId) {
  const url = request.url.split("?")[0];
  const info = await describe(url, clientId);
  if (!info) return new Response(null, { status: 404 });
  const { base, key, chunks, stride, size } = info;
  const range = request.headers.get("Range");
  const bounds = rangeOf(range, size);
  if (!bounds) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
  const [start, end] = bounds;
  const headers = new Headers({
    "Content-Type": types[url.split(".").pop().toLowerCase()] || "application/octet-stream",
    "Content-Length": String(end - start),
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store",
  });
  if (range) headers.set("Content-Range", "bytes " + start + "-" + (end - 1) + "/" + size);
  const abort = new AbortController();
  let cursor = start;
  const body = request.method === "HEAD" ? null : new ReadableStream({
    async pull(controller) {
      if (cursor === end) return controller.close();
      const part = Math.floor(cursor / stride);
      const name = chunks[part];
      const response = await fetch(new URL(name, base), { signal: abort.signal, cache: "force-cache" });
      if (!response.ok) throw new Error("Media HTTP " + response.status);
      const bytes = await response.arrayBuffer();
      const data = await crypto.subtle.decrypt({
        name: "AES-GCM", iv: new Uint8Array(bytes, 0, 12),
        additionalData: new TextEncoder().encode(name),
      }, key, new Uint8Array(bytes, 12));
      if (data.byteLength !== Math.min(stride, size - part * stride)) throw new Error("Invalid media length");
      const next = Math.min(end, (part + 1) * stride);
      controller.enqueue(new Uint8Array(data, cursor % stride, next - cursor));
      cursor = next;
      if (cursor === end) controller.close();
    },
    cancel() { abort.abort(); },
  });
  return new Response(body, { status: range ? 206 : 200, headers });
}
