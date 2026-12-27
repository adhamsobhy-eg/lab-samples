# -*- coding: utf-8 -*-
"""Search Commons via list=search (works when generator=search reports busy)."""
import json, re, sys, time, urllib.parse, urllib.request

UA = {'User-Agent': 'LabSamplesEdu/1.0 (educational; adhamsophy612@gmail.com)'}
OK_LIC = re.compile(r'^(cc0|cc by|cc by-sa|public domain|pd)', re.I)
BAD_LIC = re.compile(r'(\bnc\b|\bnd\b|-nc|-nd)', re.I)


def api(params, tries=3):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for t in range(tries):
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=12))
        except Exception:
            time.sleep(1 + t)
            continue
        if 'error' in d:
            time.sleep(1 + t)
            continue
        return d
    return {}


def clean(h):
    if not h:
        return ''
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h)).strip()


def search(q, limit=8):
    d = api({'action': 'query', 'format': 'json', 'list': 'search', 'srsearch': q,
             'srnamespace': '6', 'srlimit': str(limit)})
    titles = [x['title'] for x in (d.get('query', {}).get('search') or [])]
    if not titles:
        return []
    d2 = api({'action': 'query', 'format': 'json', 'titles': '|'.join(titles),
              'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size|mime', 'iiurlwidth': '1200'})
    out = []
    for p in (d2.get('query', {}).get('pages', {}) or {}).values():
        ii = (p.get('imageinfo') or [{}])[0]
        if not ii:
            continue
        m = ii.get('extmetadata', {})
        lic = clean((m.get('LicenseShortName') or {}).get('value'))
        mime = ii.get('mime') or ''
        if not mime.startswith('image/') or 'svg' in mime or 'gif' in mime:
            continue
        if not OK_LIC.match(lic) or BAD_LIC.search(lic):
            continue
        if (ii.get('width') or 0) < 480:
            continue
        out.append({'title': p['title'], 'lic': lic,
                    'artist': clean((m.get('Artist') or {}).get('value'))[:120],
                    'desc': clean((m.get('ImageDescription') or {}).get('value'))[:200],
                    'page': ii.get('descriptionurl'), 'url': ii.get('url'), 'thumb': ii.get('thumburl'),
                    'w': ii.get('width'), 'h': ii.get('height')})
    return out


if __name__ == '__main__':
    spec = json.load(open(sys.argv[1], encoding='utf-8'))
    res = {}
    for item in spec:
        seen, cand = set(), []
        for q in item['q']:
            for c in search(q):
                if c['title'] in seen:
                    continue
                seen.add(c['title'])
                cand.append(c)
            if len(cand) >= 8:
                break
        res[item['id']] = cand[:8]
        json.dump(res, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
        print('==', item['id'], len(cand), flush=True)
        for i, c in enumerate(cand[:8]):
            print('  %d %s | %s | %sx%s | %s' % (i, c['title'][5:64], c['lic'], c['w'], c['h'], c['artist'][:30]), flush=True)
    json.dump(res, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
    print('written', sys.argv[2])
