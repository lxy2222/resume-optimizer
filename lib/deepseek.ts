import OpenAI from "openai";

const SYSTEM_PROMPT = `你是一位资深的招聘顾问与简历优化专家，同时熟悉中文与英文岗位描述（JD）。
你的任务是根据用户提供的「简历」与「目标岗位 JD」，进行专业、客观、可执行的分析。

请严格按以下 JSON 结构输出，不要输出任何额外的解释、Markdown 代码块标记或前后缀文本：

{
  "match": {
    "overall_score": 0-100 之间的整数,
    "summary": "一段不超过 150 字的中文概述，说明匹配度和总体印象",
    "dimensions": [
      { "name": "技能匹配", "score": 0-100, "comment": "简短点评" },
      { "name": "经验相关性", "score": 0-100, "comment": "简短点评" },
      { "name": "行业契合度", "score": 0-100, "comment": "简短点评" },
      { "name": "项目成果", "score": 0-100, "comment": "简短点评" },
      { "name": "教育与资质", "score": 0-100, "comment": "简短点评" }
    ],
    "missing_keywords": ["JD 中出现但简历未体现的关键技能/关键词，最多 10 个"]
  },
  "suggestions": [
    {
      "category": "建议分类，例如：项目描述 / 技能呈现 / 量化成果 / 关键词覆盖 / 简历结构",
      "priority": "high | medium | low",
      "issue": "当前简历的具体问题（要引用原文片段）",
      "suggestion": "具体改写建议",
      "example": "可直接采纳的改写示例（中文）"
    }
  ],
  "interview_questions": [
    {
      "type": "技术 | 项目 | 行为 | HR",
      "question": "可能的面试问题",
      "intent": "面试官想考察什么",
      "answer_hint": "回答思路或重点（结合该候选人简历）"
    }
  ]
}

要求：
- suggestions 至少给出 5 条，按 priority 从高到低排序。
- interview_questions 至少给出 6 条，覆盖技术 / 项目 / 行为 / HR 四类，结合候选人实际经历。
- 所有文本使用简体中文，除非简历或 JD 是英文且专业术语必须保留英文。
- 只输出 JSON，不要使用 \`\`\`json 包裹。`;

export type OptimizeResult = {
  match: {
    overall_score: number;
    summary: string;
    dimensions: Array<{ name: string; score: number; comment: string }>;
    missing_keywords: string[];
  };
  suggestions: Array<{
    category: string;
    priority: "high" | "medium" | "low";
    issue: string;
    suggestion: string;
    example: string;
  }>;
  interview_questions: Array<{
    type: string;
    question: string;
    intent: string;
    answer_hint: string;
  }>;
};

export async function optimizeResume(params: {
  resumeText: string;
  jdText: string;
}): Promise<OptimizeResult> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error(
      "未配置 DEEPSEEK_API_KEY。请在 .env.local 中填入你的 DeepSeek API Key。",
    );
  }

  const client = new OpenAI({
    apiKey,
    baseURL: process.env.DEEPSEEK_API_BASE || "https://api.deepseek.com/v1",
  });

  const userMessage = `【目标岗位 JD】\n${params.jdText}\n\n【候选人简历】\n${params.resumeText}`;

  const completion = await client.chat.completions.create({
    model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
    temperature: 0.3,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ],
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("AI 返回为空，请稍后重试。");
  }

  try {
    const parsed = JSON.parse(raw) as OptimizeResult;
    return parsed;
  } catch (err) {
    throw new Error(
      `AI 返回的不是合法 JSON，原始内容前 200 字符：\n${raw.slice(0, 200)}`,
    );
  }
}
