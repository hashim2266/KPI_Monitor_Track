export type TaskStatus =
  | "Selesai"
  | "Dalam Proses"
  | "Belum Mula";
export type TaskType = "percent" | "count";

export interface Task {
  id: number;
  bil: number;
  aktiviti: string;
  sasaran: number;
  unit: string;
  type: TaskType;
  pencapaian: number;
  peratusan: number;
  status: TaskStatus;
}

export interface Section {
  id: string;
  name: string;
  fullName: string;
  color: string;
  gradient: string;
  tasks: Task[];
}

function calcPercent(
  pencapaian: number,
  sasaran: number,
  type: TaskType,
): number {
  if (type === "percent") return pencapaian;
  return sasaran > 0
    ? Math.round((pencapaian / sasaran) * 100)
    : 0;
}

function status(pct: number): TaskStatus {
  if (pct >= 100) return "Selesai";
  if (pct > 0) return "Dalam Proses";
  return "Belum Mula";
}

function t(
  id: number,
  bil: number,
  aktiviti: string,
  sasaran: number,
  unit: string,
  type: TaskType,
  pencapaian: number,
): Task {
  const pct = calcPercent(pencapaian, sasaran, type);
  return {
    id,
    bil,
    aktiviti,
    sasaran,
    unit,
    type,
    pencapaian,
    peratusan: Math.min(pct, 100),
    status: status(pct),
  };
}

// ─── SEKSYEN 1 – Bahagian Pentadbiran / SPK (70 tugasan sebenar) ────────────────────────────
const s1Tasks: Task[] = [
  t(101,  1, "Bilangan urusan penyediaan dan kelulusan penetapan sasaran kerja utama Bahagian Pentadbiran setiap tahun. (SPK)", 1, "Urusan", "count", 0),
  t(102,  2, "Bilangan urusan penyediaan takwim Mesyuarat dan Perjumpaan Bahagian Pentadbiran melalui Google Calendar setiap tahun. (SPK-PA)", 1, "Takwim", "count", 0),
  t(103,  3, "Bilangan urusan pemantauan dan penyelarasan Perjumpaan Bahagian Pentadbiran enam (6) kali setahun. (SPK-PA)", 6, "Perjumpaan", "count", 0),
  t(104,  4, "Bilangan urusan perjanjian penyewaan ruang bangunan Wisma Tani di bawah seliaan Bahagian Pentadbiran termasuk surat/memo rekod bayaran sewaan, surat peringatan, notis bayaran, dan lain-lain dokumen rasmi yang diuruskan sepanjang setahun untuk tujuan pemantauan perjanjian penyewaan. (SPK-PA)", 170, "Dokumen", "count", 0),
  t(105,  5, "Bilangan urusan permohonan penyewaan lanjutan ruang bangunan Wisma Tani dalam tempoh setahun. (SPK-PA)", 2, "Permohonan", "count", 0),
  t(106,  6, "Peratus urusan permohonan penyewaan baharu ruang bangunan Wisma Tani dalam tempoh setahun. (SPK-PA)", 100, "%", "percent", 0),
  t(107,  7, "Bilangan kajian kepuasan bagi perkhidmatan-perkhidmatan penyewa di Wisma Tani diedarkan dalam tempoh setahun. (SPK-PA)", 6, "Kajian", "count", 0),
  t(108,  8, "Bilangan urusan pengumpulan dan penyediaan laporan Program Penyajian Hidangan Sihat Semasa Mesyuarat (PHSSM) dalam tempoh setahun. (SPK-PA)", 2, "Laporan", "count", 0),
  t(109,  9, "Peratus maklum balas / input laporan / soalan parlimen berkaitan dengan Bahagian Pentadbiran disediakan dalam tempoh 14 hari bekerja daripada arahan diterima. (SPK-PA)", 100, "%", "percent", 0),
  t(110, 10, "Bilangan urusan keurusetiaan Mesyuarat yang melibatkan Bahagian Pentadbiran dan Sektor Pengurusan dalam tempoh setahun. (SPK-PA)", 9, "Mesyuarat", "count", 0),
  t(111, 11, "Peratus urusan pencalonan pegawai KPKM sebagai Ahli yang mewakili KPKM dalam sesuatu Lembaga / Majlis / Jawatankuasa yang ditadbirkan oleh Kementerian / Agensi di luar KPKM diproses dalam tempoh 14 hari bekerja dari permohonan diterima. (SPK-PA)", 100, "%", "percent", 0),
  t(112, 12, "Pelaksanaan Tapisan Keselamatan Pengerusi / Ahli Lembaga Pengarah BBP dan anak syarikat BPP di bawah KPKM melalui Sistem E-Vetting 3.0. (SPK-PA)", 100, "%", "percent", 0),
  t(113, 13, "Peratus urusan pencalonan Pengerusi / Ahli Lembaga Pengarah / Ahli Silih Ganti / Ahli Majlis dalam Badan Berkanun Persekutuan (Lembaga / Majlis) serta anak syarikat BBP di bawah KPKM diproses dalam tempoh 14 hari bekerja dari permohonan diterima. (SPK-PA)", 100, "%", "percent", 0),
  t(114, 14, "Peratus urusan pengemaskinian dan pemakluman status tarikh tamat tempoh keanggotaan Pengerusi / Ahli Lembaga Pengarah / Ahli Silih Ganti / Ahli Majlis bagi Badan Berkanun Persekutuan / Lembaga di bawah KPKM kepada BBPs/Lembaga serta anak syarikat BBP di bawah KPKM dalam tempoh tiga (3) bulan sebelum penamatan atau penamatan dengan kaedah lain. (SPK-PA)", 100, "%", "percent", 0),
  t(115, 15, "Peratus urusan penyelarasan pencalonan Ikon Nilai BT dan penyediaan sijil setiap sukua tahun. (SPK-PA)", 100, "%", "percent", 0),
  t(116, 16, "Peratus laporan bencana peringkat KPKM disediakan kepada Pengurusan Tertinggi KPKM dalam tempoh setahun. (SPK-PA)", 100, "%", "percent", 0),
  t(117, 17, "Peratusan menghadiri Mesyuarat berhubung isu-isu bencana dalam tempoh setahun. (SPK-BGB)", 100, "%", "percent", 0),
  t(118, 18, "Peratusan aktiviti pemantauan perbelanjaan TBP di peringkat Jabatan dan Agensi dalam tempoh setahun. (SPK-BGB)", 100, "%", "percent", 0),
  t(119, 19, "Bilangan Laporan Prestasi Perbelanjaan TBP dilaporkan dalam tempoh setahun. (SPK-BGB)", 12, "Laporan", "count", 0),
  t(120, 20, "Peratusan semakan semula Garis Panduan TBP dalam tempoh setahun. (SPK-BGB)", 100, "%", "percent", 0),
  t(121, 21, "Peratus penyediaan memo permohonan keperluan peruntukan Tabung Bencana Pertanian (TBP) daripada Bahagian Kewangan serta pemakluman kepada Jabatan/Agensi setelah penyaluran dibuat. (SPK-BGB)", 100, "%", "percent", 0),
  t(122, 22, "Bilangan urusan penyelarasan Program Kampung Angkat MADANI (KAM) bagi tahun 2026.", 1, "Program", "count", 0),
  t(123, 23, "Bilangan urusan penyelarasan Program Sekolah Angkat MADANI (SAM) bagi tahun 2026.", 1, "Program", "count", 0),
  t(124, 24, "Peratus urusan surat-surat pos keluar KPKM diproses ke Pejabat Pos dalam tempoh tiga hari bekerja dari tarikh surat diterima di Bahagian Pentadbiran. (SPK-R)", 100, "%", "percent", 0),
  t(125, 25, "Peratus urusan merekod dan mendaftarkan surat-surat / dokumen yang masuk ke KPKM (Serahan Tangan / Pos Laju / Kurier) yang diterima oleh Bilik Mel, Bahagian Pentadbiran setiap hari. (SPK-R)", 100, "%", "percent", 0),
  t(126, 26, "Bilangan penyediaan laporan rekod (laporan mesin franki) diselesaikan sebelum 14 haribulan bulan berikutnya. (SPK-R)", 12, "Laporan", "count", 0),
  t(127, 27, "Peratus pelaksanaan kursus / taklimat / aktiviti pengurusan rekod di KPKM berdasarkan perancangan Bahagian dalam tempoh setahun. (SPK-R)", 100, "%", "percent", 0),
  t(128, 28, "Peratus pengemaskinian rekod melalui Digital Document Management System 2.0 (DDMS 2.0) oleh Pegawai Rekod Jabatan dalam tempoh tiga (3) hari berkerja daripada permohonan diterima. (SPK-R)", 100, "%", "percent", 0),
  t(129, 29, "Bilangan laporan bulanan pencapaian pengurusan (penerimaan, penghantaran, pendaftaran, pengimbasan, pengedaran dan penawanan ke dalam DDMS) suratan rasmi di KPKM dalam tempoh setahun. (SPK-R)", 12, "Laporan", "count", 0),
  t(130, 30, "Peratus pengemaskinian fail-fail rekod terbuka Kementerian yang aktif dalam tempoh setahun. (SPK-R)", 100, "%", "percent", 0),
  t(131, 31, "Peratus pengemaskinian fail-fail rekod terperingkat Bahagian dalam tempoh setahun. (SPK-R)", 100, "%", "percent", 0),
  t(132, 32, "Bilangan aktiviti khidmat nasihat berhubung urusan rekod kepada Bahagian dan Jabatan / Agensi di bawah KPKM dalam tempoh setahun. (SPK-R)", 400, "Aktiviti", "count", 0),
  t(133, 33, "Peratus permohonan pelupusan rekod-rekod Bahagian / Jabatan / Agensi KPKM diuruskan berdasarkan Jadual Pelupusan Rekod (JPR) bagi tujuan pemindahan dan pemusnahan dalam tempoh setahun. (SPK-R)", 100, "%", "percent", 0),
  t(134, 34, "Peratus permohonan pelantikan pegawai pengelas bagi Bahagian / Jabatan / Agensi KPKM yang telah disokong oleh Pegawai Pengawal diproses dalam tempoh 7 hari bekerja. (SPK-R)", 100, "%", "percent", 0),
  t(135, 35, "Bilangan arahan bayaran (tanggungan bayaran) serta pemantauan penggunaan bacaan meter mesin fotostat untuk 10 Pusat Kos di bawah PTJ Urusetia di KPKM. (SPK-KEW)", 12, "Arahan", "count", 0),
  t(136, 36, "Bilangan pemantauan dan pengesahan transaksi bayaran Akaun Pukal (TNB, SYABAS, IWK, Telekom) di KPKM. (SPK-KEW)", 12, "Pemantauan", "count", 0),
  t(137, 37, "Bilangan pemantauan pengesahan transaksi dan pembayaran pos laju di KPKM. (SPK-KEW)", 12, "Pemantauan", "count", 0),
  t(138, 38, "Bilangan pemantauan pengesahan transaksi dan pembayaran pembelian minyak kenderaan menggunakan Kad Inden (Shell dan Petronas) di KPKM. (SPK-KEW)", 12, "Pemantauan", "count", 0),
  t(139, 39, "Bilangan pemantauan pengesahan transaksi dan pembayaran Aset Pajakan Kewangan - kenderaan pajakan SPANCO. (SPK-KEW)", 12, "Pemantauan", "count", 0),
  t(140, 40, "Bilangan pemantauan pengesahan transaksi Touch N GO bagi kenderaan Jabatan (KJ) dan Kenderaan Rasmi Jawatan (KRJ) di bawah Kementerian dalam tempoh setahun. (SPK-KEW)", 4, "Pemantauan", "count", 0),
  t(141, 41, "Peratus penyediaan laporan kewangan / mycost dan perolehan berkaitan dengan Bahagian Pentadbiran dalam tempoh 14 hari daripada arahan diterima. (SPK-Kew)", 100, "%", "percent", 0),
  t(142, 42, "Peratus penyediaan maklum balas kewangan berkaitan dengan Bahagian Pentadbiran dalam tempoh 14 hari dari tarikh arahan diterima. (SPK-Kew)", 100, "%", "percent", 0),
  t(143, 43, "Peratus pembayaran permohonan tuntutan perjalanan dalam negeri (TNT) dalam tempoh 14 hari daripada permohonan diterima. (SPK-Kew)", 100, "%", "percent", 0),
  t(144, 44, "Peratus pembayaran permohonan tuntutan elaun lebih masa (OT) dalam tempoh 14 hari daripada permohonan diterima. (SPK-Kew)", 100, "%", "percent", 0),
  t(145, 45, "Peratus pembayaran permohonan tuntutan pelbagai dalam tempoh 14 hari daripada permohonan diterima. (SPK-Kew)", 100, "%", "percent", 0),
  t(146, 46, "Peratus permohonan pembayaran panjar wang runcit yang diluluskan dalam tempoh setahun. (SPK-Kew)", 100, "%", "percent", 0),
  t(147, 47, "Peratus pengeluaran pesanan tempatan (LO) yang diterima dan diselesaikan dalam tempoh 5 hari bekerja. (SPK-Kew)", 100, "%", "percent", 0),
  t(148, 48, "Peratus permohonan pembayaran kontrak / sewaan yang diluluskan dalam tempoh setahun. (SPK-Kew)", 100, "%", "percent", 0),
  t(149, 49, "Bilangan penyediaan anggaran belanja mengurus tahunan PTJ Bahagian Pentadbiran sebelum bulan April setiap tahun. (SPK-Kew)", 1, "Anggaran", "count", 0),
  t(150, 50, "Bilangan penyediaan perancangan perolehan tahunan PTJ Bahagian Pentadbiran pada setiap 6 bulan. (SPK-Kew)", 2, "Perancangan", "count", 0),
  t(151, 51, "Peratus urusan perolehan Tender / Sebut Harga di bawah skop PTJ Bahagian Pentadbiran diproses dalam tempoh setahun. (SPK-Kew)", 100, "%", "percent", 0),
  t(152, 52, "Peratus permohonan barang stor Bahagian Pentadbiran diluluskan dalam tempoh 3 hari bekerja permohonan diterima tertakluk kepada kesediaan barangan di stor utama. (SPK-Kew)", 100, "%", "percent", 0),
  t(153, 53, "Peratus semakan rekod cuti pegawai dan kakitangan Bahagian Pentadbiran dengan menyemak kad perakam waktu / sistem e-kehadiran dan permohonan cuti melalui HRMIS setiap 7 haribulan bulan berikutnya. (SPK-PER)", 100, "%", "percent", 0),
  t(154, 54, "Peratus penjanaan kelayakan cuti tahunan dan Gantian Cuti Rehat (GCR) bagi pegawai dan kakitangan Bahagian Pentadbiran dalam tempoh 14 hari bekerja daripada tarikh arahan BPSM diterima. (SPK-PER)", 100, "%", "percent", 0),
  t(155, 55, "Bilangan urusan pengurusan kad perakam waktu pada setiap tahun. (SPK-PER)", 100, "%", "percent", 0),
  t(156, 56, "Peratus permohonan penanggungan kerja bagi pegawai dan kakitangan Bahagian Pentadbiran disediakan dan diuruskan dalam tempoh 14 hari bekerja daripada arahan diterima. (SPK-PER)", 100, "%", "percent", 0),
  t(157, 57, "Peratus permohonan perakuan tanggung kerja pegawai disediakan dan diuruskan dalam tempoh 7 hari bekerja selepas pegawai menanggung kerja genap 14 / 28 hari. (SPK-PER)", 100, "%", "percent", 0),
  t(158, 58, "Peratus pengemaskinian pengurusan rekod berkaitan HRMIS dalam tempoh 7 hari bekerja daripada rekod diluluskan. (SPK-PER)", 100, "%", "percent", 0),
  t(159, 59, "Bilangan Pelan Operasi Latihan (POL) Bahagian Pentadbiran bagi tahun berikutnya disediakan sebelum Oktober setiap tahun. (SPK-PER)", 1, "Pelan", "count", 0),
  t(160, 60, "Peratus Pengesahan Kehadiran Berkursus Sistem Profil Latihan (SPL) bagi semua pegawai dan kakitangan Bahagian Pentadbiran setiap tahun. (SPK-PER)", 100, "%", "percent", 0),
  t(161, 61, "Peratus urusan penyertaan pegawai dan kakitangan Bahagian menghadiri kursus/latihan/seminar dalam tempoh 14 hari bekerja daripada arahan diterima. (SPK-PER)", 100, "%", "percent", 0),
  t(162, 62, "Peratus urusan lapor diri pegawai baru termasuk pengemaskinian direktori Bahagian Pentadbiran dan permohonan ID Pengguna Bahagian dalam tempoh 7 hari bekerja daripada pegawai baru melaporkan diri. (SPK-PER)", 100, "%", "percent", 0),
  t(163, 63, "Peratus edaran surat yang memerlukan hebahan kepada warga Kementerian dalam tempoh 3 hari bekerja daripada tarikh surat diterima. (SPK-PER)", 100, "%", "percent", 0),
  t(164, 64, "Peratus Penjanaan laporan kehadiran melalui sistem e-kehadiran dalam tempoh lima (5) hari bekerja bagi bulan berikutnya. (SPK-PER)", 100, "%", "percent", 0),
  t(165, 65, "Peratus surat-menyurat yang uruskan selaras dengan arahan pentadbiran yang berkaitan. (PA)", 100, "%", "percent", 0),
  t(166, 66, "Peratus mesyuarat/ perbincangan yang diuruskan selaras dengan arahan pentadbiran yang berkaitan. (PA)", 100, "%", "percent", 0),
  t(167, 67, "Peratus permohonan rasmi termasuk tuntutan perjalanan, borang keluar pejabat, cuti dan lain-lain yang disediakan selaras dengan arahan Kerajaan yang berkaitan. (PA)", 100, "%", "percent", 0),
  t(168, 68, "Peratus penghantaran dokumen secara serahan tangan diuruskan dalam tempoh 1 hari bekerja daripada arahan diterima. (PO)", 100, "%", "percent", 0),
  t(169, 69, "Peratus penyelesaian pengisian buku log kenderaan selepas selesai tugasan (Pemandu Gantian). (PO)", 100, "%", "percent", 0),
  t(170, 70, "Peratus penyediaan salinan dokumen / surat / memo dan menjilidkan dokumen dalam tempoh 1 hari bekerja daripada arahan diterima. (PO)", 100, "%", "percent", 0),
];

// ─── SEKSYEN 2 – Kualiti, Majlis & Protokol / SKMP (17 tugasan sebenar) ────────────────────────
const s2Tasks: Task[] = [
  t(201,  1, "Peratus urusan penyediaan Kertas Cadangan penganjuran/ atur cara dan peruntukan bagi pelaksanaan Program/Majlis anjuran Peringkat Kementerian dalam tempoh 14 hari bekerja daripada arahan diterima. (SKMP)", 100, "%", "percent", 0),
  t(202,  2, "Peratus urusan kerja-kerja persiapan dan atur cara pentadbiran bagi pelaksanaan Program/Majlis Peringkat Kementerian diselesaikan dalam tempoh 30 hari dari kelulusan penganjuran dan peruntukan diterima. (SKMP)", 100, "%", "percent", 0),
  t(203,  3, "Peratus penyediaan tagging/ susunan kekananan bagi Program/Majlis/Mesyuarat Peringkat Kementerian disediakan dalam tempoh lima (5) hari sebelum pelaksanaan Program/Majlis. (SKMP)", 100, "%", "percent", 0),
  t(204,  4, "Peratus urusan kerja-kerja persiapan dan atur cara pentadbiran untuk pelaksanaan Majlis Perasmian oleh YAB Perdana Menteri dan Majlis Penutup oleh YB Menteri bagi MAHA 2026. (SKMP)", 100, "%", "percent", 0),
  t(205,  5, "Bilangan penyediaan cadangan reka bentuk/ rekaan back drop, kad jemputan, sijil, t-shirt, banner dan poster bagi Program/Majlis yang berkenaan diselesaikan dalam tempoh setahun. (SKMP)", 50, "Reka Bentuk", "count", 0),
  t(206,  6, "Peratus pelaksanaan perolehan bagi program/majlis/mesyuarat adalah mengikut kelulusan dan peraturan yang ditetapkan. (SKMP)", 100, "%", "percent", 0),
  t(207,  7, "Peratus penyediaan surat/memo/dokumen/kad jemputan untuk dihantar dan dibuat salinan bagi pelaksanaan program/majlis Kementerian dalam tempoh setahun. (SKMP)", 100, "%", "percent", 0),
  t(208,  8, "Bilangan aktiviti khidmat nasihat protokol dan penglibatan bagi penganjuran program/majlis anjuran Bahagian/ Jabatan/Agensi di bawah Kementerian yang dilaksanakan dalam tempoh setahun. (SKMP)", 5, "Aktiviti", "count", 0),
  t(209,  9, "Bilangan penyelarasan penglibatan Kementerian bagi program/majlis peringkat Kebangsaan dalam tempoh setahun. (SKMP)", 5, "Penyelarasan", "count", 0),
  t(210, 10, "Bilangan Kursus/Bengkel Penyelarasan bagi meningkatkan pengurusan kualiti Kementerian melalui MS ISO 9001:2015 dalam tempoh setahun. (SKMP)", 2, "Kursus", "count", 0),
  t(211, 11, "Bilangan penyelarasan dan penyemakan dokumen Sistem Pengurusan Kualiti MS ISO 9001:2015 Bahagian/Unit Kementerian.", 11, "Dokumen", "count", 0),
  t(212, 12, "Peratus pelaksanaan audit dalaman dan audit susulan oleh Juruaudit Dalaman Kementerian serta maklum balas penemuan/penambahbaikan MS ISO 9001:2015. (SKMP)", 100, "%", "percent", 0),
  t(213, 13, "Peratus pelaksanaan audit pematuhan/pensijilan oleh SIRIM bagi memastikan Kementerian mematuhi dan memenuhi keperluan MS ISO 9001:2015 yang ditetapkan.", 100, "%", "percent", 0),
  t(214, 14, "Bilangan penyediaan/penyelarasan laporan berkaitan MS ISO 9001:2015 untuk dibentang dalam Mesyuarat Kajian Semula Pengurusan (MKSP) dan keurusetiaan MKSP. (SKMP)", 8, "Laporan", "count", 0),
  t(215, 15, "Penyediaan dokumen Sistem Pengurusan Kualiti MS ISO 9001:2015 untuk diedarkan kepada Pengurusan Tertinggi Kementerian dan laporan serta maklum balas yang perlu dicetak dalam tempoh tujuh (7) hari setelah semua maklumat lengkap diterima. (SKMP)", 25, "Dokumen", "count", 0),
  t(216, 16, "Peratus penyediaan surat/memo/dokumen untuk dihantar dan dibuat salinan bagi pelaksanaan Sistem Pengurusan Kualiti dalam tempoh setahun. (SKMP)", 100, "%", "percent", 0),
  t(217, 17, "Peratus penyediaan dan pelaksanaan penilaian inovasi Kementerian.", 100, "%", "percent", 0),
];

// ─── SEKSYEN 3 – Pengurusan Aset Awam / SPAK (50 tugasan sebenar) ──────────────────────────────
const s3Tasks: Task[] = [
  t(301,  1, "Peratus peruntukan yang disahkan bagi kerja pengurusan fasiliti bangunan Wisma Tani oleh kontraktor Pengurusan Fasiliti (FM) lantikan JKR. (PAK-UP)", 100, "%", "percent", 0),
  t(302,  2, "Bilangan urusan pemantauan prestasi pengurusan fasiliti oleh kontraktor Pengurusan Fasiliti (FM). (PAK-UP)", 12, "Pemantauan", "count", 0),
  t(303,  3, "Peratus urusan memudahcara pelaksanaan skop kerja selenggara bangunan Wisma Tani oleh kontraktor FM untuk sepanjang tahun. (PAK-UP)", 100, "%", "percent", 0),
  t(304,  4, "Bilangan urusan mengawal selia perkhidmatan utiliti dan pengesahan bil bagi bangunan Kementerian dalam tempoh setahun. (PAK-UP)", 192, "Urusan", "count", 0),
  t(305,  5, "Peratus permohonan ubahsuai dan naik taraf pejabat oleh Bahagian dan Jabatan di Wisma Tani yang diproses untuk pertimbangan JKR (bagi dokumen yang lengkap) dalam tempoh 30 hari bekerja dari tarikh permohonan diterima. (PAK-UP)", 100, "%", "percent", 0),
  t(306,  6, "Peratus permohonan agihan ruang pejabat kepada Bahagian dan Jabatan di bawah MAFI diproses dalam tempoh setahun. (PAK-UP)", 100, "%", "percent", 0),
  t(307,  7, "Peratus permohonan sistem telefon yang disemak dalam tempoh 5 hari bekerja dari tarikh permohonan diterima. (PAK-UP)", 100, "%", "percent", 0),
  t(308,  8, "Peratus urusan perolehan bagi pemasangan kabel dan port talian telefon / Internet yang dimohon oleh warga Kementerian diselesaikan dalam tempoh 40 hari bekerja. (PAK-UP)", 100, "%", "percent", 0),
  t(309,  9, "Peratus urusan kawal selia sistem tempat meletak kenderaan Kementerian (Lot 4G1) termasuk permohonan lot khas, pelawat, dan aduan berhubung tempat meletak kenderaan diproses dalam tempoh 5 hari bekerja. (PAK-UP)", 100, "%", "percent", 0),
  t(310, 10, "Bilangan semakan terhadap sistem kad akses dan CCTV bangunan Kementerian (Lot 4G1 & 4G2). (PAK-UP)", 60, "Semakan", "count", 0),
  t(311, 11, "Peratus permohonan keperluan telefon diluluskan dan disediakan dalam tempoh 5 hari bekerja dari tarikh semakan permohonan keperluan telefon selesai diterima. (PAK-UAT)", 100, "%", "percent", 0),
  t(312, 12, "Peratus urusan semakan dan kemaskini pelaporan dan pengurusan bagi aktiviti aset tak alih (bangunan & binaan luar) Kementerian berdasarkan Tatacara Pengurusan Aset Tak Alih (TPATA). (PAK-UAT)", 100, "%", "percent", 0),
  t(313, 13, "Peratusan urusan semakan dan proses pengurusan permohonan Pelupusan/ Hapus Kira Aset Tak Alih dalam tempoh satu (1) tahun. (PAK-UAT)", 100, "%", "percent", 0),
  t(314, 14, "Peratusan urusan semakan dan proses pengurusan permohonan alat penyaman udara dalam tempoh satu (1) tahun. (PAK-UAT)", 100, "%", "percent", 0),
  t(315, 15, "Peratus pemeriksaan aset alih Bahagian Pentadbiran, Pejabat Pengurusan Tertinggi (KSU & TKSU) dan Pejabat Anggota Pentadbiran (YBM, YBTM) dibuat dalam sukuan yang ditetapkan. (PAK-UAT)", 100, "%", "percent", 0),
  t(316, 16, "Bilangan Laporan Jawatankuasa Pengurusan Aset Kerajaan (JKPAK) bagi Bahagian Pentadbiran yang disediakan setiap sukuan tahun. (PAK-UAT)", 4, "Laporan", "count", 0),
  t(317, 17, "Peratus permohonan penggunaan ruang dan peralatan gunasama di bangunan Kementerian (Lot 4G1 & 4G2) diproses dan diberikan maklum balas awal dalam tempoh 2 hari bekerja dari tarikh permohonan diterima. (PAK-UAT)", 100, "%", "percent", 0),
  t(318, 18, "Bilangan proses penyeliaan, pengurusan penggunaan ruang dan peralatan gunasama di bangunan Wisma Tani Lot 4G1 & 4G2 dalam tempoh setahun. (PAK-UA)", 500, "Proses", "count", 0),
  t(319, 19, "Bilangan proses penyeliaan, pengurusan dan penyediaan peralatan audio Bilik Gerakan, Bilik Media, Bilik Jamuan, Aras 7, Lot 4G1 dalam tempoh setahun. (PAK-UAT)", 260, "Proses", "count", 0),
  t(320, 20, "Bilangan mesyuarat pemantauan kawalan keselamatan oleh pihak RELA di bangunan Wisma Tani dalam tempoh setahun. (PAK-UK)", 4, "Mesyuarat", "count", 0),
  t(321, 21, "Bilangan semakan dan penilaian tahap pematuhan keselamatan berdasarkan laporan FM terhadap semua pejabat dalam bangunan Kementerian (Lot 4G1 & 4G2) dalam tempoh setahun. (PAK-UK)", 4, "Semakan", "count", 0),
  t(322, 22, "Peratus pemantauan penugasan anggota kawalan keselamatan oleh pihak RELA di bangunan Wisma Tani dalam tempoh setahun. (PAK-UK)", 100, "%", "percent", 0),
  t(323, 23, "Peratus permohonan kad akses bagi semua warga Kementerian (Lot 4G1 & 4G2) diperakukan dan diluluskan dalam tempoh 3 hari bekerja dari tarikh permohonan diterima. (PAK-UK)", 100, "%", "percent", 0),
  t(324, 24, "Bilangan pewujudan akaun pukal bagi Kenderaan Jabatan (KJ) dan Kenderaan Rasmi Jawatan (KRJ) bagi kenderaan pajakan SPANCO dalam tempoh setahun.", 3, "Akaun", "count", 0),
  t(325, 25, "Peratus pengambilan Kenderaan Jabatan (KJ) dan Kenderaan Rasmi Jawatan (KRJ) bagi kenderaan pajakan SPANCO diuruskan dalam tempoh 14 hari bekerja dari pemakluman pengambilan dari pihak Spanco. (PAK-UK)", 100, "%", "percent", 0),
  t(326, 26, "Bilangan pemantauan pengesahan transaksi pembelian minyak kenderaan menggunakan Kad Inden di KPKM. (PAK-UK)", 12, "Pemantauan", "count", 0),
  t(327, 27, "Bilangan kenderaan pajakan SPANCO dan kenderaan Jabatan yang dikawalselia di bawah Bahagian Pentadbiran dalam tempoh setahun. (PAK-UK)", 13, "Kenderaan", "count", 0),
  t(328, 28, "Peratusan Merekod Aset Pajakan Kewangan - SPANCO CA2 dalam sistem 1GFMAS bagi kenderaan Jabatan (KJ) dan Kenderaan Rasmi Jawatan (KRJ) bagi kenderaan pajakan SPANCO dalam tempoh setahun. (PAK-UK)", 100, "%", "percent", 0),
  t(329, 29, "Peratusan edaran saman ke bahagian-bahagian bagi kenderaan Jabatan (KJ) dan Kenderaan Rasmi Jawatan (KRJ) di bawah Kementerian dalam tempoh setahun. (PAK-UK)", 100, "%", "percent", 0),
  t(330, 30, "Peratusan permohonan Kad Inden dan Kad Touch N GO bagi kenderaan Jabatan (KJ) dan Kenderaan Rasmi Jawatan (KRJ) di bawah Kementerian dalam tempoh setahun. (PAK-UK)", 100, "%", "percent", 0),
  t(331, 31, "Peratusan Pelaksanaan Perolehan bagi Seksyen Penyelanggaraan Aset dan Keselamatan (PAK) mengikut kelulusan dan peraturan yang ditetapkan. (PAK-UK)", 100, "%", "percent", 0),
  t(332, 32, "Peratus pengeluaran pesanan perolehan bekalan stok untuk Stor Utama KPKM (Kontrak Pusat, Kontrak Kementerian dan pembelian terus) dalam tempoh 14 hari daripada LO diterima. (PAK-UAS)", 100, "%", "percent", 0),
  t(333, 33, "Bilangan keurusetiaan bersama bagi kursus berkaitan pengurusan aset dan stor. (PAK-UAS)", 2, "Kursus", "count", 0),
  t(334, 34, "Peratus Laporan Eksekutif Pengurusan Aset Kerajaan Tahunan KPKM dikemukakan kepada Kementerian Kewangan (MOF) sebelum 15 Mac setiap tahun. (PAK-UAS)", 100, "%", "percent", 0),
  t(335, 35, "Peratus Verifikasi Stok disiapkan sebelum 31 Disember setiap tahun. (PAK-UAS)", 100, "%", "percent", 0),
  t(336, 36, "Peratus urusan pengurusan stor bagi memastikan Purata Skor Kadar Pusingan Stok Ibu Pejabat KPKM mencapai 4 setiap tahun. (PAK-UAS)", 100, "%", "percent", 0),
  t(337, 37, "Peratus penyediaan kertas pertimbangan pelupusan aset dikemukakan kepada Pihak Berkuasa Melulus dalam masa 14 hari daripada tarikh permohonan lengkap diterima. (PAK-UAS)", 100, "%", "percent", 0),
  t(338, 38, "Peratus penyediaan kertas pertimbangan kehilangan dan hapus kira aset dikemukakan kepada Pihak Berkuasa Melulus. (PAK-UAS)", 100, "%", "percent", 0),
  t(339, 39, "Bilangan Mesyuarat Jawatankuasa Pengurusan Aset Kerajaan (JKPAK) Peringkat Kementerian dan Ibu Pejabat diadakan pada setiap sukuan. (PAK-UAS)", 8, "Mesyuarat", "count", 0),
  t(340, 40, "Peratus permohonan pelantikan Pegawai Aset, Pegawai Pemeriksa Aset, Lembaga Pelupusan Aset, Pegawai Verifikasi Stok dan Pegawai Penyiasat Kehilangan Aset kepada kuasa melulus dalam masa 14 hari. (PAK-UAS)", 100, "%", "percent", 0),
  t(341, 41, "Peratus sesi Naziran Pemeriksaan Aset & Stor di PTJ setahun. (PAK-UAS)", 100, "%", "percent", 0),
  t(342, 42, "Peratus permohonan penerimaan hadiah kepada Pegawai Pengawal dalam masa 14 hari. (PAK-UAS)", 100, "%", "percent", 0),
  t(343, 43, "Peratus khidmat nasihat sistem SPPA di bawah Ibu Pejabat. (PAK-UAS)", 100, "%", "percent", 0),
  t(344, 44, "Peratus khidmat nasihat berhubung penggunaan sistem SPPS di bawah Ibu Pejabat. (PAK-UAS)", 100, "%", "percent", 0),
  t(345, 45, "Bilangan pelaporan pengurusan Aset dan Stor peringkat Kementerian kepada Mesyuarat JK Pengurusan Kewangan dan Akaun (JPKA) dalam tempoh setahun. (PAK-UAS)", 4, "Laporan", "count", 0),
  t(346, 46, "Peratus penghantaran dokumen secara serahan tangan diuruskan dalam tempoh 1 hari bekerja daripada arahan diterima.", 100, "%", "percent", 0),
  t(347, 47, "Peratus penyelesaian pengisian buku log kenderaan selepas selesai tugasan (Pemandu Gantian).", 100, "%", "percent", 0),
  t(348, 48, "Peratus penyediaan salinan dokumen / surat / memo dan menjilidkan dokumen dalam tempoh 1 hari bekerja daripada arahan diterima.", 100, "%", "percent", 0),
  t(349, 49, "Bilangan penyelenggaraan kenderaan berkala berdasarkan jarak perbatuan yang telah ditetapkan oleh pembuat/pengeluaran/pengedar atau tempoh masa sebagaimana dalam manual pengguna yang dikeluarkan oleh pengeluar/ pengedar kenderaan.", 2, "Penyelenggaraan", "count", 0),
  t(350, 50, "Peratus penyelesaian pengisian buku log pada setiap kali penggunaan kenderaan rasmi Jabatan yang merangkumi maklumat penggunaan kad inden/kad minyak & kad T&G.", 100, "%", "percent", 0),
];

// ─── SEKSYEN 4 – Librari (14 tugasan sebenar) ───────────────────────────────────────
const s4Tasks: Task[] = [
  t(401,  1,  "Peratus Pengkatalogan Bahan Buku Perpustakaan diuruskan dalam tempoh setahun. (Lib)",                                                                                                            100, "%", "percent", 0),
  t(402,  2,  "Peratus Pengkatalogan Bahan Terbitan Bersiri Perpustakaan diuruskan dalam tempoh setahun. (Lib)",                                                                                                100, "%", "percent", 0),
  t(403,  3,  "Peratus Pengkatalogan Bahan Keratan Akhbar Perpustakaan diuruskan dalam tempoh setahun. (Lib)",                                                                                                   100, "%", "percent", 0),
  t(404,  4,  "Peratus Pengkatalogan Bahan Digital Perpustakaan diuruskan dalam tempoh setahun. (Lib)",                                                                                                          100, "%", "percent", 0),
  t(405,  5,  "Peratus aktiviti perkhidmatan Perpustakaan termasuk sirkulasi, kemudahan, bertugas di kaunter dan keahlian KPKM dalam tempoh setahun. (Lib)",                                                   100, "%", "percent", 0),
  t(406,  6,  "Peratus bahan perpustakaan yang diperoleh oleh Perpustakaan KPKM dalam tempoh setahun. (Lib)",                                                                                                   100, "%", "percent", 0),
  t(407,  7,  "Bilangan aktiviti dan program Perpustakaan diadakan dalam tempoh setahun. (Lib)",                                                                                                                  10, "Aktiviti", "count", 0),
  t(408,  8,  "Peratus prosesan bahan perpustakaan diuruskan dalam tempoh setahun. (Lib)",                                                                                                                       100, "%", "percent", 0),
  t(409,  9,  "Peratus pelupusan bahan perpustakaan / fail / dokumen lama diuruskan dalam tempoh setahun. (Lib)",                                                                                                100, "%", "percent", 0),
  t(410, 10,  "Peratus pembangunan koleksi digital FASA 2 melalui akses sumber terbuka dan kolaborasi antara agensi/bahagian dalam tempoh setahun. (Lib)",                                                      100, "%", "percent", 0),
  t(411, 11,  "Bilangan urusan penyelarasan Ekosistem Kondusif Sektor Awam (EKSA) KPKM diuruskan dalam tempoh setahun. (Lib)",                                                                                    4, "Urusan", "count", 0),
  t(412, 12,  "Peratus pengemaskinian rekod kehadiran bertugas pegawai dan kakitangan Unit Perpustakaan ke dalam sistem e-Punctual sebelum 10 haribulan bulan berikutnya. (Lib)",                                100, "%", "percent", 0),
  t(413, 13,  "Peratus penjanaan kelayakan cuti tahunan dan Gantian Cuti Rehat (GCR) bagi pegawai dan kakitangan Unit Perpustakaan dalam tempoh 14 hari bekerja dari tarikh arahan BPSM diterima. (Lib)",      100, "%", "percent", 0),
  t(414, 14,  "Peratus pengurusan aset dan stor di Unit Perpustakaan pada setiap tahun. (Lib)",                                                                                                                  100, "%", "percent", 0),
];

// ─── SEKSYEN 5 – Seksyen Sokongan Operasi (33 tasks) ────────────────────────────────────────
const s5Tasks: Task[] = [
  t(
    501,
    1,
    "Perolehan Bekalan Pejabat",
    4,
    "Tender",
    "count",
    4,
  ),
  t(
    502,
    2,
    "Proses Sebut Harga Perkhidmatan",
    12,
    "Sebut Harga",
    "count",
    9,
  ),
  t(
    503,
    3,
    "Pengurusan Kontrak Perkhidmatan",
    100,
    "%",
    "percent",
    90,
  ),
  t(
    504,
    4,
    "Perolehan Peralatan ICT",
    3,
    "Perolehan",
    "count",
    2,
  ),
  t(
    505,
    5,
    "Semakan & Pengesahan LO/PO",
    100,
    "%",
    "percent",
    96,
  ),
  t(
    506,
    6,
    "Pengurusan Vendor & Pembekal",
    100,
    "%",
    "percent",
    88,
  ),
  t(
    507,
    7,
    "Pemantauan Pelaksanaan Kontrak",
    8,
    "Kontrak",
    "count",
    6,
  ),
  t(
    508,
    8,
    "Penyediaan Spesifikasi Perolehan",
    10,
    "Spesifikasi",
    "count",
    7,
  ),
  t(
    509,
    9,
    "Pengurusan Panel Sebut Harga",
    1,
    "Pusingan",
    "count",
    1,
  ),
  t(
    510,
    10,
    "Laporan Status Perolehan Bulanan",
    12,
    "Laporan",
    "count",
    6,
  ),
  t(
    511,
    11,
    "Perolehan Kerja Pembaikan Kecil",
    5,
    "Kerja",
    "count",
    4,
  ),
  t(
    512,
    12,
    "Pengurusan Jaminan Pelaksanaan",
    100,
    "%",
    "percent",
    92,
  ),
  t(
    513,
    13,
    "Pematuhan Prosedur Perolehan Kerajaan",
    100,
    "%",
    "percent",
    97,
  ),
  t(
    514,
    14,
    "Semakan Prestasi Vendor",
    2,
    "Semakan",
    "count",
    1,
  ),
  t(
    515,
    15,
    "Pengurusan Perolehan Terus",
    20,
    "Kes",
    "count",
    16,
  ),
  t(
    516,
    16,
    "Penyediaan Kertas Jemaah",
    3,
    "Kertas",
    "count",
    2,
  ),
  t(
    517,
    17,
    "Pengurusan ePerolehan (eProcurement)",
    100,
    "%",
    "percent",
    85,
  ),
  t(
    518,
    18,
    "Perolehan Ubahsuai & Renovasi",
    2,
    "Projek",
    "count",
    1,
  ),
  t(
    519,
    19,
    "Laporan Perolehan Suku Tahun",
    4,
    "Laporan",
    "count",
    2,
  ),
  t(
    520,
    20,
    "Penyelarasan Jawatankuasa Sebut Harga",
    12,
    "Mesyuarat",
    "count",
    6,
  ),
  t(521, 21, "Audit Perolehan Dalaman", 1, "Audit", "count", 1),
  t(
    522,
    22,
    "Pengurusan Kontrak Pembersihan Bangunan",
    1,
    "Kontrak",
    "count",
    1,
  ),
  t(
    523,
    23,
    "Perolehan Perabot & Kelengkapan",
    2,
    "Perolehan",
    "count",
    1,
  ),
  t(
    524,
    24,
    "Pemantauan Penggunaan MyProcurement",
    100,
    "%",
    "percent",
    80,
  ),
  t(
    525,
    25,
    "Pengurusan Penyimpanan Dokumen Perolehan",
    100,
    "%",
    "percent",
    93,
  ),
  t(
    526,
    26,
    "Penilaian Tawaran & Cadangan",
    6,
    "Penilaian",
    "count",
    4,
  ),
  t(
    527,
    27,
    "Pengurusan Lesen & Permit Kontraktor",
    100,
    "%",
    "percent",
    88,
  ),
  t(
    528,
    28,
    "Perolehan Perisian & Lesen ICT",
    2,
    "Perolehan",
    "count",
    2,
  ),
  t(
    529,
    29,
    "Pemantauan Projek Pembangunan",
    3,
    "Projek",
    "count",
    2,
  ),
  t(
    530,
    30,
    "Laporan Penjimatan Kos Perolehan",
    2,
    "Laporan",
    "count",
    1,
  ),
  t(
    531,
    31,
    "Penyediaan Draf Kontrak",
    6,
    "Kontrak",
    "count",
    4,
  ),
  t(
    532,
    32,
    "Pengesahan Sijil Siap Kerja",
    5,
    "Sijil",
    "count",
    4,
  ),
  t(
    533,
    33,
    "Pematuhan Dasar Belian Dalam Negara",
    100,
    "%",
    "percent",
    95,
  ),
];

function avgCompletion(tasks: Task[]): number {
  return Math.round(
    tasks.reduce((sum, t) => sum + t.peratusan, 0) /
      tasks.length,
  );
}

export const sections: Section[] = [
  {
    id: "s1",
    name: "Seksyen 1",
    fullName: "Pengurusan & Kewangan",
    color: "#2A9D5C",
    gradient: "from-green-950/80 to-green-900/30",
    tasks: s1Tasks,
  },
  {
    id: "s2",
    name: "Seksyen 2",
    fullName: "Kualiti, Majlis & Protokol",
    color: "#2A9D5C",
    gradient: "from-green-950/80 to-green-900/30",
    tasks: s2Tasks,
  },
  {
    id: "s3",
    name: "Seksyen 3",
    fullName: "Pengurusan Aset Awam",
    color: "#2A9D5C",
    gradient: "from-green-950/80 to-green-900/30",
    tasks: s3Tasks,
  },
  {
    id: "s4",
    name: "Seksyen 4",
    fullName: "Librari",
    color: "#2A9D5C",
    gradient: "from-green-950/80 to-green-900/30",
    tasks: s4Tasks,
  },
];

// Per-section analysis: complexity, budget sufficiency, staffing — monthly Jan–Jun 2026
// Metrics:
//   complexity  — indeks kompleksiti tugasan (0–100, lebih tinggi = lebih kompleks)
//   kakitangan  — jumlah kakitangan sebenar (orang) — dipapar sebagai nilai mutlak
//   masaPatuh   — % tugasan dilaksanakan mengikut masa / tempoh yang ditetapkan (0–100)
export const sectionAnalysis: Record<string, {
  complexity: number; kakitangan: number; masaPatuh: number;
  monthly: { month: string; complexity: number; kakitangan: number; masaPatuh: number }[];
}> = {
  // S1: Bahagian Pentadbiran — 70 tugasan, ~25 kakitangan
  s1: {
    complexity: 82, kakitangan: 25, masaPatuh: 78,
    monthly: [
      { month: "Jan", complexity: 65, kakitangan: 25, masaPatuh: 60 },
      { month: "Feb", complexity: 70, kakitangan: 25, masaPatuh: 65 },
      { month: "Mac", complexity: 74, kakitangan: 25, masaPatuh: 70 },
      { month: "Apr", complexity: 78, kakitangan: 25, masaPatuh: 74 },
      { month: "Mei", complexity: 80, kakitangan: 25, masaPatuh: 76 },
      { month: "Jun", complexity: 82, kakitangan: 25, masaPatuh: 78 },
    ],
  },
  // S2: Kualiti, Majlis & Protokol — 17 tugasan, ~8 kakitangan
  s2: {
    complexity: 55, kakitangan: 8, masaPatuh: 85,
    monthly: [
      { month: "Jan", complexity: 40, kakitangan: 8, masaPatuh: 72 },
      { month: "Feb", complexity: 44, kakitangan: 8, masaPatuh: 76 },
      { month: "Mac", complexity: 48, kakitangan: 8, masaPatuh: 79 },
      { month: "Apr", complexity: 51, kakitangan: 8, masaPatuh: 82 },
      { month: "Mei", complexity: 53, kakitangan: 8, masaPatuh: 84 },
      { month: "Jun", complexity: 55, kakitangan: 8, masaPatuh: 85 },
    ],
  },
  // S3: Pengurusan Aset Awam — 50 tugasan, ~18 kakitangan
  s3: {
    complexity: 76, kakitangan: 18, masaPatuh: 71,
    monthly: [
      { month: "Jan", complexity: 58, kakitangan: 18, masaPatuh: 55 },
      { month: "Feb", complexity: 63, kakitangan: 18, masaPatuh: 60 },
      { month: "Mac", complexity: 67, kakitangan: 18, masaPatuh: 64 },
      { month: "Apr", complexity: 71, kakitangan: 18, masaPatuh: 67 },
      { month: "Mei", complexity: 74, kakitangan: 18, masaPatuh: 70 },
      { month: "Jun", complexity: 76, kakitangan: 18, masaPatuh: 71 },
    ],
  },
  // S4: Librari — 14 tugasan, ~7 kakitangan
  s4: {
    complexity: 42, kakitangan: 7, masaPatuh: 90,
    monthly: [
      { month: "Jan", complexity: 30, kakitangan: 7, masaPatuh: 78 },
      { month: "Feb", complexity: 34, kakitangan: 7, masaPatuh: 82 },
      { month: "Mac", complexity: 37, kakitangan: 7, masaPatuh: 85 },
      { month: "Apr", complexity: 39, kakitangan: 7, masaPatuh: 87 },
      { month: "Mei", complexity: 41, kakitangan: 7, masaPatuh: 89 },
      { month: "Jun", complexity: 42, kakitangan: 7, masaPatuh: 90 },
    ],
  },
};

export function getSectionAvg(sectionId: string): number {
  const sec = sections.find((s) => s.id === sectionId);
  return sec ? avgCompletion(sec.tasks) : 0;
}

export const paperlessProgram = {
  target: 100,
  current: 68,
  milestones: [
    { label: "Fasa 1 - Surat Digital", done: true },
    { label: "Fasa 2 - e-Fail", done: true },
    { label: "Fasa 3 - e-Laporan", done: false },
    { label: "Fasa 4 - Sifar Kertas", done: false },
  ],
};

export const eventsThisMonth = [
  {
    date: "10 Jun",
    title: "Mesyuarat Pengurusan Bahagian",
    type: "Mesyuarat",
  },
  {
    date: "12 Jun",
    title: "Program Kebajikan Kakitangan",
    type: "Program",
  },
  {
    date: "17 Jun",
    title: "Audit Dalaman Seksyen 4",
    type: "Audit",
  },
  {
    date: "20 Jun",
    title: "Majlis Anugerah Perkhidmatan",
    type: "Majlis",
  },
  {
    date: "25 Jun",
    title: "Kursus Pengurusan Stres",
    type: "Kursus",
  },
  {
    date: "30 Jun",
    title: "Tutup Akaun Separuh Tahun",
    type: "Kewangan",
  },
];