(function(){
  const LAB = window.LAB;
  const SECTIONS = LAB.sections, DATA = LAB.data, IMGS = LAB.images;
  const main = document.getElementById('main');
  const tabsEl = document.getElementById('tabs');
  const modal = document.getElementById('modal');
  const mbody = document.getElementById('mbody');

  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => String(s).toLowerCase()
      .replace(/[\u0660-\u0669]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x0660 + 48))
      .replace(/[\u06F0-\u06F9]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x06F0 + 48))
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g,'')
      .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ؤئ]/g,'ء')
      .replace(/[^\w\u0600-\u06FF\s]/g,' ')
      .replace(/\s+/g,' ').trim();
  const toAr = n => String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
  const LEVELS = {1:'أساسي', 2:'متوسط', 3:'متقدم'};
  // الاسم الإنجليزي قد يحتوي أقواسًا أصلًا، فلا نضيف له قوسين آخرين
  const enLabel = it => it.en && it.en.indexOf('(') > -1 ? esc(it.en) : '(' + esc(it.en) + ')';
  const LEVEL_DESC = {1:'يُجرى في أي معمل', 2:'معمل متخصص', 3:'مركز أو مستشفى كبير'};

  // ---------- icons ----------
  const ICONS = {
    tube:'<path d="M9 3h6v12.5a3 3 0 0 1-6 0V3z"/><path d="M9 9.5h6"/><path d="M8 3h8"/>',
    tubes:'<path d="M7 4v12a2 2 0 0 0 4 0V4"/><path d="M13 4v9a2 2 0 0 0 4 0V4"/><path d="M6 4h6"/><path d="M12 4h6"/>',
    jar:'<rect x="6" y="7" width="12" height="13" rx="2.5"/><path d="M5 4h14v3H5z"/><path d="M9 12h6"/>',
    scope:'<path d="M4 20h16"/><path d="M8 20V9a4 4 0 0 1 8 0v2"/><path d="M6 13h7"/><circle cx="15.5" cy="16" r="2.5"/>',
    clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    drop:'<path d="M12 3.5s6 6.3 6 10a6 6 0 0 1-12 0c0-3.7 6-10 6-10z"/>',
    cells:'<circle cx="9" cy="9" r="3.2"/><circle cx="16" cy="12.5" r="2.6"/><circle cx="9.5" cy="16.5" r="2.2"/>',
    dish:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/>',
    book:'<path d="M5 4h9.5a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4z"/><path d="M16.5 6H19v14h-2.5"/>',
    study:'<rect x="4.5" y="7" width="13" height="14" rx="2.5"/><path d="M8.5 3.5h9.5a2.5 2.5 0 0 1 2.5 2.5v10.5"/>',
    star:'<path d="M12 4.3l2.33 4.86 5.3.72-3.86 3.72.92 5.28L12 16.36l-4.69 2.52.92-5.28L4.37 9.88l5.3-.72L12 4.3z"/>',
    share:'<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/>',
    print:'<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="2"/><path d="M7 14h10v6H7z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/>',
    moon:'<path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.6 8.6 0 1 0 10.6 10.6z"/>',
    labs:'<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/><path d="M4 20h16"/>',
    compare:'<rect x="3" y="5" width="8" height="14" rx="1.6"/><rect x="13" y="5" width="8" height="14" rx="1.6"/><path d="M6.5 9.5h3M6.5 12.5h3M14.5 9.5h3M14.5 12.5h3"/>',
    search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
    zoom:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4M11 8.5v5M8.5 11h5"/>',
    check:'<path d="M4 12.5l5 5L20 6.5"/>',
    warn:'<path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4M12 17.2v.1"/>',
    back:'<path d="M15 5l-7 7 7 7"/>'
  };
  const svg = (k, cls) => ICONS[k] ? `<svg class="${cls||'ic'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>` : '';
  const SEC_ICON = {samples:'tube',tubes:'tubes',containers:'jar',tests:'scope',pre:'clock',urine:'drop',sediment:'cells',stool:'dish',labs:'labs'};
  const secIcon = s => svg(SEC_ICON[s.id]||'tube');

  // ---------- index ----------
  const ALL = [];
  SECTIONS.forEach(s => (DATA[s.id]?.items||[]).forEach(it => ALL.push(Object.assign({secTitle:s.title}, it))));
  const SECMAP = {}; SECTIONS.forEach(s => SECMAP[s.id]=s);
  ALL.forEach(it => {
    const f = (it.fields||[]).map(x=>x.text).join(' ');
    it.hay = norm([it.ar, it.en, f, it.kw||'', it.group||'', it.secTitle, LEVELS[it.level]||''].join(' '));
  });
  const BYID = {}; ALL.forEach(it=>{ BYID[it.id] = it; });
  const IMGUSE = {}; ALL.forEach(it=>{ if(it.img) IMGUSE[it.img] = (IMGUSE[it.img]||0) + 1; });
  const BYSEC = {}, BYGROUP = {}, POS = {};
  ALL.forEach((it, i)=>{ POS[it.id] = i; (BYSEC[it.sec]=BYSEC[it.sec]||[]).push(it.id); if(it.group){ const k = it.sec+'|'+it.group; (BYGROUP[k]=BYGROUP[k]||[]).push(it.id); } });
  // البطاقات القريبة: نفس المجموعة أولًا (الأقرب في الترتيب)، ثم الجيران في القسم
  function relatedIds(it, n){
    const out = [];
    const push = id => { if(id!==it.id && out.indexOf(id)<0 && out.length<n) out.push(id); };
    const g = (BYGROUP[it.sec+'|'+it.group]||[]).slice().sort((a,b)=>Math.abs(POS[a]-POS[it.id])-Math.abs(POS[b]-POS[it.id]));
    g.forEach(push);
    const sec = BYSEC[it.sec]||[];
    const at = sec.indexOf(it.id);
    for(let d=1; d<sec.length && out.length<n; d++){
      if(sec[at-d]) push(sec[at-d]);
      if(sec[at+d]) push(sec[at+d]);
    }
    return out;
  }

  // ---------- بطاقات محفوظة للمراجعة (على الجهاز فقط) ----------
  const SAVED = new Set();
  try { (JSON.parse(localStorage.getItem('lab-saved')||'[]')||[]).forEach(id=>{ if(BYID[id]) SAVED.add(id); }); } catch(e){}
  function savedStore(){ try { localStorage.setItem('lab-saved', JSON.stringify([...SAVED])); } catch(e){} }
  function saveLabel(on){ return on ? 'محفوظة' : 'حفظ للمراجعة'; }
  function saveBtn(it, cls){
    const on = SAVED.has(it.id);
    return `<button class="tap save${on?' on':''}${cls?' '+cls:''}" type="button" data-save="${it.id}" aria-pressed="${on?'true':'false'}">${svg('star')}<span class="savelbl">${saveLabel(on)}</span></button>`;
  }
  function refreshSavedUI(){
    document.querySelectorAll('[data-save]').forEach(b=>{
      const on = SAVED.has(b.dataset.save);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      const l = b.querySelector('.savelbl');
      if(l) l.textContent = saveLabel(on);
    });
    document.querySelectorAll('[data-savecount]').forEach(e=>{
      e.textContent = SAVED.size ? 'المحفوظة (' + SAVED.size + ')' : 'المحفوظة';
      e.hidden = SAVED.size === 0;
    });
  }
  function saveToggle(id){
    if(!BYID[id]) return false;
    if(SAVED.has(id)) SAVED.delete(id); else SAVED.add(id);
    savedStore();
    refreshSavedUI();
    return SAVED.has(id);
  }

  // ---------- section strip ----------
  tabsEl.innerHTML = SECTIONS.map(s=>`<a href="#/${s.id}" data-sec="${s.id}">${secIcon(s)} ${esc(s.title)}</a>`).join('');
  function setActiveTab(id){
    [...tabsEl.querySelectorAll('a')].forEach(a=>{
      const t = a.getAttribute('href').replace('#/','');
      a.classList.toggle('on', t===id);
    });
  }
  const NAVMAP = {home:'home', tests:'tests', sections:'sections', labs:'labs', services:'services', about:'about', compare:'compare', review:'review'};
  function setNav(key){
    document.querySelectorAll('#navmain a').forEach(a=>{
      const on = a.dataset.nav===key;
      a.classList.toggle('on', on);
      if(on) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    });
  }

  // ---------- shared bits ----------
  function credit(key){
    const im = IMGS[key]; if(!im) return '';
    return `صورة: ${esc(im.artist||'غير معروف')} · ${esc(im.lic||'')} · <a href="${esc(im.page)}" target="_blank" rel="noopener">ويكيميديا كومنز</a>`;
  }
  function levelBadge(it){
    if(!it.level) return '';
    return `<span class="lvl l${it.level}" title="${esc(LEVEL_DESC[it.level])}">${esc(LEVELS[it.level])}</span>`;
  }
  function figHTML(it){
    if(it.img && it.imgcap && it.sec==='tests'){
      return `<div class="thead"><img class="thumb" src="assets/img/${it.img}.jpg" alt="${esc(it.imgcap)}" loading="lazy" decoding="async" onerror="this.remove()">
        <span class="thcap">${esc(it.imgcap)}</span></div>`;
    }
    if(!it.img && it.sec==='labs') return '';
    if(!it.img){
      return `<div class="fig nofig"><div class="nopic">${secIcon(SECMAP[it.sec]||{id:'samples'})}<b>لا توجد صورة مرخّصة لهذا العنصر</b><span>الشرح كامل بالأسفل، ولا توجد صورة بديلة حتى لا نضلّل القارئ.</span></div></div>`;
    }
    const mk = (it.markers||[]).map(m=>{
      const rev = m.x>62 ? ' rev':'';
      return `<button class="marker${rev}" style="left:${m.x}%;top:${m.y}%" data-id="${it.id}" aria-label="${esc(m.label)}"><span class="lbl">${esc(m.label)}</span></button>`;
    }).join('');
    const note = it.imgcap ? `<span class="imgcap">صورة توضيحية: ${esc(it.imgcap)}</span>` : '';
    return `<div class="fig fit-${it.fit||'contain'}"><img src="assets/img/${it.img}.jpg" alt="${esc(it.en)}" loading="lazy" decoding="async" width="800" height="600" onerror="this.parentNode.classList.add('imgfail');this.style.display='none'">${note}${mk}</div>
            <div class="cap">${credit(it.img)}</div>`;
  }
  function cardHTML(it){
    const all = it.fields||[];
    const flds = all.slice(0, 3).map(f=>`<div class="fld"><dt>${esc(f.label)}</dt><dd>${esc(f.text)}</dd></div>`).join('');
    const more = all.length > 3
      ? `<div class="fldmore">${all.slice(3).map(f=>`<div class="fld"><dt>${esc(f.label)}</dt><dd>${esc(f.text)}</dd></div>`).join('')}</div>`
      : '';
    const chips = [it.group && `<span class="tag">${esc(it.group)}</span>`].filter(Boolean).join('');
    return `<article class="card" id="item-${it.id}">
      ${figHTML(it)}
      <div class="body">
        <div class="names"><h3>${esc(it.ar)} ${levelBadge(it)} <span class="en">${enLabel(it)}</span></h3></div>
        ${chips?`<div class="tags">${chips}</div>`:''}
        ${flds}${more}
        <div class="cardacts"><button class="tap" data-id="${it.id}">الشرح كامل ${svg('back','ic flip')}</button>${saveBtn(it)}</div>
      </div>
    </article>`;
  }
  function wireCards(){
    main.querySelectorAll('.marker').forEach(b=>b.onclick=e=>{ e.preventDefault(); openItem(b.dataset.id); });
    main.querySelectorAll('.tap[data-id]').forEach(b=>b.onclick=e=>{ e.preventDefault(); openItem(b.dataset.id, b); });
    main.querySelectorAll('[data-save]').forEach(b=>b.onclick=e=>{ e.preventDefault(); saveToggle(b.dataset.save); });
  }
  let opener = null;
  function openItem(id, from){
    const it = ALL.find(i=>i.id===id); if(!it) return;
    opener = from || null;
    const img = it.img ? `<img src="assets/img/${it.img}.jpg" alt="${esc(it.en)}" decoding="async">` : '';
    const cap = it.img ? `<div class="cap">${it.imgcap?`<span class="imgcap">صورة توضيحية: ${esc(it.imgcap)}</span>`:''}${credit(it.img)}</div>` : '';
    const secList = ALL.filter(x=>x.sec===it.sec);
    const idx = secList.findIndex(x=>x.id===it.id);
    const navRow = secList.length > 1 ? `<div class="mnav"><button class="tap navbtn" type="button" id="mprev"${idx<=0?' disabled':''}>السابق</button><span class="mpos">${toAr(idx+1)} من ${toAr(secList.length)}</span><button class="tap navbtn" type="button" id="mnext"${idx<0||idx>=secList.length-1?' disabled':''}>التالي</button></div>` : '';
    mbody.innerHTML = `${img}${cap}<h3 id="mtitle">${esc(it.ar)} ${levelBadge(it)} <span class="m-en">${enLabel(it)}</span></h3>
      <div class="m-sec">${esc(it.secTitle)}${it.group?' · '+esc(it.group):''}</div>${navRow}
      ${(it.fields||[]).map(f=>`<div class="fld"><dt>${esc(f.label)}</dt><dd>${esc(f.text)}</dd></div>`).join('')}
      <div class="mact">${saveBtn(it)}<button class="tap" id="mshare" type="button">${svg('share')} مشاركة</button><button class="tap" id="mcopy" type="button">نسخ رابط البطاقة</button><button class="tap" id="mtext" type="button">نسخ الشرح كنص</button><button class="tap" id="mprint" type="button">${svg('print')} طباعة البطاقة</button></div>
      ${(function(){ const rel = relatedIds(it, 4); if(!rel.length) return '';
        return `<div class="relwrap"><div class="rellbl">بطاقات ذات صلة</div><div class="relchips">${rel.map(id=>{ const r=BYID[id];
          return `<button class="relchip" type="button" data-rel="${r.id}">${esc(r.ar)} <span class="relen">${esc(r.en)}</span></button>`; }).join('')}</div></div>`; })()}`;
    const msave = mbody.querySelector('[data-save]');
    if(msave) msave.onclick = ()=>saveToggle(msave.dataset.save);
    mbody.querySelectorAll('[data-rel]').forEach(b=>b.onclick = ()=>openItem(b.dataset.rel, opener));
    modal.scrollTop = 0;
    const mt = document.getElementById('mtext');
    if(mt) mt.onclick = async ()=>{
      const lines = [it.ar + ' ' + (it.en.indexOf('(') > -1 ? it.en : '(' + it.en + ')'), it.secTitle + (it.group ? ' · ' + it.group : '')];
      (it.fields||[]).forEach(f=>lines.push(f.label + ': ' + f.text));
      if(it.img && it.imgcap) lines.push('صورة توضيحية: ' + it.imgcap);
      lines.push('المصدر: ' + (location.origin + location.pathname + '#/item/' + it.id));
      const txt = lines.join('\n');
      try { await navigator.clipboard.writeText(txt); mt.textContent = 'تم نسخ الشرح'; }
      catch(e){ mt.textContent = 'تعذّر النسخ'; }
      setTimeout(()=>{ mt.textContent = 'نسخ الشرح كنص'; }, 2400);
    };
    const pr = document.getElementById('mprint');
    if(pr) pr.onclick = ()=>{
      const pc = document.getElementById('printcard');
      if(!pc){ window.print(); return; }
      pc.innerHTML = mbody.innerHTML;
      pc.querySelectorAll('.mact,.mnav,.cap,.relwrap').forEach(n=>n.remove());
      const when = new Date().toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'});
      const foot = document.createElement('div');
      foot.className = 'pfoot';
      foot.textContent = 'المصدر: ' + location.origin + location.pathname + '#/item/' + it.id + ' · طُبعت في ' + when;
      pc.appendChild(foot);
      document.body.classList.add('printing');
      const done = ()=>{ document.body.classList.remove('printing'); window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      window.print();
      setTimeout(done, 8000);
    };
    const sh = document.getElementById('mshare');
    if(sh) sh.onclick = async ()=>{
      const url = location.origin + location.pathname + '#/item/' + it.id;
      const head = it.ar + ' ' + (it.en.indexOf('(') > -1 ? it.en : '(' + it.en + ')');
      const why = (it.fields||[]).filter(f=>f.label==='لماذا يُطلب'||f.label==='ما هو')[0];
      const txt = head + (why ? ' — ' + why.text : '') + '\n' + url;
      if(navigator.share){
        try { await navigator.share({title: it.ar, text: txt, url: url}); sh.textContent = 'تمت المشاركة'; }
        catch(e){ return; }
      } else {
        window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
        sh.textContent = 'فتح واتساب';
      }
      setTimeout(()=>{ sh.innerHTML = svg('share') + ' مشاركة'; }, 2200);
    };
    const cp = document.getElementById('mcopy');
    if(cp) cp.onclick = async ()=>{
      const url = location.origin + location.pathname + '#/item/' + it.id;
      try { await navigator.clipboard.writeText(url); cp.textContent = 'تم نسخ الرابط'; }
      catch(e){ location.hash = '#/item/' + it.id; cp.textContent = 'الرابط في شريط العنوان'; }
      setTimeout(()=>{ cp.textContent = 'نسخ رابط البطاقة'; }, 2400);
    };
    const goCard = d => {
      const n = secList[idx + d];
      if(!n) return;
      openItem(n.id, opener);
      const nb = document.getElementById(d > 0 ? 'mnext' : 'mprev');
      if(nb && !nb.disabled) nb.focus({preventScroll:true});
    };
    const mp = document.getElementById('mprev'), mn = document.getElementById('mnext');
    if(mp) mp.onclick = ()=>goCard(-1);
    if(mn) mn.onclick = ()=>goCard(1);
    if(!modal.open){
      if(typeof modal.showModal==='function') modal.showModal(); else modal.setAttribute('open','');
    }
  }
  document.addEventListener('keydown', e=>{
    if(!modal.open) return;
    const t = e.target, tag = (t && t.tagName) || '';
    if(/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
    if(e.key==='ArrowLeft'){ const b=document.getElementById('mnext'); if(b && !b.disabled){ e.preventDefault(); b.click(); } }
    else if(e.key==='ArrowRight'){ const b=document.getElementById('mprev'); if(b && !b.disabled){ e.preventDefault(); b.click(); } }
  });
  document.getElementById('mclose').onclick=()=>modal.close();
  modal.addEventListener('click', e=>{ if(e.target===modal) modal.close(); });
  modal.addEventListener('close', ()=>{
    if(opener && document.body.contains(opener)) opener.focus({preventScroll:true});
    opener = null;
    if(location.hash.indexOf('#/item/')===0){
      const cur = ALL.find(i=>'#/item/'+i.id===location.hash);
      location.hash = '#/' + (cur ? cur.sec : 'tests');
    }
  });

  // ---------- home ----------
  const FEATURES = [
    ['scope','بنك التحاليل','كل التحاليل من الأبسط للأصعب: العينة، الأنبوب، الجهاز، وقت النتيجة، والقيم الطبيعية.','#/tests'],
    ['study','مراجعة سريعة','بطاقة واحدة في المرة بترتيب عشوائي: صورة أو اسم إنجليزي، ثم اقلب البطاقة لتتأكد من الاسم والشرح.','#/review'],
    ['cells','رسابة البول والبراز','خلايا وأسطوانات وبلورات وطفيليات بصور مرجعية موثقة المصدر.','#/sediment'],
    ['labs','المعامل المصرية والأجهزة','التحاليل التي تُجرى في المختبر ومكة والرعاية الصحية وقناة السويس، والأجهزة التي تعمل عليها.','#/labs'],
    ['compare','قارن صورة عينة','ارفع صورة من الميكروسكوب لعرض أقرب الصور المرجعية إليها بالمقاس نفسه.','#/compare'],
    ['book','مصادر علمية','كل صورة بمصدرها وترخيصها، وكل معلومة معمل مربوطة بمصدرها.','#/sources']
  ];
  function homeView(){
    const tests = DATA.tests.items;
    const withImg = ALL.filter(i=>i.img).length;
    main.innerHTML = `<section class="hero">
      <div class="herotext">
        <h1>بنك <span class="gold">تحاليل</span></h1>
        <p>دليلك الشامل في عالم التحاليل الطبية. من أبسط تحليل إلى أصعبها: العينة، الأنبوب، الجهاز، وقت النتيجة، والقيم الطبيعية، مع معامل مصر وأجهزتها.</p>
        <form class="herosearch" id="hform">
          <input id="hq" type="search" placeholder="ابحث عن أي تحليل أو عينة أو جهاز…" autocomplete="off" aria-label="بحث">
          <button type="submit">ابحث</button>
        </form>
        <div class="herobtns">
          <a class="btn gold" href="#/tests">${svg('scope')} ابدأ من التحاليل</a>
          <a class="btn ghost" href="#/compare">${svg('compare')} قارن صورة عينة</a>
          <a class="btn" href="#/review">${svg('study')} مراجعة سريعة</a>
        </div>
      </div>
      <div class="heroimgwrap"><img class="heroimg" src="assets/hero.jpg" alt="معمل تحاليل" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='assets/img/sm_phleb.jpg'}else{this.closest('.hero').classList.add('noimg');this.closest('.heroimgwrap').remove()}"></div>
    </section>
    <div class="cards feats">${FEATURES.map(([ic,t,d,href])=>
      `<a class="seccard${ic==='compare'?' tool':''}" href="${href}"><span class="ico">${svg(ic)}</span><strong>${esc(t)}</strong><span>${esc(d)}</span></a>`).join('')}</div>
    <h2 class="mini">أقسام الموقع</h2>
    <div class="cards">${SECTIONS.map(s=>{
      const n=(DATA[s.id]?.items||[]).length;
      return `<a class="seccard" href="#/${s.id}"><span class="ico">${secIcon(s)}</span><strong>${esc(s.title)}</strong><span>${esc(s.intro)}</span><span class="count">${n} عنصر</span></a>`;
    }).join('')}</div>`;
    const f = document.getElementById('hform');
    if(f) f.onsubmit = e=>{ e.preventDefault(); const v=document.getElementById('hq').value.trim(); if(v) location.hash='#/search/'+encodeURIComponent(v); };
  }

  function sectionsView(){
    main.innerHTML = `<div class="sechead"><h2>${svg('scope')} أقسام الموقع</h2><p>كل قسم يجمع نوعًا واحدًا من المحتوى، والأرقام تتحدث مع كل إضافة.</p></div>
      <div class="cards">${SECTIONS.map(s=>{
        const n=(DATA[s.id]?.items||[]).length;
        return `<a class="seccard" href="#/${s.id}"><span class="ico">${secIcon(s)}</span><strong>${esc(s.title)}</strong><span>${esc(s.intro)}</span><span class="count">${n} عنصر</span></a>`;
      }).join('')}</div>`;
  }

  function servicesView(){
    const cards = [
      ['scope','بنك التحاليل','تصفح التحاليل حسب القسم أو المستوى، من الأساسي للمتقدم، مع العينة والأنبوب والجهاز والقيم الطبيعية.','#/tests'],
      ['study','وضع المراجعة','بطاقة واحدة في المرة بترتيب عشوائي، بصورها وشرحها: اقرأ السؤال، ثم اقلب البطاقة لتتأكد.','#/review'],
      ['compare','أداة مقارنة الصور','ارفع صورة عينة من الميكروسكوب لعرضها بجوار أقرب الصور المرجعية بتكبير وتحريك وقائمة علامات. وهي أداة مساعدة وليست تشخيصًا.','#/compare'],
      ['labs','مرجع المعامل المصرية','معامل المختبر، ومعامل مكة، والهيئة العامة للرعاية الصحية، ومستشفيات قناة السويس، والأجهزة الشائعة في مصر.','#/labs'],
      ['drop','فحص البول والبراز','الفحص الكيميائي للبول، والرسابة تحت المجهر، وطفيليات البراز، بصور مرجعية وشرح مبسط.','#/sediment'],
      ['clock','ما قبل التحليل','الصيام والتوقيت والنقل ورفض العينات: المرحلة التي تحدد صحة النتيجة قبل أي جهاز.','#/pre'],
      ['book','المصادر والتراخيص','كل صورة بمصدرها وترخيصها، وكل معلومة معمل مربوطة بتغطيتها الصحفية أو صفحتها الرسمية.','#/sources']
    ];
    main.innerHTML = `<div class="sechead"><h2>${svg('labs')} الخدمات</h2><p>كل ما يقدمه الموقع في مكان واحد.</p></div>
      <div class="cards">${cards.map(([ic,t,d,h])=>`<a class="seccard" href="${h}"><span class="ico">${svg(ic)}</span><strong>${esc(t)}</strong><span>${esc(d)}</span></a>`).join('')}</div>`;
  }

  function aboutView(){
    main.innerHTML = `<div class="sechead"><h2>${svg('book')} عن الموقع</h2><p>بنك تحاليل — دليلك الشامل في عالم التحاليل الطبية.</p></div>
      <div class="aboutbox">
        <p><b>بنك تحاليل</b> مرجع عربي مكتوب لطلبة تكنولوجيا المختبرات الطبية والفنيين الجدد: كل تحليل وعنصر في المعمل، بصورته واسمه العلمي بالإنجليزي، وشرح بالعربي المبسّط: ما هو، ولماذا يُطلب، وماذا يعني ظهوره.</p>
        <p>التحاليل مرتبة <b>من الأبسط للأصعب</b>: مستوى أساسي يُجرى في أي معمل، ومتوسط في معمل متخصص، ومتقدم في مركز أو مستشفى كبير. ولكل تحليل العينة والأنبوب وطريقة السحب والجهاز ووقت النتيجة والقيم الطبيعية الإرشادية.</p>
        <p>ويضم مرجعًا للمعامل المصرية التي تعمل فعليًا في مصر (معامل المختبر، معامل مكة، الهيئة العامة للرعاية الصحية، مستشفيات قناة السويس) والأجهزة التي يراها الفني على أرض المعمل.</p>
        <p><b>الصور:</b> كل صورة من ويكيميديا كومنز بترخيص مفتوح، ومصدرها ومؤلفها وترخيصها مذكورين تحتها وفي صفحة <a href="#/sources">المصادر</a>. الصور أعيد تحجيمها فقط، ولم تُعدل محتوياتها.</p>
        <p><b>القيم الطبيعية:</b> الأرقام المكتوبة إرشادية للبالغين، وتختلف من معمل لمعمل حسب الجهاز والطريقة. المرجع النهائي هو المدى المطبوع في تقرير المعمل نفسه.</p>
        <p><b>أداة المقارنة:</b> أداة بصرية للمساعدة في المراجعة، وليست تشخيصًا آليًا. صورة واحدة لا تكفي لتحديد ما في العينة، والقرار للفني أو الطبيب.</p>
        <p><b>وضع المراجعة:</b> بطاقة واحدة في المرة: صورة أو اسم إنجليزي، ثم اقلب البطاقة لتتأكد من الاسم العربي والشرح. تختار القسم والمستوى، والترتيب عشوائي، والتنقل بالسحب أو بالكيبورد.</p>
        <p><b>البطاقات المحفوظة:</b> علامة النجمة على أي بطاقة تحفظها على جهازك لتراجعها لاحقًا في صفحة <a href="#/saved">المحفوظة</a>، وتراجعها وحدها في وضع المراجعة، دون حساب إضافي ودون إرسالها إلى السيرفر.</p>
        <div class="tagline2">معًا نحو مستقبل أفضل في مجال المختبرات الطبية</div>
      </div>`;
  }

  function privacyView(){
    main.innerHTML = `<div class="sechead"><h2>${svg('book')} سياسة الخصوصية</h2><p>آخر تحديث: ٢٧ ديسمبر ٢٠٢٦ — مكتوبة بالعربية لتُقرأ بسهولة.</p></div>
      <div class="aboutbox">
        <p><b>الحساب مطلوب لاستخدام الموقع:</b> كل التحاليل والصور وأداة المقارنة تحتاج تسجيل الدخول، ما عدا صفحة سياسة الخصوصية هذه. التسجيل مجاني، والبيانات المطلوبة محدودة كما هو موضح أدناه.</p>
        <p><b>البيانات التي نجمعها ولماذا:</b></p>
        <ul class="plist">
          <li><b>البريد الإلكتروني:</b> لتسجيل الدخول واستعادة الحساب عند نسيان كلمة السر.</li>
          <li><b>كلمة السر:</b> تُخزَّن مشفّرة عند مزوّد المصادقة، ولا يراها أحد ولا نستطيع قراءتها.</li>
          <li><b>السن:</b> للتأكد من بلوغ السن الأدنى (١٦ سنة) فقط.</li>
          <li><b>الوظيفة:</b> لتصنيف نوع المستخدم (طالب، موظف، باحث…) وتخصيص المحتوى في تحديثات قادمة.</li>
          <li><b>المجال والكلية والجامعة:</b> تُطلب من الطلاب فقط، لربط المحتوى بدراستك في تحديثات قادمة.</li>
        </ul>
        <p><b>ما لا نجمعه إطلاقًا:</b> لا رقم قومي، ولا عنوان، ولا رقم هاتف، ولا صورة شخصية، ولا بيانات موقع جغرافي، ولا سجل تصفّح.</p>
        <p><b>لماذا نجمعها:</b> لتشغيل الحساب والموقع فقط. لا نبيع بياناتك، ولا نشاركها مع أي طرف ثالث لأغراض تسويقية، ولا نعرض إعلانات ولا نستخدم أدوات تتبّع.</p>
        <p><b>أين تُخزَّن:</b> على خدمة Supabase (قاعدة بيانات ومصادقة) في مركز بيانات بالاتحاد الأوروبي (فرانكفورت). جلسة الدخول تُحفظ في متصفحك أنت (localStorage) وليست ملف تتبّع، وتنتهي عند تسجيل الخروج.</p>
        <p><b>البطاقات المحفوظة للمراجعة:</b> قائمة البطاقات التي تحفظها بعلامة النجمة تُخزَّن في متصفحك أنت وحده (localStorage)، ولا تُرسل إلى السيرفر ولا تُربط بحسابك. حذف بيانات الموقع من المتصفح يمحوها.</p>
        <p><b>حذف الحساب والبيانات:</b> أرسل بريدًا من نفس بريد الحساب إلى <a href="mailto:adhamsophy612@gmail.com">adhamsophy612@gmail.com</a> واكتب «حذف الحساب». نحذف الحساب وكل صف مرتبط به في قاعدة البيانات خلال ٧ أيام، ويصلك تأكيد بالحذف. ويمكنك حذف حسابك في أي وقت وبدون إبداء سبب.</p>
        <p><b>السن الأدنى:</b> ١٦ سنة. الموقع مرجع دراسي لطلبة وفنيي المختبرات، والحساب غير مخصص لمن هم أصغر من ذلك.</p>
        <p><b>تغييرات على السياسة:</b> أي تعديل يُنشر في هذه الصفحة مع تاريخ التحديث أعلاه.</p>
        <div class="tagline2">معًا نحو مستقبل أفضل في مجال المختبرات الطبية</div>
      </div>`;
  }

  // ---------- section ----------
  function sectionView(id, group, level){
    const s = SECMAP[id]; const d = DATA[id];
    if(!s||!d){ location.hash='#/home'; return; }
    const groups = d.groups||[];
    let items = group ? d.items.filter(i=>i.group===group) : d.items.slice();
    if(level) items = items.filter(i=>i.level===level);
    const gsel = groups.length>1 ? `<div class="fselwrap"><label class="lbl2" for="gsel">الصنف:</label><select id="gsel" class="rvsecsel">` +
      `<option value=""${!group?' selected':''}>الكل</option>` +
      groups.map(g=>`<option value="${esc(g)}"${group===g?' selected':''}>${esc(g)}</option>`).join('') + `</select></div>` : '';
    const chips = groups.length>1 ? gsel + `<div class="chips gchips"><button class="chip${!group?' on':''}" data-g="">الكل</button>` +
      groups.map(g=>`<button class="chip${group===g?' on':''}" data-g="${esc(g)}">${esc(g)}</button>`).join('') + '</div>' : '';
    const lvlBar = id==='tests' ? `<div class="chips lvlbar">
        <span class="lbl2">المستوى:</span>
        <button class="chip${!level?' on':''}" data-l="">كل المستويات</button>
        ${[1,2,3].map(l=>`<button class="chip l${l}${level===l?' on':''}" data-l="${l}">${LEVELS[l]}</button>`).join('')}
        <span class="lvlhint">التحاليل مرتبة من الأبسط للأصعب</span></div>` : '';
    const gridHTML = items.length
      ? `<div class="grid">${items.map(cardHTML).join('')}</div>`
      : `<p class="empty big">لا يوجد عنصر في هذا القسم بهذه التركيبة. <button class="chip" id="resetf" type="button">إظهار كل عناصر القسم</button></p>`;
    main.innerHTML = `<div class="sechead"><h2>${secIcon(s)} ${esc(s.title)}</h2><p>${esc(s.intro)}</p>
      <div class="seccount">${items.length} عنصر</div>
      <a class="rvcta" href="#/review/${esc(id)}">${svg('study')} راجع هذا القسم كبطاقات</a>
      <a class="rvcta" href="#/saved" data-savecount${SAVED.size?'':' hidden'}>${svg('star')} المحفوظة${SAVED.size?' ('+SAVED.size+')':''}</a>
      <button class="rvcta printbtn" id="printsec" type="button">${svg('print')} طباعة القسم</button>
      <button class="rvcta" id="sharesec" type="button">${svg('share')} مشاركة القسم</button></div>
      ${chips}${lvlBar}${gridHTML}`;
    const rf = main.querySelector('#resetf');
    if(rf) rf.onclick = ()=> sectionView(id, null, null);
    const ps = main.querySelector('#printsec');
    if(ps) ps.onclick = ()=> window.print();
    const ss = main.querySelector('#sharesec');
    if(ss) ss.onclick = async ()=>{
      const url = location.origin + location.pathname + '#/' + id;
      const txt = s.title + ' — بنك تحاليل';
      if(navigator.share){
        try { await navigator.share({title: s.title, text: txt, url}); ss.innerHTML = svg('share') + ' تمت المشاركة'; }
        catch(e){ return; }
      } else {
        try { await navigator.clipboard.writeText(url); ss.innerHTML = svg('share') + ' تم نسخ رابط القسم'; }
        catch(e){ location.hash = '#/' + id; ss.innerHTML = svg('share') + ' الرابط في شريط العنوان'; }
      }
      setTimeout(()=>{ ss.innerHTML = svg('share') + ' مشاركة القسم'; }, 2400);
    };
    main.querySelectorAll('.chip[data-g]').forEach(c=>c.onclick=()=>{ sectionView(id, c.dataset.g||null, level); window.scrollTo({top:0,behavior:'smooth'}); });
    const gs = main.querySelector('#gsel');
    if(gs) gs.onchange = ()=>{ sectionView(id, gs.value||null, level); window.scrollTo({top:0,behavior:'smooth'}); };
    main.querySelectorAll('.chip[data-l]').forEach(c=>c.onclick=()=>{ sectionView(id, group, c.dataset.l?+c.dataset.l:null); window.scrollTo({top:0,behavior:'smooth'}); });
    wireCards();
  }

  // ---------- search ----------
  const q = document.getElementById('q'), res = document.getElementById('results');
  function hitsFor(term){
    const toks = norm(term).split(' ').filter(Boolean);
    if(!toks.length) return [];
    return ALL.filter(it => toks.every(t => it.hay.includes(t)));
  }
  function snippet(it, term){
    const toks = norm(term).split(' ').filter(Boolean);
    const f = (it.fields||[]).find(x=>{ const n=norm(x.text); return toks.every(t=>n.includes(t)); });
    if(f) return `<b>${esc(f.label)}:</b> ${esc(f.text.slice(0,110))}${f.text.length>110?'…':''}`;
    return `<b>${esc(it.secTitle)}</b>${it.group?' · '+esc(it.group):''}`;
  }
  let selIdx = -1;
  function selButtons(){ return [...res.querySelectorAll('button[data-sec]')]; }
  function paintSel(){
    selButtons().forEach((b,i)=>{
      const on = i===selIdx;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const cur = selButtons()[selIdx];
    if(cur && cur.id) q.setAttribute('aria-activedescendant', cur.id);
    else q.removeAttribute('aria-activedescendant');
  }
  const srlive = document.getElementById('srlive');
  function announce(n){
    if(!srlive) return;
    srlive.textContent = n === 0 ? 'لا نتائج' : (n === 1 ? 'نتيجة واحدة' : 'عدد النتائج: ' + toAr(n));
  }
  function setExpanded(on){ q.setAttribute('aria-expanded', on ? 'true' : 'false'); if(!on) q.removeAttribute('aria-activedescendant'); }
  function closeResults(){ res.hidden=true; res.innerHTML=''; selIdx=-1; setExpanded(false); }
  q.addEventListener('input', ()=>{
    const v = q.value.trim();
    if(!v){ closeResults(); return; }
    const hits = hitsFor(v);
    selIdx = -1;
    res.hidden = false;
    setExpanded(true);
    announce(hits.length);
    res.innerHTML = hits.length ? hits.slice(0,14).map((it,i)=>
      `<button role="option" id="resopt${i}" aria-selected="false" data-sec="${it.sec}" data-id="${it.id}"><span class="r-ar">${esc(it.ar)} <span class="r-en">(${esc(it.en)})</span></span><span class="r-meta">${snippet(it,v)}</span></button>`).join('') +
      (hits.length>14?`<button class="more" data-all="1">اعرض كل النتائج (${hits.length})</button>`:'')
      : `<div class="empty">لا توجد نتيجة لـ«${esc(v)}». جرّب كلمة أخرى مثل «هيالينية» أو «Urine» أو «CBC».</div>`;
    res.querySelectorAll('button[data-sec]').forEach(b=>b.onclick=()=>{
      const id = b.dataset.id; closeResults(); q.value='';
      location.hash = '#/item/' + id;
    });
    const more = res.querySelector('button[data-all]');
    if(more) more.onclick=()=>{ closeResults(); const t=q.value; q.value=''; location.hash='#/search/'+encodeURIComponent(t); };
  });
  q.addEventListener('keydown', e=>{
    const list = selButtons();
    if(e.key==='ArrowDown' && list.length){
      e.preventDefault(); selIdx = (selIdx+1) % list.length; paintSel(); list[selIdx].scrollIntoView({block:'nearest'});
      return;
    }
    if(e.key==='ArrowUp' && list.length){
      e.preventDefault(); selIdx = selIdx<=0 ? list.length-1 : selIdx-1; paintSel(); list[selIdx].scrollIntoView({block:'nearest'});
      return;
    }
    if(e.key==='Escape'){ closeResults(); return; }
    if(e.key==='Enter'){
      if(!res.hidden && selIdx>-1 && list[selIdx]){
        e.preventDefault(); const id=list[selIdx].dataset.id; closeResults(); q.value=''; location.hash='#/item/'+id; return;
      }
      const t=q.value.trim(); if(t){ closeResults(); q.value=''; location.hash='#/search/'+encodeURIComponent(t); }
    }
  });
  document.addEventListener('click', e=>{ if(!e.target.closest('.searchwrap')) res.hidden=true; });
  document.addEventListener('keydown', e=>{
    if(e.key!=='/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target, tag = (t && t.tagName) || '';
    if(/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (t && t.isContentEditable)) return;
    e.preventDefault(); q.focus(); if(q.select) q.select();
  });

  const VOCAB = (function(){
    const set=new Set();
    ALL.forEach(it=>{ (it.hay||'').split(/\s+/).forEach(w=>{
      if(w.length>=3 && w.length<=20){ set.add(w); if(w.startsWith('ال') && w.length>4) set.add(w.slice(2)); }
    }); });
    return [...set].slice(0, 40000);
  })();
  function lev(a,b){
    if(Math.abs(a.length-b.length)>2) return 9;
    const m=a.length,n=b.length, dp=Array.from({length:m+1},(_,i)=>[i]);
    for(let j=1;j<=n;j++) dp[0][j]=j;
    for(let i=1;i<=m;i++) for(let j=1;j<=n;j++)
      dp[i][j]=Math.min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    return dp[m][n];
  }
  function suggest(term){
    const t=norm(term); if(t.length<3) return null;
    let best=null,bd=3;
    for(const w of VOCAB){ if(Math.abs(w.length-t.length)>2) continue; const d=lev(t,w); if(d<bd){ bd=d; best=w; } }
    if(!best) return null;
    return {word: best};
  }
  const SEARCH_PAGE = 30;
  function searchView(term, sec){
    const all = hitsFor(term);
    const counts = {};
    all.forEach(h=>{ counts[h.sec] = (counts[h.sec]||0) + 1; });
    const hits = sec ? all.filter(h=>h.sec===sec) : all;
    const chips = all.length ? `<div class="chips sechips">
        <span class="lbl2">القسم:</span>
        <button class="chip${!sec?' on':''}" data-f="" type="button">كل الأقسام (${all.length})</button>
        ${Object.keys(counts).map(id=>`<button class="chip${sec===id?' on':''}" data-f="${esc(id)}" type="button">${esc((SECMAP[id]&&SECMAP[id].title)||id)} (${counts[id]})</button>`).join('')}
      </div>` : '';
    const shown = hits.slice(0, SEARCH_PAGE);
    main.innerHTML = `<div class="sechead"><h2>${svg('search')} نتائج البحث</h2>
      <p>كلمة البحث: <b>${esc(term)}</b> — ${all.length} نتيجة في كل الأقسام.${sec?`<br><span class="split">تعرض الآن قسم «${esc((SECMAP[sec]&&SECMAP[sec].title)||sec)}» وحده: ${hits.length} نتيجة.</span>`:''}</p></div>
      ${chips}
      ${hits.length?`<div class="grid">${shown.map(cardHTML).join('')}</div>`+
        (hits.length>shown.length?`<div class="morewrap"><button class="btn" id="morehits" type="button">اعرض الباقي (${hits.length-shown.length})</button></div>`:'')
        :
        (function(){ const sg=suggest(term);
          return `<p class="empty big">لا توجد نتائج لكلمة «${esc(term)}»${sec?' في هذا القسم':''}. جرّب كلمة أقصر أو بالإنجليزية.` +
            (sg?`<br><a href="#/search/${encodeURIComponent(sg.word)}">هل تقصد «${esc(sg.word)}»؟</a>`:'') + '</p>'; })()}`;
    main.querySelectorAll('.chip[data-f]').forEach(c=>c.onclick=()=>{
      searchView(term, c.dataset.f || null);
      window.scrollTo({top:0,behavior:'smooth'});
    });
    const more = main.querySelector('#morehits');
    if(more) more.onclick=()=>{
      const grid = main.querySelector('.grid');
      hits.slice(SEARCH_PAGE).forEach(it=>{ grid.insertAdjacentHTML('beforeend', cardHTML(it)); });
      wireCards(); more.remove();
    };
    wireCards();
  }

  // ---------- compare tool ----------
  const REF_SECS = ['sediment','stool','urine'];
  const MICRO_TESTS = ['x-gram','x-afb','x-koh','x-film','x-retic','m-malaria','m-culture-as','m-fungal',
                       'm-afbculture','x-throatculture','x-stoolculture','x-urineculture','x-ana','x-bloodculture'];
  const REFS = ALL.filter(it => it.img && (REF_SECS.includes(it.sec) || MICRO_TESTS.includes(it.id)));
  const CHECKLIST = [
    ['خلايا (Cells)','خلايا حمراء (RBC)','خلايا صديدية (WBC)','خلايا طلائية حرشفية (Squamous epithelial cells)','خلايا طلائية انتقالية (Transitional cells)','خلايا كلوية نبيبية (Renal tubular cells)'],
    ['أسطوانات (Casts)','أسطوانة هيالينية (Hyaline cast)','أسطوانة حبيبية (Granular cast)','أسطوانة دموية (RBC cast)','أسطوانة صديدية (WBC cast)','أسطوانة شمعية (Waxy cast)'],
    ['بلورات (Crystals)','أوكسالات كالسيوم (Calcium oxalate)','يوريك أسيد (Uric acid)','فوسفات ثلاثية (Triple phosphate)','سيستين (Cystine)','كوليسترول (Cholesterol)'],
    ['كائنات (Organisms)','بكتيريا (Bacteria)','خمائر (Yeast)','طفيليات أو بيض (Parasites or ova)','شعيرات فطرية (Fungal hyphae)'],
    ['عناصر أخرى (Other)','أملاح غير متبلورة (Amorphous salts)','مخاط (Mucus)','قطرات دهن (Fat globules)','أجسام غريبة أو أتربة (Foreign bodies or dirt)']
  ];
  let cState = { userSrc:null, refId:null, linked:true, uz:1, ux:0, uy:0, rz:1, rx:0, ry:0, ranked:null };

  function compareView(){
    main.innerHTML = `<div class="sechead"><h2>${svg('compare')} قارن صورة عينة</h2>
      <p>ارفع صورة العينة تحت الميكروسكوب، وقارنها بالصور المرجعية بالمقاس نفسه: تكبير وتحريك وتبديل، وقائمة علامات تراها بعينك.</p></div>
      <div class="warn"><span class="wic">${svg('warn')}</span><span class="wtxt"><b>أداة مقارنة بصرية، وليست تشخيصًا.</b> صورة واحدة لا تكفي لتحديد ما في العينة، والترتيب بالتشابه البصري اقتراح وليس نتيجة. القرار النهائي للفني أو الطبيب، ومعايرة الميكروسكوب والتكبير والتلوين تغيّر الشكل.</span></div>
      <div class="cmp">
        <div class="pane">
          <div class="panehead"><b>صورتك</b><span class="hint">تبقى على جهازك — ولا تُرفع إلى أي سيرفر</span></div>
          <div class="drop" id="drop">
            <input type="file" id="file" accept="image/*" capture="environment" hidden>
            <div class="dropmsg" id="dropmsg">${svg('zoom')}<b>اختر صورة أو صوِّر العينة</b><span>JPG أو PNG — ومن الهاتف يمكنك التصوير مباشرة</span></div>
          </div>
          <div class="stage" id="ustage" hidden><img id="uimg" alt="صورتك"></div>
          <div class="zoombar" id="uzoom" hidden>
            <button data-z="out" aria-label="تصغير">−</button><button data-z="in" aria-label="تكبير">+</button>
            <button data-z="reset">إعادة الضبط</button>
            <label class="lnk"><input type="checkbox" id="linkzoom" checked> ربط التكبير بالصورة المرجعية</label>
            <button data-z="clear" class="danger">شيل الصورة</button>
          </div>
        </div>
        <div class="pane">
          <div class="panehead"><b>الصورة المرجعية</b><span class="hint" id="refname">اختر من القائمة بالأسفل</span></div>
          <div class="stage" id="rstage"><div class="stageempty">اختار صورة مرجعية</div><img id="rimg" alt="صورة مرجعية" hidden></div>
          <div class="zoombar" id="rzoom">
            <button data-z="out" aria-label="تصغير">−</button><button data-z="in" aria-label="تكبير">+</button>
            <button data-z="reset">إعادة الضبط</button>
            <span class="hint" id="refcredit"></span>
          </div>
        </div>
      </div>
      <div class="cmprow">
        <button class="btn primary" id="rankbtn">${svg('search')} رتّب المرجعية بالأقرب لصورتي</button>
        <span class="hint" id="rankmsg">مقارنة بالألوان والنسيج داخل المتصفح — دون أي خدمة خارجية</span>
      </div>
      <div class="ranklist" id="ranklist"></div>
      <h3 class="mini">الصور المرجعية</h3>
      <div class="refchips" id="refchips"></div>
      <div class="refgal" id="refgal"></div>
      <h3 class="mini">قائمة العلامات التي تراها بعينك</h3>
      <div class="checklist" id="checklist"></div>
      <div class="notes"><label for="cnotes">ملاحظاتك (التكبير، التلوين، عدد الخلايا في المجال…)</label>
        <textarea id="cnotes" rows="3" placeholder="مثال: ٤٠×، صبغة…، رأيت ٣ أسطوانات هيالينية وخلايا صديدية كثيرة"></textarea>
        <div class="notesbtns"><button class="btn" id="copybtn">انسخ الملاحظات</button><button class="btn" id="clearbtn">امسح الكل</button></div>
      </div>`;
    buildRefGallery('sediment');
    wireCompare();
  }

  function refChip(filter){
    const chips = [['all','كل الصور المرجعية']].concat(
      SECTIONS.filter(s=>REF_SECS.includes(s.id)).map(s=>[s.id, s.title])).concat([['micro','صبغات ومسحات']]);
    document.getElementById('refchips').innerHTML = chips.map(([id,t])=>
      `<button class="chip${(filter||'all')===id?' on':''}" data-f="${id}">${esc(t)}</button>`).join('');
    document.querySelectorAll('#refchips .chip').forEach(c=>c.onclick=()=>buildRefGallery(c.dataset.f));
  }
  function buildRefGallery(filter){
    const list = !filter || filter==='all' ? REFS
      : filter==='micro' ? REFS.filter(r=>MICRO_TESTS.includes(r.id))
      : REFS.filter(r=>r.sec===filter);
    const gal = document.getElementById('refgal');
    if(!gal) return;
    gal.innerHTML = list.map(r=>`<button class="refthumb" data-id="${r.id}" title="${esc(r.ar)}">
        <img src="assets/img/${r.img}.jpg" alt="${esc(r.en)}" loading="lazy">
        <span>${esc(r.ar)}</span></button>`).join('');
    gal.querySelectorAll('.refthumb').forEach(b=>b.onclick=()=>pickRef(b.dataset.id));
    refChip(filter);
  }
  function pickRef(id){
    const it = ALL.find(i=>i.id===id); if(!it||!it.img) return;
    cState.refId = id; cState.rz=1; cState.rx=0; cState.ry=0;
    const img = document.getElementById('rimg');
    img.src = 'assets/img/'+it.img+'.jpg'; img.hidden=false;
    const se = document.querySelector('#rstage .stageempty'); if(se) se.remove();
    document.getElementById('refname').textContent = it.ar+' ('+it.en+')';
    document.getElementById('refcredit').innerHTML = credit(it.img);
    applyT('r');
    document.querySelectorAll('.refthumb').forEach(b=>b.classList.toggle('on', b.dataset.id===id));
  }
  function applyT(which){
    if(which==='u'||which==='both'){
      const el=document.getElementById('uimg');
      if(el) el.style.transform = `translate(${cState.ux}px,${cState.uy}px) scale(${cState.uz})`;
    }
    if(which==='r'||which==='both'){
      const el=document.getElementById('rimg');
      if(el) el.style.transform = `translate(${cState.rx}px,${cState.ry}px) scale(${cState.rz})`;
    }
  }
  function zoom(which, factor){
    const k = which==='u'?'uz':'rz';
    const nz = Math.min(8, Math.max(0.5, cState[k]*factor));
    cState[k]=nz;
    if(which==='u' && cState.linked){ cState.rz=nz; applyT('both'); } else applyT(which);
  }
  function wireCompare(){
    const file = document.getElementById('file'), drop = document.getElementById('drop');
    drop.onclick = ()=>file.click();
    drop.ondragover = e=>{ e.preventDefault(); drop.classList.add('over'); };
    drop.ondragleave = ()=>drop.classList.remove('over');
    drop.ondrop = e=>{ e.preventDefault(); drop.classList.remove('over'); if(e.dataTransfer.files[0]) loadUser(e.dataTransfer.files[0]); };
    file.onchange = ()=>{ if(file.files[0]) loadUser(file.files[0]); };
    function loadUser(f){
      if(!/^image\//.test(f.type)){
        const m=document.getElementById('dropmsg');
        if(m) m.innerHTML = '<b>هذا الملف ليس صورة</b><span>اختر صورة JPG أو PNG أو صوِّر العينة بالهاتف.</span>';
        return;
      }
      const url = URL.createObjectURL(f);
      const img = document.getElementById('uimg');
      img.onload = ()=>{
        document.getElementById('drop').hidden = true;
        document.getElementById('ustage').hidden = false;
        document.getElementById('uzoom').hidden = false;
        cState.userSrc = url; cState.uz=1; cState.ux=0; cState.uy=0; applyT('u');
      };
      img.src = url;
    }
    document.querySelectorAll('#uzoom button[data-z]').forEach(b=>b.onclick=()=>{
      const z=b.dataset.z;
      if(z==='clear'){
        const im=document.getElementById('uimg'); im.removeAttribute('src');
        document.getElementById('ustage').hidden=true; document.getElementById('uzoom').hidden=true;
        document.getElementById('drop').hidden=false;
        document.getElementById('dropmsg').innerHTML='<b>اختر صورة أو صوِّر العينة</b><span>JPG أو PNG — ومن الهاتف يمكنك التصوير مباشرة</span>';
        document.getElementById('ranklist').innerHTML=''; document.getElementById('rankmsg').textContent='مقارنة بالألوان والنسيج داخل المتصفح — دون أي خدمة خارجية';
        cState.userSrc=null; cState.uz=1; cState.ux=0; cState.uy=0; applyT('u');
        document.getElementById('file').value='';
        return;
      }
      if(z==='in') zoom('u',1.25); else if(z==='out') zoom('u',0.8);
      else { cState.uz=1;cState.ux=0;cState.uy=0; if(cState.linked){cState.rz=1;cState.rx=0;cState.ry=0;} applyT('both'); }
    });
    document.querySelectorAll('#rzoom button[data-z]').forEach(b=>b.onclick=()=>{
      const z=b.dataset.z;
      if(z==='in') zoom('r',1.25); else if(z==='out') zoom('r',0.8);
      else { cState.rz=1;cState.rx=0;cState.ry=0; applyT('r'); }
    });
    document.getElementById('linkzoom').onchange = e=>{ cState.linked = e.target.checked; };
    // drag to pan + wheel zoom
    [['ustage','u'],['rstage','r']].forEach(([id,w])=>{
      const st = document.getElementById(id);
      let drag=null;
      st.addEventListener('pointerdown', e=>{ if(e.target.tagName!=='IMG') return; drag={x:e.clientX,y:e.clientY, ox:w==='u'?cState.ux:cState.rx, oy:w==='u'?cState.uy:cState.ry}; st.setPointerCapture(e.pointerId); });
      st.addEventListener('pointermove', e=>{
        if(!drag) return;
        const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
        if(w==='u'){ cState.ux=drag.ox+dx; cState.uy=drag.oy+dy; } else { cState.rx=drag.ox+dx; cState.ry=drag.oy+dy; }
        applyT(w);
      });
      st.addEventListener('pointerup', ()=>drag=null);
      st.addEventListener('pointercancel', ()=>drag=null);
      st.addEventListener('wheel', e=>{ e.preventDefault(); zoom(w, e.deltaY<0?1.12:0.89); }, {passive:false});
    });
    // checklist
    document.getElementById('checklist').innerHTML = CHECKLIST.map(([g,...items])=>
      `<div class="ckgroup"><b>${esc(g)}</b>${items.map(x=>
        `<label class="ck"><input type="checkbox" value="${esc(x)}"><span>${esc(x)}</span></label>`).join('')}</div>`).join('');
    document.getElementById('copybtn').onclick = ()=>{
      const on=[...document.querySelectorAll('#checklist input:checked')].map(i=>i.value);
      const notes=document.getElementById('cnotes').value.trim();
      const ref = cState.refId?ALL.find(i=>i.id===cState.refId):null;
      const txt = `بنك تحاليل — ملاحظات مقارنة صورة\nالعلامات: ${on.length?on.join('، '):'لا شيء محدد'}\nملاحظات: ${notes||'—'}\nالصورة المرجعية الأقرب: ${ref?ref.ar:'لم تُحدد'}\n(أداة مقارنة بصرية — ليست تشخيصًا)`;
      navigator.clipboard?.writeText(txt).then(()=>{
        const b=document.getElementById('copybtn'); b.textContent='تم النسخ ✓'; setTimeout(()=>b.textContent='انسخ الملاحظات',1600);
      });
    };
    document.getElementById('clearbtn').onclick = ()=>{
      document.querySelectorAll('#checklist input').forEach(i=>i.checked=false);
      document.getElementById('cnotes').value='';
      document.getElementById('ranklist').innerHTML='';
    };
    document.getElementById('rankbtn').onclick = rank;
  }

  // --- local similarity: coarse color histogram + edge density ---
  const sigCache = new Map();
  function signature(src){
    if(sigCache.has(src)) return sigCache.get(src);
    const p = new Promise(resolve=>{
      const im = new Image();
      im.onload = ()=>{
        const N=48, c=document.createElement('canvas'); c.width=N; c.height=N;
        const x=c.getContext('2d', {willReadFrequently:true});
        x.drawImage(im,0,0,N,N);
        let d;
        try { d = x.getImageData(0,0,N,N).data; } catch(e){ resolve(null); return; }
        const bins = new Float32Array(64); let sum=0, sat=0;
        const gray = new Float32Array(N*N);
        for(let i=0;i<N*N;i++){
          const r=d[i*4],g=d[i*4+1],b=d[i*4+2];
          bins[(r>>6)*16 + (g>>6)*4 + (b>>6)]++;
          const mx=Math.max(r,g,b), mn=Math.min(r,g,b);
          sat += mx? (mx-mn)/mx : 0;
          const v=(r*0.299+g*0.587+b*0.114); gray[i]=v; sum+=v;
        }
        for(let i=0;i<64;i++) bins[i]/= (N*N);
        let edges=0;
        for(let y=1;y<N;y++) for(let x2=1;x2<N;x2++){
          const i=y*N+x2;
          if(Math.abs(gray[i]-gray[i-1])>18 || Math.abs(gray[i]-gray[i-N])>18) edges++;
        }
        resolve({bins, mean:sum/(N*N), sat:sat/(N*N), edge:edges/(N*N)});
      };
      im.onerror = ()=>resolve(null);
      im.src = src;
    });
    sigCache.set(src,p);
    return p;
  }
  async function rank(){
    const msg = document.getElementById('rankmsg'), out = document.getElementById('ranklist');
    if(!cState.userSrc){ msg.textContent='ارفع صورتك الأول.'; return; }
    msg.textContent='بحسب التشابه…';
    const a = await signature(cState.userSrc);
    if(!a){ msg.textContent='تعذّرت قراءة الصورة، جرّب صورة أخرى.'; return; }
    const scored = [];
    for(const r of REFS){
      const b = await signature('assets/img/'+r.img+'.jpg');
      if(!b) continue;
      let chi=0;
      for(let i=0;i<64;i++){ const s=a.bins[i]+b.bins[i]; if(s>0) chi += ((a.bins[i]-b.bins[i])**2)/s; }
      const dm = Math.abs(a.mean-b.mean)/255, de = Math.abs(a.edge-b.edge), ds=Math.abs(a.sat-b.sat);
      const d = chi*1.6 + dm*0.7 + de*0.9 + ds*0.3;
      scored.push({r, d});
    }
    scored.sort((x,y)=>x.d-y.d);
    const top = scored.slice(0,8);
    const max = top.length? top[top.length-1].d || 1 : 1;
    out.innerHTML = `<div class="rankhead">أقرب ${top.length} صورة مرجعية — الترتيب بالتشابه البصري التقريبي (ليس تشخيصًا)</div>` +
      top.map((s,i)=>`<button class="rankitem" data-id="${s.r.id}">
        <img src="assets/img/${s.r.img}.jpg" alt="">
        <span class="ri-txt"><b>${esc(s.r.ar)}</b> <small>(${esc(s.r.en)})</small></span>
        <span class="pct">${Math.max(1,Math.round(100*(1-s.d/(max*1.25))))}%</span></button>`).join('');
    out.querySelectorAll('.rankitem').forEach(b=>b.onclick=()=>{
      pickRef(b.dataset.id);
      document.getElementById('rstage').scrollIntoView({behavior:'smooth',block:'center'});
    });
    msg.textContent='الترتيب بمقارنة الألوان والنسيج داخل المتصفح. وهو اقتراح وليس نتيجة.';
  }

  // ---------- review mode ----------
  const rv = { sec:null, level:null, shuffle:true, order:[], i:0, revealed:false };

  function rvPool(sec, level){
    let pool = sec==='saved' ? [...SAVED].map(id=>BYID[id]).filter(Boolean)
      : sec ? (DATA[sec]?.items||[]).map(it=>Object.assign({secTitle:SECMAP[sec].title}, it)) : ALL.slice();
    if(level) pool = pool.filter(it=>it.level===level);
    return pool;
  }
  function rvBuild(sec, level){
    const ids = rvPool(sec, level).map(it=>it.id);
    if(rv.shuffle) for(let i=ids.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=ids[i]; ids[i]=ids[j]; ids[j]=t; }
    rv.sec = sec; rv.level = level; rv.order = ids; rv.i = 0; rv.revealed = false;
  }
  function rvGo(delta){
    const n = rv.order.length; if(!n) return;
    rv.i = (rv.i + delta + n) % n;
    rv.revealed = false;
    renderRv();
  }
  function rvFlip(){ rv.revealed = !rv.revealed; renderRv(); }
  function rvChips(sec, level){
    const sel = `<div class="rvsecwrap"><label class="lbl2" for="rvsecsel">القسم:</label>` +
      `<select id="rvsecsel" class="rvsecsel">` +
      `<option value=""${!sec?' selected':''}>كل الموقع</option>` +
      `<option value="saved"${sec==='saved'?' selected':''}${SAVED.size?'':' hidden'}>المحفوظة${SAVED.size?' ('+SAVED.size+')':''}</option>` +
      SECTIONS.map(s=>`<option value="${esc(s.id)}"${sec===s.id?' selected':''}>${esc(s.title)}</option>`).join('') +
      `</select></div>`;
    const secs = sel + `<div class="chips rvsecs"><span class="lbl2">القسم:</span>` +
      `<button class="chip${!sec?' on':''}" data-rvsec="" type="button">كل الموقع</button>` +
      `<button class="chip${sec==='saved'?' on':''}" data-rvsec="saved" data-savecount type="button"${SAVED.size?'':' hidden'}>المحفوظة${SAVED.size?' ('+SAVED.size+')':''}</button>` +
      SECTIONS.map(s=>`<button class="chip${sec===s.id?' on':''}" data-rvsec="${esc(s.id)}" type="button">${esc(s.title)}</button>`).join('') + '</div>';
    const lvl = sec==='tests' ? `<div class="chips lvlbar rvlvl"><span class="lbl2">المستوى:</span>` +
      `<button class="chip${!level?' on':''}" data-rvlvl="" type="button">كل المستويات</button>` +
      [1,2,3].map(l=>`<button class="chip l${l}${level===l?' on':''}" data-rvlvl="${l}" type="button">${LEVELS[l]}</button>`).join('') + '</div>' : '';
    return secs + lvl;
  }
  function renderRv(){
    const it = BYID[rv.order[rv.i]];
    const card = document.getElementById('rvcard');
    if(!it || !card) return;
    const pos = document.getElementById('rvpos');
    if(pos) pos.textContent = 'بطاقة ' + (rv.i+1) + ' من ' + rv.order.length;
    const pr = document.getElementById('rvprog');
    if(pr) pr.style.width = (100*(rv.i+1)/rv.order.length).toFixed(1) + '%';
    const fb = document.getElementById('rvflip');
    if(fb) fb.innerHTML = svg('back') + (rv.revealed ? ' أخفِ الإجابة' : ' اقلب البطاقة');
    const sb = document.getElementById('rvsave');
    if(sb){
      const on = SAVED.has(it.id);
      sb.dataset.save = it.id;
      sb.classList.toggle('on', on);
      sb.setAttribute('aria-pressed', on ? 'true' : 'false');
      const sl = sb.querySelector('.savelbl');
      if(sl) sl.textContent = saveLabel(on);
    }
    const imgFront = !!it.img && IMGUSE[it.img] === 1;
    const showFig = !!it.img && (rv.revealed || imgFront);
    const fig = showFig
      ? `<div class="rvfig"><img src="assets/img/${it.img}.jpg" alt="${rv.revealed?esc(it.en):''}" decoding="async" onerror="this.parentNode.classList.add('imgfail');this.style.display='none'">${imgFront && !rv.revealed ? '<span class="rvbadge">ما هذا العنصر؟</span>' : ''}</div>`
      : '';
    let head, body;
    if(rv.revealed){
      head = `<h3 class="rvname">${esc(it.ar)} ${levelBadge(it)} <span class="en">${enLabel(it)}</span></h3>` +
        `<div class="rvsub">${esc(it.secTitle)}${it.group?' · '+esc(it.group):''}</div>`;
      body = (it.fields||[]).map(f=>`<div class="fld"><dt>${esc(f.label)}</dt><dd>${esc(f.text)}</dd></div>`).join('') +
        (it.img && it.imgcap ? `<div class="rvnote">صورة توضيحية: ${esc(it.imgcap)}</div>` : '') +
        (it.img ? `<div class="cap">${credit(it.img)}</div>` : '');
    } else {
      head = `<div class="rvsub">${esc(it.secTitle)}</div>` +
        (imgFront ? '' : `<div class="rvask">${esc(it.en)}</div>`);
      body = `<div class="rvhint">${imgFront
        ? 'سمِّ هذا العنصر، وتذكّر لماذا يُطلب وما يعنيه، ثم اقلب البطاقة لتتأكد.'
        : 'الاسم الإنجليزي أمامك: تذكّر اسمه العربي وشرحه، ثم اقلب البطاقة لتتأكد.'}</div>`;
    }
    card.innerHTML = fig + `<div class="rvbody">${head}${body}</div>`;
  }
  function reviewView(sec, level){
    sec = (sec==='saved' || (sec && DATA[sec])) ? sec : null;
    level = level ? +level : null;
    const pool = rvPool(sec, level);
    if(rv.sec!==sec || rv.level!==level || rv.order.length!==pool.length || !rv.order.length) rvBuild(sec, level);
    if(!rv.order.length){
      main.innerHTML = `<div class="sechead"><h2>${svg('study')} مراجعة</h2><p>${sec==='saved' ? 'لا توجد بطاقات محفوظة بعد. اضغط «حفظ للمراجعة» على أي بطاقة لتظهر هنا.' : 'لا توجد بطاقات بهذه التركيبة. اختر قسمًا آخر أو مستوى آخر.'}</p></div>` + rvChips(sec, level);
      main.querySelectorAll('.chip[data-rvsec]').forEach(c=>c.onclick=()=>{ location.hash = '#/review' + (c.dataset.rvsec ? '/'+c.dataset.rvsec : ''); });
      return;
    }
    main.innerHTML = `<div class="sechead"><h2>${svg('study')} مراجعة</h2>
      <p>بطاقة واحدة في المرة: انظر إلى الصورة أو إلى الاسم الإنجليزي، وحاول أن تتذكّر الاسم العربي والشرح، ثم اقلب البطاقة لتتأكد. ${rv.shuffle?'الترتيب عشوائي في كل مرة، حتى لا تحفظ ترتيب البطاقات بدل المعلومة.':'الترتيب كما هو في الموقع.'}</p>
      <div class="seccount">${rv.order.length} بطاقة</div></div>
      ${rvChips(sec, level)}
      <div class="rvwrap">
        <div class="rvbar"><span class="rvpos" id="rvpos"></span>
          <div class="rvtools">
            <button class="chip${rv.shuffle?' on':''}" id="rvshuf" type="button">ترتيب عشوائي</button>
            <button class="chip" id="rvrestart" type="button">أعد من البداية</button>
          </div>
        </div>
        <div class="rvprog"><i id="rvprog" style="width:0"></i></div>
        <div class="rvcard" id="rvcard"></div>
        <div class="rvactions">
          <button class="btn gold" id="rvflip" type="button">${svg('back')} اقلب البطاقة</button>
          <button class="btn" id="rvprev" type="button">السابق</button>
          <button class="btn" id="rvnext" type="button">التالي ${svg('back','ic flip')}</button>
          <button class="btn" id="rvfull" type="button">${svg('book')} الشرح كامل</button>
          <button class="btn save" id="rvsave" type="button">${svg('star')}<span class="savelbl">حفظ للمراجعة</span></button>
        </div>
        <p class="rvkeys">على الحاسب: ← التالي · → السابق · مسافة للقلب. وعلى الهاتف: اسحب البطاقة إلى اليسار للانتقال.</p>
      </div>`;
    main.querySelectorAll('.chip[data-rvsec]').forEach(c=>c.onclick=()=>{
      const t = '#/review' + (c.dataset.rvsec ? '/'+c.dataset.rvsec : '');
      if(location.hash===t) reviewView(c.dataset.rvsec||null, level); else location.hash = t;
    });
    const ssel = document.getElementById('rvsecsel');
    if(ssel) ssel.onchange = ()=>{
      const v = ssel.value;
      const t = '#/review' + (v ? '/'+v : '');
      if(location.hash===t) reviewView(v||null, level); else location.hash = t;
    };
    main.querySelectorAll('.chip[data-rvlvl]').forEach(c=>c.onclick=()=>{
      reviewView(sec, c.dataset.rvlvl||null);
      window.scrollTo({top:0,behavior:'smooth'});
    });
    document.getElementById('rvflip').onclick = rvFlip;
    document.getElementById('rvprev').onclick = ()=>rvGo(-1);
    document.getElementById('rvnext').onclick = ()=>rvGo(1);
    document.getElementById('rvshuf').onclick = ()=>{ rv.shuffle = !rv.shuffle; rvBuild(sec, level); reviewView(sec, level); };
    document.getElementById('rvrestart').onclick = ()=>{ rvBuild(sec, level); reviewView(sec, level); window.scrollTo({top:0,behavior:'smooth'}); };
    document.getElementById('rvfull').onclick = e=>{ e.preventDefault(); openItem(rv.order[rv.i], e.currentTarget); };
    document.getElementById('rvsave').onclick = ()=>saveToggle(rv.order[rv.i]);
    const card = document.getElementById('rvcard');
    let sx = null, sy = null;
    card.addEventListener('pointerdown', e=>{ sx = e.clientX; sy = e.clientY; });
    card.addEventListener('pointerup', e=>{
      if(sx===null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null;
      if(Math.abs(dx) < 60 || Math.abs(dy) > 50) return;
      rvGo(dx < 0 ? 1 : -1);
    });
    card.addEventListener('pointercancel', ()=>{ sx = null; });
    renderRv();
  }
  document.addEventListener('keydown', e=>{
    if(location.hash.indexOf('#/review')!==0) return;
    const t = e.target, tag = (t && t.tagName) || '';
    if(/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (t && t.isContentEditable)) return;
    if(e.key==='ArrowLeft'){ e.preventDefault(); rvGo(1); }
    else if(e.key==='ArrowRight'){ e.preventDefault(); rvGo(-1); }
    else if(e.key===' '){ e.preventDefault(); rvFlip(); }
  });

  // ---------- المحفوظة ----------
  function savedView(){
    const items = [...SAVED].map(id=>BYID[id]).filter(Boolean);
    main.innerHTML = `<div class="sechead"><h2>${svg('star')} المحفوظة</h2>
      <p>البطاقات التي حفظتها للمراجعة لاحقًا. الحفظ على هذا الجهاز وحده ولا يُرسل إلى أي سيرفر، ويبقى بعد إغلاق المتصفح.</p>
      <div class="seccount">${items.length} بطاقة</div>
      ${items.length?`<a class="rvcta" href="#/review/saved">${svg('study')} راجعها كبطاقات</a><button class="rvcta" id="savedprint" type="button">${svg('print')} طباعة المحفوظة</button><button class="rvcta" id="savedcopy" type="button">نسخ الكل كنص</button>`:''}</div>
      ${items.length
        ? `<div class="grid">${items.map(cardHTML).join('')}</div>`
        : `<p class="empty big">لا توجد بطاقات محفوظة بعد. اضغط «حفظ للمراجعة» على أي بطاقة في الموقع لتظهر هنا، وتراجعها كلها في وضع المراجعة.</p>`}`;
    wireCards();
    const sp = document.getElementById('savedprint');
    if(sp) sp.onclick = ()=>window.print();
    const sc = document.getElementById('savedcopy');
    if(sc) sc.onclick = async ()=>{
      const lines = ['بطاقات محفوظة للمراجعة (' + toAr(items.length) + ')', ''];
      items.forEach(it=>{
        lines.push(it.ar + ' ' + (it.en.indexOf('(') > -1 ? it.en : '(' + it.en + ')'));
        lines.push(it.secTitle + (it.group ? ' · ' + it.group : ''));
        (it.fields||[]).forEach(f=>lines.push(f.label + ': ' + f.text));
        lines.push('');
      });
      lines.push('المصدر: ' + location.origin + location.pathname);
      try { await navigator.clipboard.writeText(lines.join('\n')); sc.textContent = 'تم نسخ الكل'; }
      catch(e){ sc.textContent = 'تعذّر النسخ'; }
      setTimeout(()=>{ sc.textContent = 'نسخ الكل كنص'; }, 2400);
    };
  }

  // ---------- sources ----------
  function sourcesView(){
    const used = {};
    ALL.forEach(it=>{ if(it.img){ (used[it.img]=used[it.img]||[]).push(it.ar+' ('+it.en+')'); } });
    const rows = Object.keys(used).sort().map(k=>{
      const im=IMGS[k]||{};
      const name = esc(im.title||k);
      return `<tr><td class="t" data-l="الصورة">${im.page?`<a href="${esc(im.page)}" target="_blank" rel="noopener">${name}</a>`:name}</td>
        <td data-l="تُستخدم في">${esc(used[k].slice(0,6).join('، '))}${used[k].length>6?'…':''}</td>
        <td class="t" data-l="المؤلف">${esc(im.artist||'غير معروف')}</td><td class="t lic" data-l="الترخيص">${esc(im.lic||'')}</td></tr>`;
    }).join('');
    main.innerHTML = `<div class="sechead"><h2>${svg('book')} المصادر والتراخيص</h2>
      <p>كل صورة في الموقع من ويكيميديا كومنز بترخيص مفتوح، ومذكور تحتها مؤلفها وترخيصها، والصور أعيد تحجيمها فقط لتسريع التحميل. الاستثناء رسومات الأنابيب والسرنجة: من تصميم الموقع نفسه وليست صورًا منشورة، ومكتوب أمامها «رسم توضيحي». بعض صور الأجهزة صور توضيحية للجهاز نفسه، وليست لنتيجة تحليل.</p></div>
      <div class="tablewrap"><table><thead><tr><th>الصورة</th><th>تُستخدم في</th><th>المؤلف</th><th>الترخيص</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
      <p class="tiny" style="margin-top:14px;color:var(--muted);font-size:12px">
      تراخيص CC BY و CC BY-SA تسمح بالاستخدام مع ذكر المؤلف والترخيص، وترخيص CC BY-SA يشترط أن تُنشر الأعمال المشتقة منه بنفس الترخيص. الصور في الملكية العامة (Public Domain و CC0) لا تحتاج إذنًا. لم نستخدم أي صورة بترخيص غير واضح، ولا أي صورة تحتوي على بيانات مريض.</p>
      <p class="tiny" style="color:var(--muted);font-size:12px">معلومات المعامل المصرية مأخوذة من صفحاتها الرسمية ومن تغطية صحفية بتاريخ ٢٠٢٦، ومصدر كل معلومة مذكور داخل بطاقتها.</p>`;
  }

  // ---------- theme ----------
  const tbtn = document.getElementById('theme');
  const saved = localStorage.getItem('lab-theme');
  const prefersDark = !saved && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  if(saved==='dark' || prefersDark) document.documentElement.setAttribute('data-theme','dark');
  const paint = ()=> tbtn.innerHTML = document.documentElement.getAttribute('data-theme')==='dark' ? svg('sun') : svg('moon');
  paint();
  tbtn.onclick=()=>{
    const dark = document.documentElement.getAttribute('data-theme')==='dark';
    if(dark){ document.documentElement.removeAttribute('data-theme'); localStorage.setItem('lab-theme','light'); }
    else { document.documentElement.setAttribute('data-theme','dark'); localStorage.setItem('lab-theme','dark'); }
    paint();
  };

  // logo/favicon: لو ملف اللوجو موجود استخدمه
  (function(){
    const probe = new Image();
    probe.onload = ()=>{
      const f = document.getElementById('fav');
      if(f) f.href = 'assets/favicon.png';
      document.querySelectorAll('.logo .logochar').forEach(e=>e.style.display='none');
      document.querySelectorAll('.logo img').forEach(e=>e.style.display='block');
    };
    probe.onerror = ()=>{ document.querySelectorAll('.logo img').forEach(e=>e.remove()); };
    probe.src = 'assets/emblem.png';
  })();

  // ---------- router ----------
  const SITE_NAME = 'بنك تحاليل';
  const HOME_TITLE = SITE_NAME + ' | دليلك الشامل في عالم التحاليل الطبية';
  const VIEW_TITLES = {sections:'أقسام الموقع', services:'الخدمات', about:'عن الموقع', privacy:'سياسة الخصوصية',
    sources:'المصادر والتراخيص', compare:'قارن صورة عينة', review:'مراجعة', saved:'المحفوظة', tests:'بنك التحاليل', labs:'المعامل والأجهزة'};
  // عنوان التبويب يتبع الصفحة المفتوحة، فيسهل التمييز بين التبويبات وحفظ الرابط
  function setTitle(h){
    let t = VIEW_TITLES[h] || '';
    if(h.indexOf('search/')===0) t = 'بحث: ' + h.slice(7);
    else if(h.indexOf('review/')===0) t = VIEW_TITLES.review;
    else if(h.indexOf('item/')===0){ const it = ALL.find(i=>i.id===h.slice(5)); t = it ? it.ar + ' ' + (it.en.indexOf('(') > -1 ? it.en : '(' + it.en + ')') : ''; }
    else if(!t && SECTION_IDS.includes(h)) t = (SECTIONS.find(s=>s.id===h) || {}).title || '';
    document.title = t ? t + ' | ' + SITE_NAME : HOME_TITLE;
  }
  const SECTION_IDS = SECTIONS.map(x=>x.id);
  function route(){
    const h = decodeURIComponent(location.hash.replace('#/','') || 'home');
    const isSection = SECTION_IDS.includes(h);
    tabsEl.hidden = !isSection;
    let navKey = '';
    if(h==='home'){ navKey='home'; homeView(); }
    else if(h==='sections'){ navKey='sections'; sectionsView(); }
    else if(h==='services'){ navKey='services'; servicesView(); }
    else if(h==='about'){ navKey='about'; aboutView(); }
    else if(h==='privacy'){ privacyView(); }
    else if(h==='sources'){ sourcesView(); }
    else if(h==='compare'){ navKey='compare'; compareView(); }
    else if(h==='review' || h.indexOf('review/')===0){ navKey='review'; reviewView(h.split('/')[1]||null); }
    else if(h==='saved'){ navKey='saved'; savedView(); }
    else if(h.indexOf('search/')===0){ searchView(h.slice(7)); }
    else if(h.indexOf('item/')===0){
      const it = ALL.find(i=>i.id===h.slice(5));
      if(it){ setActiveTab(it.sec); tabsEl.hidden = !SECTION_IDS.includes(it.sec); sectionView(it.sec, null, null); openItem(it.id); }
      else { navKey='home'; homeView(); }
    }
    else if(h==='tests'){ navKey='tests'; setActiveTab('tests'); sectionView('tests', null, null); }
    else if(h==='labs'){ navKey='labs'; setActiveTab('labs'); sectionView('labs', null, null); }
    else if(isSection){ setActiveTab(h); sectionView(h, null, null); }
    else { navKey='home'; homeView(); }
    setNav(navKey);
    setTitle(h);
    window.scrollTo({top:0});
    if(firstRoute) firstRoute = false;
    else focusView();
  }
  // بعد الانتقال بين الصفحات ننقل التركيز لعنوان الصفحة الجديدة ليقرأه قارئ الشاشة
  let firstRoute = true;
  function focusView(){
    if(modal.open || document.getElementById('lbgate')) return;
    const head = main.querySelector('h1, h2') || main;
    head.setAttribute('tabindex','-1');
    head.focus({preventScroll:true});
  }
  // ---------- back to top ----------
  (function(){
    const b=document.createElement('button');
    b.type='button'; b.className='totop'; b.setAttribute('aria-label','الرجوع إلى أعلى الصفحة');
    b.innerHTML='<span aria-hidden="true">\u2191</span>';
    document.body.appendChild(b);
    const upd=()=>b.classList.toggle('on', window.scrollY>700);
    window.addEventListener('scroll', upd, {passive:true}); upd();
    b.onclick=()=>window.scrollTo({top:0, behavior:'smooth'});
  })();

  window.addEventListener('hashchange', route);
  route();
})();
