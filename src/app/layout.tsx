import type { Metadata } from "next";
import "./global.css";
export const metadata: Metadata = {
  title: "MicroCMS Сайт",
  description: "Легковесная контент-машина на Next.js и SQLite",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="antialiased">{children}</body>
    </html>
  );
}
