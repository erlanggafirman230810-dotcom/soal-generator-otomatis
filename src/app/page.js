"use client";

import { useEffect, useMemo, useState } from "react";

const kurikulumOptions = [
  {
    id: "merdeka",
    title: "Merdeka",
    subtitle: "Deep Learning",
    desc: "Pendekatan Deep Learning dengan Profil Pelajar Pancasila. Format soal mengikuti standar terbaru.",
    tags: ["HOTS (C4-C6)", "Kontekstual", "Profil Pelajar Pancasila", "Asesmen Formatif & Sumatif"],
    icon: "🎓",
  },
  {
    id: "kbc",
    title: "KBC",
    subtitle: "Madrasah",
    desc: "Kurikulum berbasis kompetensi untuk madrasah dengan pendekatan adaptif dan terstruktur.",
    tags: ["Religius", "Kompetensi", "Kontekstual"],
    icon: "💚",
  },
  {
    id: "k13",
    title: "K13",
    subtitle: "Kurikulum 2013",
    desc: "Format penilaian berbasis Kurikulum 2013 dengan pendekatan tematik dan penilaian kompetensi.",
    tags: ["Pengetahuan", "Keterampilan", "Sikap"],
    icon: "📙",
  },
  {
    id: "hybrid",
    title: "Hybrid",
    subtitle: "Gabungan",
    desc: "Gabungan pendekatan modern dan konvensional sesuai kebutuhan sekolah atau guru.",
    tags: ["Fleksibel", "Campuran", "Adaptive"],
    icon: "🟣",
  },
];

const jenjangData = {
  "SD/MI": {
    kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"],
    mapel: [
      "Bahasa Indonesia",
      "Matematika",
      "IPAS",
      "PPKn",
      "Seni Budaya",
      "PJOK",
      "Bahasa Inggris",
      "Pendidikan Agama",
    ],
  },
  "SMP/MTs": {
    kelas: ["Kelas 7", "Kelas 8", "Kelas 9"],
    mapel: [
      "Bahasa Indonesia",
      "Matematika",
      "IPA",
      "IPS",
      "PPKn",
      "Bahasa Inggris",
      "Informatika",
      "PJOK",
      "Pendidikan Agama",
    ],
  },
  "SMA/MA": {
    kelas: ["Kelas 10", "Kelas 11", "Kelas 12"],
    mapel: [
      "Bahasa Indonesia",
      "Matematika",
      "Biologi",
      "Fisika",
      "Kimia",
      "Ekonomi",
      "Sejarah",
      "Geografi",
      "Sosiologi",
      "Bahasa Inggris",
      "Informatika",
      "Pendidikan Agama",
    ],
  },
};

const asesmenOptions = [
  "Sumatif Harian",
  "Sumatif Tengah Semester (STS)",
  "Sumatif Akhir Semester (SAS)",
];

const opsiJawabanOptions = ["4 Opsi (A-D)", "5 Opsi (A-E)"];

const cognitiveLevels = [
  { id: "C1", label: "Mengingat" },
  { id: "C2", label: "Memahami" },
  { id: "C3", label: "Menerapkan" },
  { id: "C4", label: "Menganalisis" },
  { id: "C5", label: "Mengevaluasi" },
  { id: "C6", label: "Mencipta" },
];

const questionTypesInitial = {
  "Pilihan Ganda": 30,
  "Isian Singkat": 10,
  "Essay/Uraian": 10,
  "PG Kompleks": 0,
  "Benar/Salah": 0,
  "Menjodohkan": 0,
  "Urutan": 0,
  "Isi Tabel": 0,
  "Sebab-Akibat": 0,
};

const visualInitial = {
  "Soal dengan Ilustrasi AI": 0,
  "Soal dengan Diagram/Grafik": 0,
  "Soal Peta Konsep": 0,
};

function StepperInput({ value, onChange, min = 0, step = 5, className = "" }) {
  const decrease = () => {
    const next = Math.max(min, Number(value || 0) - step);
    onChange(next);
  };

  const increase = () => {
    const next = Number(value || 0) + step;
    onChange(next);
  };

  const handleDirectChange = (e) => {
    const raw = e.target.value.replace(/\D/g, "");
    if (raw === "") {
      onChange(0);
      return;
    }
    onChange(Number(raw));
  };

  const normalizeToStep = () => {
    const normalized = Math.max(min, Math.round(Number(value || 0) / step) * step);
    onChange(normalized);
  };

  return (
    <div className={`flex items-center overflow-hidden rounded-2xl border border-slate-200 bg-white ${className}`}>
      <button
        type="button"
        onClick={decrease}
        className="w-10 h-12 text-lg font-bold text-slate-500 hover:bg-slate-50"
      >
        -
      </button>
      <input
        type="text"
        value={value}
        onChange={handleDirectChange}
        onBlur={normalizeToStep}
        className="h-12 w-full text-center font-semibold outline-none"
      />
      <button
        type="button"
        onClick={increase}
        className="w-10 h-12 text-lg font-bold text-slate-500 hover:bg-slate-50"
      >
        +
      </button>
    </div>
  );
}

function Card({ title, children, rightText }) {
  return (
    <section className="rounded-[28px] bg-white p-5 md:p-6 shadow-sm border border-white/70">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-[18px] font-bold text-slate-800">{title}</h2>
        {rightText ? <span className="text-sm text-slate-400">{rightText}</span> : null}
      </div>
      {children}
    </section>
  );
}

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("belum");
  const [connectionMessage, setConnectionMessage] = useState("Belum terhubung ke Gemini.");
  const [checkingConnection, setCheckingConnection] = useState(false);

  const [kurikulum, setKurikulum] = useState("merdeka");
  const [namaGuru, setNamaGuru] = useState("");
  const [namaSekolah, setNamaSekolah] = useState("");
  const [jenjang, setJenjang] = useState("SD/MI");
  const [kelas, setKelas] = useState("Kelas 1");
  const [mataPelajaran, setMataPelajaran] = useState("");
  const [topikMateri, setTopikMateri] = useState("");

  const [materiMode, setMateriMode] = useState("Tanpa Materi");
  const [manualMateri, setManualMateri] = useState("");
  const [instruksiTambahan, setInstruksiTambahan] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");

  const [jenisAsesmen, setJenisAsesmen] = useState("Sumatif Tengah Semester (STS)");
  const [opsiJawaban, setOpsiJawaban] = useState("4 Opsi (A-D)");
  const [questionTypes, setQuestionTypes] = useState(questionTypesInitial);

  const [difficulty, setDifficulty] = useState({
    Mudah: 30,
    Sedang: 50,
    Sulit: 20,
  });

  const [activeCognitive, setActiveCognitive] = useState(["C2", "C3", "C4"]);
  const [visualCounts, setVisualCounts] = useState(visualInitial);

  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [resultText, setResultText] = useState("");

  useEffect(() => {
    const savedKey = localStorage.getItem("gemini_api_key");
    if (savedKey) {
      setApiKey(savedKey);
      setConnectionStatus("tersimpan");
      setConnectionMessage("API key tersimpan di browser. Klik Simpan & Hubungkan untuk verifikasi.");
    }
  }, []);

  const kelasOptions = useMemo(() => jenjangData[jenjang].kelas, [jenjang]);
  const mapelOptions = useMemo(() => jenjangData[jenjang].mapel, [jenjang]);

  const totalQuestionTypes = useMemo(() => {
    return Object.values(questionTypes).reduce((a, b) => a + b, 0);
  }, [questionTypes]);

  const totalVisual = useMemo(() => {
    return Object.values(visualCounts).reduce((a, b) => a + b, 0);
  }, [visualCounts]);

  const totalDifficulty = useMemo(() => {
    return Object.values(difficulty).reduce((a, b) => a + b, 0);
  }, [difficulty]);

  const selectedCurriculum = kurikulumOptions.find((item) => item.id === kurikulum);

  const updateQuestionType = (key, value) => {
    setQuestionTypes((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updateDifficulty = (key, value) => {
    setDifficulty((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updateVisual = (key, value) => {
    setVisualCounts((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const toggleCognitive = (id) => {
    setActiveCognitive((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const onChangeJenjang = (value) => {
    setJenjang(value);
    setKelas(jenjangData[value].kelas[0]);
    setMataPelajaran("");
  };

  const onUploadFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
  };

  const handleConnectApi = async () => {
    if (!apiKey.trim()) {
      alert("Masukkan API key dulu.");
      return;
    }

    setCheckingConnection(true);
    setConnectionStatus("mengecek");
    setConnectionMessage("Sedang memeriksa koneksi ke Gemini...");

    try {
      const response = await fetch("/api/connect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ apiKey }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Gagal menghubungkan API key.");
      }

      localStorage.setItem("gemini_api_key", apiKey);

      setConnectionStatus("terhubung");
      setConnectionMessage("API key valid. Web sudah terhubung ke Gemini.");
      alert("Berhasil terhubung ke Gemini.");
    } catch (error) {
      setConnectionStatus("gagal");
      setConnectionMessage(error.message || "API key tidak valid.");
      alert(error.message || "API key tidak valid.");
    } finally {
      setCheckingConnection(false);
    }
  };

  const handleGenerate = async () => {
    if (!apiKey.trim()) {
      alert("Masukkan API key dulu.");
      return;
    }

    if (connectionStatus !== "terhubung") {
      alert("Hubungkan API key ke Gemini dulu dengan klik 'Simpan & Hubungkan'.");
      return;
    }

    if (!namaGuru.trim()) {
      alert("Nama guru wajib diisi.");
      return;
    }

    if (!namaSekolah.trim()) {
      alert("Nama sekolah wajib diisi.");
      return;
    }

    if (!mataPelajaran.trim()) {
      alert("Mata pelajaran wajib dipilih.");
      return;
    }

    if (!topikMateri.trim()) {
      alert("Topik/Materi wajib diisi.");
      return;
    }

    if (totalQuestionTypes <= 0) {
      alert("Jumlah per tipe soal harus lebih dari 0.");
      return;
    }

    if (totalDifficulty !== 100) {
      alert("Proporsi tingkat kesulitan harus total 100%.");
      return;
    }

    if (activeCognitive.length === 0) {
      alert("Pilih minimal satu level kognitif C1-C6.");
      return;
    }

    if ((materiMode === "PDF" || materiMode === "TXT") && !uploadedFileName) {
      alert(`Silakan upload file ${materiMode} terlebih dahulu.`);
      return;
    }

    if (materiMode === "Ketik Manual" && !manualMateri.trim()) {
      alert("Isi materi manual terlebih dahulu.");
      return;
    }

    setLoading(true);
    setGenerated(false);
    setResultText("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          apiKey,
          kurikulum: selectedCurriculum?.title || kurikulum,
          namaGuru,
          namaSekolah,
          jenjang,
          kelas,
          mataPelajaran,
          topikMateri,
          materiMode,
          manualMateri,
          instruksiTambahan,
          uploadedFileName,
          jenisAsesmen,
          opsiJawaban,
          questionTypes,
          difficulty,
          activeCognitive,
          visualCounts,
          totalQuestionTypes,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Gagal membuat soal.");
      }

      setResultText(data.result);
      setGenerated(true);
    } catch (error) {
      setResultText(`Error: ${error.message}`);
      setGenerated(true);
    } finally {
      setLoading(false);
    }
  };

  const renderConnectionBadge = () => {
    if (connectionStatus === "terhubung") {
      return (
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
          Terhubung
        </span>
      );
    }

    if (connectionStatus === "gagal") {
      return (
        <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
          Gagal
        </span>
      );
    }

    if (connectionStatus === "mengecek") {
      return (
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
          Mengecek...
        </span>
      );
    }

    if (connectionStatus === "tersimpan") {
      return (
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
          Tersimpan
        </span>
      );
    }

    return (
      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
        Belum Terhubung
      </span>
    );
  };

  return (
    <main className="min-h-screen bg-[#f5f3ff] px-4 py-5 md:px-6">
      <div className="mx-auto max-w-[1320px]">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[500px_minmax(0,1fr)]">
          <div className="space-y-5">
            <Card title="🔑 API Key Gemini">
              <div className="mb-3 flex items-center justify-between gap-3 flex-wrap">
                <p className="text-sm text-slate-500">
                  Masukkan API key lalu klik <b>Simpan & Hubungkan</b>
                </p>
                {renderConnectionBadge()}
              </div>

              <input
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Masukkan API Key Gemini"
                className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none mb-3"
              />

              <button
                type="button"
                onClick={handleConnectApi}
                disabled={checkingConnection}
                className="h-12 w-full rounded-2xl bg-[#6d5efc] text-white font-bold hover:opacity-95 disabled:opacity-70"
              >
                {checkingConnection ? "Sedang Menghubungkan..." : "Simpan & Hubungkan"}
              </button>

              <p className="mt-3 text-sm text-slate-500">{connectionMessage}</p>
            </Card>

            <Card title="📘 Pilih Kurikulum">
              <div className="grid grid-cols-2 gap-3">
                {kurikulumOptions.map((item) => {
                  const active = kurikulum === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setKurikulum(item.id)}
                      className={`rounded-[18px] border p-4 text-left transition ${
                        active
                          ? "border-[#7468ff] bg-[#f1efff] shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${
                            item.id === "merdeka"
                              ? "bg-[#eef0ff]"
                              : item.id === "kbc"
                              ? "bg-[#ecfff8]"
                              : item.id === "k13"
                              ? "bg-[#fff8de]"
                              : "bg-[#f5ecff]"
                          }`}
                        >
                          {item.icon}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{item.title}</p>
                          <p className="text-sm text-slate-500">{item.subtitle}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-[18px] border border-[#dcd7ff] bg-[#f5f4ff] p-4">
                <p className="font-bold text-[15px] text-[#5c52d9]">
                  {selectedCurriculum?.title === "Merdeka"
                    ? "Kurikulum Merdeka"
                    : selectedCurriculum?.title}
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {selectedCurriculum?.desc}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedCurriculum?.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#ddd8ff] bg-white px-3 py-1 text-xs text-[#5c52d9]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Card>

            <Card title="🪪 Identitas Soal">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-600">Nama Guru</label>
                  <input
                    type="text"
                    value={namaGuru}
                    onChange={(e) => setNamaGuru(e.target.value)}
                    placeholder="Masukkan nama"
                    className="h-12 w-full rounded-2xl border border-[#8f84ff] px-4 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-600">Nama Sekolah</label>
                  <input
                    type="text"
                    value={namaSekolah}
                    onChange={(e) => setNamaSekolah(e.target.value)}
                    placeholder="SDN/SMPN/..."
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-600">Jenjang</label>
                  <select
                    value={jenjang}
                    onChange={(e) => onChangeJenjang(e.target.value)}
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none"
                  >
                    {Object.keys(jenjangData).map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-600">Kelas</label>
                  <select
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none"
                  >
                    {kelasOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm text-slate-600">Mata Pelajaran</label>
                  <select
                    value={mataPelajaran}
                    onChange={(e) => setMataPelajaran(e.target.value)}
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none"
                  >
                    <option value="">-- Pilih Mata Pelajaran --</option>
                    {mapelOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm text-slate-600">
                    Topik/Materi <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={topikMateri}
                    onChange={(e) => setTopikMateri(e.target.value)}
                    placeholder="Contoh: Teorema Pythagoras, Fotosintesis, dll"
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none"
                  />
                </div>
              </div>
            </Card>

            <Card title="📗 Materi Referensi" rightText="(Opsional)">
              <div className="mb-4 flex items-start gap-2 text-sm text-slate-500">
                <span className="mt-0.5">ℹ️</span>
                <p>
                  Jika tidak diisi, AI akan membuat soal berdasarkan topik di atas
                </p>
              </div>

              <div className="mb-4 flex flex-wrap gap-3">
                {["Tanpa Materi", "PDF", "TXT", "Ketik Manual"].map((item) => {
                  const active = materiMode === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setMateriMode(item)}
                      className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                        active
                          ? "bg-[#17c29b] text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>

              {(materiMode === "PDF" || materiMode === "TXT") && (
                <div className="mb-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                  <label className="block cursor-pointer rounded-xl bg-white px-4 py-3 text-sm text-slate-700 border border-slate-200 hover:bg-slate-50">
                    Upload file {materiMode}
                    <input
                      type="file"
                      accept={materiMode === "PDF" ? ".pdf" : ".txt"}
                      onChange={onUploadFile}
                      className="hidden"
                    />
                  </label>
                  <p className="mt-2 text-sm text-slate-500">
                    {uploadedFileName ? `File dipilih: ${uploadedFileName}` : "Belum ada file dipilih"}
                  </p>
                </div>
              )}

              {materiMode === "Ketik Manual" && (
                <textarea
                  value={manualMateri}
                  onChange={(e) => setManualMateri(e.target.value)}
                  placeholder="Ketik materi referensi di sini..."
                  className="mb-4 min-h-[140px] w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none resize-none"
                />
              )}

              {materiMode !== "Tanpa Materi" && (
                <textarea
                  value={instruksiTambahan}
                  onChange={(e) => setInstruksiTambahan(e.target.value)}
                  placeholder='Instruksi tambahan, contoh: "Fokus pada bab 3"'
                  className="min-h-[100px] w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none resize-none"
                />
              )}
            </Card>

            <Card title="⚙️ Konfigurasi Soal">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-600">Jenis Asesmen</label>
                  <select
                    value={jenisAsesmen}
                    onChange={(e) => setJenisAsesmen(e.target.value)}
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none"
                  >
                    {asesmenOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-600">Opsi Jawaban (PG)</label>
                  <select
                    value={opsiJawaban}
                    onChange={(e) => setOpsiJawaban(e.target.value)}
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none"
                  >
                    {opsiJawabanOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <p className="font-semibold text-slate-700">Jumlah Per Tipe Soal</p>
                <span className="rounded-full bg-[#eef0ff] px-3 py-1 text-sm font-bold text-[#5a53d6]">
                  Total: {totalQuestionTypes}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm text-slate-600">Pilihan Ganda</label>
                  <StepperInput
                    value={questionTypes["Pilihan Ganda"]}
                    onChange={(v) => updateQuestionType("Pilihan Ganda", v)}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-600">Isian Singkat</label>
                  <StepperInput
                    value={questionTypes["Isian Singkat"]}
                    onChange={(v) => updateQuestionType("Isian Singkat", v)}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-600">Essay/Uraian</label>
                  <StepperInput
                    value={questionTypes["Essay/Uraian"]}
                    onChange={(v) => updateQuestionType("Essay/Uraian", v)}
                  />
                </div>

                <div className="rounded-2xl bg-[#eef4ff] p-3">
                  <label className="mb-2 block text-sm text-[#5b68d7]">PG Kompleks</label>
                  <StepperInput
                    value={questionTypes["PG Kompleks"]}
                    onChange={(v) => updateQuestionType("PG Kompleks", v)}
                    className="border-[#cad8ff]"
                  />
                </div>

                <div className="rounded-2xl bg-[#effff8] p-3">
                  <label className="mb-2 block text-sm text-[#28a97e]">Benar/Salah</label>
                  <StepperInput
                    value={questionTypes["Benar/Salah"]}
                    onChange={(v) => updateQuestionType("Benar/Salah", v)}
                    className="border-[#bdeed8]"
                  />
                </div>

                <div className="rounded-2xl bg-[#faf2ff] p-3">
                  <label className="mb-2 block text-sm text-[#b05ad8]">Menjodohkan</label>
                  <StepperInput
                    value={questionTypes["Menjodohkan"]}
                    onChange={(v) => updateQuestionType("Menjodohkan", v)}
                    className="border-[#e5ccff]"
                  />
                </div>

                <div className="rounded-2xl bg-[#fffbea] p-3">
                  <label className="mb-2 block text-sm text-[#c2a100]">Urutan</label>
                  <StepperInput
                    value={questionTypes["Urutan"]}
                    onChange={(v) => updateQuestionType("Urutan", v)}
                    className="border-[#f5e7a7]"
                  />
                </div>

                <div className="rounded-2xl bg-[#eefcff] p-3">
                  <label className="mb-2 block text-sm text-[#17a2c3]">Isi Tabel</label>
                  <StepperInput
                    value={questionTypes["Isi Tabel"]}
                    onChange={(v) => updateQuestionType("Isi Tabel", v)}
                    className="border-[#bfefff]"
                  />
                </div>

                <div className="rounded-2xl bg-[#fff1f3] p-3">
                  <label className="mb-2 block text-sm text-[#d25a82]">Sebab-Akibat</label>
                  <StepperInput
                    value={questionTypes["Sebab-Akibat"]}
                    onChange={(v) => updateQuestionType("Sebab-Akibat", v)}
                    className="border-[#ffd4df]"
                  />
                </div>
              </div>

              <div className="mt-6">
                <p className="mb-3 font-semibold text-slate-700">Proporsi Tingkat Kesulitan (%)</p>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-2xl bg-[#eafff1] p-3">
                    <label className="mb-2 block text-sm text-slate-600">Mudah</label>
                    <StepperInput
                      value={difficulty.Mudah}
                      onChange={(v) => updateDifficulty("Mudah", v)}
                      className="border-[#b8efc6]"
                    />
                  </div>

                  <div className="rounded-2xl bg-[#fffbe8] p-3">
                    <label className="mb-2 block text-sm text-slate-600">Sedang</label>
                    <StepperInput
                      value={difficulty.Sedang}
                      onChange={(v) => updateDifficulty("Sedang", v)}
                      className="border-[#f0e1a0]"
                    />
                  </div>

                  <div className="rounded-2xl bg-[#fff1f1] p-3">
                    <label className="mb-2 block text-sm text-slate-600">Sulit</label>
                    <StepperInput
                      value={difficulty.Sulit}
                      onChange={(v) => updateDifficulty("Sulit", v)}
                      className="border-[#f2c6c6]"
                    />
                  </div>
                </div>

                <p className={`mt-2 text-sm ${totalDifficulty === 100 ? "text-green-600" : "text-red-500"}`}>
                  Total proporsi: {totalDifficulty}% {totalDifficulty === 100 ? "✓" : "(harus 100%)"}
                </p>
              </div>

              <div className="mt-6">
                <p className="mb-3 font-semibold text-slate-700">Level Kognitif (C1-C6)</p>
                <div className="flex flex-wrap gap-3">
                  {cognitiveLevels.map((item) => {
                    const active = activeCognitive.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleCognitive(item.id)}
                        className={`flex w-[88px] flex-col items-center justify-center rounded-full border px-3 py-3 text-center transition ${
                          active
                            ? "border-[#7c5cff] bg-[#7c5cff] text-white"
                            : "border-slate-300 bg-white text-slate-700"
                        }`}
                      >
                        <span className="font-bold">{item.id}</span>
                        <span className={`mt-1 text-[11px] ${active ? "text-white/90" : "text-slate-500"}`}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6">
                <p className="mb-3 font-semibold text-slate-700">🖼️ Visual & Multimedia (Opsional)</p>

                <div className="space-y-3">
                  <div className="rounded-2xl bg-[#faf3ff] p-4">
                    <div className="mb-2 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-[#9a55c9]">🎨 Soal dengan Ilustrasi AI</p>
                        <p className="text-sm text-slate-500">
                          Jumlah soal yang perlu gambar ilustrasi
                        </p>
                      </div>
                      <div className="w-[150px]">
                        <StepperInput
                          value={visualCounts["Soal dengan Ilustrasi AI"]}
                          onChange={(v) => updateVisual("Soal dengan Ilustrasi AI", v)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#effff8] p-4">
                    <div className="mb-2 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-[#1ea97a]">📊 Soal dengan Diagram/Grafik</p>
                        <p className="text-sm text-slate-500">
                          Jumlah soal berbasis data visual
                        </p>
                      </div>
                      <div className="w-[150px]">
                        <StepperInput
                          value={visualCounts["Soal dengan Diagram/Grafik"]}
                          onChange={(v) => updateVisual("Soal dengan Diagram/Grafik", v)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#fffbea] p-4">
                    <div className="mb-2 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-[#c09a00]">🧩 Soal Peta Konsep</p>
                        <p className="text-sm text-slate-500">
                          Jumlah soal dengan peta konsep
                        </p>
                      </div>
                      <div className="w-[150px]">
                        <StepperInput
                          value={visualCounts["Soal Peta Konsep"]}
                          onChange={(v) => updateVisual("Soal Peta Konsep", v)}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-2 text-sm text-slate-500">Total soal visual: {totalVisual}</p>
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={loading}
                className="mt-6 h-14 w-full rounded-2xl bg-gradient-to-r from-[#5973ff] to-[#7e49df] text-white font-bold shadow-md transition hover:opacity-95 disabled:opacity-70"
              >
                {loading ? "Sedang Membuat Soal..." : "✨ Buat Soal Otomatis"}
              </button>
            </Card>
          </div>

          <div className="rounded-[28px] bg-white p-6 shadow-sm min-h-[860px] border border-white/70">
            {!generated && !loading && (
              <div className="flex h-full min-h-[760px] flex-col items-center justify-center text-center">
                <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[#eef0ff] text-4xl">
                  📝
                </div>
                <h3 className="text-[34px] font-bold text-slate-700">
                  {connectionStatus === "terhubung" ? "Siap Membuat Soal" : "Hubungkan API Key Dulu"}
                </h3>
                <p className="mt-3 max-w-[420px] text-lg leading-8 text-slate-500">
                  {connectionStatus === "terhubung"
                    ? 'Lengkapi form di sebelah kiri, lalu klik tombol "Buat Soal Otomatis"'
                    : 'Masukkan API key Gemini, lalu klik "Simpan & Hubungkan" terlebih dahulu'}
                </p>
              </div>
            )}

            {loading && (
              <div className="flex h-full min-h-[760px] flex-col items-center justify-center text-center">
                <div className="mb-5 h-16 w-16 animate-spin rounded-full border-4 border-[#dcd7ff] border-t-[#6d5efc]" />
                <h3 className="text-[32px] font-bold text-slate-700">Sedang Membuat Soal</h3>
                <p className="mt-3 text-lg text-slate-500">
                  Mohon tunggu, sistem sedang memproses permintaan Anda...
                </p>
              </div>
            )}

            {generated && !loading && (
              <div className="h-full">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-2xl font-bold text-slate-800">Hasil Soal</h3>
                    <p className="text-sm text-slate-500">
                      Hasil generate dari Gemini
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setGenerated(false);
                      setResultText("");
                    }}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    Reset
                  </button>
                </div>

                <div className="custom-scrollbar min-h-[760px] overflow-auto rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <pre className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                    {resultText}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}