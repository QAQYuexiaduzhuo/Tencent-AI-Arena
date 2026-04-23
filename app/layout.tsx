import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "王者荣耀电竞",
  description: "懂赛事、懂情绪、懂表达的对话式智能体"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
