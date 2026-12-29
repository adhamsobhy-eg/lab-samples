/* بوابة الحساب — Supabase Auth (بدون أي مكتبة خارجية) */
(function () {
  'use strict';
  var SB = 'https://wbieztytnduckokjjail.supabase.co';
  var KEY = 'sb_publishable_elMfmE2RxUj5-mc9mmYNIw_evj15c9y';
  var SKEY = 'labbank_session_v1';
  var GATE_ID = 'lbgate';

  function store(s) { try { localStorage.setItem(SKEY, JSON.stringify(s)); } catch (e) {} }
  function load() { try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { return null; } }
  function clear() { try { localStorage.removeItem(SKEY); } catch (e) {} }

  function api(path, opts) {
    opts = opts || {};
    var h = { 'apikey': KEY, 'Content-Type': 'application/json' };
    if (opts.token) h['Authorization'] = 'Bearer ' + opts.token;
    if (opts.headers) for (var k in opts.headers) h[k] = opts.headers[k];
    return fetch(SB + path, { method: opts.method || 'GET', headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) {
        return r.text().then(function (t) {
          var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { d = { raw: t }; }
          if (!r.ok) { var err = new Error((d && (d.msg || d.message || d.error_description || d.error)) || ('HTTP ' + r.status)); err.status = r.status; err.data = d; throw err; }
          return d;
        });
      });
  }

  function sessFromAuth(d) {
    if (!d || !d.access_token) return null;
    return { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + ((d.expires_in || 3600) * 1000), uid: (d.user && d.user.id) || null, email: (d.user && d.user.email) || '' };
  }

  function refresh(s) {
    if (!s || !s.refresh_token) return Promise.resolve(null);
    return api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh_token } })
      .then(function (d) { var n = sessFromAuth(d); if (n) { n.email = n.email || s.email; store(n); } return n; })
      .catch(function () { return null; });
  }

  function validSession() {
    var s = load();
    if (!s || !s.access_token) return Promise.resolve(null);
    if (s.expires_at && s.expires_at - Date.now() > 60000) return Promise.resolve(s);
    return refresh(s);
  }

  function online() {
    return new Promise(function (res) {
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; res(false); } }, 5000);
      api('/auth/v1/health').then(function () { if (!done) { done = true; clearTimeout(t); res(true); } })
        .catch(function () { if (!done) { done = true; clearTimeout(t); res(false); } });
    });
  }

  var JOBS = [['student', 'طالب'], ['employee', 'موظف'], ['self', 'صاحب عمل / حر'], ['researcher', 'باحث'], ['other', 'أخرى']];

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function build(mode) {
    var wrap = el('div', 'lbg-wrap');
    var card = el('div', 'lbg-card');
    card.appendChild(el('div', 'lbg-logo', '<img src="assets/emblem.png" alt="بنك تحاليل">'));
    card.appendChild(el('h2', 'lbg-title', mode === 'signup' ? 'إنشاء حساب جديد' : 'تسجيل الدخول'));
    card.appendChild(el('p', 'lbg-sub', 'بنك تحاليل — دخول بحساب شخصي للوصول لكل التحاليل وأداة المقارنة.'));

    var form = el('form', 'lbg-form');
    form.setAttribute('novalidate', 'novalidate');
    var msg = el('div', 'lbg-msg');
    msg.setAttribute('role', 'status');

    function field(label, name, type, extra) {
      var w = el('label', 'lbg-field');
      w.appendChild(el('span', 'lbg-lbl', label));
      var i = document.createElement(type === 'select' ? 'select' : 'input');
      i.name = name; i.className = 'lbg-input';
      if (type === 'select') { (extra || []).forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; i.appendChild(op); }); }
      else { i.type = type; if (extra) for (var k in extra) i.setAttribute(k, extra[k]); }
      w.appendChild(i);
      return w;
    }

    form.appendChild(field('البريد الإلكتروني (Email)', 'email', 'email', { required: 'required', autocomplete: 'email', dir: 'ltr', placeholder: 'you@example.com' }));
    form.appendChild(field('كلمة السر (Password)', 'password', 'password', { required: 'required', autocomplete: mode === 'signup' ? 'new-password' : 'current-password', minlength: '8', dir: 'ltr' }));

    var extraWrap = el('div', 'lbg-extra');
    if (mode === 'signup') {
      extraWrap.appendChild(field('السن', 'age', 'number', { required: 'required', min: '16', max: '100', inputmode: 'numeric' }));
      extraWrap.appendChild(field('الوظيفة', 'job', 'select', JOBS));
      var stu = el('div', 'lbg-student');
      stu.appendChild(field('المجال (Field of study)', 'field', 'text', { placeholder: 'مثال: تحاليل طبية' }));
      stu.appendChild(field('الكلية (College)', 'college', 'text'));
      stu.appendChild(field('الجامعة (University)', 'university', 'text'));
      extraWrap.appendChild(stu);
      form.appendChild(extraWrap);
      var jobSel = form.querySelector('select[name=job]');
      stu.hidden = jobSel.value !== 'student';
      jobSel.addEventListener('change', function (e) { stu.hidden = e.target.value !== 'student'; });
    } else {
      form.appendChild(extraWrap);
    }

    form.appendChild(msg);
    var consent = null;
    if (mode === 'signup') {
      var cl = el('label', 'lbg-consent');
      var cb = document.createElement('input');
      cb.type = 'checkbox'; cb.name = 'consent'; cb.id = 'lbg-consent-box';
      var cs = document.createElement('span');
      cs.innerHTML = 'أوافق على <a href="#/privacy" target="_blank" rel="noopener">سياسة الخصوصية</a> وعلى إنشاء حساب بهذه البيانات.';
      cl.appendChild(cb); cl.appendChild(cs);
      form.appendChild(cl);
      consent = cb;
    }
    var submit = el('button', 'lbg-btn', mode === 'signup' ? 'إنشاء الحساب' : 'دخول');
    submit.type = 'submit';
    form.appendChild(submit);
    var swap = el('button', 'lbg-swap', mode === 'signup' ? 'لدي حساب بالفعل — تسجيل الدخول' : 'ليس لدي حساب — إنشاء حساب جديد');
    swap.type = 'button';
    form.appendChild(swap);
    form.appendChild(el('p', 'lbg-note', 'نسأل فقط عن البريد وكلمة السر والسن والوظيفة (وإن كنت طالبًا: المجال والكلية والجامعة). لا نطلب رقمًا قوميًا ولا عنوانًا ولا هاتفًا ولا صورة. السن الأدنى ١٦ سنة، والتفاصيل في سياسة الخصوصية.'));

    card.appendChild(form);
    wrap.appendChild(card);

    swap.addEventListener('click', function () { mount(mode === 'signup' ? 'login' : 'signup'); });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      msg.className = 'lbg-msg'; msg.textContent = '';
      var f = form.elements;
      var email = (f.email.value || '').trim();
      var pass = f.password.value || '';
      if (!email || pass.length < 8) { msg.className = 'lbg-msg bad'; msg.textContent = 'اكتب بريدًا صحيحًا وكلمة سر من ٨ أحرف على الأقل.'; return; }
      submit.disabled = true;
      submit.textContent = 'جارٍ…';

      if (mode === 'signup') {
        if (consent && !consent.checked) {
          submit.disabled = false; submit.textContent = 'إنشاء الحساب';
          msg.className = 'lbg-msg bad'; msg.textContent = 'يجب الموافقة على سياسة الخصوصية قبل إنشاء الحساب.';
          if (consent.parentNode) consent.parentNode.classList.add('bad');
          return;
        }
        var age = parseInt(f.age.value, 10);
        if (!(age >= 16 && age <= 100)) { submit.disabled = false; submit.textContent = 'إنشاء الحساب'; msg.className = 'lbg-msg bad'; msg.textContent = 'السن الأدنى للتسجيل ١٦ سنة. اكتب سنًا بين ١٦ و١٠٠.'; return; }
        var job = f.job.value;
        var prof = { email: email, age: age, job: job, field: null, college: null, university: null };
        if (job === 'student') {
          prof.field = (f.field.value || '').trim() || null;
          prof.college = (f.college.value || '').trim() || null;
          prof.university = (f.university.value || '').trim() || null;
          if (!prof.field || !prof.college || !prof.university) { submit.disabled = false; submit.textContent = 'إنشاء الحساب'; msg.className = 'lbg-msg bad'; msg.textContent = 'إن كنت طالبًا: اكتب المجال والكلية والجامعة.'; return; }
        }
        api('/auth/v1/signup?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { method: 'POST', body: { email: email, password: pass } })
          .then(function (d) {
            var s = sessFromAuth(d);
            if (!s) { msg.className = 'lbg-msg ok'; msg.textContent = 'تم إنشاء الحساب. أكّد بريدك ثم سجّل الدخول.'; submit.disabled = false; submit.textContent = 'إنشاء الحساب'; return; }
            store(s);
            prof.id = s.uid;
            return api('/rest/v1/profiles', { method: 'POST', token: s.access_token, headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' }, body: prof })
              .then(function () { done(s); })
              .catch(function () { done(s); });
          })
          .catch(function (err) {
            submit.disabled = false; submit.textContent = 'إنشاء الحساب'; msg.className = 'lbg-msg bad';
            var d = err.data || {};
            var raw = String(d.msg || d.message || d.error_description || d.error || '').toLowerCase();
            var code = String(d.code || d.error_code || err.status || '');
            if (err.status === 429 || raw.indexOf('rate limit') > -1) {
              msg.textContent = 'الخدمة مشغولة الآن: تجاوزنا الحد المسموح لإرسال إيميلات التأكيد. حاول بعد ساعة، أو راسلنا على بريد الموقع ونفعّل حسابك يدويًا.';
            } else if (raw.indexOf('already registered') > -1 || raw.indexOf('already been registered') > -1 || raw.indexOf('user already exists') > -1) {
              msg.textContent = 'هذا البريد مسجّل من قبل، سجّل الدخول بحسابك.';
            } else if (raw.indexOf('validate email') > -1 || raw.indexOf('invalid email') > -1 || raw.indexOf('email address') > -1 && raw.indexOf('invalid') > -1) {
              msg.textContent = 'البريد الإلكتروني غير مقبول. اكتب بريدًا حقيقيًا تستطيع فتحه، لأن رابط التأكيد يصلك عليه.';
            } else if (raw.indexOf('password') > -1) {
              msg.textContent = 'كلمة السر مرفوضة. اجعلها ٨ أحرف على الأقل، ويفضل حروف وأرقام معًا.';
            } else {
              msg.textContent = 'حدثت مشكلة في إنشاء الحساب. حاول بعد قليل، ولو تكررت راسلنا على بريد الموقع.' + (code ? ' (رمز ' + code + ')' : '');
            }
          });
      } else {
        api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: email, password: pass } })
          .then(function (d) { var s = sessFromAuth(d); if (!s) throw new Error('no session'); store(s); done(s); })
          .catch(function () { submit.disabled = false; submit.textContent = 'دخول'; msg.className = 'lbg-msg bad'; msg.textContent = 'البريد أو كلمة السر غير صحيح.'; });
      }
    });

    return wrap;
  }

  function syncLogout(s) {
    var bar = document.querySelector('.footbar');
    if (!bar) return;
    var b = bar.querySelector('.lblogout');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.className = 'lblogout';
      b.textContent = 'تسجيل الخروج';
      b.addEventListener('click', function () {
        clear();
        try { sessionStorage.clear(); } catch (e) {}
        location.reload();
      });
      bar.appendChild(b);
    }
    b.hidden = !s;
  }

  function done(s) { hide(); var g = document.getElementById(GATE_ID); if (g) g.setAttribute('data-user', s.email || ''); syncLogout(s); }

  function mount(mode) {
    var old = document.getElementById(GATE_ID);
    if (old) old.remove();
    var g = el('div', 'lbgate'); g.id = GATE_ID;
    g.appendChild(build(mode));
    document.body.appendChild(g);
    document.body.classList.add('lbg-locked');
    var first = g.querySelector('input'); if (first) setTimeout(function () { first.focus(); }, 60);
  }

  function hide() {
    var g = document.getElementById(GATE_ID); if (g) g.remove();
    document.body.classList.remove('lbg-locked');
  }

  function onPriv() { return /^#\/privacy/.test(location.hash); }

  /* جلسة تصل في رابط تأكيد البريد بعد Supabase: #access_token=…&refresh_token=… */
  function sessFromHash() {
    var h = location.hash || '';
    if (h.indexOf('access_token=') < 0) return null;
    var p = {};
    h.replace(/^#/, '').split('&').forEach(function (kv) {
      var i = kv.indexOf('='); if (i > 0) p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1));
    });
    if (!p.access_token) return null;
    var s = { access_token: p.access_token, refresh_token: p.refresh_token || '',
              expires_at: p.expires_at ? Number(p.expires_at) * 1000 : Date.now() + 3600000, uid: null, email: '' };
    try {
      var b = p.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      var j = JSON.parse(atob(b + '==='.slice((b.length + 3) % 4)));
      s.uid = j.sub || null; s.email = j.email || '';
    } catch (e) {}
    store(s);
    try { history.replaceState(null, '', location.pathname + location.search + '#/home'); } catch (e) {}
    return s;
  }

  /* التأكد من الجلسة المحفوظة عند الخادم: حساب محذوف أو جلسة منتهية تُغلق البوابة */
  function serverOk(s) {
    return api('/auth/v1/user', { token: s.access_token }).then(function (u) {
      if (u && u.id) { if (!s.email && u.email) { s.email = u.email; store(s); } return s; }
      return null;
    }).catch(function (e) {
      if (e && (e.status === 401 || e.status === 403)) clear();
      return null;
    });
  }

  function gateFlow() {
    if (onPriv()) { syncLogout(null); return; }
    online().then(function (up) {
      if (!up) { var n = el('div', 'lbg-banner', 'خدمة الحسابات غير متاحة الآن — يمكنك التصفح دون تسجيل دخول مؤقتًا.'); document.body.appendChild(n); setTimeout(function () { n.remove(); }, 9000); return; }
      mount('login');
    });
  }

  function boot() {
    addEventListener('hashchange', function () { if (onPriv()) hide(); });
    var fromUrl = sessFromHash();
    (fromUrl ? Promise.resolve(fromUrl) : validSession()).then(function (s) {
      if (!s) { gateFlow(); return; }
      return serverOk(s).then(function (ok) { if (ok) syncLogout(ok); else gateFlow(); });
    }).catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
