(() => {
  /* ===== 1. DATA dan KATEGORI. Kiri = kode di terms.js, kanan = teks di chip ===== */

  const $ = s => document.querySelector(s), terms = [...window.TERMS].sort((a, b) => a.name.localeCompare(b.name, 'id'));

  const CATS = { Semua: 'Semua', Syariah: 'Hukum Ekonomi Syariah', Perdata: 'Perdata', Pidana: 'Pidana', 'Tata Negara': 'Tata Negara', Bisnis: 'Bisnis/Kontrak' };
  /* ===== 2. PENYIMPANAN (localStorage) dan state aplikasi ===== */

  const store = {    
get(k, d) {
      try {
        return JSON.parse(localStorage.getItem(k)) ?? d
      } catch {
        return d
      }
    }, set(k, v) {
      try {
        localStorage.setItem(k, v)
      } catch {
        toast('Penyimpanan browser tidak tersedia')
      }
    }  
};

  const read = () => {
    const v = store.get('lex-saved', []);
    return new Set(Array.isArray(v) ? v : [])
  };

  const state = { q: '', cat: 'Semua', letter: '', saved: false, marks: read(), law: '', first: '', jump: false, pick: false };

  const q = $('#q'), dialog = $('#detail');
  /* ===== 3. NOTIFIKASI. Angka 2200 = lama tampil (milidetik) ===== */

  let timer;
  const toastEl = $('#toast');

  function toast(msg) {
    const t = toastEl;
    // Saat sheet terbuka, toast ikut di dalamnya agar terbaca screen reader
    (dialog.open ? dialog : document.body).append(t);
    t.textContent = msg;
    t.hidePopover?.();
    t.showPopover?.();
    clearTimeout(timer);
    timer = setTimeout(() => t.hidePopover?.(), 2200)
  }

  /* ===== 4. PENCARIAN. Skor lebih besar tampil lebih dulu ===== */

  const norm = s => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '');
  // Jarak edit, untuk menoleransi salah ketik

  function distance(a, b) {
    let row = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++)next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
      row = next
    }
    return row[b.length]
  }

  function score(t, query) {

    const name = norm(t.name), alias = norm(t.alias), all = norm([t.name, t.alias, t.summary, t.def, ...t.examples, CATS[t.cat]].join(' '));

    if (name.startsWith(query)) return 5;

    if (name.includes(query)) return 4;

    if (alias.includes(query)) return 3;

    if (query.split(/\s+/).every(w => all.includes(w))) return 2;

    return query.length > 3 && [name, ...name.split(' ')].some(w => distance(query, w) <= (query.length > 6 ? 2 : 1)) ? 1 : 0;

  }
  /* ===== 5. TAMPILAN: chip, indeks, kartu, status kosong ===== */

  const markButton = t => {
    const on = state.marks.has(t.id);
    return `<button class="mark" data-mark="${t.id}" aria-pressed="${on}" aria-label="Simpan ${t.name}">${on ? '★' : '☆'}</button>`
  };

  function render() {

    const query = norm(state.q.trim());

    const base = terms.filter(t => (!state.saved || state.marks.has(t.id)) && (state.cat === 'Semua' || t.cat === state.cat) && (!state.law || t.basis.some(r => lawKeys(r).includes(state.law))));

    let list = base.filter(t => !state.letter || t.name[0] === state.letter);

    if (query) list = list.map(t => [t, score(t, query)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]);

    $('#chips').innerHTML = Object.entries(CATS).map(([k, v]) => `<button data-cat="${k}" aria-pressed="${k === state.cat}">${v}</button>`).join('');

    $('#az').innerHTML = ['', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l => `<button data-letter="${l}" aria-pressed="${l === state.letter}" ${l && !base.some(t => t.name[0] === l) ? 'disabled' : ''}>${l || 'Semua'}</button>`).join('');

    $('#grid').innerHTML = list.map(t => `<li class="card"><h2><button class="open" data-open="${t.id}">${t.name}</button></h2>${markButton(t)}<span class="cat">${CATS[t.cat]}</span><p class="snip">${t.summary}</p></li>`).join('');

    $('#status').textContent = `${list.length} istilah${state.saved ? ' tersimpan' : ''}`;

    $('#law').hidden = !state.law;
    $('#law').textContent = `Dasar hukum: ${state.law} ✕`;
    $('#law').setAttribute('aria-label', `Hapus filter dasar hukum ${state.law}`);
    $('#lock').hidden = !state.first;
    $('#lock').textContent = state.first ? `Banding: ${byId(state.first).name} ✕` : '';

    $('#count').textContent = state.marks.size;

    $('#empty').hidden = list.length > 0;

    $('#empty p').textContent = state.saved && !state.marks.size ? 'Belum ada istilah tersimpan. Tekan ☆ pada kartu untuk menyimpannya.' : 'Tidak ada istilah yang cocok. Coba kata lain atau ubah filter.';

    $('#clear').hidden = !state.saved || !state.marks.size;

    $('#clear').textContent = 'Hapus semua';

    

    $('#tab-saved').setAttribute('aria-pressed', state.saved);

  }

  /* ===== 6. SHEET DETAIL. Ubah urutan bagian bacaan di sini ===== */

  const current = () => terms.find(t => location.hash === `#istilah/${t.id}`);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let closing, lastId;

  // Tutup dengan animasi. Durasi 180 harus sama dengan --t di style.css
  function closeSheet() {
    if (!dialog.open || closing) return;
    dialog.classList.add('closing');
    closing = setTimeout(finishClose, reduced.matches ? 0 : 180);
  }

  function finishClose() {
    clearTimeout(closing);
    closing = null;
    dialog.classList.remove('closing');
    dialog.close();
  }

  function showDetail() {
    const t = current();
    if (!t) return closeSheet();
    clearTimeout(closing);
    closing = null;
    dialog.classList.remove('closing');
    lastId = t.id;
    const on = state.marks.has(t.id);
    const saved = readHl()[t.id] || [];
    const paras = t.def.split('\n\n');
    const cores = t.highlights || [sentences(paras[0])[0]];
    const locked = state.first && state.first !== t.id ? byId(state.first) : null;
    dialog.classList.remove('wide');
    const section = (title, body) => `<section><h3>${title}</h3>${body}</section>`;
    const related = t.related.map(n => terms.find(x => x.name === n)).filter(Boolean)
      .map(x => `<button class="btn" data-open="${x.id}">${x.name}</button>`).join('');

    dialog.innerHTML = `<header class="bar">
      <button class="btn" data-action="close" autofocus>← Kembali</button>
      <button class="btn push" data-mark="${t.id}" aria-pressed="${on}">${on ? 'Tersimpan' : 'Simpan'}</button>
      <button class="btn" data-action="share">Bagikan</button>
    </header>
    <article class="sheet${showCore ? ' show-core' : ''}${marking ? ' marking' : ''}">
      <p class="cat">${CATS[t.cat]}</p>
      <h2 id="d-title" tabindex="-1">${t.name}</h2>
      <p class="cat" lang="mul">${t.alias}</p>
      <p id="d-summary" class="lead">${t.summary}</p>
      <div class="actions">
        <button class="btn" data-action="compare">${locked ? `Bandingkan dengan ${locked.name}` : state.first === t.id ? 'Pilih pembanding' : 'Bandingkan'}</button>
        <button class="btn" data-action="core" aria-pressed="${showCore}">Stabilo inti</button>
        <button class="btn" data-action="marking" aria-pressed="${marking}">Tandai sendiri</button>
        <button class="btn" data-action="wipe">Bersihkan stabilo</button>
      </div>
      <div class="picker" hidden></div>
      ${section('Definisi dan catatan doktrinal', paras.map(p => `<p>${paint(p, cores, saved)}</p>`).join(''))}
      ${section('Contoh penerapan', `<ol>${t.examples.map(x => `<li>${paint(x, [], saved)}</li>`).join('')}</ol>`)}
      ${section('Dasar hukum dan rujukan', `<ul class="ref">${t.basis.map(lawItem).join('')}</ul>`)}
      ${related ? section('Istilah terkait', `<div class="actions">${related}</div>`) : ''}
      <div class="actions"><button class="btn" data-action="copy">Salin definisi</button></div>
    </article>`;

    const wasOpen = dialog.open;
    if (!wasOpen) dialog.showModal();
    else dialog.querySelector('h2').focus({ preventScroll: true });
    dialog.querySelector('.sheet').scrollTop = 0;
    dialog.scrollTop = 0;
    if (state.pick) {
      state.pick = false;
      showPicker(t);
    }
  }

  /* ===== 6B. DASAR HUKUM, BANDINGKAN, STABILO ===== */

  // Kunci regulasi: pasal diabaikan agar satu peraturan terkelompok
  const LAW = /KHES|KUH Perdata|UUD 1945|QS [A-Za-z-]+|Fatwa (?:DSN-)?MUI [\w/-]+|Putusan MK [\w/-]+|UU \d+\/\d{4}/g;
  const lawKeys = ref => ref.match(LAW) || [ref];
  const byId = id => terms.find(x => x.id === id);

  const lawItem = ref => ref.split('; ').map(part => {
    const [main, ...rest] = lawKeys(part);
    const chips = rest.map(k => `<button class="btn" data-law="${k}">Juga: ${k}</button>`).join('');
    return `<li><button class="link" data-law="${main}" title="Tampilkan istilah dengan rujukan ${main}">${part}</button> ${chips}</li>`;
  }).join('');

  // Stabilo manual: localStorage "lex-hl" = { idIstilah: [kalimat, ...] }
  const readHl = () => {
    const v = store.get('lex-hl', {});
    return v && typeof v === 'object' ? v : {};
  };
  const sentences = text => text.split(/(?<=[.!?])(?<!\b(?:v|[Nn]o|Rp|dll|dkk)\.)\s+(?=[A-Z])/);
  let showCore = false, marking = false;

  // cores = frasa inti yang dibungkus <mark>; saved = kalimat yang ditandai pengguna
  function paint(text, cores, saved) {
    return sentences(text).map(s => {
      const html = cores.reduce((out, c) => out.replace(c, `<mark>${c}</mark>`), s);
      const on = saved.includes(s);
      const attrs = marking ? ` role="button" tabindex="0" aria-pressed="${on}"` : '';
      return `<span class="s${on ? ' on' : ''}" data-s${attrs}>${html}</span>`;
    }).join(' ');
  }

  function toggleSentence(el) {
    const t = current(), all = readHl(), set = new Set(all[t.id]);
    const on = el.classList.toggle('on');
    set[on ? 'add' : 'delete'](el.textContent);
    all[t.id] = [...set];
    el.setAttribute('aria-pressed', on);
    store.set('lex-hl', JSON.stringify(all));
  }

  const barSize = new ResizeObserver(([e]) => dialog.style.setProperty('--bar-h', `${e.target.offsetHeight}px`));

  function showCompare(a, b) {
    state.first = ''; // kunci sudah terpakai, tombol #lock ikut hilang
    render();
    const name = t => `<span class="sr">${t.name}: </span>`;
    const row = (title, get) => `<section><h3>${title}</h3><div class="pair">${[a, b].map(t => `<div>${name(t)}${get(t)}</div>`).join('')}</div></section>`;
    const list = items => `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
    dialog.classList.add('wide');
    dialog.innerHTML = `<header class="bar"><button class="btn" data-action="detail" autofocus>← Kembali</button>
      <button class="btn push" data-action="close">Selesai membandingkan</button></header>
      <article class="sheet cmp" data-side="0">
        <h2 id="d-title" tabindex="-1">${a.name} dan ${b.name}</h2>
        <div class="seg" role="group" aria-label="Istilah yang ditampilkan">${[a, b].map((t, i) => `<button data-side="${i}" aria-pressed="${!i}">${t.name}</button>`).join('')}</div>
        <div class="pair heads" aria-hidden="true"><strong>${a.name}</strong><strong>${b.name}</strong></div>
        ${row('Kategori dan padanan', t => `<p>${CATS[t.cat]}</p><p lang="mul">${t.alias}</p>`)}
        ${row('Ringkasan', t => `<p>${t.summary}</p>`)}
        ${row('Definisi', t => t.def.split('\n\n').map(p => `<p>${p}</p>`).join(''))}
        ${row('Contoh penerapan', t => list(t.examples))}
        ${row('Dasar hukum', t => list(t.basis))}
      </article>`;
    barSize.disconnect();
    barSize.observe(dialog.querySelector('.bar'));
    dialog.scrollTop = 0;
    dialog.querySelector('h2').focus({ preventScroll: true });
  }

  function showPicker(a) {
    const near = a.related.map(n => terms.find(x => x.name === n)).filter(Boolean);
    const box = dialog.querySelector('.picker');
    box.hidden = false;
    box.innerHTML = `<p><b>${a.name}</b> dikunci. Pilih istilah kedua.</p>
      <div class="actions">${near.map(x => `<button class="btn" data-cmp="${x.id}">${x.name}</button>`).join('')}</div>
      <label>Atau pilih dari daftar <select><option value="">Pilih istilah</option>${terms.filter(x => x !== a).map(x => `<option value="${x.id}">${x.name}</option>`).join('')}</select></label>
      <button class="btn" data-action="unlock">Batal</button>`;
    box.querySelector('select').onchange = e => e.target.value && showCompare(a, byId(e.target.value));
    box.querySelector('button, select').focus();
  }

  // Menangani tombol fitur baru. Mengembalikan true bila sudah ditangani
  function extraClick(b) {
    const { law, cmp, side, action } = b.dataset, t = current();
    if (law) {
      Object.assign(state, { law, q: '', cat: 'Semua', letter: '', saved: false, jump: true });
      q.value = '';
      render();
      if (dialog.open) {
        showPage('kamus');
        closeSheet();
      } else {
        goTo('kamus');
        state.jump = false;
        $('#az').scrollIntoView();
        $('#law').focus({ preventScroll: true });
      }
    } else if (cmp) showCompare(byId(state.first), byId(cmp));
    else if (side) {
      b.closest('.cmp').dataset.side = side;
      b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    } else if (action === 'compare') {
      if (state.first && state.first !== t.id) showCompare(byId(state.first), t);
      else {
        state.first = t.id;
        render();
        showPicker(t);
      }
    } else if (action === 'detail') showDetail();
    else if (action === 'unlock') {
      state.first = '';
      render();
      showDetail();
    } else if (action === 'core') {
      showCore = !showCore;
      dialog.querySelector('.sheet').classList.toggle('show-core', showCore);
      b.setAttribute('aria-pressed', showCore);
    } else if (action === 'marking') {
      marking = !marking;
      b.setAttribute('aria-pressed', marking);
      dialog.querySelector('.sheet').classList.toggle('marking', marking);
      dialog.querySelectorAll('[data-s]').forEach(el => {
        if (!marking) return ['role', 'tabindex', 'aria-pressed'].forEach(a => el.removeAttribute(a));
        el.setAttribute('role', 'button');
        el.tabIndex = 0;
        el.setAttribute('aria-pressed', el.classList.contains('on'));
      });
    } else if (action === 'wipe') {
      const all = readHl();
      delete all[t.id];
      store.set('lex-hl', JSON.stringify(all));
      dialog.querySelectorAll('[data-s].on').forEach(el => {
        el.classList.remove('on');
        if (marking) el.setAttribute('aria-pressed', false);
      });
      toast('Stabilo istilah ini dibersihkan');
    } else return false;
    return true;
  }

  /* ===== 6C. HALAMAN, KONSULTASI, CONTACT ===== */

  const CONTACT_EMAIL = ''; // isi email publik di sini agar tombol "Kirim lewat email" muncul
  const PAGES = ['home', 'kamus', 'konsultasi', 'contact'];
  let page = '';

  function showPage(name) {
    if (name === page) return;
    page = name;
    PAGES.forEach(p => $(`#view-${p}`).hidden = p !== name);
    document.querySelectorAll('.menu a').forEach(a =>
      a.hash === `#${name}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    scrollTo(0, 0);
  }

  function goTo(name) {
    if (location.hash !== `#${name}`) history.pushState(null, '', `#${name}`);
    showPage(name);
  }

  function route() {
    const h = location.hash.slice(1);
    if (PAGES.includes(h) || !h) showPage(h || 'home');
    else if (!page) showPage('kamus'); // tautan langsung #istilah/<id>
    showDetail();
  }

  // Konsultasi: hanya mencocokkan kata dengan isi terms.js, tidak membuat jawaban baru
  const STOP = new Set('saya aku kami kita anda dia mereka yang dan atau di ke dari pada untuk dengan tanpa oleh ini itu tidak belum sudah telah akan bisa dapat harus ada adalah jika kalau karena agar lalu juga tetapi tapi namun apa apakah bagaimana mengapa siapa kapan cara masalah hukum orang pihak sebagai dalam secara lebih sangat hanya sebuah seorang punya ingin mau minta mohon tolong'.split(' '));
  const stem = w => {
    let s = w.replace(/(nya|lah|kah)$/, '');
    if (s.length > 5) s = s.replace(/^(meng|meny|mem|men|me|ber|ter|di)/, '').replace(/(kan|an)$/, '');
    return s;
  };
  const words = text => [...new Set((norm(text).match(/[a-z0-9]+/g) || []).filter(w => w.length > 1 && !STOP.has(w)).map(stem))];
  const index = terms.map(t => ({
    t,
    phrases: [t.name, ...t.alias.split(',')].map(p => norm(p).trim()).filter(p => /^[a-z]/.test(p)),
    fields: [[t.name, 4], [t.alias, 3], [t.summary, 2], [[t.def, ...t.examples, ...t.basis].join(' '), 1]].map(([x, w]) => [new Set(words(x)), w])
  }));

  function consult(text) {
    const asked = words(text), plain = ` ${(norm(text).match(/[a-z0-9]+/g) || []).join(' ')} `;
    // Kata yang muncul di lebih dari 6 istilah terlalu umum untuk dihitung
    const useful = asked.filter(w => index.filter(e => e.fields.some(f => f[0].has(w))).length <= 6);
    return index.map(e => {
      const direct = e.phrases.some(p => plain.includes(` ${p} `));
      let score = direct ? 8 : 0, hits = 0;
      useful.forEach(w => {
        const field = e.fields.find(f => f[0].has(w));
        if (field) { score += field[1]; hits++; }
      });
      // AMBANG: sebut istilahnya, atau minimal 2 kata cocok (>= 30% isi kasus) dan skor >= 4
      const pass = direct || (hits >= 2 && score >= 4 && hits / asked.length >= 0.3);
      return { t: e.t, score: pass ? score : 0 };
    }).filter(x => x.score).sort((a, b) => b.score - a.score).slice(0, 3).map(x => x.t);
  }

  $('#ask').onsubmit = e => {
    e.preventDefault();
    const found = consult($('#case').value);
    $('#answer').innerHTML = found.length
      ? `<p>${found.length} istilah yang mungkin terkait. Ini rujukan kamus, bukan nasihat hukum atas kasus Anda.</p>` +
        found.map(t => `<article class="card"><h2>${t.name}</h2><p>${t.def.split('\n\n')[0]}</p>
          <p><b>Contoh:</b> ${t.examples[0]}</p><ul class="ref">${t.basis.map(lawItem).join('')}</ul>
          <div class="actions"><button class="btn" data-open="${t.id}">Buka detail</button><button class="btn" data-pick="${t.id}">Bandingkan</button></div></article>`).join('')
      : `<p><b>Materi ini belum tersedia di kamus lokal.</b> Coba sebutkan kata kunci yang ada, misalnya:</p>
         <div class="actions">${['Wanprestasi', 'Murabahah', 'Perbuatan Melawan Hukum', 'Fidusia', 'Klausula Baku'].map(k => `<button class="btn" data-key="${k}">${k}</button>`).join('')}</div>`;
  };

  // Saran: tersimpan di localStorage "lex-feedback", tidak terkirim otomatis
  const readNotes = () => {
    const v = store.get('lex-feedback', []);
    return Array.isArray(v) ? v : [];
  };
  const summary = () => readNotes().map(n => `${n.date} | ${n.name || 'Anonim'}\n${n.text}`).join('\n\n');

  function drawNotes() {
    const notes = readNotes();
    $('#notes').replaceChildren(...notes.map(n => {
      const li = document.createElement('li');
      li.textContent = `${n.date}, ${n.name || 'Anonim'}: ${n.text}`;
      return li;
    }));
    $('#note-tools').hidden = !notes.length;
    $('#mail').hidden = !CONTACT_EMAIL;
  }

  $('#feedback').onsubmit = e => {
    e.preventDefault();
    const text = $('#note').value.trim();
    if (text.length < 10) return toast('Saran minimal 10 karakter');
    const note = { date: new Date().toLocaleDateString('id-ID'), name: $('#sender').value.trim(), text };
    store.set('lex-feedback', JSON.stringify([note, ...readNotes()].slice(0, 50)));
    e.target.reset();
    drawNotes();
    toast('Saran disimpan di perangkat ini');
  };
  $('#copy-notes').onclick = () => copy(summary(), 'Ringkasan disalin');
  $('#save-notes').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([summary()], { type: 'text/plain' }));
    a.download = 'saran-lexglass.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('#mail').onclick = () => location.href = `mailto:${CONTACT_EMAIL}?subject=Saran%20LexGlass&body=${encodeURIComponent(summary().slice(0, 1500))}`;
  $('#drop-notes').onclick = () => {
    store.set('lex-feedback', '[]');
    drawNotes();
    toast('Riwayat saran dihapus');
  };
  $('#qris').onerror = () => {
    $('#qris').hidden = true;
    $('#qris-empty').hidden = false;
  };
  $('#qris').src = 'assets/qris.png';
  $('.menu a[href="#kamus"]').onclick = () => { state.saved = false; render(); };

  /* ===== 7. SALIN, BAGIKAN, SIMPAN ===== */

  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      toast(message)
    } catch {
      toast('Gagal menyalin. Salin secara manual.')
    }
  }

  async function share(t) {

    if (!navigator.share) return copy(location.href, 'Tautan disalin');

    try {
      await navigator.share({ title: t.name, url: location.href })
    } catch (e) {
      if (e.name !== 'AbortError') copy(location.href, 'Tautan disalin')
    }

  }

  function save() {
    store.set('lex-saved', JSON.stringify([...state.marks]));
    render()
  }

  /* ===== 8. KLIK TOMBOL dan SHORTCUT KEYBOARD ===== */

  document.addEventListener('click', e => {

    const sentence = marking && e.target.closest('[data-s]');
    if (sentence) return toggleSentence(sentence);

    const b = e.target.closest('button');

    if (!b) {
      // Klik di luar kotak sheet (backdrop) menutup sheet
      const r = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) closeSheet();
      return
    }

    const { open, mark, cat, letter, action } = b.dataset;

    if (b.dataset.key) {
      $('#case').value = b.dataset.key;
      return $('#ask').requestSubmit();
    }
    if (b.dataset.pick) {
      state.first = b.dataset.pick;
      state.pick = true;
      render();
      location.hash = `istilah/${b.dataset.pick}`;
      return;
    }
    if (extraClick(b)) return;

    if (open) location.hash = `istilah/${open}`;
    else if (mark) {

      const added = !state.marks.delete(mark);
      if (added) state.marks.add(mark);

      const inDialog = dialog.contains(b);
      save();
      toast(added ? 'Istilah disimpan' : 'Dihapus dari simpanan');

      if (inDialog) {
        b.setAttribute('aria-pressed', added);
        b.textContent = added ? 'Tersimpan' : 'Simpan'
      }
      else (document.querySelector(`[data-mark="${mark}"]`) || $('#tab-saved')).focus();

    }
    else if (cat !== undefined) {
      state.cat = cat;
      state.letter = '';
      render();
      $(`[data-cat="${cat}"]`).focus()
    }
    else if (letter !== undefined) {
      state.letter = letter;
      render();
      $(`[data-letter="${letter}"]`).focus()
    }
    else if (action === 'close') closeSheet();
    else if (action === 'copy') {
      const t = current();
      copy(`${t.name}: ${t.def} (${t.basis.join('; ')})`, 'Definisi disalin')
    }
    else if (action === 'share') share(current());

  });

  $('#law').onclick = () => {
    state.law = '';
    render();
    q.focus({ preventScroll: true });
  };
  $('#lock').onclick = () => {
    state.first = '';
    render();
  };

  $('#tab-saved').onclick = () => {
    Object.assign(state, { saved: true, law: '', cat: 'Semua', letter: '', q: '' });
    q.value = '';
    render();
    goTo('kamus');
  };

  $('#reset').onclick = () => {
    Object.assign(state, { saved: false, law: '', cat: 'Semua', letter: '', q: '' });
    q.value = '';
    render();
    q.focus()
  };

  $('#clear').onclick = e => {

    if (e.target.textContent === 'Hapus semua') {
      e.target.textContent = 'Tekan lagi untuk menghapus';
      return
    }

    state.marks.clear();
    save();
    toast('Semua simpanan dihapus');

  };

  q.oninput = () => {
    state.q = q.value;
    state.letter = '';
    render()
  };

  document.addEventListener('keydown', e => {
    if (marking && (e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-s]')) {
      e.preventDefault();
      toggleSentence(e.target);
    }


    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog.open) finishClose();
      goTo('kamus');
      q.focus();
      q.select()
    }

  });

  // Esc: batalkan penutupan instan agar animasi sempat jalan
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    closeSheet();
  });

  dialog.addEventListener('close', () => {
    // Event close bersifat asinkron: abaikan bila sheet sudah dibuka lagi
    if (dialog.open) return;
    if (current()) history.replaceState(null, '', `#${page}`);
    if (state.jump) {
      state.jump = false;
      $('#az').scrollIntoView();
      return $('#law').focus({ preventScroll: true });
    }
    // Kembalikan fokus ke kartu tanpa menggeser posisi daftar
    if (document.activeElement === document.body) $(`.open[data-open="${lastId}"]`)?.focus({ preventScroll: true });
  });

  addEventListener('hashchange', route);

  addEventListener('storage', () => {
    state.marks = read();
    render()
  });

  /* ===== 9. TEMA terang/gelap, lalu aplikasi dijalankan ===== */

  const media = matchMedia('(prefers-color-scheme: dark)'), root = document.documentElement;

  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : media.matches;

  const label = () => {
    $('#theme').textContent = isDark() ? 'Mode terang' : 'Mode gelap'
  };

  $('#theme').onclick = () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    store.set('lex-theme', root.dataset.theme);
    label()
  };

  media.addEventListener('change', label);

  label();
  render();
  drawNotes();
  route();

})();
