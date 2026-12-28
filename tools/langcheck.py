# -*- coding: utf-8 -*-
"""يفحص نصوص الموقع عن أي صياغة عامية أو أخطاء إملائية شائعة.
يعمل على assets/data.js بعد البناء + ملفات الواجهة. يُشغَّل من جذر المستودع:
    python3 tools/langcheck.py
يخرج بكود 1 لو لقى أي مطابقة، وبكود 0 لو النصوص كلها فصحى.
"""
import json, re, sys, os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# كلمات ومظاهر عامية (تُطابق كلمة كاملة إلا ما هو مُعلَّم بمسافة في آخره)
COLLOQUIAL = [
    "اللي", "عشان", "علشان", "دلوقتي", "دلوقت", "كده", "كدا", "ده", "دي", "دول",
    "مش", "لسه", "بقى", "عايز", "عاوز", "ازاي", "إزاي", "فين", "امتى", "إمتى",
    "ليه", "بتاع", "بتاعة", "بتوع", "مفيش", "برضو", "برضه", "خلاص", "طيب", "شوية",
    "أوي", "اوي", "كتير", "أكتر", "اكتر", "معاه", "معاها", "معاهم", "زيه", "زيها",
    "قدام", "جوه", "بره", "بص", "شوف", "شوفها", "هات", "خد ", "روح", "يلا", "معلش",
    "بجد", "أهو", "اهو", "ساعتها", "بعدها", "عندنا", "معانا", "بتتعمل", "بيتعمل",
    "بتتحسب", "بيتحسب", "بتتفسر", "بتشتغل", "بيشتغل", "بيستخدم", "بيصور", "بيتنبه",
    "بيعتمد", "بيظهر", "بيقيس", "بيبقى", "بيدي", "بيكشف", "بيقلل", "بيزود", "بيأثر",
    "بتأثر", "بيتطلب", "بيتحط", "بيتحفظ", "بتتحفظ", "بيتفسر", "بتتطلب", "بتنفع",
    "ينفع", "تنفع", "يطلع", "تطلع", "بدري", "تظبيط", "محتاج", "محتاجة", "لازم ",
    "ممكن ", "الصح", "على طول", "أول ما", "بدل ما", "في الآخر", "علشان كده",
    "مش عارف", "قد كده", "بتاعك", "حاجة", "قوي ",
]

# أخطاء إملائية شائعة أو حروف مكررة
TYPO_PATTERNS = [
    (r"([\u0621-\u064A])\1{2,}", "حرف مكرر ثلاث مرات أو أكثر"),
]

def is_arabic(t):
    return bool(re.search(r"[\u0600-\u06FF]", t or ""))

def word_re(term):
    t = term.strip()
    return re.compile(r"(?<![\u0621-\u064A])" + re.escape(t) + r"(?![\u0621-\u064A])")

def collect():
    texts = []
    p = os.path.join(BASE, "assets", "data.js")
    if os.path.exists(p):
        s = open(p, encoding="utf-8").read()
        LAB = json.loads(s[s.index("=") + 1:].rstrip().rstrip(";"))
        for sec in LAB["sections"]:
            texts.append((f"section/{sec['id']}/title", sec["title"]))
            texts.append((f"section/{sec['id']}/intro", sec["intro"]))
        for sec, v in LAB["data"].items():
            for it in v["items"]:
                texts.append((f"{sec}/{it['id']}/ar", it["ar"]))
                texts.append((f"{sec}/{it['id']}/cap", it.get("imgcap") or ""))
                for f in it["fields"]:
                    texts.append((f"{sec}/{it['id']}/{f['label']}", f["text"]))
    for fn in ("index.html", "stats.html", "assets/app.js", "assets/auth.js"):
        p = os.path.join(BASE, fn)
        if not os.path.exists(p):
            continue
        t = open(p, encoding="utf-8").read()
        for m in re.finditer(r"[\u0600-\u06FF][\u0600-\u06FF\s،.:؛؟!«»\-–()0-9A-Za-z%]{2,}", t):
            texts.append((fn, m.group(0).strip()))
    return [(tag, t) for tag, t in texts if is_arabic(t)]

# استثناءات مشروعة: أسماء تحاليل مكتوبة بالحروف العربية كما تُنطق
ALLOW = {"دي دايمر"}

def main():
    texts = collect()
    problems = 0
    for term in COLLOQUIAL:
        rx = word_re(term)
        hits = []
        for tag, t in texts:
            if t.strip() in ALLOW:
                continue
            for m in rx.finditer(t):
                a = max(0, m.start() - 40); b = min(len(t), m.end() + 40)
                hits.append((tag, t[a:b].replace("\n", " ")))
        if hits:
            seen = set()
            print(f"## عامية: {term.strip()}  ({len(hits)})")
            for tag, sn in hits:
                if sn in seen:
                    continue
                seen.add(sn)
                print("   ", tag, "|", sn)
                problems += 1
    for pat, label in TYPO_PATTERNS:
        rx = re.compile(pat)
        hits = []
        for tag, t in texts:
            for m in rx.finditer(t):
                a = max(0, m.start() - 30); b = min(len(t), m.end() + 30)
                hits.append((tag, label + ": " + t[a:b].replace("\n", " ")))
        if hits:
            print(f"## خطأ إملائي ({label})  ({len(hits)})")
            for tag, sn in hits[:40]:
                print("   ", tag, "|", sn)
                problems += 1
    print("\nTOTAL problems:", problems)
    return 1 if problems else 0

if __name__ == "__main__":
    sys.exit(main())
