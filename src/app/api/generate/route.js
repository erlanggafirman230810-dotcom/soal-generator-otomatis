function buildQuestionTypeText(questionTypes) {
  return Object.entries(questionTypes)
    .map(([key, value]) => `- ${key}: ${value}`)
    .join("\n");
}

function buildVisualText(visualCounts) {
  return Object.entries(visualCounts)
    .map(([key, value]) => `- ${key}: ${value}`)
    .join("\n");
}

export async function POST(request) {
  try {
    const body = await request.json();

    const {
      apiKey,
      kurikulum,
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
    } = body;

    if (!apiKey || !apiKey.trim()) {
      return Response.json(
        { success: false, error: "API key wajib diisi." },
        { status: 400 }
      );
    }

    if (!namaGuru || !namaSekolah || !mataPelajaran || !topikMateri) {
      return Response.json(
        { success: false, error: "Data identitas soal belum lengkap." },
        { status: 400 }
      );
    }

    const materiText =
      materiMode === "Tanpa Materi"
        ? `Gunakan topik utama berikut sebagai dasar soal: ${topikMateri}`
        : materiMode === "Ketik Manual"
        ? `Materi referensi manual:\n${manualMateri || "-"}`
        : `User memilih upload file (${materiMode}): ${uploadedFileName || "nama file tidak tersedia"}.
Jika isi file tidak tersedia di sistem, fokus tetap ke topik utama: ${topikMateri}`;

    const prompt = `
Anda adalah asisten pembuat soal profesional untuk guru di Indonesia.

Buatkan soal berdasarkan data berikut:

=== KURIKULUM ===
${kurikulum}

=== IDENTITAS SOAL ===
Nama Guru: ${namaGuru}
Nama Sekolah: ${namaSekolah}
Jenjang: ${jenjang}
Kelas: ${kelas}
Mata Pelajaran: ${mataPelajaran}
Topik/Materi: ${topikMateri}

=== MATERI REFERENSI ===
Mode: ${materiMode}
${materiText}

Instruksi Tambahan:
${instruksiTambahan || "-"}

=== KONFIGURASI SOAL ===
Jenis Asesmen: ${jenisAsesmen}
Opsi Jawaban: ${opsiJawaban}
Total Soal: ${totalQuestionTypes}

Jumlah Per Tipe Soal:
${buildQuestionTypeText(questionTypes)}

Proporsi Tingkat Kesulitan:
- Mudah: ${difficulty.Mudah}%
- Sedang: ${difficulty.Sedang}%
- Sulit: ${difficulty.Sulit}%

Level Kognitif Aktif:
${activeCognitive.join(", ")}

Visual & Multimedia:
${buildVisualText(visualCounts)}

=== ATURAN OUTPUT ===
1. Gunakan bahasa Indonesia yang rapi dan jelas.
2. Sesuaikan soal dengan jenjang, kelas, dan mata pelajaran.
3. Kalau ada pilihan ganda, pakai ${opsiJawaban.includes("5") ? "A-E" : "A-D"}.
4. Jangan keluar dari topik.
5. Buat soal terstruktur per tipe soal.
6. Sertakan kunci jawaban di bagian akhir.
7. Untuk soal visual, cukup beri penanda seperti:
   [ILUSTRASI AI]
   [DIAGRAM/GRAFIK]
   [PETA KONSEP]
8. Format hasil harus rapi, siap dibaca guru.
9. Jangan jelaskan prosesmu, langsung keluarkan hasil soal.

Mulai sekarang, keluarkan hasil soal lengkap.
    `.trim();

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey.trim(),
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        {
          success: false,
          error: data?.error?.message || "Gagal generate soal dari Gemini.",
        },
        { status: 500 }
      );
    }

    const result =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Tidak ada hasil dari Gemini.";

    return Response.json({
      success: true,
      result,
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        error: "Terjadi kesalahan pada server.",
        detail: error.message,
      },
      { status: 500 }
    );
  }
}