"use client";

import { useState } from "react";
import { FileUpload } from "@/components/FileUpload";
import { JDInput } from "@/components/JDInput";
import { Results } from "@/components/Results";
import type { OptimizeResult } from "@/lib/deepseek";

type ApiSuccess = {
  ok: true;
  meta: { fileType: string; charCount: number };
  result: OptimizeResult;
};

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OptimizeResult | null>(null);
  const [meta, setMeta] = useState<{
    fileType: string;
    charCount: number;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setMeta(null);

    if (!file) {
      setError("请先上传简历文件。");
      return;
    }
    if (!jd.trim()) {
      setError("请粘贴目标岗位的 JD。");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("jd", jd.trim());

      const res = await fetch("/api/optimize", {
        method: "POST",
        body: formData,
      });

      const json: unknown = await res.json();

      if (!res.ok) {
        const errMsg =
          typeof json === "object" &&
          json !== null &&
          "error" in json &&
          typeof (json as { error: unknown }).error === "string"
            ? (json as { error: string }).error
            : "请求失败，请稍后重试。";
        setError(errMsg);
        return;
      }

      const data = json as ApiSuccess;
      setResult(data.result);
      setMeta(data.meta);
    } catch {
      setError("网络异常，请检查连接后重试。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            简历优化助手
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 md:text-base">
            上传简历（PDF / DOCX / TXT），粘贴目标岗位 JD，使用 DeepSeek AI
            分析匹配度、生成优化建议并预测面试问题。
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
          <section className="card lg:sticky lg:top-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <FileUpload file={file} onChange={setFile} />
              <JDInput value={jd} onChange={setJd} />

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? (
                  <>
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    分析中…
                  </>
                ) : (
                  "开始分析"
                )}
              </button>

              <p className="text-xs text-slate-500 leading-relaxed">
                首次使用请在项目根目录复制{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
                  .env.local.example
                </code>{" "}
                为{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
                  .env.local
                </code>
                ，并填入{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
                  DEEPSEEK_API_KEY
                </code>
                。
              </p>
            </form>
          </section>

          <section className="space-y-4">
            {!result && !loading && (
              <div className="card border-dashed border-slate-300 bg-slate-50/80 py-16 text-center">
                <div className="text-4xl mb-3">✨</div>
                <p className="text-slate-600 font-medium">等待分析结果</p>
                <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">
                  上传简历并粘贴 JD 后点击「开始分析」，此处将展示匹配度评分、优化建议与面试问题预测。
                </p>
              </div>
            )}

            {loading && (
              <div className="card flex flex-col items-center justify-center py-20 gap-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
                <p className="text-slate-600 text-sm">
                  正在解析简历并调用 AI，大约需要 15–60 秒…
                </p>
              </div>
            )}

            {result && meta && !loading && (
              <>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="rounded-full bg-slate-100 px-2 py-1">
                    解析格式：{meta.fileType.toUpperCase()}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-1">
                    简历字数：约 {meta.charCount}
                  </span>
                </div>
                <Results data={result} />
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
