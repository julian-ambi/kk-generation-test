"use client";

import { useMemo, useState, useEffect } from "react";
import FileUpload from "@/components/FileUpload";
import FloorPlanViewer from "@/components/FloorPlanViewer";
import RoomTable from "@/components/RoomTable";
import { FloorPlanData } from "@/lib/types";
import { calculateRoomStats } from "@/lib/calculations";
import { useTranslation } from "@/lib/i18n-context";

export default function Home() {
  const [data, setData] = useState<FloorPlanData | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { locale, t, setLocale } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const stats = useMemo(() => (data ? calculateRoomStats(data) : []), [data]);

  const handleLoad = (loaded: FloorPlanData) => {
    setData(loaded);
    setSelectedId(null);
  };

  const handleReset = () => {
    setData(null);
    setSelectedId(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-lg font-bold text-slate-900">{t.appTitle}</h1>
          <p className="text-xs text-slate-500 mt-0.5">{t.appSubtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex text-xs font-medium border border-slate-200 rounded-lg overflow-hidden">
            {(["ja", "en"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLocale(l)}
                className={`px-3 py-1.5 transition-colors ${
                  locale === l
                    ? "bg-slate-800 text-white"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          {data && (
            <button
              onClick={handleReset}
              className="text-sm text-slate-500 hover:text-slate-800 border border-slate-300 rounded-lg px-3 py-1.5 transition-colors"
            >
              {t.loadNewFile}
            </button>
          )}
        </div>
      </header>

      {!data ? (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-lg">
            <FileUpload onLoad={handleLoad} />
            <p className="text-center text-xs text-slate-400 mt-4">{t.sampleHint}</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden" style={{ height: "calc(100vh - 73px)" }}>
          <div className="flex-1 min-w-0 p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500">{t.clickToSelect}</p>
              {selectedId !== null && (
                <button
                  onClick={() => setSelectedId(null)}
                  className="text-xs text-slate-400 hover:text-slate-700"
                >
                  {t.clearSelection}
                </button>
              )}
            </div>
            <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <FloorPlanViewer
                data={data}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>
          </div>

          <div className="flex-shrink-0 border-l border-slate-200 bg-white flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex-shrink-0">
              <h2 className="font-semibold text-slate-800 text-sm">{t.roomListTitle}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{t.roomListHint}</p>
            </div>
            <RoomTable
              stats={stats}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>
        </div>
      )}
    </div>
  );
}
