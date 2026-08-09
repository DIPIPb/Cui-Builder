import type { Metadata } from "next";
import "./globals.css";
import { SourceGuard } from "@/components/SourceGuard";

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
      <body>
        <SourceGuard />
        {children}
      </body>
    </html>
  );
}
