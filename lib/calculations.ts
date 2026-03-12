import { Contour, FloorPlanData, RoomStats } from "./types";
import { collinearOverlap } from "./geometry";

const PX_PER_METER = 96.7 / 1.365;
const CEILING_HEIGHT = 2.4;
const DOOR_HEIGHT = 2.0;

export function pxToM(px: number): number {
  return px / PX_PER_METER;
}

export function pxSqToM2(pxSq: number): number {
  return pxSq / (PX_PER_METER * PX_PER_METER);
}

export function calculateRoomStats(data: FloorPlanData): RoomStats[] {
  const rooms = data.contours.filter(
    (c) => c.isLine !== true && c.room_name !== null
  );
  const walls = data.contours.filter(
    (c) => c.isLine === true && c.label_id === 2
  );
  const doors = data.contours.filter(
    (c) => c.isLine === true && c.label_id === 3
  );

  return rooms.map((room) => {
    const verts = room.vertices;
    const n = verts.length;
    let wallEdgePx = 0;
    let doorEdgePx = 0;

    for (let i = 0; i < n; i++) {
      const A = verts[i];
      const B = verts[(i + 1) % n];

      for (const wall of walls) {
        for (let k = 0; k < wall.vertices.length - 1; k++) {
          wallEdgePx += collinearOverlap(A, B, wall.vertices[k], wall.vertices[k + 1]);
        }
      }

      for (const door of doors) {
        for (let k = 0; k < door.vertices.length - 1; k++) {
          doorEdgePx += collinearOverlap(A, B, door.vertices[k], door.vertices[k + 1]);
        }
      }
    }

    const wallEdgeLengthM = pxToM(wallEdgePx);
    const doorEdgeLengthM = pxToM(doorEdgePx);

    const wallAreaM2 =
      wallEdgeLengthM * CEILING_HEIGHT +
      doorEdgeLengthM * (CEILING_HEIGHT - DOOR_HEIGHT);

    return {
      contour: room,
      floorAreaM2: pxSqToM2(room.area),
      perimeterM: pxToM(room.perimeter),
      wallAreaM2,
      wallEdgeLengthM,
      doorEdgeLengthM,
    };
  });
}

export function getRooms(data: FloorPlanData): Contour[] {
  return data.contours.filter(
    (c) => c.isLine !== true && c.room_name !== null
  );
}

export function getWalls(data: FloorPlanData): Contour[] {
  return data.contours.filter((c) => c.isLine === true && c.label_id === 2);
}

export function getDoors(data: FloorPlanData): Contour[] {
  return data.contours.filter((c) => c.isLine === true && c.label_id === 3);
}
