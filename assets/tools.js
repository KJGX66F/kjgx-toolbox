"use strict";
/* 科技共享工具箱共享逻辑：全部在浏览器本地运行，不上传任何输入。 */

/* ---------- Base64 ---------- */
function encodeB64(str, urlSafe) {
  var bytes = new TextEncoder().encode(str);
  var bin = "";
  bytes.forEach(function (b) { bin += String.fromCharCode(b); });
  var out = btoa(bin);
  if (urlSafe) out = out.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return out;
}
function decodeB64(str, urlSafe) {
  var t = String(str).trim().replace(/\s+/g, "");
  if (urlSafe || /[-_]/.test(t)) t = t.replace(/-/g, "+").replace(/_/g, "/");
  while (t.length % 4) t += "=";
  var bin = atob(t);
  var bytes = Uint8Array.from(bin, function (c) { return c.charCodeAt(0); });
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

/* ---------- UUID ---------- */
function oneUUID() {
  if (globalThis.crypto && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  var b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  var h = Array.from(b, function (x) { return x.toString(16).padStart(2, "0"); }).join("");
  return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
}
function generateUUIDs(count, upper) {
  var list = [];
  for (var i = 0; i < count; i++) {
    var u = oneUUID();
    list.push(upper ? u.toUpperCase() : u);
  }
  return list;
}

/* ---------- Token ---------- */
var TOKEN_SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>?"
};
function generateToken(length, sets) {
  var pool = "";
  Object.keys(TOKEN_SETS).forEach(function (k) { if (sets[k]) pool += TOKEN_SETS[k]; });
  if (!pool) throw new Error("至少勾选一种字符");
  var out = "";
  var limit = Math.floor(0x100000000 / pool.length) * pool.length;
  while (out.length < length) {
    var buf = new Uint32Array(length - out.length);
    crypto.getRandomValues(buf);
    for (var i = 0; i < buf.length && out.length < length; i++) {
      if (buf[i] < limit) out += pool[buf[i] % pool.length];
    }
  }
  return out;
}

/* ---------- Hash ---------- */
function shaHex(algo, text) {
  var data = new TextEncoder().encode(text);
  return crypto.subtle.digest(algo, data).then(function (buf) {
    return Array.from(new Uint8Array(buf), function (b) {
      return b.toString(16).padStart(2, "0");
    }).join("");
  });
}

/* ---------- URL ---------- */
function urlEncode(str) { return encodeURIComponent(str); }
function urlDecode(str) { return decodeURIComponent(String(str).trim()); }

/* ---------- 页面交互 ---------- */
function copyText(text, btn) {
  if (!text) return;
  function done() {
    if (!btn) return;
    var old = btn.textContent;
    btn.textContent = "已复制 ✓";
    setTimeout(function () { btn.textContent = old; }, 1500);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
  } else { fallback(); }
  function fallback() {
    var ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* 忽略 */ }
    document.body.removeChild(ta);
    done();
  }
}
function $(id) { return document.getElementById(id); }

function initBase64() {
  var encIn = $("encIn"); if (!encIn) return;
  var encOut = $("encOut"), decIn = $("decIn"), decOut = $("decOut");
  function runEnc() {
    encOut.value = encIn.value ? encodeB64(encIn.value, $("encUrl").checked) : "";
    $("encCount").textContent = encOut.value ? encOut.value.length + " 个字符" : "";
  }
  function runDec() {
    var err = $("decErr"); err.textContent = "";
    if (!decIn.value.trim()) { decOut.value = ""; $("decCount").textContent = ""; return; }
    try {
      decOut.value = decodeB64(decIn.value, $("decUrl").checked);
      $("decCount").textContent = decOut.value.length + " 个字符";
    } catch (e) {
      decOut.value = ""; $("decCount").textContent = "";
      err.textContent = "解不出来：这串字符不是完整的 Base64，检查有没有复制漏。";
    }
  }
  encIn.addEventListener("input", runEnc);
  decIn.addEventListener("input", runDec);
  $("encUrl").addEventListener("change", runEnc);
  $("decUrl").addEventListener("change", runDec);
  $("encCopy").addEventListener("click", function () { copyText(encOut.value, this); });
  $("decCopy").addEventListener("click", function () { copyText(decOut.value, this); });
  $("exampleBtn").addEventListener("click", function () {
    encIn.value = "科技共享，纯小白也能用"; runEnc();
    decIn.value = encOut.value; runDec();
  });
  $("clearBtn").addEventListener("click", function () {
    encIn.value = ""; decIn.value = ""; runEnc(); runDec();
  });
}

function initUUID() {
  var out = $("uuidOut"); if (!out) return;
  function run() {
    var n = parseInt($("uuidCount").value, 10) || 1;
    out.value = generateUUIDs(n, $("uuidUpper").checked).join("\n");
    $("uuidInfo").textContent = "共 " + n + " 个";
  }
  $("uuidCount").addEventListener("change", run);
  $("uuidUpper").addEventListener("change", run);
  $("uuidRegen").addEventListener("click", run);
  $("uuidCopy").addEventListener("click", function () { copyText(out.value, this); });
  run();
}

function initToken() {
  var out = $("tokenOut"); if (!out) return;
  function run() {
    var len = Math.min(256, Math.max(4, parseInt($("tokenLen").value, 10) || 32));
    var sets = {
      lower: $("setLower").checked, upper: $("setUpper").checked,
      digits: $("setDigits").checked, symbols: $("setSymbols").checked
    };
    var err = $("tokenErr"); err.textContent = "";
    try {
      out.value = generateToken(len, sets);
      $("tokenInfo").textContent = out.value.length + " 个字符";
    } catch (e) {
      out.value = ""; $("tokenInfo").textContent = "";
      err.textContent = "至少勾选一种字符，才能生成。";
    }
  }
  ["tokenLen", "setLower", "setUpper", "setDigits", "setSymbols"].forEach(function (id) {
    $(id).addEventListener("change", run);
  });
  $("tokenRegen").addEventListener("click", run);
  $("tokenCopy").addEventListener("click", function () { copyText(out.value, this); });
  run();
}

function initHash() {
  var input = $("hashIn"); if (!input) return;
  var algos = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];
  var timer = null;
  function run() {
    var text = input.value;
    algos.forEach(function (algo) {
      var el = $("hash-" + algo);
      if (!text) { el.value = ""; return; }
      shaHex(algo, text).then(function (hex) {
        if (input.value === text) el.value = hex;
      }).catch(function () { el.value = ""; });
    });
    $("hashCount").textContent = text ? text.length + " 个字符" : "";
  }
  input.addEventListener("input", function () {
    clearTimeout(timer); timer = setTimeout(run, 120);
  });
  document.querySelectorAll("[data-copy-hash]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyText($("hash-" + btn.getAttribute("data-copy-hash")).value, btn);
    });
  });
  $("hashClear").addEventListener("click", function () { input.value = ""; run(); });
}

function initURL() {
  var encIn = $("urlEncIn"); if (!encIn) return;
  var encOut = $("urlEncOut"), decIn = $("urlDecIn"), decOut = $("urlDecOut");
  function runEnc() {
    encOut.value = encIn.value ? urlEncode(encIn.value) : "";
    $("urlEncCount").textContent = encOut.value ? encOut.value.length + " 个字符" : "";
  }
  function runDec() {
    var err = $("urlDecErr"); err.textContent = "";
    if (!decIn.value.trim()) { decOut.value = ""; $("urlDecCount").textContent = ""; return; }
    try {
      decOut.value = urlDecode(decIn.value);
      $("urlDecCount").textContent = decOut.value.length + " 个字符";
    } catch (e) {
      decOut.value = ""; $("urlDecCount").textContent = "";
      err.textContent = "解不出来：这串字符不是完整的 URL 编码，检查 % 后面的两位有没有复制漏。";
    }
  }
  encIn.addEventListener("input", runEnc);
  decIn.addEventListener("input", runDec);
  $("urlEncCopy").addEventListener("click", function () { copyText(encOut.value, this); });
  $("urlDecCopy").addEventListener("click", function () { copyText(decOut.value, this); });
  $("urlExample").addEventListener("click", function () {
    encIn.value = "科技共享 免费工具"; runEnc();
    decIn.value = encOut.value; runDec();
  });
  $("urlClear").addEventListener("click", function () {
    encIn.value = ""; decIn.value = ""; runEnc(); runDec();
  });
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", function () {
    initBase64(); initUUID(); initToken(); initHash(); initURL();
  });
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    encodeB64: encodeB64, decodeB64: decodeB64,
    generateUUIDs: generateUUIDs, generateToken: generateToken,
    TOKEN_SETS: TOKEN_SETS, shaHex: shaHex,
    urlEncode: urlEncode, urlDecode: urlDecode
  };
}
