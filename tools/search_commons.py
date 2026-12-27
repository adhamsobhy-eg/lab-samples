# -*- coding: utf-8 -*-
"""Search Wikimedia Commons for openly licensed candidate images per item (retries on busy search)."""
import json, re, sys, time, urllib.parse, urllib.request

UA = {'User-Agent': 'LabSamplesEdu/1.0 (educational; adhamsophy612@gmail.com)'}
OK_LIC = re.compile(r'^(cc0|cc by|cc by-sa|public domain|pd)', re.I)
BAD_LIC = re.compile(r'(\bnc\b|\bnd\b|-nc|-nd)', re.I)


def api(params, tries=8):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for t in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            d = json.load(urllib.request.urlopen(req, timeout=45))
        except Exception:
            time.sleep(2 + t)
            continue
        if 'error' in d and 'busy' in json.dumps(d['error']):
            time.sleep(3 + t)
            continue
        return d
    return {}


def clean(h):
    if not h:
        return ''
    h = re.sub(r'<[^>]+>', '', h)
    return re.sub(r'\s+', ' ', h).strip()


def search(q, limit=8):
    d = api({'action': 'query', 'format': 'json', 'generator': 'search',
             'gsrsearch': q, 'gsrnamespace': '6', 'gsrlimit': str(limit),
             'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size|mime',
             'iiurlwidth': '1200'})
    out = []
    for p in (d.get('query', {}) or {}).get('pages', {}).values():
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
        out.append({'title': p['title'],
                    'lic': lic,
                    'artist': clean((m.get('Artist') or {}).get('value'))[:120],
                    'desc': clean((m.get('ImageDescription') or {}).get('value'))[:200],
                    'page': ii.get('descriptionurl'),
                    'url': ii.get('url'),
                    'thumb': ii.get('thumburl'),
                    'w': ii.get('width'), 'h': ii.get('height')})
    return out


if __name__ == '__main__':
    spec = json.load(open(sys.argv[1], encoding='utf-8'))
    outfile = sys.argv[2]
    res = {}
    for item in spec:
        seen, cand = set(), []
        for q in item['q']:
            for c in search(q):
                if c['title'] in seen:
                    continue
                seen.add(c['title'])
                cand.append(c)
            time.sleep(0.3)
            if len(cand) >= 8:
                break
        res[item['id']] = cand[:8]
        print('==', item['id'], len(cand), flush=True)
        for i, c in enumerate(cand[:8]):
            print('  %d %s | %s | %sx%s | %s' % (i, c['title'][5:66], c['lic'], c['w'], c['h'], c['artist'][:34]), flush=True)
    json.dump(res, open(outfile, 'w'), ensure_ascii=False, indent=1)
    print('written', outfile)
