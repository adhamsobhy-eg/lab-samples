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
man=json.load(open('manifest.json'))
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
          'credit':clean((m.get('Credit') or {}).get('value'))[:150],
          'desc':clean((m.get('ImageDescription') or {}).get('value'))[:200],
          'page':ii.get('descriptionurl'),'url':ii.get('url'),'thumb':ii.get('thumburl'),
          'w':ii.get('width'),'h':ii.get('height'),'mime':ii.get('mime')}
    time.sleep(0.6)
out={}
for key,title in man:
    v=info.get(title)
    if not v: print('MISSING',title); continue
    src=v['thumb'] or v['url']
    ext='.png' if (v['mime'] or '').endswith('png') else '.jpg'
    raw='assets/img/%s_raw%s'%(key,ext); dst='assets/img/%s.jpg'%key
    try:
        urllib.request.urlretrieve(src,raw) if False else None
        req=urllib.request.Request(src,headers=UA)
        open(raw,'wb').write(urllib.request.urlopen(req,timeout=60).read())
        if ext=='.png':
            subprocess.run(['convert',raw,'-resize','1400x1400>','-background','white','-alpha','remove','-alpha','off','-quality','88',dst],check=True)
            os.remove(raw)
        else:
            subprocess.run(['convert',raw,'-resize','1400x1400>','-quality','85','-strip',dst],check=True)
            os.remove(raw)
        out[key]={'file':dst,'title':title,'lic':v['lic'],'artist':v['artist'],'page':v['page'],'desc':v['desc'],'w':v['w'],'h':v['h']}
        print('ok',key,v['lic'],v['artist'][:40])
    except Exception as e:
        print('FAIL',key,e)
json.dump(out,open('images.json','w'),ensure_ascii=False,indent=1)
print('downloaded',len(out))
