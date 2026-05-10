"use client";

import { useRef, useState } from "react";

type Props = {
  file: File | null;
  onChange: (file: File | null) => void;
};

export function FileUpload({ file, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    const ok = /\.(pdf|docx|txt|md)$/i.test(f.name);
    if (!ok) {
      alert("仅支持 PDF / DOCX / TXT / MD 文件");
      return;
    }
    onChange(f);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        简历文件 <span className="text-slate-400">(PDF / DOCX / TXT)</span>
      </label>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition ${
          dragOver
            ? "border-brand-500 bg-brand-50"
            : "border-slate-300 hover:border-brand-400 hover:bg-slate-50"
        }`}
      >
        {file ? (
          <div>
            <div className="text-2xl mb-1">📄</div>
            <div className="font-medium text-slate-800 break-all">
              {file.name}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {(file.size / 1024).toFixed(1)} KB · 点击重新选择
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="mt-2 text-xs text-red-500 hover:underline"
            >
              移除
            </button>
          </div>
        ) : (
          <div>
            <div className="text-3xl mb-2">⬆️</div>
            <div className="font-medium text-slate-700">点击上传 或 拖拽文件到此处</div>
            <div className="text-xs text-slate-500 mt-1">
              支持 PDF / DOCX / TXT，建议 ≤ 5MB
            </div>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.txt,.md"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    </div>
  );
}
