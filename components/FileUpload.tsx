"use client";

import { useCallback, useRef, useState } from "react";
import { FloorPlanData } from "@/lib/types";
import { useTranslation } from "@/lib/i18n-context";

interface Props {
  onLoad: (data: FloorPlanData) => void;
}

export default function FileUpload({ onLoad }: Props) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useTranslation();

  const processFile = useCallback(
    (file: File) => {
      setError(null);
      if (!file.name.endsWith(".json") && file.type !== "application/json") {
        setError(t.errorNotJson);
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string) as FloorPlanData;
          if (!data.contours || !Array.isArray(data.contours)) {
            setError(t.errorInvalidFormat);
            return;
          }
          onLoad(data);
        } catch {
          setError(t.errorParseFailed);
        }
      };
      reader.readAsText(file);
    },
    [onLoad, t]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      className={`
        border-2 border-dashed rounded-xl p-10 cursor-pointer text-center transition-colors select-none
        ${dragging
          ? "border-blue-500 bg-blue-50"
          : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50"
        }
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={onInputChange}
      />
      <div className="flex flex-col items-center gap-3">
        <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
        </svg>
        <div>
          <p className="text-slate-700 font-medium">{t.dropzone}</p>
          <p className="text-slate-400 text-sm mt-1">{t.dropzoneOr}</p>
        </div>
        <p className="text-xs text-slate-400">{t.dropzoneFormat}</p>
      </div>
      {error && (
        <p className="mt-4 text-sm text-red-600 font-medium">{error}</p>
      )}
    </div>
  );
}
