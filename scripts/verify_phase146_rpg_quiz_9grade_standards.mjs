#!/usr/bin/env node
import fs from "fs";
import vm from "vm";
import assert from "assert";

// 1. 全対象JSファイルに禁止閉じタグが存在しないこと
const checkFiles = [
  "v11_packs/v11_core_engine.js",
  "v11_packs/v14_student_quiz.js",
  ...fs.readdirSync("v11_packs").filter(f => /^v11_pack_\d+\.js$/.test(f)).sort().map(f => "v11_packs/" + f)
];
for (const f of checkFiles) {
  const s = fs.readFileSync(f, "utf8");
  assert(!/<\/(?:script|body|html)>/i.test(s), "禁止閉じタグなし: " + f);
}
console.log(`PASS [1]: 全${checkFiles.length}ファイルで禁止閉じタグゼロ`);

// 2. index.html から 01_curriculum_db.js を抽出し、v11_core_engine + v14_study_inquiry100 + v14_student_quiz を検証
const idxRaw = fs.readFileSync("index.html", "utf8");
assert(idxRaw.includes('var rightText = q.explain || (q.mode === "k2" ? q.target.k2 : q.target.t2);'), "launchSingleQuiz 不正解時解説修正済み");
assert(idxRaw.includes('var rightTxt = q.explain || (q.mode === "k2" ? q.target.k2 : q.target.t2);'), "openSparkQuiz 不正解時解説修正済み");

const dbMark = idxRaw.indexOf("<!-- js/01_curriculum_db.js -->");
const scOpen = idxRaw.indexOf("<script>", dbMark) + 8;
const scClose = idxRaw.indexOf("</script>", scOpen);
const sb = { window: { SL: {} }, console, Math, Object, Array, String, Number, RegExp, JSON, Date, parseInt, isFinite };
sb.window.window = sb.window;
vm.runInNewContext(idxRaw.slice(scOpen, scClose), sb);
vm.runInNewContext(fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8"), sb);

// JH_UNIT_GRADE_MAP_146 と getUnitGrades を v11_core_engine.js から検証
const coreSrc = fs.readFileSync("v11_packs/v11_core_engine.js", "utf8");
const mapMatch = coreSrc.match(/var JH_UNIT_GRADE_MAP_146 = (\{[^;]+\});/);
assert(mapMatch, "JH_UNIT_GRADE_MAP_146 が定義されている");
const JH_MAP = JSON.parse(mapMatch[1]);
assert.strictEqual(Object.keys(JH_MAP).length, 274, "中学校分野別274単元がすべて登録済み");

const units = [];
const gradeDist = {};
for (let id = 1; id <= 1300; id++) {
  const u = sb.window.SL.DB.getById(id);
  if (!u) continue;
  units.push(u);
  if (/^中・/.test(u.grade || "")) {
    assert(["中1", "中2", "中3"].includes(JH_MAP[u.id]), `単元#${u.id}(${u.grade})が中1〜中3のいずれか1学年へ厳密配当されている`);
    gradeDist[JH_MAP[u.id]] = (gradeDist[JH_MAP[u.id]] || 0) + 1;
  }
}
assert(gradeDist["中1"] >= 45 && gradeDist["中2"] >= 60 && gradeDist["中3"] >= 60, "中1/中2/中3すべてに十分な単元が分離配当されている: " + JSON.stringify(gradeDist));
// 代表的な学習指導要領配当チェック
assert.strictEqual(JH_MAP[411], "中1", "地理・世界の姿=#411は中1");
assert.strictEqual(JH_MAP[422], "中2", "地理・九州地方=#422は中2");
assert.strictEqual(JH_MAP[435], "中1", "歴史・鎌倉幕府=#435は中1");
assert.strictEqual(JH_MAP[442], "中2", "歴史・近代国家=#442は中2");
assert.strictEqual(JH_MAP[449], "中3", "歴史・第二次世界大戦=#449は中3");
assert.strictEqual(JH_MAP[455], "中3", "公民・日本国憲法=#455は中3");
assert.strictEqual(JH_MAP[706], "中1", "音楽・赤とんぼ(1年共通教材)=#706は中1");
assert.strictEqual(JH_MAP[708], "中2", "音楽・荒城の月(2年共通教材)=#708は中2");
assert.strictEqual(JH_MAP[710], "中3", "音楽・花(3年共通教材)=#710は中3");
assert.strictEqual(JH_MAP[865], "中1", "保健・体の発育発達=#865は中1");
assert.strictEqual(JH_MAP[874], "中2", "保健・交通事故防止=#874は中2");
assert.strictEqual(JH_MAP[879], "中3", "保健・生活習慣病予防=#879は中3");
console.log("PASS [2]: 中学校分野別274単元が学習指導要領どおり中1/中2/中3へ完全分離済み", JSON.stringify(gradeDist));

// 3. 全30本 v11_pack_*.js (20,540問) の品質・整合性監査
sb.window.SL.V11_PACKS = [];
const v11Files = fs.readdirSync("v11_packs").filter(f => /^v11_pack_\d+\.js$/.test(f)).sort();
for (const f of v11Files) vm.runInNewContext(fs.readFileSync("v11_packs/" + f, "utf8"), sb);
const rows = sb.window.SL.V11_PACKS.flat();
assert.strictEqual(rows.length, 20540, "全20,540問が欠損ゼロで維持されている");

const brokenRx = /(あさがおのしゅ|ひまわりのしゅ|あき→とう|ちょう・ひる|おちちさん|おははさん|おあにさん|おあねさん|むらじ|げつようひ|かようひ|すいようひ|たんじょうひ|きねんひ|きにはいった|てわかりやすかった|なんも)/;
const fillerRx = /(ようにしてつづけていく|かたちでとりくんでいく|ことがあるといわれている|じょうたいのままにしておく|ようにしてすすめていく|ようにしてくりかえしとりくむ)/;
const choiceShikumiRx = /[^のな](?:という)?しくみになっている(?=[。、」』）\)\s]*$|から|ため|こと)/;
const teacherRx = /(学習指導要領|指導案|評価規準|観点別評価|見方・考え方|資質・能力|育成する|本単元|取り組みのねらい|とりくみのねらい|ねらいは|活動を通して)/;

let broken = 0, filler = 0, teacher = 0, shortExp = 0, badChoices = 0;
for (const r of rows) {
  const [uid, t, q, choices, exp, ans] = r;
  if (!q || !Array.isArray(choices) || choices.length < 2 || ans < 0 || ans >= choices.length) badChoices++;
  const uniq = new Set(choices);
  if (uniq.size !== choices.length) badChoices++;
  const all = [q, ...choices, exp].join(" ");
  if (brokenRx.test(all)) broken++;
  if (fillerRx.test(all) || choices.some(c => choiceShikumiRx.test(c))) filler++;
  if (teacherRx.test(all)) teacher++;
  if (!exp || exp.length < 25) shortExp++;
}
assert.strictEqual(badChoices, 0, "全20,540問の選択肢・正解インデックス・重複ゼロ");
assert.strictEqual(broken, 0, "読み仮名変換崩れゼロ: actual=" + broken);
assert.strictEqual(filler, 0, "不自然な誤答かさ増し語尾ゼロ: actual=" + filler);
assert.strictEqual(teacher, 0, "教員向け語彙による出題除外ゼロ: actual=" + teacher);
assert.strictEqual(shortExp, 0, "25字未満の短文解説ゼロ: actual=" + shortExp);
console.log("PASS [3]: 全20,540問の読み崩れ0・水増し語尾0・教員語除外0・短文解説0・選択肢重複0を確認");

// 4. バトル解説画面と v14_student_quiz の9学年公的基準連動を確認
assert(coreSrc.includes("getPublicCriterionGuideForQuiz"), "v11_core_engine に9学年公的基準解説ガイド関数がある");
assert(coreSrc.includes("sl-bq-std-guide"), "バトル解説モーダルに9学年学びポイント表示が統合されている");
const sqSrc = fs.readFileSync("v11_packs/v14_student_quiz.js", "utf8");
assert(sqSrc.includes("getPublicCriterionGuideForQuiz"), "v14_student_quiz が9学年公的基準ガイドを解説へ連動している");
console.log("PASS [4]: バトル解説UI・腕試しクイズ・ひらめき誤答解説の9学年公的基準連動を確認");

console.log("\nALL_PHASE146_PASSED 4/4");
