import type {
  AuthorityProfile,
  DestinyEnergyMeaning,
  HdArchetype,
  HdTypeKey,
  RoleProfile,
} from '../types/bk';

export const STORAGE_KEY = 'bk_pintar_sd_profil_siswa_v2';

export const NAMA_BULAN = [
  '',
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const KELAS_SD_OPTIONS = [
  'Kelas 1 SD',
  'Kelas 2 SD',
  'Kelas 3 SD',
  'Kelas 4 SD',
  'Kelas 5 SD',
  'Kelas 6 SD',
];

export const HD_TYPE_OPTIONS: HdTypeKey[] = [
  'Generator',
  'Manifesting Generator',
  'Projector',
  'Manifestor',
  'Reflector',
];

export const PROFIL_ARKETIPE_SD: Record<HdTypeKey, HdArchetype> = {
  Generator: {
    labelPendek: 'Generator',
    judulTipe: 'Generator — Penggerak Antusias',
    deskripsiTipe:
      'Memiliki energi hidup yang hangat dan tahan lama ketika melakukan kegiatan belajar yang membangkitkan rasa ingin tahunya.',
    strategiJudul: 'Merespons Hal yang Menarik Minat',
    strategiIsi:
      'Lebih mudah fokus dan tekun saat diajak merespons pertanyaan pemantik, pilihan aktivitas, atau tugas yang terasa bermakna.',
    kekuatan: [
      'Daya tahan belajar sangat baik pada topik yang memantik rasa penasaran.',
      'Mampu menghidupkan suasana kelompok belajar dengan ketekunan dan kehangatan.',
      'Cepat terampil melalui praktik langsung dan latihan bertahap yang menyenangkan.',
    ],
    tantangan: [
      'Mudah lesu atau kehilangan semangat jika dipaksa mengerjakan tugas monoton tanpa konteks.',
      'Rentan merasa frustrasi saat diminta langsung mulai sebelum memahami tujuan aktivitas.',
      'Terkadang terlalu tenggelam pada satu kegiatan sehingga sulit berpindah jadwal.',
    ],
    pendekatanGuru: [
      'Berikan pilihan terarah ("Mau mulai dari membaca cerita dulu atau menjawab gambar?") agar anak merespons aktif.',
      'Apresiasi ketekunan dan kesungguhan proses belajarnya, bukan sekadar kecepatan selesai.',
      'Beri aba-aba transisi 3 menit sebelum berpindah ke mata pelajaran berikutnya.',
    ],
    saranOrtu: [
      'Ajak anak bercerita tentang kegiatan sekolah yang paling membuatnya bersemangat hari ini.',
      'Hindari memaksa belajar saat anak sudah lelah; beri jeda istirahat singkat agar energinya pulih.',
      'Rayakan usaha kecilnya setiap kali ia tekun menyelesaikan tugas hingga tuntas.',
    ],
  },
  'Manifesting Generator': {
    labelPendek: 'Manifesting Generator',
    judulTipe: 'Manifesting Generator — Penjelajah Serba Bisa',
    deskripsiTipe:
      'Memiliki energi gesit, kaya ide, dan ritme gerak cepat; sering menemukan cara kreatif dan praktis saat belajar.',
    strategiJudul: 'Merespons Lalu Bergerak Cepat & Fleksibel',
    strategiIsi:
      'Belajar paling optimal saat diberi ruang mencoba cara sendiri, menguji ide, lalu menyempurnakan langkahnya.',
    kekuatan: [
      'Gesit menangkap inti instruksi dan mampu menyelesaikan langkah belajar dengan cepat.',
      'Kreatif menemukan cara ringkas atau sudut pandang baru dalam tugas proyek.',
      'Mudah beradaptasi saat suasana kelas dinamis atau ada tugas kolaboratif.',
    ],
    tantangan: [
      'Cepat jenuh pada instruksi panjang yang berulang-ulang terlalu lambat.',
      'Rentan terburu-buru sehingga melewatkan detail kecil pada soal atau kerapian tugas.',
      'Bisa merasa kesal jika dipaksa mengikuti satu cara kaku tanpa ruang eksplorasi.',
    ],
    pendekatanGuru: [
      'Sampaikan instruksi inti secara singkat, padat, dan bertahap agar ritme cepatnya tetap terarah.',
      'Biasakan cek ulang ringan ("Sebelum dikumpulkan, yuk periksa 2 bagian ini bersama") tanpa menghakimi.',
      'Salurkan energinya sebagai asisten kecil kelas, peraga proyek, atau pemimpin kelompok dinamis.',
    ],
    saranOrtu: [
      'Pahami bahwa berpindah minat pada anak SD sering merupakan bagian dari proses eksplorasi alami.',
      'Sediakan aktivitas fisik atau kreatif ringan di rumah agar energinya tersalur sehat.',
      'Dampingi dengan nada tenang saat anak tergesa-gesa melakukan kekeliruan kecil.',
    ],
  },
  Projector: {
    labelPendek: 'Projector',
    judulTipe: 'Projector — Pengamat & Pembimbing Cilik',
    deskripsiTipe:
      'Memiliki kepekaan tinggi mengamati pola, alur, dan dinamika sekitar; energinya bekerja paling baik secara terfokus dan terukur.',
    strategiJudul: 'Menunggu Ajakan & Pengakuan yang Tepat',
    strategiIsi:
      'Lebih percaya diri saat diajak berpartisipasi secara personal dan dihargai pemikirannya, dibanding harus berebut perhatian.',
    kekuatan: [
      'Jeli melihat detail hubungan pertemanan, aturan permainan, dan struktur cerita.',
      'Mampu memberi masukan atau membantu teman dengan tepat sasaran saat diminta.',
      'Memiliki kedalaman pemahaman saat diberi ruang fokus tanpa kebisingan berlebih.',
    ],
    tantangan: [
      'Mudah lelah energi jika dituntut beraktivitas fisik tinggi terus-menerus sepanjang hari.',
      'Bisa merasa kecil hati atau tidak terlihat bila usaha berpikirnya kurang diapresiasi.',
      'Terkadang ragu memulai tugas sebelum mendapat kepastian atau sapaan hangat dari guru.',
    ],
    pendekatanGuru: [
      'Sapa dan beri kesempatan secara personal ("Menurut pengamatanmu bagaimana bagian ini?") agar anak merasa dihargai.',
      'Jadwalkan jeda tenang di sela kegiatan padat agar kapasitas energinya terjaga.',
      'Libatkan dalam peran pengamat kelompok, moderator kecil, atau pendamping teman belajar.',
    ],
    saranOrtu: [
      'Beri waktu istirahat tenang sepulang sekolah sebelum menanyakan banyak hal tentang pelajaran.',
      'Puji kejelian berpikir dan kepeduliannya terhadap keluarga maupun teman.',
      'Jaga kualitas tidur dan waktu istirahat karena anak tipe ini sensitif terhadap kelelahan.',
    ],
  },
  Manifestor: {
    labelPendek: 'Manifestor',
    judulTipe: 'Manifestor — Inisiator Berani',
    deskripsiTipe:
      'Memiliki dorongan alami untuk memulai hal baru, mengambil inisiatif langkah awal, dan mandiri dalam bertindak.',
    strategiJudul: 'Menginformasikan Langkah Sebelum Memulai',
    strategiIsi:
      'Belajar lebih harmonis ketika diberi kepercayaan mandiri dan dibiasakan memberi tahu guru/teman sebelum memulai aksi.',
    kekuatan: [
      'Berani memulai kegiatan baru atau maju lebih dulu saat teman lain masih ragu.',
      'Memiliki kemandirian kuat dan rasa ingin tahu tinggi untuk merintis ide.',
      'Mampu menggerakkan suasana kelas saat diberi peran tanggung jawab yang jelas.',
    ],
    tantangan: [
      'Mudah merasa tertekan atau melawan jika diperintah secara kaku tanpa penjelasan.',
      'Bisa memicu salah paham dengan teman jika langsung bertindak tanpa mengabari.',
      'Cepat merasa kesal bila langkahnya dihentikan mendadak tanpa alasan yang dipahami.',
    ],
    pendekatanGuru: [
      'Jelaskan alasan aturan kelas secara singkat dan hormat agar anak memahami konteksnya.',
      'Latih kebiasaan baik: "Sebelum mulai, kabari teman kelompok atau guru dulu ya" agar tetap selaras.',
      'Berikan tugas merintis ide awal proyek atau membuka sesi presentasi kecil.',
    ],
    saranOrtu: [
      'Gunakan kalimat ajakan kerja sama daripada perintah keras untuk menumbuhkan rasa hormat timbal balik.',
      'Hargai keberaniannya mencoba hal baru sambil tetap menjaga kesepakatan batas aman.',
      'Bantu anak melatih cara menyampaikan keinginannya dengan sopan kepada teman sebaya.',
    ],
  },
  Reflector: {
    labelPendek: 'Reflector',
    judulTipe: 'Reflector — Peka Lingkungan',
    deskripsiTipe:
      'Sangat peka menyerap suasana hati, kehangatan, dan iklim kelas maupun rumah di sekitarnya.',
    strategiJudul: 'Menyelaraskan Diri dengan Suasana & Waktu',
    strategiIsi:
      'Tumbuh optimal di lingkungan kelas yang aman, ramah, dan suportif, serta diberi waktu cukup untuk menyerap materi baru.',
    kekuatan: [
      'Sangat peka terhadap perasaan teman, kehangatan guru, dan harmoni kelas.',
      'Mampu melihat gambaran utuh secara unik karena menyerap beragam sudut pandang.',
      'Menjadi cermin alami kenyamanan iklim emosional di dalam ruang kelas.',
    ],
    tantangan: [
      'Mudah kewalahan atau murung jika berada di kelas yang terlalu riuh atau penuh ketegangan.',
      'Sensitif terhadap nada suara tinggi atau teguran keras di depan teman-temannya.',
      'Membutuhkan waktu adaptasi lebih bertahap saat menghadapi lingkungan atau aturan baru.',
    ],
    pendekatanGuru: [
      'Ciptakan suasana kelas yang hangat, bebas ejekan, dan penuh apresiasi positif.',
      'Beri waktu adaptasi saat ada perubahan posisi duduk, kelompok, atau jadwal baru.',
      'Sampaikan masukan atau teguran secara privat dan lembut agar harga dirinya terjaga.',
    ],
    saranOrtu: [
      'Jadikan rumah sebagai ruang aman yang tenang agar anak dapat memulihkan emosinya.',
      'Ajak berbincang santai saat suasana hati anak sudah nyaman, bukan ketika sedang lelah.',
      'Bantu anak mengenali perbedaan antara perasaannya sendiri dan suasana hati orang sekitar.',
    ],
  },
};

export const DAFTAR_OTORITAS_SD: AuthorityProfile[] = [
  {
    nama: 'Otoritas Emosional (Gelombang Perasaan)',
    isi: 'Perasaan anak naik-turun seperti ombak; ia mengambil keputusan paling jernih setelah suasana hatinya tenang dan tidak terburu-buru.',
  },
  {
    nama: 'Otoritas Sakral (Antusiasme Spontan)',
    isi: 'Anak merespons cepat lewat tanda antusias di tubuh dan wajahnya saat ditawari aktivitas yang sesuai minat.',
  },
  {
    nama: 'Otoritas Splenik (Intuisi & Rasa Aman Seketika)',
    isi: 'Memiliki naluri peka terhadap rasa aman dan kenyamanan di saat ini; mudah merasa nyaman atau waspada pada situasi baru.',
  },
  {
    nama: 'Otoritas Ego / Hati (Kemauan & Komitmen)',
    isi: 'Bersemangat tinggi ketika keinginannya dihargai dan dilibatkan dalam kesepakatan tujuan bersama.',
  },
  {
    nama: 'Otoritas Proyeksi Diri (Jati Diri & Arah)',
    isi: 'Menemukan kejelasan saat diajak berdialog ringan tentang apa yang ia sukai dan di mana ia merasa diterima.',
  },
  {
    nama: 'Otoritas Mental (Diskusi & Lingkungan Kondusif)',
    isi: 'Membutuhkan teman bicara yang sabar mendengarkan idenya agar pikirannya terurai dengan jernih.',
  },
  {
    nama: 'Otoritas Lunar (Ritme Waktu & Suasana)',
    isi: 'Membutuhkan waktu pengamatan yang tenang dan lingkungan yang stabil sebelum merasa yakin pada pilihan baru.',
  },
];

export const DAFTAR_PROFIL_PERAN_SD: RoleProfile[] = [
  {
    kode: '1/3',
    nama: '1/3 · Peneliti & Eksplorator',
    isi: 'Suka memahami dasar aturan dengan jelas lalu belajar lewat mencoba langsung dan memperbaiki kesalahan.',
  },
  {
    kode: '2/4',
    nama: '2/4 · Bakat Alami & Sahabat',
    isi: 'Memiliki bakat alami yang bersinar saat diberi ruang nyaman, serta mudah berkembang lewat pertemanan akrab.',
  },
  {
    kode: '3/5',
    nama: '3/5 · Penjelajah & Solutif',
    isi: 'Belajar dari pengalaman nyata dan sering menemukan solusi praktis yang membantu teman-teman sekelas.',
  },
  {
    kode: '4/6',
    nama: '4/6 · Penggerak & Panutan',
    isi: 'Menyukai kehangatan kelompok teman sebaya dan perlahan tumbuh menjadi teladan yang bijak di kelas.',
  },
  {
    kode: '5/1',
    nama: '5/1 · Pemecah Masalah & Fondasi',
    isi: 'Cepat menangkap solusi praktis saat ada kendala kelompok, didukung rasa ingin tahu terhadap fakta dasar.',
  },
  {
    kode: '6/2',
    nama: '6/2 · Teladan & Mandiri',
    isi: 'Mengamati sekitar dengan tenang, memiliki keunikan alami, dan belajar paling baik tanpa tekanan berlebihan.',
  },
];

export const DESTINY_MATRIX_22_SD: Record<number, DestinyEnergyMeaning> = {
  1: {
    nama: 'Energi #1 · Pelopor & Pencipta Ide',
    cahaya: 'Kreatif, berani mencoba hal baru, punya inisiatif tinggi, dan cepat menangkap gagasan segar.',
    bayangan: 'Bisa mudah bosan jika terlalu diatur, atau ragu pada kemampuan sendiri saat gagal pertama kali.',
    gayaBelajar: 'Suka proyek eksplorasi, membuat karya orisinal, dan peran memulai diskusi.',
  },
  2: {
    nama: 'Energi #2 · Pengamat Peka & Penjaga Harmoni',
    cahaya: 'Lembut, pendengar yang baik, peka terhadap perasaan teman, dan pandai menenangkan suasana.',
    bayangan: 'Terkadang ragu mengambil keputusan sendiri atau memendam perasaan agar tidak mengecewakan teman.',
    gayaBelajar: 'Nyaman belajar berpasangan, membaca cerita, dan lingkungan kelas yang ramah.',
  },
  3: {
    nama: 'Energi #3 · Ekspresif, Ceria & Imajinatif',
    cahaya: 'Hangat, kaya imajinasi, senang berkarya seni/bahasa, dan mampu mencairkan suasana kelas.',
    bayangan: 'Perhatian mudah teralihkan oleh banyak hal menarik atau terlalu sensitif terhadap kritik.',
    gayaBelajar: 'Optimal lewat bercerita, menggambar, drama peran, dan aktivitas kreatif.',
  },
  4: {
    nama: 'Energi #4 · Pembangun Teratur & Bertanggung Jawab',
    cahaya: 'Telaten, menyukai aturan yang jelas, rapi, dapat diandalkan, dan tekun menyelesaikan tugas.',
    bayangan: 'Bisa merasa cemas bila jadwal berubah mendadak atau terlalu kaku pada cara kerja tertentu.',
    gayaBelajar: 'Menyukai langkah berurutan, tabel/daftar tugas jelas, dan target bertahap.',
  },
  5: {
    nama: 'Energi #5 · Pembelajar Tekun & Komunikator',
    cahaya: 'Suka bertanya, senang berbagi pengetahuan dengan teman, menghargai tradisi dan penjelasan logis.',
    bayangan: 'Bisa berdebat keras mempertahankan pendapatnya atau merasa kesal jika merasa tidak adil.',
    gayaBelajar: 'Suka diskusi tanya-jawab, menjelaskan kembali materi ke teman, dan membaca buku.',
  },
  6: {
    nama: 'Energi #6 · Sahabat Hangat & Penjalin Kerjasama',
    cahaya: 'Ramah, mudah berteman, peduli kekompakan kelompok, dan menyukai keindahan serta keharmonisan.',
    bayangan: 'Mudah terpengaruh suasana pertemanan atau terlalu khawatir tidak disukai teman.',
    gayaBelajar: 'Semangat saat kerja kelompok yang rukun dan mendapat pujian tulus dari guru.',
  },
  7: {
    nama: 'Energi #7 · Penggerak Aktif & Berorientasi Tujuan',
    cahaya: 'Enerjik, berani menghadapi tantangan, suka target jelas, dan cekatan dalam kegiatan fisik/gerak.',
    bayangan: 'Rentan terburu-buru, mudah kesal saat tertahan, atau terlalu kompetitif saat bermain.',
    gayaBelajar: 'Cocok dengan permainan edukatif berjenjang, kuis cepat, dan aktivitas kinestetik.',
  },
  8: {
    nama: 'Energi #8 · Penjaga Keadilan & Keteraturan',
    cahaya: 'Jujur, peka pada aturan main yang adil, logis, dan mampu melihat hubungan sebab-akibat.',
    bayangan: 'Bisa mudah protes keras ketika melihat ketidakadilan kecil atau terlalu keras pada diri sendiri.',
    gayaBelajar: 'Menyukai aturan kelas yang konsisten, pemecahan masalah logis, dan tugas terstruktur.',
  },
  9: {
    nama: 'Energi #9 · Pemikir Mendalam & Penyelidik Teliti',
    cahaya: 'Tenang, suka mengamati secara mendalam, mandiri dalam berpikir, dan teliti menganalisis.',
    bayangan: 'Cenderung menarik diri saat kelas terlalu gaduh atau sungkan meminta bantuan saat kesulitan.',
    gayaBelajar: 'Optimal saat diberi waktu membaca/berpikir tenang dan pertanyaan eksploratif.',
  },
  10: {
    nama: 'Energi #10 · Penjelajah Fleksibel & Mudah Beradaptasi',
    cahaya: 'Ceria, luwes mengikuti perubahan, mudah bergaul dengan berbagai tipe teman, dan optimis.',
    bayangan: 'Terkadang menunda tugas sampai mendekati batas waktu atau sulit menjaga rutinitas rutin.',
    gayaBelajar: 'Menyukai variasi metode belajar, permainan kelompok, dan suasana santai terarah.',
  },
  11: {
    nama: 'Energi #11 · Daya Juang & Semangat Pantang Menyerah',
    cahaya: 'Antusias tinggi, kuat kemauan, gigih berlatih, dan mampu menyemangati teman-temannya.',
    bayangan: 'Energi berlebih dapat memicu sikap tergesa-gesa atau mudah frustrasi saat lelah.',
    gayaBelajar: 'Membutuhkan penyaluran energi aktif, proyek praktik, dan apresiasi atas ketangguhannya.',
  },
  12: {
    nama: 'Energi #12 · Empatik, Kreatif & Sudut Pandang Unik',
    cahaya: 'Sangat peduli dan suka menolong teman, punya imajinasi unik di luar kebiasaan.',
    bayangan: 'Terkadang sulit berkata tidak pada teman atau butuh waktu lebih lama memproses perubahan.',
    gayaBelajar: 'Suka proyek seni kreatif, kegiatan berbagi/peduli sosial, dan bimbingan bertahap.',
  },
  13: {
    nama: 'Energi #13 · Pembaru Tangkas & Cepat Bertransformasi',
    cahaya: 'Cepat belajar hal baru, berani memperbaiki kesalahan, dan mampu bangkit dari kesulitan.',
    bayangan: 'Mudah bosan pada rutinitas berulang dan terkadang meninggalkan tugas lama demi hal baru.',
    gayaBelajar: 'Cocok dengan tantangan baru bertahap dan pembelajaran berbasis eksperimen.',
  },
  14: {
    nama: 'Energi #14 · Penyeimbang Sabar & Berjiwa Seni',
    cahaya: 'Sabar, lembut, mampu memadukan beragam ide menjadi selaras, dan menyukai ketenangan.',
    bayangan: 'Bisa merasa tertekan bila dipaksa terburu-buru atau berada di lingkungan yang penuh konflik.',
    gayaBelajar: 'Belajar optimal dalam tempo tenang, seni/musik, dan langkah bertahap tanpa tekanan.',
  },
  15: {
    nama: 'Energi #15 · Komunikator Karismatik & Cerdas Sosial',
    cahaya: 'Ekspresif, percaya diri tampil, pandai membaca situasi sosial, dan penuh daya tarik ceria.',
    bayangan: 'Bisa terlalu ingin mendominasi permainan atau mudah terpancing emosi saat dikritik.',
    gayaBelajar: 'Menonjol dalam presentasi, drama, diskusi interaktif, dan peran juru bicara.',
  },
  16: {
    nama: 'Energi #16 · Pembangun Ulang & Pemikir Kritis',
    cahaya: 'Jeli melihat hal yang perlu diperbaiki, jujur, dan mampu menyusun ulang strategi dengan cerdas.',
    bayangan: 'Sensitif terhadap kegagalan atau perubahan mendadak yang merusak rencananya.',
    gayaBelajar: 'Suka merakit, menyusun balok/pola, eksperimen IPA, dan refleksi evaluasi diri.',
  },
  17: {
    nama: 'Energi #17 · Bintang Harapan & Imajinasi Cerah',
    cahaya: 'Optimis, punya cita-cita tinggi, kreatif mengekspresikan bakat, dan menginspirasi teman.',
    bayangan: 'Terkadang melamun terlalu jauh atau merasa malu jika karyanya belum sempurna.',
    gayaBelajar: 'Suka proyek portofolio karya, bercerita masa depan, dan apresiasi publik yang hangat.',
  },
  18: {
    nama: 'Energi #18 · Intuisi Kuat & Daya Imajinasi Kaya',
    cahaya: 'Sangat imajinatif, peka terhadap nuansa cerita dan emosi, serta memiliki empati mendalam.',
    bayangan: 'Mudah merasa cemas pada hal yang belum pasti atau takut mencoba karena khawatir salah.',
    gayaBelajar: 'Nyaman dengan cerita bergambar, metafora, dan pendampingan guru yang menenangkan.',
  },
  19: {
    nama: 'Energi #19 · Matahari Hangat & Penggerak Kebersamaan',
    cahaya: 'Ceria, terbuka, murah hati berbagi keceriaan, dan mampu merangkul banyak teman.',
    bayangan: 'Bisa kelelahan karena ingin menyenangkan semua orang atau kecewa jika kurang diperhatikan.',
    gayaBelajar: 'Bersinar dalam kegiatan kelas bersama, kerja tim, dan proyek sosial sekolah.',
  },
  20: {
    nama: 'Energi #20 · Peka Keluarga & Pengamat Bijak',
    cahaya: 'Sangat menyayangi keluarga/teman dekat, cepat menangkap pesan moral, dan peduli sekitar.',
    bayangan: 'Bisa terlalu memikirkan komentar orang sekitar atau ragu melangkah tanpa dukungan orang dekat.',
    gayaBelajar: 'Optimal lewat pembelajaran kontekstual kehidupan sehari-hari dan dukungan keluarga.',
  },
  21: {
    nama: 'Energi #21 · Penjelajah Wawasan Luas & Cinta Damai',
    cahaya: 'Berpikiran terbuka, ramah terhadap perbedaan teman, menyukai pengetahuan dunia/alam.',
    bayangan: 'Terkadang menunda langkah awal karena melihat terlalu banyak pilihan sekaligus.',
    gayaBelajar: 'Menyukai tema pengetahuan umum, geografi/alam, dan kerja sama lintas kelompok.',
  },
  22: {
    nama: 'Energi #22 · Jiwa Merdeka, Ceria & Spontan',
    cahaya: 'Sangat ceria, penuh rasa ingin tahu, tidak takut memulai dari nol, dan membawa kegembiraan.',
    bayangan: 'Sulit duduk diam terlalu lama pada aturan kaku dan perlu diingatkan batas tanggung jawab.',
    gayaBelajar: 'Belajar terbaik lewat permainan eksploratif, belajar di luar kelas, dan humor positif.',
  },
};

export const CONTOH_SISWA_LIST = [
  {
    nama: 'Aisyah Putri Maharani',
    kelas: 'Kelas 3 SD',
    gender: 'Perempuan' as const,
    tgl: '14',
    bln: '5',
    thn: '2017',
    jamLahir: '08:30',
    observasiAwal:
      'Sangat antusias saat kegiatan menggambar dan bercerita, namun mudah gelisah jika menunggu giliran terlalu lama.',
  },
  {
    nama: 'Raka Pratama Wijaya',
    kelas: 'Kelas 5 SD',
    gender: 'Laki-laki' as const,
    tgl: '22',
    bln: '9',
    thn: '2015',
    jamLahir: '12:00',
    observasiAwal:
      'Cepat memahami konsep logika dan senang membantu teman yang kesulitan, tetapi sensitif jika ditegur di depan kelas.',
  },
  {
    nama: 'Nadia Kirana Azzahra',
    kelas: 'Kelas 1 SD',
    gender: 'Perempuan' as const,
    tgl: '8',
    bln: '2',
    thn: '2019',
    jamLahir: '10:15',
    observasiAwal:
      'Ramah dan sopan, masih beradaptasi dengan suasana kelas yang ramai saat jam istirahat.',
  },
];
