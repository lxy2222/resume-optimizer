"use client";

type Props = {
  value: string;
  onChange: (v: string) => void;
};

export function JDInput({ value, onChange }: Props) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-medium text-slate-700">
          目标岗位 JD
        </label>
        <span className="text-xs text-slate-400">{value.length} 字</span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="将目标岗位的招聘描述（JD）粘贴到此处，包括岗位职责、任职要求、加分项等..."
        className="w-full h-64 rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none"
      />
    </div>
  );
}
