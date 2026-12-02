// index.html が読み込む自前の JS・CSS に、すべて同じ版番号(?v=)が付いているかを確かめる。
// 付け忘れると、スマホのブラウザに古いファイルが残って新旧が混ざる（ツール欄が空になった件）。
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

// 外部URL（http/https）は対象外
const assetUrls = [
  ...[...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]),
  ...[...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*\shref="([^"]+)"/g)].map((m) => m[1]),
].filter((url) => !/^https?:/.test(url));

test("自前の JS・CSS を読み込んでいる", () => {
  assert.ok(assetUrls.length > 0);
});

test("自前の JS・CSS すべてに ?v= の版番号が付いている", () => {
  const missing = assetUrls.filter((url) => !/\?v=[^&]+$/.test(url));
  assert.deepEqual(missing, []);
});

test("版番号がすべて同じ", () => {
  const versions = new Set(assetUrls.map((url) => (url.match(/\?v=([^&]+)$/) || [])[1]));
  assert.equal(versions.size, 1);
});
