# -*- coding: utf-8 -*-
import json,sys,urllib.parse,urllib.request,time,re
from concurrent.futures import ThreadPoolExecutor
UA={'User-Agent':'LabSamplesEdu/1.0 (educational; adhamsophy612@gmail.com)'}
def api(params):
    url='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params)
    for t in range(3):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=30))
        except Exception as e:
            err=e; time.sleep(1.5)
    return {}
def clean(h):
    if not h: return ''
    h=re.sub(r'<[^>]+>','',h); return re.sub(r'\s+',' ',h).strip()
def one(q):
    d=api({'action':'query','format':'json','generator':'search','gsrsearch':q+' filetype:bitmap','gsrnamespace':'6','gsrlimit':'6',
           'prop':'imageinfo','iiprop':'url|extmetadata|size','iiurlwidth':'1200'})
    pages=(d.get('query',{}) or {}).get('pages',{}) or {}
    out=['### '+q]
    for p in list(pages.values())[:6]:
        ii=(p.get('imageinfo') or [{}])[0]; m=ii.get('extmetadata',{})
        out.append('  - %s | %s | %s | %sx%s'%(p['title'],clean((m.get('LicenseShortName') or {}).get('value')),clean((m.get('Artist') or {}).get('value'))[:45],ii.get('width'),ii.get('height')))
    return '\n'.join(out)
queries=json.load(open(sys.argv[1],encoding='utf-8'))
with ThreadPoolExecutor(max_workers=10) as ex:
    for r in ex.map(one,queries): print(r)
