(function(){
  const LAB = window.LAB;
  const SECTIONS = LAB.sections, DATA = LAB.data, IMGS = LAB.images;
  const main = document.getElementById('main');
  const tabsEl = document.getElementById('tabs');
  const modal = document.getElementById('modal');
  const mbody = document.getElementById('mbody');

  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => String(s).toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g,'')
      .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ؤئ]/g,'ء')
      .replace(/\s+/g,' ').trim();

  // index of all items
  const ALL = [];
  SECTIONS.forEach(s => (DATA[s.id]?.items||[]).forEach(it => ALL.push(Object.assign({secTitle:s.title}, it))));
  const SECMAP = {}; SECTIONS.forEach(s => SECMAP[s.id]=s);
  // inline SVG icons (no emoji dependency)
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
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/>',
    moon:'<path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.6 8.6 0 1 0 10.6 10.6z"/>'
  };
  const svg = (k, cls) => ICONS[k] ? `<svg class="${cls||'ic'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>` : '';
  const SEC_ICON = {samples:'tube',tubes:'tubes',containers:'jar',tests:'scope',pre:'clock',urine:'drop',sediment:'cells',stool:'dish'};
  const secIcon = s => svg(SEC_ICON[s.id]||'tube');


  // tabs
  tabsEl.innerHTML = '<a href="#/home">الرئيسية</a>' +
    SECTIONS.map(s=>`<a href="#/${s.id}" data-sec="${s.id}">${secIcon(s)} ${esc(s.title)}</a>`).join('') +
    '<a href="#/sources">المصادر</a>';

  function setActiveTab(id){
    [...tabsEl.querySelectorAll('a')].forEach(a=>{
      const t = a.getAttribute('href').replace('#/','');
      a.classList.toggle('on', t===id);
    });
  }

  function credit(key){
    const im = IMGS[key]; if(!im) return '';
    const art = im.artist || 'غير معروف';
    return `صورة: ${esc(art)} · ${esc(im.lic||'')} · <a href="${esc(im.page)}" target="_blank" rel="noopener">ويكيميديا كومنز</a>`;
  }

  function figHTML(it){
    if(!it.img){
      return `<div class="fig"><div class="nopic">الصورة غير متاحة بترخيص مفتوح<br><span style="opacity:.7;font-size:12px">الشرح مذكور كاملًا بالأسفل</span></div></div>`;
    }
    const mk = (it.markers||[]).map(m=>{
      const rev = m.x>62 ? ' rev':'';
      return `<button class="marker${rev}" style="left:${m.x}%;top:${m.y}%" data-id="${it.id}" aria-label="${esc(m.label)}"><span class="lbl">${esc(m.label)}</span></button>`;
    }).join('');
    return `<div class="fig"><img src="assets/img/${it.img}.jpg" alt="${esc(it.en)}" decoding="async" onerror="this.parentNode.classList.add('imgfail');this.style.display='none'">${mk}</div>
            <div class="cap">${credit(it.img)}</div>`;
  }

  function cardHTML(it){
    const flds = it.fields.map(f=>`<div class="fld"><dt>${esc(f.label)}</dt><dd>${esc(f.text)}</dd></div>`).join('');
    return `<article class="card" id="item-${it.id}">
      ${figHTML(it)}
      <div class="body">
        <div class="names"><h3>${esc(it.ar)}</h3><span class="en">${esc(it.en)}</span></div>
        ${flds}
        <button class="tap" data-id="${it.id}">الشرح كامل</button>
      </div>
    </article>`;
  }

  function sectionView(id, group){
    const s = SECMAP[id]; const d = DATA[id];
    if(!s||!d){ location.hash='#/home'; return; }
    const groups = d.groups||[];
    const chips = groups.length ? `<div class="chips"><button class="chip${!group?' on':''}" data-g="">الكل</button>` +
      groups.map(g=>`<button class="chip${group===g?' on':''}" data-g="${esc(g)}">${esc(g)}</button>`).join('') + '</div>' : '';
    const items = group ? d.items.filter(i=>i.group===group) : d.items;
    main.innerHTML = `<div class="sechead"><h2>${secIcon(s)} ${esc(s.title)}</h2><p>${esc(s.intro)}</p></div>
      ${chips}<div class="grid">${items.map(cardHTML).join('')}</div>`;
    main.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{ sectionView(id, c.dataset.g||null); window.scrollTo({top:0,behavior:'smooth'}); });
    wireCards();
  }

  function homeView(){
    const withImg = ALL.filter(i=>i.img).length;
    main.innerHTML = `<section class="hero">
      <h1>كل عينة في المعمل، بصورتها وشرحها</h1>
      <p>أطلس عربي مبسط: صور حقيقية مفتوحة الترخيص لعينات البول والبراز والدم وأنابيب السحب، وكل عنصر مكتوب بجانبه اسمه العلمي بالإنجليزي، وتحت الصورة شرح بالعربي: ما هو، ولماذا يُطلب، وماذا يعني إذا ظهر.</p>
      <div class="stats">
        <div class="stat"><b>${ALL.length}</b><span>عنصر مشروح</span></div>
        <div class="stat"><b>${withImg}</b><span>عنصر بصورته</span></div>
        <div class="stat"><b>${new Set(ALL.filter(i=>i.img).map(i=>i.img)).size}</b><span>صورة موثقة المصدر</span></div>
        <div class="stat"><b>${SECTIONS.length}</b><span>أقسام</span></div>
      </div>
    </section>
    <div class="cards">${SECTIONS.map(s=>{
      const n=(DATA[s.id]?.items||[]).length;
      return `<a class="seccard" href="#/${s.id}"><span class="ico">${secIcon(s)}</span><strong>${esc(s.title)}</strong><span>${esc(s.intro)}</span><span style="color:var(--brand-ink);font-weight:800">${n} عنصر</span></a>`;
    }).join('')}</div>`;
  }

  function sourcesView(){
    const used = {};
    ALL.forEach(it=>{ if(it.img){ (used[it.img]=used[it.img]||[]).push(it.ar); } });
    const rows = Object.keys(used).sort().map(k=>{
      const im=IMGS[k]||{};
      return `<tr><td class="t">${esc(im.title||k)}</td><td>${esc(used[k].join('، '))}</td>
        <td class="t">${esc(im.artist||'غير معروف')}</td><td class="t">${esc(im.lic||'')}</td>
        <td class="t"><a href="${esc(im.page||'#')}" target="_blank" rel="noopener">الصفحة الأصلية</a></td></tr>`;
    }).join('');
    main.innerHTML = `<div class="sechead"><h2>${svg('book')} المصادر والتراخيص</h2>
      <p>كل صورة في الموقع مأخوذة من ويكيميديا كومنز بترخيص مفتوح، ومذكور تحتها مؤلفها وترخيصها. الصور أعيد تحجيمها فقط لتسريع التحميل، ولم تُعدل محتوياتها.</p></div>
      <div style="overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:14px">
      <table><thead><tr><th>الصورة</th><th>تُستخدم في</th><th>المؤلف</th><th>الترخيص</th><th>المصدر</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
      <p class="tiny" style="margin-top:14px;color:var(--muted);font-size:12px">
      تراخيص CC BY و CC BY-SA تسمح بالاستخدام مع ذكر المؤلف والترخيص، وترخيص CC BY-SA يشترط أن تُنشر الأعمال المشتقة منه بنفس الترخيص. الصور في الملكية العامة (Public Domain و CC0) لا تحتاج إذنًا. لم نستخدم أي صورة من موقع بترخيص غير واضح، ولا أي صورة تحتوي على بيانات مريض.</p>`;
  }

  function wireCards(){
    main.querySelectorAll('.marker').forEach(b=>b.onclick=e=>{ e.preventDefault(); openItem(b.dataset.id); });
    main.querySelectorAll('.tap').forEach(b=>b.onclick=e=>{ e.preventDefault(); openItem(b.dataset.id); });
  }

  function openItem(id){
    const it = ALL.find(i=>i.id===id); if(!it) return;
    const img = it.img ? `<img src="assets/img/${it.img}.jpg" alt="${esc(it.en)}" decoding="async">` : '';
    mbody.innerHTML = `${img}<h3>${esc(it.ar)}</h3><div class="m-en">${esc(it.en)}</div>
      ${it.fields.map(f=>`<div class="fld"><dt>${esc(f.label)}</dt><dd>${esc(f.text)}</dd></div>`).join('')}`;
    if(typeof modal.showModal==='function') modal.showModal(); else modal.setAttribute('open','');
  }
  document.getElementById('mclose').onclick=()=>modal.close();
  modal.addEventListener('click', e=>{ if(e.target===modal) modal.close(); });

  // search
  const q = document.getElementById('q'), res = document.getElementById('results');
  const SEARCH = ALL.map(it=>({it, hay: norm([it.ar,it.en,...it.fields.map(f=>f.text)].join(' '))}));
  q.addEventListener('input', ()=>{
    const v = norm(q.value);
    if(!v){ res.hidden=true; res.innerHTML=''; return; }
    const hits = SEARCH.filter(x=>x.hay.includes(v)).slice(0,24);
    res.hidden = false;
    res.innerHTML = hits.length ? hits.map(({it})=>
      `<button data-sec="${it.sec}" data-id="${it.id}"><span class="r-ar">${esc(it.ar)}</span>
        <span class="r-en">${esc(it.en)}</span><span class="r-meta">${esc(it.secTitle)}</span></button>`).join('')
      : `<div class="empty">لا توجد نتيجة مطابقة. جرّب كلمة أخرى مثل «أسطوانة» أو «صديد».</div>`;
    res.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      const sec=b.dataset.sec, id=b.dataset.id;
      res.hidden=true; q.value='';
      location.hash = '#/'+sec;
      setTimeout(()=>{
        const el=document.getElementById('item-'+id);
        if(el){ el.scrollIntoView({behavior:'smooth',block:'center'}); el.classList.add('hl'); setTimeout(()=>el.classList.remove('hl'),1800); }
      },120);
    });
  });
  document.addEventListener('click', e=>{ if(!e.target.closest('.searchwrap')) res.hidden=true; });

  // theme
  const tbtn = document.getElementById('theme');
  const saved = localStorage.getItem('lab-theme');
  if(saved==='dark') document.documentElement.setAttribute('data-theme','dark');
  const paint = ()=> tbtn.innerHTML = document.documentElement.getAttribute('data-theme')==='dark' ? svg('sun') : svg('moon');
  paint();
  tbtn.onclick=()=>{
    const dark = document.documentElement.getAttribute('data-theme')==='dark';
    if(dark){ document.documentElement.removeAttribute('data-theme'); localStorage.setItem('lab-theme','light'); }
    else { document.documentElement.setAttribute('data-theme','dark'); localStorage.setItem('lab-theme','dark'); }
    paint();
  };

  function route(){
    const h = location.hash.replace('#/','') || 'home';
    if(h==='home'){ setActiveTab('home'); homeView(); }
    else if(h==='sources'){ setActiveTab('sources'); sourcesView(); }
    else { setActiveTab(h); sectionView(h, null); }
    window.scrollTo({top:0});
  }
  window.addEventListener('hashchange', route);
  route();
})();
