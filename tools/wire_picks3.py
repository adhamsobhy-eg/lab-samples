import json, os, time, urllib.parse, urllib.request
from PIL import Image

UA = {'User-Agent': 'LabSamplesEdu/1.0 (educational; adhamsophy612@gmail.com)'}
picks = {
    'c-boric': ('File:Trace metal-free 24 hour urine container.jpg', 'ct_boric'),
    'dv-bactec': ('File:Positive BD Bactec blood culture vial expressing turbidity-Serratia marcescens.jpg', 'lab_bactec'),
}


def get(params):
    u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for t in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=20))
        except Exception:
            time.sleep(1 + t)
    return {}


d = get({'action': 'query', 'format': 'json', 'titles': '|'.join(t for t, _ in picks.values()),
         'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size', 'iiurlwidth': '1000'})
info = {}
for p in (d.get('query', {}).get('pages', {}) or {}).values():
    ii = (p.get('imageinfo') or [{}])[0]
    if not ii:
        print('MISSING', p['title'])
        continue
    m = ii.get('extmetadata', {})
    info[p['title']] = {'lic': (m.get('LicenseShortName') or {}).get('value'),
                        'artist': (m.get('Artist') or {}).get('value'),
                        'page': ii.get('descriptionurl'), 'thumb': ii.get('thumburl'),
                        'w': ii.get('width'), 'h': ii.get('height')}
imgs = json.load(open('images.json', encoding='utf-8'))
assign = json.load(open('imgassign.json', encoding='utf-8'))
for item, (title, key) in picks.items():
    v = info.get(title)
    if not v:
        print('skip', item)
        continue
    raw = urllib.request.urlopen(urllib.request.Request(v['thumb'], headers=UA), timeout=60).read()
    open('/tmp/x.jpg', 'wb').write(raw)
    im = Image.open('/tmp/x.jpg').convert('RGB')
    im.thumbnail((1000, 1000))
    dst = 'assets/img/%s.jpg' % key
    im.save(dst, quality=82, optimize=True)
    imgs[key] = {'file': dst, 'title': title, 'lic': v['lic'], 'artist': v['artist'],
                 'page': v['page'], 'desc': '', 'w': v['w'], 'h': v['h']}
    assign[item] = key
    print('wired', item, '->', key, im.size, v['lic'])
json.dump(imgs, open('images.json', 'w'), ensure_ascii=False, indent=1)
json.dump(assign, open('imgassign.json', 'w'), ensure_ascii=False, indent=1)
print('images', len(imgs), 'assign', len(assign))
