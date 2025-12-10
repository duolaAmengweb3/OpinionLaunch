import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OpinionLaunch - Token Launch Intelligence",
  description: "基于 Opinion 预测市场的代币发行情报平台。追踪发币概率、FDV 预期与空投机会。",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
