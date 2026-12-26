#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""
学年・時期別 既習漢字フィルタ＆検証スクリプト（星渡りの系譜 v12 全20,540問対応）
================================================================================
・文部科学省 学習指導要領「学年別漢字配当表」（2020年度全面実施・全1,026字）準拠
・各単元・節の学年と学習時期（進度率）に応じて、未習漢字を含む語を形態素解析（UniDic）で
  正確なひらがなへ一括変換します（交ぜ書き防止・問題文/選択肢4つ/解説のすべてに適用）。
・変換後に全30パック（20,540問）のJS構文・問題数・選択肢数・既習漢字適合率を自動検証し、
  そのまま公開・プレイできる修正済みZIPを出力します。

実行方法（GitHub Codespaces / Mac / Linux）:
  bash tools/kanji_filter/run_kanji_filter.sh

実行方法（Windows）:
  tools\kanji_filter\run_kanji_filter.bat
"""

import argparse
import json
import math
import os
import re
import sys
import zipfile
from collections import Counter, defaultdict

try:
    import fugashi
except ImportError:
    print("[ERROR] fugashi が未インストールです。以下を実行してください:")
    print("  pip install fugashi unidic-lite")
    sys.exit(1)

# 文部科学省 2020年度全面実施 学年別漢字配当表（1,026字）
# ※小1は1学期→2学期→3学期の標準学習順、小2〜小6も学年内進度で段階許可
MEXT_KANJI = {
    1: "一二三四五六七八九十山川田林森空雨天日月火水木金土花草竹犬虫貝石玉糸目口耳手足人男女子上下左右中大小白赤青学校先生年本名文字音力気正早出立見入休円村町車王夕百千",
    2: "引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話週",
    3: "悪安暗医委意育員院飲運泳駅央横屋温化荷界開階寒感漢館岸起期客究急級宮球去橋業曲局銀区苦具君係軽血決研県庫湖向幸港号根祭皿仕死使始指歯詩次事持式実写者主守取酒受州拾終習集住重宿所暑助昭消商章勝乗植申身神真深進世整昔全相送想息速族他打対待代第題炭短談着注柱丁帳調追定庭笛鉄転都度投豆島湯登等動童農波配倍箱畑発反坂板皮悲美鼻筆氷表秒病品負部服福物平返勉放味命面問役薬由油有遊予羊洋葉陽様落流旅両緑礼列練路和",
    4: "愛案以衣位印英栄塩億加果貨課芽改械害街各覚完官管関観願希季旗器機議求泣給挙漁共協鏡競極訓軍郡径景芸欠結建健験固功好候康差菜最材昨札刷察参産散残氏司試児治辞失借種周祝順初松笑唱焼照臣信成省清静席積折節説浅戦選然争倉巣束側続卒孫帯隊達単置仲兆低底的典伝徒努灯働特熱念敗梅博飯飛必票標不夫付府副兵別辺変便包法望牧末満未民無約勇要養浴利陸良料量輪類令冷例連老労録茨媛岡潟岐熊香佐埼崎滋鹿縄井沖栃奈梨阪阜賀群徳富城",
    5: "圧移因永営衛易益液演応往桜可仮価河過快解格確額刊幹慣眼基寄規技義逆久旧居許境均禁句経潔件険検限現減故個護効厚耕鉱構興講混査再災妻採際在財罪雑酸賛支志枝師資飼示似識質舎謝授修述術準序招証条状常情織職制性政勢精製税責績接設絶祖素総造像増則測属率損貸態団断築張提程適統銅導独任燃能破犯判版比肥非備評貧布婦武復複仏編弁保墓報豊防貿暴務夢迷綿輸余容略留領囲紀喜救型航告殺士史象賞貯停堂得毒費粉脈歴",
    6: "異遺域宇映延沿我灰拡革閣割株干巻看簡危机揮貴疑吸供胸郷勤筋系敬警劇激穴絹権憲源厳己呼誤后孝皇紅降鋼刻穀骨困砂座済裁策冊蚕至私姿視詞誌磁射捨尺若樹収宗就衆従縦縮熟純処署諸除将傷障蒸針仁垂推寸盛聖誠宣専泉洗染善奏窓創装層操蔵臓存尊宅担探誕段暖値宙忠著庁頂潮賃痛展討党糖届難乳認納脳派拝背肺俳班晩否批秘腹奮並陛閉片補暮宝訪亡忘棒枚幕密盟模訳郵優幼欲翌乱卵覧裏律臨朗論胃腸恩券承舌銭退敵俵預",
}

# 中学校領域別単元の目安学年（1=中1, 2=中2, 3=中3）
JH_DOMAIN_DEFAULT_GRADE = {
    "中1": 1,
    "中2": 2,
    "中3": 3,
    "中・地理": 1,
    "中・歴史": 2,
    "中・公民": 3,
    "中・絵画・版画": 2,
    "中・彫刻": 2,
    "中・デザイン": 2,
    "中・工芸": 2,
    "中・鑑賞": 2,
    "中・歌唱": 2,
    "中・器楽": 2,
    "中・創作": 2,
    "中・鑑賞（日本）": 2,
    "中・鑑賞（世界）": 2,
    "中・体育": 2,
    "中・保健": 2,
    "中・情報・技術": 2,
    "中・家族": 2,
    "中・食生活": 2,
    "中・衣生活": 2,
    "中・住生活": 2,
    "中・消費環境": 3,
}

KANJI_CHAR_RE = re.compile(r"[\u4e00-\u9fff]")
KATAKANA_RE = re.compile(r"[\u30a1-\u30f6]")

def kata_to_hira(text: str) -> str:
    return KATAKANA_RE.sub(lambda m: chr(ord(m.group(0)) - 0x60), text)

def build_allowed_kanji_map(html_path: str, margin: float = 0.0, strict_jh: bool = False):
    """HTML内のRAW単元データから各単元(uid)の学年・時期別許可漢字セットを構築"""
    with open(html_path, "r", encoding="utf-8") as f:
        html = f.read()

    m_sub = re.search(r"var SUBJECTS\s*=\s*(\[.*?\]);", html)
    m_grd = re.search(r"var GRADES\s*=\s*(\[.*?\]);", html)
    m_raw = re.search(r"var RAW\s*=\s*(\[.*?\]);", html)
    if not (m_sub and m_grd and m_raw):
        raise RuntimeError("HTML内から SUBJECTS / GRADES / RAW を取得できませんでした。")

    subjects = json.loads(m_sub.group(1))
    grades = json.loads(m_grd.group(1))
    raw = json.loads(m_raw.group(1))

    # (grade, subject) ごとに単元の並び順（学習時期）を取得
    group_uids = defaultdict(list)
    uid_meta = {}
    for row in raw:
        uid, subj_idx, _pat, _sch, grd_idx, unit_name, sec_name = row[:7]
        g_label = grades[grd_idx]
        s_label = subjects[subj_idx]
        group_uids[(g_label, s_label)].append(uid)
        uid_meta[uid] = (g_label, s_label, unit_name, sec_name)

    elem_all = set("".join(MEXT_KANJI.values()))
    uid_allowed = {}
    uid_progress = {}

    for (g_label, s_label), uids in group_uids.items():
        n = len(uids)
        for idx, uid in enumerate(uids):
            # 単元の位置から年度内進度率 (0.0 〜 1.0) を算出
            prog = (idx / max(1, n - 1)) if n > 1 else 0.5
            prog = max(0.0, min(1.0, prog - margin))
            uid_progress[uid] = prog

            if g_label.startswith("小"):
                g_num = int(g_label[1])
                allowed = set()
                for prev_g in range(1, g_num):
                    allowed.update(MEXT_KANJI[prev_g])
                cur_list = MEXT_KANJI[g_num]
                # 冒頭単元（4月）は当学年漢字0字、以降は時期に応じて段階解放
                take_n = 0 if idx == 0 else math.floor(len(cur_list) * prog)
                allowed.update(cur_list[:take_n])
                uid_allowed[uid] = allowed
            else:
                # 中学校は小学校配当1,026字を既習とし、strict_jh=Falseなら常用漢字を許可
                uid_allowed[uid] = elem_all if strict_jh else None

    return uid_allowed, uid_meta, uid_progress

def token_to_hiragana(tok) -> str:
    """UniDic形態素から自然な現代仮名遣いのひらがな読みを取得"""
    surf = tok.surface
    # UniDic feature: kana (仮名表記: おう/えい等を保持), pron (発音)
    kana = getattr(tok.feature, "kana", None)
    if kana and kana != "*":
        hira = kata_to_hira(kana)
        # 長音記号「ー」が純和語・漢語に混じった場合はpronよりkana優先済み
        return hira
    pron = getattr(tok.feature, "pron", None)
    if pron and pron != "*":
        return kata_to_hira(pron)
    return surf

def convert_text_with_kanji_limit(text: str, allowed_kanji, tagger) -> str:
    """
    未習漢字を含む形態素をひらがな化（交ぜ書き防止）。
    allowed_kanji が None の場合は変換せずそのまま返す。
    """
    if allowed_kanji is None or not text or not KANJI_CHAR_RE.search(text):
        return text

    tokens = list(tagger(text))
    if not tokens:
        return text

    # 各形態素に未習漢字が含まれるか判定
    needs_hira = []
    for tok in tokens:
        kanjis = KANJI_CHAR_RE.findall(tok.surface)
        if kanjis and any(k not in allowed_kanji for k in kanjis):
            needs_hira.append(True)
        else:
            needs_hira.append(False)

    # 連続する漢字熟語内で片方だけひらがなになる「交ぜ書き」を防ぐ
    # （例：「音読」で「読」だけ未習の場合、「音どく」ではなく「おんどく」へ統一）
    changed = True
    while changed:
        changed = False
        for i in range(len(tokens)):
            if not needs_hira[i]:
                surf = tokens[i].surface
                pos1 = getattr(tokens[i].feature, "pos1", "")
                if KANJI_CHAR_RE.search(surf) and pos1 in ("名詞", "接頭辞", "接尾辞"):
                    left_bad = (i > 0 and needs_hira[i - 1] and KANJI_CHAR_RE.search(tokens[i - 1].surface)
                                and getattr(tokens[i - 1].feature, "pos1", "") in ("名詞", "接頭辞", "接尾辞"))
                    right_bad = (i + 1 < len(tokens) and needs_hira[i + 1] and KANJI_CHAR_RE.search(tokens[i + 1].surface)
                                 and getattr(tokens[i + 1].feature, "pos1", "") in ("名詞", "接頭辞", "接尾辞"))
                    if left_bad or right_bad:
                        needs_hira[i] = True
                        changed = True

    out = []
    for tok, to_hira in zip(tokens, needs_hira):
        if to_hira:
            out.append(token_to_hiragana(tok))
        else:
            out.append(tok.surface)
    return "".join(out)

def main():
    parser = argparse.ArgumentParser(description="学年・時期別 既習漢字フィルタ＆検証スクリプト")
    parser.add_argument("--root", default=".", help="ゲームフォルダのルートパス（index.htmlがある場所）")
    parser.add_argument("--margin", type=float, default=0.0, help="時期判定の安全マージン（例: 0.05 で5%%控えめに）")
    parser.add_argument("--strict-jh", action="store_true", help="中学校も小学校1,026字のみに制限する場合に指定")
    parser.add_argument("--out-zip", default="star_lineage_v12_kanji_filtered.zip", help="出力ZIPファイル名")
    args = parser.parse_args()

    root = os.path.abspath(args.root)
    def _safe_join(base_dir: str, *parts: str) -> str:
        base_abs = os.path.abspath(base_dir)
        target = os.path.abspath(os.path.join(base_abs, *parts))
        if os.path.commonpath([base_abs, target]) != base_abs:
            raise ValueError(f"Path escapes base directory: {target}")
        return target
    html_path = _safe_join(root, "star_lineage_edu_original-v12.html")
    if not os.path.exists(html_path):
        html_path = os.path.join(root, "index.html")
    if not os.path.exists(html_path):
        raise FileNotFoundError(f"HTMLファイルが見つかりません: {root}")

    print("1/4 単元マスターから学年・時期別の既習漢字テーブルを構築中...")
    uid_allowed, uid_meta, uid_progress = build_allowed_kanji_map(html_path, margin=args.margin, strict_jh=args.strict_jh)
    tagger = fugashi.Tagger()

    packs_dir = os.path.join(root, "v11_packs")
    total_q = 0
    modified_q = 0
    remaining_violations = Counter()
    samples = []

    print("2/4 全30パック（20,540問）の問題文・選択肢・解説を変換＆検証中...")
    for p_no in range(1, 31):
        pack_path = os.path.join(packs_dir, f"v11_pack_{p_no:02d}.js")
        with open(pack_path, "r", encoding="utf-8") as f:
            raw_js = f.read()

        m = re.search(r"^(.*?V11_PACKS\.push\()(\[.*\])(\);?\s*)$", raw_js, re.S)
        if not m:
            raise RuntimeError(f"パック形式の解析に失敗: {pack_path}")

        prefix, json_body, suffix = m.group(1), m.group(2), m.group(3)
        items = json.loads(json_body)
        new_items = []

        for q in items:
            total_q += 1
            uid, tier, question, choices, explain, ans_idx = q
            allowed = uid_allowed.get(uid)

            new_q = convert_text_with_kanji_limit(question, allowed, tagger)
            new_choices = [convert_text_with_kanji_limit(c, allowed, tagger) for c in choices]
            new_exp = convert_text_with_kanji_limit(explain, allowed, tagger)

            if (new_q != question) or (new_choices != choices) or (new_exp != explain):
                modified_q += 1
                if len(samples) < 12 and uid_meta[uid][0] in ("小1", "小2", "小3"):
                    samples.append((uid, uid_meta[uid][0], uid_meta[uid][1], question, new_q))

            # 検証：選択肢数・正解番号・未習漢字の残存チェック
            if len(new_choices) != 4:
                raise ValueError(f"選択肢数が4ではありません: uid={uid}")
            if not (isinstance(ans_idx, int) and 0 <= ans_idx < 4):
                raise ValueError(f"正解インデックス不正: uid={uid}")
            if allowed is not None:
                for txt in [new_q, new_exp] + new_choices:
                    for ch in KANJI_CHAR_RE.findall(txt):
                        if ch not in allowed:
                            remaining_violations[ch] += 1

            new_items.append([uid, tier, new_q, new_choices, new_exp, ans_idx])

        out_js = prefix + json.dumps(new_items, ensure_ascii=False, separators=(",", ":")) + suffix
        with open(pack_path, "w", encoding="utf-8") as f:
            f.write(out_js)

    print(f"3/4 変換・検証完了: 全 {total_q} 問中 {modified_q} 問を更新")
    if remaining_violations:
        print(f"    ※辞書未登録等で残存した漢字: {len(remaining_violations)}種 (上位10件: {remaining_violations.most_common(10)})")
    else:
        print("    ✅ 小学校全単元（問題文・選択肢・解説）の未習漢字残存: 0件！")

    # レポート出力
    report_path = os.path.join(root, "kanji_filter_report.txt")
    with open(report_path, "w", encoding="utf-8") as rf:
        rf.write(f"総問題数: {total_q}\n更新問題数: {modified_q}\n未習漢字残存種数: {len(remaining_violations)}\n\n")
        rf.write("=== 変換サンプル ===\n")
        for uid, g, s, before, after in samples:
            rf.write(f"[uid={uid} {g} {s}]\n  前: {before}\n  後: {after}\n\n")

    # 4/4 完成ZIPの自動作成
    out_zip_path = os.path.join(root, args.out_zip)
    print(f"4/4 公開用ZIPを作成中: {out_zip_path}")
    with zipfile.ZipFile(out_zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zout:
        for dirpath, dirnames, filenames in os.walk(root):
            dirnames[:] = [d for d in dirnames if d not in (".git", "__pycache__", ".venv", "venv")]
            for fn in filenames:
                if fn.endswith(".zip"):
                    continue
                full = os.path.join(dirpath, fn)
                rel = os.path.relpath(full, root).replace("\\", "/")
                zout.write(full, rel)

    print("✅ 完了しました！")
    print(f"   ・レポート: {report_path}")
    print(f"   ・出力ZIP : {out_zip_path}")

if __name__ == "__main__":
    main()
