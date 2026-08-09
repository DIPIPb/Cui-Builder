import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rust CUI Builder",
  description:
    "Визуальный редактор интерфейсов CUI для плагинов Rust (uMod / Carbon). Собирайте UI мышкой — получайте готовый C# код.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
