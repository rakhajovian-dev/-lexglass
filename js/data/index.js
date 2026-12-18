(function(){
const CATS=["Hukum Perdata","Hukum Pidana","Hukum Tata Negara","Hukum Administrasi Negara","Hukum Ekonomi Syariah","Hukum Acara","Hukum Bisnis & Perusahaan","Hukum Ketenagakerjaan","Hukum Internasional","Hukum Agraria & Lingkungan"];
const CK='kh_custom',F=['istilah','kategori','arti','dasar_hukum','contoh_kasus'];
const ok=e=>e&&typeof e==='object'&&F.every(k=>typeof e[k]==='string'&&e[k].trim())&&CATS.includes(e.kategori);
function validate(a){if(!Array.isArray(a))return{ok:false,error:'Berkas harus berupa array JSON.'};
 const i=a.findIndex(e=>!ok(e));return i>=0?{ok:false,error:'Entri #'+(i+1)+' tidak valid (cek tipe string & kategori).'}:{ok:true}}
function loadCustom(){try{const a=JSON.parse(localStorage.getItem(CK)||'[]');return Array.isArray(a)?a.filter(ok):[]}catch(e){return[]}}
function saveCustom(a){localStorage.setItem(CK,JSON.stringify(a))}
function base(){return[].concat(...(window.KAMUS_BATCHES||[])).filter(ok)}
function all(){const seen=new Set(),out=[];
 for(const e of base().concat(loadCustom())){const k=e.istilah.toLowerCase().trim();if(seen.has(k))continue;seen.add(k);out.push(e)}return out}
function addCustom(list){const cur=loadCustom(),have=new Set(all().map(e=>e.istilah.toLowerCase().trim()));
 let id=Math.max(1000,...all().map(e=>e.id||0)),n=0;
 for(const e of list){const k=e.istilah.toLowerCase().trim();if(have.has(k))continue;have.add(k);
  cur.push({id:++id,istilah:e.istilah.trim(),kategori:e.kategori,arti:e.arti.trim(),dasar_hukum:e.dasar_hukum.trim(),contoh_kasus:e.contoh_kasus.trim()});n++}
 if(n)saveCustom(cur);return n}
window.KAMUS={CATS,validate,all,addCustom,custom:loadCustom};
})();
