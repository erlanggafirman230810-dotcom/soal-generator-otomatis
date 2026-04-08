export async function POST(request) {
  try {
    const { apiKey } = await request.json();

    if (!apiKey || !apiKey.trim()) {
      return Response.json(
        { success: false, error: "API key wajib diisi." },
        { status: 400 }
      );
    }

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
              parts: [
                {
                  text: 'Balas hanya dengan kata: "OK"',
                },
              ],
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
          error: data?.error?.message || "Gagal menghubungkan API key ke Gemini.",
        },
        { status: 400 }
      );
    }

    return Response.json({
      success: true,
      message: "Berhasil terhubung ke Gemini.",
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        error: "Terjadi kesalahan saat menghubungkan ke Gemini.",
        detail: error.message,
      },
      { status: 500 }
    );
  }
}