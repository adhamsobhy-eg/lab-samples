import json
from PIL import Image

pairs = [
    ('t-heparin', 'dr_green', 'أنبوب هيبارين أخضر'),
    ('t-pst', 'dr_lgreen', 'أنبوب هيبارين وجل أخضر فاتح'),
    ('t-blue-royal', 'dr_rblue', 'أنبوب أزرق ملكي للعناصر النادرة'),
    ('t-tan', 'dr_tan', 'أنبوب بني فاتح للرصاص'),
    ('c-abg', 'dr_abgsyringe', 'سرنجة غازات الدم'),
]
imgs = json.load(open('images.json', encoding='utf-8'))
assign = json.load(open('imgassign.json', encoding='utf-8'))
for item, key, title in pairs:
    im = Image.open('/tmp/svg/%s.png' % key).convert('RGB')
    im.thumbnail((1000, 1000))
    dst = 'assets/img/%s.jpg' % key
    im.save(dst, quality=88, optimize=True)
    imgs[key] = {'file': dst, 'title': title, 'lic': 'رسم توضيحي — بنك تحاليل',
                 'artist': 'بنك تحاليل', 'page': '', 'desc': 'رسم توضيحي من تصميم الموقع', 'w': im.size[0], 'h': im.size[1]}
    assign[item] = key
    print('wired', item, '->', key, im.size)
json.dump(imgs, open('images.json', 'w'), ensure_ascii=False, indent=1)
json.dump(assign, open('imgassign.json', 'w'), ensure_ascii=False, indent=1)
print('images', len(imgs), 'assign', len(assign))
