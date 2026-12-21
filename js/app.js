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

  const state = { q: '', cat: 'Semua', letter: '', saved: false, marks: read() };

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

    const base = terms.filter(t => (!state.saved || state.marks.has(t.id)) && (state.cat === 'Semua' || t.cat === state.cat));

    let list = base.filter(t => !state.letter || t.name[0] === state.letter);

    if (query) list = list.map(t => [t, score(t, query)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]);

    $('#chips').innerHTML = Object.entries(CATS).map(([k, v]) => `<button data-cat="${k}" aria-pressed="${k === state.cat}">${v}</button>`).join('');

    $('#az').innerHTML = ['', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l => `<button data-letter="${l}" aria-pressed="${l === state.letter}" ${l && !base.some(t => t.name[0] === l) ? 'disabled' : ''}>${l || 'Semua'}</button>`).join('');

    $('#grid').innerHTML = list.map(t => `<li class="card"><h2><button class="open" data-open="${t.id}">${t.name}</button></h2>${markButton(t)}<span class="cat">${CATS[t.cat]}</span><p class="snip">${t.summary}</p></li>`).join('');

    $('#status').textContent = `${list.length} istilah${state.saved ? ' tersimpan' : ''}`;

    $('#count').textContent = state.marks.size;

    $('#empty').hidden = list.length > 0;

    $('#empty p').textContent = state.saved && !state.marks.size ? 'Belum ada istilah tersimpan. Tekan ☆ pada kartu untuk menyimpannya.' : 'Tidak ada istilah yang cocok. Coba kata lain atau ubah filter.';

    $('#clear').hidden = !state.saved || !state.marks.size;

    $('#clear').textContent = 'Hapus semua';

    $('#tab-all').setAttribute('aria-pressed', !state.saved);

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
    const section = (title, body) => `<section><h3>${title}</h3>${body}</section>`;
    const related = t.related.map(n => terms.find(x => x.name === n)).filter(Boolean)
      .map(x => `<button class="btn" data-open="${x.id}">${x.name}</button>`).join('');

    dialog.innerHTML = `<header class="bar">
      <button class="btn" data-action="close" autofocus>← Kembali</button>
      <button class="btn push" data-mark="${t.id}" aria-pressed="${on}">${on ? 'Tersimpan' : 'Simpan'}</button>
      <button class="btn" data-action="share">Bagikan</button>
    </header>
    <article class="sheet">
      <p class="cat">${CATS[t.cat]}</p>
      <h2 id="d-title" tabindex="-1">${t.name}</h2>
      <p class="cat" lang="mul">${t.alias}</p>
      <p id="d-summary" class="lead">${t.summary}</p>
      ${section('Definisi dan catatan doktrinal', t.def.split('\n\n').map(p => `<p>${p}</p>`).join(''))}
      ${section('Contoh penerapan', `<ol>${t.examples.map(x => `<li>${x}</li>`).join('')}</ol>`)}
      ${section('Dasar hukum dan rujukan', `<ul class="ref">${t.basis.map(x => `<li>${x}</li>`).join('')}</ul>`)}
      ${related ? section('Istilah terkait', `<div class="actions">${related}</div>`) : ''}
      <div class="actions"><button class="btn" data-action="copy">Salin definisi</button></div>
    </article>`;

    const wasOpen = dialog.open;
    if (!wasOpen) dialog.showModal();
    else dialog.querySelector('h2').focus({ preventScroll: true });
    dialog.querySelector('.sheet').scrollTop = 0;
    dialog.scrollTop = 0;
  }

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

    const b = e.target.closest('button');

    if (!b) {
      // Klik di luar kotak sheet (backdrop) menutup sheet
      const r = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) closeSheet();
      return
    }

    const { open, mark, cat, letter, action } = b.dataset;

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

  $('#tab-all').onclick = () => {
    state.saved = false;
    render()
  };

  $('#tab-saved').onclick = () => {
    Object.assign(state, { saved: true, cat: 'Semua', letter: '', q: '' });
    q.value = '';
    render()
  };

  $('#reset').onclick = () => {
    Object.assign(state, { saved: false, cat: 'Semua', letter: '', q: '' });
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

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog.open) finishClose();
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
    if (current()) history.replaceState(null, '', location.pathname + location.search);
    // Kembalikan fokus ke kartu tanpa menggeser posisi daftar
    if (document.activeElement === document.body) $(`.open[data-open="${lastId}"]`)?.focus({ preventScroll: true });
  });

  addEventListener('hashchange', showDetail);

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
  showDetail();

})();
