import mammoth from "mammoth";

export type ParsedResume = {
  text: string;
  fileType: "pdf" | "docx" | "txt";
  charCount: number;
};

export async function parseResumeBuffer(
  buffer: Buffer,
  filename: string,
): Promise<ParsedResume> {
  const lowered = filename.toLowerCase();

  if (lowered.endsWith(".pdf")) {
    // pdf-parse 在某些 Next.js 构建场景中需要动态 require，避免其内置测试代码被打包
    const pdfParse = (await import("pdf-parse")).default;
    const data = await pdfParse(buffer);
    const text = cleanText(data.text);
    return { text, fileType: "pdf", charCount: text.length };
  }

  if (lowered.endsWith(".docx")) {
    const { value } = await mammoth.extractRawText({ buffer });
    const text = cleanText(value);
    return { text, fileType: "docx", charCount: text.length };
  }

  if (lowered.endsWith(".txt") || lowered.endsWith(".md")) {
    const text = cleanText(buffer.toString("utf-8"));
    return { text, fileType: "txt", charCount: text.length };
  }

  throw new Error(
    `不支持的文件类型: ${filename}。请上传 PDF / DOCX / TXT 文件。`,
  );
}

function cleanText(input: string): string {
  return input
    .replace(/\r\n/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
