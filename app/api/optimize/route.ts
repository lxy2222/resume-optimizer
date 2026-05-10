import { NextRequest, NextResponse } from "next/server";
import { parseResumeBuffer } from "@/lib/parser";
import { optimizeResume } from "@/lib/deepseek";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("resume") as File | null;
    const jd = (formData.get("jd") as string | null)?.trim();

    if (!file) {
      return NextResponse.json(
        { error: "请上传简历文件（PDF / DOCX / TXT）。" },
        { status: 400 },
      );
    }
    if (!jd) {
      return NextResponse.json(
        { error: "请粘贴目标岗位的 JD 内容。" },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const parsed = await parseResumeBuffer(buffer, file.name);

    if (parsed.charCount < 50) {
      return NextResponse.json(
        {
          error: `简历内容过少（仅解析出 ${parsed.charCount} 字），请检查文件是否为扫描版图片或加密文件。`,
        },
        { status: 400 },
      );
    }

    const result = await optimizeResume({
      resumeText: parsed.text,
      jdText: jd,
    });

    return NextResponse.json({
      ok: true,
      meta: {
        fileType: parsed.fileType,
        charCount: parsed.charCount,
      },
      result,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "未知错误";
    console.error("[/api/optimize] error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
