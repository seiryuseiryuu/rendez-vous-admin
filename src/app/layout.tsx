import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rendez-vous Admin | 商品マスタ管理",
  description: "Rendez-vous EC自動化システム管理画面",
};

import { ThemeProvider } from "@/components/ThemeContext";
import LayoutWrapper from "@/components/LayoutWrapper";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className="antialiased font-sans">
        <ThemeProvider>
          <LayoutWrapper>
            {children}
          </LayoutWrapper>
        </ThemeProvider>
      </body>
    </html>
  );
}
