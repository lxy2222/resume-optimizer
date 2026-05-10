"use client";

import type { OptimizeResult } from "@/lib/deepseek";

type Props = {
  data: OptimizeResult;
};

const priorityColor: Record<string, string> = {
  high: "bg-red-100 text-red-700",
  medium: "bg-amber-100 text-amber-700",
  low: "bg-slate-100 text-slate-600",
};

const typeColor: Record<string, string> = {
  技术: "bg-blue-100 text-blue-700",
  项目: "bg-purple-100 text-purple-700",
  行为: "bg-emerald-100 text-emerald-700",
  HR: "bg-pink-100 text-pink-700",
};

function ScoreCircle({ score }: { score: number }) {
  const color =
    score >= 80
      ? "text-emerald-500"
      : score >= 60
        ? "text-amber-500"
        : "text-red-500";
  return (
    <div className="relative w-32 h-32">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="42"
          stroke="currentColor"
          strokeWidth="10"
          fill="none"
          className="text-slate-200"
        />
        <circle
          cx="50"
          cy="50"
          r="42"
          stroke="currentColor"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * 264} 264`}
          className={color}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className={`text-3xl font-bold ${color}`}>{score}</div>
        <div className="text-xs text-slate-500">/ 100</div>
      </div>
    </div>
  );
}

export function Results({ data }: Props) {
  return (
    <div className="space-y-6">
      {/* 匹配度评分 */}
      <section className="card">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>📊</span> 匹配度评分
        </h2>
        <div className="flex flex-col md:flex-row items-start gap-6">
          <ScoreCircle score={data.match.overall_score} />
          <div className="flex-1">
            <p className="text-slate-700 leading-relaxed">
              {data.match.summary}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.match.dimensions.map((d) => (
            <div key={d.name} className="bg-slate-50 rounded-lg p-3">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-sm font-medium text-slate-700">
                  {d.name}
                </span>
                <span className="text-sm font-semibold text-slate-900">
                  {d.score}
                </span>
              </div>
              <div className="bg-slate-200 rounded-full h-1.5 mb-2">
                <div
                  className="score-bar"
                  style={{ width: `${d.score}%` }}
                />
              </div>
              <p className="text-xs text-slate-600">{d.comment}</p>
            </div>
          ))}
        </div>

        {data.match.missing_keywords?.length > 0 && (
          <div className="mt-6">
            <div className="text-sm font-medium text-slate-700 mb-2">
              ⚠️ 简历中缺失的关键词
            </div>
            <div className="flex flex-wrap gap-2">
              {data.match.missing_keywords.map((k) => (
                <span
                  key={k}
                  className="badge bg-red-50 text-red-600 border border-red-200"
                >
                  {k}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 优化建议 */}
      <section className="card">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>💡</span> 优化建议
          <span className="text-sm font-normal text-slate-400">
            （共 {data.suggestions.length} 条）
          </span>
        </h2>
        <div className="space-y-4">
          {data.suggestions.map((s, i) => (
            <div
              key={i}
              className="border border-slate-200 rounded-xl p-4 hover:border-brand-300 transition"
            >
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span
                  className={`badge ${priorityColor[s.priority] || priorityColor.low}`}
                >
                  {s.priority.toUpperCase()}
                </span>
                <span className="badge bg-slate-100 text-slate-700">
                  {s.category}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-semibold text-slate-700">问题：</span>
                  <span className="text-slate-600">{s.issue}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">建议：</span>
                  <span className="text-slate-600">{s.suggestion}</span>
                </div>
                {s.example && (
                  <div className="bg-emerald-50 border-l-4 border-emerald-400 p-3 rounded">
                    <div className="text-xs font-semibold text-emerald-700 mb-1">
                      ✍️ 改写示例
                    </div>
                    <div className="text-slate-700 whitespace-pre-wrap">
                      {s.example}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 面试问题预测 */}
      <section className="card">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>🎯</span> 面试问题预测
          <span className="text-sm font-normal text-slate-400">
            （共 {data.interview_questions.length} 题）
          </span>
        </h2>
        <div className="space-y-3">
          {data.interview_questions.map((q, i) => (
            <details
              key={i}
              className="group border border-slate-200 rounded-xl overflow-hidden"
            >
              <summary className="cursor-pointer p-4 flex items-center justify-between hover:bg-slate-50 list-none">
                <div className="flex items-start gap-3 flex-1">
                  <span
                    className={`badge ${typeColor[q.type] || "bg-slate-100 text-slate-700"} mt-0.5`}
                  >
                    {q.type}
                  </span>
                  <span className="text-slate-800 font-medium flex-1">
                    {q.question}
                  </span>
                </div>
                <span className="text-slate-400 group-open:rotate-180 transition ml-2">
                  ▼
                </span>
              </summary>
              <div className="px-4 pb-4 pt-0 border-t border-slate-100 bg-slate-50/50 space-y-2 text-sm">
                <div>
                  <span className="font-semibold text-slate-700">
                    考察意图：
                  </span>
                  <span className="text-slate-600">{q.intent}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">
                    回答思路：
                  </span>
                  <span className="text-slate-600 whitespace-pre-wrap">
                    {q.answer_hint}
                  </span>
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
