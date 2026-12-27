import json, os
from PIL import Image

meta = json.load(open('/tmp/pick/meta.json', encoding='utf-8'))
keymap = {
    's-peritoneal': 'pa_paracentesis', 's-pericardial': 'pa_pericard', 's-sweat': 'pa_sweat', 's-throat': 'pa_throat',
    's-heel': 'sm_heel', 's-synovial': 'sm_synovial', 's-amniotic': 'sm_amniotic', 's-npswab': 'sm_npswab', 's-wound': 'sm_wound',
    'd-biurate': 'mi_biurate', 'p-lipemia': 'pre_lipemia', 'p-rejection': 'pre_hemolysis',
}
imgs = json.load(open('images.json', encoding='utf-8'))
assign = json.load(open('imgassign.json', encoding='utf-8'))
for item, key in keymap.items():
    im = Image.open('/tmp/pick/%s.jpg' % item).convert('RGB')
    im.thumbnail((1000, 1000))
    dst = 'assets/img/%s.jpg' % key
    im.save(dst, quality=82, optimize=True)
    m = meta[item]
    imgs[key] = {'file': dst, 'title': m['title'], 'lic': m['lic'], 'artist': m['artist'],
                 'page': m['page'], 'desc': '', 'w': m['w'], 'h': m['h']}
    assign[item] = key
    print('wired', item, '->', key, im.size)
json.dump(imgs, open('images.json', 'w'), ensure_ascii=False, indent=1)
json.dump(assign, open('imgassign.json', 'w'), ensure_ascii=False, indent=1)
print('images', len(imgs), 'assign', len(assign))
