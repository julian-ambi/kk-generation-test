"use client";

import { useEffect, useRef, useCallback, useMemo } from "react";
import { Contour, FloorPlanData } from "@/lib/types";
import { getDoors, getRooms, getWalls } from "@/lib/calculations";
import { COLORS } from "@/lib/colors";

interface Props {
  data: FloorPlanData;
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function isPointInPolygon(x: number, y: number, contour: Contour): boolean {
  const verts = contour.vertices;
  const n = verts.length;
  let inside = false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = verts[i].x, yi = verts[i].y;
    const xj = verts[j].x, yj = verts[j].y;
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export default function FloorPlanViewer({ data, selectedId, onSelect }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });

  const rooms = useMemo(() => getRooms(data), [data]);
  const walls = useMemo(() => getWalls(data), [data]);
  const doors = useMemo(() => getDoors(data), [data]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width: canvasW, height: canvasH } = canvas;
    ctx.clearRect(0, 0, canvasW, canvasH);

    const imgW = data.image_width;
    const imgH = data.image_height;
    const scale = Math.min(canvasW / imgW, canvasH / imgH);
    const offsetX = (canvasW - imgW * scale) / 2;
    const offsetY = (canvasH - imgH * scale) / 2;
    scaleRef.current = scale;
    offsetRef.current = { x: offsetX, y: offsetY };

    const toCanvas = (x: number, y: number) => ({
      cx: x * scale + offsetX,
      cy: y * scale + offsetY,
    });

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, offsetX, offsetY, imgW * scale, imgH * scale);

      for (const room of rooms) {
        const isSelected = room.id === selectedId;
        ctx.beginPath();
        const first = toCanvas(room.vertices[0].x, room.vertices[0].y);
        ctx.moveTo(first.cx, first.cy);
        for (let i = 1; i < room.vertices.length; i++) {
          const p = toCanvas(room.vertices[i].x, room.vertices[i].y);
          ctx.lineTo(p.cx, p.cy);
        }
        ctx.closePath();
        ctx.fillStyle = hexToRgba(room.color, isSelected ? 0.55 : 0.3);
        ctx.fill();
      }

      ctx.strokeStyle = COLORS.wall;
      ctx.lineWidth = 2;
      for (const wall of walls) {
        if (wall.vertices.length < 2) continue;
        ctx.beginPath();
        const p0 = toCanvas(wall.vertices[0].x, wall.vertices[0].y);
        ctx.moveTo(p0.cx, p0.cy);
        for (let i = 1; i < wall.vertices.length; i++) {
          const p = toCanvas(wall.vertices[i].x, wall.vertices[i].y);
          ctx.lineTo(p.cx, p.cy);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = COLORS.door;
      ctx.lineWidth = 2.5;
      for (const door of doors) {
        if (door.vertices.length < 2) continue;
        ctx.beginPath();
        const p0 = toCanvas(door.vertices[0].x, door.vertices[0].y);
        ctx.moveTo(p0.cx, p0.cy);
        for (let i = 1; i < door.vertices.length; i++) {
          const p = toCanvas(door.vertices[i].x, door.vertices[i].y);
          ctx.lineTo(p.cx, p.cy);
        }
        ctx.stroke();
      }

      const selected = rooms.find((r) => r.id === selectedId);
      if (selected) {
        ctx.beginPath();
        const first = toCanvas(selected.vertices[0].x, selected.vertices[0].y);
        ctx.moveTo(first.cx, first.cy);
        for (let i = 1; i < selected.vertices.length; i++) {
          const p = toCanvas(selected.vertices[i].x, selected.vertices[i].y);
          ctx.lineTo(p.cx, p.cy);
        }
        ctx.closePath();
        ctx.strokeStyle = COLORS.selection;
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      ctx.font = `${Math.max(10, 12 * scale)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const room of rooms) {
        if (!room.room_name) continue;
        const xs = room.vertices.map((v) => v.x);
        const ys = room.vertices.map((v) => v.y);
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
        const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
        const { cx: lx, cy: ly } = toCanvas(cx, cy);

        ctx.fillStyle = "rgba(255,255,255,0.75)";
        const metrics = ctx.measureText(room.room_name);
        const pad = 3;
        const th = Math.max(10, 12 * scale);
        ctx.fillRect(lx - metrics.width / 2 - pad, ly - th / 2 - pad, metrics.width + pad * 2, th + pad * 2);

        ctx.fillStyle = "#1e293b";
        ctx.fillText(room.room_name, lx, ly);
      }
    };
    img.src = `data:${data.image_data.mime_type};base64,${data.image_data.base64}`;
  }, [data, selectedId, rooms, walls, doors]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const observer = new ResizeObserver(() => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      draw();
    });
    observer.observe(container);
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    draw();

    return () => observer.disconnect();
  }, [draw]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const canvasX = (e.clientX - rect.left) * (canvas.width / rect.width);
    const canvasY = (e.clientY - rect.top) * (canvas.height / rect.height);

    const scale = scaleRef.current;
    const { x: offsetX, y: offsetY } = offsetRef.current;
    const imgX = (canvasX - offsetX) / scale;
    const imgY = (canvasY - offsetY) / scale;

    const hit = rooms.find((r) => isPointInPolygon(imgX, imgY, r));
    onSelect(hit ? hit.id : null);
  };

  return (
    <div ref={containerRef} className="w-full h-full relative">
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        className="cursor-pointer w-full h-full"
      />
    </div>
  );
}
