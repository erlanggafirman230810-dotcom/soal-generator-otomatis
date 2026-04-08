export const metadata = {
  title: "Bantu Guru",
  description: "Generator soal otomatis",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}