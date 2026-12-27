# -*- coding: utf-8 -*-
"""Candidates from English Wikipedia article images (+ optional Commons categories), with license metadata."""
import json, re, sys, time, urllib.parse, urllib.request

UA = {'User-Agent': 'LabSamplesEdu/1.0 (educational; adhamsophy612@gmail.com)'}
OK_LIC = re.compile(r'^(cc0|cc by|cc by-sa|public domain|pd)', re.I)
BAD_LIC = re.compile(r'(\bnc\b|\bnd\b|-nc|-nd)', re.I)


def get(base, params, tries=4):
    u = base + '?' + urllib.parse.urlencode(params)
    for t in range(tries):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40))
        except Exception:
            time.sleep(1.5 + t)
    return {}


def clean(h):
    if not h:
        return ''
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h)).strip()


def article_files(title):
    d = get('https://en.wikipedia.org/w/api.php',
            {'action': 'query', 'format': 'json', 'titles': title, 'prop': 'images', 'imlimit': '40'})
    out = []
    for p in (d.get('query', {}).get('pages', {}) or {}).values():
        for i in (p.get('images') or []):
            out.append(i['title'])
    return out


def cat_files(cat):
    d = get('https://commons.wikimedia.org/w/api.php',
            {'action': 'query', 'format': 'json', 'list': 'categorymembers',
             'cmtitle': 'Category:' + cat, 'cmtype': 'file', 'cmlimit': '40'})
    return [m['title'] for m in (d.get('query', {}).get('categorymembers') or [])]


def imageinfo(titles):
    info = {}
    for i in range(0, len(titles), 35):
        d = get('https://commons.wikimedia.org/w/api.php',
                {'action': 'query', 'format': 'json', 'titles': '|'.join(titles[i:i + 35]),
                 'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size|mime', 'iiurlwidth': '1200'})
        for p in (d.get('query', {}).get('pages', {}) or {}).values():
            ii = (p.get('imageinfo') or [{}])[0]
            if not ii:
                continue
            m = ii.get('extmetadata', {})
            info[p['title']] = {
                'lic': clean((m.get('LicenseShortName') or {}).get('value')),
                'artist': clean((m.get('Artist') or {}).get('value'))[:120],
                'desc': clean((m.get('ImageDescription') or {}).get('value'))[:200],
                'page': ii.get('descriptionurl'), 'url': ii.get('url'), 'thumb': ii.get('thumburl'),
                'w': ii.get('width'), 'h': ii.get('height'), 'mime': ii.get('mime') or ''}
        time.sleep(0.2)
    return info


if __name__ == '__main__':
    spec = json.load(open(sys.argv[1], encoding='utf-8'))
    outfile = sys.argv[2]
    res = {}
    for item in spec:
        titles = []
        for a in item.get('articles', []):
            titles += article_files(a)
        for c in item.get('cats', []):
            titles += cat_files(c)
        seen, keep = set(), []
        for t in titles:
            if t in seen:
                continue
            seen.add(t)
            if t.lower().endswith(('.svg', '.gif', '.tif', '.tiff', '.webm', '.ogg', '.pdf', '.xcf')):
                continue
            keep.append(t)
        keep = keep[:40]
        info = imageinfo(keep) if keep else {}
        cand = []
        for t in keep:
            v = info.get(t)
            if not v:
                continue
            if not OK_LIC.match(v['lic'] or '') or BAD_LIC.search(v['lic'] or ''):
                continue
            if (v['w'] or 0) < 480 or not v['mime'].startswith('image/'):
                continue
            cand.append(dict(title=t, **v))
        res[item['id']] = cand[:14]
        print('==', item['id'], len(cand), flush=True)
        for i, c in enumerate(cand[:14]):
            print('  %d %s | %s | %sx%s | %s' % (i, c['title'][5:64], c['lic'], c['w'], c['h'], c['artist'][:32]), flush=True)
    json.dump(res, open(outfile, 'w'), ensure_ascii=False, indent=1)
    print('written', outfile)
