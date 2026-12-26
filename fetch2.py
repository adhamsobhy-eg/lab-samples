# -*- coding: utf-8 -*-
import json,urllib.parse,urllib.request,time,re,os,subprocess,sys
UA={'User-Agent':'LabSamplesEdu/1.0 (educational; adhamsophy612@gmail.com)'}
def api(params,tries=5):
    url='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params)
    for t in range(tries):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=45))
        except Exception as e: time.sleep(2+2*t)
    return {}
def clean(h):
    if not h: return ''
    h=re.sub(r'<[^>]+>','',h)
    return re.sub(r'\s+',' ',h).strip()
man=json.load(open(sys.argv[1],encoding='utf-8'))
try: out=json.load(open('images.json',encoding='utf-8'))
except Exception: out={}
titles=[t for _,t in man]
info={}
for i in range(0,len(titles),35):
    d=api({'action':'query','format':'json','titles':'|'.join(titles[i:i+35]),'prop':'imageinfo',
           'iiprop':'url|extmetadata|size|mime','iiurlwidth':'1400'})
    for p in d.get('query',{}).get('pages',{}).values():
        if 'imageinfo' not in p: continue
        ii=p['imageinfo'][0]; m=ii.get('extmetadata',{})
        info[p['title']]={'lic':clean((m.get('LicenseShortName') or {}).get('value')),
          'artist':clean((m.get('Artist') or {}).get('value')),
          'desc':clean((m.get('ImageDescription') or {}).get('value'))[:200],
          'page':ii.get('descriptionurl'),'url':ii.get('url'),'thumb':ii.get('thumburl'),
          'w':ii.get('width'),'h':ii.get('height'),'mime':ii.get('mime')}
    time.sleep(0.4)
for key,title in man:
    v=info.get(title)
    if not v: print('MISSING',title); continue
    src=v['thumb'] or v['url']
    ext='.png' if (v['mime'] or '').endswith('png') else '.jpg'
    raw='/tmp/raw_%s%s'%(key,ext); dst='assets/img/%s.jpg'%key
    try:
        req=urllib.request.Request(src,headers=UA)
        open(raw,'wb').write(urllib.request.urlopen(req,timeout=90).read())
        subprocess.run(['convert',raw,'-resize','1000x1000>','-strip','-quality','82',dst],check=True)
        os.remove(raw)
        out[key]={'file':dst,'title':title,'lic':v['lic'],'artist':v['artist'],'page':v['page'],'desc':v['desc'],'w':v['w'],'h':v['h']}
        print('ok',key,'|',v['lic'],'|',v['artist'][:40])
    except Exception as e:
        print('FAIL',key,e)
json.dump(out,open('images.json','w'),ensure_ascii=False,indent=1)
print('total images',len(out))
