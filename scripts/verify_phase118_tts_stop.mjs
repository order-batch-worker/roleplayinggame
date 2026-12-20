import fs from "fs";
import assert from "assert";

const src = fs.readFileSync("v11_packs/v14_quiz_tts.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS [${passed}]: ${name}`);
}

test("index.html loads v14_quiz_tts.js?v=118", () => {
  assert.ok(/v11_packs\/v14_quiz_tts\.js\?v=(?:11[89]|1[2-9]\d)/.test(html));
});

test("AUX_TXT no longer blocks これで決定 / 最終決定", () => {
  const m = src.match(/var AUX_TXT = \/([^/]+)\//);
  assert.ok(m, "AUX_TXT found");
  assert.ok(!m[1].includes("これで決定"), "これで決定 removed from AUX_TXT");
  assert.ok(!m[1].includes("最終決定"), "最終決定 removed from AUX_TXT");
});

test("rawCancelNow clears expReadTimer to prevent delayed speech after stop/scene change", () => {
  assert.ok(src.includes("function rawCancelNow() {\n    clearSpeakDelay();\n    clearExpReadTimer();"));
});

test("onGlobalClick immediately stops TTS on #v12-fa-yes / これで決定 / [data-hq] / [data-v12c]", () => {
  assert.ok(src.includes('btn.id === "v12-fa-yes"'));
  assert.ok(src.includes('btn.matches("[data-hq],button.choice-btn[data-v12c]")'));
});

test("scan() stops TTS on battle end even when only speechSynthesis.speaking/pending is true", () => {
  assert.ok(src.includes('if(speaking||_bSynth)stopForSceneChange(_boOpen?"enter_battle":"leave_battle")'));
});

test("No unconditional stop added to idle scan() path (does not stop mid-speech without user action)", () => {
  assert.ok(src.includes('if(lastSceneMapId&&_curMap&&_curMap!==lastSceneMapId){lastSceneMapId=_curMap;stopForSceneChange("map_changed");return;}'));
});

console.log(`\nALL PHASE 118 CHECKS PASSED (${passed}/${passed})`);
