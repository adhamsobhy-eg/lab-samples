# -*- coding: utf-8 -*-
import json, sys, os, re, html
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data'))
import part1, part2, part3, part4

BASE = os.path.dirname(os.path.abspath(__file__))
imgs = json.load(open(os.path.join(BASE, 'images.json'), encoding='utf-8'))

SECTIONS = [
 dict(id="samples", title="أنواع العينات", icon="🧪", intro="كل نوع عينة يُسحب في وعاء خاص، وطريقة السحب والحفظ تحدد صحة النتيجة."),
 dict(id="tubes", title="الأنابيب وترتيب السحب", icon="🎨", intro="لون الغطاء يدل على المادة الموجودة داخل الأنبوب، وكل مادة تخدم تحاليل محددة."),
 dict(id="containers", title="أوعية وأدوات", icon="🫙", intro="الأوعية التي تُجمع فيها العينات وأدوات النقل والزرع."),
 dict(id="tests", title="التحاليل", icon="🔬", intro="أشهر التحاليل المعملية، والعينة التي يحتاجها كل تحليل، ولماذا يُطلب."),
 dict(id="pre", title="ما قبل التحليل", icon="⏱️", intro="المرحلة التي تحدث قبل الجهاز: الصيام والتوقيت والنقل. أكثر أخطاء المعامل تبدأ من هنا."),
 dict(id="urine", title="فحص البول العام", icon="💧", intro="الفحص الفيزيائي والكيميائي للبول، وما يعنيه كل حقل في ورقة النتيجة."),
 dict(id="sediment", title="رسابة البول", icon="🔬", intro="ما يُرى تحت المجهر بعد طرد البول: خلايا وأسطوانات وبلورات وكائنات."),
 dict(id="stool", title="فحص البراز", icon="🧫", intro="الطفيليات وبيضها، والعناصر غير المهضومة، والدم الخفي."),
]

def fields_for(sec, it):
    if sec == 'tests':
        return [("العينة المطلوبة", it.get('sample','')), ("لماذا يُطلب", it['why']), ("ماذا يعني", it['meaning'])]
    return [("ما هو", it['what']), ("لماذا يُطلب", it['why']), ("ماذا يعني", it['meaning'])]

DATA = {}
groups = {}
for sec, lst in (('samples', part1.SAMPLES + part4.SAMPLES_ADD), ('tubes', part1.TUBES), ('containers', part1.CONTAINERS + part4.CONTAINERS_ADD),
                 ('tests', part2.TESTS + part4.TESTS_ADD), ('pre', part2.PRE + part4.PRE_ADD), ('urine', part3.URINE_PC),
                 ('sediment', part3.SEDIMENT + part4.SEDIMENT_ADD), ('stool', part3.STOOL + part4.STOOL_ADD)):
    items = []
    gset = []
    for it in lst:
        g = it.get('group')
        if g and g not in gset: gset.append(g)
        rec = dict(id=it['id'], sec=sec, en=it['en'], ar=it['ar'], img=it.get('img'),
                   markers=it.get('marker') and [dict(x=it['marker'][0], y=it['marker'][1], label=it['en'])] or [],
                   group=g, fields=[dict(label=a, text=b) for a, b in fields_for(sec, it)])
        if rec['img'] and rec['img'] not in imgs:
            print('!! missing image key', rec['img'], 'in', it['id'])
        items.append(rec)
    DATA[sec] = dict(items=items, groups=gset)

# multi-marker overrides
for sec, lst in DATA.items():
    for it in lst['items']:
        if it['id'] == 'd-bact':
            it['markers'] = [dict(x=50, y=50, label="Bacteria")]
        if it['id'] == 'u-color':
            it['markers'] = []
        if it['id'] == 'u-clarity':
            it['markers'] = []
        if it['id'] == 'u-dysrbc':
            it['markers'] = []

pub = {k: dict(artist=v['artist'], lic=v['lic'], page=v['page'], title=v['title'].replace('File:','')) for k, v in imgs.items()}

js = "window.LAB = " + json.dumps(dict(sections=SECTIONS, data=DATA, images=pub), ensure_ascii=False) + ";\n"
open(os.path.join(BASE, 'assets', 'data.js'), 'w', encoding='utf-8').write(js)

n_items = sum(len(v['items']) for v in DATA.values())
n_imgs = len({it['img'] for v in DATA.values() for it in v['items'] if it['img']})
print('items', n_items, 'distinct images used', n_imgs, 'images available', len(imgs))
for s in SECTIONS:
    d = DATA[s['id']]
    print(s['id'], len(d['items']), 'with image', sum(1 for i in d['items'] if i['img']), 'groups', d['groups'])
