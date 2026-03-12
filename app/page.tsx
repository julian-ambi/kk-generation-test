"use client";

import { useMemo, useState } from "react";
import FileUpload from "@/components/FileUpload";
import FloorPlanViewer from "@/components/FloorPlanViewer";
import RoomTable from "@/components/RoomTable";
import { FloorPlanData } from "@/lib/types";
import { calculateRoomStats } from "@/lib/calculations";

export default function Home() {
  const [data, setData] = useState<FloorPlanData | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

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
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-lg font-bold text-slate-900">平面図 壁面積ビューア</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            部屋・壁・ドアマスク JSON → 床面積 / 周長 / 壁面積の算出・可視化
          </p>
        </div>
        {data && (
          <button
            onClick={handleReset}
            className="text-sm text-slate-500 hover:text-slate-800 border border-slate-300 rounded-lg px-3 py-1.5 transition-colors"
          >
            別ファイルを読み込む
          </button>
        )}
      </header>

      {!data ? (
        /* Upload view */
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-lg">
            <FileUpload onLoad={handleLoad} />
            <p className="text-center text-xs text-slate-400 mt-4">
              サンプル: 部屋・壁・ドアマスク.json
            </p>
          </div>
        </div>
      ) : (
        /* Main view: floor plan + table */
        <div className="flex-1 flex overflow-hidden" style={{ height: "calc(100vh - 73px)" }}>
          {/* Left: floor plan canvas */}
          <div className="flex-1 min-w-0 p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500">
                部屋をクリックして選択 / 表の行と連動
              </p>
              {selectedId !== null && (
                <button
                  onClick={() => setSelectedId(null)}
                  className="text-xs text-slate-400 hover:text-slate-700"
                >
                  選択解除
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

          {/* Right: results table */}
          <div className="w-[620px] flex-shrink-0 border-l border-slate-200 bg-white flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex-shrink-0">
              <h2 className="font-semibold text-slate-800 text-sm">
                部屋別 面積一覧
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                行をクリックすると平面図上でハイライト
              </p>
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
