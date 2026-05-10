import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "简历优化助手 | Resume Optimizer",
  description: "上传你的简历和 JD，AI 帮你打分、给出优化建议并预测面试问题。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
