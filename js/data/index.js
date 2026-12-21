/* CARA MENAMBAH ISTILAH: salin satu blok [ ... ], lalu isi berurutan:
   nama, kategori, padanan/sinonim, definisi, contoh, dasar hukum, [istilah terkait]
   - Nama harus unik. Istilah terkait harus sama persis dengan nama yang ada.
   - Kategori baru juga harus didaftarkan di CATS (js/app.js).
   - Pisahkan tiap blok dengan koma. */
// [istilah, kategori, padanan/sinonim, definisi, contoh, dasar hukum, istilah terkait]
/* Singkatan kategori */
const S='Syariah', P='Perdata', B='Bisnis';
window.TERMS=[
 
/* --- Hukum Ekonomi Syariah --- */
['Akad',S,'عقد (‘aqd), contract, perjanjian syariah','Kesepakatan para pihak untuk melakukan atau tidak melakukan perbuatan hukum tertentu menurut prinsip syariah.','Nasabah dan bank syariah menandatangani akad sebelum pembiayaan dicairkan.','KHES Pasal 20 angka 1; UU 21/2008 Pasal 1 angka 13',['Murabahah','Perikatan']],
['Murabahah',S,'مرابحة, cost-plus sale, jual beli margin','Jual beli dengan menyebutkan harga perolehan kepada pembeli, yang membayarnya dengan harga lebih tinggi sebagai keuntungan yang disepakati.','Bank membeli motor Rp20 juta lalu menjualnya kepada nasabah Rp23 juta secara angsuran.','Fatwa DSN-MUI 04/DSN-MUI/IV/2000',['Akad','Riba']],
['Mudharabah',S,'مضاربة, qiradh, bagi hasil, trust financing','Kerja sama usaha antara pemilik modal dan pengelola. Keuntungan dibagi menurut nisbah; kerugian finansial ditanggung pemilik modal, kecuali pengelola lalai atau melanggar.','Deposito syariah: nasabah sebagai pemilik dana, bank sebagai pengelola.','Fatwa DSN-MUI 07/DSN-MUI/IV/2000',['Musyarakah','Akad']],
['Musyarakah',S,'مشاركة, syirkah, partnership, kongsi','Kerja sama dua pihak atau lebih yang sama-sama menyertakan modal, dengan pembagian keuntungan sesuai kesepakatan dan kerugian sesuai porsi modal.','Bank dan pengusaha bersama-sama membiayai proyek perumahan.','Fatwa DSN-MUI 08/DSN-MUI/IV/2000',['Mudharabah','Akad']],
['Ijarah',S,'إجارة, leasing, sewa, upah','Pemindahan hak guna atas barang atau jasa dalam waktu tertentu dengan pembayaran sewa atau upah, tanpa pemindahan kepemilikan.','Menyewa ruko selama dua tahun melalui pembiayaan bank syariah.','Fatwa DSN-MUI 09/DSN-MUI/IV/2000',['Akad','Wakalah']],
['Wakalah',S,'وكالة, agency, pemberian kuasa','Pelimpahan kuasa dari satu pihak kepada pihak lain untuk hal yang boleh diwakilkan.','Bank memberi kuasa kepada nasabah untuk membeli barang dari pemasok atas nama bank.','Fatwa DSN-MUI 10/DSN-MUI/IV/2000',['Akad','Murabahah']],
['Kafalah',S,'كفالة, guarantee, penjaminan','Jaminan dari penanggung kepada pihak ketiga untuk memenuhi kewajiban pihak yang ditanggung.','Bank syariah menerbitkan garansi bagi kontraktor peserta tender.','Fatwa DSN-MUI 11/DSN-MUI/IV/2000',['Rahn','Akad']],
['Rahn',S,'رهن, gadai syariah, collateral','Penahanan barang milik peminjam sebagai jaminan atas utang.','Menggadaikan emas di Pegadaian Syariah untuk memperoleh pinjaman.','Fatwa DSN-MUI 25/DSN-MUI/III/2002',['Kafalah','Fidusia']],
['Salam',S,'سلم, forward sale, pesanan bayar di muka','Jual beli barang pesanan dengan pembayaran penuh di muka dan penyerahan barang kemudian.','Pedagang membayar petani sekarang untuk beras yang diserahkan saat panen.','Fatwa DSN-MUI 05/DSN-MUI/IV/2000',['Istishna','Akad']],
['Istishna',S,'استصناع, manufacturing contract, pesan buat','Jual beli dalam bentuk pemesanan pembuatan barang dengan kriteria dan cara pembayaran yang disepakati.','Memesan rumah yang baru akan dibangun dengan pembayaran bertahap.','Fatwa DSN-MUI 06/DSN-MUI/IV/2000',['Salam','Akad']],
['Riba',S,'ربا, usury, bunga','Tambahan yang tidak sah, antara lain dalam pinjam-meminjam yang mensyaratkan pengembalian melebihi pokok karena berjalannya waktu.','Pinjaman Rp1 juta yang disyaratkan kembali Rp1,2 juta.','QS Al-Baqarah: 275; UU 21/2008 Penjelasan Pasal 2; Fatwa MUI 1/2004',['Gharar','Murabahah']],
['Gharar',S,'غرر, uncertainty, ketidakpastian','Transaksi yang objeknya tidak jelas, tidak dimiliki, tidak diketahui keberadaannya, atau tidak dapat diserahkan saat akad, kecuali diatur lain dalam syariah.','Menjual ikan yang masih berada di laut lepas.','UU 21/2008 Penjelasan Pasal 2',['Riba','Akad']],
 
/* --- Perdata --- */
['Perikatan',P,'verbintenis, obligation','Hubungan hukum yang menimbulkan hak dan kewajiban atas suatu prestasi, lahir dari perjanjian atau undang-undang.','Penjual wajib menyerahkan barang dan pembeli wajib membayar.','KUH Perdata Pasal 1233–1234',['Wanprestasi','Novasi']],
['Wanprestasi',P,'ingkar janji, cidera janji, breach of contract','Kelalaian debitur memenuhi kewajiban dalam perikatan: tidak berprestasi, terlambat, keliru, atau melakukan yang dilarang.','Vendor tidak mengirim barang sampai tenggat dan tetap diam setelah disomasi.','KUH Perdata Pasal 1238 dan 1243',['Perikatan','Force Majeure','Perbuatan Melawan Hukum']],
['Perbuatan Melawan Hukum',P,'PMH, onrechtmatige daad, tort','Perbuatan yang melanggar hukum, hak orang lain, kesusilaan, atau kepatutan, sehingga pelakunya wajib mengganti kerugian yang timbul karena kesalahannya.','Limbah pabrik mencemari kolam warga sehingga ikan mati.','KUH Perdata Pasal 1365',['Wanprestasi']],
['Force Majeure',P,'overmacht, keadaan memaksa, keadaan kahar','Peristiwa di luar kendali dan tidak terduga yang menghalangi debitur berprestasi sehingga ia dapat dibebaskan dari ganti rugi.','Gempa merusak gudang sehingga pengiriman tidak mungkin dilakukan.','KUH Perdata Pasal 1244–1245',['Wanprestasi']],
['Novasi',P,'pembaruan utang, novation','Penggantian perikatan lama dengan yang baru, baik objek, debitur, maupun krediturnya.','Utang barang disepakati diganti menjadi utang uang.','KUH Perdata Pasal 1413',['Perikatan','Subrogasi']],
['Subrogasi',P,'subrogation, penggantian kreditur','Perpindahan hak kreditur kepada pihak ketiga yang membayar utang debitur.','Penjamin melunasi utang lalu berhak menagih debitur.','KUH Perdata Pasal 1400',['Novasi','Kafalah']],
 
/* --- Bisnis / Kontrak --- */
['Fidusia',B,'fiduciary transfer, jaminan fidusia','Pengalihan hak kepemilikan atas benda atas dasar kepercayaan, sedangkan bendanya tetap dikuasai pemilik semula.','Mobil kredit dipakai debitur, tetapi dijaminkan kepada perusahaan pembiayaan.','UU 42/1999 Pasal 1',['Rahn','Wanprestasi']],
['Perseroan Terbatas',B,'PT, limited liability company','Badan hukum berupa persekutuan modal yang didirikan berdasarkan perjanjian, atau badan hukum perorangan yang memenuhi kriteria usaha mikro dan kecil.','Dua pendiri membuat akta notaris dan memperoleh pengesahan menteri.','UU 40/2007 Pasal 1 angka 1 sebagaimana diubah UU 6/2023',['Kepailitan']],
['Kepailitan',B,'bankruptcy, pailit','Sita umum atas seluruh kekayaan debitur pailit yang diurus kurator di bawah pengawasan hakim pengawas.','Debitur dengan dua kreditur atau lebih tidak membayar satu utang yang jatuh tempo.','UU 37/2004 Pasal 1 angka 1 dan Pasal 2',['Perseroan Terbatas']],
['Klausula Baku',B,'standard clause, perjanjian baku','Aturan atau syarat yang disiapkan sepihak oleh pelaku usaha dan wajib dipenuhi konsumen.','Tulisan “barang yang dibeli tidak dapat dikembalikan” pada nota.','UU 8/1999 Pasal 1 angka 10 dan Pasal 18',['Perikatan']],
['Arbitrase',B,'arbitration, تحكيم (tahkim), Basyarnas','Penyelesaian sengketa perdata di luar peradilan umum berdasarkan perjanjian arbitrase tertulis.','Sengketa kontrak konstruksi diputus arbiter BANI.','UU 30/1999 Pasal 1 angka 1',['Wanprestasi','Akad']],
 
/* --- Pidana dan Tata Negara --- */
['Asas Legalitas','Pidana','nullum delictum, principle of legality','Tidak ada perbuatan yang dapat dipidana kecuali atas kekuatan aturan pidana yang telah ada sebelum perbuatan dilakukan.','Perbuatan yang baru dilarang hari ini tidak dapat menjerat pelaku kemarin.','UU 1/2023 (KUHP) Pasal 1 ayat (1)',[]],
['Uji Materiil','Tata Negara','judicial review, pengujian undang-undang','Pengujian isi peraturan terhadap peraturan yang lebih tinggi.','Warga memohon Mahkamah Konstitusi menguji pasal undang-undang terhadap UUD.','UUD 1945 Pasal 24A ayat (1) dan 24C ayat (1)',[]]
 
/* Mengubah daftar di atas menjadi objek. Umumnya tidak perlu diubah */
].map(([name,cat,alias,def,example,basis,related])=>({name,cat,alias,def,example,basis,related,id:name.toLowerCase().replaceAll(' ','-')}));
