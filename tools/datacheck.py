# -*- coding: utf-8 -*-
"""فحص جودة بيانات الموقع بعد البناء.
يقرأ assets/data.js ويخرج بقائمة مشاكل قابلة للإصلاح: حقول ناقصة، أرقام مختلطة،
مسافات زائدة، أقواس غير متوازنة، تكرار كلمة، تعارض بين لون الأنبوب وصورته، ومعرّفات مكررة.
يُشغَّل من جذر المستودع:
    python3 tools/datacheck.py
يخرج بكود 1 لو لقى مشكلة، وبكود 0 لو البيانات سليمة.
"""
import json, re, sys, os, collections

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

REQUIRED = {
    "tests": ["العينة المطلوبة", "الأنبوب", "طريقة السحب والتحضير", "الجهاز", "وقت النتيجة", "القيم الطبيعية", "لماذا يُطلب", "ماذا يعني"],
    "labs": ["ما هو"],
}
DEFAULT_REQ = ["ما هو", "لماذا يُطلب", "ماذا يعني"]

# لون الغطاء المتوقع لكل صورة أنبوب
TUBE_KEY = {
    "tu_edta": ["EDTA"],
    "tu_blue": ["سيترات", "سترات"],
    "tu_sst": ["ذهبي", "أحمر"],
    "tu_grey": ["رمادي", "فلوريد", "أوكسالات"],
    "tu_pink": ["وردي"],
    "tu_yellow": ["أصفر", "SPS"],
    "tu_rainbow": ["ملكي", "بنفسجي", "أرجواني"],
    "tu_green": ["أخضر", "هيبارين"],
    "tu_lgreen": ["أخضر", "هيبارين"],
    "tu_rblue": ["أزرق", "سيترات"],
    "tu_tan": ["بني", "رمادي"],
}

AR_DIGIT = re.compile(r"[\u0660-\u0669]")
EN_DIGIT = re.compile(r"[0-9]")
ARABIC = re.compile(r"[\u0600-\u06FF]")


def load():
    p = os.path.join(BASE, "assets", "data.js")
    s = open(p, encoding="utf-8").read()
    return json.loads(s[s.index("=") + 1:].rstrip().rstrip(";"))


def main():
    lab = load()
    problems = []

    def bad(kind, where, detail):
        problems.append((kind, where, detail))

    ids = collections.Counter()
    names = collections.defaultdict(list)

    for sec, v in lab["data"].items():
        for it in v["items"]:
            ids[it["id"]] += 1
            where = "%s/%s" % (sec, it["id"])
            if not it.get("ar", "").strip():
                bad("اسم عربي فارغ", where, "")
            if not it.get("en", "").strip():
                bad("اسم إنجليزي فارغ", where, "")
            names[it.get("ar", "").strip()].append(where)

            req = REQUIRED.get(sec, DEFAULT_REQ)
            have = {f["label"]: f["text"] for f in it["fields"]}
            for r in req:
                if r not in have:
                    bad("حقل ناقص", where, r)
                elif not str(have[r]).strip():
                    bad("حقل فارغ", where, r)

            # تعارض لون الأنبوب مع صورة الأنبوب
            img = it.get("img")
            tube = have.get("الأنبوب", "")
            if img in TUBE_KEY and tube:
                if not any(k in tube for k in TUBE_KEY[img]):
                    bad("لون الأنبوب لا يطابق الصورة", where, "%s ↔ %s" % (img, tube[:40]))

            for f in it["fields"]:
                t = str(f["text"])
                # نستثني أسماء الأجهزة والمصطلحات الإنجليزية والأرقام بين قوسين قبل فحص الأرقام
                prose = re.sub(r"https?://\S+", " ", t)
                prose = re.sub(r"\([^)]*[A-Za-z][^)]*\)", " ", prose)
                prose = re.sub(r"[A-Za-z][A-Za-z0-9.,:/%+-]*(?:\s+\d+(?:[.,]\d+)?)?", " ", prose)
                if ARABIC.search(prose) and AR_DIGIT.search(prose) and EN_DIGIT.search(prose):
                    bad("أرقام عربية وإنجليزية في نفس الحقل", where + "/" + f["label"],
                        " ".join(sorted(set(AR_DIGIT.findall(prose)) | set(EN_DIGIT.findall(prose))))[:40])
                if "  " in t:
                    bad("مسافة مزدوجة", where + "/" + f["label"], "")
                if re.search(r"\s+[،.:؛]", t):
                    bad("مسافة قبل علامة ترقيم", where + "/" + f["label"], "")
                if t != t.strip():
                    bad("مسافة في الطرفين", where + "/" + f["label"], "")
                if t.count("(") != t.count(")") or t.count("«") != t.count("»"):
                    bad("أقواس غير متوازنة", where + "/" + f["label"], "")
                m = re.search(r"(\b[\u0600-\u06FF]{3,})\s+\1\b", t)
                if m:
                    bad("كلمة مكررة", where + "/" + f["label"], m.group(1))

    for i, n in ids.items():
        if n > 1:
            bad("معرّف مكرر", i, str(n))
    for n, ws in names.items():
        if n and len(ws) > 1:
            bad("اسم عربي مكرر", n, "، ".join(ws))

    # أسماء الصور المستخدمة لازم تكون موجودة، والملف نفسه لازم يكون موجود على القرص
    for sec, v in lab["data"].items():
        for it in v["items"]:
            if it.get("img"):
                if it["img"] not in lab["images"]:
                    bad("صورة بلا مصدر", "%s/%s" % (sec, it["id"]), it["img"])
                elif not os.path.exists(os.path.join(BASE, "assets", "img", it["img"] + ".jpg")):
                    bad("ملف الصورة غير موجود", "%s/%s" % (sec, it["id"]), it["img"])

    if not problems:
        print("كل الفحوص تمام: لا مشاكل في البيانات.")
        return 0

    by_kind = collections.Counter(k for k, _, _ in problems)
    for k, c in by_kind.most_common():
        print("## %s  (%d)" % (k, c))
        for kind, where, detail in problems:
            if kind == k:
                print("   %s  %s" % (where, detail))
        print()
    print("TOTAL problems:", len(problems))
    return 1


if __name__ == "__main__":
    sys.exit(main())
