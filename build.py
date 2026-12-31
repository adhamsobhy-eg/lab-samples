# -*- coding: utf-8 -*-
import json, sys, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(BASE, 'data'))
import part1, part2, part3, part4, part5, part6, part7

imgs = json.load(open(os.path.join(BASE, 'images.json'), encoding='utf-8'))
try:
    IMGASSIGN = json.load(open(os.path.join(BASE, 'imgassign.json'), encoding='utf-8'))
except Exception:
    IMGASSIGN = {}

SECTIONS = [
 dict(id="samples", title="أنواع العينات", intro="كل نوع عينة يُسحب في وعاء خاص، وطريقة السحب والحفظ تحدد صحة النتيجة."),
 dict(id="tubes", title="الأنابيب وترتيب السحب", intro="لون الغطاء يدل على المادة الموجودة داخل الأنبوب، وكل مادة تخدم تحاليل محددة."),
 dict(id="containers", title="أوعية وأدوات", intro="الأوعية التي تُجمع فيها العينات وأدوات النقل والزرع."),
 dict(id="tests", title="بنك التحاليل", intro="التحاليل مرتبة من الأبسط للأصعب: العينة، والأنبوب، والجهاز، ووقت النتيجة، والقيم الطبيعية، ولماذا تُطلب."),
 dict(id="pre", title="ما قبل التحليل", intro="المرحلة التي تحدث قبل الجهاز: الصيام والتوقيت والنقل. أكثر أخطاء المعامل تبدأ من هنا."),
 dict(id="urine", title="فحص البول العام", intro="الفحص الفيزيائي والكيميائي للبول، وما يعنيه كل حقل في ورقة النتيجة."),
 dict(id="sediment", title="رسابة البول", intro="ما يُرى تحت المجهر بعد طرد البول: خلايا وأسطوانات وبلورات وكائنات."),
 dict(id="stool", title="فحص البراز", intro="الطفيليات وبيضها، والعناصر غير المهضومة، والدم الخفي."),
 dict(id="labs", title="المعامل المصرية والأجهزة", intro="التحاليل التي تُجرى فعليًا في معامل مصر، والأجهزة التي يعمل عليها الفني، بمصادرها."),
]


# ---------- أسماء ثنائية اللغة: «العربي» (English) ----------
SAMPLE_TERMS = [
 ("سائل النخاع الشوكي","Cerebrospinal fluid"), ("سائل النخاع","Cerebrospinal fluid"),
 ("بول ٢٤ ساعة","24-hour urine"), ("كل بول 24 ساعة","24-hour urine"), ("بول مجمع 24 ساعة","24-hour urine"),
 ("دم من كعب المولود","Heel prick blood"), ("دم كامل","Whole blood"), ("دم وريدي","Venous blood"),
 ("دم شعري","Capillary blood"), ("دم شرياني","Arterial blood"), ("دم من كعب","Heel prick blood"),
 ("نخاع عظم","Bone marrow"), ("سائل منوي","Semen"), ("سائل بريتوني","Peritoneal fluid"),
 ("سائل جنبي","Pleural fluid"), ("سائل مفصلي","Synovial fluid"), ("سائل الأمنيوسي","Amniotic fluid"),
 ("سائل التامور","Pericardial fluid"), ("سائل المعدة","Gastric fluid"), ("حصوة بولية","Urinary stone"),
 ("مسحة أنف بلعومي","Nasopharyngeal swab"), ("مسحة حلق","Throat swab"), ("مسحة","Swab"),
 ("بلغم","Sputum"), ("سيرم","Serum"), ("بلازما","Plasma"), ("بول","Urine"), ("براز","Stool"),
 ("عرق","Sweat"), ("لعاب","Saliva"), ("نخاع","Bone marrow"), ("قطرة دم","Drop of blood"), ("دم","Blood"),
]

CHEM_TOOL_TERMS = [
 ("حمض الهيدروكلوريك","Hydrochloric acid"), ("حمض البوريك","Boric acid"), ("بوريك","Boric acid"),
 ("أوكسالات الكالسيوم","Calcium oxalate"), ("أوكسالات","Oxalate"), ("فلوريد","Fluoride"),
 ("هيبارين","Heparin"), ("سيترات","Citrate"), ("فورمالدهيد","Formaldehyde"), ("فورمالين","Formalin"),
 ("جلوتارالدهيد","Glutaraldehyde"), ("هيبوكلوريت","Hypochlorite"), ("كحول إيثيلي","Ethanol"),
 ("صبغة جيمزا","Giemsa stain"), ("محلول ملحي","Saline"), ("ماصة","Pipette"), ("شريحة","Slide"),
 ("سرنجة","Syringe"), ("ورق ترشيح","Filter paper"), ("قناني زرع الدم","Blood culture bottles"),
 ("أنبوب إيبندورف","Microtube"), ("أنبوب نقل","Transport tube"), ("طبق الزرع","Culture plate"),
 ("وسط نقل","Transport medium"), ("شريط كيتون","Ketone strip"),
]

AR_LETTERS = set("اأإآبتثجحخدذرزسشصضطظعغفقكلمنهويىءئؤة")

def ann(text, terms):
    """يحط (English) بعد أول ظهور لكل مصطلح، بأطول مطابقة، ومن غير ما يلمس نص عنده قوس بالفعل."""
    if not text:
        return text
    ordered = sorted(terms, key=lambda t: -len(t[0]))
    done = set()
    out = []
    i = 0
    n = len(text)
    while i < n:
        hit = None
        for ar, en in ordered:
            if ar in done or not text.startswith(ar, i):
                continue
            j = i + len(ar)
            nxt = text[j] if j < n else ''
            prv = text[i-1] if i else ''
            if nxt and (nxt in AR_LETTERS or nxt in '(（)'):
                continue
            if prv and prv in '(（':
                continue
            hit = (ar, en)
            break
        if hit:
            out.append(text[i:i+len(hit[0])] + ' (' + hit[1] + ')')
            done.add(hit[0])
            i += len(hit[0])
        else:
            out.append(text[i])
            i += 1
    return ''.join(out)


# صورة توضيحية حسب قسم التحليل، لما مفيش صورة خاصة بالتحليل نفسه
CAT_IMG = {
 "أمراض الدم": ("eq_hematology", "عدّاد دم آلي"),
 "الكيمياء الحيوية": ("eq_chemistry", "محلل كيمياء حيوية"),
 "الهرمونات والغدد": ("eq_immunoassay", "محلل مناعة"),
 "المناعة والأمصال": ("eq_elisa", "جهاز إليزا"),
 "الميكروبيولوجي والمزارع": ("eq_microbiology", "أجهزة الميكروبيولوجي"),
 "بنك الدم": ("eq_bloodbank", "بنك دم"),
 "الأحياء الجزيئية": ("eq_pcr", "جهاز PCR"),
 "سوائل الجسم": ("eq_centrifuge", "جهاز طرد مركزي"),
 "طوارئ وحرجة": ("eq_bloodgas", "جهاز غازات الدم"),
}

IMG_OVERRIDE = {
 'x-cross': ('sm_serum', 'سيرم مفصول بعد التجلط'),
 'x-kidney': ('eq_chemistry2', 'جهاز كيمياء حيوية — تُقاس به الكرياتينين والبولينا'),
 'x-tsh': ('tu_sst', 'العينة في أنبوب ذهبي (SST)'),
}
CAP_OVERRIDE = {
 'x-ferritin': 'سيرم في أنبوب فاصل', 'x-albumin': 'سيرم في أنبوب فاصل', 'x-lft': 'سيرم في أنبوب فاصل',
 'x-lipid': 'سيرم في أنبوب فاصل', 'x-crp': 'سيرم في أنبوب فاصل', 'x-hcg': 'سيرم في أنبوب فاصل',
 'x-vitd': 'سيرم في أنبوب فاصل', 'x-b12': 'سيرم في أنبوب فاصل', 'x-lytes': 'سيرم في أنبوب فاصل',
 'x-troponin': 'سيرم في أنبوب فاصل', 'p-hemolysis': 'سيرم في أنبوب فاصل',
 'x-malb': 'عينة بول', 'x-semen': 'السائل المنوي تحت المجهر',
 'u-protein': 'شريط بول مرجعي', 'u-bilirubin': 'شريط بول مرجعي', 'u-urobilinogen': 'شريط بول مرجعي',
 'u-le': 'شريط بول مرجعي', 'u-color': 'عينات بول مختلفة اللون والعكارة', 'u-clarity': 'عينات بول مختلفة اللون والعكارة',
 's-stool': 'حاوية عينة براز', 'c-stool': 'حاوية عينة براز', 'p-stoolrules': 'حاوية عينة براز',
 's-csf': 'أنابيب سائل النخاع الشوكي', 'c-csftube': 'أنابيب سائل النخاع الشوكي', 'x-csf': 'أنابيب سائل النخاع الشوكي',
 's-urine24': 'حاوية بول ٢٤ ساعة', 'c-urine24': 'حاوية بول ٢٤ ساعة', 'p-24h': 'حاوية بول ٢٤ ساعة',
 'x-abg': 'دم شرياني ووريدي — عينة غازات الدم', 'e-ketone': 'دم شرياني ووريدي — عينة غازات الدم',
 'ho-cortisol-u': 'قياس طيفي في المعمل', 'ho-vma': 'قياس طيفي في المعمل',
 'x-urineprotein': 'محلل كيمياء حيوية', 'x-crcl': 'محلل كيمياء حيوية',
 'i-hpylori': 'جهاز إليزا', 'mo-covid': 'جهاز PCR', 'm-fungal': 'صبغة KOH للفطريات',
 'x-ob': 'اختبار الدم الخفي', 'c-eppendorf': 'فصل البلازما في أنابيب دقيقة',
 'c-swabtransport': 'مسحة في وسط نقل', 'p-midstream': 'كوب البول',
 'x-gram': 'صبغة جرام: بكتيريا سالبة الجرام وخلايا صديدية',
 'x-throatculture': 'زرع حلق على طبق أغار', 'x-urineculture': 'زرع بول على وسط CLED',
 'x-bloodculture': 'نمو بكتيريا في قنينة زرع دم', 'x-urinalysis': 'قراءة شريط البول بمقارنته بمفتاح الألوان',
 'x-cross': 'سيرم مفصول بعد التجلط',
 'dv-cobas': 'محلل كيمياء حيوية',
 'h-karyo': 'انتشار كروموسومات في الطور الاستوائي (46,XX)', 'm-pinworm': 'الدودة الدبوسية وبيضها تحت المجهر',
 'm-rotavirus': 'فيروس الروتا بالمجهر الإلكتروني', 'm-cdiff': 'مستعمرات كلوستريديوم ديفيسيل على الطبق',
 'f-drug': 'جهاز فحص المخدرات في البول (شرائح متعددة)', 'f-nbs': 'ورق ترشيح بعد قطرات الدم من كعب المولود',
 'f-stone': 'حصوة بولية بعد إخراجها', 'm-afbculture': 'زرع بلغم لدرن الرئة', 's-ob': 'اختبار الدم الخفي', 'dv-architect': 'منصة مناعة آلية', 'dv-centrifuge': 'جهاز طرد مركزي',
}

TUBE_IMG = [('EDTA', 'tu_edta'), ('سيترات', 'tu_blue'), ('ذهبي', 'tu_sst'), ('أحمر', 'tu_sst'),
            ('رمادي', 'tu_grey'), ('وردي', 'tu_pink'), ('أصفر', 'tu_yellow'), ('ملكي', 'tu_rainbow')]

def tube_img(it):
    t = it.get('tube') or ''
    for k, v in TUBE_IMG:
        if k in t and v in imgs:
            return v
    return None


def img_fit(key):
    return 'cover' if re.match(r'^(eq_|tu_|sm_|ct_|lab_|c_)', key or '') else 'contain'


def fields_for(sec, it):
    if sec == 'tests':
        return [("العينة المطلوبة", it.get('sample', '')), ("الأنبوب", it.get('tube', '')),
                ("طريقة السحب والتحضير", it.get('prep', '')), ("الجهاز", it.get('device', '')),
                ("وقت النتيجة", it.get('tat', '')), ("القيم الطبيعية", it.get('ref', '')),
                ("لماذا يُطلب", it['why']), ("ماذا يعني", it['meaning'])]
    if sec == 'labs':
        if 'devices' in it:
            return [("ما هو", it['what']), ("التحاليل التي تُجرى", it['tests']),
                    ("الأجهزة", it['devices']), ("ما يهمك كطالب", it['note']), ("المصدر", it['src'])]
        return [("ما هو", it['what']), ("التحاليل التي يجريها", it['tests']),
                ("كيف تقرأ نتيجته", it['read']), ("المصدر", it['src'])]
    return [("ما هو", it['what']), ("لماذا يُطلب", it['why']), ("ماذا يعني", it['meaning'])]

DATA = {}
groups = {}
sources = []

# ---- tests: دمج القديم + الجديد + الحقول الإضافية ----
tests = []
for it in part2.TESTS + part4.TESTS_ADD + part6.TESTS2:
    rec = dict(it)
    ex = part5.EXTRA.get(it['id'], {})
    for k, v in ex.items():
        rec.setdefault(k, v)
    tests.append(rec)
tests.sort(key=lambda r: (r.get('level', 2), r.get('group', ''), r['id']))

allsec = [('samples', part1.SAMPLES + part4.SAMPLES_ADD),
          ('tubes', part1.TUBES),
          ('containers', part1.CONTAINERS + part4.CONTAINERS_ADD),
          ('tests', tests),
          ('pre', part2.PRE + part4.PRE_ADD),
          ('urine', part3.URINE_PC),
          ('sediment', part3.SEDIMENT + part4.SEDIMENT_ADD),
          ('stool', part3.STOOL + part4.STOOL_ADD),
          ('labs', part7.LABS + part7.DEVICES)]

for sec, lst in allsec:
    items = []
    gset = []
    for it in lst:
        g = it.get('group')
        if g and g not in gset:
            gset.append(g)
        img = it.get('img') or (None if it.get('noimg') else IMGASSIGN.get(it['id']))
        imgcap = None
        if not img and sec == 'tests' and not it.get('noimg'):
            timg = tube_img(it)
            if timg:
                img, imgcap = timg, 'العينة في أنبوب ' + (it.get('tube') or '')
            else:
                cand = CAT_IMG.get(it.get('group', ''))
                if cand:
                    img, imgcap = cand[0], cand[1]
        if sec == 'tests' and it['id'] in IMG_OVERRIDE:
            img, imgcap = IMG_OVERRIDE[it['id']]
        if imgcap is None and it['id'] in CAP_OVERRIDE:
            imgcap = CAP_OVERRIDE[it['id']]
        if img and img not in imgs:
            print('!! missing image key', img, 'in', it['id'])
            img = None
        rec = dict(id=it['id'], sec=sec, en=it['en'], ar=it['ar'], img=img, imgcap=imgcap, fit=img_fit(img),
                   markers=it.get('marker') and [dict(x=it['marker'][0], y=it['marker'][1], label=it['en'])] or [],
                   group=g, level=it.get('level'), kw=it.get('kw', ''),
                   fields=[dict(label=a, text=b) for a, b in fields_for(sec, it) if b])
        for f in rec['fields']:
            if f['label'] == 'العينة المطلوبة':
                f['text'] = ann(f['text'], SAMPLE_TERMS)
            elif f['label'] != 'المصدر':
                f['text'] = ann(f['text'], CHEM_TOOL_TERMS)
        items.append(rec)
    DATA[sec] = dict(items=items, groups=gset)

# multi-marker overrides
for sec, lst in DATA.items():
    for it in lst['items']:
        if it['id'] == 'd-bact':
            it['markers'] = [dict(x=50, y=50, label="Bacteria")]
        if it['id'] in ('u-color', 'u-clarity', 'u-dysrbc'):
            it['markers'] = []

_used = {it['img'] for v in DATA.values() for it in v['items'] if it['img']}
import html as _html
def _plain(s):
    s = re.sub(r'<[^>]+>', '', s or '')
    s = _html.unescape(s)
    return re.sub(r'\s+', ' ', s).strip()
pub = {k: dict(artist=_plain(v['artist']) or 'غير معروف', lic=_plain(v['lic']), page=v['page'],
               title=v['title'].replace('File:', ''))
       for k, v in imgs.items() if k in _used}


# ---------- صفحة إحصاءات غير مربوطة بأي لينك ----------
import datetime, zoneinfo
_cairo = datetime.datetime.now(zoneinfo.ZoneInfo("Africa/Cairo"))
_months = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"]
_stamp = "%d %s %d — %02d:%02d" % (_cairo.day, _months[_cairo.month-1], _cairo.year, _cairo.hour, _cairo.minute)
_n_items = sum(len(v['items']) for v in DATA.values())
_n_tests = len(DATA['tests']['items'])
_n_imgs = len({it['img'] for v in DATA.values() for it in v['items'] if it['img']})
_n_withimg = sum(1 for v in DATA.values() for it in v['items'] if it['img'])
_rows = "".join(
    "<tr><td>%s</td><td>%d</td><td>%d</td></tr>" % (s['title'], len(DATA[s['id']]['items']),
        sum(1 for i in DATA[s['id']]['items'] if i['img'])) for s in SECTIONS)
_lv = {l: sum(1 for t in DATA['tests']['items'] if t['level'] == l) for l in (1, 2, 3)}
_html = """<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="referrer" content="no-referrer">
<title>إحصاءات الموقع</title>
<style>
 :root{--navy:#001C43;--gold:#D4A23C;--bg:#EBEFF8}
 *{box-sizing:border-box}
 body{margin:0;background:var(--bg);font-family:system-ui,"Segoe UI",Tahoma,sans-serif;color:#0E2038}
 header{background:var(--navy);color:#fff;border-bottom:3px solid var(--gold);padding:18px 20px}
 header b{font-size:17px}
 header span{display:block;color:rgba(255,255,255,.72);font-size:12.5px;margin-top:4px}
 main{max-width:760px;margin:0 auto;padding:18px 16px 40px}
 .nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:0 0 18px}
 .n{background:#fff;border:1px solid #DCE4F2;border-radius:14px;padding:14px 12px;text-align:center}
 .n b{display:block;font-size:26px;color:var(--navy)}
 .n span{font-size:12.5px;color:#4B5C77}
 table{width:100%%;border-collapse:collapse;background:#fff;border:1px solid #DCE4F2;border-radius:14px;overflow:hidden;font-size:13.5px}
 th,td{padding:9px 12px;text-align:start;border-bottom:1px solid #E7EDF7}
 th{background:#F4F7FD;font-weight:700;color:#243B5A}
 tr:last-child td{border-bottom:0}
 .meta{margin-top:14px;font-size:12.5px;color:#4B5C77;text-align:center}
 h2{font-size:15px;margin:20px 0 8px;color:var(--navy)}
</style></head><body>
<header><b>إحصاءات بنك تحاليل</b><span>صفحة داخلية للعرض فقط — غير مربوطة بأي مكان في الموقع وغير مفهرسة.</span></header>
<main>
 <div class="nums">
  <div class="n"><b>%d</b><span>تحليل مشروح</span></div>
  <div class="n"><b>%d</b><span>عنصر في الموقع</span></div>
  <div class="n"><b>%d</b><span>صورة موثقة المصدر</span></div>
  <div class="n"><b>%d</b><span>أقسام</span></div>
  <div class="n"><b>%d</b><span>معامل وجهاز</span></div>
 </div>
 <h2>التفصيل حسب القسم</h2>
 <table><thead><tr><th>القسم</th><th>عناصر</th><th>بصورة</th></tr></thead><tbody>%s</tbody></table>
 <h2>التحاليل حسب المستوى</h2>
 <table><thead><tr><th>المستوى</th><th>عدد التحاليل</th><th></th></tr></thead><tbody>
  <tr><td>أساسي</td><td>%d</td><td></td></tr>
  <tr><td>متوسط</td><td>%d</td><td></td></tr>
  <tr><td>متقدم</td><td>%d</td><td></td></tr>
 </tbody></table>
 <p class="meta">آخر تحديث للبيانات: %s (توقيت القاهرة) — تُحسب الأرقام تلقائيًا وقت بناء الموقع.</p>
</main></body></html>
""" % (_n_tests, _n_items, _n_imgs, len(SECTIONS), len(DATA['labs']['items']), _rows,
       _lv[1], _lv[2], _lv[3], _stamp)
open(os.path.join(BASE, 'stats.html'), 'w', encoding='utf-8').write(_html)
print('stats.html written', _stamp, _n_tests, _n_items, _n_imgs)

js = "window.LAB = " + json.dumps(dict(sections=SECTIONS, data=DATA, images=pub), ensure_ascii=False) + ";\n"
open(os.path.join(BASE, 'assets', 'data.js'), 'w', encoding='utf-8').write(js)

n_items = sum(len(v['items']) for v in DATA.values())
n_imgs = len({it['img'] for v in DATA.values() for it in v['items'] if it['img']})
print('items', n_items, 'distinct images used', n_imgs, 'images available', len(imgs))
for s in SECTIONS:
    d = DATA[s['id']]
    print(s['id'], len(d['items']), 'with image', sum(1 for i in d['items'] if i['img']), 'groups', len(d['groups']))
print('tests levels', {l: sum(1 for t in DATA['tests']['items'] if t['level'] == l) for l in (1, 2, 3)})
