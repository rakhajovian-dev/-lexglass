(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let DATA=[],bm=new Set(ls.get('kh_bm',[])),known=new Set(ls.get('kh_known',[])),st={q:'',cat:'',chip:'',view:'kamus'},sp=null;
const LATIN=/\b(lex|ius|jus|pacta|nulla|res|bona|ne bis|audi|actori|in dubio|ultra|erga|de facto|de jure|nemo|ex |pro |in )\b/i;
const CHIPS=[['Asas Latin',e=>LATIN.test(e.istilah)],['Akad & Syariah',e=>e.kategori==='Hukum Ekonomi Syariah'],['Pidana',e=>e.kategori==='Hukum Pidana'],['Perdata',e=>e.kategori==='Hukum Perdata'],['HAN',e=>e.kategori==='Hukum Administrasi Negara']];
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('s');setTimeout(()=>t.classList.remove('s'),1800)};
const copy=async t=>{try{await navigator.clipboard.writeText(t);toast('Disalin ✓')}catch(e){toast('Gagal menyalin')}};
const sub=(n,h)=>{let i=0;for(const c of h){if(c===n[i])i++;if(i===n.length)return true}return false};
function score(e,q){if(!q)return 1;const t=e.istilah.toLowerCase(),a=e.arti.toLowerCase(),d=e.dasar_hukum.toLowerCase();let s=0;
 for(const w of q.split(/\s+/)){let p=0;if(t===w)p=120;else if(t.startsWith(w))p=90;else if(t.includes(w))p=70;else if(d.includes(w))p=35;else if(a.includes(w))p=25;else if(w.length>3&&sub(w,t))p=15;if(!p)return 0;s+=p}return s}
function list(){const q=st.q.toLowerCase().trim(),ch=CHIPS.find(c=>c[0]===st.chip);
 return DATA.filter(e=>(!st.cat||e.kategori===st.cat)&&(!ch||ch[1](e))&&(st.view!=='bookmark'||bm.has(e.id))).map(e=>[e,score(e,q)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
function render(){const L=list();$('#info').textContent=L.length+' istilah'+(DATA.length?'':' — data belum termuat (cek js/data/batch-XX.js)');
 $('#grid').innerHTML=!DATA.length?'<div class="empty glass"><h3>Data istilah belum termuat</h3><p>Unggah <code>batch-01.js</code> sampai <code>batch-05.js</code> ke folder <code>js/data/</code> di repo, lalu muat ulang halaman (hard refresh).</p></div>':L.slice(0,200).map(e=>`<article class="card glass" data-id="${e.id}"><button class="bm" data-b="${e.id}" aria-label="Bookmark">${bm.has(e.id)?'🔖':'🏷'}</button><span class="tag">${esc(e.kategori)}</span><h3>${esc(e.istilah)}</h3><p>${esc(e.arti)}</p></article>`).join('');
 const n=DATA.length,p=n?Math.round(new Set([...bm,...known]).size/n*100):0;$('#pct').textContent=p+'%';$('#bar').style.width=p+'%';$('#count').textContent=n}
function open(id){const e=DATA.find(x=>x.id==id);if(!e)return;$('#dT').textContent=e.istilah;
 $('#dB').innerHTML=`<span class="tag">${esc(e.kategori)}</span><h4>Arti</h4><p>${esc(e.arti)}</p><h4>Dasar Hukum</h4><p>${esc(e.dasar_hukum)}</p><h4>Contoh Kasus</h4><p>${esc(e.contoh_kasus)}</p><div class="row" style="margin-top:14px"><button id="cp">Salin</button></div>`;
 $('#cp').onclick=()=>copy(`${e.istilah} (${e.kategori})\n${e.arti}\nDasar hukum: ${e.dasar_hukum}\nContoh: ${e.contoh_kasus}`);$('#dDetail').showModal()}
function spot(r){if(!DATA.length){$('#spT').textContent='—';$('#spA').textContent='Belum ada data.';return}
 sp=r?DATA[Math.random()*DATA.length|0]:DATA[Math.floor(Date.now()/864e5)%DATA.length];$('#spT').textContent=sp.istilah;$('#spA').textContent=sp.arti}
let deck=[],fi=0,flip=false;
function fshow(){const e=deck[fi];if(!e){$('#card').textContent='Data kosong';return}$('#fN').textContent=`Kartu ${fi+1}/${deck.length}`;
 $('#card').innerHTML=flip?`<div><b>${esc(e.arti)}</b><p class="muted">${esc(e.dasar_hukum)}</p></div>`:`<h2>${esc(e.istilah)}</h2>`}
function fnext(k){const e=deck[fi];if(!e)return;k?known.add(e.id):known.delete(e.id);ls.set('kh_known',[...known]);fi=(fi+1)%deck.length;flip=false;fshow();render()}
function pills(){$$('.pn').forEach(n=>{const a=n.querySelector('.on'),p=n.querySelector('.pill');if(!a||!p||!a.offsetWidth)return;p.style.width=a.offsetWidth+'px';p.style.height=a.offsetHeight+'px';p.style.transform=`translate(${a.offsetLeft}px,${a.offsetTop}px)`})}
function view(v){st.view=v;$$('[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===v));pills();
 if(v==='flash'){deck=DATA.slice().sort(()=>Math.random()-.5);fi=0;flip=false;fshow();$('#dFlash').showModal();return}
 if(v==='donasi'){$('#dQris').showModal();return}
 if(v==='kategori'){$('#cat').focus();$('#cat').showPicker?.()}render()}
function init(){DATA=KAMUS.all();
 $('#cat').innerHTML='<option value="">Semua kategori</option>'+KAMUS.CATS.map(c=>`<option>${esc(c)}</option>`).join('');
 $('#fk').innerHTML=KAMUS.CATS.map(c=>`<option>${esc(c)}</option>`).join('');
 $('#chips').innerHTML=CHIPS.map(c=>`<button data-c="${c[0]}">${c[0]}</button>`).join('');
 spot(false);render()}
$('#q').oninput=e=>{st.q=e.target.value;render()};$('#cat').onchange=e=>{st.cat=e.target.value;render()};
$('#chips').onclick=e=>{const c=e.target.dataset.c;if(!c)return;st.chip=st.chip===c?'':c;$$('#chips button').forEach(b=>b.classList.toggle('on',b.dataset.c===st.chip));render()};
$('#grid').onclick=e=>{const b=e.target.closest('[data-b]');if(b){const id=+b.dataset.b;bm.has(id)?bm.delete(id):bm.add(id);ls.set('kh_bm',[...bm]);render();return}const c=e.target.closest('.card');if(c)open(c.dataset.id)};
$$('[data-v]').forEach(b=>b.onclick=()=>view(b.dataset.v));
$$('.x').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
$('#dFlash').addEventListener('close',()=>{if(st.view==='flash')view('kamus')});$('#dQris').addEventListener('close',()=>{if(st.view==='donasi')view('kamus')});
$('#spR').onclick=()=>spot(true);$('#spC').onclick=()=>sp&&copy(`${sp.istilah}: ${sp.arti}`);$('#spO').onclick=()=>sp&&open(sp.id);
$('#qs').onclick=()=>$('#q').focus();$('#ft').onclick=e=>{e.preventDefault();$('#dQris').showModal()};
document.addEventListener('keydown',e=>{const t=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);if((e.key==='/'&&!t)||(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))){e.preventDefault();$('#q').focus()}});
const themes=['ocean','mist'],t0=ls.get('kh_theme','ocean');document.documentElement.dataset.theme=themes.includes(t0)?t0:'ocean';
$('#theme').onclick=()=>{const h=document.documentElement,n=themes[(themes.indexOf(h.dataset.theme)+1)%2];h.dataset.theme=n;ls.set('kh_theme',n);toast('Mode: '+n)};
$('#card').onclick=$('#fFlip').onclick=()=>{flip=!flip;fshow()};$('#fYes').onclick=()=>fnext(1);$('#fNo').onclick=()=>fnext(0);
$('#qimg').onerror=()=>{$('#qimg').hidden=true;$('#qph').hidden=false};
$('#qz').onclick=()=>$('#qbox').classList.toggle('z');$('#qc').onclick=()=>copy('Support Kamus Hukum - Nabil Rakha Haidar');
$('#dataBtn').onclick=()=>$('#dData').showModal();
$('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(DATA,null,2)],{type:'application/json'}));a.download='kamus-hukum.json';a.click()};
$('#im').onchange=async e=>{const f=e.target.files[0];if(!f)return;let j;
 try{j=JSON.parse(await f.text())}catch(x){$('#imMsg').textContent='JSON rusak. Data lama tidak diubah.';return}
 const v=KAMUS.validate(j);if(!v.ok){$('#imMsg').textContent=v.error+' Data lama tidak diubah.';return}
 if(!confirm(`Tambahkan ${j.length} entri? Istilah yang sudah ada akan dilewati (tidak ditimpa).`))return;
 const n=KAMUS.addCustom(j);$('#imMsg').textContent=`${n} istilah baru ditambahkan, ${j.length-n} duplikat dilewati.`;init()};
$('#fs').onclick=()=>{const o={istilah:$('#fi').value,kategori:$('#fk').value,arti:$('#fa').value,dasar_hukum:$('#fd').value,contoh_kasus:$('#fc').value};
 if(!KAMUS.validate([o]).ok){toast('Lengkapi semua kolom');return}
 toast(KAMUS.addCustom([o])?'Tersimpan ✓':'Istilah sudah ada');['#fi','#fa','#fd','#fc'].forEach(s=>$(s).value='');init()};
init();pills();addEventListener('resize',pills);addEventListener('load',pills);
})();
