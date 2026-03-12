"use client";

import { useEffect, useRef } from "react";
import { RoomStats } from "@/lib/types";

interface Props {
  stats: RoomStats[];
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}

function fmt(n: number, digits = 2): string {
  return n.toFixed(digits);
}

function FormulaCell({ stat }: { stat: RoomStats }) {
  const wallPart = `壁${fmt(stat.wallEdgeLengthM)}m × 2.4`;
  const doorPart =
    stat.doorEdgeLengthM > 0.01
      ? ` + ドア${fmt(stat.doorEdgeLengthM)}m × 0.4`
      : "";
  return (
    <span className="text-xs text-slate-500 font-mono whitespace-nowrap">
      ({wallPart}{doorPart}) = {fmt(stat.wallAreaM2)}m²
    </span>
  );
}

export default function RoomTable({ stats, selectedId, onSelect }: Props) {
  const selectedRowRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    if (selectedId !== null && selectedRowRef.current) {
      selectedRowRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [selectedId]);

  return (
    <div className="flex flex-col h-full">
      {/* Legend */}
      <div className="flex gap-4 px-4 py-2 border-b border-slate-200 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-1 rounded" style={{ backgroundColor: "#FF6B6B" }} />
          壁
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-1 rounded" style={{ backgroundColor: "#4ECDC4" }} />
          ドア
        </span>
        <span className="flex items-center gap-1.5 ml-auto">
          スケール: 96.7px = 1.365m
        </span>
      </div>

      {/* Scrollable table */}
      <div className="flex-1 overflow-auto">
        <table className="w-auto text-sm border-collapse">
          <thead className="sticky top-0 bg-slate-100 z-10">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-slate-700 whitespace-nowrap border-b border-slate-200">
                部屋名
              </th>
              <th className="text-right px-4 py-3 font-semibold text-slate-700 whitespace-nowrap border-b border-slate-200">
                床面積 (m²)
              </th>
              <th className="text-right px-4 py-3 font-semibold text-slate-700 whitespace-nowrap border-b border-slate-200">
                周長 (m)
              </th>
              <th className="text-right px-4 py-3 font-semibold text-slate-700 whitespace-nowrap border-b border-slate-200">
                壁面積 (m²)
              </th>
              <th className="text-left px-4 py-3 font-semibold text-slate-700 whitespace-nowrap border-b border-slate-200">
                計算根拠
              </th>
            </tr>
          </thead>
          <tbody>
            {stats.map((stat) => {
              const isSelected = stat.contour.id === selectedId;
              return (
                <tr
                  key={stat.contour.id}
                  ref={isSelected ? selectedRowRef : null}
                  onClick={() => onSelect(isSelected ? null : stat.contour.id)}
                  className={`
                    cursor-pointer border-b border-slate-100 transition-colors
                    ${isSelected
                      ? "bg-blue-50 border-blue-200"
                      : "hover:bg-slate-50"
                    }
                  `}
                >
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block w-3 h-3 rounded-sm flex-shrink-0"
                        style={{ backgroundColor: stat.contour.color }}
                      />
                      <span className="font-medium text-slate-800">
                        {stat.contour.room_name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700 whitespace-nowrap">
                    {fmt(stat.floorAreaM2)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700 whitespace-nowrap">
                    {fmt(stat.perimeterM)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold text-slate-800 whitespace-nowrap">
                    {fmt(stat.wallAreaM2)}
                  </td>
                  <td className="px-4 py-3">
                    <FormulaCell stat={stat} />
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="sticky bottom-0 bg-slate-100 border-t-2 border-slate-300">
            <tr>
              <td className="px-4 py-3 font-semibold text-slate-700">合計</td>
              <td className="px-4 py-3 text-right tabular-nums font-semibold text-slate-700">
                {fmt(stats.reduce((s, r) => s + r.floorAreaM2, 0))}
              </td>
              <td className="px-4 py-3 text-right text-slate-400">—</td>
              <td className="px-4 py-3 text-right tabular-nums font-semibold text-slate-700">
                {fmt(stats.reduce((s, r) => s + r.wallAreaM2, 0))}
              </td>
              <td className="px-4 py-3 text-xs text-slate-400">
                天井高 2.4m / ドア高 2.0m
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
