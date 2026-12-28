// src/studio.tsx
import { useEffect as te, useMemo as P, useRef as Me, useState as N } from "react";
import {
  AutoSettings as Pe,
  Button as j,
  FragmentRefPicker as Re,
  ImagePreview as Le,
  Panel as Fe,
  Row as re,
  Section as ee,
  Select as $e,
  Switch as De,
  Tabs as Ne,
  TextInput as be,
  toast as ae,
  useGallerySources as je,
  useSetting as F,
  useStorySnapshot as Se,
  useStudioLocale as ne
} from "@avg-studio/studio-ui";
import { defaultGallerySources as he, galleryOrderForSources as _e, galleryOrderScope as Ee } from "@avg-studio/sdk";

// src/gallery-catalog.ts
import { defaultGallerySources as xe, galleryCharacterNames as B, gallerySceneSnapshots as ue, sortGalleryEntries as we } from "@avg-studio/sdk";

// src/manifest.ts
var V = {
  id: "avg.internal.default-shell",
  name: "\u9ED8\u8BA4\u6E38\u620F\u58F3",
  description: "\u6807\u9898/\u5B58\u6863/\u5386\u53F2/\u8BBE\u7F6E/\u5DE5\u5177\u680F\u53CA\u5267\u60C5\u9009\u9879\u3001\u6807\u51C6\u8F93\u5165\u3001\u6D88\u606F\u5F39\u5C42\u4E00\u4F53\u7684\u9ED8\u8BA4\u6E38\u620F UI\u3002\u6BCF\u4E2A UI \u5B50\u6A21\u5757\u90FD\u53EF\u5355\u72EC\u66FF\u6362\u3002",
  author: "LetsGal Studio",
  version: "1.0.0",
  // 跟用户扩展同形态:vite build 出 dist/index.mjs,加载方按 manifest.entry 找。
  // 历史上(2026-05 前)这里写的是 "<internal>",当时 default-shell 走 TS
  // 源码直接 import 进 Studio renderer bundle 的路径;2026-05-15 全栈统一后
  // 走真正的 ESM bundle 加载链路,entry 也跟着规范化。
  entry: "dist/index.mjs",
  studioEntry: "dist/studio.mjs",
  // SDK 契约当前停在 1.x(src/sdk/constants.ts 的 SDK_VERSION = "1.0.0");
  // 历史上这里误写成 ">=2.0.0",2026-06 加载时兼容校验落地前理顺为 1.x 声明。
  sdkVersion: ">=1.0.0",
  // 2026-05 Internal Extension Points:DefaultShell 是引擎内置兜底扩展,
  // 不可禁用、不可卸载。仅 avg.internal.* namespace 可声明 builtin: true。
  // 详见 /docs/plans/2026-05-14-internal-extension-points-design.md §5.1
  builtin: !0,
  contributes: {
    dialogueBoxStyles: [
      {
        id: "landing",
        name: "\u9ED8\u8BA4\u5BF9\u8BDD\u6846",
        description: "LetsGal \u7684\u552F\u4E00\u7CFB\u7EDF\u5BF9\u8BDD\u6846\u57FA\u7EBF\u3002\u9879\u76EE\u672A\u9009\u62E9\u5176\u5B83\u6269\u5C55\u6837\u5F0F\u65F6\u4F7F\u7528\u3002",
        visualUI: "dialogue-box",
        dialogueBox: {}
      }
    ]
  }
  // 静态 manifest.actions 字段已在 2026-05 设计中废弃,扩展贡献的 action
  // 通过 onRegister 阶段调 ctx.input.registerAction(...) 注册即可。
};

// src/gallery-catalog.ts
var h = (e) => typeof e == "string" ? e.trim() : "", q = (e) => !!e && typeof e == "object" && !Array.isArray(e), W = (e) => e === !0 || e === "true", se = (e) => e !== !1 && e !== "false", ce = (e) => typeof e == "string" ? JSON.parse(e) : e, de = (e) => e.split(/[\\/]/).pop()?.replace(/\.[^.]+$/, "") || e, Ie = /* @__PURE__ */ new Set(["add-to-gallery", "add-cg-to-gallery", "add-single-cg-to-gallery", "add-music-to-gallery", "add-fragment-to-gallery"]);
function X(e, a = !1) {
  let c = [], s = [], d = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Set(), G = new Map(e.scenes.map((r) => [r.id, r])), t = (r, b, f, l, v, S, p, n) => {
    if (!b) throw new Error("invalid");
    let E = `${r}:${b}`, i = d.get(E);
    if (i)
      i.sources.push(v), !v.automatic && !y.has(E) && (i.title = f), !i.previewLayers?.length && p?.length && (i.previewLayers = p), n !== void 0 && (i.characters = B([...B(i.characters), ...B(n)]).join(", "));
    else {
      let C = { kind: r, entryId: b, title: f, album: l, ...S ? { asset: S } : {}, ...n !== void 0 ? { characters: n } : {}, previewLayers: p, sources: [v] };
      c.push(C), d.set(E, C);
    }
    v.automatic || y.add(E);
  };
  for (let r of e.chapters)
    if (!(!a && W(r.disabled)))
      for (let b of r.fragments) {
        if (!a && W(b.disabled)) continue;
        let f = [...b.blocks].reverse();
        for (; f.length; ) {
          let l = f.pop(), v = l.props ?? {};
          if (!a && W(v.disabled)) continue;
          l.children && f.push(...[...l.children].reverse());
          let S = {
            chapter: r.name,
            fragment: b.name,
            block: l.id ?? l.type ?? "",
            automatic: l.type !== "callExtensionFunction",
            ...l.id ? { location: { chapterId: r.id, fragmentId: b.id, blockId: l.id } } : {}
          };
          try {
            let p = "", n = {};
            if (l.type === "scene" && se(v.autoAddToGallery)) {
              if (p = "add-to-gallery", h(v.galleryMethodTarget) && v.galleryMethodTarget !== `${V.id}/${p}`) throw new Error("custom");
              let i = G.get(h(v.sceneId));
              if (i?.layers.length) n = { scene: i.id, _sceneName: i.name };
              else if (h(v.uri)) n = { scene: `legacy-scene:${l.id || v.uri}`, _sceneName: v.sceneName || v.uri, _previewImage: v.uri };
              else throw new Error("invalid");
            } else if ((l.type === "sound" || l.type === "bgm") && se(v.autoAddToGallery)) {
              if (["SE", "VOCAL"].includes(h(v.soundType))) continue;
              if (p = "add-music-to-gallery", h(v.galleryMethodTarget) && v.galleryMethodTarget !== `${V.id}/${p}`) throw new Error("custom");
              n = { audio: v.uri, title: v.galleryTitle };
            } else if (l.type === "callExtensionFunction") {
              let i = h(v.target);
              if (p = i.slice(i.lastIndexOf("/") + 1), !Ie.has(p)) continue;
              if (i !== `${V.id}/${p}`) throw new Error("custom");
              let C = ce(v.paramsJson || "{}");
              if (!q(C)) throw new Error("invalid");
              for (let k of ["scene", "album", "image", "audio", "fragment", "chapterId", "title", "cover", "characters", "_sceneName", "_cgScenes", "_sceneLayers"]) {
                let o = C[k];
                if (q(o) && o.kind === "var") {
                  if (["title", "characters", "_sceneName", "cover", "_sceneLayers"].includes(k)) continue;
                  throw new Error("dynamic");
                }
                n[k] = q(o) && o.kind === "lit" ? o.value : o;
              }
            } else continue;
            let E = typeof n.characters == "string" ? B(n.characters).join(", ") : void 0;
            if (p === "add-to-gallery") {
              let i = h(n.scene);
              if (!i) throw new Error("invalid");
              let C = h(n.album), k = ue(n._cgScenes), o = !!C || k.length > 0, m = G.get(i)?.layers;
              if (!m?.length && n._sceneLayers)
                try {
                  let A = ce(n._sceneLayers);
                  Array.isArray(A) && (m = A);
                } catch {
                }
              let z = m?.flatMap((A) => q(A) && A.kind !== "particle" && h(A.assetPath) ? [h(A.assetPath)] : []) ?? (h(n._previewImage) ? [h(n._previewImage)] : []);
              t(
                "cg",
                o ? `cg-scene-album:${C || i}` : i,
                h(n.title) || C || h(n._sceneName) || G.get(i)?.name || i,
                o,
                S,
                void 0,
                z,
                E
              );
            } else if (p === "add-cg-to-gallery" || p === "add-single-cg-to-gallery") {
              let i = h(n.image);
              if (!i) throw new Error("invalid");
              let C = p === "add-single-cg-to-gallery" ? "" : h(n.album);
              t("cg", `cg-album:${C || i}`, h(n.title) || C || de(i), !0, S, C ? void 0 : i, [i], E);
            } else if (p === "add-music-to-gallery") {
              let i = h(n.audio);
              t("music", i, h(n.title) || de(i), !1, S, i, h(n.cover) ? [h(n.cover)] : []);
            } else if (p === "add-fragment-to-gallery") {
              let i = h(n.fragment);
              if (!i) throw new Error("invalid");
              let C = h(n.chapterId), k = C ? e.chapters.find((o) => o.id === C) : e.chapters.find((o) => o.fragments.some((m) => m.id === i));
              t(
                "fragment",
                `${k?.id || C || "current"}:${i}`,
                h(n.title) || k?.fragments.find((o) => o.id === i)?.name || i,
                !1,
                S,
                void 0,
                h(n.cover) ? [h(n.cover)] : [],
                E
              );
            }
          } catch (p) {
            let n = p instanceof Error && ["dynamic", "custom"].includes(p.message) ? p.message : "invalid";
            s.push({ reason: n, source: S });
          }
        }
      }
  return { entries: c, issues: s };
}
function K(e, a, c = [], s = {}) {
  let d = new Map(c.filter((r) => r?.entryId).map((r) => [r.entryId, r])), y = e.filter((r) => r.kind === a).map((r) => {
    let b = d.get(r.entryId);
    return {
      ...r,
      ...typeof b?.characters == "string" ? { characters: b.characters } : {},
      ...a === "fragment" && !s.retainMissing ? { placeholder: b?.placeholder === !0 } : {}
    };
  }), G = new Set(y.map((r) => r.entryId)), t = new Map(s.placeholders?.map((r) => [r.entryId, r]));
  for (let r of c) if (r?.entryId && !G.has(r.entryId)) {
    let b = !s.retainMissing && a === "fragment" && r.placeholder !== !1 ? t.get(r.entryId) : void 0;
    if (!s.retainMissing && !b) continue;
    G.add(r.entryId), y.push({
      kind: a,
      title: r.entryId,
      album: !1,
      sources: [],
      ...b,
      ...R(r),
      ...b ? { placeholder: !0 } : {}
    });
  }
  return we(y, c);
}
function ge(e, a, c, s) {
  let d = new Map(K(e, a, c, { placeholders: s }).map((y) => [y.entryId, y]));
  return c.flatMap((y) => {
    let G = d.get(y?.entryId);
    return G ? [{ ...y, ...a === "fragment" ? { placeholder: G.placeholder } : {} }] : [];
  });
}
function pe(e, a, c) {
  let s = e.map(R), d = s.findIndex((G) => G.entryId === a);
  if (d < 0 || !Number.isInteger(c) || c < 0 || c >= s.length) return s;
  let [y] = s.splice(d, 1);
  return s.splice(c, 0, y), s;
}
function R({ entryId: e, asset: a, characters: c, placeholder: s }) {
  return {
    entryId: e,
    ...a ? { asset: a } : {},
    ...typeof c == "string" ? { characters: c } : {},
    ...typeof s == "boolean" ? { placeholder: s } : {}
  };
}
function Q(e, a = !1) {
  return e.chapters.filter((c) => a || !W(c.disabled)).flatMap((c) => c.fragments.filter((s) => a || !W(s.disabled)).map((s) => ({
    ref: { chapterId: c.id, fragmentId: s.id },
    kind: "fragment",
    entryId: `${c.id}:${s.id}`,
    title: `${c.name} / ${s.name}`,
    album: !1,
    sources: []
  })));
}
function me(e, a, c) {
  let s = Object.values(xe(e.kind)), d = /* @__PURE__ */ new Map();
  for (let y of [e.sharedSource, e.slotSource].filter(Boolean)) {
    if (a.unavailableSources.includes(y)) continue;
    let G = s.includes(y) ? c.filter((t) => t.kind === e.kind) : (a.entriesBySource[y] ?? []).flatMap((t) => {
      let r = h(t.entryId);
      if (!r) return [];
      let b = Array.isArray(t.layers) ? t.layers : ue(t.scenes)[0]?.layers, f = h(t.coverImage) || h(t.cover) || h(t.image) || (Array.isArray(t.images) ? h(t.images[0]) : ""), l = b?.flatMap((S) => q(S) && S.kind !== "particle" && h(S.assetPath) ? [h(S.assetPath)] : []) ?? (f ? [f] : []), v = e.kind === "music" && h(t.audioUri) === r ? r : e.kind === "cg" && r === `cg-album:${f}` ? f : void 0;
      return [{
        kind: e.kind,
        entryId: r,
        title: h(t.title) || r,
        album: r.startsWith("cg-album:") || r.startsWith("cg-scene-album:"),
        ...t.characters !== void 0 ? { characters: B(t.characters).join(", ") } : {},
        asset: v,
        previewLayers: l,
        sources: [{ chapter: y, fragment: "", block: r, automatic: !1, dataSource: y }]
      }];
    });
    for (let t of G) d.has(t.entryId) || d.set(t.entryId, t);
  }
  return [...d.values()];
}

// src/gallery-order-i18n.ts
var Ae = {
  close: "Close",
  locate: "Go to script block",
  sourceMissing: "The source block is no longer in the current project.",
  sourceMode: "No saved order: showing source order. Move an entry or apply the order to save.",
  noSources: "No gallery source selected",
  noSourcesHint: "Choose a global or save-slot source in the gallery component to arrange its entries.",
  sourceEmptyHint: "This source has no entries available to arrange yet. Runtime-only entries cannot be arranged in advance.",
  sourceOrder: "Apply source order",
  noGallery: "No gallery component",
  noGalleryHint: "Add this type of gallery component to the interface bound to the Gallery system slot.",
  galleryComponent: "Gallery component",
  sourceFailed: "Gallery sources could not be read. Check the interface and source bindings.",
  title: "Gallery order",
  description: "Arrange each category from position 0. In-game entries keep these positions; locked entries reserve their slots.",
  drag: "Drag to reorder",
  dragHint: "Drag a cover onto another card to move it to that position. With the cover focused, Alt + arrow keys move it one position.",
  noCover: "No cover",
  cg: "CG",
  music: "Music",
  fragment: "Fragments",
  settings: "Other settings",
  position: "Position",
  move: "Move",
  up: "Move up",
  down: "Move down",
  script: "Apply script order",
  reset: "Use unlock order",
  search: "Search title or source",
  empty: "No matching gallery entries",
  loading: "Waiting for project data\u2026",
  cgEmptyTitle: "No CG entries collected yet",
  cgEmptyHint: "Add an Add to gallery command to an enabled script, or enable automatic gallery collection for a scene. Entries will appear here automatically.",
  musicEmptyTitle: "No music entries collected yet",
  musicEmptyHint: "Add an Add music to gallery command to an enabled script, or enable automatic gallery collection for background music. Entries will appear here automatically.",
  fragmentEmptyTitle: "No fragment entries collected yet",
  fragmentEmptyHint: "Add an Add fragment to gallery command to an enabled script and choose a fragment to replay. It will appear here automatically.",
  searchHint: "Try another title or source, or clear the search to show all entries in this category.",
  clearSearch: "Clear search",
  album: "Album",
  single: "Single scene",
  sources: "Sources",
  automatic: "Automatic",
  explicit: "Gallery command",
  missing: "No source found in enabled scripts; saved order retained.",
  issues: "Entries requiring attention",
  dynamic: "A variable determines the entry; its runtime value cannot be collected statically.",
  invalid: "Missing or invalid gallery parameters.",
  custom: "Uses a custom gallery method; it is not part of the default shell.",
  failed: "Could not save the order",
  invalidPosition: "Enter a whole number within the displayed position range.",
  saved: "Gallery order saved",
  mode: "No saved order: showing script order. Apply it or move an entry to save.",
  configured: "Custom order saved; changes apply automatically."
}, $ = {
  "en-US": Ae,
  "zh-CN": {
    close: "\u5173\u95ED",
    locate: "\u5B9A\u4F4D\u5230\u5267\u672C\u5757",
    sourceMissing: "\u5F53\u524D\u5DE5\u7A0B\u4E2D\u5DF2\u627E\u4E0D\u5230\u6B64\u6765\u6E90\u5757\u3002",
    sourceMode: "\u5C1A\u672A\u4FDD\u5B58\u987A\u5E8F\uFF1A\u5F53\u524D\u6309\u6570\u636E\u6E90\u6392\u5217\uFF0C\u5E94\u7528\u6216\u79FB\u52A8\u6761\u76EE\u540E\u751F\u6548\u3002",
    noSources: "\u5C1A\u672A\u9009\u62E9\u9274\u8D4F\u6570\u636E\u6E90",
    noSourcesHint: "\u5728\u9274\u8D4F\u7EC4\u4EF6\u4E2D\u9009\u62E9\u5168\u5C40\u6216\u5B58\u6863\u6570\u636E\u6E90\u540E\uFF0C\u5373\u53EF\u7F16\u6392\u5BF9\u5E94\u6761\u76EE\u3002",
    sourceEmptyHint: "\u5F53\u524D\u6765\u6E90\u8FD8\u6CA1\u6709\u53EF\u7F16\u6392\u7684\u9274\u8D4F\u6761\u76EE\uFF1B\u4EC5\u5728\u6E38\u620F\u8FD0\u884C\u4E2D\u751F\u6210\u7684\u5185\u5BB9\u65E0\u6CD5\u63D0\u524D\u7F16\u6392\u3002",
    sourceOrder: "\u6309\u6570\u636E\u6E90\u987A\u5E8F\u5E94\u7528",
    noGallery: "\u672A\u627E\u5230\u5BF9\u5E94\u9274\u8D4F\u7EC4\u4EF6",
    noGalleryHint: "\u8BF7\u5728\u9274\u8D4F\u7CFB\u7EDF\u69FD\u4F4D\u7ED1\u5B9A\u7684\u754C\u9762\u4E2D\u6DFB\u52A0\u8FD9\u4E00\u7C7B\u9274\u8D4F\u7EC4\u4EF6\u3002",
    galleryComponent: "\u9274\u8D4F\u7EC4\u4EF6",
    sourceFailed: "\u65E0\u6CD5\u8BFB\u53D6\u9274\u8D4F\u6765\u6E90\uFF0C\u8BF7\u68C0\u67E5\u754C\u9762\u4E0E\u6570\u636E\u6E90\u7ED1\u5B9A\u3002",
    title: "\u9274\u8D4F\u987A\u5E8F",
    description: "\u6BCF\u4E2A\u5206\u7C7B\u4ECE\u4F4D\u7F6E 0 \u5F00\u59CB\u7F16\u6392\uFF1B\u6E38\u620F\u6309\u5BF9\u5E94\u4F4D\u7F6E\u663E\u793A\uFF0C\u672A\u89E3\u9501\u6761\u76EE\u4FDD\u7559\u9501\u5B9A\u5360\u4F4D\u3002",
    drag: "\u62D6\u62FD\u5C01\u9762\u6392\u5E8F",
    dragHint: "\u5C06\u5C01\u9762\u62D6\u5230\u53E6\u4E00\u5F20\u5361\u7247\uFF0C\u79FB\u52A8\u5230\u8BE5\u4F4D\u7F6E\uFF1B\u805A\u7126\u5C01\u9762\u540E\u53EF\u7528 Alt + \u65B9\u5411\u952E\u9010\u9879\u79FB\u52A8\u3002",
    noCover: "\u6682\u65E0\u5C01\u9762",
    cg: "CG",
    music: "\u97F3\u4E50",
    fragment: "\u7247\u6BB5",
    settings: "\u5176\u4ED6\u8BBE\u7F6E",
    position: "\u4F4D\u7F6E",
    move: "\u79FB\u52A8",
    up: "\u4E0A\u79FB",
    down: "\u4E0B\u79FB",
    script: "\u6309\u5267\u672C\u987A\u5E8F\u5E94\u7528",
    reset: "\u4F7F\u7528\u89E3\u9501\u987A\u5E8F",
    search: "\u641C\u7D22\u6807\u9898\u6216\u6765\u6E90",
    empty: "\u672A\u627E\u5230\u5339\u914D\u7684\u9274\u8D4F\u6761\u76EE",
    loading: "\u6B63\u5728\u7B49\u5F85\u5DE5\u7A0B\u6570\u636E\u2026",
    cgEmptyTitle: "\u6682\u672A\u6536\u96C6\u5230 CG \u9274\u8D4F",
    cgEmptyHint: "\u5728\u542F\u7528\u7684\u5267\u672C\u4E2D\u6DFB\u52A0\u300C\u52A0\u5165\u9274\u8D4F\u300D\u6307\u4EE4\uFF0C\u6216\u5F00\u542F\u573A\u666F\u7684\u81EA\u52A8\u52A0\u5165\u9274\u8D4F\uFF0C\u6761\u76EE\u4F1A\u81EA\u52A8\u663E\u793A\u5728\u8FD9\u91CC\u3002",
    musicEmptyTitle: "\u6682\u672A\u6536\u96C6\u5230\u97F3\u4E50\u9274\u8D4F",
    musicEmptyHint: "\u5728\u542F\u7528\u7684\u5267\u672C\u4E2D\u6DFB\u52A0\u300C\u52A0\u5165\u97F3\u4E50\u9274\u8D4F\u300D\u6307\u4EE4\uFF0C\u6216\u5F00\u542F\u80CC\u666F\u97F3\u4E50\u7684\u81EA\u52A8\u52A0\u5165\u9274\u8D4F\uFF0C\u6761\u76EE\u4F1A\u81EA\u52A8\u663E\u793A\u5728\u8FD9\u91CC\u3002",
    fragmentEmptyTitle: "\u6682\u672A\u6536\u96C6\u5230\u7247\u6BB5\u9274\u8D4F",
    fragmentEmptyHint: "\u5728\u542F\u7528\u7684\u5267\u672C\u4E2D\u6DFB\u52A0\u300C\u52A0\u5165\u7247\u6BB5\u9274\u8D4F\u300D\u6307\u4EE4\uFF0C\u9009\u62E9\u8981\u56DE\u653E\u7684\u7247\u6BB5\u540E\uFF0C\u6761\u76EE\u4F1A\u81EA\u52A8\u663E\u793A\u5728\u8FD9\u91CC\u3002",
    searchHint: "\u8BD5\u8BD5\u5176\u4ED6\u6807\u9898\u6216\u6765\u6E90\uFF0C\u6216\u6E05\u7A7A\u641C\u7D22\u67E5\u770B\u5F53\u524D\u5206\u7C7B\u7684\u5168\u90E8\u6761\u76EE\u3002",
    clearSearch: "\u6E05\u7A7A\u641C\u7D22",
    album: "\u56FE\u96C6",
    single: "\u5355\u573A\u666F",
    sources: "\u6761\u76EE\u6765\u6E90",
    automatic: "\u81EA\u52A8\u52A0\u5165",
    explicit: "\u52A0\u5165\u9274\u8D4F\u547D\u4EE4",
    missing: "\u542F\u7528\u7684\u5267\u672C\u4E2D\u672A\u627E\u5230\u6765\u6E90\uFF0C\u5DF2\u4FDD\u7559\u539F\u6709\u6392\u5E8F\u3002",
    issues: "\u9700\u8981\u68C0\u67E5\u7684\u6761\u76EE",
    dynamic: "\u9274\u8D4F\u6807\u8BC6\u4F7F\u7528\u4E86\u53D8\u91CF\uFF0C\u65E0\u6CD5\u9759\u6001\u786E\u5B9A\u8FD0\u884C\u65F6\u5185\u5BB9\u3002",
    invalid: "\u9274\u8D4F\u53C2\u6570\u7F3A\u5931\u6216\u683C\u5F0F\u65E0\u6548\u3002",
    custom: "\u4F7F\u7528\u4E86\u81EA\u5B9A\u4E49\u9274\u8D4F\u65B9\u6CD5\uFF0C\u4E0D\u5C5E\u4E8E\u9ED8\u8BA4\u6E38\u620F\u58F3\u3002",
    failed: "\u4FDD\u5B58\u987A\u5E8F\u5931\u8D25",
    invalidPosition: "\u8BF7\u8F93\u5165\u5F53\u524D\u5217\u8868\u4F4D\u7F6E\u8303\u56F4\u5185\u7684\u6574\u6570\u3002",
    saved: "\u9274\u8D4F\u987A\u5E8F\u5DF2\u4FDD\u5B58",
    mode: "\u5C1A\u672A\u4FDD\u5B58\u987A\u5E8F\uFF1A\u5F53\u524D\u6309\u5267\u672C\u6392\u5217\uFF0C\u5E94\u7528\u6216\u79FB\u52A8\u6761\u76EE\u540E\u751F\u6548\u3002",
    configured: "\u5DF2\u4FDD\u5B58\u81EA\u5B9A\u4E49\u987A\u5E8F\uFF0C\u4FEE\u6539\u540E\u81EA\u52A8\u751F\u6548\u3002"
  },
  "zh-TW": {
    close: "\u95DC\u9589",
    locate: "\u5B9A\u4F4D\u81F3\u5287\u672C\u5340\u584A",
    sourceMissing: "\u76EE\u524D\u5C08\u6848\u4E2D\u5DF2\u627E\u4E0D\u5230\u6B64\u4F86\u6E90\u5340\u584A\u3002",
    sourceMode: "\u5C1A\u672A\u5132\u5B58\u9806\u5E8F\uFF1A\u76EE\u524D\u4F9D\u8CC7\u6599\u4F86\u6E90\u6392\u5217\uFF0C\u5957\u7528\u6216\u79FB\u52D5\u9805\u76EE\u5F8C\u751F\u6548\u3002",
    noSources: "\u5C1A\u672A\u9078\u64C7\u9451\u8CDE\u8CC7\u6599\u4F86\u6E90",
    noSourcesHint: "\u5728\u9451\u8CDE\u5143\u4EF6\u4E2D\u9078\u64C7\u5168\u57DF\u6216\u5B58\u6A94\u8CC7\u6599\u4F86\u6E90\u5F8C\uFF0C\u5373\u53EF\u6392\u5217\u5C0D\u61C9\u9805\u76EE\u3002",
    sourceEmptyHint: "\u76EE\u524D\u4F86\u6E90\u5C1A\u7121\u53EF\u6392\u5217\u7684\u9451\u8CDE\u9805\u76EE\uFF1B\u50C5\u5728\u904A\u6232\u57F7\u884C\u6642\u7522\u751F\u7684\u5167\u5BB9\u7121\u6CD5\u9810\u5148\u6392\u5217\u3002",
    sourceOrder: "\u4F9D\u8CC7\u6599\u4F86\u6E90\u9806\u5E8F\u5957\u7528",
    noGallery: "\u627E\u4E0D\u5230\u5C0D\u61C9\u9451\u8CDE\u5143\u4EF6",
    noGalleryHint: "\u8ACB\u5728\u9451\u8CDE\u7CFB\u7D71\u63D2\u69FD\u7D81\u5B9A\u7684\u4ECB\u9762\u4E2D\u65B0\u589E\u9019\u985E\u9451\u8CDE\u5143\u4EF6\u3002",
    galleryComponent: "\u9451\u8CDE\u5143\u4EF6",
    sourceFailed: "\u7121\u6CD5\u8B80\u53D6\u9451\u8CDE\u4F86\u6E90\uFF0C\u8ACB\u6AA2\u67E5\u4ECB\u9762\u8207\u8CC7\u6599\u4F86\u6E90\u7D81\u5B9A\u3002",
    title: "\u9451\u8CDE\u9806\u5E8F",
    description: "\u5404\u5206\u985E\u5F9E\u4F4D\u7F6E 0 \u958B\u59CB\u7DE8\u6392\uFF1B\u904A\u6232\u4F9D\u5C0D\u61C9\u4F4D\u7F6E\u986F\u793A\uFF0C\u672A\u89E3\u9396\u9805\u76EE\u4FDD\u7559\u9396\u5B9A\u683C\u4F4D\u3002",
    drag: "\u62D6\u66F3\u5C01\u9762\u6392\u5E8F",
    dragHint: "\u5C07\u5C01\u9762\u62D6\u66F3\u81F3\u53E6\u4E00\u5F35\u5361\u7247\u5373\u53EF\u79FB\u5230\u8A72\u4F4D\u7F6E\uFF1B\u805A\u7126\u5C01\u9762\u5F8C\u53EF\u7528 Alt + \u65B9\u5411\u9375\u9010\u9805\u79FB\u52D5\u3002",
    noCover: "\u5C1A\u7121\u5C01\u9762",
    cg: "CG",
    music: "\u97F3\u6A02",
    fragment: "\u7247\u6BB5",
    settings: "\u5176\u4ED6\u8A2D\u5B9A",
    position: "\u4F4D\u7F6E",
    move: "\u79FB\u52D5",
    up: "\u4E0A\u79FB",
    down: "\u4E0B\u79FB",
    script: "\u6309\u5287\u672C\u9806\u5E8F\u5957\u7528",
    reset: "\u4F7F\u7528\u89E3\u9396\u9806\u5E8F",
    search: "\u641C\u5C0B\u6A19\u984C\u6216\u4F86\u6E90",
    empty: "\u627E\u4E0D\u5230\u7B26\u5408\u7684\u9451\u8CDE\u9805\u76EE",
    loading: "\u6B63\u5728\u7B49\u5F85\u5C08\u6848\u8CC7\u6599\u2026",
    cgEmptyTitle: "\u5C1A\u672A\u6536\u96C6\u5230 CG \u9451\u8CDE",
    cgEmptyHint: "\u5728\u555F\u7528\u7684\u5287\u672C\u4E2D\u65B0\u589E\u300C\u52A0\u5165\u9451\u8CDE\u300D\u6307\u4EE4\uFF0C\u6216\u958B\u555F\u5834\u666F\u7684\u81EA\u52D5\u52A0\u5165\u9451\u8CDE\uFF0C\u9805\u76EE\u5C31\u6703\u81EA\u52D5\u986F\u793A\u5728\u9019\u88E1\u3002",
    musicEmptyTitle: "\u5C1A\u672A\u6536\u96C6\u5230\u97F3\u6A02\u9451\u8CDE",
    musicEmptyHint: "\u5728\u555F\u7528\u7684\u5287\u672C\u4E2D\u65B0\u589E\u300C\u52A0\u5165\u97F3\u6A02\u9451\u8CDE\u300D\u6307\u4EE4\uFF0C\u6216\u958B\u555F\u80CC\u666F\u97F3\u6A02\u7684\u81EA\u52D5\u52A0\u5165\u9451\u8CDE\uFF0C\u9805\u76EE\u5C31\u6703\u81EA\u52D5\u986F\u793A\u5728\u9019\u88E1\u3002",
    fragmentEmptyTitle: "\u5C1A\u672A\u6536\u96C6\u5230\u7247\u6BB5\u9451\u8CDE",
    fragmentEmptyHint: "\u5728\u555F\u7528\u7684\u5287\u672C\u4E2D\u65B0\u589E\u300C\u52A0\u5165\u7247\u6BB5\u9451\u8CDE\u300D\u6307\u4EE4\uFF0C\u9078\u64C7\u8981\u91CD\u64AD\u7684\u7247\u6BB5\u5F8C\uFF0C\u9805\u76EE\u5C31\u6703\u81EA\u52D5\u986F\u793A\u5728\u9019\u88E1\u3002",
    searchHint: "\u8A66\u8A66\u5176\u4ED6\u6A19\u984C\u6216\u4F86\u6E90\uFF0C\u6216\u6E05\u9664\u641C\u5C0B\u4EE5\u67E5\u770B\u76EE\u524D\u5206\u985E\u7684\u6240\u6709\u9805\u76EE\u3002",
    clearSearch: "\u6E05\u9664\u641C\u5C0B",
    album: "\u5716\u96C6",
    single: "\u55AE\u5834\u666F",
    sources: "\u9805\u76EE\u4F86\u6E90",
    automatic: "\u81EA\u52D5\u52A0\u5165",
    explicit: "\u52A0\u5165\u9451\u8CDE\u6307\u4EE4",
    missing: "\u555F\u7528\u7684\u5287\u672C\u4E2D\u672A\u627E\u5230\u4F86\u6E90\uFF0C\u5DF2\u4FDD\u7559\u539F\u6709\u6392\u5E8F\u3002",
    issues: "\u9700\u8981\u6AA2\u67E5\u7684\u9805\u76EE",
    dynamic: "\u9451\u8CDE\u8B58\u5225\u78BC\u4F7F\u7528\u4E86\u8B8A\u6578\uFF0C\u7121\u6CD5\u975C\u614B\u78BA\u5B9A\u57F7\u884C\u6642\u5167\u5BB9\u3002",
    invalid: "\u9451\u8CDE\u53C3\u6578\u7F3A\u5931\u6216\u683C\u5F0F\u7121\u6548\u3002",
    custom: "\u4F7F\u7528\u4E86\u81EA\u8A02\u9451\u8CDE\u65B9\u6CD5\uFF0C\u4E0D\u5C6C\u65BC\u9810\u8A2D\u904A\u6232\u6BBC\u3002",
    failed: "\u5132\u5B58\u9806\u5E8F\u5931\u6557",
    invalidPosition: "\u8ACB\u8F38\u5165\u76EE\u524D\u6E05\u55AE\u4F4D\u7F6E\u7BC4\u570D\u5167\u7684\u6574\u6578\u3002",
    saved: "\u9451\u8CDE\u9806\u5E8F\u5DF2\u5132\u5B58",
    mode: "\u5C1A\u672A\u5132\u5B58\u9806\u5E8F\uFF1A\u76EE\u524D\u6309\u5287\u672C\u6392\u5217\uFF0C\u5957\u7528\u6216\u79FB\u52D5\u9805\u76EE\u5F8C\u751F\u6548\u3002",
    configured: "\u5DF2\u5132\u5B58\u81EA\u8A02\u9806\u5E8F\uFF0C\u4FEE\u6539\u5F8C\u81EA\u52D5\u751F\u6548\u3002"
  },
  "ja-JP": {
    close: "\u9589\u3058\u308B",
    locate: "\u30B7\u30CA\u30EA\u30AA\u306E\u30D6\u30ED\u30C3\u30AF\u3078\u79FB\u52D5",
    sourceMissing: "\u73FE\u5728\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306B\u3053\u306E\u53C2\u7167\u5143\u30D6\u30ED\u30C3\u30AF\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002",
    sourceMode: "\u9806\u5E8F\u306F\u672A\u4FDD\u5B58\u3067\u3059\u3002\u30BD\u30FC\u30B9\u306E\u9806\u5E8F\u3092\u8868\u793A\u3057\u3066\u3044\u307E\u3059\u3002\u9069\u7528\u307E\u305F\u306F\u79FB\u52D5\u3067\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    noSources: "\u9451\u8CDE\u306E\u30C7\u30FC\u30BF\u30BD\u30FC\u30B9\u304C\u672A\u9078\u629E\u3067\u3059",
    noSourcesHint: "\u9451\u8CDE\u30B3\u30F3\u30DD\u30FC\u30CD\u30F3\u30C8\u3067\u5171\u901A\u307E\u305F\u306F\u30BB\u30FC\u30D6\u30C7\u30FC\u30BF\u306E\u30BD\u30FC\u30B9\u3092\u9078\u3076\u3068\u3001\u9805\u76EE\u3092\u4E26\u3079\u66FF\u3048\u3089\u308C\u307E\u3059\u3002",
    sourceEmptyHint: "\u3053\u306E\u30BD\u30FC\u30B9\u306B\u306F\u4E26\u3079\u66FF\u3048\u53EF\u80FD\u306A\u9805\u76EE\u304C\u307E\u3060\u3042\u308A\u307E\u305B\u3093\u3002\u30B2\u30FC\u30E0\u5B9F\u884C\u6642\u306B\u306E\u307F\u751F\u6210\u3055\u308C\u308B\u9805\u76EE\u306F\u4E8B\u524D\u306B\u4E26\u3079\u66FF\u3048\u3089\u308C\u307E\u305B\u3093\u3002",
    sourceOrder: "\u30BD\u30FC\u30B9\u306E\u9806\u5E8F\u3092\u9069\u7528",
    noGallery: "\u5BFE\u5FDC\u3059\u308B\u9451\u8CDE\u30B3\u30F3\u30DD\u30FC\u30CD\u30F3\u30C8\u304C\u3042\u308A\u307E\u305B\u3093",
    noGalleryHint: "\u9451\u8CDE\u30B7\u30B9\u30C6\u30E0\u30B9\u30ED\u30C3\u30C8\u306B\u5272\u308A\u5F53\u3066\u305F\u753B\u9762\u3078\u3001\u3053\u306E\u7A2E\u985E\u306E\u9451\u8CDE\u30B3\u30F3\u30DD\u30FC\u30CD\u30F3\u30C8\u3092\u8FFD\u52A0\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    galleryComponent: "\u9451\u8CDE\u30B3\u30F3\u30DD\u30FC\u30CD\u30F3\u30C8",
    sourceFailed: "\u9451\u8CDE\u30BD\u30FC\u30B9\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3002\u753B\u9762\u3068\u30C7\u30FC\u30BF\u30BD\u30FC\u30B9\u306E\u5272\u308A\u5F53\u3066\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    title: "\u9451\u8CDE\u306E\u9806\u5E8F",
    description: "\u5404\u5206\u985E\u306E\u4F4D\u7F6E\u306F 0 \u304B\u3089\u59CB\u307E\u308A\u307E\u3059\u3002\u30B2\u30FC\u30E0\u3067\u3082\u3053\u306E\u4F4D\u7F6E\u3092\u4FDD\u6301\u3057\u3001\u672A\u89E3\u653E\u306E\u9805\u76EE\u306F\u30ED\u30C3\u30AF\u8868\u793A\u306B\u306A\u308A\u307E\u3059\u3002",
    drag: "\u30C9\u30E9\u30C3\u30B0\u3067\u4E26\u3079\u66FF\u3048",
    dragHint: "\u8868\u7D19\u3092\u5225\u306E\u30AB\u30FC\u30C9\u3078\u30C9\u30E9\u30C3\u30B0\u3059\u308B\u3068\u3001\u305D\u306E\u4F4D\u7F6E\u3078\u79FB\u52D5\u3057\u307E\u3059\u3002\u8868\u7D19\u306B\u30D5\u30A9\u30FC\u30AB\u30B9\u3057\u3066 Alt + \u77E2\u5370\u30AD\u30FC\u3067\u3082\u79FB\u52D5\u3067\u304D\u307E\u3059\u3002",
    noCover: "\u8868\u7D19\u306A\u3057",
    cg: "CG",
    music: "\u97F3\u697D",
    fragment: "\u65AD\u7247",
    settings: "\u305D\u306E\u4ED6\u306E\u8A2D\u5B9A",
    position: "\u4F4D\u7F6E",
    move: "\u79FB\u52D5",
    up: "\u4E0A\u3078",
    down: "\u4E0B\u3078",
    script: "\u30B7\u30CA\u30EA\u30AA\u9806\u3092\u9069\u7528",
    reset: "\u89E3\u653E\u9806\u3092\u4F7F\u7528",
    search: "\u30BF\u30A4\u30C8\u30EB\u30FB\u51FA\u5178\u3092\u691C\u7D22",
    empty: "\u8A72\u5F53\u3059\u308B\u9451\u8CDE\u9805\u76EE\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
    loading: "\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u30C7\u30FC\u30BF\u3092\u5F85\u6A5F\u4E2D\u2026",
    cgEmptyTitle: "CG \u9451\u8CDE\u306E\u9805\u76EE\u306F\u307E\u3060\u3042\u308A\u307E\u305B\u3093",
    cgEmptyHint: "\u6709\u52B9\u306A\u30B7\u30CA\u30EA\u30AA\u306B\u300C\u9451\u8CDE\u306B\u8FFD\u52A0\u300D\u30B3\u30DE\u30F3\u30C9\u3092\u8FFD\u52A0\u3059\u308B\u304B\u3001\u30B7\u30FC\u30F3\u306E\u9451\u8CDE\u3078\u306E\u81EA\u52D5\u8FFD\u52A0\u3092\u6709\u52B9\u306B\u3059\u308B\u3068\u3001\u3053\u3053\u306B\u9805\u76EE\u304C\u8868\u793A\u3055\u308C\u307E\u3059\u3002",
    musicEmptyTitle: "\u97F3\u697D\u9451\u8CDE\u306E\u9805\u76EE\u306F\u307E\u3060\u3042\u308A\u307E\u305B\u3093",
    musicEmptyHint: "\u6709\u52B9\u306A\u30B7\u30CA\u30EA\u30AA\u306B\u300C\u97F3\u697D\u9451\u8CDE\u306B\u8FFD\u52A0\u300D\u30B3\u30DE\u30F3\u30C9\u3092\u8FFD\u52A0\u3059\u308B\u304B\u3001BGM \u306E\u9451\u8CDE\u3078\u306E\u81EA\u52D5\u8FFD\u52A0\u3092\u6709\u52B9\u306B\u3059\u308B\u3068\u3001\u3053\u3053\u306B\u9805\u76EE\u304C\u8868\u793A\u3055\u308C\u307E\u3059\u3002",
    fragmentEmptyTitle: "\u65AD\u7247\u9451\u8CDE\u306E\u9805\u76EE\u306F\u307E\u3060\u3042\u308A\u307E\u305B\u3093",
    fragmentEmptyHint: "\u6709\u52B9\u306A\u30B7\u30CA\u30EA\u30AA\u306B\u300C\u65AD\u7247\u9451\u8CDE\u306B\u8FFD\u52A0\u300D\u30B3\u30DE\u30F3\u30C9\u3092\u8FFD\u52A0\u3057\u3001\u518D\u751F\u3059\u308B\u65AD\u7247\u3092\u9078\u3076\u3068\u3001\u3053\u3053\u306B\u9805\u76EE\u304C\u8868\u793A\u3055\u308C\u307E\u3059\u3002",
    searchHint: "\u5225\u306E\u30BF\u30A4\u30C8\u30EB\u3084\u51FA\u5178\u3067\u691C\u7D22\u3059\u308B\u304B\u3001\u691C\u7D22\u3092\u30AF\u30EA\u30A2\u3057\u3066\u3053\u306E\u5206\u985E\u306E\u5168\u9805\u76EE\u3092\u8868\u793A\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    clearSearch: "\u691C\u7D22\u3092\u30AF\u30EA\u30A2",
    album: "\u30A2\u30EB\u30D0\u30E0",
    single: "\u5358\u4E00\u30B7\u30FC\u30F3",
    sources: "\u9805\u76EE\u306E\u51FA\u5178",
    automatic: "\u81EA\u52D5\u8FFD\u52A0",
    explicit: "\u9451\u8CDE\u8FFD\u52A0\u30B3\u30DE\u30F3\u30C9",
    missing: "\u6709\u52B9\u306A\u30B7\u30CA\u30EA\u30AA\u5185\u306B\u51FA\u5178\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u4FDD\u5B58\u6E08\u307F\u306E\u9806\u5E8F\u3092\u4FDD\u6301\u3057\u3066\u3044\u307E\u3059\u3002",
    issues: "\u78BA\u8A8D\u304C\u5FC5\u8981\u306A\u9805\u76EE",
    dynamic: "\u9805\u76EE\u306E\u8B58\u5225\u5B50\u304C\u5909\u6570\u3067\u6307\u5B9A\u3055\u308C\u3066\u3044\u308B\u305F\u3081\u3001\u5B9F\u884C\u6642\u306E\u5185\u5BB9\u306F\u9759\u7684\u306B\u5224\u5B9A\u3067\u304D\u307E\u305B\u3093\u3002",
    invalid: "\u9451\u8CDE\u30D1\u30E9\u30E1\u30FC\u30BF\u30FC\u304C\u4E0D\u8DB3\u3057\u3066\u3044\u308B\u304B\u7121\u52B9\u3067\u3059\u3002",
    custom: "\u72EC\u81EA\u306E\u9451\u8CDE\u30E1\u30BD\u30C3\u30C9\u3092\u4F7F\u7528\u3057\u3066\u3044\u307E\u3059\u3002\u6A19\u6E96\u30B7\u30A7\u30EB\u306E\u5BFE\u8C61\u5916\u3067\u3059\u3002",
    failed: "\u9806\u5E8F\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F",
    invalidPosition: "\u8868\u793A\u3055\u308C\u305F\u4F4D\u7F6E\u306E\u7BC4\u56F2\u5185\u306E\u6574\u6570\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    saved: "\u9451\u8CDE\u306E\u9806\u5E8F\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F",
    mode: "\u9806\u5E8F\u306F\u672A\u4FDD\u5B58\u3067\u3059\u3002\u30B7\u30CA\u30EA\u30AA\u9806\u3092\u8868\u793A\u3057\u3066\u3044\u307E\u3059\u3002\u9069\u7528\u307E\u305F\u306F\u79FB\u52D5\u3067\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    configured: "\u30AB\u30B9\u30BF\u30E0\u9806\u5E8F\u3092\u4FDD\u5B58\u6E08\u307F\u3067\u3059\u3002\u5909\u66F4\u306F\u81EA\u52D5\u3067\u53CD\u6620\u3055\u308C\u307E\u3059\u3002"
  },
  "de-DE": {
    close: "Schlie\xDFen",
    locate: "Zum Skriptblock springen",
    sourceMissing: "Der Quellblock ist im aktuellen Projekt nicht mehr vorhanden.",
    sourceMode: "Keine gespeicherte Reihenfolge: Quellreihenfolge angezeigt. Zum Speichern anwenden oder einen Eintrag verschieben.",
    noSources: "Keine Galeriequelle ausgew\xE4hlt",
    noSourcesHint: "W\xE4hle in der Galeriekomponente eine globale oder spielstandbezogene Quelle, um ihre Eintr\xE4ge zu sortieren.",
    sourceEmptyHint: "Diese Quelle enth\xE4lt noch keine sortierbaren Eintr\xE4ge. Erst zur Laufzeit erzeugte Inhalte k\xF6nnen nicht im Voraus sortiert werden.",
    sourceOrder: "Quellreihenfolge anwenden",
    noGallery: "Keine passende Galeriekomponente",
    noGalleryHint: "F\xFCge diese Galeriekomponente der Oberfl\xE4che hinzu, die dem Galerie-Systemplatz zugeordnet ist.",
    galleryComponent: "Galeriekomponente",
    sourceFailed: "Galeriequellen konnten nicht gelesen werden. Pr\xFCfe Oberfl\xE4che und Quellenzuordnung.",
    title: "Galerie-Reihenfolge",
    description: "Positionen beginnen je Kategorie bei 0. Im Spiel bleiben sie erhalten; gesperrte Eintr\xE4ge behalten ihren Platz.",
    drag: "Zum Sortieren ziehen",
    dragHint: "Ziehe ein Vorschaubild auf eine andere Karte, um es dorthin zu verschieben. Bei fokussiertem Bild geht das auch mit Alt + Pfeiltasten.",
    noCover: "Kein Vorschaubild",
    cg: "CG",
    music: "Musik",
    fragment: "Fragmente",
    settings: "Weitere Einstellungen",
    position: "Position",
    move: "Verschieben",
    up: "Nach oben",
    down: "Nach unten",
    script: "Skriptreihenfolge anwenden",
    reset: "Freischaltreihenfolge verwenden",
    search: "Titel oder Quelle suchen",
    empty: "Keine passenden Galerieeintr\xE4ge.",
    loading: "Warten auf Projektdaten\u2026",
    cgEmptyTitle: "Noch keine CG-Eintr\xE4ge erfasst",
    cgEmptyHint: "F\xFCge in einem aktiven Skript den Befehl \u201EZur Galerie hinzuf\xFCgen\u201C hinzu oder aktiviere die automatische Aufnahme einer Szene. Die Eintr\xE4ge erscheinen dann hier.",
    musicEmptyTitle: "Noch keine Musikeintr\xE4ge erfasst",
    musicEmptyHint: "F\xFCge in einem aktiven Skript den Befehl \u201EMusik zur Galerie hinzuf\xFCgen\u201C hinzu oder aktiviere die automatische Aufnahme von Hintergrundmusik. Die Eintr\xE4ge erscheinen dann hier.",
    fragmentEmptyTitle: "Noch keine Fragmente erfasst",
    fragmentEmptyHint: "F\xFCge in einem aktiven Skript den Befehl \u201EFragment zur Galerie hinzuf\xFCgen\u201C hinzu und w\xE4hle ein Fragment zur Wiedergabe. Es erscheint dann hier.",
    searchHint: "Suche nach einem anderen Titel oder einer anderen Quelle, oder leere die Suche, um alle Eintr\xE4ge dieser Kategorie anzuzeigen.",
    clearSearch: "Suche leeren",
    album: "Album",
    single: "Einzelszene",
    sources: "Quellen",
    automatic: "Automatisch",
    explicit: "Galeriebefehl",
    missing: "Keine Quelle in aktiven Skripten gefunden. Gespeicherte Reihenfolge bleibt erhalten.",
    issues: "Zu pr\xFCfende Eintr\xE4ge",
    dynamic: "Eine Variable bestimmt den Eintrag; der Laufzeitwert ist statisch nicht ermittelbar.",
    invalid: "Fehlende oder ung\xFCltige Galerieparameter.",
    custom: "Verwendet eine eigene Galeriemethode au\xDFerhalb der Standardshell.",
    failed: "Reihenfolge konnte nicht gespeichert werden",
    invalidPosition: "Ganze Zahl im angezeigten Positionsbereich eingeben.",
    saved: "Galerie-Reihenfolge gespeichert",
    mode: "Keine gespeicherte Reihenfolge: Skriptreihenfolge angezeigt. Zum Speichern anwenden oder einen Eintrag verschieben.",
    configured: "Eigene Reihenfolge gespeichert; \xC4nderungen gelten automatisch."
  },
  "fr-FR": {
    close: "Fermer",
    locate: "Aller au bloc du sc\xE9nario",
    sourceMissing: "Le bloc source est introuvable dans le projet actuel.",
    sourceMode: "Aucun ordre enregistr\xE9 : ordre de la source affich\xE9. Appliquez-le ou d\xE9placez un \xE9l\xE9ment pour enregistrer.",
    noSources: "Aucune source de galerie s\xE9lectionn\xE9e",
    noSourcesHint: "Choisissez une source globale ou de sauvegarde dans le composant de galerie pour organiser ses \xE9l\xE9ments.",
    sourceEmptyHint: "Cette source ne contient pas encore d\u2019\xE9l\xE9ments \xE0 organiser. Les \xE9l\xE9ments cr\xE9\xE9s uniquement pendant le jeu ne peuvent pas \xEAtre organis\xE9s \xE0 l\u2019avance.",
    sourceOrder: "Appliquer l\u2019ordre de la source",
    noGallery: "Aucun composant de galerie correspondant",
    noGalleryHint: "Ajoutez ce type de composant \xE0 l\u2019interface affect\xE9e \xE0 l\u2019emplacement syst\xE8me Galerie.",
    galleryComponent: "Composant de galerie",
    sourceFailed: "Impossible de lire les sources de la galerie. V\xE9rifiez l\u2019interface et les sources associ\xE9es.",
    title: "Ordre de la galerie",
    description: "Les positions commencent \xE0 0 dans chaque cat\xE9gorie. Elles sont conserv\xE9es en jeu ; les \xE9l\xE9ments verrouill\xE9s gardent leur emplacement.",
    drag: "Glisser pour r\xE9organiser",
    dragHint: "Glissez une couverture sur une autre carte pour la d\xE9placer \xE0 cette position. Vous pouvez aussi utiliser Alt + les fl\xE8ches lorsque la couverture a le focus.",
    noCover: "Sans couverture",
    cg: "CG",
    music: "Musique",
    fragment: "Fragments",
    settings: "Autres param\xE8tres",
    position: "Position",
    move: "D\xE9placer",
    up: "Monter",
    down: "Descendre",
    script: "Appliquer l\u2019ordre du sc\xE9nario",
    reset: "Utiliser l\u2019ordre de d\xE9blocage",
    search: "Rechercher un titre ou une source",
    empty: "Aucun \xE9l\xE9ment correspondant.",
    loading: "En attente des donn\xE9es du projet\u2026",
    cgEmptyTitle: "Aucune CG recens\xE9e pour le moment",
    cgEmptyHint: "Ajoutez la commande \xAB Ajouter \xE0 la galerie \xBB dans un sc\xE9nario actif, ou activez l\u2019ajout automatique d\u2019une sc\xE8ne \xE0 la galerie. Les \xE9l\xE9ments appara\xEEtront ici.",
    musicEmptyTitle: "Aucune musique recens\xE9e pour le moment",
    musicEmptyHint: "Ajoutez la commande \xAB Ajouter une musique \xE0 la galerie \xBB dans un sc\xE9nario actif, ou activez l\u2019ajout automatique de la musique de fond. Les \xE9l\xE9ments appara\xEEtront ici.",
    fragmentEmptyTitle: "Aucun fragment recens\xE9 pour le moment",
    fragmentEmptyHint: "Ajoutez la commande \xAB Ajouter un fragment \xE0 la galerie \xBB dans un sc\xE9nario actif et choisissez un fragment \xE0 rejouer. Il appara\xEEtra ici.",
    searchHint: "Essayez un autre titre ou une autre source, ou effacez la recherche pour afficher tous les \xE9l\xE9ments de cette cat\xE9gorie.",
    clearSearch: "Effacer la recherche",
    album: "Album",
    single: "Sc\xE8ne unique",
    sources: "Sources des \xE9l\xE9ments",
    automatic: "Automatique",
    explicit: "Commande de galerie",
    missing: "Aucune source dans les sc\xE9narios actifs ; l\u2019ordre enregistr\xE9 est conserv\xE9.",
    issues: "\xC9l\xE9ments \xE0 v\xE9rifier",
    dynamic: "Une variable d\xE9termine l\u2019\xE9l\xE9ment ; sa valeur \xE0 l\u2019ex\xE9cution ne peut pas \xEAtre d\xE9termin\xE9e statiquement.",
    invalid: "Param\xE8tres de galerie manquants ou invalides.",
    custom: "Utilise une m\xE9thode de galerie personnalis\xE9e, hors du shell par d\xE9faut.",
    failed: "Impossible d\u2019enregistrer l\u2019ordre",
    invalidPosition: "Saisissez un entier dans la plage de positions affich\xE9e.",
    saved: "Ordre de la galerie enregistr\xE9",
    mode: "Aucun ordre enregistr\xE9 : ordre du sc\xE9nario affich\xE9. Appliquez-le ou d\xE9placez un \xE9l\xE9ment pour enregistrer.",
    configured: "Ordre personnalis\xE9 enregistr\xE9 ; les modifications sont automatiques."
  },
  "it-IT": {
    close: "Chiudi",
    locate: "Vai al blocco del copione",
    sourceMissing: "Il blocco di origine non \xE8 pi\xF9 presente nel progetto corrente.",
    sourceMode: "Nessun ordine salvato: \xE8 mostrato l\u2019ordine dell\u2019origine. Applicalo o sposta un elemento per salvare.",
    noSources: "Nessuna origine della galleria selezionata",
    noSourcesHint: "Scegli un\u2019origine globale o del salvataggio nel componente della galleria per ordinarne gli elementi.",
    sourceEmptyHint: "Questa origine non contiene ancora elementi da ordinare. I contenuti generati solo durante il gioco non possono essere ordinati in anticipo.",
    sourceOrder: "Applica ordine dell\u2019origine",
    noGallery: "Nessun componente della galleria corrispondente",
    noGalleryHint: "Aggiungi questo tipo di componente all\u2019interfaccia assegnata allo slot di sistema Galleria.",
    galleryComponent: "Componente della galleria",
    sourceFailed: "Impossibile leggere le origini della galleria. Controlla l\u2019interfaccia e le associazioni delle origini.",
    title: "Ordine della galleria",
    description: "Le posizioni partono da 0 per categoria e restano fisse nel gioco. Gli elementi bloccati mantengono il proprio posto.",
    drag: "Trascina per riordinare",
    dragHint: "Trascina una copertina su un\u2019altra scheda per spostarla in quella posizione. Con la copertina selezionata puoi anche usare Alt + i tasti freccia.",
    noCover: "Nessuna copertina",
    cg: "CG",
    music: "Musica",
    fragment: "Frammenti",
    settings: "Altre impostazioni",
    position: "Posizione",
    move: "Sposta",
    up: "Sposta su",
    down: "Sposta gi\xF9",
    script: "Applica ordine dello script",
    reset: "Usa ordine di sblocco",
    search: "Cerca titolo o origine",
    empty: "Nessun elemento corrispondente.",
    loading: "In attesa dei dati del progetto\u2026",
    cgEmptyTitle: "Nessuna CG raccolta finora",
    cgEmptyHint: "Aggiungi il comando \xABAggiungi alla galleria\xBB in uno script attivo oppure abilita l\u2019aggiunta automatica di una scena alla galleria. Gli elementi appariranno qui.",
    musicEmptyTitle: "Nessun brano raccolto finora",
    musicEmptyHint: "Aggiungi il comando \xABAggiungi musica alla galleria\xBB in uno script attivo oppure abilita l\u2019aggiunta automatica della musica di sottofondo. Gli elementi appariranno qui.",
    fragmentEmptyTitle: "Nessun frammento raccolto finora",
    fragmentEmptyHint: "Aggiungi il comando \xABAggiungi frammento alla galleria\xBB in uno script attivo e scegli un frammento da rigiocare. Apparir\xE0 qui.",
    searchHint: "Prova un altro titolo o un\u2019altra origine, oppure cancella la ricerca per mostrare tutti gli elementi di questa categoria.",
    clearSearch: "Cancella ricerca",
    album: "Album",
    single: "Scena singola",
    sources: "Origini degli elementi",
    automatic: "Automatico",
    explicit: "Comando galleria",
    missing: "Origine non trovata negli script attivi; ordine salvato conservato.",
    issues: "Elementi da controllare",
    dynamic: "Una variabile determina l\u2019elemento; il valore in esecuzione non pu\xF2 essere raccolto staticamente.",
    invalid: "Parametri della galleria mancanti o non validi.",
    custom: "Usa un metodo di galleria personalizzato, esterno alla shell predefinita.",
    failed: "Impossibile salvare l\u2019ordine",
    invalidPosition: "Inserisci un intero nell\u2019intervallo di posizioni visualizzato.",
    saved: "Ordine della galleria salvato",
    mode: "Nessun ordine salvato: \xE8 mostrato l\u2019ordine dello script. Applicalo o sposta un elemento per salvare.",
    configured: "Ordine personalizzato salvato; le modifiche si applicano automaticamente."
  },
  "ar-SA": {
    close: "\u0625\u063A\u0644\u0627\u0642",
    locate: "\u0627\u0644\u0627\u0646\u062A\u0642\u0627\u0644 \u0625\u0644\u0649 \u0643\u062A\u0644\u0629 \u0627\u0644\u0633\u064A\u0646\u0627\u0631\u064A\u0648",
    sourceMissing: "\u0644\u0645 \u062A\u0639\u062F \u0643\u062A\u0644\u0629 \u0627\u0644\u0645\u0635\u062F\u0631 \u0645\u0648\u062C\u0648\u062F\u0629 \u0641\u064A \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0627\u0644\u062D\u0627\u0644\u064A.",
    sourceMode: "\u0644\u0627 \u064A\u0648\u062C\u062F \u062A\u0631\u062A\u064A\u0628 \u0645\u062D\u0641\u0648\u0638: \u064A\u064F\u0639\u0631\u0636 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0645\u0635\u062F\u0631. \u0637\u0628\u0651\u0642\u0647 \u0623\u0648 \u0627\u0646\u0642\u0644 \u0639\u0646\u0635\u0631\u064B\u0627 \u0644\u0644\u062D\u0641\u0638.",
    noSources: "\u0644\u0645 \u064A\u064F\u062D\u062F\u062F \u0645\u0635\u062F\u0631 \u0644\u0644\u0645\u0639\u0631\u0636",
    noSourcesHint: "\u0627\u062E\u062A\u0631 \u0645\u0635\u062F\u0631\u064B\u0627 \u0639\u0627\u0645\u064B\u0627 \u0623\u0648 \u0645\u0635\u062F\u0631\u064B\u0627 \u0644\u0645\u0644\u0641 \u0627\u0644\u062D\u0641\u0638 \u0641\u064A \u0645\u0643\u0648\u0651\u0646 \u0627\u0644\u0645\u0639\u0631\u0636 \u0644\u062A\u0631\u062A\u064A\u0628 \u0639\u0646\u0627\u0635\u0631\u0647.",
    sourceEmptyHint: "\u0644\u0627 \u064A\u062D\u062A\u0648\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u0635\u062F\u0631 \u0639\u0644\u0649 \u0639\u0646\u0627\u0635\u0631 \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u062A\u0631\u062A\u064A\u0628 \u0628\u0639\u062F. \u0644\u0627 \u064A\u0645\u0643\u0646 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0639\u0646\u0627\u0635\u0631 \u0627\u0644\u062A\u064A \u062A\u064F\u0646\u0634\u0623 \u0623\u062B\u0646\u0627\u0621 \u0627\u0644\u0644\u0639\u0628 \u0645\u0633\u0628\u0642\u064B\u0627.",
    sourceOrder: "\u062A\u0637\u0628\u064A\u0642 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0645\u0635\u062F\u0631",
    noGallery: "\u0644\u0627 \u064A\u0648\u062C\u062F \u0645\u0643\u0648\u0651\u0646 \u0645\u0639\u0631\u0636 \u0645\u0637\u0627\u0628\u0642",
    noGalleryHint: "\u0623\u0636\u0641 \u0647\u0630\u0627 \u0627\u0644\u0646\u0648\u0639 \u0645\u0646 \u0645\u0643\u0648\u0651\u0646\u0627\u062A \u0627\u0644\u0645\u0639\u0631\u0636 \u0625\u0644\u0649 \u0627\u0644\u0648\u0627\u062C\u0647\u0629 \u0627\u0644\u0645\u0631\u062A\u0628\u0637\u0629 \u0628\u062E\u0627\u0646\u0629 \u0627\u0644\u0645\u0639\u0631\u0636 \u0641\u064A \u0627\u0644\u0646\u0638\u0627\u0645.",
    galleryComponent: "\u0645\u0643\u0648\u0651\u0646 \u0627\u0644\u0645\u0639\u0631\u0636",
    sourceFailed: "\u062A\u0639\u0630\u0631\u062A \u0642\u0631\u0627\u0621\u0629 \u0645\u0635\u0627\u062F\u0631 \u0627\u0644\u0645\u0639\u0631\u0636. \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0648\u0627\u062C\u0647\u0629 \u0648\u0631\u0648\u0627\u0628\u0637 \u0645\u0635\u0627\u062F\u0631 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A.",
    title: "\u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0645\u0639\u0631\u0636",
    description: "\u062A\u0628\u062F\u0623 \u0627\u0644\u0645\u0648\u0627\u0636\u0639 \u0645\u0646 0 \u0641\u064A \u0643\u0644 \u0641\u0626\u0629 \u0648\u062A\u0628\u0642\u0649 \u062B\u0627\u0628\u062A\u0629 \u0641\u064A \u0627\u0644\u0644\u0639\u0628\u0629. \u062A\u062D\u062A\u0641\u0638 \u0627\u0644\u0639\u0646\u0627\u0635\u0631 \u0627\u0644\u0645\u0642\u0641\u0644\u0629 \u0628\u062E\u0627\u0646\u0627\u062A\u0647\u0627.",
    drag: "\u0627\u0633\u062D\u0628 \u0644\u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u062A\u0631\u062A\u064A\u0628",
    dragHint: "\u0627\u0633\u062D\u0628 \u0627\u0644\u063A\u0644\u0627\u0641 \u0625\u0644\u0649 \u0628\u0637\u0627\u0642\u0629 \u0623\u062E\u0631\u0649 \u0644\u0646\u0642\u0644\u0647 \u0625\u0644\u0649 \u0645\u0648\u0636\u0639\u0647\u0627. \u0639\u0646\u062F \u0627\u0644\u062A\u0631\u0643\u064A\u0632 \u0639\u0644\u0649 \u0627\u0644\u063A\u0644\u0627\u0641\u060C \u064A\u0645\u0643\u0646\u0643 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 Alt \u0645\u0639 \u0645\u0641\u0627\u062A\u064A\u062D \u0627\u0644\u0623\u0633\u0647\u0645 \u0644\u0646\u0642\u0644\u0647 \u062E\u0637\u0648\u0629 \u0648\u0627\u062D\u062F\u0629.",
    noCover: "\u0644\u0627 \u064A\u0648\u062C\u062F \u063A\u0644\u0627\u0641",
    cg: "CG",
    music: "\u0627\u0644\u0645\u0648\u0633\u064A\u0642\u0649",
    fragment: "\u0627\u0644\u0645\u0642\u0627\u0637\u0639",
    settings: "\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0623\u062E\u0631\u0649",
    position: "\u0627\u0644\u0645\u0648\u0636\u0639",
    move: "\u0646\u0642\u0644",
    up: "\u0646\u0642\u0644 \u0644\u0623\u0639\u0644\u0649",
    down: "\u0646\u0642\u0644 \u0644\u0623\u0633\u0641\u0644",
    script: "\u062A\u0637\u0628\u064A\u0642 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0646\u0635",
    reset: "\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0641\u062A\u062D",
    search: "\u0627\u0644\u0628\u062D\u062B \u0628\u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0623\u0648 \u0627\u0644\u0645\u0635\u062F\u0631",
    empty: "\u0644\u0627 \u062A\u0648\u062C\u062F \u0639\u0646\u0627\u0635\u0631 \u0645\u0637\u0627\u0628\u0642\u0629.",
    loading: "\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0634\u0631\u0648\u0639\u2026",
    cgEmptyTitle: "\u0644\u0645 \u062A\u064F\u062C\u0645\u0639 \u0623\u064A \u0635\u0648\u0631 CG \u0628\u0639\u062F",
    cgEmptyHint: "\u0623\u0636\u0641 \u0623\u0645\u0631 \xAB\u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0645\u0639\u0631\u0636\xBB \u0641\u064A \u0646\u0635 \u0645\u0641\u0639\u0651\u0644\u060C \u0623\u0648 \u0641\u0639\u0651\u0644 \u0627\u0644\u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u062A\u0644\u0642\u0627\u0626\u064A\u0629 \u0644\u0644\u0645\u0634\u0647\u062F \u0625\u0644\u0649 \u0627\u0644\u0645\u0639\u0631\u0636. \u0633\u062A\u0638\u0647\u0631 \u0627\u0644\u0639\u0646\u0627\u0635\u0631 \u0647\u0646\u0627 \u062A\u0644\u0642\u0627\u0626\u064A\u064B\u0627.",
    musicEmptyTitle: "\u0644\u0645 \u062A\u064F\u062C\u0645\u0639 \u0623\u064A \u0645\u0648\u0633\u064A\u0642\u0649 \u0628\u0639\u062F",
    musicEmptyHint: "\u0623\u0636\u0641 \u0623\u0645\u0631 \xAB\u0625\u0636\u0627\u0641\u0629 \u0645\u0648\u0633\u064A\u0642\u0649 \u0625\u0644\u0649 \u0627\u0644\u0645\u0639\u0631\u0636\xBB \u0641\u064A \u0646\u0635 \u0645\u0641\u0639\u0651\u0644\u060C \u0623\u0648 \u0641\u0639\u0651\u0644 \u0627\u0644\u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u062A\u0644\u0642\u0627\u0626\u064A\u0629 \u0644\u0645\u0648\u0633\u064A\u0642\u0649 \u0627\u0644\u062E\u0644\u0641\u064A\u0629. \u0633\u062A\u0638\u0647\u0631 \u0627\u0644\u0639\u0646\u0627\u0635\u0631 \u0647\u0646\u0627 \u062A\u0644\u0642\u0627\u0626\u064A\u064B\u0627.",
    fragmentEmptyTitle: "\u0644\u0645 \u062A\u064F\u062C\u0645\u0639 \u0623\u064A \u0645\u0642\u0627\u0637\u0639 \u0628\u0639\u062F",
    fragmentEmptyHint: "\u0623\u0636\u0641 \u0623\u0645\u0631 \xAB\u0625\u0636\u0627\u0641\u0629 \u0645\u0642\u0637\u0639 \u0625\u0644\u0649 \u0627\u0644\u0645\u0639\u0631\u0636\xBB \u0641\u064A \u0646\u0635 \u0645\u0641\u0639\u0651\u0644 \u0648\u0627\u062E\u062A\u0631 \u0627\u0644\u0645\u0642\u0637\u0639 \u0627\u0644\u0630\u064A \u062A\u0631\u064A\u062F \u0625\u0639\u0627\u062F\u0629 \u062A\u0634\u063A\u064A\u0644\u0647. \u0633\u064A\u0638\u0647\u0631 \u0647\u0646\u0627 \u062A\u0644\u0642\u0627\u0626\u064A\u064B\u0627.",
    searchHint: "\u062C\u0631\u0651\u0628 \u0639\u0646\u0648\u0627\u0646\u064B\u0627 \u0623\u0648 \u0645\u0635\u062F\u0631\u064B\u0627 \u0622\u062E\u0631\u060C \u0623\u0648 \u0627\u0645\u0633\u062D \u0627\u0644\u0628\u062D\u062B \u0644\u0639\u0631\u0636 \u062C\u0645\u064A\u0639 \u0639\u0646\u0627\u0635\u0631 \u0647\u0630\u0647 \u0627\u0644\u0641\u0626\u0629.",
    clearSearch: "\u0645\u0633\u062D \u0627\u0644\u0628\u062D\u062B",
    album: "\u0623\u0644\u0628\u0648\u0645",
    single: "\u0645\u0634\u0647\u062F \u0645\u0646\u0641\u0631\u062F",
    sources: "\u0645\u0635\u0627\u062F\u0631 \u0627\u0644\u0639\u0646\u0627\u0635\u0631",
    automatic: "\u0625\u0636\u0627\u0641\u0629 \u062A\u0644\u0642\u0627\u0626\u064A\u0629",
    explicit: "\u0623\u0645\u0631 \u0627\u0644\u0645\u0639\u0631\u0636",
    missing: "\u0644\u0645 \u064A\u064F\u0639\u062B\u0631 \u0639\u0644\u0649 \u0645\u0635\u062F\u0631 \u0641\u064A \u0627\u0644\u0646\u0635\u0648\u0635 \u0627\u0644\u0645\u0641\u0639\u0651\u0644\u0629\u061B \u062A\u0645 \u0627\u0644\u0627\u062D\u062A\u0641\u0627\u0638 \u0628\u0627\u0644\u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0645\u062D\u0641\u0648\u0638.",
    issues: "\u0639\u0646\u0627\u0635\u0631 \u062A\u062D\u062A\u0627\u062C \u0625\u0644\u0649 \u0645\u0631\u0627\u062C\u0639\u0629",
    dynamic: "\u064A\u062D\u062F\u062F \u0645\u062A\u063A\u064A\u0631 \u0647\u0630\u0627 \u0627\u0644\u0639\u0646\u0635\u0631\u061B \u0644\u0627 \u064A\u0645\u0643\u0646 \u0645\u0639\u0631\u0641\u0629 \u0642\u064A\u0645\u062A\u0647 \u0648\u0642\u062A \u0627\u0644\u062A\u0634\u063A\u064A\u0644 \u0645\u0646 \u0627\u0644\u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u062B\u0627\u0628\u062A.",
    invalid: "\u0645\u0639\u0644\u0645\u0627\u062A \u0627\u0644\u0645\u0639\u0631\u0636 \u0646\u0627\u0642\u0635\u0629 \u0623\u0648 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629.",
    custom: "\u064A\u0633\u062A\u062E\u062F\u0645 \u0637\u0631\u064A\u0642\u0629 \u0645\u0639\u0631\u0636 \u0645\u062E\u0635\u0635\u0629 \u062E\u0627\u0631\u062C \u063A\u0644\u0627\u0641 \u0627\u0644\u0644\u0639\u0628\u0629 \u0627\u0644\u0627\u0641\u062A\u0631\u0627\u0636\u064A.",
    failed: "\u062A\u0639\u0630\u0631 \u062D\u0641\u0638 \u0627\u0644\u062A\u0631\u062A\u064A\u0628",
    invalidPosition: "\u0623\u062F\u062E\u0644 \u0639\u062F\u062F\u064B\u0627 \u0635\u062D\u064A\u062D\u064B\u0627 \u0636\u0645\u0646 \u0646\u0637\u0627\u0642 \u0627\u0644\u0645\u0648\u0627\u0636\u0639 \u0627\u0644\u0645\u0639\u0631\u0648\u0636.",
    saved: "\u062A\u0645 \u062D\u0641\u0638 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0645\u0639\u0631\u0636",
    mode: "\u0644\u0627 \u064A\u0648\u062C\u062F \u062A\u0631\u062A\u064A\u0628 \u0645\u062D\u0641\u0648\u0638: \u064A\u064F\u0639\u0631\u0636 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0646\u0635. \u0637\u0628\u0651\u0642\u0647 \u0623\u0648 \u0627\u0646\u0642\u0644 \u0639\u0646\u0635\u0631\u064B\u0627 \u0644\u0644\u062D\u0641\u0638.",
    configured: "\u062A\u0645 \u062D\u0641\u0638 \u0627\u0644\u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0645\u062E\u0635\u0635\u061B \u062A\u064F\u0637\u0628\u0651\u0642 \u0627\u0644\u062A\u063A\u064A\u064A\u0631\u0627\u062A \u062A\u0644\u0642\u0627\u0626\u064A\u064B\u0627."
  }
};

// src/gallery-character-i18n.ts
var ke = {
  characters: "Characters",
  charactersHint: "Separate names with commas; leave blank for Other",
  saveCharacters: "Save characters",
  addPlaceholder: "Add fragment slot",
  chooseFragment: "Choose a fragment",
  removePlaceholder: "Remove slot",
  placeholderHint: "Reserve a locked slot here. Unlock it with Add fragment to gallery in the script."
}, D = {
  "en-US": ke,
  "zh-CN": { characters: "\u6240\u5C5E\u89D2\u8272", charactersHint: "\u591A\u4E2A\u89D2\u8272\u7528\u9017\u53F7\u5206\u9694\uFF0C\u7559\u7A7A\u4E3A\u5176\u4ED6", saveCharacters: "\u4FDD\u5B58\u89D2\u8272", addPlaceholder: "\u6DFB\u52A0\u7247\u6BB5\u5360\u4F4D", chooseFragment: "\u9009\u62E9\u7247\u6BB5", removePlaceholder: "\u79FB\u9664\u5360\u4F4D", placeholderHint: "\u63D0\u524D\u9884\u7559\u672A\u89E3\u9501\u4F4D\u7F6E\uFF1B\u5728\u5267\u672C\u4E2D\u4F7F\u7528\u300C\u52A0\u5165\u7247\u6BB5\u9274\u8D4F\u300D\u89E3\u9501\u3002" },
  "zh-TW": { characters: "\u6240\u5C6C\u89D2\u8272", charactersHint: "\u591A\u500B\u89D2\u8272\u4EE5\u9017\u865F\u5206\u9694\uFF0C\u7559\u7A7A\u70BA\u5176\u4ED6", saveCharacters: "\u5132\u5B58\u89D2\u8272", addPlaceholder: "\u65B0\u589E\u7247\u6BB5\u9810\u7559\u4F4D\u7F6E", chooseFragment: "\u9078\u64C7\u7247\u6BB5", removePlaceholder: "\u79FB\u9664\u9810\u7559\u4F4D\u7F6E", placeholderHint: "\u9810\u5148\u4FDD\u7559\u672A\u89E3\u9396\u7684\u4F4D\u7F6E\uFF1B\u5728\u5287\u672C\u4E2D\u4F7F\u7528\u300C\u52A0\u5165\u7247\u6BB5\u9451\u8CDE\u300D\u89E3\u9396\u3002" },
  "ja-JP": { characters: "\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC", charactersHint: "\u8907\u6570\u306E\u540D\u524D\u306F\u30AB\u30F3\u30DE\u3067\u533A\u5207\u308A\u307E\u3059\u3002\u7A7A\u6B04\u306F\u300C\u305D\u306E\u4ED6\u300D", saveCharacters: "\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC\u3092\u4FDD\u5B58", addPlaceholder: "\u65AD\u7247\u306E\u67A0\u3092\u8FFD\u52A0", chooseFragment: "\u65AD\u7247\u3092\u9078\u629E", removePlaceholder: "\u67A0\u3092\u524A\u9664", placeholderHint: "\u672A\u89E3\u653E\u306E\u67A0\u3092\u4E88\u7D04\u3057\u307E\u3059\u3002\u30B7\u30CA\u30EA\u30AA\u306E\u300C\u65AD\u7247\u9451\u8CDE\u306B\u8FFD\u52A0\u300D\u3067\u89E3\u653E\u3057\u3066\u304F\u3060\u3055\u3044\u3002" },
  "ar-SA": { characters: "\u0627\u0644\u0634\u062E\u0635\u064A\u0627\u062A", charactersHint: "\u0627\u0641\u0635\u0644 \u0627\u0644\u0623\u0633\u0645\u0627\u0621 \u0628\u0641\u0648\u0627\u0635\u0644\u061B \u0627\u062A\u0631\u0643 \u0627\u0644\u062D\u0642\u0644 \u0641\u0627\u0631\u063A\u064B\u0627 \u0644\u0641\u0626\u0629 \xAB\u0623\u062E\u0631\u0649\xBB", saveCharacters: "\u062D\u0641\u0638 \u0627\u0644\u0634\u062E\u0635\u064A\u0627\u062A", addPlaceholder: "\u0625\u0636\u0627\u0641\u0629 \u062E\u0627\u0646\u0629 \u0644\u0645\u0642\u0637\u0639", chooseFragment: "\u0627\u062E\u062A\u064A\u0627\u0631 \u0645\u0642\u0637\u0639", removePlaceholder: "\u0625\u0632\u0627\u0644\u0629 \u0627\u0644\u062E\u0627\u0646\u0629", placeholderHint: "\u0627\u062D\u062C\u0632 \u062E\u0627\u0646\u0629 \u0645\u0642\u0641\u0644\u0629 \u0647\u0646\u0627\u060C \u0648\u0627\u0641\u062A\u062D\u0647\u0627 \u0628\u0623\u0645\u0631 \xAB\u0625\u0636\u0627\u0641\u0629 \u0645\u0642\u0637\u0639 \u0625\u0644\u0649 \u0627\u0644\u0645\u0639\u0631\u0636\xBB \u0641\u064A \u0627\u0644\u0633\u064A\u0646\u0627\u0631\u064A\u0648." },
  "de-DE": { characters: "Charaktere", charactersHint: "Namen durch Kommas trennen; leer f\xFCr Sonstige", saveCharacters: "Charaktere speichern", addPlaceholder: "Fragmentplatz hinzuf\xFCgen", chooseFragment: "Fragment ausw\xE4hlen", removePlaceholder: "Platz entfernen", placeholderHint: "Hier einen gesperrten Platz reservieren und im Skript mit \u201EFragment zur Galerie hinzuf\xFCgen\u201C freischalten." },
  "fr-FR": { characters: "Personnages", charactersHint: "S\xE9parez les noms par des virgules ; laissez vide pour Autres", saveCharacters: "Enregistrer les personnages", addPlaceholder: "Ajouter un emplacement de fragment", chooseFragment: "Choisir un fragment", removePlaceholder: "Retirer l\u2019emplacement", placeholderHint: "R\xE9servez un emplacement verrouill\xE9, puis d\xE9bloquez-le avec \xAB Ajouter un fragment \xE0 la galerie \xBB dans le sc\xE9nario." },
  "it-IT": { characters: "Personaggi", charactersHint: "Separa i nomi con virgole; lascia vuoto per Altri", saveCharacters: "Salva personaggi", addPlaceholder: "Aggiungi uno spazio per frammento", chooseFragment: "Scegli un frammento", removePlaceholder: "Rimuovi spazio", placeholderHint: "Riserva uno spazio bloccato, poi sbloccalo con \xABAggiungi frammento alla galleria\xBB nel copione." }
};

// src/scene-gallery-default-i18n.ts
var Z = {
  "zh-CN": { label: "\u9ED8\u8BA4\u5C55\u793A\u65F6\u81EA\u52A8\u52A0\u5165\u9274\u8D4F", description: "\u4EC5\u5F71\u54CD\u65B0\u5EFA\u573A\u666F\u5757\uFF1B\u5DF2\u6709\u573A\u666F\u5757\u548C\u590D\u5236\u7684\u573A\u666F\u5757\u4FDD\u7559\u539F\u914D\u7F6E\u3002" },
  "zh-TW": { label: "\u9810\u8A2D\u5728\u986F\u793A\u6642\u81EA\u52D5\u52A0\u5165\u9451\u8CDE", description: "\u50C5\u5F71\u97FF\u65B0\u5EFA\u7684\u5834\u666F\u5340\u584A\uFF1B\u65E2\u6709\u53CA\u8907\u88FD\u7684\u5834\u666F\u5340\u584A\u4FDD\u7559\u539F\u8A2D\u5B9A\u3002" },
  "ja-JP": { label: "\u8868\u793A\u6642\u306B\u9451\u8CDE\u3078\u81EA\u52D5\u8FFD\u52A0\uFF08\u65B0\u898F\u30B7\u30FC\u30F3\u306E\u521D\u671F\u5024\uFF09", description: "\u65B0\u898F\u4F5C\u6210\u3059\u308B\u30B7\u30FC\u30F3\u30D6\u30ED\u30C3\u30AF\u306B\u306E\u307F\u9069\u7528\u3057\u307E\u3059\u3002\u65E2\u5B58\u30FB\u8907\u88FD\u3057\u305F\u30D6\u30ED\u30C3\u30AF\u306E\u8A2D\u5B9A\u306F\u5909\u308F\u308A\u307E\u305B\u3093\u3002" },
  "en-US": { label: "Auto-add to gallery when shown by default", description: "Applies only to new scene blocks. Existing and duplicated blocks keep their settings." },
  "ar-SA": { label: "\u0627\u0644\u0625\u0636\u0627\u0641\u0629 \u062A\u0644\u0642\u0627\u0626\u064A\u064B\u0627 \u0625\u0644\u0649 \u0627\u0644\u0645\u0639\u0631\u0636 \u0639\u0646\u062F \u0627\u0644\u0639\u0631\u0636 \u0627\u0641\u062A\u0631\u0627\u0636\u064A\u064B\u0627", description: "\u064A\u0646\u0637\u0628\u0642 \u0641\u0642\u0637 \u0639\u0644\u0649 \u0643\u062A\u0644 \u0627\u0644\u0645\u0634\u0627\u0647\u062F \u0627\u0644\u062C\u062F\u064A\u062F\u0629. \u062A\u062D\u062A\u0641\u0638 \u0627\u0644\u0643\u062A\u0644 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u0648\u0627\u0644\u0645\u0646\u0633\u0648\u062E\u0629 \u0628\u0625\u0639\u062F\u0627\u062F\u0627\u062A\u0647\u0627." },
  "de-DE": { label: "Beim Anzeigen standardm\xE4\xDFig zur Galerie hinzuf\xFCgen", description: "Gilt nur f\xFCr neue Szenenbl\xF6cke. Bestehende und duplizierte Bl\xF6cke behalten ihre Einstellungen." },
  "fr-FR": { label: "Ajouter \xE0 la galerie \xE0 l\u2019affichage par d\xE9faut", description: "S\u2019applique uniquement aux nouveaux blocs de sc\xE8ne. Les blocs existants et dupliqu\xE9s conservent leurs r\xE9glages." },
  "it-IT": { label: "Aggiungi alla galleria alla visualizzazione per impostazione predefinita", description: "Si applica solo ai nuovi blocchi scena. I blocchi esistenti e duplicati mantengono le proprie impostazioni." }
};

// src/gallery-entry-sources.tsx
import { Dialog as O, Portal as ze, chakra as J } from "@chakra-ui/react";
import { useState as ye } from "react";
import { toast as He, useStoryBlockNavigation as Te, useStudioLocale as Oe } from "@avg-studio/studio-ui";
import { jsx as w, jsxs as T } from "react/jsx-runtime";
function fe({ entry: e }) {
  let a = Oe(), c = Te(), [s, d] = ye(!1), [y, G] = ye(null), t = $[a] ?? $["en-US"], r = D[a] ?? D["en-US"], b = `${e.title} \xB7 ${t.sources} (${e.sources.length})`;
  return /* @__PURE__ */ T(
    O.Root,
    {
      placement: "center",
      scrollBehavior: "inside",
      lazyMount: !0,
      unmountOnExit: !0,
      open: s,
      onOpenChange: ({ open: f }) => d(f),
      restoreFocus: !y,
      onExitComplete: () => {
        y && (y.navigate(y.location) || He({ title: t.sourceMissing, type: "warning" }), G(null));
      },
      children: [
        /* @__PURE__ */ w(O.Trigger, { asChild: !0, children: /* @__PURE__ */ w(
          J.button,
          {
            type: "button",
            "aria-label": b,
            title: b,
            w: "28px",
            h: "28px",
            flexShrink: 0,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "4px",
            color: "var(--fg-tertiary)",
            bg: "transparent",
            _hover: { bg: "var(--accent-soft)", color: "var(--accent-link)" },
            _focusVisible: { outline: "2px solid var(--accent)", outlineOffset: "2px" },
            children: /* @__PURE__ */ w("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", "aria-hidden": "true", children: /* @__PURE__ */ w("path", { d: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" }) })
          }
        ) }),
        /* @__PURE__ */ T(ze, { children: [
          /* @__PURE__ */ w(O.Backdrop, { bg: "rgba(0,0,0,0.4)", zIndex: 3e3 }),
          /* @__PURE__ */ w(O.Positioner, { zIndex: 3001, children: /* @__PURE__ */ T(
            O.Content,
            {
              "data-studio-user-content": !0,
              dir: a === "ar-SA" ? "rtl" : "ltr",
              w: "calc(100vw - 32px)",
              maxW: "520px",
              maxH: "min(70vh, 600px)",
              overflow: "hidden",
              bg: "var(--bg-canvas)",
              color: "var(--fg-primary)",
              border: "1px solid var(--border-default)",
              borderRadius: "6px",
              boxShadow: "var(--elev-3)",
              children: [
                /* @__PURE__ */ T(O.Header, { px: "18px", pt: "16px", pb: "12px", pe: "52px", flexShrink: 0, children: [
                  /* @__PURE__ */ T(O.Title, { fontSize: "14px", fontWeight: "600", children: [
                    t.sources,
                    " (",
                    e.sources.length,
                    ")"
                  ] }),
                  /* @__PURE__ */ w(O.Description, { mt: "4px", fontSize: "12px", color: "var(--fg-secondary)", overflowWrap: "anywhere", children: e.title })
                ] }),
                /* @__PURE__ */ w(O.CloseTrigger, { asChild: !0, children: /* @__PURE__ */ w(
                  J.button,
                  {
                    type: "button",
                    "aria-label": t.close,
                    title: t.close,
                    position: "absolute",
                    top: "12px",
                    insetInlineEnd: "12px",
                    w: "28px",
                    h: "28px",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "4px",
                    color: "var(--fg-secondary)",
                    _hover: { bg: "var(--bg-muted)" },
                    _focusVisible: { outline: "2px solid var(--accent)", outlineOffset: "2px" },
                    children: /* @__PURE__ */ w("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", "aria-hidden": "true", children: /* @__PURE__ */ w("path", { d: "m6 6 12 12M6 18 18 6" }) })
                  }
                ) }),
                /* @__PURE__ */ T(O.Body, { px: "18px", pt: "12px", pb: "18px", minH: 0, overflowY: "auto", borderTop: "1px solid var(--border-subtle)", children: [
                  /* @__PURE__ */ T("div", { style: { color: "var(--fg-tertiary)", fontSize: 12, overflowWrap: "anywhere" }, children: [
                    e.kind === "cg" ? `${e.album ? t.album : t.single} \xB7 ` : "",
                    /* @__PURE__ */ w("bdi", { children: e.entryId })
                  ] }),
                  e.sources.length ? /* @__PURE__ */ w("ul", { style: { padding: 0, margin: "10px 0 0", listStyle: "none", display: "grid", gap: 8 }, children: e.sources.map((f, l) => /* @__PURE__ */ T(
                    J.li,
                    {
                      p: "10px 12px",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "4px",
                      bg: "var(--bg-subtle)",
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      overflowWrap: "anywhere",
                      css: {
                        "& [data-gallery-source-jump]": { opacity: 0 },
                        "&:is(:hover, :focus-within) [data-gallery-source-jump]": { opacity: 1 },
                        "@media (hover: none)": { "& [data-gallery-source-jump]": { opacity: 1 } }
                      },
                      children: [
                        /* @__PURE__ */ T("div", { style: { flex: 1, minWidth: 0 }, children: [
                          /* @__PURE__ */ w("div", { style: { fontSize: 13 }, children: /* @__PURE__ */ w("bdi", { children: f.dataSource ?? `${f.chapter} / ${f.fragment}` }) }),
                          /* @__PURE__ */ T("div", { style: { marginTop: 4, color: "var(--fg-tertiary)", fontSize: 12 }, children: [
                            !f.dataSource && /* @__PURE__ */ T("span", { children: [
                              f.automatic ? t.automatic : t.explicit,
                              " \xB7 "
                            ] }),
                            /* @__PURE__ */ w("bdi", { children: f.block })
                          ] })
                        ] }),
                        f.location && /* @__PURE__ */ w(
                          J.button,
                          {
                            "data-gallery-source-jump": !0,
                            type: "button",
                            "aria-label": `${t.locate} \xB7 ${f.chapter} / ${f.fragment} \xB7 ${f.block}`,
                            title: t.locate,
                            w: "28px",
                            h: "28px",
                            flexShrink: 0,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "var(--accent-link)",
                            borderRadius: "4px",
                            _hover: { bg: "var(--accent-soft)" },
                            _focusVisible: { outline: "2px solid var(--accent)", outlineOffset: "2px" },
                            onClick: () => {
                              G({ location: f.location, navigate: c }), d(!1);
                            },
                            children: /* @__PURE__ */ w("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ w("path", { d: "M7 17 17 7M7 7h10v10" }) })
                          }
                        )
                      ]
                    },
                    l
                  )) }) : /* @__PURE__ */ w("p", { style: { margin: "12px 0 0", color: "var(--fg-secondary)", fontSize: 12, lineHeight: 1.6 }, children: e.placeholder ? r.placeholderHint : t.missing })
                ] })
              ]
            }
          ) })
        ] })
      ]
    }
  );
}

// src/studio.tsx
import { Fragment as Ve, jsx as g, jsxs as I } from "react/jsx-runtime";
function U() {
  return $[ne()] ?? $["en-US"];
}
function Ge() {
  return D[ne()] ?? D["en-US"];
}
var Be = [...["cg", "music", "fragment"].map((e) => `gallery-screen.${e}Order`), "gallery-screen.sourceOrders"], ve = "gallery-screen.defaultSceneAutoAddToGallery";
function qe({ entry: e, index: a, count: c, move: s, dragging: d, target: y, startDrag: G, over: t, drop: r, endDrag: b, remove: f }) {
  let l = U(), v = Ge(), [S, p] = N(String(a));
  te(() => p(String(a)), [a]);
  let n = () => {
    let E = Number(S);
    if (!S.trim() || !Number.isInteger(E) || E < 0 || E >= c) {
      ae({ title: l.invalidPosition, type: "warning" });
      return;
    }
    s(E);
  };
  return /* @__PURE__ */ I(
    "li",
    {
      "data-gallery-entry": e.entryId,
      "data-gallery-position": a,
      onDragOver: (E) => {
        E.preventDefault(), E.dataTransfer.dropEffect = "move", t();
      },
      onDrop: (E) => {
        E.preventDefault(), r();
      },
      style: {
        minWidth: 0,
        border: `1px solid ${y ? "var(--accent)" : "var(--border-subtle)"}`,
        borderRadius: 8,
        background: y ? "var(--bg-muted)" : "var(--bg-canvas)",
        listStyle: "none",
        overflow: "hidden",
        opacity: d ? 0.55 : 1,
        boxShadow: y ? "0 0 0 2px var(--accent-ring)" : void 0
      },
      children: [
        /* @__PURE__ */ I(
          "button",
          {
            type: "button",
            draggable: !0,
            "aria-label": `${e.title} \xB7 ${l.drag}`,
            title: l.dragHint,
            onDragStart: (E) => {
              E.dataTransfer.effectAllowed = "move", E.dataTransfer.setData("text/plain", e.entryId), G();
            },
            onDragEnd: b,
            onKeyDown: (E) => {
              if (!E.altKey) return;
              let i = ["ArrowLeft", "ArrowUp"].includes(E.key) ? -1 : ["ArrowRight", "ArrowDown"].includes(E.key) ? 1 : 0;
              i && (E.preventDefault(), s(Math.max(0, Math.min(c - 1, a + i))));
            },
            style: { display: "block", width: "100%", padding: 0, border: 0, position: "relative", background: "var(--bg-muted)", color: "var(--fg-secondary)", cursor: d ? "grabbing" : "grab", aspectRatio: "16 / 9", outlineOffset: -3 },
            children: [
              /* @__PURE__ */ g("div", { style: { pointerEvents: "none", height: "100%" }, children: /* @__PURE__ */ g(Le, { layers: e.previewLayers ?? [], alt: e.title, fallback: /* @__PURE__ */ I("span", { style: { display: "grid", gap: 6, justifyItems: "center", fontSize: 12 }, children: [
                /* @__PURE__ */ g("span", { "aria-hidden": "true", style: { fontSize: 30 }, children: e.kind === "music" ? "\u266B" : e.kind === "fragment" ? "\u25B7" : "\u25A7" }),
                e.kind === "music" ? l.music : l.noCover
              ] }) }) }),
              /* @__PURE__ */ g("span", { style: { position: "absolute", insetInlineStart: 8, top: 8, background: "var(--bg-canvas)", color: "var(--fg-primary)", border: "1px solid var(--border-subtle)", borderRadius: 4, padding: "2px 6px", fontSize: 12 }, children: a }),
              /* @__PURE__ */ g("span", { "aria-hidden": "true", style: { position: "absolute", insetInlineEnd: 8, top: 8, background: "var(--bg-canvas)", borderRadius: 4, padding: "2px 6px" }, children: "\u283F" })
            ]
          }
        ),
        /* @__PURE__ */ I("div", { style: { padding: 10, display: "grid", gap: 8 }, children: [
          /* @__PURE__ */ g("div", { style: { fontWeight: 500, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, title: e.title, children: e.title }),
          /* @__PURE__ */ I("div", { style: { display: "flex", alignItems: "flex-end", gap: 8 }, children: [
            /* @__PURE__ */ I("div", { style: { flex: 1, minWidth: 0, display: "grid", gap: 8 }, children: [
              /* @__PURE__ */ I(re, { gap: "xs", wrap: !0, children: [
                /* @__PURE__ */ g("span", { style: { color: "var(--fg-secondary)", fontSize: 12 }, children: l.position }),
                /* @__PURE__ */ g("div", { style: { width: 52 }, children: /* @__PURE__ */ g(be, { value: S, onChange: p, ariaLabel: `${e.title} \xB7 ${l.position} (0\u2013${c - 1})` }) }),
                /* @__PURE__ */ g(j, { onClick: n, children: l.move })
              ] }),
              f && /* @__PURE__ */ g(j, { onClick: f, children: v.removePlaceholder })
            ] }),
            /* @__PURE__ */ g(fe, { entry: e })
          ] })
        ] })
      ]
    }
  );
}
function L({ title: e, description: a, onClear: c }) {
  let s = U();
  return /* @__PURE__ */ I("div", { style: { minHeight: "var(--gallery-notice-min-height, 120px)", boxSizing: "border-box", padding: "var(--gallery-notice-padding, 24px 16px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, textAlign: "center" }, children: [
    /* @__PURE__ */ I("div", { role: "status", children: [
      /* @__PURE__ */ g("p", { style: { margin: 0, color: "var(--fg-primary)", fontSize: 14, fontWeight: 500 }, children: e }),
      a && /* @__PURE__ */ g("p", { style: { margin: "6px 0 0", maxWidth: 560, color: "var(--fg-secondary)", fontSize: 12, lineHeight: 1.6 }, children: a })
    ] }),
    c && /* @__PURE__ */ g(j, { onClick: c, children: s.clearSearch })
  ] });
}
function We({ kind: e, entries: a, ready: c, binding: s }) {
  let d = U(), y = Ge(), G = Se(), [t, r] = F(`gallery-screen.${e}Order`), [b, f] = F("gallery-screen.sourceOrders"), l = Ee(e, s.sharedSource, s.slotSource), v = P(() => l === e ? t : b?.filter((u) => u.scope === l), [l, e, t, b]), [S, p] = N(""), [n, E] = N(null), [i, C] = N(null), k = Me(null), o = P(() => e === "fragment" && l === e ? Q(G) : [], [e, l, G]), m = P(() => K(a, e, v, { placeholders: o, retainMissing: l !== e }), [a, e, v, o, l]), [z, A] = N(""), M = P(() => {
    let u = new Set(m.map((x) => x.entryId));
    return o.filter((x) => !u.has(x.entryId));
  }, [o, m]), Ce = P(() => M.map((u) => u.ref), [M]), Y = () => {
    E(null), C(null);
  };
  te(Y, [m, S, e]);
  let _ = (u) => {
    if (!l) return;
    (l === e ? r(u) : f([
      ...(b ?? []).filter((H) => H.scope !== l),
      ...(u ?? []).map((H) => ({ ...R(H), scope: l }))
    ])) || ae({ title: d.failed, type: "error" });
  }, ie = (u, x) => {
    m[x]?.entryId !== u && _(pe(m, u, x));
  }, oe = m.map((u, x) => ({ entry: u, index: x })).filter(({ entry: u }) => `${u.title} ${u.entryId} ${u.characters ?? ""} ${u.sources.map((x) => `${x.chapter} ${x.fragment}`).join(" ")}`.toLocaleLowerCase().includes(S.toLocaleLowerCase()));
  if (!c) return /* @__PURE__ */ g(L, { title: d.loading });
  if (!l) return /* @__PURE__ */ g(L, { title: d.noSources, description: d.noSourcesHint });
  let le = e === "fragment" && l === e && o.length > 0 ? /* @__PURE__ */ I(re, { gap: "xs", wrap: !0, children: [
    /* @__PURE__ */ g("div", { style: { flex: "1 1 160px", minWidth: 0 }, children: /* @__PURE__ */ g(
      Re,
      {
        candidates: Ce,
        ariaLabel: y.chooseFragment,
        value: M.find((u) => u.entryId === z)?.ref,
        onChange: (u) => A(`${u.chapterId}:${u.fragmentId}`)
      }
    ) }),
    /* @__PURE__ */ g(j, { title: y.placeholderHint, disabled: !M.some((u) => u.entryId === z), onClick: () => {
      M.some((u) => u.entryId === z) && (_([...m.map(R), { entryId: z, placeholder: !0 }]), A(""));
    }, children: y.addPlaceholder })
  ] }) : null;
  return m.length ? /* @__PURE__ */ I("div", { style: { paddingBottom: 14 }, children: [
    le,
    /* @__PURE__ */ I("p", { style: { color: "var(--fg-tertiary)", fontSize: 12 }, title: d.dragHint, children: [
      v?.length ? d.configured : l === e ? d.mode : d.sourceMode,
      " ",
      d.drag
    ] }),
    /* @__PURE__ */ I(re, { justify: "between", wrap: !0, children: [
      /* @__PURE__ */ g("div", { ref: k, style: { flex: "1 1 160px" }, children: /* @__PURE__ */ g(be, { value: S, onChange: p, placeholder: d.search, ariaLabel: d.search }) }),
      /* @__PURE__ */ g(j, { onClick: () => _(K(a, e).map((u) => R(m.find((x) => x.entryId === u.entryId) ?? u)).concat(m.filter((u) => !a.some((x) => x.kind === e && x.entryId === u.entryId)).map(R))), children: l === e ? d.script : d.sourceOrder }),
      /* @__PURE__ */ g(j, { disabled: !v?.length, onClick: () => _(), children: d.reset })
    ] }),
    oe.length ? /* @__PURE__ */ g("ol", { start: 0, style: { padding: 0, margin: "12px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 200px), 1fr))", gap: 12, alignItems: "start" }, children: oe.map(({ entry: u, index: x }) => /* @__PURE__ */ g(
      qe,
      {
        entry: u,
        index: x,
        count: m.length,
        remove: e === "fragment" && !a.some((H) => H.entryId === u.entryId) ? () => _(m.filter((H) => H.entryId !== u.entryId).map(R)) : void 0,
        dragging: n === u.entryId,
        target: i === u.entryId && n !== u.entryId,
        startDrag: () => {
          E(u.entryId), C(null);
        },
        over: () => {
          n && C(u.entryId);
        },
        drop: () => {
          n && m.some((H) => H.entryId === n) && ie(n, x), Y();
        },
        endDrag: Y,
        move: (H) => ie(u.entryId, H)
      },
      u.entryId
    )) }) : /* @__PURE__ */ g(L, { title: d.empty, description: d.searchHint, onClear: () => {
      p(""), k.current?.querySelector("input")?.focus();
    } })
  ] }) : /* @__PURE__ */ I(Ve, { children: [
    le,
    /* @__PURE__ */ g(L, { title: d[`${e}EmptyTitle`], description: l === e ? d[`${e}EmptyHint`] : d.sourceEmptyHint })
  ] });
}
function Ke({ kind: e, groups: a, ready: c }) {
  let s = U(), [d, y] = N(""), G = a.find(({ binding: f }) => f.id === d) ?? a[0];
  if (!c) return /* @__PURE__ */ g(L, { title: s.loading });
  if (!G) return /* @__PURE__ */ g(L, { title: s.noGallery, description: s.noGalleryHint });
  let { binding: t, entries: r, unavailable: b } = G;
  return /* @__PURE__ */ I("div", { children: [
    a.length > 1 && /* @__PURE__ */ g(
      $e,
      {
        value: t.id,
        onChange: y,
        ariaLabel: s.galleryComponent,
        options: a.map(({ binding: f }) => ({ value: f.id, label: f.name }))
      }
    ),
    b ? /* @__PURE__ */ g(L, { title: s.sourceFailed }) : /* @__PURE__ */ g(We, { kind: e, entries: r, ready: c, binding: t }, JSON.stringify([e, t.sharedSource, t.slotSource]))
  ] });
}
function Ue() {
  let e = U(), a = ne(), c = Z[a] ?? Z["en-US"], [s, d] = F(ve), [y, G] = F("gallery-screen.cgOrder"), [t, r] = F("gallery-screen.musicOrder"), [b, f] = F("gallery-screen.fragmentOrder"), [l] = F("gallery-screen.sourceOrders"), v = { cg: y, music: t, fragment: b }, S = Se(), p = je(), n = P(() => X(S), [S]), E = P(() => Q(S), [S]), i = P(() => ({ catalog: X(S, !0), placeholders: Q(S, !0) }), [S]);
  te(() => {
    if (!(!S.ready || !p.ready || p.error || i.catalog.issues.length))
      for (let [o, m, z] of [
        ["cg", y, G],
        ["music", t, r],
        ["fragment", b, f]
      ]) {
        if (!Array.isArray(m) || Object.values(he(o)).some((M) => p.unavailableSources.includes(M))) continue;
        let A = ge(i.catalog.entries, o, m, i.placeholders);
        JSON.stringify(A) !== JSON.stringify(m) && !z(A) && ae({ title: e.failed, type: "error" });
      }
  }, [S.ready, p.ready, p.error, p.unavailableSources, i, y, t, b, G, r, f, e.failed]);
  let C = P(() => p.galleries.map((o) => ({
    binding: o,
    entries: me(o, p, n.entries),
    unavailable: [o.sharedSource, o.slotSource].some((m) => p.unavailableSources.includes(m))
  })), [p, n]), k = (o) => new Set(C.filter((m) => m.binding.kind === o).flatMap(({ binding: m, entries: z }) => {
    let A = _e(o, m.sharedSource, m.slotSource, v[o], l);
    return K(z, o, Array.isArray(A) ? A : [], {
      placeholders: E,
      retainMissing: Ee(o, m.sharedSource, m.slotSource) !== o
    }).map((M) => M.entryId);
  })).size;
  return /* @__PURE__ */ g("div", { dir: a === "ar-SA" ? "rtl" : "ltr", children: /* @__PURE__ */ I(Fe, { children: [
    /* @__PURE__ */ g(
      ee,
      {
        title: c.label,
        description: c.description,
        actions: /* @__PURE__ */ g(De, { checked: s === !0, onChange: d, ariaLabel: c.label })
      }
    ),
    /* @__PURE__ */ g(ee, { title: e.title, description: e.description, children: p.error ? /* @__PURE__ */ g(L, { title: e.sourceFailed }) : /* @__PURE__ */ g(Ne, { ariaLabel: e.title, items: ["cg", "music", "fragment"].map((o) => ({
      value: o,
      label: `${e[o]} (${k(o)})`,
      content: /* @__PURE__ */ g(Ke, { kind: o, groups: C.filter((m) => m.binding.kind === o), ready: S.ready && p.ready })
    })) }) }),
    !!n.issues.length && C.some(({ binding: o }) => [o.sharedSource, o.slotSource].some((m) => Object.values(he(o.kind)).includes(m))) && /* @__PURE__ */ g(ee, { title: `${e.issues} (${n.issues.length})`, collapsible: !0, defaultOpen: !1, children: n.issues.map(({ reason: o, source: m }, z) => /* @__PURE__ */ I("p", { style: { color: "var(--fg-secondary)", fontSize: 12, overflowWrap: "anywhere" }, children: [
      m.chapter,
      " / ",
      m.fragment,
      " / ",
      m.block,
      /* @__PURE__ */ g("br", {}),
      e[o]
    ] }, z)) }),
    /* @__PURE__ */ g(Pe, { exclude: [...Be, ve] })
  ] }) });
}
var hr = Ue;
export {
  hr as settingsPage
};
