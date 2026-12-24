import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "성남시 생활 정보 | 우리 동네 행사·지원금 한눈에",
  description:
    "성남시와 경기도의 이번 달 행사, 축제, 지원금·혜택 정보를 쉽고 빠르게 확인할 수 있는 우리 동네 생활 정보 사이트입니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
