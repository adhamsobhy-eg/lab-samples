import json
from PIL import Image

meta = json.load(open('/tmp/pick2/meta.json', encoding='utf-8'))
keymap = {
    's-tissue': 'sm_tissue', 's-gastric': 'sm_gastric',
    'c-saf': 'ct_stoolcont', 'c-universal': 'ct_univ',
    's-fasciola': 'mi_fasciola', 's-strongyloides': 'mi_strongy',
    's-crypto': 'mi_crypto', 's-ecoli': 'mi_ecoli', 'd-sperm': 'mi_sperm',
}
imgs = json.load(open('images.json', encoding='utf-8'))
assign = json.load(open('imgassign.json', encoding='utf-8'))
for item, key in keymap.items():
    im = Image.open('/tmp/pick2/%s.jpg' % item).convert('RGB')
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
